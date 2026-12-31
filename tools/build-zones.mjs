// Writes which time zone every country and territory has, and the outlines of the zones in countries with several.
// Usage: node build-zones.mjs     (then build-about.mjs, which takes the normal times over)
//
// zones.json: { home: { DE: 'Europe/Berlin', ... },     the zone of the capital
//   parts: [{ of: 'US', z: 'America/Chicago' }, ...],   parts of countries with several zones
//   normal: { 'Europe/Berlin': 60, ... } }              minutes ahead of UTC without summer time
// zones-<view>.json: { parts: [rings, ...], sea: [[hours, rings], ...] }, in the order of `parts`
// zones-globe.json: { arcs, parts: [rings of arc numbers, ...], at: [[lon, lat], ...] }
import fs from 'node:fs';
import { topology } from 'topojson-server';
import { merge } from 'topojson-client';
import { SPLIT, CAPITAL, NO_TIME } from './content/zones.mjs';
import { countryFeatures, capitals, read, VIEWS, makeProjection, shapes, encode, collect } from './build-maps.mjs';
import { polygons, signed, simple, encodeArc } from './globe-tools.mjs';
import { normal as normalIn } from '../docs/js/clock.js';

const TABLE = ['C:/msys64/usr/share/zoneinfo/zone.tab', '/usr/share/zoneinfo/zone.tab'].find((f) => fs.existsSync(f)); // comes with every Linux, with MSYS2 and with Python's tzdata
if (!TABLE) throw new Error('zone.tab of the IANA time zone database is needed');
const listed = {};
for (const l of fs.readFileSync(TABLE, 'utf8').split('\n')) if (l && l[0] !== '#') { const [c, , z] = l.split('\t'); (listed[c] ??= []).push(z); }

/** Minutes ahead of UTC, without summer time. */
export const normal = (zone) => { new Intl.DateTimeFormat('en', { timeZone: zone }); return normalIn(zone, 2027); }; // the first part complains about a zone that doesn't exist
/** The different normal times of a country with several zones. */
export const several = (id) => (SPLIT[id] ? [...new Set([...Object.keys(SPLIT[id]).filter((z) => z.includes('/')), ...[...(SPLIT[id].all ?? []), ...Object.values(SPLIT[id].cut ?? {}).flat()].map(([z]) => z)].map(normal))].sort((a, b) => a - b) : null);

export const home = {};
const all = countryFeatures();
for (const id of [...new Set(all.map((c) => c.id))].sort()) {
  if (NO_TIME.includes(id)) continue;
  const z = CAPITAL[id] ?? (listed[id]?.length === 1 ? listed[id][0] : null);
  if (z) home[id] = z; else console.log(`NO ZONE for ${id}: ${listed[id] ?? 'not in the table'}`);
}

if (process.argv[1]?.endsWith('build-zones.mjs')) {
  for (const [id, [lon]] of capitals()) { const h = normal(home[id]) / 60; if (Math.abs(h - lon / 15) > 2.2 && Math.abs(h - 24 - lon / 15) > 2.2) console.log(`far from the sun: ${id} ${home[id]} ${h} h at ${lon.toFixed(0)}°`); }

  // ---- the parts
  const exact = (r) => { const out = []; for (const [x, y] of r) { const p = [Math.round(x * 1000) / 1000, Math.round(y * 1000) / 1000]; if (!out.length || p[0] !== out.at(-1)[0] || p[1] !== out.at(-1)[1]) out.push(p); } if (out.length && (out[0][0] !== out.at(-1)[0] || out[0][1] !== out.at(-1)[1])) out.push(out[0].slice()); return out; };
  const line = (c) => (Array.isArray(c) ? c : ((m) => (m[1] === 'lon' ? (m[2] === '<' ? [1, 0, +m[3]] : [-1, 0, -m[3]]) : m[2] === '<' ? [0, 1, +m[3]] : [0, -1, -m[3]]))(c.match(/^(lon|lat)([<>])(.+)$/)));
  /** What of a ring lies on one side of a line. */
  const half = (r, [a, b, c]) => {
    const out = [], side = (p) => c - a * p[0] - b * p[1];
    for (let i = 1; i < r.length; i++) {
      const p = r[i - 1], q = r[i], s = side(p), t = side(q);
      if (s >= 0) out.push(p);
      if (s > 0 !== t > 0 && s !== t) { const k = s / (s - t); out.push([p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k]); }
    }
    return out.length > 2 ? [...out, out[0]] : [];
  };
  const cut = (polys, conditions) => polys.map((p) => { let r = p[0]; for (const c of conditions) if (r.length) r = half(r, line(c)); return [exact(r)]; }).filter(([r]) => r.length > 3);

  const provinces = read('ne_10m_admin_1_states_provinces_lakes').filter((f) => f.geometry), parts = [], taken = new Set();
  for (const [of, plan] of Object.entries(SPLIT)) {
    const zones = new Map(), add = (z, polys) => { if (!zones.has(z)) zones.set(z, []); zones.get(z).push(...polys); };
    if (plan.all) { const own = all.filter((c) => c.id === of).flatMap((c) => polygons(c.geometry)); for (const [z, conditions] of plan.all) add(z, cut(own, conditions)); }
    else {
      const rest = Object.keys(plan).find((z) => plan[z] === ''), by = {};
      for (const z in plan) if (z !== 'cut') for (const k of plan[z].split(' ').filter(Boolean)) by[k] = z;
      for (const f of provinces.filter((q) => q.properties.iso_a2 === of || (of === 'GL' && q.properties.adm0_a3 === 'GRL'))) {
        const q = f.properties, code = q.iso_3166_2.split('-').slice(1).join('-'), key = [q.name, code].find((k) => k in by || k in (plan.cut ?? {})), own = polygons(f.geometry).map((p) => [exact(p[0])]); // lakes are drawn on top anyway
        taken.add(`${of} ${key}`);
        if (plan.cut?.[key]) for (const [z, conditions] of plan.cut[key]) add(z, cut(own, conditions)); else add(by[key] ?? rest, own);
      }
      for (const k of [...Object.keys(by), ...Object.keys(plan.cut ?? {})]) if (!taken.has(`${of} ${k}`)) console.log(`NO PROVINCE ${of} ${k}`);
    }
    for (const [z, polys] of zones) if (polys.length) { // one outline without the borders of the provinces, without holes
      const t = topology({ all: { type: 'MultiPolygon', coordinates: polys } }), one = polygons(merge(t, polys.map((_, i) => ({ type: 'Polygon', arcs: t.objects.all.arcs[i] })))).map((p) => [exact(p[0])]).filter(([r]) => r.length > 3);
      parts.push({ of, z, geometry: { type: 'MultiPolygon', coordinates: one } });
    } else console.log(`NOTHING in ${of} ${z}`);
    if (!zones.has(home[of])) console.log(`${of}: no part with the zone of the capital`);
  }

  // ---- flat maps
  const views = {}, sea = (h) => { const w = h * 15 - 7.5 + (h === -12 ? 7.5 : 0), e = h * 15 + 7.5 - (h === 12 ? 7.5 : 0), ring = []; for (let y = -89.9; y <= 89.9; y += 3.1) ring.push([w, y]); for (let y = 89.9; y >= -89.9; y -= 3.1) ring.push([e, y]); return { type: 'Polygon', coordinates: [[...ring, ring[0]]] }; };
  for (const id in VIEWS) {
    if (VIEWS[id].state) continue;
    const { p } = makeProjection(VIEWS[id]), own = shapes(p, parts.map((q, i) => ({ key: `p${i}`, geometry: q.geometry })), VIEWS[id].detail, VIEWS[id].minRing);
    views[id] = { parts: parts.map((_, i) => encode(own.get(`p${i}`) ?? [])), sea: Array.from({ length: 25 }, (_, i) => [i - 12, encode(collect(p, sea(i - 12)))]).filter(([, r]) => r.length) };
  }

  // ---- the globe
  const size = (r) => Math.abs(signed(r)), objects = {};
  parts.forEach((q, i) => { const big = Math.max(...q.geometry.coordinates.map(([r]) => size(r))); objects[`p${i}`] = { type: 'MultiPolygon', coordinates: q.geometry.coordinates.filter(([r]) => size(r) > Math.min(0.05, big * 0.05)).map(([r]) => [signed(r) > 0 ? r : r.slice().reverse()]) }; });
  const topo = topology(objects), arcs = simple(topo.arcs, topo.arcs.map(() => 60));
  const middle = (r) => { // in the widest part at the height of the middle
    let y = 0; for (const p of r) y += p[1] / r.length;
    const cuts = []; for (let i = 1; i < r.length; i++) if (r[i][1] > y !== r[i - 1][1] > y) cuts.push(((r[i - 1][0] - r[i][0]) * (y - r[i][1])) / (r[i - 1][1] - r[i][1]) + r[i][0]);
    cuts.sort((a, b) => a - b); let best = [0, r[0][0]]; for (let i = 0; i + 1 < cuts.length; i += 2) if (cuts[i + 1] - cuts[i] > best[0]) best = [cuts[i + 1] - cuts[i], (cuts[i] + cuts[i + 1]) / 2];
    return [best[1], y].map((v) => Math.round(v * 10) / 10);
  };
  const globe = { arcs: arcs.map(encodeArc), parts: parts.map((_, i) => topo.objects[`p${i}`].arcs.flat()), at: parts.map((q) => middle(q.geometry.coordinates.reduce((a, [r]) => (size(r) > size(a) ? r : a), [[0, 0], [0, 0]]))) };

  const zones = new Set([...Object.values(home), ...parts.map((q) => q.z)]), kb = [];
  const write = (file, o) => { const json = JSON.stringify(o); fs.writeFileSync(new URL(`../docs/data/${file}.json`, import.meta.url), json); kb.push(`${file} ${(json.length / 1024).toFixed(0)}`); };
  write('zones', { home, parts: parts.map(({ of, z }) => ({ of, z })), normal: Object.fromEntries([...zones].map((z) => [z, normal(z)])) });
  write('zones-globe', globe);
  for (const id in views) write(`zones-${id}`, views[id]);
  console.log(`zones.json: ${Object.keys(home).length} countries and territories, ${parts.length} parts of ${Object.keys(SPLIT).length} countries, ${zones.size} zones with ${new Set([...zones].map(normal)).size} different normal times, KB: ${kb.join(', ')}`);
  for (const of in SPLIT) console.log(`${of}: ${parts.filter((q) => q.of === of).map((q) => `${q.z.split('/').at(-1)} ${normal(q.z) / 60}`).join(', ')}`);
}

// Seas, regions, cities, mountains and rivers: docs/data/extras.json and docs/data/layer-*.json.
// Needs the finished map files. Usage: node build-extras.mjs
import fs from 'node:fs';
import { EXTRAS } from './content/extras.mjs';
import { OCEANS, EITHER, NONE, OVER, MIDDLE } from './content/oceans.mjs';
import { VIEWS, makeProjection, shapes, encode, read, bbox } from './build-maps.mjs';
import { Seas, dense, onLand } from './seas.mjs';

const inRing = (r, x, y) => { let c = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) if (r[i][1] > y !== r[j][1] > y && x < ((r[j][0] - r[i][0]) * (y - r[i][1])) / (r[j][1] - r[i][1]) + r[i][0]) c = !c; return c; };
const landAt = (x, y) => { for (const f of read('ne_10m_admin_0_countries_deu')) for (const p of f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates) if (inRing(p[0], x, y)) return p; return null; };

const OUT = new URL('../docs/data/', import.meta.url);
const plain = (s) => (s ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]/g, '');
const round = Math.round, projections = {}, maps = {}, topics = [];
const proj = (v) => (projections[v] ??= makeProjection(VIEWS[v]));
const map = (v) => (maps[v] ??= JSON.parse(fs.readFileSync(new URL(`map-${v}.json`, OUT))));
const open = (r) => { const pts = []; let x = 0, y = 0; for (let i = 0; i < r.length; i += 2) { x += r[i]; y += r[i + 1]; pts.push([x, y]); } return pts; };
const deep = (c) => (typeof c[0][0] !== 'number' ? c.map(deep) : dense(c));
const namesOf = (f) => [f.properties.name, f.properties.name_en, f.properties.NAME, f.properties.NAME_EN].filter(Boolean).map(plain);

// the part of the map that shows all of these points, at least a tenth of the view wide
function frame(points, v) {
  const { w, h } = map(v), b = bbox(points.filter(([x, y]) => x >= -0.35 * w && x <= 1.35 * w && y >= -0.35 * h && y <= 1.35 * h));
  const pad = Math.max(0.04 * Math.max(b[2] - b[0], b[3] - b[1]), (0.1 * w - (b[2] - b[0])) / 2, 60);
  return v === 'world' ? [0, 0, w, h] : [b[0] - pad, b[1] - pad, b[2] + pad, b[3] + pad].map(round);
}

// ---- which areas of the data the oceans consist of

function oceans(source, seas) {
  const own = new Map(), find = (names) => names.split(',').map((n) => { const hits = source.flatMap((f, i) => (namesOf(f).includes(plain(n)) ? [i] : [])); if (!hits.length) console.log(`oceans: ${n.trim()} is not in the data`); return hits; }).flat();
  for (const i of find(NONE)) own.set(i, null);
  for (const [id, names] of Object.entries(OCEANS)) for (const i of find(names)) if (!own.has(i)) own.set(i, id);
  for (let left = source.map((_, i) => i).filter((i) => !own.has(i)), n = 0; left.length && n < 9; n++) { // the rest: from neighbour to neighbour
    const found = left.map((i) => { const sum = {}; for (const [j, id] of own) if (id) { const km = seas.border(i, j); if (km) sum[id] = (sum[id] ?? 0) + km; } return [i, Object.entries(sum).sort((a, b) => b[1] - a[1])[0]?.[0]]; }).filter((q) => q[1]);
    for (const [i, id] of found) own.set(i, id);
    left = left.filter((i) => !own.has(i));
    if (!found.length) { console.log('oceans: without an ocean:', left.map((i) => source[i].properties.name ?? source[i].properties.name_en).join(', ')); break; }
  }
  if (process.argv.includes('oceans')) for (const id in OCEANS) console.log(id, [...own].filter(([, o]) => o === id).map(([i]) => source[i].properties.name ?? `(${source[i].properties.name_en})`).join(', '));
  return [...Object.keys(OCEANS).map((id) => ({ id, areas: [...own].filter(([, o]) => o === id).map(([i]) => i) })), ...Object.entries(EITHER).map(([id, names]) => ({ id, areas: [...new Set(find(names))], also: true }))];
}

for (const x of EXTRAS) {
  const t = { id: x.id, kind: x.kind, en: x.en, de: x.de, one: x.one, under: x.under, lines: x.lines, tone: x.tone, layer: ['set', 'terr'].includes(x.kind) ? undefined : x.id, groups: [], things: {} };
  const source = x.source ? read(x.source).filter((f) => f.geometry && !(x.under && OVER.split(',').some((n) => namesOf(f).includes(plain(n))))) : [], layer = {}, seas = x.under && new Seas(source), water = x.id === 'ocean' ? oceans(source, seas) : [], globe = []; // globe: everything in degrees
  for (const [gid, view, en, de, list] of x.groups) {
    const items = [], feats = [], dots = [], points = [];
    for (const line of list.trim().split('\n')) {
      const [nEn, nDe, alt = '', data = '', box = ''] = line.split('|').map((s) => s.trim()), id = x.kind === 'terr' ? data : plain(nEn);
      if (!nDe || t.things[id]) console.log(`${x.id} ${nEn}: ${nDe ? 'listed twice' : 'no German name'}`);
      const thing = (t.things[id] = { en: nEn, de: nDe, alt: alt.split(';').filter(Boolean) });
      items.push(id);
      if (x.kind === 'set') {
        const [set, also = ''] = data.split('+').map((s) => s.trim());
        thing.set = set.split(' '); if (also) thing.also = also.split(' ');
        for (const c of [...thing.set, ...(thing.also ?? [])]) if (!map(view).shapes.some((s) => s.id === c) && !map(view).labels[c]) console.log(`${x.id} ${nEn}: ${c} is not on the map`);
        for (const s of map(view).shapes) if (thing.set.includes(s.id)) points.push(...s.r.map(open).sort((a, b) => b.length - a.length)[0]);
      } else if (x.kind === 'dots') {
        const wanted = [nEn, nDe, ...thing.alt].map(plain);
        const hit = source.filter((f) => f.properties.ISO_A2 === data && [f.properties.NAME, f.properties.NAMEASCII, f.properties.NAME_EN, f.properties.NAME_DE].some((n) => wanted.includes(plain(n)))).sort((a, b) => b.properties.POP_MAX - a.properties.POP_MAX)[0];
        if (!hit) { console.log(`${x.id} ${nEn}: not found`); continue; }
        if (hit.properties.FEATURECLA === 'Admin-0 capital') console.log(`${x.id} ${nEn} is a capital in the data`);
        if (plain(hit.properties.NAME_DE) !== plain(nDe)) console.log(`${x.id} ${nEn}: German name here "${nDe}", in the data "${hit.properties.NAME_DE}"`);
        const p = proj(view).p(hit.geometry.coordinates).map(round);
        dots.push({ id, x: p[0], y: p[1] }); points.push(p); globe.push({ id, x: round(hit.geometry.coordinates[0] * 100) / 100, y: round(hit.geometry.coordinates[1] * 100) / 100 });
      } else if (x.kind === 'terr') {
        const mine = map(view).shapes.filter((s) => s.id === id);
        if (!mine.length || !map(view).labels[id]) console.log(`${x.id} ${nEn}: not on the map`);
        for (const s of mine) for (const r of s.r) points.push(...open(r));
      } else if (data.startsWith('land ')) {
        const c = data.slice(5).split(' ').map(Number);
        for (let i = 0; i < c.length; i += 2) { const l = landAt(c[i], c[i + 1]); if (l) for (const to of [feats, globe]) to.push({ key: id, geometry: { type: 'Polygon', coordinates: l } }); else console.log(`${x.id} ${nEn}: no land at ${c[i]} ${c[i + 1]}`); }
      } else if (data.startsWith('poly ')) {
        const c = data.slice(5).split(' ').map(Number), ring = c.flatMap((v, i) => (i % 2 ? [] : [[v, c[i + 1]]]));
        if (seas) water.push({ id, ring: [...ring, ring[0]] }); else for (const to of [feats, globe]) to.push({ key: id, geometry: { type: 'Polygon', coordinates: [[...ring, ring[0]]] } });
      } else {
        if (x.id === 'ocean') continue;
        const names = (data || nEn).split(',').map(plain), lim = box ? box.split(' ').map(Number) : null;
        const hits = source.filter((f) => f.geometry && namesOf(f).some((n) => names.includes(n)))
          .filter((f, i, all) => all.findIndex((o) => JSON.stringify(o.geometry) === JSON.stringify(f.geometry)) === i) // Lake Volta is in there twice: the two would cancel each other out
          .filter((f) => !lim || f.geometry.coordinates.flat(Infinity).every((v, i) => (i % 2 ? v >= lim[1] - 3 && v <= lim[3] + 3 : v >= lim[0] - 3 && v <= lim[2] + 3)));
        const missing = names.filter((n) => !hits.some((f) => namesOf(f).includes(n)));
        if (missing.length) console.log(`${x.id} ${nEn}: not in the data: ${missing}`);
        const own = hits.find((f) => namesOf(f).includes(names[0])), theirs = own?.properties.name_de ?? own?.properties.NAME_DE;
        if (theirs && ![nDe, ...thing.alt].some((n) => plain(n) === plain(theirs))) console.log(`${x.id} ${nEn}: German name here "${nDe}", in the data "${theirs}"`);
        if (seas) water.push({ id, areas: hits.map((f) => source.indexOf(f)) }); else for (const { geometry: g } of hits) { feats.push({ key: id, geometry: x.lines ? g : { ...g, coordinates: deep(g.coordinates) } }); globe.push({ key: id, geometry: g }); }
      }
    }
    if (seas) { // the borders between the seas are drawn as well, so they are made smoother together with them
      const net = seas.build(water.filter((w) => items.includes(w.id)));
      for (const w of net.items) feats.push({ key: w.also ? `${w.id}~also` : w.id, geometry: { type: 'Rings', coordinates: w.rings.map((r) => dense(seas.points(net.arcs, r)).reverse()) } });
      feats.push({ key: '#open', geometry: { type: 'MultiLineString', coordinates: net.arcs.filter((a) => a.open).map((a) => dense(seas.line(a.nodes))) } });
    }
    if (feats.length) {
      const done = shapes(proj(view).p, feats, x.lines ? 30 : 90, x.lines ? 0 : 20);
      for (const id of items) {
        const r = done.get(id);
        if (!r) { console.log(`${x.id} ${id}: nothing left on the map`); continue; }
        (layer[view] ??= []).push({ id, r: encode(r) });
        for (const l of r) points.push(...l);
      }
      for (const [k, r] of done) if (k.endsWith('~also')) layer[view].push({ id: k.split('~')[0], also: 1, r: encode(r) });
      if (seas) (layer.open ??= {})[view] = encode(done.get('#open') ?? []);
    }
    if (dots.length) (layer[view] ??= []).push(...dots);
    t.groups.push({ id: gid, view, en, de, items, frame: frame(points, view) });
  }
  if (seas) layer.globe = seas.globe(seas.build(water), MIDDLE);
  else if (globe.length) layer.globe = x.kind === 'dots' ? globe : onLand(globe, x.lines);
  if (layer.globe?.shapes) { // the same middle on the flat maps
    for (const v of new Set(t.groups.map((g) => g.view))) for (const s of layer[v]) { const at = layer.globe.shapes.find((q) => q.id === s.id && q.at)?.at; if (at && !s.also) s.at = proj(v).p(at).map(round); }
  }
  topics.push(JSON.parse(JSON.stringify(t)));
  if (t.layer) fs.writeFileSync(new URL(`layer-${x.id}.json`, OUT), JSON.stringify(layer));
  console.log(`${x.id.padEnd(6)} ${String(Object.keys(t.things).length).padStart(3)} items${t.layer ? `, ${(fs.statSync(new URL(`layer-${x.id}.json`, OUT)).size / 1024).toFixed(0)} KB` : ''}`);
}
fs.writeFileSync(new URL('extras.json', OUT), JSON.stringify(topics));

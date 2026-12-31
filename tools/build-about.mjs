// Languages, currencies, population, area, time zones, neighbours and memberships: docs/data/about.json.
// Usage: node build-about.mjs
import fs from 'node:fs';
import { topology } from 'topojson-server';
import { neighbors } from 'topojson-client';
import { FACTS, LANGUAGES, CURRENCIES, POPULATION, EU, NATO, EURO, UNCLEAR_BORDERS, MORE_BORDERS } from './content/about.mjs';
import { AREA } from './content/area.mjs';
import { home, normal, several } from './build-zones.mjs';
import { countryFeatures } from './build-maps.mjs';

const table = (t, more) => Object.fromEntries(t.trim().split('\n').map((l) => { const [k, en, de, alt] = l.split('|'); const o = { en, de }, list = [...(alt?.split(';') ?? []), ...(more?.(en, de) ?? [])].filter((x) => x && x !== en && x !== de); if (list.length) o.alt = [...new Set(list)]; return [k, o]; }));
const last = (en, de) => [en, de].filter((s) => s.includes(' ') && !s.includes('(')).map((s) => s.split(' ').at(-1));
const out = { langs: table(LANGUAGES), curs: table(CURRENCIES, last), c: {} };
const people = Object.fromEntries(POPULATION.split(/\s+/).reduce((a, x, i, l) => (i % 2 ? a : [...a, [x, Math.round(l[i + 1] * 1e6)]]), []));

// two countries are neighbours if they share a stretch of border on the map
const own = countryFeatures().filter((f) => f.own), topo = topology(Object.fromEntries(own.map((f, i) => [i, f.geometry])));
const near = neighbors(own.map((_, i) => topo.objects[i])), next = new Map(own.map((f) => [f.id, new Set()])), unclear = new Map(own.map((f) => [f.id, []]));
own.forEach((f, i) => { for (const j of near[i]) if (own[j].id !== f.id) next.get(f.id).add(own[j].id); });
for (const p of UNCLEAR_BORDERS) { const [a, b] = p.split('-'); next.get(a).delete(b); next.get(b).delete(a); unclear.get(a).push(b); unclear.get(b).push(a); }
for (const p of MORE_BORDERS) { const [a, b] = p.split('-'); next.get(a).add(b); next.get(b).add(a); }

// the nearest countries that are no neighbours: wrong answers to choose from. Far-off parts (French Guiana) don't count.
const vec = ([lon, lat]) => { const a = (lon * Math.PI) / 180, b = (lat * Math.PI) / 180; return [Math.cos(b) * Math.cos(a), Math.cos(b) * Math.sin(a), Math.sin(b)]; }, dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const coast = new Map();
for (const id of next.keys()) {
  const rings = own.filter((f) => f.id === id).flatMap((f) => (f.geometry.type === 'Polygon' ? [f.geometry.coordinates[0]] : f.geometry.coordinates.map((p) => p[0]))).sort((a, b) => b.length - a.length);
  const home = vec(rings[0][0]), near = rings.filter((r) => dot(vec(r[0]), home) > Math.cos(2000 / 6371)), step = Math.max(1, Math.floor(near.reduce((a, r) => a + r.length, 0) / 300));
  coast.set(id, near.flatMap((r) => r.filter((_, i) => i % step === 0).map(vec)));
}
const others = (id) => [...coast].filter(([k]) => k !== id && !next.get(id).has(k) && !unclear.get(id).includes(k)).map(([k, l]) => { let m = -1; for (const a of l) for (const b of coast.get(id)) { const q = dot(a, b); if (q > m) m = q; } return [m, k]; }).sort((a, b) => b[0] - a[0]).slice(0, 8).map((x) => x[1]);

for (const line of FACTS.trim().split('\n')) {
  const [id, langs, curs] = line.split(' '), list = langs.split(',');
  const o = (out.c[id] = { p: people[id], a: AREA[id], z: normal(home[id]), l: list.filter((l) => !/[+*]/.test(l)), c: curs.split(',') });
  const work = list.filter((l) => l.endsWith('*')).map((l) => l.slice(0, -1)), more = list.find((l) => l.startsWith('+'));
  if (work.length) o.w = work;
  if (several(id)?.length > 1) o.zs = several(id);
  if (more) o.more = +more;
  const n = [...next.get(id)].sort(); if (n.length) { o.n = n; o.o = others(id); }
  if (unclear.get(id).length) o.x = unclear.get(id);
  const k = [EU.includes(id) && 'EU', NATO.includes(id) && 'NATO', EURO.includes(id) && 'EURO'].filter(Boolean); if (k.length) o.k = k;
  if (!o.p) console.log('no population for', id);
}
for (const c of EURO) if (!out.c[c].c.includes('EUR')) console.log(`${c} is in the euro area but has ${out.c[c].c}`);
fs.writeFileSync(new URL('../docs/data/about.json', import.meta.url), JSON.stringify(out));
const with_ = Object.values(out.c).filter((o) => o.n);
console.log(`about.json: ${Object.keys(out.c).length} countries, ${with_.length} with neighbours, ${with_.reduce((a, o) => a + o.n.length, 0) / 2} borders, most: ${Object.entries(out.c).sort((a, b) => (b[1].n?.length ?? 0) - (a[1].n?.length ?? 0)).slice(0, 4).map(([k, o]) => k + ' ' + o.n.length).join(', ')}`);

// Languages, currencies, population, neighbours and memberships: docs/data/about.json.
// Usage: node build-about.mjs
import fs from 'node:fs';
import { topology } from 'topojson-server';
import { neighbors } from 'topojson-client';
import { FACTS, LANGUAGES, CURRENCIES, POPULATION, EU, NATO, EURO, UNCLEAR_BORDERS, MORE_BORDERS } from './content/about.mjs';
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

for (const line of FACTS.trim().split('\n')) {
  const [id, langs, curs] = line.split(' '), list = langs.split(',');
  const o = (out.c[id] = { p: people[id], l: list.filter((l) => !/[+*]/.test(l)), c: curs.split(',') });
  const work = list.filter((l) => l.endsWith('*')).map((l) => l.slice(0, -1)), more = list.find((l) => l.startsWith('+'));
  if (work.length) o.w = work;
  if (more) o.more = +more;
  const n = [...next.get(id)].sort(); if (n.length) o.n = n;
  if (unclear.get(id).length) o.x = unclear.get(id);
  const k = [EU.includes(id) && 'EU', NATO.includes(id) && 'NATO', EURO.includes(id) && 'EURO'].filter(Boolean); if (k.length) o.k = k;
  if (!o.p) console.log('no population for', id);
}
for (const c of EURO) if (!out.c[c].c.includes('EUR')) console.log(`${c} is in the euro area but has ${out.c[c].c}`);
fs.writeFileSync(new URL('../docs/data/about.json', import.meta.url), JSON.stringify(out));
const with_ = Object.values(out.c).filter((o) => o.n);
console.log(`about.json: ${Object.keys(out.c).length} countries, ${with_.length} with neighbours, ${with_.reduce((a, o) => a + o.n.length, 0) / 2} borders, most: ${Object.entries(out.c).sort((a, b) => (b[1].n?.length ?? 0) - (a[1].n?.length ?? 0)).slice(0, 4).map(([k, o]) => k + ' ' + o.n.length).join(', ')}`);

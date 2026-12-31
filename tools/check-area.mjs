// Compares the areas in content/area.mjs with the area inside the outlines of Natural Earth, calculated on the sphere.
// Usage: node check-area.mjs [from how many per cent apart a country is listed]
import fs from 'node:fs';
import { AREA } from './content/area.mjs';

const places = JSON.parse(fs.readFileSync(new URL('../docs/data/places.json', import.meta.url))), ids = places.groups.flatMap((g) => g.items);
const file = JSON.parse(fs.readFileSync(new URL('./sources/ne_10m_admin_0_countries_deu/ne_10m_admin_0_countries_deu.geojson', import.meta.url)));
const RAD = Math.PI / 180, R = 6371.0072; // the radius of a sphere with the surface of the earth
const ring = (r) => { let s = 0; for (let i = 0; i < r.length - 1; i++) s += (r[i + 1][0] - r[i][0]) * RAD * (2 + Math.sin(r[i][1] * RAD) + Math.sin(r[i + 1][1] * RAD)); return Math.abs((s * R * R) / 2); };
const areaOf = (g) => (g.type === 'Polygon' ? [g.coordinates] : g.coordinates).reduce((a, p) => a + ring(p[0]) - p.slice(1).reduce((b, h) => b + ring(h), 0), 0);
const drawn = {};
for (const { properties: p, geometry } of file.features) { const id = [p.ISO_A2_EH, p.ISO_A2, p.WB_A2].find((x) => x && x !== '-99') ?? (p.ADM0_A3 === 'KOS' ? 'XK' : p.ADM0_A3); drawn[id] = (drawn[id] ?? 0) + areaOf(geometry); }

const limit = Number(process.argv[2] ?? 4), missing = ids.filter((i) => !AREA[i]), extra = Object.keys(AREA).filter((i) => !ids.includes(i));
let far = 0;
for (const i of ids) { const d = drawn[i], off = d ? (AREA[i] / d - 1) * 100 : NaN; if (!(Math.abs(off) <= limit)) { far++; console.log(`${i} ${places.countries[i].en}: ${AREA[i]} written, ${d ? Math.round(d) : 'none'} drawn (${off.toFixed(1)} %)`); } }
console.log(`${ids.length} countries, ${far} more than ${limit} % apart; missing: ${missing.join(', ') || 'none'}; unknown: ${extra.join(', ') || 'none'}`);
process.exit(missing.length || extra.length ? 1 : 0);

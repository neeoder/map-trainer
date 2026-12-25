// Writes docs/data/map-globe.json: all countries in degrees, for the globe.
// Usage: node build-globe.mjs
//
// Borders are stored once and shared by both neighbours ("arcs", like in TopoJSON). An arc is a string of
// differences in hundredths of a degree (Google's polyline encoding). A shape is a list of rings, a ring a
// list of arc numbers; ~n means arc n backwards. Outer rings run counterclockwise, holes clockwise.
import fs from 'node:fs';
import { topology } from 'topojson-server';
import { presimplify, sphericalTriangleArea } from 'topojson-simplify';
import { merge, mesh } from 'topojson-client';
import { countryFeatures, capitals, read, VIEWS, CONTINENT_MIDDLE, LABEL } from './build-maps.mjs';
import { GROUPS } from './content/countries.mjs';

const KM2 = 6371 ** 2; // square kilometres per steradian
const DETAIL = 60; // km²: smaller triangles are left out, for small countries much smaller ones stay
const ISLAND = 40; // km²: smaller islands are left out, unless the country has little else
const RAD = Math.PI / 180, same = (a, b) => a[0] === b[0] && a[1] === b[1];

const polygons = (g) => (g.type === 'Polygon' ? [g.coordinates] : g.coordinates);
const exact = (r) => { const out = []; for (const [x, y] of r) { const p = [Math.round(x * 1000) / 1000, Math.round(y * 1000) / 1000]; if (!out.length || !same(p, out.at(-1))) out.push(p); } if (!same(out[0], out.at(-1))) out.push(out[0].slice()); return out; };
const signed = (r) => { let a = 0; for (let i = 1; i < r.length; i++) a += r[i - 1][0] * r[i][1] - r[i][0] * r[i - 1][1]; return a / 2; };
const area = (r) => { let a = 0; for (let i = 1; i < r.length; i++) a += (r[i][0] - r[i - 1][0]) * RAD * (2 + Math.sin(r[i - 1][1] * RAD) + Math.sin(r[i][1] * RAD)); return Math.abs(a / 2) * KM2; }; // km², good enough for comparing
const turned = (p) => p.map((r, i) => (signed(r) > 0 === (i === 0) ? r : r.slice().reverse()));
const inside = (r, x, y) => { let c = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) if (r[i][1] > y !== r[j][1] > y && x < ((r[j][0] - r[i][0]) * (y - r[i][1])) / (r[j][1] - r[i][1]) + r[i][0]) c = !c; return c; };

// ---- what the source files cut at the date line is joined again

const EDGE = 179.999;
/** Leaves out the points between the two ends of a stretch along the edge of the map. */
function withoutEdge(ring) {
  const r = ring.slice(0, -1), on = r.map(([x]) => Math.abs(x) > EDGE), n = r.length;
  return exact(r.filter((p, i) => !(on[i] && on[(i + 1) % n] && on[(i + n - 1) % n])).map(([x, y]) => [Math.abs(x) > EDGE ? Math.sign(x) * 180 : x, y]));
}
function joined(id, polys) {
  if (id === 'AQ') return polys.map((p) => p.map((r) => exact(r.slice(0, -1).filter(([x, y]) => Math.abs(x) < EDGE && y > -89.9)))); // the coast goes once around the pole
  const cut = polys.filter((p) => p[0].some(([x]) => Math.abs(x) > EDGE));
  if (!cut.length) return polys.map((p) => p.map(exact));
  const moved = cut.map((p) => { const west = p[0].some(([x]) => x < -EDGE); return p.map((r) => withoutEdge(r).map(([x, y]) => [west ? x + 360 : x, y])); }), ends = [];
  // both sides end at almost the same points; they have to be exactly the same
  for (const p of moved) for (const r of p) for (const q of r) if (q[0] === 180) { const e = ends.find((y) => Math.abs(y - q[1]) < 0.01); if (e === undefined) ends.push(q[1]); else q[1] = e; }
  const t = topology({ all: { type: 'MultiPolygon', coordinates: moved } }), parts = moved.map((_, i) => ({ type: 'Polygon', arcs: t.objects.all.arcs[i] }));
  const one = polygons(merge(t, parts));
  console.log(`${id}: ${cut.length} pieces at the date line become ${one.length}`);
  return [...polys.filter((p) => !cut.includes(p)).map((p) => p.map(exact)), ...one];
}

// ---- Russia lies on two continents: cut along the line between its regions at the Urals

function halves(polys) {
  const asian = new Set(['Urals', 'Siberian', 'Far Eastern']), ru = read('ne_10m_admin_1_states_provinces_lakes').filter((f) => f.properties.iso_a2 === 'RU' && f.geometry);
  const t = topology({ all: { type: 'GeometryCollection', geometries: ru.map((f) => ({ ...f.geometry, coordinates: f.geometry.type === 'Polygon' ? f.geometry.coordinates.map(exact) : f.geometry.coordinates.map((p) => p.map(exact)), id: f.properties.region })) } });
  t.objects.all.geometries.forEach((g, i) => { g.id = ru[i].properties.region; });
  const lines = mesh(t, t.objects.all, (a, b) => asian.has(a.id) !== asian.has(b.id)).coordinates.sort((a, b) => b.length - a.length);
  let line = lines.shift();
  while (lines.length) { // several pieces, end to end
    const k = lines.findIndex((l) => [l[0], l.at(-1)].some((p) => same(p, line[0]) || same(p, line.at(-1)))), l = lines.splice(k, 1)[0];
    if (same(line[0], l[0]) || same(line[0], l.at(-1))) line.reverse();
    line = [...line, ...(same(line.at(-1), l[0]) ? l : l.slice().reverse()).slice(1)];
  }
  polys.sort((a, b) => area(b[0]) - area(a[0]));
  const ring = turned(polys[0])[0].slice(0, -1), near = (p) => ring.reduce((b, q, i) => { const d = Math.hypot((q[0] - p[0]) * 0.55, q[1] - p[1]); return d < b[0] ? [d, i] : b; }, [99, 0]);
  const [da, i] = near(line[0]), [db, j] = near(line.at(-1)), mid = line.slice(1, -1), part = (from, to) => (from <= to ? ring.slice(from, to + 1) : [...ring.slice(from), ...ring.slice(0, to + 1)]);
  const one = exact([...part(i, j), ...mid.slice().reverse()]), two = exact([...part(j, i), ...mid]);
  console.log(`Urals: line of ${line.length} points, its ends are ${(da * 111).toFixed(1)} and ${(db * 111).toFixed(1)} km from the outline`);
  const [as, eu] = inside(one, 100, 60) ? [one, two] : [two, one], out = { 'RU~AS': [[as]], 'RU~EU': [[eu]] };
  // every island goes to the half whose regions are closest
  const points = { AS: [], EU: [] };
  for (const f of ru) for (const p of polygons(f.geometry)) for (const q of p[0]) points[asian.has(f.properties.region) ? 'AS' : 'EU'].push(q);
  const far = (l, [x, y]) => l.reduce((b, q) => Math.min(b, Math.hypot((((q[0] - x + 540) % 360) - 180) * 0.4, q[1] - y)), 999);
  for (const p of polys.slice(1)) { const q = p[0][0]; out[far(points.AS, q) < far(points.EU, q) ? 'RU~AS' : 'RU~EU'].push(p); }
  return out;
}

// ---- everything together

const all = countryFeatures(), shapes = new Map();
for (const c of all) {
  const polys = joined(c.id, polygons(c.geometry));
  if (c.id === 'RU') { const h = halves(polys); for (const id in h) shapes.set(id, h[id]); } else shapes.set(c.id, [...(shapes.get(c.id) ?? []), ...polys]);
}
const lakes = read('ne_50m_lakes').filter((f) => f.geometry && f.properties.scalerank <= 1).flatMap((f) => polygons(f.geometry).map((p) => p.map(exact))).filter((p) => area(p[0]) > 1500);

const size = new Map(), objects = {};
for (const [id, polys] of shapes) {
  const sized = polys.map((p) => [area(p[0]), turned(p)]).sort((a, b) => b[0] - a[0]), sum = sized.reduce((a, [n]) => a + n, 0);
  size.set(id, sum);
  const keep = sized.filter(([a], i) => a >= ISLAND || (sum < 6000 && i < 14 && a > sized[0][0] * 0.02));
  objects[id] = { type: 'MultiPolygon', coordinates: (keep.length ? keep : sized.slice(0, 1)).map(([, p]) => p) };
}
objects.lakes = { type: 'MultiPolygon', coordinates: lakes.map(turned) };
const topo = presimplify(topology(objects), sphericalTriangleArea);

// how much detail an arc keeps depends on the smallest country that it belongs to
const least = topo.arcs.map(() => DETAIL), rings = {}, users = topo.arcs.map(() => new Set());
for (const [id, o] of Object.entries(topo.objects)) {
  rings[id] = o.arcs.flat();
  const km2 = size.get(id), limit = id === 'lakes' ? DETAIL / 2 : Math.min(DETAIL * Math.min(1, Math.max(0.1, Math.sqrt(km2) / 700)), km2 / 120);
  for (const a of rings[id].flat()) { const n = a < 0 ? ~a : a; least[n] = Math.min(least[n], limit); users[n].add(id); }
}
let points = 0;
const arcs = topo.arcs.map((arc, i) => { const l = arc.filter((p) => p[2] * KM2 >= least[i]).map(([x, y]) => [Math.round(x * 100), Math.round(y * 100)]).filter((p, k, a) => !k || !same(p, a[k - 1])); return l.length > 1 ? l : [l[0], l[0]]; });
const closed = (r) => { const l = []; for (const a of r) { const p = a < 0 ? arcs[~a].slice().reverse() : arcs[a]; for (const q of p) if (!l.length || !same(q, l.at(-1))) l.push(q); } return l; };
for (const id in rings) rings[id] = rings[id].filter((r) => closed(r).length > 3);

// arcs that nobody uses any more are left out
const used = new Map(), number = (a) => { const n = a < 0 ? ~a : a; if (!used.has(n)) used.set(n, used.size); return a < 0 ? ~used.get(n) : used.get(n); };
const letters = (n) => { let v = n < 0 ? ~(n << 1) : n << 1, s = ''; while (v >= 32) { s += String.fromCharCode((32 | (v & 31)) + 63); v >>= 5; } return s + String.fromCharCode(v + 63); };
const encode = (l) => { let px = 0, py = 0, s = ''; for (const [x, y] of l) { s += letters(x - px) + letters(y - py); px = x; py = y; } points += l.length; return s; };

const two = (p) => p.map((v) => Math.round(v * 100) / 100);
/** Part of the globe as [longitude, latitude, half the width, half the height], the last two in units of the radius. */
function frame([w, s, e, n]) {
  const x = (w + e) / 2, edge = [];
  for (let i = 0; i <= 24; i++) { const t = i / 24; edge.push([w + (e - w) * t, s], [w + (e - w) * t, n], [w, s + (n - s) * t], [e, s + (n - s) * t], [x, s + (n - s) * t]); }
  let y = (s + n) / 2, b;
  for (let k = 0; k < 8; k++) {
    const f = y * RAD;
    b = edge.reduce((a, [l, p]) => { const u = (l - x) * RAD, v = p * RAD, h = Math.cos(f) * Math.sin(v) - Math.sin(f) * Math.cos(v) * Math.cos(u); return [Math.max(a[0], Math.abs(Math.cos(v) * Math.sin(u))), Math.min(a[1], h), Math.max(a[2], h)]; }, [0, 9, -9]);
    y += Math.asin((b[1] + b[2]) / 2) / RAD;
  }
  return [...two([x, y]), Math.round(b[0] * 1000) / 1000, Math.round(((b[2] - b[1]) / 2) * 1000) / 1000];
}

const out = { id: 'globe', globe: 1, shapes: [], lakes: rings.lakes.map((r) => r.map(number)), labels: {}, dots: {}, continents: {}, frames: { all: [null, null, 1, 1] } };
for (const id of shapes.keys()) out.shapes.push({ id, a: rings[id].map((r) => r.map(number)) });
for (const c of all) { if (c.main) out.labels[c.id] = two(LABEL[c.id] ?? c.label); if (c.continent) out.continents[c.id] = c.continent; }
for (const c in CONTINENT_MIDDLE) out.labels[`c:${c}`] = CONTINENT_MIDDLE[c];
for (const [id, xy] of capitals()) out.dots[id] = two(xy);
for (const g of GROUPS) out.frames[g.id] = frame(g.frame);
for (const id in VIEWS) if (VIEWS[id].box && !VIEWS[id].state) out.frames[id] = frame(VIEWS[id].box);
out.arcs = [...used].sort((a, b) => a[1] - b[1]).map(([n]) => encode(arcs[n]));

const json = JSON.stringify(out);
fs.writeFileSync(new URL('../docs/data/map-globe.json', import.meta.url), json);
console.log(`globe: ${out.shapes.length} shapes, ${out.shapes.reduce((a, s) => a + s.a.length, 0)} rings, ${out.lakes.length} lakes, ${out.arcs.length} arcs, ${points} points, ${(json.length / 1024).toFixed(0)} KB`);
console.log('without a visible shape:', out.shapes.filter((s) => !s.a.length).map((s) => s.id).join(' ') || 'none');
console.log('frames:', JSON.stringify(out.frames));

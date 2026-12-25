// Turns the Natural Earth source files into one small JSON file per map view.
// Usage: node build-maps.mjs <view> [<view> ...]     (views run fine side by side)
//
// Every view has its own projection, so that each region looks the way it does in an atlas.
// All coordinates are integers; the interesting part of a view is 10000 units wide.
import fs from 'node:fs';
import { geoAzimuthalEqualArea, geoEqualEarth, geoAlbersUsa, geoArea } from 'd3-geo';
import { topology } from 'topojson-server';
import { presimplify, simplify } from 'topojson-simplify';
import { feature as topoFeature, merge } from 'topojson-client';
import { parseCountries, GROUPS, CAPITAL_COORDS } from './content/countries.mjs';
import { STATE_VIEWS, stateItems, stateGroups } from './content/states.mjs';

const OUT = new URL('../docs/data/', import.meta.url);
const cache = {};
const read = (n) => (cache[n] ??= JSON.parse(fs.readFileSync(new URL(`sources/${n}/${n}.geojson`, import.meta.url), 'utf8')).features);

// box = [west, south, east, north]; detail = smallest triangle (in square units) worth keeping
export const VIEWS = {
  world: { projection: () => geoEqualEarth().rotate([-11, 0]), detail: 60, minRing: 150 },
  europe: { center: [13, 52], box: [-25, 33.5, 47, 71.5], detail: 55, minRing: 40 },
  asia: { center: [88, 28], box: [26, -11, 147, 55], detail: 45, minRing: 30 },
  africa: { center: [17, 2], box: [-25.5, -35.5, 60, 38], detail: 55, minRing: 40 },
  namerica: { center: [-92, 42], box: [-150, 7, -53, 72], detail: 45, minRing: 40 },
  samerica: { center: [-59, -21], box: [-83, -56, -33, 13], detail: 60, minRing: 40 },
  oceania: { center: [160, -17], box: [112, -47.5, 190, 14], detail: 45, minRing: 30 },
  ...Object.fromEntries(Object.entries(STATE_VIEWS).map(([id, v]) => [id, { ...v, state: id }])),
};

const MARGIN = 0.7; // extra map on every side, so that tall phones and wide monitors see no edge
const round = Math.round;

function rewound(geometry) {
  // d3 needs outer rings clockwise; a wrong one would cover the whole globe
  const polys = geometry.type === 'Polygon' ? [geometry.coordinates] : geometry.coordinates;
  const area = (r) => geoArea({ type: 'Polygon', coordinates: [r] });
  return {
    type: 'MultiPolygon',
    coordinates: polys.map((p) => p.map((r, i) => ((area(r) > 2 * Math.PI) === (i === 0) ? r.slice().reverse() : r))),
  };
}

function collect(projection, geometry) {
  const lines = [];
  let line = null;
  const sink = {
    point(x, y) { line?.push([x, y]); },
    lineStart() { line = []; },
    lineEnd() { if (line.length > 1) lines.push(line); line = null; },
    polygonStart() {}, polygonEnd() {}, sphere() {},
  };
  const stream = projection.stream(sink);
  const sendLine = (l, closed) => { stream.lineStart(); for (let i = 0; i < l.length - (closed ? 1 : 0); i++) stream.point(l[i][0], l[i][1]); stream.lineEnd(); };
  if (geometry.type.endsWith('Polygon') || geometry.type === 'Rings') { // rings: one area whose inside lies on their right, as d3 wants it
    for (const p of geometry.type === 'Rings' ? [geometry.coordinates] : rewound(geometry).coordinates) { stream.polygonStart(); for (const r of p) sendLine(r, true); stream.polygonEnd(); }
    for (const l of lines) if (l[0][0] !== l.at(-1)[0] || l[0][1] !== l.at(-1)[1]) l.push(l[0].slice());
  } else for (const l of geometry.type === 'LineString' ? [geometry.coordinates] : geometry.coordinates) sendLine(l, false);
  return lines;
}

const ringArea = (r) => { let a = 0; for (let i = 0, j = r.length - 1; i < r.length; j = i++) a += r[j][0] * r[i][1] - r[i][0] * r[j][1]; return Math.abs(a / 2); };

function makeProjection(v) {
  if (v.usa) return { p: geoAlbersUsa().scale(12500).translate([5000, 3100]), ext: [0, 0, 10000, 6200], clip: [-50, -50, 10050, 6250] };
  if (v.projection) {
    const p = v.projection().scale(1).translate([0, 0]).precision(0.1);
    const pts = collect(p, { type: 'MultiLineString', coordinates: sphereOutline() }).flat();
    const [x0, , x1] = bbox(pts);
    const s = 10000 / (x1 - x0);
    p.scale(s).precision(0.5);
    const b = bbox(collect(p, { type: 'MultiLineString', coordinates: sphereOutline() }).flat());
    p.translate([-b[0], -b[1]]);
    return { p, ext: [0, 0, 10000, round(b[3] - b[1])], clip: null, sphere: true };
  }
  const p = geoAzimuthalEqualArea().rotate([-v.center[0], -v.center[1]]).scale(1000).translate([0, 0]).precision(0);
  let b = boxBounds(p, v.box);
  p.scale((1000 * 10000) / (b[2] - b[0]));
  b = boxBounds(p, v.box);
  p.translate([-b[0], -b[1]]);
  const w = 10000, h = round(b[3] - b[1]);
  const mx = w * MARGIN + Math.max(0, h - w) * 0.6, my = h * MARGIN + Math.max(0, w - h) * 0.6;
  const clip = [-mx, -my, w + mx, h + my].map(round);
  p.clipExtent([[clip[0], clip[1]], [clip[2], clip[3]]]);
  return { p, ext: [0, 0, w, h], clip };
}

function sphereOutline() {
  const e = 1e-4, l = [], r = [];
  for (let a = -90; a <= 90; a += 1) { l.push([-169 + e, a]); r.push([-169 - e, a]); }
  return [l, r];
}

const bbox = (pts) => pts.reduce((b, [x, y]) => [Math.min(b[0], x), Math.min(b[1], y), Math.max(b[2], x), Math.max(b[3], y)], [1e9, 1e9, -1e9, -1e9]);

function boxBounds(p, [w, s, e, n]) {
  const pts = [];
  for (let i = 0; i <= 40; i++) {
    const t = i / 40;
    for (const q of [[w + (e - w) * t, s], [w + (e - w) * t, n], [w, s + (n - s) * t], [e, s + (n - s) * t]]) { const r = p(q); if (r) pts.push(r); }
  }
  return bbox(pts);
}

/** Projects features ([{ key, geometry }]) and simplifies them together, so that shared borders stay shared. */
export function shapes(p, feats, detail, minRing = 12) {
  const raw = new Map();
  for (const { key, geometry } of feats) {
    const lines = collect(p, geometry).map((l) => l.map(([x, y]) => [round(x * 4) / 4, round(y * 4) / 4]));
    if (lines.length) raw.set(key, [...(raw.get(key) ?? []), ...lines]);
  }
  const objects = Object.fromEntries([...raw].map(([k, l]) => [k, { type: 'MultiLineString', coordinates: l }]));
  const topo = simplify(presimplify(topology(objects)), detail);
  const out = new Map();
  for (const [key, original] of raw) {
    const lines = topoFeature(topo, topo.objects[key]).geometry.coordinates;
    const closed = original[0][0][0] === original[0].at(-1)[0] && original[0][0][1] === original[0].at(-1)[1];
    let keep = lines.filter((l) => (closed ? l.length > 3 && ringArea(l) >= minRing : l.length > 1));
    const full = original.reduce((a, r) => a + ringArea(r), 0);
    if (closed && keep.reduce((a, r) => a + ringArea(r), 0) < full * 0.8) {
      // small countries: keep their real shape instead of a crumb
      const sorted = original.map((r) => [ringArea(r), r]).sort((a, b) => b[0] - a[0]);
      keep = sorted.filter(([a], i) => i < 12 && a > sorted[0][0] * 0.02).map(([, r]) => (r.length > 80 ? thin(r, detail / 12) : r));
    }
    if (keep.length) out.set(key, keep);
  }
  return out;
}

function thin(ring, detail) {
  const t = simplify(presimplify(topology({ r: { type: 'LineString', coordinates: ring } })), detail);
  const r = topoFeature(t, t.objects.r).geometry.coordinates;
  return r.length > 3 ? r : ring;
}

export const encode = (lines) => lines.map((l) => {
  const out = []; let px = 0, py = 0;
  for (const [x, y] of l) { const a = round(x), b = round(y); if (out.length && a === px && b === py) continue; out.push(a - px, b - py); px = a; py = b; }
  return out;
});

export { makeProjection, boxBounds, collect, bbox, ringArea, read };

const CONTINENT = { 'Seven seas (open ocean)': null, Africa: 'AF', Antarctica: 'AN', Asia: 'AS', Europe: 'EU', 'North America': 'NA', 'South America': 'SA', Oceania: 'OC' };
const MERGE = { ESB: 'CY', WSB: 'CY', USG: 'CU', CLP: null, BRI: 'BR', ATC: null, CSI: null, IOA: null, PGA: null, SCR: null, BRT: 'X-BRT' };

export function countryFeatures() {
  const own = new Set(parseCountries().map((c) => c.id));
  const list = [];
  // The German edition leaves two disputed areas empty, which would look like lakes. The provinces around
  // them go underneath the countries, so that only the gap itself stays visible.
  for (const [code, id, en, de, label, continent] of [['IL-Z', 'X-GOL', 'Golan Heights (disputed)', 'Golanhöhen (umstritten)', [35.78, 33.05], 'AS'], ['SD-KS', 'X-ABY', 'Abyei (disputed)', 'Abyei (umstritten)', [28.4, 9.8], 'AF']]) {
    const f = read('ne_10m_admin_1_states_provinces_lakes').find((s) => s.properties.iso_3166_2 === code);
    if (f) list.push({ id, continent, own: false, label, names: [en, de], of: null, main: true, geometry: f.geometry }); else console.log('NO SHAPE for ' + code);
  }
  for (const f of read('ne_10m_admin_0_countries_deu')) {
    const q = f.properties;
    let id = q.ISO_A2_EH !== '-99' ? q.ISO_A2_EH : q.ISO_A2;
    if (q.ADM0_A3 in MERGE) id = MERGE[q.ADM0_A3];
    if (!id) continue;
    const base = { id, continent: CONTINENT[q.CONTINENT] ?? null, own: own.has(id), label: [q.LABEL_X, q.LABEL_Y], names: [q.NAME_EN, q.NAME_DE], of: q.SOVEREIGNT, main: !(q.ADM0_A3 in MERGE) };
    if (id === 'FR') {
      // French Guiana, Guadeloupe, Martinique, Réunion and Mayotte are far from France: separate shapes
      const parts = { GF: [], GP: [], MQ: [], RE: [], YT: [], FR: [] };
      for (const p of f.geometry.coordinates) {
        const [x, y] = p[0][0];
        const k = x < -51 && x > -55 && y < 7 ? 'GF' : x < -60 && y > 15.5 ? 'GP' : x < -60 && y > 14 ? 'MQ' : x > 55 && y < -20 ? 'RE' : x > 44 && x < 46 && y < -12 ? 'YT' : 'FR';
        parts[k].push(p);
      }
      const extra = { GF: ['French Guiana', 'Französisch-Guayana', 'SA', [-53.1, 3.9]], GP: ['Guadeloupe', 'Guadeloupe', 'NA', [-61.5, 16.2]], MQ: ['Martinique', 'Martinique', 'NA', [-61, 14.65]], RE: ['Réunion', 'Réunion', 'AF', [55.5, -21.1]], YT: ['Mayotte', 'Mayotte', 'AF', [45.15, -12.8]] };
      list.push({ ...base, geometry: { type: 'MultiPolygon', coordinates: parts.FR } });
      for (const k in extra) if (parts[k].length) list.push({ id: k, own: false, continent: extra[k][2], label: extra[k][3], names: extra[k].slice(0, 2), of: 'France', main: true, geometry: { type: 'MultiPolygon', coordinates: parts[k] } });
    } else list.push({ ...base, geometry: f.geometry });
  }
  return list;
}

/** All countries, with Russia split along its regions at the Urals: it lies on two continents. */
export function worldFeatures(all) {
  const asian = new Set(['Urals', 'Siberian', 'Far Eastern']);
  const ru = read('ne_10m_admin_1_states_provinces_lakes').filter((f) => f.properties.iso_a2 === 'RU' && f.geometry);
  const half = (id, asia) => { // one outline without the borders of the regions, which would show as thin lines
    const t = topology({ all: { type: 'GeometryCollection', geometries: ru.filter((f) => asian.has(f.properties.region) === asia).map((f) => f.geometry) } });
    return { id, geometry: merge(t, t.objects.all.geometries) };
  };
  return [half('RU~AS', true), half('RU~EU', false), ...all.filter((c) => c.id !== 'RU')]; // first, so that the neighbours draw the border on top
}
export const CONTINENT_MIDDLE = { EU: [18, 51], AS: [92, 42], AF: [19, 6], NA: [-101, 46], SA: [-60, -13], OC: [134, -25], AN: [40, -79] };
export const LABEL = { KI: [173, 1.4] }; // the main islands, not the middle of the ocean

function buildView(id) {
  const v = VIEWS[id];
  const { p, ext, clip, sphere } = makeProjection(v);
  const all = countryFeatures();
  const out = { id, w: ext[2], h: ext[3], clip: clip ?? [0, 0, ext[2], ext[3]], shapes: [], labels: {}, frames: {}, dots: {} };
  const put = (map, extra = () => ({})) => { for (const [key, lines] of map) out.shapes.push({ id: key, ...extra(key), r: encode(lines) }); };

  if (v.state) {
    const items = stateItems(id, read);
    const own = shapes(p, items.map((s) => ({ key: s.id, geometry: s.geometry })), v.detail ?? 45, 40);
    put(own);
    for (const g of stateGroups(id) ?? []) {
      const missing = g.items.filter((i) => !own.has(i)); if (missing.length) console.log(`${g.id}: no shape for ${missing}`);
      const b = bbox(g.items.flatMap((i) => own.get(i) ?? []).flat()), pad = 0.03 * Math.max(b[2] - b[0], b[3] - b[1]);
      out.frames[g.id] = [b[0] - pad, b[1] - pad, b[2] + pad, b[3] + pad].map(round);
    }
    if (!v.usa) put(shapes(p, all.filter((c) => c.id !== v.country).map((c) => ({ key: c.id, geometry: c.geometry })), 40, 200), () => ({ ctx: 1 }));
    for (const s of items) { const q = p(s.label); if (q) out.labels[s.id] = q.map(round); if (s.capital) { const c = p(s.capital); if (c) out.dots[s.id] = c.map(round); } }
    out.frames.all = ext;
  } else {
    let feats = all;
    if (id === 'world') {
      feats = worldFeatures(all);
      out.continents = {};
      for (const c of all) if (c.continent) out.continents[c.id] = c.continent;
      for (const c in CONTINENT_MIDDLE) out.labels['c:' + c] = p(CONTINENT_MIDDLE[c]).map(round);
      out.sphere = encode(collect(p, { type: 'MultiLineString', coordinates: sphereOutline() }));
    }
    put(shapes(p, feats.map((c) => ({ key: c.id, geometry: c.geometry })), v.detail, v.minRing));
    for (const c of all) if (c.main) { const q = p(c.label); if (q && (!clip || (q[0] > clip[0] && q[0] < clip[2] && q[1] > clip[1] && q[1] < clip[3]))) out.labels[c.id] = q.map(round); }
    for (const g of GROUPS) if (g.view === id || id === 'world') out.frames[g.id] = boxBounds(p, g.frame).map(round);
    out.frames.all = ext;
    for (const c in LABEL) if (out.labels[c]) out.labels[c] = p(LABEL[c]).map(round);
    const caps = capitals();
    for (const [cid, xy] of caps) { const q = p(xy); if (q && (!clip || (q[0] > clip[0] && q[0] < clip[2] && q[1] > clip[1] && q[1] < clip[3]))) out.dots[cid] = q.map(round); }
  }
  if (!v.usa) {
    const lakes = read('ne_50m_lakes').filter((f) => f.geometry && (id === 'world' ? f.properties.scalerank === 0 : f.properties.scalerank <= 3));
    out.lakes = [...shapes(p, lakes.map((f, i) => ({ key: `l${i}`, geometry: f.geometry })), v.detail ?? 14, 120).values()].flatMap(encode);
  }
  fs.mkdirSync(OUT, { recursive: true });
  const json = JSON.stringify(out);
  fs.writeFileSync(new URL(`map-${id}.json`, OUT), json);
  const pts = out.shapes.reduce((a, s) => a + s.r.reduce((b, r) => b + r.length / 2, 0), 0);
  console.log(`${id.padEnd(9)} ${String(out.shapes.length).padStart(4)} shapes  ${String(pts).padStart(6)} points  ${(json.length / 1024).toFixed(0).padStart(4)} KB  size ${out.w}x${out.h}  dots ${Object.keys(out.dots).length}`);
}

let capCache;
export function capitals() {
  if (capCache) return capCache;
  const places = read('ne_10m_populated_places').map((f) => ({ ...f.properties, xy: f.geometry.coordinates }));
  const plain = (s) => (s ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z]/g, '');
  capCache = new Map();
  for (const c of parseCountries()) {
    if (CAPITAL_COORDS[c.id]) { capCache.set(c.id, CAPITAL_COORDS[c.id]); continue; }
    const names = [c.capEn, c.capDe, ...c.capAlt].map(plain);
    const hit = places.filter((q) => q.ISO_A2 === c.id || (c.id === 'XK' && q.ADM0_A3 === 'KOS'))
      .filter((q) => [q.NAME, q.NAMEASCII, q.NAME_EN, q.NAME_DE, ...(q.NAMEALT ?? '').split('|')].some((n) => names.includes(plain(n))))
      .sort((a, b) => b.POP_MAX - a.POP_MAX)[0];
    if (hit) capCache.set(c.id, hit.xy); else console.log(`NO PLACE for ${c.id} ${c.capEn}`);
  }
  return capCache;
}

if (process.argv[1]?.endsWith('build-maps.mjs')) for (const id of process.argv.slice(2)) buildView(id);

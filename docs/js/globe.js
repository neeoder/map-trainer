// The globe: the same places in the same colours as on the flat map, on a sphere that can be turned.
// MapView (map.js) hands over to these functions while its view is the globe. North is always up. Places are
// [longitude, latitude], and the camera is { x, y, k, ox, oy }: longitude and latitude in the middle, the radius in
// screen pixels, and how far the middle of the globe is away from the middle of the free area.
//
// Every border is stored once ("arc") and put on the screen once per picture; the outlines on both sides are made
// from the same points, so that neighbours fit together exactly.

const RAD = Math.PI / 180;
const STEP = 2.5; // degrees: longer stretches get points in between, because on the globe they are curved
const CLOSE = [0.6, 1.2, 2.2]; // screen pixels: points that are closer together than this are left out: at rest, while moving, while moving on a slow device
const LOOSE = 0.35; // near the edge the surface moves so slowly that it can't follow the finger; this is where it stops trying

export const WHOLE = [null, null, 1, 1]; // the whole globe, turned the way it is (frames.all in the data is the same)

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const wrap = (lon) => ((((lon + 180) % 360) + 360) % 360) - 180;
const vector = ([lon, lat]) => { const a = lon * RAD, b = lat * RAD, c = Math.cos(b); return [c * Math.cos(a), c * Math.sin(a), Math.sin(b)]; };
const place = ([x, y, z]) => [Math.atan2(y, x) / RAD, Math.asin(clamp(z, -1, 1)) / RAD];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
/** The angle between two places, in radians. */
export const apart = (a, b) => Math.acos(clamp(dot(vector(a), vector(b)), -1, 1));

// ---- the data

function readArc(s) { // differences in hundredths of a degree, see tools/build-globe.mjs
  const out = []; let i = 0, x = 0, y = 0, lon, lat;
  const number = () => { let n = 0, shift = 0, b; do { b = s.charCodeAt(i++) - 63; n |= (b & 31) << shift; shift += 5; } while (b >= 32); return n & 1 ? ~(n >> 1) : n >> 1; };
  while (i < s.length) {
    x += number(); y += number();
    if (lon !== undefined) {
      const dx = wrap(x / 100 - lon), dy = y / 100 - lat, n = Math.ceil(Math.max(Math.abs(dx) * Math.cos(lat * RAD), Math.abs(dy)) / STEP);
      for (let j = 1; j < n; j++) out.push(...vector([lon + (dx * j) / n, lat + (dy * j) / n]));
    }
    lon = x / 100; lat = y / 100;
    out.push(...vector([lon, lat]));
  }
  return Float32Array.from(out);
}

/** The middle of some points on the sphere and how far the others are away from it. */
function cap(lists) {
  let x = 0, y = 0, z = 0, least = 1;
  for (const p of lists) for (let i = 0; i < p.length; i += 3) { x += p[i]; y += p[i + 1]; z += p[i + 2]; }
  const l = Math.hypot(x, y, z) || 1, mid = [x / l, y / l, z / l];
  for (const p of lists) for (let i = 0; i < p.length; i += 3) least = Math.min(least, p[i] * mid[0] + p[i + 1] * mid[1] + p[i + 2] * mid[2]);
  return { mid, reach: Math.acos(clamp(least, -1, 1)) };
}

/** What an arc adds to the area of a ring, as seen from above the middle of the ring, in units of the radius squared. */
function areaOf(p, [a, b, c]) {
  let sum = 0;
  for (let i = 3; i < p.length; i += 3) sum += (p[i - 2] * p[i + 2] - p[i - 1] * p[i + 1]) * a + (p[i - 1] * p[i] - p[i - 3] * p[i + 2]) * b + (p[i - 3] * p[i + 1] - p[i - 2] * p[i]) * c;
  return sum / 2;
}

export function prepare(view) {
  const lists = view.arcs.map(readArc), lines = lists.length;
  for (let lon = -180; lon < 180; lon += 30) lists.push(Float32Array.from(Array.from({ length: 41 }, (_, i) => vector([lon, -80 + i * 4])).flat())); // the faint grid
  for (let lat = -60; lat <= 60; lat += 30) lists.push(Float32Array.from(Array.from({ length: 91 }, (_, i) => vector([i * 4, lat])).flat()));
  let at = 0;
  const arcs = lists.map((p) => { const a = { p, at, n: p.length / 3, len: 0, all: true, turn: 0, ...cap([p]) }; at += a.n; return a; });
  const ring = (list) => {
    const c = cap(list.map((a) => lists[a < 0 ? ~a : a]));
    return { arcs: list, ...c, area: Math.abs(list.reduce((sum, a) => sum + (a < 0 ? -areaOf(lists[~a], c.mid) : areaOf(lists[a], c.mid)), 0)), on: false };
  };
  const shapes = view.shapes.map((s) => { const rings = s.a.map(ring); return { id: s.id.split('~')[0], part: s.id, ctx: false, closed: true, rings, area: rings.reduce((a, r) => a + r.area, 0) }; });
  // a border is what two countries share; the line between the two halves of Russia is none
  const owner = new Map(), sides = [];
  for (const s of shapes) for (const r of s.rings) for (const a of r.arcs) { const n = a < 0 ? ~a : a, o = owner.get(n); if (o && o !== s) sides.push([n, o, s]); owner.set(n, s); }
  return { arcs, shapes, lakes: view.lakes.map(ring), sides, borders: sides.filter(([, a, b]) => a.id !== b.id).map(([n]) => n), grid: arcs.slice(lines), xy: new Float32Array(at * 2), front: new Uint8Array(at), turn: 0, key: '' };
}

// ---- camera

export const middle = (map) => { const f = map.free(); return [f.x + f.w / 2 + (map.cam.ox ?? 0), f.y + f.h / 2 + (map.cam.oy ?? 0)]; };
/** The radius at which the whole globe fits. */
export const whole = (map) => { const f = map.free(); return Math.min(f.w, f.h) / 2 - 8; };
/** Right, up and towards the viewer, as directions on the globe. */
function axes({ x, y }) { const a = x * RAD, b = y * RAD, sa = Math.sin(a), ca = Math.cos(a), sb = Math.sin(b), cb = Math.cos(b); return [[-sa, ca, 0], [-sb * ca, -sb * sa, cb], [cb * ca, cb * sa, sb]]; }

/** Screen position and how much the place faces the viewer: 1 in the middle, 0 at the edge, below 0 on the far side. */
export function toScreen(map, p) { const v = vector(p), [r, u, o] = axes(map.cam), [cx, cy] = middle(map), { k } = map.cam; return [cx + k * dot(v, r), cy - k * dot(v, u), dot(v, o)]; }
export function toPlace(map, sx, sy) {
  const [cx, cy] = middle(map), x = (sx - cx) / map.cam.k, y = (cy - sy) / map.cam.k, far = x * x + y * y;
  if (far > 1) return null;
  const [r, u, o] = axes(map.cam), z = Math.sqrt(1 - far);
  return place([0, 1, 2].map((i) => x * r[i] + y * u[i] + z * o[i]));
}

export function target(map, [x, y, w, h], pad = 14) {
  const f = map.free(), k = Math.min((f.w / 2 - pad) / w, (f.h / 2 - pad) / h);
  // without a place of its own the globe stays the way it is; only a view from above a pole is brought back a little
  return { x: x ?? map.cam.x, y: y ?? clamp(map.cam.y, -35, 45), k: Math.min(w === 1 && h === 1 ? whole(map) : k, map.maxK()), ox: 0, oy: 0 };
}

/** The middle of some places. */
export function centre(places) { const v = places.map(vector), sum = [0, 1, 2].map((i) => v.reduce((a, p) => a + p[i], 0)); return place(sum.map((n) => n / (Math.hypot(...sum) || 1))); }
/** The part of the globe that shows all these places. */
export function around(places, least = 0.05) {
  const v = places.map(vector);
  let [x, y] = centre(places), w = 0, h = 0;
  for (let n = 0; n < 6; n++) {
    const [r, u, o] = axes({ x, y }), a = [9, 9, -9, -9];
    for (const p of v) { const px = dot(p, r), py = dot(p, u); a[0] = Math.min(a[0], px); a[1] = Math.min(a[1], py); a[2] = Math.max(a[2], px); a[3] = Math.max(a[3], py); }
    w = (a[2] - a[0]) / 2; h = (a[3] - a[1]) / 2;
    const mx = (a[0] + a[2]) / 2, my = (a[1] + a[3]) / 2, z = Math.sqrt(Math.max(0, 1 - mx * mx - my * my));
    if (Math.hypot(mx, my) < 1e-3) break;
    [x, y] = place([0, 1, 2].map((i) => mx * r[i] + my * u[i] + z * o[i]));
  }
  return [x, y, clamp(w * 1.12, least, 1), clamp(h * 1.2, least, 1)];
}
/** Points along the outline of some countries, at most `reach` (radians) away from a place. */
export function outlineOf(map, ids, from, reach = 9, least = 0) {
  const out = [], L = map.layer?.globe, G = L ?? map.view.ready, mid = from && vector(from), close = Math.cos(Math.min(reach, Math.PI));
  for (const s of L ? map.layer.shapes : map.shapes) if (ids.includes(s.id) || ids.includes(s.part)) for (const a of L ? s.arcs : s.rings.flatMap((r) => (r.area >= least ? r.arcs : []))) { const { p } = G.arcs[a < 0 ? ~a : a]; for (let i = 0; i < p.length; i += 9) { const q = [p[i], p[i + 1], p[i + 2]]; if (!mid || dot(q, mid) >= close) out.push(place(q)); } }
  return out;
}
/** The lines of a river, as lists of places. */
export const linesOf = (map, s) => s.arcs.map((n) => { const { p } = map.layer.globe.arcs[n], out = []; for (let i = 0; i < p.length; i += 3) out.push(place([p[i], p[i + 1], p[i + 2]])); return out; });
export const midOf = (shape) => place(shape.rings.reduce((a, r) => (r.area > a.area ? r : a)).mid);
export const onDisc = (map, sx, sy) => { const [cx, cy] = middle(map); return Math.hypot(sx - cx, sy - cy) < map.cam.k + 8; };
/** A section between two others. */
export const mix = (a, b, t) => a.map((v, i) => (i ? v + (b[i] - v) * t : wrap(v + wrap(b[0] - v) * t)));
/** Whether a place lies in a part of the globe. */
export function holds([x, y, w, h], p) { const v = vector(p), [r, u, o] = axes({ x, y }); return Math.abs(dot(v, r)) < w && Math.abs(dot(v, u)) < h && dot(v, o) > 0; }

/** Turns the globe so that what is at the first screen position comes to the second one. */
export function drag(map, [ax, ay], [bx, by]) {
  const c = map.cam, [mx, my] = middle(map), b = c.y * RAD, sin = Math.sin(b), cos = Math.cos(b);
  let x = (ax - mx) / c.k, y = (my - ay) / c.k; const far = Math.hypot(x, y); if (far > 0.96) { x *= 0.96 / far; y *= 0.96 / far; }
  const z = Math.sqrt(1 - x * x - y * y), side = z * cos - y * sin;
  const east = (bx - ax) / c.k / (side < 0 ? Math.min(side, -LOOSE) : Math.max(side, LOOSE)), north = (east * x * sin - (ay - by) / c.k) / Math.max(z, LOOSE);
  c.x = wrap(c.x - east / RAD); c.y = clamp(c.y + north / RAD, -90, 90);
}
/** Enlarges the globe; what is at a screen position comes to another one (or stays, without the second). */
export function zoom(map, factor, at, to = at) {
  const [mx, my] = middle(map), p = at && toPlace(map, ...at);
  map.cam.k *= factor; map.clamp();
  if (!p || Math.hypot(to[0] - mx, to[1] - my) > map.cam.k * 0.96) return;
  for (let i = 0; i < 3; i++) drag(map, toScreen(map, p), to);
}

/** The way from one camera to another: `t` from 0 to 1. A long way leads past a view from further away. */
export function between(map, from, to) {
  const turn = wrap(to.x - from.x), way = apart([from.x, from.y], [to.x, to.y]), f = map.free(), near = Math.min(from.k, to.k);
  const lift = Math.max(0, Math.log(near / Math.max((0.8 * Math.min(f.w, f.h)) / Math.max(way, 1e-6), Math.min(near, whole(map)))));
  return { way, at: (t) => ({ x: wrap(from.x + turn * t), y: from.y + (to.y - from.y) * t, k: Math.exp(Math.log(from.k) + Math.log(to.k / from.k) * t - lift * 4 * t * (1 - t)), ox: (from.ox ?? 0) * (1 - t) + (to.ox ?? 0) * t, oy: (from.oy ?? 0) * (1 - t) + (to.oy ?? 0) * t }) };
}

// ---- drawing

/** Puts everything that is in sight on the screen positions of the current camera. */
function look(map, close = CLOSE[0]) {
  const G = map.view.ready, { x, y, k } = map.cam, [cx, cy] = middle(map), key = [x, y, k, cx, cy, map.w, map.h, close].join();
  if (G.key === key) return G;
  G.key = key; G.turn++;
  const [[r0, r1], [u0, u1, u2], o] = axes(map.cam), [o0, o1, o2] = o, { xy, front } = G;
  const far = Math.max(...[[0, 0], [map.w, 0], [0, map.h], [map.w, map.h]].map(([a, b]) => Math.hypot(a - cx, b - cy))), cone = far < k ? Math.asin(far / k) : Math.PI / 2;
  const near = close * close, limb = Math.max(1, k / 4); // along the edge longer steps are enough, the circle hardly bends there
  const put = (a) => {
    if (a.turn === G.turn) return;
    a.turn = G.turn;
    const { p, n } = a; let to = a.at, lx = 0, ly = 0, was = 0, sx = 0, sy = 0, skipped = false, all = true;
    for (let i = 0, j = 0; i < n; i++, j += 3) {
      const X = p[j], Y = p[j + 1], Z = p[j + 2], z = X * o0 + Y * o1 + Z * o2 >= 0 ? 1 : 0;
      let px = X * r0 + Y * r1, py = X * u0 + Y * u1 + Z * u2;
      if (!z) { const l = 1 / (Math.sqrt(px * px + py * py) || 1); px *= l; py *= l; all = false; } // what lies behind is pushed to the edge
      px = cx + k * px; py = cy - k * py;
      if (i > 0 && z !== was && skipped) { xy[to * 2] = lx = sx; xy[to * 2 + 1] = ly = sy; front[to++] = was; }
      const dx = px - lx, dy = py - ly;
      skipped = i > 0 && i < n - 1 && z === was && dx * dx + dy * dy < (z ? near : limb);
      sx = px; sy = py; was = z;
      if (!skipped) { xy[to * 2] = lx = px; xy[to * 2 + 1] = ly = py; front[to++] = z; }
    }
    a.len = to - a.at; a.all = all;
  };
  const seen = (c) => Math.acos(clamp(dot(c.mid, o), -1, 1)) < c.reach + cone;
  const ring = (r) => { r.on = r.reach * k > 0.4 && seen(r); if (r.on) for (const a of r.arcs) put(G.arcs[a < 0 ? ~a : a]); };
  for (const s of G.shapes) s.rings.forEach(ring);
  G.lakes.forEach(ring);
  G.lines = G.borders.map((n) => G.arcs[n]).filter(seen);
  G.lines.forEach(put); G.grid.forEach(put);
  return G;
}

function addRing(g, G, r) {
  const { xy } = G; let open = false;
  for (const n of r.arcs) {
    const a = G.arcs[n < 0 ? ~n : n], step = n < 0 ? -1 : 1;
    for (let i = n < 0 ? a.at + a.len - 1 : a.at, c = a.len; c > 0; c--, i += step) if (open) g.lineTo(xy[i * 2], xy[i * 2 + 1]); else { g.moveTo(xy[i * 2], xy[i * 2 + 1]); open = true; }
  }
  g.closePath();
}
function addLine(g, G, a) { // only what lies in front
  const { xy, front } = G; let pen = false;
  for (let i = a.at, end = a.at + a.len; i < end; i++) {
    if (i > a.at && (a.all || front[i] || front[i - 1])) { if (!pen) g.moveTo(xy[i * 2 - 2], xy[i * 2 - 1]); g.lineTo(xy[i * 2], xy[i * 2 + 1]); pen = true; } else pen = false;
  }
}
const fill = (g, G, shapes, color) => { g.beginPath(); for (const s of shapes) for (const r of s.rings) if (r.on) addRing(g, G, r); g.fillStyle = color; g.fill(); };
/** The outline of some shapes, as far as it lies in front. */
export function trace(map, g, shapes, G) {
  const once = new Set();
  g.beginPath();
  if (map.layer?.globe) { const L = lay(map); for (const s of shapes) for (const n of s.arcs) addLine(g, L.arcs[n], L.arcs[n]); return; }
  G ??= look(map);
  for (const s of shapes) for (const r of s.rings) if (r.on) for (const a of r.arcs) once.add(a < 0 ? ~a : a);
  for (const n of once) addLine(g, G, G.arcs[n]);
}

/** `close`: given while the globe moves. Then lines are one real pixel wide, which is several times faster. */
function picture(map, g, close) {
  const G = look(map, close), { colors: c, dpr, paint } = map, { k } = map.cam, [cx, cy] = middle(map), thin = close ? 1 / dpr : 9;
  g.setTransform(dpr, 0, 0, dpr, 0, 0);
  g.fillStyle = c.space; g.fillRect(0, 0, map.w, map.h);
  g.beginPath(); g.arc(cx, cy, k, 0, 7); g.fillStyle = c.sea; g.fill();
  g.lineJoin = 'bevel'; g.lineCap = 'butt';
  if (map.zones) bands(map, g);
  if (map.layer?.globe && map.layer.under && paint.size) seas(map, g, close);
  g.beginPath(); for (const a of G.grid) addLine(g, G, a); g.strokeStyle = c.grid; g.lineWidth = Math.min(1, thin); g.stroke();
  const groups = new Map(), lined = new Map(), add = (m, key, s) => { if (m.has(key)) m.get(key).push(s); else m.set(key, [s]); };
  for (const s of G.shapes) { const p = paint.get(s.id) ?? paint.get(s.part); add(groups, p?.fill ?? map.zones?.land(s.id) ?? c.land, s); if (p?.line) add(lined, p.line, s); }
  for (const [color, shapes] of groups) fill(g, G, shapes, color);
  if (map.zones) zoneParts(map, g, G, close);
  fill(g, G, [{ rings: G.lakes }], c.sea);
  g.beginPath(); for (const a of G.lines) addLine(g, G, a); g.strokeStyle = c.border; g.lineWidth = Math.min(clamp(k / 500, 0.6, 1), thin); g.stroke();
  g.lineJoin = 'round';
  for (const [color, shapes] of lined) { trace(map, g, shapes, G); g.strokeStyle = color; g.lineWidth = 1.8; g.stroke(); }
  if (map.zones?.chosen && map.zones.chosen.part == null && map.zones.land(map.zones.chosen.id)) { trace(map, g, G.shapes.filter((s) => s.id === map.zones.chosen.id), G); g.strokeStyle = c.accent; g.lineWidth = 2.4; g.stroke(); }
  if (map.lit?.split) { // the borders between continents or regions
    const { id, split } = map.lit, seams = (G.seams ??= {})[id] ??= G.sides.filter(([, a, b]) => split(a.part) !== split(b.part)).map(([n]) => G.arcs[n]);
    g.beginPath(); for (const a of seams) if (a.turn === G.turn) addLine(g, G, a); g.strokeStyle = c.seam; g.lineWidth = Math.min(2, close ? 1 : 9); g.lineCap = 'round'; g.stroke();
  }
  if (map.layer?.globe && !map.layer.under) { g.lineJoin = 'round'; map.renderLayer(g, { ...map.layer, shapes: laid(map, close) }, () => true, 1, paint); }
  g.beginPath(); g.arc(cx, cy, k, 0, 7); g.strokeStyle = c.rim; g.lineWidth = 1; g.stroke();
}

/** Draws the globe. While it rests its picture is kept, so that the glow around a place costs nothing. */
export function draw(map) {
  const { g, dpr, canvas } = map, now = performance.now();
  if (now - map.going < 150) {
    const gap = now - (map.drawn ?? 0); map.drawn = now;
    if (gap < 150) map.pace = (map.pace ?? 16) * 0.9 + gap * 0.1; // how long one picture takes on this device
    map.picture = null; clearTimeout(map.later); map.later = setTimeout(() => map.draw(), 170);
    return picture(map, g, CLOSE[map.pace > 28 ? 2 : 1]);
  }
  const what = [Object.values(map.cam), map.w, map.h, dpr, map.lit?.id, map.zones?.key, ...[...map.paint].map(([id, p]) => [id, p.fill, p.line])].join();
  if (map.picture?.what !== what || map.picture.layer !== map.layer || map.picture.colors !== map.colors) {
    const own = (map.still ??= document.createElement('canvas'));
    if (own.width !== canvas.width) own.width = canvas.width; if (own.height !== canvas.height) own.height = canvas.height;
    picture(map, own.getContext('2d'));
    map.picture = { globe: own, what, layer: map.layer, colors: map.colors };
  }
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.drawImage(map.picture.globe, 0, 0);
}

/** All shapes the way they lie on the screen, to find out what was tapped. */
export function spread(map) {
  const G = look(map), out = [];
  for (const s of G.shapes) {
    const rings = [], box = [1e9, 1e9, -1e9, -1e9];
    for (const r of s.rings) {
      if (!r.on) continue;
      const l = [];
      for (const n of r.arcs) { const a = G.arcs[n < 0 ? ~n : n], step = n < 0 ? -1 : 1; for (let i = n < 0 ? a.at + a.len - 1 : a.at, c = a.len; c > 0; c--, i += step) l.push(G.xy[i * 2], G.xy[i * 2 + 1]); }
      for (let i = 0; i < l.length; i += 2) { box[0] = Math.min(box[0], l[i]); box[1] = Math.min(box[1], l[i + 1]); box[2] = Math.max(box[2], l[i]); box[3] = Math.max(box[3], l[i + 1]); }
      rings.push(l);
    }
    if (rings.length) out.push({ id: s.id, part: s.part, ctx: false, closed: true, area: s.area, rings, box });
  }
  return out;
}

// ---- layers: seas lie below the land, have borders of their own, and can reach around the globe. Rivers, lakes, mountains and islands lie on it

/** `data`: { arcs, open: arcs in the water between two seas, shapes: [{ id, a, km2, at, also }] }, see tools/seas.mjs. Rivers are not `closed`. */
export function prepareLayer(data, closed = true) {
  const shapes = data.shapes.map((s) => ({ id: s.id, part: s.id, also: !!s.also, at: s.at, size: 0, closed, rings: s.a, area: (s.km2 ?? 0) / 6371 ** 2, arcs: [...new Set(s.a.flat().map((a) => (a < 0 ? ~a : a)))] })).sort((a, b) => b.area - a.area);
  const arcs = data.arcs.map((s) => ({ p: readArc(s), xy: [], front: [], at: 0, len: 0, all: false, cross: 0 }));
  for (const s of shapes) for (const r of closed ? s.rings : []) { const c = cap(r.map((a) => arcs[a < 0 ? ~a : a].p)); s.size += Math.abs(r.reduce((sum, a) => sum + (a < 0 ? -areaOf(arcs[~a].p, c.mid) : areaOf(arcs[a].p, c.mid)), 0)); }
  const uses = new Map(); for (const s of shapes) for (const a of s.arcs) uses.set(a, (uses.get(a) ?? 0) + 1);
  return { arcs, open: new Set(data.open), shapes, shared: [...uses].filter(([, n]) => n > 1).map(([a]) => a), key: '' };
}

/** Puts the borders of the seas, or whatever the layer has, on the screen. What lies behind is pushed to the edge and follows it the shorter way. A sea with the point
    opposite the viewer in it covers everything on the other side of its border, so for it the whole edge counts as one more border (`beyond`). */
function lay(map, close = CLOSE[0], L = map.layer.globe) {
  const { x, y, k } = map.cam, [cx, cy] = middle(map), key = [x, y, k, cx, cy, close].join();
  if (L.key === key) return L;
  L.key = key;
  const [[r0, r1], [u0, u1, u2], [o0, o1, o2]] = axes(map.cam), near = close * close, limb = Math.max(1, k / 20) ** 2;
  for (const a of L.arcs) {
    const { p } = a, xy = (a.xy = []), front = (a.front = []);
    let lx = 0, ly = 0, sx = 0, sy = 0, was = 0, skipped = false, ex = 0, ey = 0, S = 0, U = 0, W = 0;
    const put = (px, py, z) => { xy.push(px, py); front.push(z); lx = px; ly = py; };
    a.cross = 0;
    for (let i = 0; i < p.length; i += 3) {
      const X = p[i], Y = p[i + 1], Z = p[i + 2], z = X * o0 + Y * o1 + Z * o2 >= 0 ? 1 : 0, s = X * r0 + Y * r1, u = X * u0 + Y * u1 + Z * u2, w = X * r1 - Y * r0; // to the right, up, and on the viewer's half
      // borders between the opposite point and the south pole, which is land: an odd number means that this point lies in the sea
      if (i && s >= 0 !== S >= 0) { const t = S / (S - s); if (U + (u - U) * t < 0 && W + (w - W) * t < 0) a.cross++; }
      S = s; U = u; W = w;
      let px = s, py = u;
      if (!z) {
        const l = 1 / (Math.sqrt(s * s + u * u) || 1);
        px *= l; py *= l;
        if (i && !was && px * ex + py * ey < 0.9976) { // a long way along the edge needs points in between
          const from = Math.atan2(ey, ex), way = Math.atan2(ex * py - ey * px, px * ex + py * ey), n = Math.ceil(Math.abs(way) / 0.07);
          if (skipped) put(sx, sy, 0);
          for (let j = 1; j < n; j++) put(cx + k * Math.cos(from + (way * j) / n), cy - k * Math.sin(from + (way * j) / n), 0);
          skipped = false;
        }
        ex = px; ey = py;
      }
      px = cx + k * px; py = cy - k * py;
      if (i && z !== was && skipped) put(sx, sy, was);
      const dx = px - lx, dy = py - ly;
      skipped = i > 0 && i + 3 < p.length && z === was && dx * dx + dy * dy < (z ? near : limb);
      sx = px; sy = py; was = z;
      if (!skipped) put(px, py, z);
    }
    a.len = front.length;
  }
  for (const s of L.shapes) s.beyond = s.rings.reduce((n, r) => r.reduce((m, a) => m + L.arcs[a < 0 ? ~a : a].cross, n), 0) % 2 === 1;
  return L;
}

/** A ring as one list of screen positions. */
function around360(L, ring) {
  const out = [];
  for (const n of ring) { const { xy } = L.arcs[n < 0 ? ~n : n]; if (n < 0) for (let i = xy.length - 2; i >= 0; i -= 2) out.push(xy[i], xy[i + 1]); else for (let i = 0; i < xy.length; i++) out.push(xy[i]); }
  return out;
}
/** The stretches of a border that lie in front. */
function visible({ xy, front }) {
  const out = []; let l = null;
  for (let i = 1; i < front.length; i++) if (front[i] || front[i - 1]) { if (!l) out.push((l = [xy[i * 2 - 2], xy[i * 2 - 1]])); l.push(xy[i * 2], xy[i * 2 + 1]); } else l = null;
  return out;
}
/** What lies on the land, the way it lies on the screen, for renderLayer in map.js: `path` to fill, `edge` to draw along (only in front). */
function laid(map, close, L = lay(map, close)) {
  const { k } = map.cam, [cx, cy] = middle(map), out = [];
  for (const s of L.shapes) {
    if (!s.arcs.some((n) => L.arcs[n].front.includes(1))) continue;
    const edge = new Path2D(), path = s.closed ? new Path2D() : edge;
    for (const n of s.arcs) addLine(edge, L.arcs[n], L.arcs[n]);
    if (s.closed) for (const r of s.rings) addSea(path, L, r);
    if (s.beyond) { path.moveTo(cx + k, cy); path.arc(cx, cy, k, 0, 7); }
    out.push({ id: s.id, area: s.area * k * k, path, edge });
  }
  return out;
}
function addSea(g, L, ring) {
  let open = false;
  for (const n of ring) { const { xy } = L.arcs[n < 0 ? ~n : n], m = xy.length; for (let i = 0; i < m; i += 2) { const q = n < 0 ? m - 2 - i : i; if (open) g.lineTo(xy[q], xy[q + 1]); else { g.moveTo(xy[q], xy[q + 1]); open = true; } } }
  g.closePath();
}

// ---- time zones, see zones.js

export const laidOver = (map, L) => laid(map, CLOSE[0], lay(map, CLOSE[0], L));

/** The sea in the colours of the times of day, one band for each 15 degrees. */
function bands(map, g) {
  const [r, u, o] = axes(map.cam), [cx, cy] = middle(map), { k } = map.cam, W = 49, H = 37, at = new Float32Array(W * H * 2), front = new Uint8Array(W * H);
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    const v = vector([-180 + i * 7.5, -90 + j * 5]), n = j * W + i; let x = dot(v, r), y = dot(v, u);
    front[n] = dot(v, o) >= 0 ? 1 : 0; if (!front[n]) { const l = Math.hypot(x, y) || 1; x /= l; y /= l; }
    at[n * 2] = cx + k * x; at[n * 2 + 1] = cy - k * y;
  }
  for (let h = -12; h < 12; h++) { // -12 and +12 are the same time, only on another day
    g.beginPath();
    for (const i of [(h * 2 + 23 + 48) % 48, h * 2 + 24]) for (let j = 0; j < H - 1; j++) {
      const a = j * W + i, q = [a, a + 1, a + 1 + W, a + W]; if (!q.some((n) => front[n])) continue;
      q.forEach((n, m) => (m ? g.lineTo : g.moveTo).call(g, at[n * 2], at[n * 2 + 1])); g.closePath();
    }
    g.fillStyle = g.strokeStyle = map.zones.sea(h); g.lineWidth = 1; g.fill(); g.stroke();
  }
}

/** The other time zones of large countries, each cut off at the outline of its country. */
function zoneParts(map, g, G, close) {
  const { zones: Z, colors: c } = map, L = lay(map, close, Z.globe), paths = new Map(laid(map, close, L).map((s) => [+s.id, s])), lines = new Path2D();
  for (const n of L.shared) addLine(lines, L.arcs[n], L.arcs[n]);
  for (const id in Z.of) {
    const own = G.shapes.filter((s) => s.id === id && s.rings.some((r) => r.on)), parts = Z.of[id].filter((i) => paths.has(i)); if (!own.length || !parts.length) continue;
    g.save(); g.beginPath(); for (const s of own) for (const r of s.rings) if (r.on) addRing(g, G, r); g.clip();
    for (const i of parts) { g.strokeStyle = Z.part(i); g.lineWidth = 6; g.stroke(paths.get(i).edge); }
    for (const i of parts) { g.fillStyle = Z.part(i); g.fill(paths.get(i).path); }
    g.strokeStyle = c.border; g.lineWidth = 0.9; g.stroke(lines);
    if (Z.chosen?.id === id && Z.chosen.part != null && paths.has(Z.chosen.part)) { g.strokeStyle = c.accent; g.lineWidth = 4.8; g.stroke(paths.get(Z.chosen.part).edge); }
    g.restore();
  }
}

const mixed = new Map();
/** One colour over another, as a colour that hides what is below it. */
function over(top, base, t) {
  const key = top + base + t, part = (c, i) => parseInt(c.slice(1 + i * 2, 3 + i * 2), 16);
  if (!mixed.has(key)) mixed.set(key, `rgb(${[0, 1, 2].map((i) => Math.round(part(top, i) * t + part(base, i) * (1 - t))).join(' ')})`);
  return mixed.get(key);
}

function seas(map, g, close) {
  const L = lay(map, close), { colors: c, paint, lit } = map, { k } = map.cam, [cx, cy] = middle(map), list = L.shapes.filter((s) => !s.also && paint.has(s.id));
  if (lit) list.sort((a, b) => !!paint.get(a.id).line - !!paint.get(b.id).line); // the chosen one hides the smaller seas in it
  g.save(); g.beginPath(); g.arc(cx, cy, k, 0, 7); g.clip();
  for (const s of list) {
    const color = lit ? paint.get(s.id).fill : over(paint.get(s.id).fill, c.sea, 0.85);
    g.beginPath(); for (const r of s.rings) addSea(g, L, r);
    if (s.beyond) { g.moveTo(cx + k, cy); g.arc(cx, cy, k, 0, 2 * Math.PI); }
    g.fillStyle = color; g.fill('evenodd');
    // this coast and the one of the land are simplified differently: a wide line closes the gaps
    g.beginPath(); for (const n of s.arcs) if (!L.open.has(n)) addLine(g, L.arcs[n], L.arcs[n]);
    g.strokeStyle = color; g.lineWidth = close ? 1 / map.dpr : 3; g.stroke();
  }
  if (lit) { g.beginPath(); for (const n of L.open) addLine(g, L.arcs[n], L.arcs[n]); g.strokeStyle = c.seam; g.lineWidth = close ? 1 / map.dpr : 1.6; g.stroke(); }
  g.restore();
}

/** All shapes of a layer the way they lie on the screen, to find out what was tapped. Distances only count to `edge`: the edge of the globe is no coast. */
export function spreadLayer(map) {
  const L = lay(map), { k } = map.cam, [cx, cy] = middle(map);
  return L.shapes.map((s) => {
    const edge = s.arcs.flatMap((n) => visible(L.arcs[n])), rings = s.closed ? s.rings.map((r) => around360(L, r)) : edge, box = [1e9, 1e9, -1e9, -1e9], at = s.at && toScreen(map, s.at);
    if (s.beyond) rings.push(Array.from({ length: 120 }, (_, i) => [cx + k * Math.cos(i * 3 * RAD), cy + k * Math.sin(i * 3 * RAD)]).flat());
    for (const r of rings) for (let i = 0; i < r.length; i += 2) { box[0] = Math.min(box[0], r[i]); box[1] = Math.min(box[1], r[i + 1]); box[2] = Math.max(box[2], r[i]); box[3] = Math.max(box[3], r[i + 1]); }
    return { id: s.id, part: s.id, also: s.also, at: at?.[2] > 0 ? at.slice(0, 2) : null, closed: s.closed, area: s.area * k * k, rings, edge, box };
  });
}

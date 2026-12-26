// Puts the seas and oceans together from the areas of the map data, for the flat maps and for the globe.
//
// Neighbouring areas have exactly the same points along their common border. So a border that is found twice lies in open
// water, and one that is found once is a coast. A sea can consist of several areas; the borders between them cancel out.
// The data is cut at the date line and at the pole. Those edges are left out, and what lies on both sides grows together.
//
// All rings run with the water on their left.
import { EARTH, RAD, encodeArc, polygons, signed, simple } from './globe-tools.mjs';

const DETAIL = 90; // km²: smaller triangles are left out on the globe, for small seas much smaller ones stay
const ISLAND = 3000; // km²: smaller islands are no holes in the sea on the globe, they are drawn on top of it anyway
const PIECE = 60; // km²: smaller pieces of an island group or of a mountain range are left out on the globe
const RIVER = 12; // km²: the detail of rivers
const turn = (x) => ((((x + 180) % 360) + 360) % 360) - 180;
const round = (v) => Math.round(v * 1000) / 1000;

/** Edges that are left when everything that runs both ways has cancelled out. The same way twice counts twice: areas of the data overlap in a few places. */
function rest(edges) {
  const net = new Map();
  for (const [u, v] of edges) {
    const back = net.get(`${v} ${u}`), key = `${u} ${v}`;
    if (back?.length) back.pop(); else (net.get(key) ?? net.set(key, []).get(key)).push([u, v]);
  }
  return [...net.values()].flat();
}

export class Seas {
  constructor(source) {
    this.nodes = []; this.number = new Map(); this.owners = new Map(); this.line180 = [];
    this.areas = source.map((f) => this.area(f.geometry));
    for (const a of this.areas) for (const [u, v] of a) { const id = u < v ? `${u} ${v}` : `${v} ${u}`; this.owners.set(id, (this.owners.get(id) ?? 0) + 1); }
  }

  node([x, y]) {
    const p = [Math.abs(x) > 179.999 ? 180 : round(x), round(y)];
    if (p[0] === 180) { const near = this.line180.find((b) => Math.abs(b - p[1]) < 0.1); if (near === undefined) this.line180.push(p[1]); else p[1] = near; } // both sides of the date line end at almost the same points
    const key = p.join();
    if (!this.number.has(key)) { this.number.set(key, this.nodes.length); this.nodes.push(p); }
    return this.number.get(key);
  }

  /** The border of an area as edges from node to node. */
  area(geometry) {
    const edges = [];
    for (const p of polygons(geometry)) p.forEach((ring, i) => {
      const r = signed(ring) > 0 === (i === 0) ? ring : ring.slice().reverse();
      for (let k = 1; k < r.length; k++) {
        const [a, b] = [r[k - 1], r[k]], u = this.node(a), v = this.node(b);
        if (u === v || (Math.abs(a[0]) > 179.999 && Math.abs(b[0]) > 179.999) || (Math.abs(a[1]) > 89.9 && Math.abs(b[1]) > 89.9)) continue;
        edges.push([u, v]);
      }
    });
    return rest(edges);
  }

  /** How long the common border of two areas is, in km. */
  border(i, j) {
    this.keys ??= this.areas.map((a) => new Set(a.map(([u, v]) => `${v} ${u}`)));
    let sum = 0;
    for (const [u, v] of this.areas[i]) if (this.keys[j].has(`${u} ${v}`)) sum += this.length(u, v);
    return sum;
  }
  length(u, v) { const [a, b] = this.nodes[u], [c, d] = this.nodes[v]; return Math.hypot(turn(c - a) * Math.cos(((b + d) / 2) * RAD), d - b) * 111.2; }

  /** `items`: [{ id, areas: [number, ...] or ring: [[x, y], ...], also }]. Gives copies of them with their rings, and the arcs. An arc is `open` if it is a border
      in the water between two of the seas that are drawn. */
  build(list) {
    const items = list.map((i) => ({ ...i }));
    const used = new Map(); // every edge that is left: who uses it, and in which direction
    items.forEach((item, n) => {
      for (const [u, v] of item.ring ? this.area({ type: 'Polygon', coordinates: [item.ring] }) : rest(item.areas.flatMap((i) => this.areas[i]))) {
        const id = u < v ? `${u} ${v}` : `${v} ${u}`, e = used.get(id) ?? used.set(id, { u: Math.min(u, v), v: Math.max(u, v), users: [], open: (this.owners.get(id) ?? 2) > 1 }).get(id); // a border drawn by hand is open water
        e.users.push([n, u < v]);
      }
    });
    // edges that are used by the same items in the same directions, end to end: an arc
    const at = new Map(), sign = (e, ahead) => `${e.users.map(([n, d]) => `${n}${d === ahead ? '+' : '-'}`).sort().join()} ${e.open}`;
    for (const e of used.values()) for (const n of [e.u, e.v]) (at.get(n) ?? at.set(n, []).get(n)).push(e);
    const next = (e, n) => { const l = at.get(n); if (l.length !== 2) return null; const o = l[0] === e ? l[1] : l[0]; return sign(e, e.v === n) === sign(o, o.u === n) ? o : null; };
    const arcs = [], walk = (e, from) => {
      const nodes = [from], first = e, users = e.users.map(([n, d]) => [n, d === (e.u === from)]);
      for (let n = from; e && !e.done;) { e.done = true; n = e.u === n ? e.v : e.u; nodes.push(n); e = next(e, n); }
      arcs.push({ nodes, users, open: first.open && users.some(([n]) => !items[n].also) });
    };
    for (const e of used.values()) for (const n of [e.u, e.v]) if (!e.done && !next(e, n)) walk(e, n);
    for (const e of used.values()) if (!e.done) walk(e, e.u); // closed rings without a beginning
    items.forEach((item, n) => {
      const mine = arcs.flatMap((a, i) => a.users.filter(([m]) => m === n).map(([, d]) => (d ? i : ~i))), start = new Map(), ends = (i) => { const { nodes } = arcs[i < 0 ? ~i : i]; return i < 0 ? [nodes.at(-1), nodes[0]] : [nodes[0], nodes.at(-1)]; };
      for (const i of mine) { const [s] = ends(i); (start.get(s) ?? start.set(s, []).get(s)).push(i); }
      item.rings = [];
      for (const l of start.values()) while (l.length) {
        const ring = [l.pop()], home = ends(ring[0])[0];
        for (let e = ends(ring[0])[1]; e !== home;) { const i = start.get(e)?.pop(); if (i === undefined) { console.log(`${item.id}: the border does not close at ${this.nodes[e]}`); break; } ring.push(i); e = ends(i)[1]; }
        item.rings.push(ring);
      }
    });
    return { arcs, items };
  }

  line(nodes) { return nodes.map((n) => this.nodes[n]); }
  /** A ring of arcs as a list of points. */
  points(arcs, ring) { return ring.flatMap((i, k) => { const p = this.line(i < 0 ? arcs[~i].nodes.slice().reverse() : arcs[i].nodes); return k ? p.slice(1) : p; }); }

  /** The data for the globe. Items that are drawn by nobody and only count as well have `also`. */
  globe({ arcs, items }, middles = {}) {
    const least = arcs.map(() => DETAIL), keep = [];
    for (const item of items) {
      const rings = item.rings.map((r) => ({ r, km2: size(this.points(arcs, r)) })).sort((a, b) => b.km2 - a.km2), limit = detail(Math.abs(rings[0].km2));
      for (const { r, km2 } of rings) if (km2 >= ISLAND || r === rings[0].r) { keep.push([item, r]); for (const i of r) { const n = i < 0 ? ~i : i; least[n] = Math.min(least[n], limit); } }
    }
    const used = new Map(), number = (i) => { const n = i < 0 ? ~i : i; if (!used.has(n)) used.set(n, used.size); return i < 0 ? ~used.get(n) : used.get(n); };
    const shapes = items.map((item) => ({ id: item.id, a: keep.filter(([o]) => o === item).map(([, r]) => r.map(number)), km2: Math.round(whole(item.rings.map((r) => this.points(arcs, r)))), ...(item.also ? { also: 1 } : { at: middles[item.id] ?? inner(item.rings.map((r) => this.points(arcs, r))) }) }));
    const all = simple(arcs.map((a) => this.line(a.nodes)), least), out = [...used.keys()].map((n) => all[n]);
    console.log(`   globe: ${shapes.length} shapes, ${shapes.reduce((a, s) => a + s.a.length, 0)} rings, ${out.length} arcs, ${out.flat().length} points`);
    return { arcs: out.map(encodeArc), open: [...used].filter(([n]) => arcs[n].open).map(([, k]) => k), shapes };
  }
}

/** How much detail an area of so many km² keeps: the smallest triangle, in km². */
const detail = (km2) => Math.min(DETAIL * Math.min(1, Math.max(0.1, Math.sqrt(km2) / 700)), km2 / 120);

/** The same data for rivers, lakes, mountains and islands: every line and every ring is an arc of its own. `feats`: [{ key, geometry }], `lines`: they are lines. */
export function onLand(feats, lines) {
  const items = new Map(), arcs = [], least = [];
  for (const { key, geometry: g } of feats) (items.get(key) ?? items.set(key, []).get(key)).push(...(lines ? (g.type === 'LineString' ? [g.coordinates] : g.coordinates).map((l) => [l, 0]) : polygons(g).flatMap((p) => p.map((r, i) => [r, i ? -1 : 1]))));
  const shapes = [...items].map(([id, list]) => {
    const sized = list.map(([l, sign]) => ({ l, km2: sign * size(l) })), most = Math.max(...sized.map((q) => q.km2)), km2 = Math.round(sized.reduce((a, q) => a + q.km2, 0));
    const keep = lines ? sized : sized.filter((q) => Math.abs(q.km2) >= Math.min(PIECE, most * 0.02)), rings = keep.map((q) => q.l);
    return { id, a: rings.map((l) => { least.push(lines ? RIVER : detail(most)); return [arcs.push(l) - 1]; }), ...(lines ? {} : { km2 }), rings };
  }), out = simple(arcs, least);
  for (const s of shapes) { const others = shapes.filter((o) => o !== s).map((o) => o.rings); s.at = lines ? halfway(s.rings, others.flat()) : inner(s.rings, others); }
  for (const s of shapes) delete s.rings;
  console.log(`   globe: ${shapes.length} shapes, ${out.length} lines, ${out.flat().length} points`);
  return { arcs: out.map(encodeArc), shapes };
}
/** A place on the longest line, near its middle, but away from the other rivers: Euphrates and Tigris almost meet halfway. */
function halfway(lines, others) {
  const far = ([a, b], [c, d]) => Math.hypot(turn(c - a) * Math.cos(((b + d) / 2) * RAD), d - b), long = (l) => l.reduce((sum, p, i) => sum + (i ? far(l[i - 1], p) : 0), 0);
  const l = lines.reduce((a, b) => (long(b) > long(a) ? b : a)), all = long(l), points = others.flat(); let best = [-1e9], sum = 0;
  for (let i = 1; i < l.length; i++) {
    const d = far(l[i - 1], l[i]);
    for (let n = Math.ceil((sum / all) * 40); n <= ((sum + d) / all) * 40; n++) { // at every fortieth of the way
      if (n < 9 || n > 31 || !d) continue;
      const t = (n / 40) * all - sum, p = l[i].map((v, k) => l[i - 1][k] + ((v - l[i - 1][k]) * t) / d), score = Math.min(2, ...points.map((q) => far(p, q))) - Math.abs(n / 20 - 1) * 1.2;
      if (score > best[0]) best = [score, p];
    }
    sum += d;
  }
  return best[1].map((v) => Math.round(v * 100) / 100);
}

/** km² of a sea. If its rings go around the globe once in all, the north pole lies in it; the south pole is land. */
function whole(rings) {
  let a = 0, x = 0;
  for (const r of rings) for (let i = 1; i < r.length; i++) { const dx = turn(r[i][0] - r[i - 1][0]); x += dx; a -= (dx * RAD * (Math.sin(r[i - 1][1] * RAD) + Math.sin(r[i][1] * RAD))) / 2; }
  return (a + 2 * Math.PI * Math.round(x / 360)) * EARTH;
}
/** km² of a ring; one that goes around a pole counts as huge. */
function size(r) {
  let a = 0, x = 0;
  for (let i = 1; i < r.length; i++) { const dx = turn(r[i][0] - r[i - 1][0]); x += dx; a += dx * RAD * (2 + Math.sin(r[i - 1][1] * RAD) + Math.sin(r[i][1] * RAD)); }
  return Math.abs(x) > 180 ? 1e8 : Math.abs(a / 2) * EARTH;
}

/** The point inside that is furthest from the border: the best place for a name. Not for seas around a pole. With `others`, shapes that may overlap with this one, it
    doesn't lie in them, and of all the points far enough inside it is the one closest to the middle. */
function inner(rings, others) {
  const main = rings.reduce((a, b) => (size(b) > size(a) ? b : a)), x0 = main[0][0], flat = rings.map((r) => { let x = x0 + turn(r[0][0] - x0); return r.map(([a, b], i) => { if (i) x += turn(a - r[i - 1][0]); return [x, b]; }); });
  const own = flat[rings.indexOf(main)], close = flat.map((r) => r.flatMap(([x, y], i) => { const [a, b] = r[i - 1] ?? [x, y], n = Math.ceil(Math.hypot(x - a, y - b) / 0.2) || 1; return Array.from({ length: n }, (_, k) => [a + ((x - a) * (k + 1)) / n, b + ((y - b) * (k + 1)) / n]); })); // points along long edges as well
  const xs = own.map((p) => p[0]), ys = own.map((p) => p[1]), box = [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
  const within = (rings, x, y) => { let c = false; for (const r of rings) for (let i = 1; i < r.length; i++) { const [a, b] = r[i - 1], [d, e] = r[i]; if (b > y !== e > y && x < ((a - d) * (y - e)) / (b - e) + d) c = !c; } return c; };
  const near = (others ?? []).filter((o) => o.some((r) => r.some(([x, y]) => x > box[0] && x < box[2] && y > box[1] && y < box[3]))), edge = [...close, ...near.flat()].flat(), inside = (x, y) => within(flat, x, y) && !near.some((o) => within(o, x, y));
  let best = [-1], step = Math.max(box[2] - box[0], box[3] - box[1]) / (others ? 60 : 28), from = box;
  for (let n = 0; n < 3; n++) { // three times, each time closer around the best one
    const all = [];
    for (let x = from[0] + step / 2; x < from[2]; x += step) for (let y = from[1] + step / 2; y < from[3]; y += step) {
      if (!inside(x, y)) continue;
      const c = Math.cos(y * RAD); let d = 1e9;
      for (const [a, b] of edge) { const q = (a - x) ** 2 * c * c + (b - y) ** 2; if (q < d) d = q; }
      if (d > best[0]) best = [d, x, y];
      all.push([d, x, y]);
    }
    if (best[0] < 0) break;
    if (others) {
      let a = 0, x = 0, y = 0; for (let i = 1; i < own.length; i++) { const w = own[i - 1][0] * own[i][1] - own[i][0] * own[i - 1][1]; a += w * 3; x += (own[i - 1][0] + own[i][0]) * w; y += (own[i - 1][1] + own[i][1]) * w; }
      const c = Math.cos((y / a) * RAD), off = ([, p, q]) => Math.hypot((p - x / a) * c, q - y / a);
      best = all.filter((p) => p[0] > best[0] * 0.4).reduce((p, q) => (off(q) < off(p) ? q : p)); // squared: at least 63 % as far from the border
      break;
    }
    from = [best[1] - step, best[2] - step, best[1] + step, best[2] + step]; step /= 5;
  }
  if (best[0] < 0) return near.length ? inner(rings, []) : main[0];
  return [Math.round(turn(best[1]) * 100) / 100, Math.round(best[2] * 100) / 100];
}

/** Long edges are straight lines on a flat map; without points in between they would become arcs. */
export const dense = (l) => l.flatMap(([x, y], i) => {
  if (!i) return [[x, y]];
  const [a, b] = l[i - 1], dx = turn(x - a), n = Math.max(1, Math.ceil(Math.abs(dx)));
  return Array.from({ length: n }, (_, k) => (k + 1 === n ? [x, y] : [a + (dx * (k + 1)) / n, b + ((y - b) * (k + 1)) / n]));
});

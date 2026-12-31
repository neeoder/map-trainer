// Draws one map view on a canvas: drag, pinch, wheel zoom, tap.
// Map coordinates are the integers from data/map-*.json. The camera is { x, y, k }: the map point
// in the middle of the free area and the number of screen pixels per map unit. The view "globe" has its own
// coordinates and its own drawing, see globe.js.
import * as globe from './globe.js';

const TINY = 13; // countries smaller than this on screen get a ring that is easy to hit
const TOUCH = 21; // how far from the middle of such a ring a tap still counts
const SPARE = 0.25; // while the map moves, its picture is this much larger than the screen on every side
const LONG = 96; // names wider than this are put into two lines

const decode = (d) => {
  const pts = new Float32Array(d.length);
  let x = 0, y = 0;
  for (let i = 0; i < d.length; i += 2) { x += d[i]; y += d[i + 1]; pts[i] = x; pts[i + 1] = y; }
  return pts;
};
const bounds = (rings) => {
  const b = [1e9, 1e9, -1e9, -1e9];
  for (const r of rings) for (let i = 0; i < r.length; i += 2) { if (r[i] < b[0]) b[0] = r[i]; if (r[i] > b[2]) b[2] = r[i]; if (r[i + 1] < b[1]) b[1] = r[i + 1]; if (r[i + 1] > b[3]) b[3] = r[i + 1]; }
  return b;
};
const areaOf = (r) => { let a = 0; for (let i = 0, j = r.length - 2; i < r.length; j = i, i += 2) a += r[j] * r[i + 1] - r[i] * r[j + 1]; return Math.abs(a / 2); };
/** The box around the main pieces of a shape, without small islands far away. */
export function mainBox(s) { const sizes = s.closed ? s.rings.map(areaOf) : [], least = Math.max(0, ...sizes) * 0.2; return bounds(s.closed ? s.rings.filter((_, i) => sizes[i] >= least) : s.rings); }
const inRing = (r, x, y) => { let c = false; for (let i = 0, j = r.length - 2; i < r.length; j = i, i += 2) if (r[i + 1] > y !== r[j + 1] > y && x < ((r[j] - r[i]) * (y - r[i + 1])) / (r[j + 1] - r[i + 1]) + r[i]) c = !c; return c; };
const segDist = (px, py, ax, ay, bx, by) => { const dx = bx - ax, dy = by - ay; const t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy || 1))); return Math.hypot(px - ax - t * dx, py - ay - t * dy); };

/** Turns raw shapes ({ id, r, ctx }) into something that can be drawn and hit. */
export function prepare(raw, closed = true) {
  return raw.map((s) => {
    const rings = s.r.map(decode);
    const path = new Path2D();
    for (const r of rings) { path.moveTo(r[0], r[1]); for (let i = 2; i < r.length; i += 2) path.lineTo(r[i], r[i + 1]); if (closed) path.closePath(); }
    const areas = closed ? rings.map(areaOf) : [];
    return { id: s.id.split('~')[0], part: s.id, ctx: !!s.ctx, also: !!s.also, at: s.at, rings, path, box: bounds(rings), area: areas.reduce((a, b) => a + b, 0), closed };
  });
}

export class MapView {
  constructor(canvas, { onTap, onMove } = {}) {
    this.canvas = canvas;
    this.g = canvas.getContext('2d');
    this.onTap = onTap ?? (() => {});
    this.onMove = onMove ?? (() => {});
    this.cam = { x: 5000, y: 3500, k: 0.05 };
    this.inset = { top: 0, right: 0, bottom: 0, left: 0 };
    this.measure = null; // sets the inset again for the page that is shown; may return a place that has to stay in sight
    this.shapes = []; this.lakes = []; this.layer = null; this.view = null;
    this.paint = new Map(); // id -> { fill, line }: its colour, and its outline if it is the place that matters
    this.zones = null; // the colours of the times of day, see zones.js
    this.lit = null; // everything is highlighted: { id, split }, see light()
    this.marks = []; // { x, y, color, r } drawn on top
    this.labels = []; // { x, y, text, color, side }
    this.dots = null; // [{ id, x, y, color }]
    this.names = null; // names of many places at once, see renderNames()
    this.written = []; // [{ id, spot }], the names that found room
    this.covers = []; // [x, y, w, h] of what lies on the map and must not cover a name
    this.ink = new Map(); // names as small pictures
    this.quiet = false; // no rings around tiny countries
    this.asked = null; // Set of ids that can be asked for: only they get rings
    this.colors = {};
    this.pointers = new Map();
    this.halves = new Set(); // ids of countries that are drawn in two parts
    this.going = 0; // when the map last moved, by hand or by itself
    this.moved = 0; // how long the map was moved, so that it doesn't count as thinking time
    new ResizeObserver(() => this.resize()).observe(canvas.parentElement);
    document.fonts?.addEventListener?.('loadingdone', () => { this.ink.clear(); this.draw(); });
    this.listen();
    this.resize();
  }

  resize() {
    const box = this.canvas.parentElement.getBoundingClientRect();
    if (!box.width) return;
    const w = Math.round(box.width), h = Math.round(box.height), dpr = Math.min(window.devicePixelRatio || 1, 3);
    if (w === this.w && h === this.h && dpr === this.dpr) return;
    const turned = this.w && w !== this.w; // a phone was turned, or the window became wider: the panels stand elsewhere now
    this.w = w; this.h = h; this.dpr = dpr;
    this.canvas.width = w * dpr; this.canvas.height = h * dpr;
    if (turned) this.settle(); else if (this.lastFrame) this.fit(this.lastFrame, 0); else this.draw();
  }

  /** The panels stand elsewhere: shows the same section in the room that is left now. */
  settle() {
    const spot = this.measure?.();
    if (this.lastFrame) this.fit(this.lastFrame, 0); else this.draw();
    if (spot) this.bring(spot, 0);
  }

  setColors(c) { this.colors = c; this.draw(); }

  setView(view) {
    if (this.view?.id === view.id) return false;
    if (this.view?.globe) this.turned = { x: this.cam.x, y: this.cam.y }; // where the globe is when it comes back
    if (!this.view?.globe !== !view.globe) { cancelAnimationFrame(this.anim); this.spinning = false; this.cam = view.globe ? { x: 12, y: 20, ...this.turned, k: 200, ox: 0, oy: 0 } : { x: 5000, y: 3500, k: 0.05 }; this.fresh = true; }
    this.view = view; this.picture = null;
    this.shapes = view.globe ? (view.ready ??= globe.prepare(view)).shapes : (view.ready ??= prepare(view.shapes));
    this.halves = new Set(this.shapes.filter((s) => s.part !== s.id).flatMap((s) => [s.id, s.part]));
    this.lakes = view.globe ? [] : (view.lakesReady ??= prepare((view.lakes ?? []).length ? [{ id: 'lake', r: view.lakes }] : []));
    this.sphere = view.sphere ? (view.sphereReady ??= new Path2D(outline(view.sphere))) : null;
    this.clearMarks();
    this.layer = null; this.dots = null;
    return true;
  }

  clearMarks() { this.paint.clear(); this.marks = []; this.labels = []; this.lit = null; this.names = null; this.left = -1; this.written = []; }

  /** All places of a topic are highlighted: also draws the borders between them where the map has none of its own. `split` tells
      which place a part of the map belongs to (continents and regions), `id` stands for that division. */
  light(id, split) { this.lit = { id, split }; this.draw(); }

  // ---- camera

  free() { const i = this.inset; return { x: i.left, y: i.top, w: Math.max(80, this.w - i.left - i.right), h: Math.max(80, this.h - i.top - i.bottom) }; }

  /** Space covered by panels. The map itself stays where it is. */
  setInset(next) {
    const mid = () => { const f = this.free(); return [f.x + f.w / 2, f.y + f.h / 2]; }, a = mid();
    this.inset = { top: 0, right: 0, bottom: 0, left: 0, ...next };
    const b = mid();
    if (this.view?.globe) { this.cam.ox += a[0] - b[0]; this.cam.oy += a[1] - b[1]; return; }
    this.cam.x += (b[0] - a[0]) / this.cam.k; this.cam.y += (b[1] - a[1]) / this.cam.k;
  }

  target(frame, pad = 14) {
    if (this.view?.globe) return globe.target(this, frame, pad);
    const f = this.free();
    const k = Math.min((f.w - 2 * pad) / (frame[2] - frame[0]), (f.h - 2 * pad) / (frame[3] - frame[1]));
    return { x: (frame[0] + frame[2]) / 2, y: (frame[1] + frame[3]) / 2, k: Math.min(k, this.maxK()) };
  }

  minK() { if (!this.view) return 0.01; if (this.view.globe) return globe.whole(this) * 0.8; const f = this.free(); return Math.min(f.w / this.view.w, f.h / this.view.h) * 0.85; }
  maxK() { return this.view?.globe ? 9000 : Math.max(2.2, this.minK() * 30); }

  fit(frame, ms = 380) { document.body.classList.remove('moved'); this.lastFrame = frame; if (this.w) this.fly(this.target(frame), this.fresh ? 0 : ms); this.fresh = false; }

  /** How far two places are apart, times `k` in pixels. */
  apart(a, b) { return this.view.globe ? globe.apart(a, b) : Math.hypot(a[0] - b[0], a[1] - b[1]); }
  /** Whether a place lies in a part of the map. */
  holds(f, p) { return this.view.globe ? globe.holds(f, p) : p[0] > f[0] && p[0] < f[2] && p[1] > f[1] && p[1] < f[3]; }

  /** Whether a place is in sight: not behind a panel, at the edge, or on the far side of the globe. */
  sees(p) { const [x, y, facing = 1] = this.toScreen(...p), f = this.free(); return facing > 0.4 && x > f.x + 24 && x < f.x + f.w - 24 && y > f.y + 20 && y < f.y + f.h - 20; }
  /** Brings a place into sight if it isn't. */
  bring(p, ms = 300) {
    if (this.sees(p)) return;
    const all = this.view.globe && this.cam.k < 1.3 * Math.min(this.w, this.h) / 2; // the whole globe stays whole beside the panel
    this.fly({ ...this.cam, x: p[0], y: p[1], ...(this.view.globe && { ox: 0, oy: 0 }), ...(all && { k: Math.min(this.cam.k, globe.whole(this)) }) }, ms);
  }

  fly(to, ms) {
    cancelAnimationFrame(this.anim); this.spinning = false; this.flight = 0;
    const from = { ...this.cam }, turn = this.view?.globe && globe.between(this, from, to);
    const still = Math.abs(Math.log(to.k / from.k)) < 0.01 && (turn ? turn.way * to.k + Math.hypot(to.ox - from.ox, to.oy - from.oy) : Math.hypot(to.x - from.x, to.y - from.y) * to.k) < 2;
    if (still || ms <= 0 || matchMedia('(prefers-reduced-motion: reduce)').matches) { this.cam = { ...to }; this.draw(); return; }
    if (turn) { this.flight = ms * 0.5 * turn.way; ms += this.flight; } // half around the globe takes longer than to the next country
    const t0 = performance.now();
    const step = (now) => {
      const t = Math.min(1, (now - t0) / ms), e = t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;
      const k = Math.exp(Math.log(from.k) + (Math.log(to.k) - Math.log(from.k)) * e);
      // move so that zooming and panning end together
      const m = Math.abs(to.k - from.k) < 1e-9 ? e : (1 / from.k - 1 / k) / (1 / from.k - 1 / to.k);
      this.cam = turn ? turn.at(e) : { k, x: from.x + (to.x - from.x) * m, y: from.y + (to.y - from.y) * m };
      this.going = now; this.render();
      if (t < 1) this.anim = requestAnimationFrame(step); else { this.cam = { ...to }; this.going = 0; this.draw(); }
    };
    this.anim = requestAnimationFrame(step);
  }

  clamp() {
    if (!this.view) return;
    const c = this.cam, v = this.view;
    c.k = Math.max(this.minK(), Math.min(this.maxK(), c.k));
    if (v.globe) return;
    c.x = Math.max(0, Math.min(v.w, c.x)); c.y = Math.max(0, Math.min(v.h, c.y));
  }

  zoom(factor, sx, sy) {
    if (this.view?.globe) { globe.zoom(this, factor, sx === undefined ? undefined : [sx, sy]); return this.draw(); }
    const f = this.free();
    const px = sx ?? f.x + f.w / 2, py = sy ?? f.y + f.h / 2;
    const [mx, my] = this.toMap(px, py);
    this.cam.k *= factor; this.clamp();
    const [nx, ny] = this.toMap(px, py);
    this.cam.x += mx - nx; this.cam.y += my - ny; this.clamp(); this.draw();
  }

  /** The buttons at the edge of the map: closer, further away, back to the whole section. */
  step(v) { if (v === 'fit') return this.fit(this.lastFrame); this.zoom(v === 'in' ? 1.6 : 1 / 1.6); this.touched(); }

  /** On the globe with a third value: how much the place faces the viewer, below 0 on the far side. */
  toScreen(x, y) { if (this.view?.globe) return globe.toScreen(this, [x, y]); const f = this.free(); return [f.x + f.w / 2 + (x - this.cam.x) * this.cam.k, f.y + f.h / 2 + (y - this.cam.y) * this.cam.k]; }
  toMap(sx, sy) { const f = this.free(); return [this.cam.x + (sx - f.x - f.w / 2) / this.cam.k, this.cam.y + (sy - f.y - f.h / 2) / this.cam.k]; }

  // ---- input

  listen() {
    const c = this.canvas;
    const at = (e) => { const b = c.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; };
    c.addEventListener('pointerdown', (e) => {
      if (e.button > 0) return;
      c.setPointerCapture(e.pointerId);
      cancelAnimationFrame(this.anim);
      this.pointers.set(e.pointerId, at(e));
      this.tap = this.pointers.size === 1 && !this.spinning ? { p: at(e), t: performance.now(), far: false } : null; // a tap on the spinning globe only stops it
      this.spinning = false; this.trail = [];
    });
    c.addEventListener('pointermove', (e) => {
      if (!this.pointers.has(e.pointerId)) { this.hover?.(at(e)); return; }
      const before = [...this.pointers.values()].map((p) => p.slice());
      this.pointers.set(e.pointerId, at(e));
      const now = [...this.pointers.values()];
      if (this.tap && Math.hypot(now[0][0] - this.tap.p[0], now[0][1] - this.tap.p[1]) > 9) this.tap.far = true;
      if (now.length === 1 && this.tap && !this.tap.far) return;
      if (this.view?.globe) this.turn(before, now);
      else if (now.length === 1) { this.cam.x -= (now[0][0] - before[0][0]) / this.cam.k; this.cam.y -= (now[0][1] - before[0][1]) / this.cam.k; }
      else if (now.length === 2) {
        const mid = (p) => [(p[0][0] + p[1][0]) / 2, (p[0][1] + p[1][1]) / 2], len = (p) => Math.hypot(p[0][0] - p[1][0], p[0][1] - p[1][1]);
        const a = mid(before), b = mid(now), [mx, my] = this.toMap(...a);
        this.cam.k *= len(now) / Math.max(1, len(before));
        this.clamp();
        const [nx, ny] = this.toMap(...b);
        this.cam.x += mx - nx; this.cam.y += my - ny;
      }
      this.touched(); this.clamp(); this.draw();
    });
    const up = (e) => {
      if (!this.pointers.delete(e.pointerId)) return;
      const t = this.tap;
      if (e.type === 'pointerup' && t && !t.far && this.pointers.size === 0 && performance.now() - t.t < 900) this.onTap(t.p[0], t.p[1], e.pointerType);
      if (this.pointers.size === 0) { if (this.view?.globe && !(t && !t.far)) this.spin(); this.tap = null; }
    };
    c.addEventListener('pointerup', up);
    c.addEventListener('pointercancel', up);
    c.addEventListener('wheel', (e) => { e.preventDefault(); cancelAnimationFrame(this.anim); this.spinning = false; this.zoom(Math.exp(-e.deltaY * (e.deltaMode ? 0.05 : 0.0016)), ...at(e)); this.touched(); }, { passive: false });
  }

  /** One finger turns the globe, two also enlarge it. */
  turn(before, now) {
    if (now.length === 1) globe.drag(this, before[0], now[0]);
    else if (now.length === 2) {
      const mid = (p) => [(p[0][0] + p[1][0]) / 2, (p[0][1] + p[1][1]) / 2], len = (p) => Math.hypot(p[0][0] - p[1][0], p[0][1] - p[1][1]);
      globe.zoom(this, len(now) / Math.max(1, len(before)), mid(before), mid(now));
    }
    const t = performance.now();
    this.trail = now.length === 1 ? [...(this.trail ?? []).filter((p) => t - p.t < 90), { t, x: this.cam.x, y: this.cam.y }] : [];
  }

  /** After a flick the globe goes on turning and slows down. */
  spin() {
    const a = this.trail?.[0], b = this.trail?.at(-1), now = performance.now();
    if (!a || b.t - a.t < 15 || now - b.t > 60 || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let last = now, x = globe.wrap(b.x - a.x) / (b.t - a.t), y = (b.y - a.y) / (b.t - a.t); // degrees per ms
    const most = 0.4 / Math.max(Math.abs(x), 0.4); x *= most;
    const speed = () => Math.hypot(x * Math.cos((this.cam.y * Math.PI) / 180), y) * (Math.PI / 180) * this.cam.k * 1000; // pixels per second
    if (speed() < 60) return;
    const step = (t) => {
      const ms = Math.min(50, Math.max(0, t - last)); last = t;
      this.cam.x = globe.wrap(this.cam.x + x * ms); this.cam.y = Math.max(-90, Math.min(90, this.cam.y + y * ms));
      const slow = Math.exp(-ms / 320); x *= slow; y *= slow;
      this.touched(); this.spinning = speed() > 40; this.render();
      if (speed() > 6) this.anim = requestAnimationFrame(step); else { this.spinning = false; this.going = 0; this.draw(); }
    };
    this.spinning = true;
    this.anim = requestAnimationFrame(step);
  }

  touched() {
    const same = this.view?.globe && this.lastFrame?.[0] === null && this.cam.k < globe.whole(this) * 1.15; // only turned: nothing to go back to
    document.body.classList.toggle('moved', !same);
    const n = performance.now(); if (this.lastTouch && n - this.lastTouch < 400) this.moved += n - this.lastTouch; this.lastTouch = this.going = n; this.byHand = true; this.onMove();
  }

  // ---- what is where

  isTiny(s) { return !s.ctx && s.closed && Math.sqrt(s.area) * this.cam.k < TINY; }
  anchor(id) { return this.view.labels[id] ?? this.view.dots?.[id] ?? (() => { const s = this.shapes.find((q) => q.id === id); if (this.view.globe) return s?.rings.length ? globe.midOf(s) : null; return s ? [(s.box[0] + s.box[2]) / 2, (s.box[1] + s.box[3]) / 2] : null; })(); }
  /** On the whole globe of a phone they would only cover everything. */
  rings() { return this.quiet || (this.view.globe && this.cam.k < Math.min(270, 1.2 * globe.whole(this))) ? [] : this.shapes.filter((s) => (!this.asked || this.asked.has(s.id)) && this.isTiny(s)); }

  /** Which place is at this screen position? `wanted` gets the benefit of the doubt close to a border. */
  hit(sx, sy, wanted) {
    const round = this.view.globe, [x, y] = round ? [sx, sy] : this.toMap(sx, sy), k = round ? 1 : this.cam.k;
    if (round && !globe.onDisc(this, sx, sy)) return null;
    if (this.layer) return this.hitLayer(x, y, k, wanted);
    // from the globe everything is taken as it lies on the screen
    const shapes = round ? globe.spread(this) : this.shapes, anchor = (id) => { const a = this.anchor(id); if (!a || !round) return a; const p = this.toScreen(...a); return p[2] > 0 ? p : null; };
    // the wanted place gets every tap that can be meant for it, also where rings and borders overlap
    const w = wanted && shapes.find((s) => s.id === wanted);
    if (w && contains(w, x, y)) return wanted;
    let ring = null;
    for (const s of this.rings()) {
      const a = anchor(s.id); if (!a) continue;
      const d = Math.hypot(a[0] - x, a[1] - y) * k;
      if (d <= TOUCH && (!ring || d < ring.d)) ring = { id: s.id, d };
    }
    const own = w && this.isTiny(w) && anchor(wanted), off = own ? Math.hypot(own[0] - x, own[1] - y) * k : 99;
    if (off <= 9 && off <= (ring?.d ?? 9) + 4) return wanted;
    let inside = null;
    for (let i = shapes.length - 1; i >= 0 && !inside; i--) { const s = shapes[i]; if (contains(s, x, y)) inside = s; }
    if (ring && (ring.d < 11 || !inside || this.isTiny(inside))) return ring.id;
    const far = inside ? Math.min(7, this.spare(inside, k, anchor(inside.id))) : 7;
    if (wanted && inside?.id !== wanted) for (const s of shapes) if (s.id === wanted && nearest(s, x, y, far / k) * k < far) return wanted;
    if (inside) return this.byPart ? inside.part : inside.id;
    let best = null;
    for (const s of shapes) { if (s.ctx) continue; const d = nearest(s, x, y, 16 / k) * k; if (d < 16 && (!best || d < best.d)) best = { id: this.byPart ? s.part : s.id, d }; }
    return best?.id ?? ring?.id ?? null;
  }

  /** So many pixels along the inside of a border may still be meant for the neighbour: at most half the way to the middle. */
  spare(s, k, a) {
    s.depth ??= border(s, ...(a && contains(s, a[0], a[1]) ? a : middle(s)));
    return (s.depth * k) / 2;
  }

  hitLayer(x, y, k, wanted) {
    const L = this.layer;
    if (L.type === 'dots') { let b = null, off = 99; for (const p of this.view.globe ? L.items.map((d) => { const [x, y, facing] = this.toScreen(d.x, d.y); return { id: d.id, x: facing > 0.05 ? x : 1e9, y }; }) : L.items) { const d = Math.hypot(p.x - x, p.y - y) * k; if (p.id === wanted) off = d; if (d < 26 && (!b || d < b.d)) b = { id: p.id, d }; } return off < 10 && off <= b.d + 4 ? wanted : b?.id ?? null; }
    if (L.type === 'line') { let b = null; for (const s of this.view.globe ? globe.spreadLayer(this) : L.shapes) { const d = nearest(s, x, y, 22 / k) * k - (s.id === wanted ? 4 : 0); if (d < 18 && (!b || d < b.d)) b = { id: s.id, d }; } return b?.id ?? null; }
    // areas may overlap: the smaller one wins, the wanted one always; beside them the nearest one counts. `also`: seas that can be counted to the wanted ocean as well
    const all = this.view.globe ? globe.spreadLayer(this) : [...L.shapes, ...(L.extra ?? [])], shapes = all.filter((s) => !s.also), mine = wanted ? all.filter((s) => s.id === wanted) : [], small = (s) => Math.sqrt(s.area) * k < 30;
    let b = null;
    if (mine.some((s) => contains(s, x, y))) return wanted;
    for (const s of shapes) if ((!b || s.area < b.area) && contains(s, x, y)) b = s;
    for (const w of mine) { const far = b ? Math.min(8, this.spare(b, k)) : small(w) ? 18 : 12; if (nearest(w, x, y, far / k) * k < far) return wanted; }
    if (b) return b.id;
    for (const s of shapes) if (small(s)) { const d = nearest(s, x, y, 18 / k) * k; if (d < 18 && (!b || d < b.d)) b = { id: s.id, d }; }
    return b?.id ?? null;
  }

  // ---- drawing

  draw() { if (!this.queued) { this.queued = true; requestAnimationFrame(() => { this.queued = false; this.render(); }); } }

  /** Puts land, colours and borders on the screen. All the borders take long to draw, so that picture is kept. The colours go
      onto a copy, which is only shifted while the map is dragged or pulses, and stretched for a moment while it zooms. */
  scene() {
    const { g, cam, dpr } = this, { width: w, height: h } = this.canvas, f = this.free(), moving = performance.now() - this.going < 150;
    const k = cam.k * dpr, x0 = (f.x + f.w / 2) * dpr - cam.x * k, y0 = (f.y + f.h / 2) * dpr - cam.y * k; // the corner of the map on the screen
    // the colours of a layer and of the two halves of Russia lie below something else, so they belong to the first picture
    const low = ([id]) => (this.layer && this.layer.type !== 'dots') || this.halves.has(id), paint = [...this.paint], below = paint.filter(low);
    const key = (list) => list.map(([id, p]) => [id, p.fill, p.line]).join(), what = [this.view.id, w, h, this.lit?.id, this.zones?.key, key(below)].join(), top = key(paint);
    let p = this.picture;
    const place = () => { const r = k / p.k, x = x0 - p.x * r, y = y0 - p.y * r; return r === 1 ? [r, Math.round(x), Math.round(y)] : [r, x, y]; };
    const good = ([r, x, y]) => x <= 0 && y <= 0 && x + p.canvas.width * r >= w && y + p.canvas.height * r >= h && (r === 1 || (moving && r > 0.7 && r < 1.4));
    if (!p || p.what !== what || p.layer !== this.layer || p.colors !== this.colors || !good(place())) {
      const mx = moving ? Math.round(w * SPARE) : 0, my = moving ? Math.round(h * SPARE) : 0;
      const sized = (c = document.createElement('canvas')) => { if (c.width !== w + 2 * mx) c.width = w + 2 * mx; if (c.height !== h + 2 * my) c.height = h + 2 * my; return c; };
      p = this.picture = { base: sized(p?.base), canvas: sized(p?.canvas), what, layer: this.layer, colors: this.colors, k, x: x0 + mx, y: y0 + my };
      this.renderBase(p, new Map(below));
    }
    if (p.top !== top) { this.renderTop(p, new Map(paint.filter((e) => !low(e)))); p.top = top; }
    const [r, x, y] = place();
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.drawImage(p.canvas, x, y, p.canvas.width * r, p.canvas.height * r);
    clearTimeout(this.later);
    if (r !== 1) this.later = setTimeout(() => { this.going = 0; this.draw(); }, 160); // sharp again as soon as the map rests
  }

  renderBase({ base, k, x, y }, paint) {
    const { colors: c } = this, g = base.getContext('2d'), { width: w, height: h } = base, px = this.dpr / k;
    g.setTransform(1, 0, 0, 1, 0, 0);
    const edge = this.view.clip, open = !this.sphere && edge[0] > -1000; // the map of the USA is a drawing of its own, nothing is cut off there
    g.fillStyle = open ? c.sea : c.space; g.fillRect(0, 0, w, h);
    g.setTransform(k, 0, 0, k, x, y);
    g.fillStyle = c.sea; // around it lies nothing, so that cut-off land doesn't seem to end in open water
    if (this.sphere) g.fill(this.sphere); else if (!open) g.fillRect(edge[0], edge[1], edge[2] - edge[0], edge[3] - edge[1]);
    const see = [-x / k, -y / k, (w - x) / k, (h - y) / k];
    const visible = (s) => s.box[0] < see[2] && s.box[2] > see[0] && s.box[1] < see[3] && s.box[3] > see[1];
    if (this.zones) for (const b of this.zones.bands) { g.fillStyle = g.strokeStyle = this.zones.sea(b.h); g.lineWidth = px; g.fill(b.path); g.stroke(b.path); }
    const under = this.layer?.under ? this.layer : null;
    if (under) this.renderLayer(g, under, visible, px, paint);
    this.renderLand(g, this.shapes.filter(visible), px, paint);
    if (this.zones) this.renderZones(g, visible, px);
    if (this.layer && !under) this.renderLayer(g, this.layer, visible, px, paint);
  }

  /** The other time zones of large countries, each cut off at the outline of its country, and the outline of what was tapped. */
  renderZones(g, visible, px) {
    const { zones: Z, colors: c } = this, outline = (id) => { const all = new Path2D(); for (const s of this.shapes) if (s.id === id) all.addPath(s.path); return all; };
    for (const id in Z.of) {
      const parts = Z.of[id].map((i) => [i, Z.shapes[i]]).filter(([, s]) => s.rings.length && visible(s)); if (!parts.length) continue;
      g.save(); g.clip(outline(id), 'evenodd');
      for (const [i, s] of parts) { g.strokeStyle = Z.part(i); g.lineWidth = 7 * px; g.stroke(s.path); } // both outlines are simplified differently: this closes the gaps along the coast
      for (const [i, s] of parts) { g.fillStyle = Z.part(i); g.fill(s.path); }
      g.strokeStyle = c.border; g.lineWidth = 0.9 * px; g.stroke(Z.lines);
      g.restore();
    }
    g.fillStyle = c.sea; for (const s of this.lakes) g.fill(s.path, 'evenodd');
    if (!Z.chosen) return;
    const { id, part } = Z.chosen; g.strokeStyle = c.accent; g.lineWidth = 2.4 * px;
    if (part == null) { if (Z.land(id)) for (const s of this.shapes) if (s.id === id) g.stroke(s.path); } else { g.save(); g.clip(outline(id), 'evenodd'); g.lineWidth *= 2; g.stroke(Z.shapes[part].path); g.restore(); }
  }

  renderTop({ base, canvas, k, x, y }, paint) {
    const g = canvas.getContext('2d'), own = [];
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.drawImage(base, 0, 0);
    // what lies inside a coloured place and is drawn after it stays on top, like Lesotho in South Africa
    const inside = ({ box: a }) => own.some(({ box: b }) => a[0] >= b[0] && a[1] >= b[1] && a[2] <= b[2] && a[3] <= b[3]);
    const shapes = paint.size ? this.shapes.filter((s) => { if (!paint.has(s.id) && !paint.has(s.part)) return inside(s); own.push(s); return true; }) : [];
    g.setTransform(k, 0, 0, k, x, y);
    if (shapes.length) this.renderLand(g, shapes, this.dpr / k, paint);
    if (this.lit?.split) { g.strokeStyle = this.colors.seam; g.lineWidth = (2 * this.dpr) / k; g.lineCap = 'round'; g.stroke((this.view.seams ??= {})[this.lit.id] ??= seams(this.shapes, this.lit.split)); }
  }

  renderLand(g, shapes, px, paint) {
    const c = this.colors;
    g.lineJoin = 'bevel'; // round corners take longer, and on such thin lines nobody sees them
    for (const s of shapes) {
      const p = paint.get(s.id) ?? paint.get(s.part);
      const own = p?.fill ?? this.zones?.land(s.id);
      g.fillStyle = own ?? (s.ctx ? c.context : c.land);
      g.fill(s.path, 'evenodd');
      // the two halves of Russia: a line in their own colour closes the seam, the border comes from the neighbours, which are drawn later
      const half = s.part !== s.id && !this.zones; // the time zones cover it anyway
      g.strokeStyle = half ? own ?? c.land : c.border; g.lineWidth = (half ? 1.8 : s.ctx ? 0.6 : 0.9) * px; g.stroke(s.path);
    }
    g.fillStyle = c.sea;
    for (const s of this.lakes) g.fill(s.path, 'evenodd');
    g.lineJoin = 'round';
    for (const s of shapes) { const p = paint.get(s.id); if (p?.line) { g.strokeStyle = p.line; g.lineWidth = 1.8 * px; g.stroke(s.path); } }
  }

  render() {
    if (!this.view || !this.w) return;
    const { g, cam, colors: c, dpr } = this;
    if (this.view.globe) globe.draw(this); else this.scene();
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.lineJoin = 'round';
    const last = (list) => { const own = (s) => !!this.paint.get(s.id)?.line; return [...list.filter((s) => !own(s)), ...list.filter(own)]; }; // the place that matters lies on top of its neighbours
    const taken = [], rings = [], keep = (x, y, r, to = taken) => to.push([x - r, y - r, 2 * r, 2 * r]); // here no name can stand; on a ring only if there is no other room
    for (const s of last(this.rings())) {
      const a = this.anchor(s.id); if (!a) continue;
      const [x, y, facing = 1] = this.toScreen(...a), p = this.paint.get(s.id); if (facing < 0.05) continue;
      this.ring(x, y, p, 8); keep(x, y, 8, rings);
    }
    if (this.lit && !this.rings().length) for (const s of this.shapes) { // everything is highlighted, but no rings on the whole world: small dots show where the smallest places are
      const p = this.paint.get(s.id); if (!p || Math.sqrt(s.area) * cam.k > 4) continue;
      const a = this.anchor(s.id), [x, y, facing = 1] = a ? this.toScreen(...a) : [0, 0, 0]; if (facing < 0.05) continue;
      g.beginPath(); g.arc(x, y, 3, 0, 7); g.fillStyle = p.fill; g.fill(); g.strokeStyle = c.border; g.lineWidth = 1; g.stroke();
    }
    if (this.layer?.type === 'area') for (const s of last(this.layer.shapes)) { // coloured, but too small to see
      const p = this.paint.get(s.id); if (!p || Math.sqrt(s.area) * cam.k > 12) continue;
      const [x, y, facing = 1] = this.toScreen(...middle(s));
      if (facing > 0.05) { this.ring(x, y, p, 7); keep(x, y, 7, rings); }
    }
    if (this.names && this.layer?.type === 'line') for (const s of this.layer.shapes) if (this.paint.get(s.id)?.line) for (const p of along(this, s)) { const [x, y, facing = 1] = this.toScreen(...p); if (facing > 0.05) keep(x, y, 4); }
    const dots = this.layer?.type === 'dots' ? this.layer.items : this.dots;
    if (dots) for (const d of last(dots)) {
      const p = this.paint.get(d.id), own = p?.line && p.line !== p.fill;
      const [x, y, facing = 1] = this.toScreen(d.x, d.y); if (facing < 0.05 || x < -9 || y < -9 || x > this.w + 9 || y > this.h + 9) continue;
      g.beginPath(); g.arc(x, y, !p ? 4.5 : this.lit && !p.line ? 5.5 : 7.5, 0, 7); g.fillStyle = p?.fill ?? c.dot; g.fill(); g.strokeStyle = own ? p.line : c.border; g.lineWidth = own ? 3 : 1.2; g.stroke(); keep(x, y, 6);
    }
    for (const m of this.marks) { const [x, y, facing = 1] = this.toScreen(m.x, m.y); if (facing < 0.05) continue; g.beginPath(); g.arc(x, y, m.r ?? 4.5, 0, 7); g.fillStyle = m.color; g.fill(); g.strokeStyle = c.border; g.lineWidth = m.r ? 1 : 2; g.stroke(); keep(x, y, m.r ?? 5); }
    if (this.pulse) this.glow();
    for (const l of this.labels) { const [x, y, facing = 1] = this.toScreen(l.x, l.y); if (facing > 0.05) keep(x, y, 11); } // what was tapped stays in sight
    this.placed = [];
    const tags = this.labels.map((l) => this.label(l)); // first where they stand, so that the names leave room for them
    if (this.names) this.renderNames([...this.placed, ...this.covers, ...taken], rings);
    for (const draw of tags) draw?.();
  }

  /** Writes as many names on the map as there is room for; none covers another one, or a dot. `names`: [{ id, at, size, gap, forms }], the important ones first.
      `at`: one or more places where the name can stand, the best one first. `size`: of the place, in map units: on a small one the name stands beside it.
      `gap`: it always stands beside it, this far away. `forms`: [{ text or flag, sub }], if there is no room for the first one, the next one. */
  renderNames(taken, rings) {
    const { g, dpr, cam: { k } } = this, f = { ...this.free(), h: this.h - this.inset.top }, px = this.w > 1000 ? 14.5 : 13; // beside a panel at the bottom there is room as well; the panel itself is one of `covers`
    const open = ([x, y, w, h], from) => !from.some((b) => x < b[0] + b[2] && b[0] < x + w && y < b[1] + b[3] && b[1] < y + h);
    let left = 0;
    this.written = [];
    for (const n of this.names) {
      if (n.size * k < n.least) continue; // too small on the screen, and not even counted
      const at = n.at.map((p) => this.toScreen(...p)).filter(([x, y, facing = 1]) => facing > 0.25 && x > f.x && y > f.y && x < f.x + f.w && y < f.y + f.h && open([x, y, 0, 0], this.covers));
      if (!at.length) continue;
      const r = n.gap ?? (n.size * k < 26 ? 10 : 0);
      let spot = null;
      for (const form of n.forms) {
        const { w, h, own } = this.write(form, px, n.size * k > 150 ? 2.7 : 1.6); // a flag gets larger if there is room for it in the country itself
        const a = r + w / 2, b = r + h / 2, o = r * 0.6;
        const ways = r ? [[a, 0], [-a, 0], [0, b], [0, -b], [o + w / 2, o + h / 2], [o + w / 2, -o - h / 2], [-o - w / 2, o + h / 2], [-o - w / 2, -o - h / 2]] : [[0, 0], [0, h * 0.7], [0, -h * 0.7]];
        let second = null;
        search: for (const [x, y] of at) for (const [dx, dy] of ways) {
          const s = [x + dx - w / 2, y + dy - h / 2, w, h];
          if (s[0] < f.x || s[1] < f.y || s[0] + w > f.x + f.w || s[1] + h > f.y + f.h || !open(s, taken)) continue;
          if (open(s, rings)) { spot = s; break search; }
          second ??= s;
        }
        spot ??= second;
        if (spot && n.apart && this.written.some((o) => o.text === form.text && Math.hypot(o.spot[0] - spot[0], o.spot[1] - spot[1]) < n.apart)) break; // the same stands right beside it
        if (spot) { taken.push(spot); this.written.push({ id: n.id, spot, text: form.text }); g.drawImage(own, Math.round(spot[0] * dpr) / dpr, Math.round(spot[1] * dpr) / dpr, w, h); break; }
      }
      if (!spot) left++;
    }
    if (left !== this.left) { this.left = left; clearTimeout(this.telling); this.telling = setTimeout(() => this.onNames?.(this.left), 150); } // how many found no room
  }

  /** The name whose text is at this screen position. */
  nameAt(x, y) { return this.written.find(({ spot: [a, b, w, h] }) => x >= a - 2 && x <= a + w + 2 && y >= b - 4 && y <= b + h + 4)?.id; }

  /** A name as a small picture, { own, w, h }: that is drawn much faster than text while the map moves. */
  write({ text, sub, flag }, px, much) {
    const { colors: c, dpr } = this, key = [px, dpr, text, sub, flag && flag.id + much].join('|'), have = this.ink.get(key);
    if (have) return have;
    const own = document.createElement('canvas'), g = own.getContext('2d'), lines = [], wide = (t) => g.measureText(t).width;
    for (const [t, font, height, soft] of [[text, `600 ${px}px Geist, system-ui, sans-serif`, px + 2.5], [sub, `500 ${px - 1.5}px Geist, system-ui, sans-serif`, px + 0.5, true]]) {
      if (!t) continue;
      g.font = font;
      const cuts = wide(t) > LONG ? [...t.matchAll(/ |-(?=\p{L})/gu)].map((m) => [t.slice(0, m.index + (m[0] === '-')), t.slice(m.index + 1)]) : [], longer = (q) => Math.max(...q.map(wide));
      for (const l of cuts.length ? cuts.reduce((a, b) => (longer(b) < longer(a) ? b : a)) : [t]) lines.push([l, font, height, soft, wide(l)]);
    }
    const fh = Math.round(px * much), pic = flag && [Math.round(Math.min(fh * flag.ratio, fh * 1.9)), Math.round(Math.min(fh, (fh * 1.9) / flag.ratio))];
    const w = Math.ceil(Math.max(pic ? pic[0] : 0, ...lines.map((l) => l[4]))) + 4, h = Math.ceil((pic ? pic[1] + 3 : 0) + lines.reduce((a, l) => a + l[2], 0)) + 2, made = { own, w, h };
    own.width = Math.ceil(w * dpr); own.height = Math.ceil(h * dpr);
    g.scale(own.width / w, own.height / h); g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.strokeStyle = c.edge; g.lineWidth = 3.5;
    let top = 1;
    if (pic) {
      const [fw, fh] = pic, img = new Image(), x = (w - fw) / 2;
      g.fillStyle = c.border; g.fillRect(x - 1, top, fw + 2, fh + 2);
      img.onload = () => { g.drawImage(img, x, 2, fw, fh); this.draw(); };
      img.src = flag.url;
      top += fh + 3;
    }
    for (const [t, font, height, soft] of lines) {
      g.font = font; g.fillStyle = soft ? c.soft : c.text;
      g.strokeText(t, w / 2, top + height / 2); g.fillText(t, w / 2, top + height / 2);
      top += height;
    }
    if (this.ink.size > 600) this.ink.clear();
    this.ink.set(key, made);
    return made;
  }

  /** Around a place that is too small to see. */
  ring(x, y, p, r) {
    const { g, colors: c } = this, much = p && (!this.lit || p.line);
    g.beginPath(); g.arc(x, y, much ? 10 : r, 0, 7); g.fillStyle = p?.fill ?? p?.line ?? c.ringFill; g.globalAlpha = p ? 0.45 : 1; g.fill(); g.globalAlpha = 1;
    g.strokeStyle = p?.line ?? p?.fill ?? c.ring; g.lineWidth = much ? 2.5 : 1.4; g.stroke();
  }

  /** A breathing outline around the right place after a miss. */
  glow() {
    const { g, colors: c, dpr, cam } = this, still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const t = still ? 1 : 0.5 + 0.5 * Math.sin(performance.now() / 260), ids = [this.pulse].flat(), hit = (q) => ids.includes(q.id) || ids.includes(q.part), s = (this.layer ? this.layer.shapes ?? [] : this.shapes).filter(hit), dot = this.layer?.items?.find(hit), a = dot ? [dot.x, dot.y] : this.layer ? null : this.anchor(ids[0]);
    g.strokeStyle = c.right; g.globalAlpha = 0.25 + 0.5 * t;
    if (s.length && (s.length > 1 || this.layer || !this.isTiny(s[0]))) {
      const f = this.free();
      if (this.view.globe) { globe.trace(this, g, s); g.lineWidth = 4 + 5 * t; g.stroke(); }
      else { g.setTransform(dpr * cam.k, 0, 0, dpr * cam.k, dpr * (f.x + f.w / 2 - cam.x * cam.k), dpr * (f.y + f.h / 2 - cam.y * cam.k));
      g.lineWidth = (4 + 5 * t) / cam.k; for (const q of s) g.stroke(q.path);
      g.setTransform(dpr, 0, 0, dpr, 0, 0); }
    } else if (a && !(this.toScreen(...a)[2] < 0.05)) { const [x, y] = this.toScreen(...a); g.lineWidth = 3; g.beginPath(); g.arc(x, y, 13 + 6 * t, 0, 7); g.stroke(); }
    g.globalAlpha = 1;
    if (!still) this.draw();
  }

  renderLayer(g, L, visible, px, paint) {
    const c = this.colors, lit = !!this.lit;
    if (L.type === 'dots') return;
    if (L.type === 'line') { // the coloured ones on top, the one that matters last
      const rank = (s) => { const p = paint.get(s.id); return p ? (p.line ? 2 : 1) : 0; };
      g.lineCap = 'round';
      for (const s of L.shapes.filter(visible).sort((a, b) => rank(a) - rank(b))) { const p = paint.get(s.id); g.strokeStyle = p?.line ?? p?.fill ?? c.river; g.lineWidth = (!p ? 1.7 : p.line ? 4.8 : lit ? 2.6 : 4) * px; g.stroke(s.path); }
      return;
    }
    for (const s of lit ? [...L.shapes].sort((a, b) => !!paint.get(a.id)?.line - !!paint.get(b.id)?.line) : L.shapes) { // everything highlighted: the chosen one hides the smaller ones in it
      const p = paint.get(s.id);
      if (!visible(s) || (!p && L.under)) continue;
      g.globalAlpha = !p?.fill || (lit && (L.under || p.line)) ? 1 : L.under ? 0.85 : 0.75; g.fillStyle = p?.fill ?? (L.tone === 'water' ? c.river : c.relief); g.fill(s.path, 'evenodd'); g.globalAlpha = 1;
      if (Math.sqrt(s.area) < 16 * px && (p || !L.under)) { g.strokeStyle = g.fillStyle; g.lineWidth = 4 * px; g.stroke(s.edge ?? s.path); }
      const line = !L.under && ((p?.line !== p?.fill && p?.line) || (lit && p && c.accent));
      if (line) { g.strokeStyle = line; g.lineWidth = (p.line ? 2.4 : 1.2) * px; g.stroke(s.edge ?? s.path); }
    }
    if (lit && L.open) { g.strokeStyle = c.seam; g.lineWidth = 1.6 * px; g.lineCap = 'round'; g.stroke(L.open); }
  }

  /** Above the place, below it, or moved sideways, wherever no other label is. `soft`: left out if there is no room. Returns what draws it. */
  label({ x, y, text, color, big, soft }) {
    const { g, colors: c } = this, [sx, sy, facing = 1] = this.toScreen(x, y), f = this.free();
    if (facing < 0.05) return;
    g.font = `600 ${big ? 16 : 14}px Geist, system-ui, sans-serif`;
    const w = g.measureText(text).width + 18, h = big ? 30 : 26;
    const gap = big && this.pulse ? 23 : 13; // stays clear of the breathing ring around tiny places
    const side = w / 2 - 12, spots = [[0, -h - gap], [0, gap], [-side, -h - gap], [side, -h - gap], [-side, gap], [side, gap]].map(([dx, dy]) => [Math.max(f.x + 6, Math.min(f.x + f.w - w - 6, sx - w / 2 + dx)), sy + dy]);
    const open = ([x, y]) => y >= f.y + 4 && y + h <= f.y + f.h && !this.placed.some((b) => x < b[0] + b[2] && b[0] < x + w && y < b[1] + b[3] && b[1] < y + h);
    const spot = spots.find(open) ?? (soft ? null : spots[spots[0][1] < f.y + 4 ? 1 : 0]);
    if (!spot) return;
    const [lx, ly] = spot;
    this.placed.push([lx, ly, w, h]);
    return () => {
      g.beginPath(); g.roundRect(lx, ly, w, h, 8); g.fillStyle = c.tag; g.fill(); g.strokeStyle = color; g.lineWidth = 1.5; g.stroke();
      g.font = `600 ${big ? 16 : 14}px Geist, system-ui, sans-serif`; g.fillStyle = color; g.textBaseline = 'middle'; g.textAlign = 'left'; g.fillText(text, lx + 9, ly + h / 2 + 0.5);
    };
  }
}

/** Places along a river where its name can stand, from the middle outwards, then on its longer branches. Also finds out how `long` it is. */
export function along(map, s) {
  if (s.along) return s.along;
  const lines = (map.view.globe ? globe.linesOf(map, s) : s.rings.map((r) => Array.from({ length: r.length / 2 }, (_, i) => [r[2 * i], r[2 * i + 1]]))).sort((a, b) => b.length - a.length);
  const at = (l, t) => l[Math.min(l.length - 1, Math.round(l.length * t))];
  s.long = lines.reduce((sum, l) => sum + l.reduce((a, p, i) => (i ? a + map.apart(l[i - 1], p) : 0), 0), 0);
  return (s.along = [middle(s), ...[0.5, 0.4, 0.6, 0.3, 0.7, 0.2, 0.8, 0.1, 0.9].map((t) => at(lines[0], t)), ...lines.slice(1).filter((l) => l.length > lines[0].length / 8).flatMap((l) => [0.5, 0.25, 0.75].map((t) => at(l, t)))]);
}

/** The borders between parts of the map that belong to different places, one line for each border. */
export const seams = (shapes, split) => {
  const edges = new Map(), path = new Path2D();
  for (const s of shapes) {
    const mine = split(s.part) ?? '';
    for (const r of s.rings) for (let i = 0, j = r.length - 2; i < r.length; j = i, i += 2) {
      const a = r[j] * 65536 + r[j + 1], b = r[i] * 65536 + r[i + 1], key = a < b ? `${a} ${b}` : `${b} ${a}`, other = edges.get(key);
      if (other === undefined) edges.set(key, mine); else if (other !== mine) { path.moveTo(r[j], r[j + 1]); path.lineTo(r[i], r[i + 1]); }
    }
  }
  return path;
};

/** A point that lies on the shape: halfway along a line, in the widest part of an area at the height of its middle. */
export const middle = (s) => {
  if (s.at) return s.at;
  const r = s.rings.reduce((a, b) => (b.length > a.length ? b : a));
  if (!s.closed) { const i = (r.length >> 2) * 2; return [r[i], r[i + 1]]; }
  let x = 0, y = 0; for (let i = 0; i < r.length; i += 2) { x += r[i]; y += r[i + 1]; }
  x *= 2 / r.length; y *= 2 / r.length;
  const cuts = []; for (let i = 0, j = r.length - 2; i < r.length; j = i, i += 2) if (r[i + 1] > y !== r[j + 1] > y) cuts.push(((r[j] - r[i]) * (y - r[i + 1])) / (r[j + 1] - r[i + 1]) + r[i]);
  cuts.sort((a, b) => a - b);
  let best = null; for (let i = 0; i + 1 < cuts.length; i += 2) { const w = cuts[i + 1] - cuts[i]; if (!best || w > best.w) best = { w, x: (cuts[i] + cuts[i + 1]) / 2 }; }
  return [best ? best.x : x, y];
};
const outline = (rings) => { const [a, b] = rings.map(decode); let d = `M${a[0]} ${a[1]}`; for (let i = 2; i < a.length; i += 2) d += `L${a[i]} ${a[i + 1]}`; for (let i = b.length - 2; i >= 0; i -= 2) d += `L${b[i]} ${b[i + 1]}`; return d + 'Z'; };
const contains = (s, x, y) => { if (!s.closed || x < s.box[0] || x > s.box[2] || y < s.box[1] || y > s.box[3]) return false; let n = 0; for (const r of s.rings) if (inRing(r, x, y)) n++; return n % 2 === 1; };
const nearest = (s, x, y, max) => {
  if (x < s.box[0] - max || x > s.box[2] + max || y < s.box[1] - max || y > s.box[3] + max) return Infinity;
  return contains(s, x, y) ? 0 : border(s, x, y);
};
const border = (s, x, y) => {
  let d = Infinity;
  for (const r of s.edge ?? s.rings) for (let i = 2; i < r.length; i += 2) { const q = segDist(x, y, r[i - 2], r[i - 1], r[i], r[i + 1]); if (q < d) d = q; }
  return d;
};

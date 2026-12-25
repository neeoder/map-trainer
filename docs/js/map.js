// Draws one map view on a canvas: drag, pinch, wheel zoom, tap.
// Map coordinates are the integers from data/map-*.json. The camera is { x, y, k }: the map point
// in the middle of the free area and the number of screen pixels per map unit.

const TINY = 13; // countries smaller than this on screen get a ring that is easy to hit
const TOUCH = 21; // how far from the middle of such a ring a tap still counts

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
const inRing = (r, x, y) => { let c = false; for (let i = 0, j = r.length - 2; i < r.length; j = i, i += 2) if (r[i + 1] > y !== r[j + 1] > y && x < ((r[j] - r[i]) * (y - r[i + 1])) / (r[j + 1] - r[i + 1]) + r[i]) c = !c; return c; };
const segDist = (px, py, ax, ay, bx, by) => { const dx = bx - ax, dy = by - ay; const t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy || 1))); return Math.hypot(px - ax - t * dx, py - ay - t * dy); };

/** Turns raw shapes ({ id, r, ctx }) into something that can be drawn and hit. */
export function prepare(raw, closed = true) {
  return raw.map((s) => {
    const rings = s.r.map(decode);
    const path = new Path2D();
    for (const r of rings) { path.moveTo(r[0], r[1]); for (let i = 2; i < r.length; i += 2) path.lineTo(r[i], r[i + 1]); if (closed) path.closePath(); }
    const areas = closed ? rings.map(areaOf) : [];
    return { id: s.id.split('~')[0], part: s.id, ctx: !!s.ctx, rings, path, box: bounds(rings), area: areas.reduce((a, b) => a + b, 0), closed };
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
    this.shapes = []; this.lakes = []; this.layer = null; this.view = null;
    this.paint = new Map(); // id -> { fill, stroke }
    this.marks = []; // { x, y, color, r } drawn on top
    this.labels = []; // { x, y, text, color, side }
    this.dots = null; // [{ id, x, y, color }]
    this.quiet = false; // no rings around tiny countries
    this.asked = null; // Set of ids that can be asked for: only they get rings
    this.colors = {};
    this.pointers = new Map();
    this.moved = 0; // how long the map was moved, so that it doesn't count as thinking time
    new ResizeObserver(() => this.resize()).observe(canvas.parentElement);
    this.listen();
    this.resize();
  }

  resize() {
    const box = this.canvas.parentElement.getBoundingClientRect();
    if (!box.width) return;
    const w = Math.round(box.width), h = Math.round(box.height), dpr = Math.min(window.devicePixelRatio || 1, 3);
    if (w === this.w && h === this.h && dpr === this.dpr) return;
    this.w = w; this.h = h; this.dpr = dpr;
    this.canvas.width = w * dpr; this.canvas.height = h * dpr;
    if (this.lastFrame) this.fit(this.lastFrame, 0); else this.draw();
  }

  setColors(c) { this.colors = c; this.draw(); }

  setView(view) {
    if (this.view?.id === view.id) return false;
    this.view = view;
    this.shapes = (view.ready ??= prepare(view.shapes));
    this.lakes = (view.lakesReady ??= prepare((view.lakes ?? []).length ? [{ id: 'lake', r: view.lakes }] : []));
    this.sphere = view.sphere ? (view.sphereReady ??= new Path2D(outline(view.sphere))) : null;
    this.clearMarks();
    this.layer = null; this.dots = null;
    return true;
  }

  clearMarks() { this.paint.clear(); this.marks = []; this.labels = []; }

  // ---- camera

  free() { const i = this.inset; return { x: i.left, y: i.top, w: Math.max(80, this.w - i.left - i.right), h: Math.max(80, this.h - i.top - i.bottom) }; }

  /** Space covered by panels. The map itself stays where it is. */
  setInset(next) {
    const mid = () => { const f = this.free(); return [f.x + f.w / 2, f.y + f.h / 2]; }, a = mid();
    this.inset = { top: 0, right: 0, bottom: 0, left: 0, ...next };
    const b = mid();
    this.cam.x += (b[0] - a[0]) / this.cam.k; this.cam.y += (b[1] - a[1]) / this.cam.k;
  }

  target(frame, pad = 14) {
    const f = this.free();
    const k = Math.min((f.w - 2 * pad) / (frame[2] - frame[0]), (f.h - 2 * pad) / (frame[3] - frame[1]));
    return { x: (frame[0] + frame[2]) / 2, y: (frame[1] + frame[3]) / 2, k: Math.min(k, this.maxK()) };
  }

  minK() { if (!this.view) return 0.01; const f = this.free(); return Math.min(f.w / this.view.w, f.h / this.view.h) * 0.85; }
  maxK() { return Math.max(2.2, this.minK() * 30); }

  fit(frame, ms = 380) { document.body.classList.remove('moved'); this.lastFrame = frame; if (this.w) this.fly(this.target(frame), ms); }

  fly(to, ms) {
    cancelAnimationFrame(this.anim);
    const from = { ...this.cam };
    const still = Math.abs(Math.log(to.k / from.k)) < 0.01 && Math.hypot(to.x - from.x, to.y - from.y) * to.k < 2;
    if (still || ms <= 0 || matchMedia('(prefers-reduced-motion: reduce)').matches) { this.cam = { ...to }; this.draw(); return; }
    const t0 = performance.now();
    const step = (now) => {
      const t = Math.min(1, (now - t0) / ms), e = t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;
      const k = Math.exp(Math.log(from.k) + (Math.log(to.k) - Math.log(from.k)) * e);
      // move so that zooming and panning end together
      const m = Math.abs(to.k - from.k) < 1e-9 ? e : (1 / from.k - 1 / k) / (1 / from.k - 1 / to.k);
      this.cam = { k, x: from.x + (to.x - from.x) * m, y: from.y + (to.y - from.y) * m };
      this.render();
      if (t < 1) this.anim = requestAnimationFrame(step); else { this.cam = { ...to }; this.draw(); }
    };
    this.anim = requestAnimationFrame(step);
  }

  clamp() {
    if (!this.view) return;
    const c = this.cam, v = this.view;
    c.k = Math.max(this.minK(), Math.min(this.maxK(), c.k));
    c.x = Math.max(0, Math.min(v.w, c.x)); c.y = Math.max(0, Math.min(v.h, c.y));
  }

  zoom(factor, sx, sy) {
    const f = this.free();
    const px = sx ?? f.x + f.w / 2, py = sy ?? f.y + f.h / 2;
    const [mx, my] = this.toMap(px, py);
    this.cam.k *= factor; this.clamp();
    const [nx, ny] = this.toMap(px, py);
    this.cam.x += mx - nx; this.cam.y += my - ny; this.clamp(); this.draw();
  }

  toScreen(x, y) { const f = this.free(); return [f.x + f.w / 2 + (x - this.cam.x) * this.cam.k, f.y + f.h / 2 + (y - this.cam.y) * this.cam.k]; }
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
      this.tap = this.pointers.size === 1 ? { p: at(e), t: performance.now(), far: false } : null;
    });
    c.addEventListener('pointermove', (e) => {
      if (!this.pointers.has(e.pointerId)) { this.hover?.(at(e)); return; }
      const before = [...this.pointers.values()].map((p) => p.slice());
      this.pointers.set(e.pointerId, at(e));
      const now = [...this.pointers.values()];
      if (this.tap && Math.hypot(now[0][0] - this.tap.p[0], now[0][1] - this.tap.p[1]) > 9) this.tap.far = true;
      if (now.length === 1 && this.tap && !this.tap.far) return;
      if (now.length === 1) { this.cam.x -= (now[0][0] - before[0][0]) / this.cam.k; this.cam.y -= (now[0][1] - before[0][1]) / this.cam.k; }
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
      if (this.pointers.size === 0) this.tap = null;
    };
    c.addEventListener('pointerup', up);
    c.addEventListener('pointercancel', up);
    c.addEventListener('wheel', (e) => { e.preventDefault(); cancelAnimationFrame(this.anim); this.touched(); this.zoom(Math.exp(-e.deltaY * (e.deltaMode ? 0.05 : 0.0016)), ...at(e)); }, { passive: false });
  }

  touched() { this.canvas.parentElement.parentElement.classList.add('moved'); const n = performance.now(); if (this.lastTouch && n - this.lastTouch < 400) this.moved += n - this.lastTouch; this.lastTouch = n; this.byHand = true; this.onMove(); }

  // ---- what is where

  isTiny(s) { return !s.ctx && s.closed && Math.sqrt(s.area) * this.cam.k < TINY; }
  anchor(id) { return this.view.labels[id] ?? this.view.dots?.[id] ?? (() => { const s = this.shapes.find((q) => q.id === id); return s ? [(s.box[0] + s.box[2]) / 2, (s.box[1] + s.box[3]) / 2] : null; })(); }
  rings() { return this.quiet ? [] : this.shapes.filter((s) => (!this.asked || this.asked.has(s.id)) && this.isTiny(s)); }

  /** Which place is at this screen position? `wanted` gets the benefit of the doubt close to a border. */
  hit(sx, sy, wanted) {
    const [x, y] = this.toMap(sx, sy), k = this.cam.k;
    if (this.layer) return this.hitLayer(x, y, k, wanted);
    // the wanted place gets every tap that can be meant for it, also where rings and borders overlap
    const w = wanted && this.shapes.find((s) => s.id === wanted);
    if (w) { if (contains(w, x, y)) return wanted; const a = this.isTiny(w) && this.anchor(wanted); if (a && Math.hypot(a[0] - x, a[1] - y) * k <= 9) return wanted; }
    let ring = null;
    for (const s of this.rings()) {
      const a = this.anchor(s.id); if (!a) continue;
      const d = Math.hypot(a[0] - x, a[1] - y) * k;
      if (d <= TOUCH && (!ring || d < ring.d)) ring = { id: s.id, d };
    }
    let inside = null;
    for (let i = this.shapes.length - 1; i >= 0 && !inside; i--) { const s = this.shapes[i]; if (contains(s, x, y)) inside = s; }
    if (ring && (ring.d < 11 || !inside || this.isTiny(inside))) return ring.id;
    if (wanted && inside?.id !== wanted) for (const s of this.shapes) if (s.id === wanted && nearest(s, x, y, 7 / k) * k < 7) return wanted;
    if (inside) return this.byPart ? inside.part : inside.id;
    let best = null;
    for (const s of this.shapes) { if (s.ctx) continue; const d = nearest(s, x, y, 16 / k) * k; if (d < 16 && (!best || d < best.d)) best = { id: this.byPart ? s.part : s.id, d }; }
    return best?.id ?? ring?.id ?? null;
  }

  hitLayer(x, y, k, wanted) {
    const L = this.layer;
    if (L.type === 'dots') { let b = null; for (const p of L.items) { const d = Math.hypot(p.x - x, p.y - y) * k; if (d < 26 && (!b || d < b.d)) b = { id: p.id, d }; } return b?.id ?? null; }
    if (L.type === 'line') { let b = null; for (const s of L.shapes) { const d = nearest(s, x, y, 22 / k) * k - (s.id === wanted ? 4 : 0); if (d < 18 && (!b || d < b.d)) b = { id: s.id, d }; } return b?.id ?? null; }
    let b = null; // areas may overlap: the smaller one wins, the wanted one always
    for (const s of L.shapes) if (contains(s, x, y) || (Math.sqrt(s.area) * k < 30 && nearest(s, x, y, 18 / k) * k < 18)) { if (s.id === wanted) return wanted; if (!b || s.area < b.area) b = s; }
    if (!b && wanted) for (const s of L.shapes) if (s.id === wanted && nearest(s, x, y, 12 / k) * k < 12) return wanted;
    return b?.id ?? null;
  }

  // ---- drawing

  draw() { if (!this.queued) { this.queued = true; requestAnimationFrame(() => { this.queued = false; this.render(); }); } }

  render() {
    if (!this.view || !this.w) return;
    const { g, cam, colors: c, dpr } = this, f = this.free();
    const ox = f.x + f.w / 2 - cam.x * cam.k, oy = f.y + f.h / 2 - cam.y * cam.k, px = 1 / cam.k;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.fillStyle = this.sphere ? c.space : c.sea; g.fillRect(0, 0, this.w, this.h);
    g.setTransform(dpr * cam.k, 0, 0, dpr * cam.k, dpr * ox, dpr * oy);
    if (this.sphere) { g.fillStyle = c.sea; g.fill(this.sphere); }
    const see = [-ox / cam.k, -oy / cam.k, (this.w - ox) / cam.k, (this.h - oy) / cam.k];
    const visible = (s) => s.box[0] < see[2] && s.box[2] > see[0] && s.box[1] < see[3] && s.box[3] > see[1];
    g.lineJoin = 'round';
    const under = this.layer?.under ? this.layer : null;
    if (under) this.renderLayer(under, visible, px);
    for (const s of this.shapes) {
      if (!visible(s)) continue;
      const p = this.paint.get(s.id) ?? this.paint.get(s.part);
      g.fillStyle = p?.fill ?? (s.ctx ? c.context : c.land);
      g.fill(s.path, 'evenodd');
      if (s.part !== s.id && p) continue;
      g.strokeStyle = p?.stroke ?? (s.part !== s.id ? p?.fill ?? c.land : c.border); g.lineWidth = (s.ctx ? 0.6 : 0.9) * px; g.stroke(s.path);
    }
    g.fillStyle = c.sea;
    for (const s of this.lakes) g.fill(s.path, 'evenodd');
    for (const s of this.shapes) { const p = this.paint.get(s.id); if (p?.line && visible(s)) { g.strokeStyle = p.line; g.lineWidth = 1.8 * px; g.stroke(s.path); } }
    if (this.layer && !under) this.renderLayer(this.layer, visible, px);

    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    for (const s of this.rings()) {
      const a = this.anchor(s.id); if (!a) continue;
      const [x, y] = this.toScreen(...a), p = this.paint.get(s.id);
      g.beginPath(); g.arc(x, y, p ? 10 : 8, 0, 7); g.fillStyle = p ? p.fill : c.ringFill; g.globalAlpha = p ? 0.45 : 1; g.fill(); g.globalAlpha = 1;
      g.strokeStyle = p?.fill ?? c.ring; g.lineWidth = p ? 2.5 : 1.4; g.stroke();
    }
    if (this.dots) for (const d of this.dots) {
      const [x, y] = this.toScreen(d.x, d.y); if (x < -9 || y < -9 || x > this.w + 9 || y > this.h + 9) continue;
      g.beginPath(); g.arc(x, y, d.big ? 5.5 : 3, 0, 7); g.fillStyle = d.color ?? c.dot; g.fill(); g.strokeStyle = c.border; g.lineWidth = 1.2; g.stroke();
    }
    for (const m of this.marks) { const [x, y] = this.toScreen(m.x, m.y); g.beginPath(); g.arc(x, y, 4.5, 0, 7); g.fillStyle = m.color; g.fill(); g.strokeStyle = c.border; g.lineWidth = 2; g.stroke(); }
    if (this.pulse) this.glow();
    for (const l of this.labels) this.label(l);
  }

  /** A breathing outline around the right place after a miss. */
  glow() {
    const { g, colors: c, dpr, cam } = this, still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const t = still ? 1 : 0.5 + 0.5 * Math.sin(performance.now() / 260), s = this.shapes.filter((q) => q.id === this.pulse || q.part === this.pulse), a = this.anchor(this.pulse);
    g.strokeStyle = c.right; g.globalAlpha = 0.25 + 0.5 * t;
    if (s.length && !this.isTiny(s[0])) {
      const f = this.free();
      g.setTransform(dpr * cam.k, 0, 0, dpr * cam.k, dpr * (f.x + f.w / 2 - cam.x * cam.k), dpr * (f.y + f.h / 2 - cam.y * cam.k));
      g.lineWidth = (4 + 5 * t) / cam.k; for (const q of s) g.stroke(q.path);
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
    } else if (a) { const [x, y] = this.toScreen(...a); g.lineWidth = 3; g.beginPath(); g.arc(x, y, 13 + 6 * t, 0, 7); g.stroke(); }
    g.globalAlpha = 1;
    if (!still) this.draw();
  }

  renderLayer(L, visible, px) {
    const { g, colors: c } = this;
    if (L.type === 'dots') return;
    for (const s of L.shapes) {
      if (!visible(s)) continue;
      const p = this.paint.get(s.id);
      if (L.type === 'line') { g.strokeStyle = p?.fill ?? c.river; g.lineWidth = (p ? 4 : 1.7) * px; g.lineCap = 'round'; g.stroke(s.path); continue; }
      if (!p) continue;
      g.globalAlpha = L.under ? 0.85 : 0.6; g.fillStyle = p.fill; g.fill(s.path, 'evenodd'); g.globalAlpha = 1;
      if (Math.sqrt(s.area) < 16 * px) { g.strokeStyle = p.fill; g.lineWidth = 9 * px; g.stroke(s.path); }
    }
  }

  label({ x, y, text, color, big }) {
    const { g, colors: c } = this, [sx, sy] = this.toScreen(x, y), f = this.free();
    g.font = `600 ${big ? 16 : 14}px Geist, system-ui, sans-serif`;
    const w = g.measureText(text).width + 18, h = big ? 30 : 26;
    const lx = Math.max(f.x + 6, Math.min(f.x + f.w - w - 6, sx - w / 2));
    let ly = sy - h - 13; if (ly < f.y + 4) ly = sy + 13;
    g.beginPath(); g.roundRect(lx, ly, w, h, 8); g.fillStyle = c.tag; g.fill(); g.strokeStyle = color; g.lineWidth = 1.5; g.stroke();
    g.fillStyle = color; g.textBaseline = 'middle'; g.textAlign = 'left'; g.fillText(text, lx + 9, ly + h / 2 + 0.5);
  }
}

const outline = (rings) => { const [a, b] = rings.map(decode); let d = `M${a[0]} ${a[1]}`; for (let i = 2; i < a.length; i += 2) d += `L${a[i]} ${a[i + 1]}`; for (let i = b.length - 2; i >= 0; i -= 2) d += `L${b[i]} ${b[i + 1]}`; return d + 'Z'; };
const contains = (s, x, y) => { if (!s.closed || x < s.box[0] || x > s.box[2] || y < s.box[1] || y > s.box[3]) return false; let n = 0; for (const r of s.rings) if (inRing(r, x, y)) n++; return n % 2 === 1; };
const nearest = (s, x, y, max) => {
  if (x < s.box[0] - max || x > s.box[2] + max || y < s.box[1] - max || y > s.box[3] + max) return Infinity;
  if (contains(s, x, y)) return 0;
  let d = Infinity;
  for (const r of s.rings) for (let i = 2; i < r.length; i += 2) { const q = segDist(x, y, r[i - 2], r[i - 1], r[i], r[i + 1]); if (q < d) d = q; }
  return d;
};

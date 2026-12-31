// The question screen: Learn, free practice and the final test all run through it.
import { ui, tr, name, loadView, loadLayer, loadFlags, places, answerOf, pairText, thing, tappedName, flag, match, hookOf } from './data.js';
import { difference, known } from './hints.js';
import { store, save } from './store.js';
import { level } from './learn.js';
import { total, bar, countTime, countAnswer, uncount } from './count.js';
import { prepare, middle } from './map.js';
import { WHOLE, around, centre, outlineOf, wrap, mix, prepareLayer } from './globe.js';
import { speak, hush, canSpeak } from './voice.js';

const DIRECT = 650; // ms until the next question follows a right answer
export const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const touch = () => matchMedia('(pointer: coarse)').matches;
export const typing = () => (store.naming === 'auto' ? !touch() : store.naming === 'type');
const ICON = {
  x: '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>', ok: '<svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
  plus: '<svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>', minus: '<svg viewBox="0 0 24 24"><path d="M5 12h14"/></svg>', frame: '<svg viewBox="0 0 24 24"><path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5"/></svg>',
  back: '<svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg>', globe: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c-5 5-5 12 0 17M12 3.5c5 5 5 12 0 17"/></svg>', flat: '<svg viewBox="0 0 24 24"><path d="M3.5 6.5l5.7-2 5.6 2 5.7-2v13l-5.7 2-5.6-2-5.7 2zM9.2 4.5v13M14.8 6.5v13"/></svg>',
  grip: '<svg viewBox="0 0 24 24"><path d="M5 9h14M5 15h14"/></svg>', up: '<svg viewBox="0 0 24 24"><path d="M6 15l6-6 6 6"/></svg>', down: '<svg viewBox="0 0 24 24"><path d="M6 9l6 6 6-6"/></svg>',
  pause: '<svg viewBox="0 0 24 24"><path d="M9 6v12M15 6v12"/></svg>',
  find: '<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/></svg>',
  say: '<svg viewBox="0 0 24 24"><path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5zM15.5 9.2a4 4 0 0 1 0 5.6M18 6.5a8 8 0 0 1 0 11"/></svg>',
};
export const icon = (n) => ICON[n].replace('<svg', '<svg class="ico" aria-hidden="true"');

export const sayButton = (text) => (canSpeak() ? `<button class="round say" data-do="say" data-v="${esc(text)}" aria-label="${tr('Read aloud', 'Vorlesen')}">${icon('say')}</button>` : '');
export const zoomButtons = () => `<div class="zoom"><button data-do="zoom" data-v="in" aria-label="${tr('Zoom in', 'Vergrößern')}">${icon('plus')}</button><button data-do="zoom" data-v="out" aria-label="${tr('Zoom out', 'Verkleinern')}">${icon('minus')}</button><button data-do="zoom" data-v="fit" aria-label="${tr('Back to the whole section', 'Zurück zum Ausschnitt')}">${icon('frame')}</button></div>`;

export const pauseButton = () => `<button class="round" data-do="pause" aria-label="${tr('Pause', 'Pause')}" title="${tr('Pause', 'Pause')}">${icon('pause')}</button>`;
/** Covers the question and the map while the clock stands still. */
export const pauseScreen = () => `<div class="pause"><p class="next">${tr('Paused', 'Pause')}</p><p class="dim">${tr('The clock has stopped.', 'Die Uhr steht.')}</p><button class="main start" data-do="pause">${tr('Go on', 'Weiter')}</button></div>`;

/** A phone held sideways: question and panel stand in a column beside the map (same condition as in app.css). */
export const beside = () => matchMedia('(max-height: 520px) and (min-width: 600px)').matches;

/** What the question and the panel cover of the map. */
export function covered(root, map, bottom) {
  const at = (s) => root.querySelector(s)?.getBoundingClientRect();
  if (beside()) return { top: 0, bottom: 0, left: at('.quiz').right, right: 0 };
  return { top: (at('.ask') ?? at('.bar')).bottom + 4, bottom: bottom ?? map.h - at('.foot').top + 8, left: 0, right: 0 };
}

/** What can be asked on the globe as well: continents, oceans and seas, what lies on the land (rivers, cities, ...), and everything about countries.
    Each of the four remembers its own choice. */
export const globeKey = (t) => (t.kind === 'cont' ? 'cont' : t.under ? 'sea' : t.layer ? 'land' : ['country', 'set', 'terr'].includes(t.kind) ? 'other' : null);
export const onGlobe = (t) => !!store.globe[globeKey(t)];
export const viewButton = (t) => { const key = globeKey(t), now = onGlobe(t), text = now ? tr('Flat map', 'Flache Karte') : tr('Globe', 'Globus'); return key ? `<button class="round view" data-do="globe" data-v="${key}" aria-label="${text}" title="${text}">${icon(now ? 'flat' : 'globe')}</button>` : ''; };

/** Puts the map of a topic's group on the screen. The view "globe" has everything on it. */
export async function showMap(map, topic, group) {
  const v = await loadView(group.view);
  map.setView(v);
  map.byPart = topic.kind === 'cont';
  map.quiet = !['country', 'state', 'terr'].includes(topic.kind);
  map.asked = new Set(topic.items);
  map.sets = null; map.layer = null; map.zones = null;
  if (topic.kind === 'set') map.sets = topic.things;
  if (topic.layer) {
    const file = await loadLayer(topic.layer);
    const data = file[group.view];
    if (topic.layer === 'city') map.layer = { type: 'dots', items: data };
    else if (v.globe) { const all = (data.ready ??= prepareLayer(data, !topic.lines)); map.layer = { type: topic.lines ? 'line' : 'area', under: topic.under, tone: topic.tone, globe: all, shapes: all.shapes.filter((s) => !s.also) }; }
    else {
      const all = (data.ready ??= prepare(data, !topic.lines).sort((a, b) => b.area - a.area)), lines = file.open?.[group.view]; // the small ones on top
      map.layer = { type: topic.lines ? 'line' : 'area', under: topic.under, tone: topic.tone, shapes: all.filter((s) => !s.also), extra: all.filter((s) => s.also), open: lines && (lines.path ??= prepare([{ id: 'open', r: lines }], false)[0].path) };
    }
  }
  return v;
}

/** Where something has to be looked for on the whole globe: it doesn't turn by itself then, that would give the answer away. */
export const anywhere = (t, item) => t.kind === 'cont' || (!!t.layer && t.group.get(item).view === 'world');

/** Everything on the map that belongs to an item. */
export function partsOf(map, topic, item) {
  if (topic.kind === 'cont') return map.shapes.filter((s) => (s.part === 'RU~AS' ? 'AS' : map.view.continents[s.id]) === item).map((s) => s.part);
  if (topic.kind === 'set') return topic.things[item]?.set ?? [item]; // a country that is in none of the regions
  return [item];
}

export function anchorOf(map, topic, item) {
  if (topic.kind === 'cont') return map.view.labels[`c:${item}`];
  if (topic.kind === 'set') { const l = partsOf(map, topic, item).map((i) => map.anchor(i)).filter(Boolean); return l.length ? map.view.globe ? centre(l) : [l.reduce((a, p) => a + p[0], 0) / l.length, l.reduce((a, p) => a + p[1], 0) / l.length] : null; }
  if (map.layer?.type === 'dots') { const d = map.layer.items.find((i) => i.id === item); return d && [d.x, d.y]; }
  if (map.layer) { const s = map.layer.shapes.find((i) => i.id === item); return s && middle(s); }
  return map.anchor(item);
}

export class Quiz {
  constructor({ root, map, engine, mode, minutes, onEnd }) {
    Object.assign(this, { root, map, engine, mode, minutes, onEnd, phase: 'load', away: 0 });
    this.key = (e) => this.onKey(e);
    this.hide = () => this.clock();
    this.begin = () => { if (this.phase === 'ask') this.thought ??= this.thinking(); }; // thinking ends with the first letter; phones don't send usable key events while typing
    document.addEventListener('keydown', this.key);
    document.addEventListener('visibilitychange', this.hide);
    root.addEventListener('input', this.begin);
    map.onTap = (x, y) => this.tapped(x, y);
    this.last = performance.now();
  }

  close() {
    clearTimeout(this.timer); this.closed = true; hush();
    document.removeEventListener('keydown', this.key); document.removeEventListener('visibilitychange', this.hide); this.root.removeEventListener('input', this.begin);
    this.map.onTap = () => {}; this.map.pulse = null; this.map.clearMarks();
  }

  async next() {
    clearTimeout(this.timer); hush();
    const now = performance.now();
    if (this.q) this.spend(now);
    this.last = now;
    const q = this.engine.next();
    if (!q) return this.finish();
    const { map } = this;
    q.solid = level(store.facts[q.key]) === 'solid';
    Object.assign(this, { q, phase: 'load', given: null, result: null, said: null, options: null, on: null, typo: false, country: null, heard: false, thought: null, draft: null });
    if (q.topic.flag) await loadFlags(q.topic.flag);
    if (!(await this.prepare())) return;
    if (q.form === 'pick' || q.form === 'choose') this.options = this.choices(q);
    if (q.form === 'multi') { this.options = q.topic.choices(q.item); this.on = new Set(); }
    this.phase = 'ask';
    this.render();
    this.show();
    this.root.querySelector('input')?.focus({ preventScroll: true });
    this.t0 = performance.now() + (map.flight ?? 0); this.away = 0; map.moved = 0;
    if (this.stopped) this.stopped = performance.now();
  }

  /** The clock stands still while the page is hidden and during a pause. */
  clock() { const now = performance.now(); if (document.hidden || this.paused) this.stopped ||= now; else if (this.stopped) { this.away += now - this.stopped; this.stopped = 0; } }

  /** How long the question has been thought about, in ms: without breaks, and without the time in which the map was moved. */
  thinking() { return Math.max(1, performance.now() - this.t0 - this.map.moved - this.away - (this.stopped ? performance.now() - this.stopped : 0)); }

  /** Covers everything, or goes on where it was. */
  pause() {
    if (this.closed || this.phase === 'load') return;
    this.paused = !this.paused; this.clock(); this.back = performance.now();
    if (this.paused) { this.draft = this.root.querySelector('.answer input')?.value; clearTimeout(this.timer); hush(); this.map.pulse = null; this.render(); return this.root.querySelector('.pause button').focus({ preventScroll: true }); }
    if (this.phase === 'right') return this.next();
    if (this.phase === 'mixup') this.contrast(); else this.render();
    if (this.turned) { this.turned = false; this.map.settle(); } // the phone was turned during the pause
    (this.root.querySelector('.answer input') ?? this.root.querySelector('[data-do=pause]')).focus({ preventScroll: true });
  }

  /** Loads the map or the globe for the question and marks what is asked. */
  async prepare() {
    const { q, map } = this, v = await showMap(map, q.topic, onGlobe(q.topic) ? { view: 'globe' } : q.topic.group.get(q.item));
    if (this.closed || this.q !== q) return false;
    this.view = v;
    map.pulse = null; map.clearMarks();
    if (q.topic.only && q.topic.id !== 'nb') map.asked = new Set([q.item]); // the other tiny countries need no ring then
    if (q.form !== 'tap' && !q.topic.flag) this.colour(q.item, map.colors.accent, true);
    return true;
  }

  /** Moves the part of the map that belongs to the question into the space that is free. */
  show() {
    const { q, map } = this;
    map.measure = () => { if (this.paused || this.closed) { this.turned = true; return null; } map.setInset(covered(this.root, map)); return this.phase === 'ask' ? null : anchorOf(map, q.topic, q.item); };
    map.setInset(covered(this.root, map, q.form === 'multi' || q.form === 'strip' ? undefined : q.form === 'tap' ? 70 : 132));
    map.fit(this.frame(this.view, q.topic.group.get(q.item), q));
  }

  /** Changes between the flat map and the globe, in the middle of a question if need be. */
  async change() {
    const { map, phase, q } = this, key = globeKey(q.topic);
    if (this.changing || phase === 'load' || !key) return;
    this.changing = true; const from = performance.now();
    store.globe[key] = !store.globe[key]; save();
    const ready = await this.prepare().finally(() => { this.changing = false; });
    if (!ready || this.phase !== phase) return;
    if (phase === 'mixup') return this.contrast();
    this.render(); this.show();
    this.away += performance.now() - from; // no thinking time
    if (phase === 'wrong') { map.setInset(covered(this.root, map)); const a = anchorOf(map, q.topic, q.item); if (a) map.bring(a, 0); }
    this.root.querySelector('[data-do=globe]')?.focus({ preventScroll: true });
  }

  /** The group's part of the map; for later questions wider, as long as the places stay large enough and far enough apart. */
  frame(v, group, q) {
    const { map } = this, t = q.topic, test = q.phase === 'test';
    if (v.globe && anywhere(t, q.item)) return q.form === 'tap' ? WHOLE : [...anchorOf(map, t, q.item), 1, 1];
    if (t.id === 'nb') return this.around(q.item, t.set(q.item));
    const all = v.globe ? v.frames[group.view] : v.frames.all, tight = v.globe ? (v.frames[t.kind === 'country' ? group.id : `${t.id}/${group.id}`] ??= around(this.outline(group.items))) : group.frame ?? v.frames[group.id] ?? all;
    if (group.frame && !test) return tight;
    const middle = (i) => anchorOf(map, t, i), at = middle(q.item);
    const gap = at ? Math.min(...t.items.filter((i) => i !== q.item).map(middle).filter(Boolean).map((p) => map.apart(p, at))) : 1e9;
    const sizes = group.items.map((i) => Math.sqrt(map.shapes.find((s) => s.id === i)?.area ?? 1e9)).sort((x, y) => x - y), size = sizes[sizes.length >> 1];
    for (let w = test || q.phase === 'recheck' ? 1 : q.phase === 'open' && q.right ? 0.4 : 0; w > 0; w -= 0.15) {
      const f = v.globe ? mix(tight, all, w) : tight.map((x, i) => x + (all[i] - x) * w), { k } = map.target(f);
      if (k * size >= 17 && k * gap >= 17 && (!at || map.holds(f, at))) return f;
    }
    return tight;
  }

  /** The outlines and the middles of some places on the globe. */
  outline(items) { const { map, q: { topic: t } } = this; return items.flatMap((i) => [anchorOf(map, t, i), ...outlineOf(map, partsOf(map, t, i))]).filter(Boolean); }

  /** A country and the middles of its neighbours. */
  around(item, others) {
    const { map } = this;
    if (map.view.globe) return around([...this.outline([item]), ...others.map((i) => map.anchor(i)).filter(Boolean)], 0.09);
    const b = map.shapes.filter((s) => s.id === item).reduce((a, s) => [Math.min(a[0], s.box[0]), Math.min(a[1], s.box[1]), Math.max(a[2], s.box[2]), Math.max(a[3], s.box[3])], [1e9, 1e9, -1e9, -1e9]);
    for (const [x, y] of others.map((i) => map.anchor(i)).filter(Boolean)) { b[0] = Math.min(b[0], x); b[1] = Math.min(b[1], y); b[2] = Math.max(b[2], x); b[3] = Math.max(b[3], y); }
    const x = (b[0] + b[2]) / 2, y = (b[1] + b[3]) / 2, w = Math.max(b[2] - b[0], 1300) * 0.56, h = Math.max(b[3] - b[1], 1000) * 0.56;
    return [x - w, y - h, x + w, y + h];
  }

  /** The right answer, up to two flags that look like it, and others from the same part of the world. */
  choices(q) {
    if (q.other) return shuffle([q.item, q.other]);
    const near = q.topic.group.get(q.item).items, others = shuffle(q.topic.items.filter((i) => i !== q.item));
    const alike = q.form === 'pick' ? others.filter((i) => known(q.topic, q.item, i)).slice(0, 2) : [];
    return shuffle([...new Set([q.item, ...alike, ...others.filter((i) => near.includes(i)), ...others])].slice(0, 4));
  }

  /** Where something lies, for lines like "X lies north of Y": to the right and downwards from the wanted place. On the globe
      nothing is said about places that are almost half a turn apart, both directions would be true. */
  spot(item) {
    const { map, q } = this, p = anchorOf(map, q.topic, item);
    if (!p || !map.view.globe) return p;
    const o = anchorOf(map, q.topic, q.item), turn = wrap(p[0] - o[0]);
    return Math.abs(turn) > 130 ? null : [turn * Math.cos(((p[1] + o[1]) * Math.PI) / 360), -p[1]];
  }

  colour(item, color, line) { for (const id of partsOf(this.map, this.q.topic, item)) this.map.paint.set(id, { fill: color, line: line ? color : null }); this.map.draw(); }

  hit(x, y) {
    const { map, q } = this, t = q.topic;
    if (t.kind === 'cont') { const id = map.hit(x, y); return id === 'RU~AS' ? 'AS' : id === 'RU~EU' ? 'EU' : map.view.continents[id] ?? null; }
    const id = map.hit(x, y, t.kind === 'set' ? undefined : q.item);
    if (t.kind !== 'set' || !id) return id;
    if (t.things[q.item].set.includes(id) || t.things[q.item].also?.includes(id)) return q.item;
    this.country = id;
    return t.items.filter((i) => t.things[i].set.includes(id)).sort((a, b) => t.things[a].set.length - t.things[b].set.length)[0] ?? id;
  }

  tapped(x, y) {
    const { q, phase } = this;
    if (performance.now() - this.back < 400) return; // the second half of a double click on "Go on"
    if (phase === 'right') return this.next();
    if (phase === 'wrong' && this.hit(x, y) === q.item) return this.go();
    if (phase !== 'ask' || q.form !== 'tap') return;
    const id = this.hit(x, y);
    if (!id) return this.tell(tr('Nothing there. Try again.', 'Da ist nichts. Noch mal.'));
    if (places.territories[id]?.of === q.item) return this.tell(tr(`That is ${tappedName(id)}. Tap the country itself.`, `Das ist ${tappedName(id)}. Tippe das Land selbst an.`));
    this.answer(id === q.item, id);
  }

  /** The time since the last question began; a long break counts as a minute. */
  spend(now) { const ms = Math.max(0, Math.min((this.stopped || now) - this.last - this.away, 60000)); this.engine.addTime(ms); countTime(ms, this.mode, this.q.topic.id); }

  tell(text) { const e = this.root.querySelector('.tell'); if (e) { e.textContent = text; e.hidden = false; } }

  answer(right, given = null) {
    const { q, map } = this;
    this.given = given;
    this.result = this.engine.answer({ right, ms: this.thought ?? this.thinking(), given });
    countAnswer(this.result, this.mode, q.topic.id); save();
    if (this.mode === 'test') return this.next();
    this.phase = right ? 'right' : 'wrong';
    this.reveal();
    this.render();
    const talk = this.readOut();
    if (right) {
      if (navigator.vibrate && touch()) navigator.vibrate(12);
      const note = this.result.known && q.topic.id === 'cap' && thing(q.topic, q.item).note;
      this.timer = setTimeout(async () => { await talk; if (this.q === q && this.phase === 'right' && !this.closed && !this.paused) this.next(); }, note ? 3200 : this.typo ? 2200 : q.form === 'strip' ? 1700 : q.topic.only === 'name' && typing() ? 1800 : q.form !== 'tap' ? DIRECT + 350 : DIRECT);
    } else if (q.form !== 'pick' || map.view) {
      // make sure that the right place is in sight and not behind the panel
      const a = anchorOf(map, q.topic, q.item);
      map.setInset(covered(this.root, map));
      if (a) map.bring(a);
      if (q.topic.id === 'nb') map.fit(map.lastFrame, 300);
    }
  }

  spoken() { const { topic: t, item } = this.q; return t.only === 'multi' ? name(thing(t, item)) : pairText(t, item).replace(': ', ', '); }

  /** Reads the answer aloud, once, if that is switched on. */
  readOut() { if (!store.voice || this.heard) return null; this.heard = true; return speak(this.spoken()); }

  /** Shows the right place, and what was tapped or named instead. */
  reveal() {
    const { q, map, given } = this, c = map.colors, right = this.phase === 'right';
    map.clearMarks();
    if (!right && given) {
      this.colour(given, c.wrong);
      const p = anchorOf(map, q.topic, given) ?? map.anchor(this.country ?? given), o = q.topic.things[given];
      const text = o ? name(answerOf(q.topic, given)) + (q.topic.capital ? ` · ${name(o)}` : '') : tappedName(given);
      if (p && text) map.labels.push({ x: p[0], y: p[1], text, color: c.wrong });
    }
    const more = q.topic.only; // something about the place was asked, the place itself was marked all along
    if (q.topic.same) { for (const i of q.topic.same(q.item)) map.paint.set(i, { fill: q.topic.tint(q.item) }); this.colour(q.item, q.topic.tint(q.item)); map.paint.set(q.item, { fill: q.topic.tint(q.item), line: c.accent }); } // everywhere it is just as late
    else this.colour(q.item, more ? c.accent : c.right, true);
    const a = anchorOf(map, q.topic, q.item);
    if (a) {
      const dot = q.topic.capital && map.view.dots?.[q.item], o = thing(q.topic, q.item);
      const p = dot || a;
      if (dot) map.marks.push({ x: dot[0], y: dot[1], color: c.text });
      map.labels.push({ x: p[0], y: p[1], text: q.topic.capital ? `${name(answerOf(q.topic, q.item))} · ${name(o)}` : name(o), color: more ? c.accent : c.right, big: true });
    }
    if (q.topic.id === 'nb') this.borders();
    map.pulse = right || more ? null : partsOf(map, q.topic, q.item);
    map.draw();
  }

  /** The neighbours in the colour of the answer, with their names as far as there is room. */
  borders() {
    const { q, map, on } = this, c = map.colors, set = q.topic.set(q.item);
    const all = [...set.filter((i) => !on.has(i)).map((i) => [i, c.warn]), ...[...on].filter((i) => !set.includes(i)).map((i) => [i, c.wrong]), ...set.filter((i) => on.has(i)).map((i) => [i, c.right])];
    for (const [i, color] of all) {
      map.paint.set(i, { fill: color });
      const p = map.anchor(i);
      if (p && this.phase !== 'right') map.labels.push({ x: p[0], y: p[1], text: name(q.topic.option(i)), color, soft: true });
    }
  }

  /** After a miss: on to the next question, or first to the mix-up training. */
  go() {
    if (this.phase === 'wrong' && this.result?.mixup) { this.phase = 'mixup'; return this.contrast(); }
    this.next();
  }

  contrast() {
    const { map, q, result: { mixup: m } } = this, c = map.colors;
    map.pulse = null; map.clearMarks();
    const both = [[m.a, c.accent], [m.b, c.warn]], pts = [];
    for (const [i, color] of both) {
      this.colour(i, color, true);
      const p = anchorOf(map, q.topic, i);
      if (p) { pts.push(p); map.labels.push({ x: p[0], y: p[1], text: name(q.topic.capital ? answerOf(q.topic, i) : thing(q.topic, i)), color, big: true }); }
    }
    this.render();
    map.setInset(covered(this.root, map));
    if (pts.length === 2 && map.view.globe) {
      const [[ax, ay], [bx, by]] = pts, far = map.apart(...pts);
      map.fly(map.target(q.topic.kind === 'cont' || q.topic.id === 'ocean' ? [wrap(ax + wrap(bx - ax) / 2), (ay + by) / 2, 1, 1] : around([...pts, ...both.flatMap(([i], n) => outlineOf(map, partsOf(map, q.topic, i), pts[n], Math.max(far, 0.04)))])), 380);
    } else if (pts.length === 2) {
      // both in full, but around each middle only as far as they are apart (Russia would need the whole map)
      const reach = Math.max(Math.hypot(pts[0][0] - pts[1][0], pts[0][1] - pts[1][1]), 400), f = [1e9, 1e9, -1e9, -1e9], shapes = map.layer ? map.layer.shapes ?? [] : map.shapes;
      both.forEach(([i], n) => {
        const ids = partsOf(map, q.topic, i), [px, py] = pts[n];
        for (const b of [[px, py, px, py], ...shapes.filter((s) => ids.includes(s.id) || ids.includes(s.part)).map((s) => s.box)]) {
          f[0] = Math.min(f[0], Math.max(b[0], px - reach)); f[1] = Math.min(f[1], Math.max(b[1], py - reach));
          f[2] = Math.max(f[2], Math.min(b[2], px + reach)); f[3] = Math.max(f[3], Math.min(b[3], py + reach));
        }
      });
      if (f[2] - f[0] > map.view.w * 0.6) f.splice(0, 4, 0, 0, map.view.w, map.view.h); // the Pacific: both edges of the map
      const x = (f[0] + f[2]) / 2, y = (f[1] + f[3]) / 2, w = Math.max((f[2] - f[0]) * 0.56, 450), h = Math.max((f[3] - f[1]) * 0.6, 360);
      map.fly(map.target([x - w, y - h, x + w, y + h]), 380);
    }
  }

  submit() {
    if (this.q.form === 'multi') { const set = this.q.topic.set(this.q.item); return this.answer(set.length === this.on.size && set.every((i) => this.on.has(i))); }
    const value = this.root.querySelector('input')?.value ?? '';
    const r = match(value, this.q.topic, this.q.item);
    this.said = r.empty || r.right || r.given ? null : value.trim();
    this.typo = !!r.typo;
    this.answer(r.right, r.given);
  }

  act(what, value) {
    if (what === 'quit') return this.finish(true);
    if (what === 'pause') return this.pause();
    if (what === 'zoom') return this.map.step(value);
    if (what === 'globe') return this.change();
    if (what === 'show') return this.phase === 'ask' && this.answer(false);
    if (what === 'check') return this.phase === 'ask' && this.submit();
    if (what === 'flip') { // no complete redraw, so that the button keeps the focus
      if (this.phase !== 'ask') return;
      if (!this.on.delete(value)) this.on.add(value);
      this.root.querySelector(`[data-do=flip][data-v="${value}"]`)?.setAttribute('aria-pressed', this.on.has(value));
      const b = this.root.querySelector('[data-do=check]'); b.textContent = this.checkText(); b.disabled = !this.on.size && !this.q.topic.none;
      return;
    }
    if (what === 'cell') { if (this.phase !== 'ask') return; const t = this.q.topic, right = +value === t.diff(this.q.item); this.said = right ? null : t.cells().find((c) => c.d === +value).text; return this.answer(right); }
    if (what === 'reveal') { if (this.phase === 'ask') { this.thought = this.thinking(); this.phase = 'revealed'; this.render(); this.readOut(); } return; }
    if (what === 'say') return speak(value);
    if (what === 'knew') return this.phase === 'revealed' && this.answer(value === '1');
    if (what === 'pick') return this.phase === 'ask' && this.answer(value === this.q.item, value === this.q.item ? null : value);
    if (what === 'go') return this.go();
    if (what === 'slip' && this.phase === 'wrong') { uncount(); this.result = this.engine.slip(); countAnswer(this.result, this.mode, this.q.topic.id); save(); this.given = null; this.phase = 'right'; this.reveal(); this.render(); this.timer = setTimeout(() => this.next(), DIRECT); }
  }

  onKey(e) {
    const field = e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA', enter = e.key === 'Enter', space = e.key === ' ';
    if (e.repeat && (/^(Enter|Escape|Pause)$/.test(e.key) || (!field && /^[ 1-4]$/.test(e.key)))) return e.preventDefault(); // a key held down too long must not answer the next question as well
    if (e.key === 'Pause' || (this.paused && (e.key === 'Escape' || ((enter || space) && !e.target.closest?.('.bar button'))))) { e.preventDefault(); return this.pause(); }
    if (this.paused) return;
    if (e.key === 'Escape') return this.finish(true);
    if (field && e.target.classList.contains('hook')) return;
    if (field && this.phase === 'ask') { if (enter) { e.preventDefault(); this.submit(); } return; }
    if (!enter && !space && !/^[1-4]$/.test(e.key)) return;
    if (this.phase === 'ask' && this.q.form === 'multi') { // space switches the marked name, Enter checks
      if (space) return;
      e.preventDefault();
      const b = this.root.querySelectorAll('.chips button')[e.key - 1];
      return enter ? (this.on.size || this.q.topic.none) && this.submit() : b && this.act('flip', b.dataset.v);
    }
    if (e.target.tagName === 'BUTTON' && (enter || space) && !e.target.closest('.foot')) return;
    e.preventDefault();
    if (/^[1-4]$/.test(e.key)) { if (this.options && this.phase === 'ask' && this.options[e.key - 1]) this.act('pick', this.options[e.key - 1]); else if (this.phase === 'revealed' && e.key < 3) this.act('knew', e.key === '1' ? '0' : '1'); return; }
    if (this.phase === 'ask' && this.q.form === 'name') return this.act('reveal');
    if (this.phase === 'revealed') return this.act('knew', '1');
    if (this.phase === 'wrong' || this.phase === 'mixup') return this.go();
    if (this.phase === 'right') return this.next();
  }

  finish(early = false) { if (this.closed) return; if (this.q) this.spend(performance.now()); this.close(); save(); this.onEnd({ early }); }

  // ---- what stands on the screen; can be drawn again at any time, for example after switching the language

  render() {
    if (this.closed) return;
    const { q } = this, t = q.topic, kept = this.root.querySelector('.answer input')?.value ?? this.draft ?? '';
    if (this.paused) { this.root.innerHTML = `<div class="quiz is-paused"><div class="top">${this.bar()}</div>${pauseScreen()}</div>`; return; }
    this.draft = null;
    this.root.innerHTML = `<div class="quiz is-${this.phase}">
      <div class="top">${this.bar()}
      ${this.phase === 'mixup' ? '' : `<div class="ask ${t.flag && q.form !== 'pick' ? 'withflag' : ''} ${globeKey(t) ? 'views' : ''}">${this.question()}${viewButton(t)}</div>`}</div>
      ${zoomButtons()}
      <div class="foot" aria-live="polite">${this.foot()}</div></div>`;
    const input = this.root.querySelector('.answer input');
    if (input && kept) { input.value = kept; input.focus({ preventScroll: true }); }
    if (this.phase === 'right' || this.phase === 'wrong') this.reveal();
  }

  bar() {
    const e = this.engine;
    let part = 0, text = '';
    if (this.mode === 'learn') {
      part = Math.min(1, e.s.spent / e.budget);
      const left = Math.ceil(e.timeLeft() / 60000);
      text = left > 0 ? tr(`${left} min left`, `noch ${left} min`) : tr(`Finishing ${e.unfinished()}`, `Noch ${e.unfinished()} fertig machen`);
    } else if (this.mode === 'test') { part = e.i / e.list.length; text = `${Math.min(e.i + 1, e.list.length)} / ${e.list.length}`; } else text = tr(`${e.right} right, ${e.wrong} wrong`, `${e.right} richtig, ${e.wrong} falsch`);
    return `<div class="bar"><button class="round" data-do="quit" aria-label="${tr('End', 'Beenden')}">${icon('x')}</button><div class="track"><i style="width:${(part * 100).toFixed(1)}%"></i></div><span class="left">${text}</span>${this.paused ? '' : pauseButton()}${langSwitch()}</div>${this.mode === 'learn' ? this.sum() : ''}`;
  }

  /** The second bar: how much of everything that is being learned is known by now. */
  sum() {
    const { topics } = this.engine, c = total(topics);
    return `<div class="sum">${bar(c)}<span>${topics.length > 1 ? tr('In total', 'Insgesamt') : name(topics[0])}: ${tr(`${c.can} of ${c.all}`, `${c.can} von ${c.all}`)}</span></div>`;
  }

  question() {
    const { q, phase } = this, t = q.topic, o = thing(t, q.item), done = phase === 'right';
    const tag = q.phase === 'drill' ? `<b class="tag warn">${tr('Mix-up training', 'Verwechslung')}</b>` : q.phase === 'new' ? `<b class="tag">${tr('new', 'neu')}</b>` : q.phase === 'recheck' ? `<b class="tag">${q.solid ? tr('refresh', 'Auffrischen') : tr('re-check', 'Kontrolle')}</b>` : '';
    const head = `<div class="kind">${tr(...t.one)}${tag}</div>`;
    const tick = done ? `<span class="tick">${icon('ok')}</span>` : '';
    const line = (s) => (s ? `<div class="how">${s}</div>` : '');
    if (t.flag) {
      if (q.form === 'pick') return `${head}<div class="big">${esc(name(o))}${tick}</div>${line(tr('Which flag is it?', 'Welche Flagge gehört dazu?'))}`;
      const text = phase === 'ask' ? (q.form === 'tap' ? (t.kind === 'country' ? tr('Tap the country.', 'Tippe das Land an.') : tr('Tap the state.', `Tippe ${t.location === 'st-DE' ? 'das Bundesland' : 'den Bundesstaat'} an.`)) : tr('Whose flag is this?', 'Wessen Flagge ist das?')) : '';
      return `<div class="flagrow">${flag(q.item, 'large')}<div>${head}${text ? line(text) : `<div class="big">${esc(name(o))}${tick}</div>`}</div></div>`;
    }
    if (t.capital) {
      if (q.form === 'tap') return `${head}<div class="big">${esc(name(answerOf(t, q.item)))}${tick}</div>${line(phase === 'ask' ? (t.kind === 'country' ? tr('Tap its country.', 'Tippe das Land dazu an.') : tr('Tap its state.', `Tippe ${t.location === 'st-DE' ? 'das Bundesland' : 'den Bundesstaat'} dazu an.`)) : esc(name(o)))}`;
      return `${head}<div class="big">${esc(name(o))}${tick}</div>${line(phase === 'ask' ? tr('What is its capital?', 'Wie heißt die Hauptstadt?') : esc(name(answerOf(t, q.item))))}`;
    }
    if (t.only) return `${head}<div class="big">${esc(name(o))}${tick}</div>${line(phase === 'ask' ? tr(...(t.asks?.(q.item) ?? t.ask)) : phase === 'right' ? esc(name(answerOf(t, q.item))) : '')}`;
    if (q.form === 'tap' || phase !== 'ask') return `${head}<div class="big">${esc(name(o))}${tick}</div>${line(phase === 'ask' ? (!onGlobe(t) ? tr('Tap it on the map.', 'Tippe auf die Stelle in der Karte.') : anywhere(t, q.item) ? tr('Turn the globe and tap it.', 'Dreh den Globus und tippe darauf.') : tr('Tap it on the globe.', 'Tippe auf die Stelle auf dem Globus.')) : owner(t, q.item))}`;
    return `${head}<div class="big">${tr('What is this called?', 'Wie heißt das?')}</div>`;
  }

  checkText() { const { none } = this.q.topic; return !this.on?.size && none ? tr(...none) : tr('Check', 'Prüfen'); }

  foot() {
    const { q, phase, result, given } = this, t = q.topic, o = thing(t, q.item);
    const pair = pairText(t, q.item);
    if (phase === 'ask') {
      if (q.form === 'tap') return `<p class="tell" hidden></p>${this.mode === 'test' ? `<button class="ghost" data-do="show">${tr("Don't know", 'Weiß ich nicht')}</button>` : `<button class="ghost" data-do="show">${tr('Show me', 'Zeig es mir')}</button>`}`;
      if (q.form === 'multi') {
        const list = t.sorted ? [...this.options].sort((a, b) => name(t.option(a)).localeCompare(name(t.option(b)), ui.lang)) : this.options;
        return `<div class="panel"><div class="chips">${list.map((i) => `<button data-do="flip" data-v="${i}" aria-pressed="${this.on.has(i)}">${esc(name(t.option(i)))}</button>`).join('')}</div><div class="two"><button data-do="show">${tr("Don't know", 'Weiß ich nicht')}</button><button class="main" data-do="check" ${this.on.size || t.none ? '' : 'disabled'}>${this.checkText()}</button></div></div>`;
      }
      if (q.form === 'strip') return `<div class="panel"><div class="strip">${t.cells().map((c) => `<button data-do="cell" data-v="${c.d}" style="background:${c.color}" ${c.light ? 'class="light"' : ''}>${c.text}</button>`).join('')}</div><button data-do="show">${tr("Don't know", 'Weiß ich nicht')}</button></div>`;
      if (this.options) return `<div class="options ${q.form}">${this.options.map((i, n) => `<button data-do="pick" data-v="${i}">${q.form === 'pick' ? flag(i, 'large') : esc(name(answerOf(t, i)))}<kbd>${n + 1}</kbd></button>`).join('')}</div>`;
      if (typing()) return `<div class="answer"><input type="text" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" enterkeyhint="go" aria-label="${tr('Your answer', 'Deine Antwort')}" placeholder="${t.field ? tr(...t.field) : tr('Type the name', 'Namen eintippen')}"><button class="main" data-do="check">${tr('Check', 'Prüfen')}</button><button class="ghost" data-do="show">${tr("Don't know", 'Weiß ich nicht')}</button></div>`;
      return `<button class="main wide" data-do="reveal">${t.only ? tr('Show the answer', 'Antwort zeigen') : tr('Show the name', 'Namen zeigen')}</button><p class="dim">${tr('Think of it first.', 'Überleg erst selbst.')}</p>`;
    }
    if (phase === 'revealed') return `<div class="panel"><div class="solrow"><p class="sol">${esc(pair)}</p>${sayButton(this.spoken())}</div><div class="two"><button data-do="knew" data-v="0">${tr("Didn't know", 'Nicht gewusst')}</button><button class="main" data-do="knew" data-v="1">${tr('Knew it', 'Gewusst')}</button></div></div>`;
    if (phase === 'right') return result?.slow ? `<p class="pill">${tr('Right, but slow. It comes again.', 'Richtig, aber langsam. Kommt noch mal.')}</p>` : this.typo ? `<p class="pill">${tr('Right. Spelling:', 'Richtig. Schreibweise:')} <b>${esc(name(answerOf(t, q.item)))}</b></p>` : t.id === 'cap' && result?.known && o.note ? `<p class="pill">${esc(tr(...o.note))}</p>` : '';
    if (phase === 'mixup') {
      const { a, b } = result.mixup, called = (i) => name(t.capital ? answerOf(t, i) : thing(t, i)), text = difference(t, a, b, (i) => this.spot(i), true);
      const lines = text ? [text] : [a, b].filter((i) => hookOf(t, i)).map((i) => (hookOf(t, i).includes(called(i)) ? hookOf(t, i) : `${called(i)}: ${hookOf(t, i)}`));
      const side = (i, cls) => `<div class="${cls}">${t.flag ? flag(i, 'large') : ''}<b>${esc(called(i))}</b>${t.capital ? `<span>${esc(name(thing(t, i)))}</span>` : ''}</div>`;
      return `<div class="panel"><p class="kind">${tr('You mix these up', 'Die beiden verwechselst du')}</p><div class="versus">${side(a, 'a')}${side(b, 'b')}</div>${lines.map((l) => `<p>${esc(l)}</p>`).join('')}<button class="main wide" data-do="go">${tr('Train them now', 'Jetzt üben')}</button></div>`;
    }
    // a miss
    const other = given && t.things[given], wrote = this.said;
    const title = other ? (t.capital && q.form !== 'tap' ? tr(`${name(answerOf(t, given))} belongs to ${name(other)}.`, `${name(answerOf(t, given))} gehört zu: ${name(other)}.`) : q.form === 'tap' ? tr(`You tapped: ${name(other)}`, `Angetippt: ${name(other)}`) : tr(`Not this one: ${name(other)}`, `Nicht das hier: ${name(other)}`))
      : given ? tr(`You tapped: ${tappedName(given)}`, `Angetippt: ${tappedName(given)}`) : wrote ? tr(`Not "${wrote}".`, `Nicht „${wrote}“.`) : '';
    const text = other ? difference(t, q.item, given, (i) => this.spot(i)) : '';
    const hook = store.notes[q.key], hint = other && known(t, q.item, given) ? '' : hookOf(t, q.item), set = this.on ? t.set(q.item) : [], names = (l) => esc(l.map((i) => name(t.option(i))).join(', '));
    const extra = [...(this.on ?? [])].filter((i) => !set.includes(i)), missing = this.on?.size ? set.filter((i) => !this.on.has(i)) : [];
    return `<div class="panel miss">${title ? `<p class="no">${icon('x')}<span>${esc(title)}</span></p>` : ''}${extra.length ? `<p class="no">${icon('x')}<span>${tr('Wrong', 'Falsch')}: ${names(extra)}</span></p>` : ''}${missing.length ? `<p class="warnline">${tr('Missing', 'Fehlt')}: ${names(missing)}</p>` : ''}
      <div class="solrow">${t.flag && other ? `<div class="versus mini"><div class="a">${flag(q.item)}<b>${esc(pair)}</b></div><div class="b">${flag(given)}<b>${esc(name(other))}</b></div></div>` : `<p class="sol">${esc(pair)}</p>`}${sayButton(this.spoken())}</div>
      ${text ? `<p>${esc(text)}</p>` : ''}${t.id === 'cap' && o.note ? `<p>${esc(tr(...o.note))}</p>` : ''}${t.hint?.(q.item) ? `<p>${esc(name(t.hint(q.item)))}</p>` : ''}${hint ? `<p>${esc(hint)}</p>` : ''}${hook && !result.parked ? `<p class="mine">${esc(hook)}</p>` : ''}
      ${result.parked ? `<p class="warnline">${tr('Five misses: this one rests until next time.', 'Fünf Fehler: Das ruht jetzt bis zum nächsten Mal.')}</p><input class="hook" data-key="${q.key}" value="${esc(hook ?? '')}" maxlength="140" placeholder="${tr('Your own memory hook, if you like', 'Eigene Eselsbrücke, wenn du magst')}">` : ''}
      <div class="two">${(given || wrote || this.on?.size) && this.mode === 'learn' && q.phase !== 'drill' ? `<button data-do="slip">${tr('That was a slip', 'Vertippt')}</button>` : ''}<button class="main" data-do="go">${tr('Next', 'Weiter')}</button></div>
      ${q.form === 'pick' || t.only ? '' : `<p class="dim small">${tr('Or tap the glowing place.', 'Oder tippe auf die leuchtende Stelle.')}</p>`}</div>`;
  }
}

/** Whom a territory belongs to. */
const owner = (t, item) => { const o = t.kind === 'terr' && places.countries[places.territories[item].of]; return o ? tr(`Belongs to: ${o.en}`, `Gehört zu: ${o.de}`) : t.kind === 'terr' ? tr('Status disputed', 'Status umstritten') : ''; };
const shuffle = (l) => l.map((x) => [Math.random(), x]).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
export const langSwitch = () => `<div class="lang" role="group" aria-label="${tr('Language of all names', 'Sprache aller Namen')}">${['en', 'de'].map((l) => `<button data-do="lang" data-v="${l}" aria-pressed="${tr('en', 'de') === l}">${l.toUpperCase()}</button>`).join('')}</div>`;

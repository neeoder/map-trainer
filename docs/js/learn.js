// Decides what is asked next. No screen code in here, so that tools/test-learn.mjs can run it.
//
// A fact is "topic:item", for example "place:FR", "cap:FR" or "st-DE:DE-BY". What is remembered about it:
//   s   0 new, 1 being learned, 2 learned
//   ok  right answers so far while it is being learned (three are needed)
//   r   passed re-checks in later sittings; once there are enough of them the fact is solid and is only refreshed now and then
//   k   1 if it was known at first contact (then a single re-check is enough)
//   t   time of the last answer that counted
//   n   how often it was asked, m how often it was missed, w the usual thinking time in ms (only for the statistics)
//   u   time of the last change, for the other devices
export const NEED = 3;
const HOUR = 3600e3, DAY = 24 * HOUR;
const REFRESH = [14, 42, 120, 300]; // days until a solid fact comes back: the first time, the second time, ...
const GAPS = [3, 6, 15]; // other questions in between: after a miss, after the first, after the second right answer
const EARLY = [1, 2, 4]; // the least that is acceptable when a sitting runs out of other questions
const MAX_UNSTABLE = 5;
const MAX_OPEN = 14;
const MAX_MISSES = 5;

export const passes = (f) => (f?.k ? 1 : 3);
export const level = (f) => (!f?.s ? 'new' : f.s === 1 ? 'shaky' : f.r >= passes(f) ? 'solid' : 'learned');
/** How well a fact is known, from 0 (missed so far) to 1 (solid), or null if it is new: the right answers and re-checks on the way there, and for the shades in between the share of right answers. */
export const mastery = (f) => (!f?.s ? null : ((f.s === 1 ? Math.min(f.ok, NEED - 1) : NEED + 3 * Math.min(1, f.r / passes(f))) + 1 - f.m / Math.max(1, f.m, asked(f))) / (NEED + 4));
/** The next morning at four, so that a late evening still belongs to its day, but at least eight hours later. */
const anotherDay = (t) => { const d = new Date(t - 4 * HOUR); d.setHours(28, 0, 0, 0); return Math.max(d.getTime(), t + 8 * HOUR); };
/** Up to 15 % earlier or later, always the same for the same moment: what was learned on one day doesn't all come back on one day. */
const spread = (t) => 0.85 + 0.3 * (((Math.floor(t) * 7919) % 1009) / 1009);
/** When a learned fact comes back: what was missed again after the answer had been shown after an hour, everything else after
    four, then after four more, and the last time on another day. What was known at first contact is checked only once.
    After that it is solid and comes back after weeks and months, so that it isn't forgotten. */
export const dueAt = (f) => (f?.s !== 2 ? Infinity : f.r >= passes(f) ? f.t + REFRESH[Math.min(REFRESH.length - 1, f.r - passes(f))] * DAY * spread(f.t) : f.k || f.r === 1 ? f.t + 4 * HOUR : f.r === 0 ? f.t + (f.m > 1 ? 1 : 4) * HOUR : anotherDay(f.t));
export const isDue = (f, now) => now >= dueAt(f);
/** Solid, but not asked for weeks. */
export const fades = (f, now) => level(f) === 'solid' && isDue(f, now);
/** How often it was asked. Progress from before this was counted: at least the right answers and the misses. */
export const asked = (f) => f?.n ?? (f ? (f.k ? 1 : f.ok) + f.r + f.m : 0);
const note = (f, right, ms, now) => { f.u = now; f.n = asked(f) + 1; if (!right) f.m++; else if (ms) f.w = Math.round(f.w ? f.w * 0.6 + ms * 0.4 : ms); };
export const pairKey = (topic, a, b) => `${topic}:${[a, b].sort().join('|')}`;
const split = (key) => { const i = key.indexOf(':'); return [key.slice(0, i), key.slice(i + 1)]; };

const median = (l) => { const s = [...l].sort((a, b) => a - b); return s.length ? s[s.length >> 1] : 0; };
/** Longer than this is "slow". Choosing several names takes its time, so that never counts as slow. */
export const slowLimit = (times, form) => (form === 'multi' ? Infinity : Math.max(form === 'strip' ? 12000 : 7000, 2.5 * median(times[form] ?? [])));

/** One sitting of Learn. `topics`: where new facts come from, in this order. `all`: topics that may be re-checked.
    `repeat`: nothing new, only what has been started or learned before, whether it is due or not; "fade": only solid facts that have to be refreshed. */
export class Sitting {
  constructor({ topics, all = topics, facts, pairs = {}, mixed = {}, times = {}, minutes = 30, repeat = false, now = Date.now, random = Math.random, twins = () => false }) {
    Object.assign(this, { topics, all, facts, pairs, mixed, times, now, random, twins, budget: minutes * 60e3 });
    this.byId = new Map([...topics, ...all].map((t) => [t.id, t]));
    const keys = (list) => list.flatMap((t) => t.items.map((i) => `${t.id}:${i}`));
    const mine = keys(topics);
    const fresh = repeat === 'fade' ? [] : [...mine.filter((k) => facts[k]?.s === 1), ...(repeat ? [] : mine.filter((k) => !facts[k]?.s))];
    // the topic this sitting is mostly about; a few leftovers of an earlier topic don't count
    const share = {};
    for (const k of fresh.slice(0, 40)) share[split(k)[0]] = (share[split(k)[0]] ?? 0) + 1;
    const main = Object.keys(share).sort((a, b) => share[b] - share[a])[0] ?? null;
    const covered = (k) => { // its location is checked anyway when its capital or flag comes up
      const [t, i] = split(k);
      return this.byId.get(main)?.location === t && facts[`${main}:${i}`]?.s !== 2;
    };
    const oldest = (a, b) => facts[a].t - facts[b].t || facts[a].r - facts[b].r, known = keys(all).filter((k) => facts[k]?.s === 2 && !covered(k));
    const due = known.filter((k) => isDue(facts[k], now()) && !fades(facts[k], now())).sort(oldest);
    // solid facts that are refreshed: the ones that were missed most often first. They come after the other re-checks and never push aside what is learned
    const faded = known.filter((k) => fades(facts[k], now())).sort((a, b) => facts[b].m / asked(facts[b]) - facts[a].m / asked(facts[a]) || oldest(a, b));
    if (repeat === 'fade') due.length = 0;
    // repeating: after what is due come the places with the fewest passed checks and the most misses
    if (repeat === true) due.push(...known.filter((k) => !isDue(facts[k], now())).sort((a, b) => (level(facts[a]) === 'solid') - (level(facts[b]) === 'solid') || facts[a].r - facts[b].r || facts[b].m - facts[a].m || oldest(a, b)));
    this.s = {
      n: 0, spent: 0, asked: 0, last: null, open: new Map(), learned: [], drill: [], fresh,
      own: this.shuffleBlocks(due.filter((k) => split(k)[0] === main)), old: [...this.shuffleBlocks(due.filter((k) => split(k)[0] !== main)), ...this.shuffleBlocks(faded)],
      ownSpent: 0, oldSpent: 0,
      stats: { learned: [], known: [], checked: 0, checkedRight: 0, parked: [], mixups: [], right: 0, wrong: 0 },
    };
    this.q = null;
  }

  // the oldest first, but not in the order they were learned in
  shuffleBlocks(list, size = 24) {
    const out = [];
    for (let i = 0; i < list.length; i += size) out.push(...list.slice(i, i + size).map((k) => [this.random(), k]).sort((a, b) => a[0] - b[0]).map((x) => x[1]));
    return out;
  }

  addTime(ms) {
    this.s.spent += ms;
    if (this.q?.phase === 'recheck') this.s[this.q.old ? 'oldSpent' : 'ownSpent'] += ms;
  }

  perQuestion() { return this.s.asked >= 12 ? this.s.spent / this.s.asked : 6000; }
  timeLeft() { return Math.max(0, this.budget - this.s.spent); }
  unfinished() { return this.s.open.size; }

  next() {
    const s = this.s, { open } = s;
    if (s.drill.length) return this.ask(s.drill[0].key, 'drill', s.drill[0]);
    const left = this.budget - s.spent, per = this.perQuestion(), overtime = left <= 0;
    const waiting = [...open].filter(([k]) => k !== s.last).sort((a, b) => a[1].due - b[1].due);
    if (waiting[0]?.[1].due <= s.n) return this.ask(waiting[0][0], 'open');
    // what is started must be finished in time; the last one needs about 14 questions, because of the gaps
    const work = [...open.values()].reduce((a, o) => a + (NEED - o.ok) * 1.3 + Math.min(o.miss, 3) * 0.7, 0) * per;
    const roomForNew = s.fresh.length && left > Math.max(work + NEED * per * 1.5, 14 * per);
    if (!overtime) {
      if (s.own.length && (s.ownSpent < this.budget * 0.5 || !s.fresh.length)) return this.ask(s.own.shift(), 'recheck');
      const mayOld = s.old.length && (s.oldSpent < this.budget * 0.25 || !roomForNew);
      if (mayOld && (s.n < 6 || s.n % 5 === 4)) return this.ask(s.old.shift(), 'recheck', { old: true });
      if (roomForNew && open.size < MAX_OPEN && [...open.values()].filter((o) => !o.ok).length < MAX_UNSTABLE) {
        const key = s.fresh.shift(), f = this.facts[key];
        const again = f?.s === 1;
        open.set(key, { ok: again ? f.ok : 0, due: s.n, miss: 0, first: !again }); // a right answer after a break counts more than one right away, so it goes on where it was
        return this.ask(key, again ? 'open' : 'new');
      }
      if (mayOld) return this.ask(s.old.shift(), 'recheck', { old: true });
    }
    // a few stubborn ones may take longer than planned: they are first in line next time
    if (!open.size || s.spent > this.budget * 1.1 + 60e3) return (this.q = null);
    // nothing is due: take the next one early, or repeat something learned today in between
    const early = waiting.find(([, o]) => s.n - (o.asked ?? -9) > EARLY[o.ok]);
    if (early) return this.ask(early[0], 'open');
    const filler = s.learned.find((k) => k !== s.last && !open.has(k));
    if (filler) { s.learned.push(s.learned.splice(s.learned.indexOf(filler), 1)[0]); return this.ask(filler, 'filler'); }
    return this.ask(waiting[0]?.[0] ?? [...open.keys()][0], 'open');
  }

  ask(key, phase, more = {}) {
    const [topicId, item] = split(key), topic = this.byId.get(topicId), f = this.facts[key], o = this.s.open.get(key);
    const place = topic.location ? `${topic.location}:${item}` : null;
    let form = phase === 'recheck' ? (f.r % 2 ? 'name' : 'tap') : phase === 'open' && o.ok >= 2 ? 'name' : 'tap';
    if (place && this.facts[place]?.s !== 2) form = 'name'; // nobody can tap a country whose place they don't know yet
    if (more.form) form = more.form;
    if (topic.only) form = topic.only;
    this.q = { key, topic, item, phase, form, place, old: !!more.old, other: more.other, right: o?.ok ?? (phase === 'recheck' ? NEED : 0), misses: o?.miss ?? 0 };
    return this.q;
  }

  /** `ms`: thinking time. `given`: the item that was tapped or named instead (or null). */
  answer({ right, ms = 0, given = null }) {
    const { s, q, facts } = this;
    this.undo = { s: structuredClone(s), facts: [q.key, q.place].filter(Boolean).map((k) => [k, facts[k] ? { ...facts[k] } : undefined]), pairs: { ...this.pairs }, mixed: { ...this.mixed }, given };
    const slow = right && q.phase !== 'drill' && ms > slowLimit(this.times, q.form);
    if (right && ms && q.phase !== 'drill') (this.times[q.form] ??= []).push(Math.min(ms, 60000)) > 60 && this.times[q.form].shift();
    const res = { right, slow, learned: false, known: false, parked: false, mixup: null, checked: 0, passed: 0 }, before = [s.stats.checked, s.stats.checkedRight];
    s.n++; s.asked++; s.last = q.key;
    s.stats[right ? 'right' : 'wrong']++;

    if (q.phase === 'drill') {
      const d = s.drill.shift();
      if (!right && d.tries < 2) s.drill.push({ ...d, tries: d.tries + 1 });
      return res;
    }
    const now = this.now();
    const f = (facts[q.key] ??= { s: 0, ok: 0, r: 0, t: 0, m: 0, k: 0 });
    let o = s.open.get(q.key);
    const good = right && !slow, due = isDue(f, now), was = { ...f }; // what was solid is learned again more quickly
    note(f, right, Math.min(ms, 60000), now);

    if (q.phase === 'recheck') {
      s.stats.checked++;
      if (good) { if (due) { f.r++; f.t = now; } s.stats.checkedRight++; s.learned.push(q.key); } // repeated early: fine, but it proves little
      else if (right) { o = { ok: NEED - 1, due: s.n + GAPS[1], miss: 0, back: true }; s.open.set(q.key, o); f.t = now; s.stats.checkedRight++; }
      else { f.r = level(was) === 'solid' ? 1 : 0; f.k = 0; o = { ok: 1, due: s.n + GAPS[0], miss: 1, back: true }; s.open.set(q.key, o); }
    } else if (q.phase === 'filler') {
      if (!right) {
        s.learned = s.learned.filter((k) => k !== q.key);
        if (this.timeLeft()) { o = { ok: 1, due: s.n + GAPS[0], miss: 1, back: true }; s.open.set(q.key, o); } else Object.assign(f, { s: 1, ok: 1, t: now });
      }
    } else if (o.first && good) {
      Object.assign(f, { s: 2, ok: NEED, r: 0, k: 1, t: now });
      s.open.delete(q.key); s.stats.known.push(q.key); s.learned.push(q.key); res.known = true;
    } else if (good || (right && o.first)) {
      o.ok++;
      if (o.ok >= NEED) {
        Object.assign(f, { s: 2, ok: NEED, t: now });
        s.open.delete(q.key); s.learned.push(q.key); if (!o.back) { s.stats.learned.push(q.key); res.learned = true; }
      } else o.due = s.n + GAPS[o.ok];
    } else if (right) o.due = s.n + GAPS[1]; // right but slow: asked again
    else { o.miss++; o.ok = Math.min(o.ok, 1); o.due = s.n + GAPS[0]; }

    if (o) o.first = false;
    if (s.open.has(q.key)) {
      o.asked = s.n;
      Object.assign(f, { s: 1, ok: o.ok, t: now });
      if (o.miss >= MAX_MISSES) { s.open.delete(q.key); f.ok = 0; s.stats.parked.push(q.key); res.parked = true; }
    }
    // tapping the right country for a capital or flag also proves that its place is known
    if (right && q.form === 'tap' && q.place && isDue(facts[q.place], now)) {
      facts[q.place].r++; facts[q.place].t = facts[q.place].u = now; s.stats.checked++; s.stats.checkedRight++;
      s.old = s.old.filter((k) => k !== q.place);
    }
    if (!right && given && given !== q.item && q.topic.items.includes(given)) {
      const pk = pairKey(q.topic.id, q.item, given);
      this.pairs[pk] = (this.pairs[pk] ?? 0) + 1; this.mixed[pk] = (this.mixed[pk] ?? 0) + 1;
      if (this.pairs[pk] >= (this.twins(q.topic.id, q.item, given) ? 1 : 2) && !res.parked) {
        delete this.pairs[pk];
        res.mixup = { topic: q.topic, a: q.item, b: given };
        s.stats.mixups.push(pk);
        const one = (item, other) => ({ key: `${q.topic.id}:${item}`, other, tries: 0, form: q.topic.flag ? 'pick' : q.form });
        const pair = [one(q.item, given), one(given, q.item)];
        s.drill = this.random() < 0.5 ? [pair[0], pair[1], pair[0]] : [pair[1], pair[0], pair[1]];
      }
    }
    res.checked = s.stats.checked - before[0]; res.passed = s.stats.checkedRight - before[1];
    return res;
  }

  /** "That was a slip": takes the miss back and counts the answer as right. */
  slip() {
    const u = this.undo;
    if (!u) return null;
    this.s = u.s; this.undo = null;
    for (const [k, f] of u.facts) if (f) this.facts[k] = f; else delete this.facts[k];
    for (const list of ['pairs', 'mixed']) { for (const k of Object.keys(this[list])) delete this[list][k]; Object.assign(this[list], u[list]); }
    return this.answer({ right: true });
  }
}

/** Every place once, in random order, without help. Misses go back into Learn. */
export class Test {
  constructor({ topic, items, facts, now = Date.now, random = Math.random }) {
    Object.assign(this, { topic, facts, now });
    this.list = items.map((i) => [random(), i]).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
    this.i = 0; this.results = [];
  }
  addTime() {}
  next() {
    if (this.i >= this.list.length) return (this.q = null);
    const item = this.list[this.i];
    return (this.q = { key: `${this.topic.id}:${item}`, topic: this.topic, item, phase: 'test', form: this.topic.only ?? 'tap', place: null });
  }
  answer({ right, ms = 0, given = null }) {
    this.results.push({ item: this.q.item, right, given }); this.i++;
    const f = (this.facts[this.q.key] ??= { s: 0, ok: 0, r: 0, t: 0, m: 0, k: 0 }), now = this.now();
    note(f, right, Math.min(ms, 60000), now);
    if (!right) { if (f.s) Object.assign(f, { s: 1, ok: 0, r: 0, k: 0, t: now }); }
    else if (isDue(f, now)) { f.r++; f.t = now; }
    else if (!f.s) Object.assign(f, { s: 2, ok: NEED, k: 1, t: now });
    return { right };
  }
}

/** Free practice: endless, missed ones come back sooner. Doesn't touch the progress. `entries`: [topic, item], also of several topics. */
export class Practice {
  constructor({ topic, items, entries = items.map((i) => [topic, i]), form, random = Math.random }) {
    Object.assign(this, { form, random });
    this.entries = new Map(entries.map(([t, i]) => [`${t.id}:${i}`, { topic: t, item: i }]));
    this.wait = new Map([...this.entries.keys()].map((k) => [k, random()])); this.n = 0; this.right = 0; this.wrong = 0;
  }
  addTime() {}
  next() {
    const key = [...this.wait].filter(([k]) => this.wait.size < 2 || k !== this.last).sort((a, b) => a[1] - b[1])[0][0], { topic, item } = this.entries.get(key);
    const form = topic.only ?? (this.form === 'mix' ? ['tap', 'name'][this.n % 2] : this.form);
    return (this.q = { key, topic, item, phase: 'practice', form, place: null });
  }
  answer({ right }) {
    this.n++; this[right ? 'right' : 'wrong']++; this.last = this.q.key;
    const round = Math.max(...this.wait.values());
    this.wait.set(this.q.key, right ? Math.ceil(round) + this.random() : ([...this.wait.values()].sort((a, b) => a - b)[Math.min(4, this.wait.size - 1)] ?? 0) + 1e-6);
    return { right };
  }
}

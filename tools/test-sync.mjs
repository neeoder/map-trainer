// node tools/test-sync.mjs [rounds]: several devices learn, are offline, upload at the same moment, delete everything. In the end all must know the same, and nothing may be lost.
import { stateOf, apply, join, meet, textOf, newsOf, SHARED } from '../docs/js/sync.js';
import { Sitting, level } from '../docs/js/learn.js';

let seed = 7, clock = Date.UTC(2026, 11, 26, 8), failed = 0;
const random = () => (seed = (seed * 48271) % 2147483647) / 2147483647, pick = (l) => l[Math.floor(random() * l.length)];
const check = (what, ok) => { if (!ok) { failed++; if (failed < 15) console.log('FAILED', what); } return ok; };
const tick = (ms = 1000 + random() * 9000) => (clock += Math.round(ms));
const items = Array.from({ length: 40 }, (_, i) => `P${i}`), topics = [{ id: 'place', items }, { id: 'cap', items, location: 'place' }];
const DAY = () => new Date(clock).toISOString().slice(0, 10);

class Device {
  constructor(id, fast = 0) { this.id = id; this.fast = fast; // its clock may be wrong
    this.store = { lang: 'en', on: {}, globe: { cont: true }, names: true, smooth: false, facts: {}, pairs: {}, times: {}, notes: {}, sittings: 0, days: {}, spent: {}, mixed: {}, at: {}, wiped: 0, parts: {} }; }
  now() { return clock + this.fast; }
  me() { return { id: this.id, name: this.id }; }
  learn(n = 12) { // real questions, and the same counting as in count.js
    const s = this.store, q = new Sitting({ topics, facts: s.facts, pairs: s.pairs, mixed: s.mixed, times: s.times, minutes: 10, now: () => this.now(), random });
    s.sittings++; truth.sittings++;
    for (let i = 0; i < n && q.next(); i++) {
      const was = clock, ms = tick() - was, t = q.q.topic.id, right = random() < 0.75;
      q.addTime(ms); const r = q.answer({ right, ms: 2000, given: right ? null : pick(items) });
      for (const c of [s, truth]) { const d = (c.days[DAY()] ??= { ms: 0, n: 0, ok: 0, got: 0, c: 0, cr: 0 }), p = (c.spent[t] ??= { ms: 0, got: 0 }); d.ms += ms; d.n++; if (right) d.ok++; p.ms += ms; if (r.learned || r.known) { d.got++; p.got++; } }
    }
  }
  at(k) { this.store.at[k] = Math.max(this.now(), (this.store.at[k] ?? 0) + 1); } // as in store.js
  set(k, v) { tick(1); this.store[k] = v; this.at(k); }
  note(k, text) { tick(1); if (text) this.store.notes[k] = text; else delete this.store.notes[k]; this.at(`n:${k}`); }
  wipe() { tick(1); const wiped = Math.max(this.now(), this.store.wiped + 1); Object.assign(this.store, { facts: {}, pairs: {}, times: {}, notes: {}, sittings: 0, days: {}, spent: {}, mixed: {}, parts: {}, wiped }); }
  state() { return stateOf(this.store, this.me(), this.now()); }
  /** Reads, joins, writes. `race`: another device writes in between, and its upload is overwritten. */
  sync(race) {
    tick(1);
    const there = gist, all = meet(this.store, there, this.me(), this.now());
    apply(this.store, all, this.me());
    race?.sync();
    if (!there || textOf(all) !== textOf(there)) { gist = structuredClone(all); writes++; }
  }
}
let gist = null, writes = 0, truth;
const fresh = () => { gist = null; writes = 0; truth = { sittings: 0, days: {}, spent: {} }; };
const counted = (s) => textOf({ sittings: s.sittings, days: s.days, spent: s.spent });
const known = (s) => Object.values(s.facts).filter((f) => ['learned', 'solid'].includes(level(f))).length;

// ---- one thing after the other, also with a clock that is fast or slow
for (const fast of [0, 25 * 60e3, -25 * 60e3, 40 * 864e5]) {
  fresh();
  const pc = new Device('pc'), phone = new Device('phone', fast);
  pc.learn(150); phone.learn(30); pc.sync(); phone.sync(); pc.sync();
  check('after the first time both have the same', newsOf(pc.state()) === newsOf(phone.state()));
  check('all answers and minutes of both are counted once', counted(pc.store) === counted(truth) && counted(phone.store) === counted(truth));
  const w = writes; for (let i = 0; i < 5; i++) { pc.sync(); phone.sync(); }
  check('without changes nothing is uploaded', writes === w);

  const before = structuredClone(pc.store.facts), miss = Object.keys(before).find((k) => before[k].s === 2);
  tick(); Object.assign(phone.store.facts[miss], { s: 1, ok: 1, r: 0, m: before[miss].m + 1, n: before[miss].n + 1, t: phone.now(), u: phone.now() }); phone.sync(); pc.sync();
  check('a miss on the phone counts on the PC', pc.store.facts[miss].s === 1);

  const k = Object.keys(pc.store.facts).find((x) => pc.store.facts[x].s === 2), f = pc.store.facts[k]; // the phone is offline now
  tick(); Object.assign(f, { r: 3, n: f.n + 3, t: clock, u: clock }); pc.sync();
  tick(); const g = phone.store.facts[k]; Object.assign(g, { r: 1, n: g.n + 1, t: clock, u: clock }); phone.sync(); pc.sync();
  check('a right answer of a device that was offline takes nothing away', pc.store.facts[k].r === 3 && phone.store.facts[k].r === 3);

  pc.set('order', { '': ['cap', 'place'] }); phone.set('smooth', true); pc.sync(); phone.sync(); pc.sync();
  check('settings of both arrive', phone.store.order[''][0] === 'cap' && pc.store.smooth === true);
  phone.set('order', undefined); delete phone.store.order; phone.sync(); pc.sync(); check('the original order comes back on both', !('order' in pc.store));
  pc.note('place:P1', 'Ü „Hügel“'); pc.sync(); phone.sync(); check('a memory hook arrives', phone.store.notes['place:P1'] === 'Ü „Hügel“');
  phone.note('place:P1'); phone.sync(); pc.sync(); check('a deleted one goes on both', !('place:P1' in pc.store.notes));

  const again = new Device('phone', fast); again.store = structuredClone(phone.store); again.learn(20); again.sync(); pc.sync();
  check('a device that was away comes back without counting twice', counted(pc.store) === counted(truth));

  phone.store = structuredClone(again.store); phone.learn(10); pc.wipe(); pc.sync(); tick(1); phone.sync(); pc.sync();
  check('deleting everything deletes it on both', !Object.keys(phone.store.facts).length && !Object.keys(pc.store.facts).length && !pc.store.sittings && !phone.store.sittings && !Object.keys(pc.store.days).length);
  truth = { sittings: 0, days: {}, spent: {} }; phone.learn(40); phone.sync(); pc.learn(10); pc.sync(); phone.sync();
  check('learning goes on after that', known(pc.store) > 0 && counted(pc.store) === counted(truth) && counted(phone.store) === counted(truth));
  check('the settings are still there', pc.store.smooth === true);
  for (const d of [phone, pc, phone, pc]) { const v = !d.store.names; d.set('names', v); d.note('place:P2', `${d.id} ${v}`); d.sync(); for (const o of [pc, phone]) { o.sync(); check(`the last change counts, whatever the clocks say (${fast / 60e3} min)`, o.store.names === v && o.store.notes['place:P2'] === `${d.id} ${v}`); } }
  pc.fast = -3600e3; pc.learn(12); pc.sync(); phone.sync(); check('a clock that is set back loses nothing', counted(phone.store) === counted(truth));
}

// ---- always up to date before learning: exactly what one single device would have
fresh();
{
  const a = new Device('a'), b = new Device('b'); let last = {};
  for (let i = 0; i < 60; i++) { const d = pick([a, b]); d.sync(); check('starts where the other one stopped', textOf(d.store.facts) === textOf(last)); d.learn(15); last = structuredClone(d.store.facts); d.sync(); tick(random() * 6 * 3600e3); }
}

// ---- anything in any order
const rounds = Number(process.argv[2] ?? 300); let order = 0, threes = 0, same = 0, joins = 0;
for (let r = 0; r < rounds; r++) {
  fresh(); let wiped = false;
  const all = ['a', 'b', 'c'].slice(0, 2 + (r % 2)).map((x, i) => new Device(x, r % 3 === 1 ? [0, 9 * 60e3, -31 * 60e3][i] : 0));
  for (let i = 0; i < 25; i++) {
    const d = pick(all), x = random();
    if (x < 0.45) d.learn(3 + random() * 12); else if (x < 0.75) d.sync(random() < 0.3 ? pick(all.filter((o) => o !== d)) : null);
    else if (x < 0.85) d.set(pick(SHARED.filter((k) => k !== 'order')), pick([1, 2, 3])); else if (x < 0.95) d.note(`place:${pick(items)}`, random() < 0.6 && `n${i}`);
    else if (x < 0.96 && r % 5 === 0) { d.wipe(); wiped = true; }
    if (random() < 0.2) tick(random() * 9 * 3600e3);
  }
  const [x, y, z] = all.map((d) => d.state()); joins++;
  if (textOf(join(x, y)) !== textOf(join(y, x))) order++;
  check('joining the same again changes nothing', textOf(join(join(x, y), y)) === textOf(join(x, y)) && textOf(join(x, x)) === textOf(x));
  if (z) { threes++; if (newsOf(join(join(x, y), z)) === newsOf(join(x, join(y, z)))) same++; }
  const best = {}; for (const d of all) for (const [k, f] of Object.entries(d.store.facts)) best[k] = Math.max(best[k] ?? 0, f.n);
  for (let i = 0; i < 2; i++) for (const d of all) d.sync();
  const w = writes; for (const d of all) d.sync(); check('then it is quiet', writes === w);
  check('all devices end up with the same', all.every((d) => newsOf(d.state()) === newsOf(all[0].state())));
  if (!wiped) { check('nothing is counted twice or lost', all.every((d) => counted(d.store) === counted(truth))); check('no place is forgotten', Object.keys(best).every((k) => all[0].store.facts[k]?.n >= best[k])); }
}
check(`it doesn't matter who is first (${order} of ${joins} differ)`, !order);
check(`three at once, in any grouping (${same} of ${threes} the same)`, same === threes);

// ---- how much is sent
{
  const facts = {}; for (let t = 0; t < 31; t++) for (let i = 0; i < 70; i++) facts[`topic-${t}:X${i}`] = { s: 2, ok: 3, r: Math.floor(random() * 4), k: 0, m: Math.floor(random() * 4), n: 3 + Math.floor(random() * 9), w: 1500 + Math.floor(random() * 6000), t: tick(4000), u: clock };
  const d = new Device('pc'); d.store.facts = facts; const text = JSON.stringify(d.state());
  const { stream, toText } = await import('../docs/js/store.js'), at = performance.now(), packed = toText(await stream(new TextEncoder().encode(text), new CompressionStream('deflate-raw')));
  console.log(`${Object.keys(facts).length} places: ${Math.round(text.length / 1024)} KB, sent as ${(packed.length / 1024).toFixed(1)} KB, packed in ${Math.round(performance.now() - at)} ms`);
  check('small enough to be sent while the page closes', packed.length < 60000);
}
console.log(failed ? `${failed} FAILED` : 'all checks passed'); process.exitCode = failed ? 1 : 0;

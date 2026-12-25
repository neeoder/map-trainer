// Lets a simulated learner go through Learn and checks what the plan promises.
// Usage: node test-learn.mjs [prior knowledge 0..1]
import fs from 'node:fs';
import { Sitting, NEED, level, RECHECK_AFTER } from '../docs/js/learn.js';

const places = JSON.parse(fs.readFileSync(new URL('../docs/data/places.json', import.meta.url)));
const all = places.groups.flatMap((g) => g.items);
const topics = [
  { id: 'cont', items: ['EU', 'AS', 'AF', 'NA', 'SA', 'OC', 'AN'] },
  { id: 'place', items: all }, { id: 'cap', items: all, location: 'place' }, { id: 'flag', items: all, location: 'place' },
];
const prior = Number(process.argv[2] ?? 0.25);
let seed = 11;
const random = () => (seed = (seed * 48271) % 2147483647) / 2147483647;
let failed = 0;
const check = (ok, text) => { if (!ok) { failed++; console.log(`  FAILED  ${text}`); } };

// The learner: every exposure makes a memory last longer; it fades with questions and with days in between.
const mind = new Map();
let clock = Date.UTC(2026, 11, 25, 9), count = 0;
const knows = (key) => {
  let m = mind.get(key);
  if (!m) mind.set(key, (m = { strength: random() < prior ? 60 : 0, seen: count, at: clock }));
  const days = (clock - m.at) / 864e5;
  return random() < (m.strength ? Math.exp(-((count - m.seen) / (6 * m.strength) + days / (1.5 * m.strength))) * 0.97 : 0.02);
};
const learn = (key) => { const m = mind.get(key); m.strength = m.strength ? m.strength * 1.7 : 1.5; m.seen = count; m.at = clock; };

const facts = {}, pairs = {}, times = {};
let total = 0, openLeft = 0, sittings = 0;
const finishedAt = {};
for (let day = 1, sit = 1; day <= 8; day++) {
  for (let part = 0; part < 1; part++, sit++) {
    const minutes = Number(process.argv[3] ?? 60);
    const S = new Sitting({ topics, facts, pairs, times, minutes, now: () => clock, random });
    const dueAtStart = S.s.own.length + S.s.old.length;
    const asked = new Map(), phases = [];
    let last = null, repeats = 0, q, guard = 0;
    const rightNow = new Map();
    while ((q = S.next()) && guard++ < 5000) {
      if (q.key === last && q.phase !== 'drill') repeats++;
      last = q.key;
      const right = knows(q.key), ms = right ? 1800 + random() * 2500 : 3000 + random() * 3000;
      const others = q.topic.items, given = right ? null : random() < 0.6 ? others[Math.min(others.length - 1, Math.max(0, others.indexOf(q.item) + Math.round(random() * 6 - 3)))] : null;
      count++;
      const time = ms + (right ? 900 : 3500);
      S.answer({ right, ms, given }); S.addTime(time); clock += time;
      learn(q.key);
      phases.push(q.phase);
      asked.set(q.key, (asked.get(q.key) ?? 0) + 1);
      if (right) rightNow.set(q.key, (rightNow.get(q.key) ?? 0) + 1);
    }
    const st = S.s.stats, spent = S.s.spent / 60e3; total += spent;
    check(guard < 5000, 'the sitting ends');
    check(S.s.open.size <= 3, `everything started is finished (${S.s.open.size} open)`);
    openLeft += S.s.open.size; sittings++;
    check(spent <= minutes * 1.12 + 1.5, `it ends in time (${spent.toFixed(1)} of ${minutes} min)`);
    check(repeats <= 3, `no fact twice in a row (${repeats} times)`);
    for (const k of st.learned) if (!phases.includes('recheck')) check((rightNow.get(k) ?? 0) >= NEED, `${k} had three right answers`);
    if (dueAtStart) check(phases.slice(0, 10).includes('recheck'), 'the sitting starts with re-checks');
    const by = (id) => { const c = { new: 0, shaky: 0, learned: 0, solid: 0 }; for (const i of topics.find((t) => t.id === id).items) c[level(facts[`${id}:${i}`])]++; return `${id} ${c.learned}+${c.solid}/${topics.find((t) => t.id === id).items.length}`; };
    console.log(`day ${day}: ${spent.toFixed(0)} min, ${phases.length} questions (${phases.filter((p) => p === 'recheck').length} re-checks of ${dueAtStart} due, ${phases.filter((p) => p === 'drill').length} drill, ${phases.filter((p) => p === 'filler').length} filler), ${st.known.length} known, ${st.learned.length} learned, ${st.parked.length} parked | learned+solid: ${topics.map((t) => by(t.id)).join(', ')}`);
    for (const t of topics) if (!finishedAt[t.id] && t.items.every((i) => facts[`${t.id}:${i}`]?.s === 2)) finishedAt[t.id] = total;
    clock += Math.max(RECHECK_AFTER, 23 * 3600e3);
  }
}
console.log('minutes until everything of a topic is learned:', Object.entries(finishedAt).map(([k, v]) => `${k} ${v.toFixed(0)}`).join(', '));

// "slip" takes a miss back completely
{
  const f = {}, S = new Sitting({ topics: [topics[1]], facts: f, minutes: 30, now: () => clock, random });
  const q = S.next(); S.answer({ right: false, given: all[5] });
  check(f[q.key].m === 1 && f[q.key].s === 1, 'a miss is recorded');
  S.slip();
  check(f[q.key].m === 0 && f[q.key].s === 2 && S.s.stats.wrong === 0 && !Object.keys(S.pairs).length, 'a slip removes the miss');
}
// five misses park a fact, two confusions of a pair start mix-up training, near-identical flags do so at once
{
  const f = {}, S = new Sitting({ topics: [{ id: 'flag', items: ['TD', 'RO'] }], facts: f, minutes: 30, now: () => clock, random, twins: () => true });
  S.next(); const r = S.answer({ right: false, given: S.q.item === 'TD' ? 'RO' : 'TD' });
  check(!!r.mixup && S.next().phase === 'drill' && S.q.form === 'pick', 'look-alike flags are trained after one confusion');
  let parked = 0, n = 0;
  while (S.next() && n++ < 60) { if (S.answer({ right: S.q.phase === 'drill' }).parked) parked++; S.addTime(5000); }
  check(parked === 2, `five misses park a fact (${parked} parked)`);
  check(f['flag:TD'].s === 1, 'a parked fact comes back next time');
}
console.log(`left unfinished: ${openLeft} facts in ${sittings} sittings`);
console.log(failed ? `${failed} checks failed` : 'all checks passed');
process.exit(failed ? 1 : 0);

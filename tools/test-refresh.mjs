// A year after everything has been learned: does refreshing after weeks keep it, and how much time does that take?
// The learner forgets: a memory lasts `days` (then two of three are still there) and lasts longer every time it is recalled.
import { tomorrow } from '../docs/js/calendar.js';
import { Sitting, isDue, fades, level, dueAt, passes } from '../docs/js/learn.js';

let failed = 0;
const check = (ok, text) => { if (!ok) { failed++; console.log(`  FAILED  ${text}`); } };
const DAY = 864e5, topics = [{ id: 'cont', items: [...Array(7).keys()].map(String) }, ...['place', 'cap', 'flag'].map((id) => ({ id, items: [...Array(197).keys()].map(String), ...(id !== 'place' && { location: 'place' }) }))];
const keys = topics.flatMap((t) => t.items.map((i) => `${t.id}:${i}`));

function year({ lasts, refresh, every = 3 }) {
  let seed = 11; const random = () => (seed = (seed * 48271) % 2147483647) / 2147483647;
  const start = Date.UTC(2027, 0, 1, 17), facts = {}, mind = {};
  keys.forEach((k, i) => { const t = start - DAY * (i % 4) + i * 977; facts[k] = { s: 2, ok: 3, r: i % 5 ? 3 : 1, k: i % 5 ? 0 : 1, t, m: i % 7 ? 0 : 3, n: 8 }; mind[k] = { lasts: lasts * (0.5 + random()), at: t }; });
  const there = (k, now) => Math.exp((-0.4 * (now - mind[k].at)) / (mind[k].lasts * DAY)), seen = (k, now, right) => { const m = mind[k], gap = (now - m.at) / DAY; m.lasts = right ? m.lasts * (1 + 1.6 * Math.min(1, gap / m.lasts)) : Math.max(4, m.lasts * 0.6); m.at = now; };
  const known = (now) => keys.reduce((a, k) => a + there(k, now), 0) / keys.length;
  let minutes = 0, most = 0, low = 1, asked = 0; const quarter = [];
  for (let day = 1; day <= 365; day++) {
    let now = start + day * DAY;
    if (refresh && day % every === 0) {
      const S = new Sitting({ topics, facts, minutes: 10, repeat: 'fade', now: () => now, random });
      let q, n = 0;
      while ((q = S.next()) && n++ < 2000) {
        if (n === 1) check(q.phase === 'recheck' && level(facts[q.key]) === 'solid', 'refreshing starts with a solid place');
        const right = random() < there(q.key, now), ms = (right ? 2200 : 7000) + random() * 1500, tap = q.form === 'tap' && q.place;
        S.answer({ right, ms: Math.min(ms, 6900) }); S.addTime(ms + 700); now += ms + 700; asked++;
        seen(q.key, now, right); if (tap && right) seen(q.place, now, true);
      }
      const m = S.s.spent / 60e3; minutes += m; most = Math.max(most, m);
      check(S.s.open.size <= 3, `what was missed is learned again in the same sitting (${S.s.open.size} open)`);
      // what was missed goes through its two re-checks in the next sittings, as in Learn
      for (const k of keys) while (facts[k].s === 2 && level(facts[k]) !== 'solid') { facts[k].r++; facts[k].t = now + DAY; }
    }
    low = Math.min(low, known(now)); if (day % 91 === 0) quarter.push(Math.round(known(now) * 100));
  }
  return { minutes: Math.round(minutes), most: Math.round(most), asked, low: Math.round(low * 100), quarter };
}

// the breaks themselves
{
  const t = Date.UTC(2027, 0, 1, 12) + 123, f = { s: 2, ok: 3, r: 3, k: 0, m: 0, n: 6, t };
  for (const [r, days] of [[3, 14], [4, 42], [5, 120], [6, 300], [9, 300]]) { f.r = r; check(!fades(f, t + days * 0.84 * DAY) && fades(f, t + days * 1.16 * DAY), `about ${days} days after ${r} re-checks`); }
  const k = { ...f, r: 1, k: 1 }; check(passes(k) === 1 && !isDue(k, t + 11 * DAY) && isDue(k, t + 17 * DAY), 'what was known from the start is refreshed as well');
  const days = keys.map((_, i) => Math.floor((dueAt({ ...f, r: 3, t: t + i * 4321 }) - t) / DAY)), on = {}; for (const d of days) on[d] = (on[d] ?? 0) + 1;
  check(Object.keys(on).length >= 4 && Math.max(...Object.values(on)) < keys.length * 0.4, `one day's places come back on several days (${JSON.stringify(on)})`);
}
// a miss: learned again in this sitting, then two re-checks instead of three
{
  let now = Date.UTC(2027, 0, 20, 12); const facts = { 'cont:0': { s: 2, ok: 3, r: 3, k: 0, m: 0, n: 6, t: now - 20 * DAY } };
  const S = new Sitting({ topics: [topics[0]], facts, minutes: 10, repeat: 'fade', now: () => now, random: () => 0.5 });
  S.next(); S.answer({ right: false, ms: 3000 }); check(facts['cont:0'].s === 1 && facts['cont:0'].r === 1, 'a miss makes it shaky again');
  let n = 1; while (S.next() && n < 9) { S.answer({ right: true, ms: 2000 }); n++; }
  check(facts['cont:0'].s === 2 && n === 3 && level(facts['cont:0']) === 'learned', `two right answers bring it back (${n} questions)`);
}
// while there is something new to learn, refreshing takes a quarter of the time at most and comes after the other re-checks
{
  let now = Date.UTC(2027, 1, 1, 12); const facts = {};
  topics[1].items.forEach((i, n) => { facts[`place:${i}`] = { s: 2, ok: 3, r: n < 20 ? 0 : 3, k: 0, m: 0, n: 6, t: now - (n < 20 ? 1 : 40) * DAY }; });
  const S = new Sitting({ topics: [topics[1], { id: 'new', items: [...Array(400).keys()].map(String) }], facts, minutes: 30, now: () => now, random: Math.random });
  const order = []; let q; while ((q = S.next())) { if (q.phase === 'recheck') order.push(level(facts[q.key])); S.answer({ right: true, ms: 8000 + Math.random() }); S.addTime(9000); now += 9000; }
  check(order.slice(0, 20).every((l) => l === 'learned') && order.includes('solid'), 'the other re-checks come first');
  check(S.s.oldSpent < S.budget * 0.3, `new places keep their time (${Math.round((S.s.oldSpent / S.budget) * 100)} % for what is old)`);
}

for (const lasts of [15, 30, 60]) {
  const a = year({ lasts, refresh: true }), b = year({ lasts, refresh: false });
  console.log(`a memory lasts ${lasts} days: after 3, 6, 9, 12 months ${a.quarter.join(', ')} % known with refreshing, ${b.quarter.join(', ')} % without; ${a.minutes} minutes in the whole year, ${a.asked} questions, at most ${a.most} a day`);
  check(a.quarter[3] > b.quarter[3] + 20, 'refreshing helps'); check(a.most <= 13, 'no sitting gets long');
}
{ // the day that is suggested for the calendar
  const now = new Date(2027, 0, 1, 16, 4).getTime(), day = (next) => tomorrow(now, next).slice(8, 13);
  check(day(0) === '02T16' && day(now + 36e5) === '02T16' && day(now + 5 * DAY) === '06T16' && day(now + 5 * DAY + 36e5) === '07T16' && day(Infinity) === '02T16', 'the calendar entry lies on the first day on which something is due');
}
console.log(failed ? `${failed} FAILED` : 'all checks passed');
process.exit(failed ? 1 : 0);

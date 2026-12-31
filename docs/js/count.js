// What the progress bars and the statistics are made of: how much is known, and answers and time per day and per topic.
import { store } from './store.js';
import { level, mastery, isDue, dueAt, asked, fades } from './learn.js';

const two = (n) => String(n).padStart(2, '0');
/** The day a moment belongs to, as 2026-12-25. A day ends at four in the morning. */
export const dayKey = (t = Date.now()) => { const d = new Date(t - 4 * 3600e3); return `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}`; };

const today = () => (store.days[dayKey()] ??= { ms: 0, n: 0, ok: 0, got: 0, c: 0, cr: 0 }); // time, answers, right ones, learned, re-checks, passed ones
const topicOf = (id) => (store.spent[id] ??= { ms: 0, got: 0 }); // time in Learn, learned in that time
let last = null;

export function countTime(ms, mode, topicId) { today().ms += ms; if (mode === 'learn') topicOf(topicId).ms += ms; }
export function countAnswer(res, mode, topicId) {
  const day = today(), mine = mode === 'learn' ? topicOf(topicId) : {}, got = res.learned || res.known ? 1 : 0;
  last = [[day, { ...day }], [mine, { ...mine }]];
  day.n++; day.got += got; if (res.right) day.ok++;
  day.c += res.checked ?? 0; day.cr += res.passed ?? 0;
  if (mode === 'learn') mine.got += got;
}
/** Takes the last answer back, after "that was a slip". */
export function uncount() { for (const [now, was] of last ?? []) Object.assign(now, was); last = null; }

// ---- the colours of what is known: three fixed ones or, if that is switched on, a gradient
const SCALE = [[184, 71, 60], [201, 120, 58], [195, 162, 63], [143, 184, 84], [99, 210, 151]], STEPS = 7;
/** The colour in the gradient, from 0 (hardly known) to 1 (solid). It also gets lighter on the way. */
export const shade = (x) => { const at = Math.max(0, Math.min(1, x)) * (SCALE.length - 1), i = Math.min(SCALE.length - 2, Math.floor(at)); return `rgb(${SCALE[i].map((v, n) => Math.round(v + (SCALE[i + 1][n] - v) * (at - i))).join(' ')})`; };
export const gradient = `linear-gradient(90deg, ${SCALE.map((_, i) => shade(i / (SCALE.length - 1))).join(', ')})`;
/** Where only the levels are shown, they get their colours from the gradient as well. */
export function useColours() { for (const [k, x] of [['--shaky-now', 0.2], ['--learned-now', 0.57]]) if (store.smooth) document.documentElement.style.setProperty(k, shade(x)); else document.documentElement.style.removeProperty(k); }

// ---- how much is known

const fact = (t, i) => store.facts[`${t.id}:${i}`];
/** How many places of a topic are new, shaky, learned or solid, how many are due for a re-check, and how many solid ones should be refreshed (`fade`). */
export function count(t, items = t.items) {
  const c = { new: 0, shaky: 0, learned: 0, solid: 0, due: 0, fade: 0, steps: Array(STEPS).fill(0) }, now = Date.now();
  for (const i of items) { const f = fact(t, i), x = mastery(f); c[level(f)]++; if (fades(f, now)) c.fade++; else if (isDue(f, now)) c.due++; if (x !== null) c.steps[Math.min(STEPS - 1, Math.floor(x * STEPS))]++; }
  return c;
}
/** The same for several topics together, with `all` and `can` (learned or solid). */
export function total(topics) {
  const sum = { new: 0, shaky: 0, learned: 0, solid: 0, due: 0, fade: 0 }, steps = Array(STEPS).fill(0);
  for (const t of topics) { const c = count(t); for (const k in sum) sum[k] += c[k]; c.steps.forEach((n, i) => { steps[i] += n; }); }
  return { ...sum, steps, all: sum.new + sum.shaky + sum.learned + sum.solid, can: sum.learned + sum.solid };
}
/** A bar in the colours of the four levels, or in the gradient. */
export const bar = (c) => (store.smooth ? `<span class="know flow" aria-hidden="true">${c.steps.map((n, i) => (n ? `<i style="flex:${n};background:${shade(i / (STEPS - 1))}"></i>` : '')).reverse().join('')}${c.new ? `<i class="new" style="flex:${c.new}"></i>` : ''}</span>` : `<span class="know" aria-hidden="true">${['solid', 'learned', 'shaky', 'new'].map((k) => (c[k] ? `<i class="${k}" style="flex:${c[k]}"></i>` : '')).join('')}</span>`);
export const percent = (part, all) => (all ? Math.floor((part / all) * 100) : 0);

/** How a topic went so far: answers, right ones, the usual thinking time. */
export function record(t, items = t.items) {
  let n = 0, m = 0; const times = [];
  for (const i of items) { const f = fact(t, i); if (!f) continue; n += asked(f); m += f.m; if (f.w) times.push(f.w); }
  times.sort((a, b) => a - b);
  return { n, m, ms: times[times.length >> 1] ?? 0 };
}

/** About how long it takes until everything has been learned once, at the own pace. Null as long as that is a wild guess. */
export function timeToGo(topics) {
  const all = Object.values(store.spent).reduce((a, s) => ({ ms: a.ms + s.ms, got: a.got + s.got }), { ms: 0, got: 0 });
  let sum = 0;
  for (const t of topics) {
    const c = count(t), open = c.new + c.shaky, own = store.spent[t.id], pace = own?.got >= 10 ? own : all.got >= 15 ? all : null;
    if (open && !pace) return null;
    if (open) sum += (open * pace.ms) / pace.got;
  }
  return sum;
}

/** When learned places come back: now, solid ones to refresh now, later today, tomorrow, within a week, within a month, later, and the time of the next one. */
export function waiting(topics) {
  const now = Date.now(), day = dayKey(now), next = dayKey(now + 864e5), out = { now: 0, fade: 0, today: 0, tomorrow: 0, week: 0, month: 0, later: 0, next: Infinity };
  for (const t of topics) for (const i of t.items) {
    const f = fact(t, i), at = dueAt(f);
    if (at === Infinity) continue;
    if (at <= now) out[fades(f, now) ? 'fade' : 'now']++;
    else { out[dayKey(at) === day ? 'today' : dayKey(at) === next ? 'tomorrow' : at < now + 7 * 864e5 ? 'week' : at < now + 30 * 864e5 ? 'month' : 'later']++; out.next = Math.min(out.next, at); }
  }
  return out;
}

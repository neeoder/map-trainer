// What devices tell each other, and how two such states become one. No screen and no network in here, so that tools/test-sync.mjs can run it.
//
// It doesn't matter which device writes first or how often: joining the same states always ends in the same one, and nothing gets lost.
// Clocks may be wrong: a changed setting counts as later than the one it replaces, and nobody knows better than a device itself what it has counted.
//   wiped   when everything was deleted the last time; what a device has learned that doesn't know of it yet is gone as well
//   facts   { "place:FR": [s, ok, r, t, m, k, n, w, u] }, as in learn.js; u is the time of the last change
//   notes   { "place:FR": [own memory hook, or null if it was deleted, u] }
//   set     { lang: [value, u], ... }, the settings that all devices share
//   parts   { device: { u, name, sittings, days, spent, mixed } }: every device counts for itself, the sum is what the statistics show
import { asked } from './learn.js';

/** Reading aloud, the length of a sitting and typing or thinking stay what they are on each device. */
export const SHARED = ['lang', 'on', 'order', 'globe', 'names', 'smooth'];
const COUNTS = ['sittings', 'days', 'spent', 'mixed'];
const N = 6, U = 8, NOTE = 'n:';

const pack = (f) => [f.s, f.ok, f.r, f.t ?? 0, f.m ?? 0, f.k ? 1 : 0, asked(f), f.w ?? 0, f.u ?? f.t ?? 0];
const unpack = ([s, ok, r, t, m, k, n, w, u]) => ({ s, ok, r, t, m, k, n, ...(w && { w }), u });
const rank = ([s, ok, r, , , k]) => (!s ? 0 : s === 1 ? 1 + ok : 10 + r * (k ? 3 : 1));

/** The same text for the same content, whatever order it came in. */
export const textOf = (x) => (Array.isArray(x) ? `[${x.map(textOf).join()}]` : x && typeof x === 'object' ? `{${Object.keys(x).filter((k) => x[k] !== undefined).sort().map((k) => `${JSON.stringify(k)}:${textOf(x[k])}`).join()}}` : JSON.stringify(x ?? null));
/** The same without the times at which the devices last counted something: those alone are no news. */
export const newsOf = (state) => textOf({ ...state, parts: Object.fromEntries(Object.entries(state.parts).map(([id, p]) => [id, { ...p, u: 0 }])) });

// ---- counting

/** Adds up numbers in objects of any depth. */
function add(to, from, sign = 1) {
  for (const [k, v] of Object.entries(from ?? {})) if (typeof v === 'number') to[k] = (to[k] ?? 0) + sign * v; else if (v) add((to[k] ??= {}), v, sign);
  return to;
}
/** Whole numbers above zero; what is empty then is left out. */
function tidy(o) {
  for (const [k, v] of Object.entries(o)) if (typeof v === 'object') { tidy(v); if (!Object.keys(v).length) delete o[k]; } else if ((o[k] = Math.round(v)) <= 0) delete o[k];
  return o;
}
const counts = (o) => Object.fromEntries(COUNTS.map((k) => [k, o[k] ?? (k === 'sittings' ? 0 : {})]));

// ---- from the store to a state and back

/** `store.parts` holds what the other devices counted, so what is left of the sums is this device's own. */
export function stateOf(store, device, now = Date.now()) {
  const own = add({}, counts(store)), { [device.id]: _, ...others } = store.parts ?? {};
  for (const p of Object.values(others)) add(own, counts(p), -1);
  const at = store.at ?? {}, notes = {};
  for (const k of new Set([...Object.keys(store.notes), ...Object.keys(at).filter((k) => k.startsWith(NOTE)).map((k) => k.slice(NOTE.length))])) notes[k] = [store.notes[k] ?? null, at[NOTE + k] ?? 1];
  return {
    wiped: store.wiped ?? 0,
    facts: Object.fromEntries(Object.entries(store.facts).map(([k, f]) => [k, pack(f)])),
    notes,
    set: Object.fromEntries(SHARED.map((k) => [k, [structuredClone(store[k]) ?? null, at[k] ?? 0]])),
    parts: { ...structuredClone(others), [device.id]: { u: now, name: device.name, ...tidy(own) } },
  };
}

/** Puts a joined state into the store. */
export function apply(store, state, device) {
  if (state.wiped > (store.wiped ?? 0)) Object.assign(store, { pairs: {}, times: {} });
  store.wiped = state.wiped;
  store.facts = Object.fromEntries(Object.entries(state.facts).map(([k, f]) => [k, unpack(f)]));
  store.notes = {}; store.at = {};
  for (const [k, [text, u]] of Object.entries(state.notes)) { store.at[NOTE + k] = u; if (text !== null) store.notes[k] = text; }
  for (const k of SHARED) { const [v, u] = state.set[k] ?? [null, 0]; if (u) store.at[k] = u; if (v !== null) store[k] = structuredClone(v); else if (k === 'order') delete store.order; }
  const sum = {};
  for (const p of Object.values(state.parts)) add(sum, counts(p));
  Object.assign(store, counts(sum));
  const { [device.id]: _, ...others } = state.parts;
  store.parts = structuredClone(others);
  for (const d of Object.values(store.days)) for (const k of ['ms', 'n', 'ok', 'got', 'c', 'cr']) d[k] ??= 0;
  for (const s of Object.values(store.spent)) for (const k of ['ms', 'got']) s[k] ??= 0;
}

// ---- joining

/** What was asked more often has seen the other one, or at least more; after the same number of questions it is the newer one. So a right answer
    on a device that was offline takes nothing away from what was learned elsewhere in the meantime. */
const fact = (a, b) => ((a[N] - b[N] || a[U] - b[U] || rank(a) - rank(b) || (textOf(a) > textOf(b) ? 1 : -1)) > 0 ? a : b);
const newer = (a, b) => ((a[1] - b[1] || (textOf(a) > textOf(b) ? 1 : -1)) > 0 ? a : b);
const part = (a, b) => { const x = textOf({ ...a, u: 0 }), y = textOf({ ...b, u: 0 }); return x === y ? (a.u < b.u ? a : b) : (a.u - b.u || (x > y ? 1 : -1)) > 0 ? a : b; };

export function join(a, b) {
  const wiped = Math.max(a.wiped, b.wiped), alive = [a, b].filter((s) => s.wiped === wiped);
  const all = (what, better, states = alive) => {
    const out = {};
    for (const s of states) for (const [k, v] of Object.entries(s[what])) out[k] = Object.hasOwn(out, k) ? better(out[k], v) : v;
    return out;
  };
  return { wiped, facts: all('facts', fact), notes: all('notes', newer), set: all('set', newer, [a, b]), parts: all('parts', part) };
}
/** What this device and the uploaded state know together. */
export function meet(store, there, device, now = Date.now()) {
  const own = stateOf(store, device, now), before = there?.parts[device.id];
  if (before) own.parts[device.id].u = Math.max(now, before.u + 1);
  const all = there ? join(own, there) : own;
  all.parts[device.id] ??= { u: now, name: device.name }; // another device has deleted everything
  return all;
}

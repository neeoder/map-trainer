// Progress and settings, kept in this browser. Also turns the progress into a short code and back.
// `order` (only if it was changed): { section: [topic, ...] }.
// For the other devices: `at` when a setting or a note was changed, `wiped` when everything was deleted, `parts` what they counted, `dev` this one's name.
import { SHARED } from './sync.js';
import { asked } from './learn.js';

export const KEY = 'map-trainer';
const blank = () => ({ v: 1, lang: (globalThis.navigator?.language ?? 'en').startsWith('de') ? 'de' : 'en', minutes: 30, naming: 'auto', voice: false, on: {}, globe: { cont: true, other: false, sea: true, land: true }, lit: false, names: true, zoneNames: false, smooth: false, facts: {}, pairs: {}, times: {}, notes: {}, sittings: 0, days: {}, spent: {}, mixed: {}, at: {}, wiped: 0, parts: {} }); // and `dev`, once it is connected with others
const read = () => { try { return JSON.parse(localStorage.getItem(KEY)) ?? {}; } catch { return {}; } };

const saved = read();
export const store = Object.assign(blank(), saved, { globe: { ...blank().globe, ...saved.globe } });
export let broken = false; // true if the browser refuses to store anything

let written = '', told = () => {}, seen;
const look = () => new Map([...SHARED.map((k) => [k, JSON.stringify(store[k])]), ...Object.entries(store.notes).map(([k, n]) => [`n:${k}`, n])]);
seen = look();
const write = () => { const text = JSON.stringify(store); if (text === written && !broken) return false; try { localStorage.setItem(KEY, text); written = text; broken = false; } catch { broken = true; } return true; };
export function save() {
  const now = look();
  for (const k of new Set([...now.keys(), ...seen.keys()])) if (now.get(k) !== seen.get(k)) store.at[k] = Math.max(Date.now(), (store.at[k] ?? 0) + 1); // later than the change before it, even if that came from a device whose clock is fast
  seen = now;
  if (write()) told();
}
/** Tells `f` whenever something was changed on this device. */
export const watch = (f) => { told = f; };
/** Puts in what another device did, so nothing of it counts as changed here. */
export function settle(f) { f(store); seen = look(); write(); }
/** Another tab of this browser has saved something. */
export function reread() { const other = read(); delete store.order; Object.assign(store, blank(), other); seen = look(); written = JSON.stringify(store); }
export function reset() {
  Object.assign(store, { facts: {}, pairs: {}, times: {}, notes: {}, sittings: 0, days: {}, spent: {}, mixed: {}, parts: {}, wiped: Math.max(Date.now(), store.wiped + 1) });
  save();
}

// ---- transfer code: four bits for every fact, then the own memory hooks

const pack = (f) => (!f?.s ? 0 : f.s === 1 ? 1 + Math.min(2, f.ok) : f.k ? 8 + Math.min(1, f.r) : 4 + Math.min(3, f.r));
const unpack = (n, t) => (!n ? null : n < 4 ? { s: 1, ok: n - 1, r: 0, t, m: 0, k: 0 } : n < 8 ? { s: 2, ok: 3, r: n - 4, t, m: 0, k: 0 } : { s: 2, ok: 3, r: n - 8, t, m: 0, k: 1 });
const rank = (f) => (!f?.s ? 0 : f.s === 1 ? 1 + f.ok : 10 + f.r * (f.k ? 3 : 1));
const sorted = (t) => [...t.items].sort();
const hash = (list) => { let h = 7; for (const c of list.join()) h = (h * 31 + c.charCodeAt(0)) & 0xffff; return h; };
export const stream = async (bytes, S) => new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(S)).arrayBuffer());
export const toText = (b) => btoa(Array.from(b, (x) => String.fromCharCode(x)).join('')).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
export const toBytes = (s) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));

export async function encode(topics, facts, notes = {}) {
  const out = [2], used = topics.filter((t) => t.items.some((i) => facts[`${t.id}:${i}`]?.s));
  out.push(used.length);
  for (const t of used) {
    const items = sorted(t), fs = items.map((i) => facts[`${t.id}:${i}`]), hours = Math.floor(Math.max(...fs.map((f) => f?.t ?? 0)) / 3600e3), h = hash(items);
    out.push(t.id.length, ...[...t.id].map((c) => c.charCodeAt(0)), h >> 8, h & 255, hours >> 16, (hours >> 8) & 255, hours & 255, items.length >> 8, items.length & 255);
    for (let i = 0; i < fs.length; i += 2) out.push((pack(fs[i]) << 4) | pack(fs[i + 1]));
  }
  if (Object.keys(notes).length) out.push(...new TextEncoder().encode(JSON.stringify(notes)));
  return toText(await stream(new Uint8Array(out), new CompressionStream('deflate-raw')));
}

export async function decode(topics, code) {
  const b = await stream(toBytes(code.trim()), new DecompressionStream('deflate-raw'));
  if (b[0] !== 2) throw new Error('unknown version');
  const facts = {};
  let p = 2, skipped = 0;
  for (let n = 0; n < b[1]; n++) {
    const id = String.fromCharCode(...b.slice(p + 1, p + 1 + b[p])); p += 1 + b[p];
    const h = (b[p] << 8) | b[p + 1], t = ((b[p + 2] << 16) | (b[p + 3] << 8) | b[p + 4]) * 3600e3, size = Math.ceil(((b[p + 5] << 8) | b[p + 6]) / 2); p += 7;
    const topic = topics.find((x) => x.id === id), items = topic && sorted(topic);
    if (!items || hash(items) !== h) { skipped++; p += size; continue; } // a topic from another version
    items.forEach((item, i) => { const f = unpack(i % 2 ? b[p + (i >> 1)] & 15 : b[p + (i >> 1)] >> 4, t); if (f) facts[`${id}:${item}`] = f; });
    p += size;
  }
  const rest = new TextDecoder().decode(b.slice(p));
  return { facts, notes: rest ? JSON.parse(rest) : {}, skipped };
}

/** Takes over whatever is further along; nothing is lost on either side. */
export function merge(own, other) {
  let better = 0;
  for (const [k, f] of Object.entries(other.facts)) if (rank(f) > rank(own.facts[k])) { own.facts[k] = { ...f, m: own.facts[k]?.m ?? 0, n: asked(own.facts[k]) + 1, u: Date.now() }; better++; }
  for (const [k, n] of Object.entries(other.notes ?? {})) if (!own.notes[k] && typeof n === 'string') own.notes[k] = n.slice(0, 140);
  return better;
}

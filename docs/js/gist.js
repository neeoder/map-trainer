// Keeps this device and the others up to date over a gist, a small note in the learner's own GitHub account. No screen code in here.
//
// The key that GitHub gives out for this can only write gists. It stays on the connected devices, under a name of its own and never in a backup link.
// A second device gets it by a code that works once: the key lies encrypted in a second gist for at most ten minutes, the code only holds what opens it.
import { store, save, settle, watch, reread, KEY as STORE, stream, toText, toBytes } from './store.js';
import { SHARED, apply, meet, textOf, newsOf } from './sync.js';

const API = 'https://api.github.com', FILE = 'map-trainer.json', ONCE = 'map-trainer-device.txt', KEY = 'map-trainer-sync', VERSION = 1;
const IS_KEY = /^(github_pat|gh[a-z])_\w{20,}$/, MINUTE = 60e3, TEN = 10 * MINUTE;
export const NEW_KEY = `https://github.com/settings/personal-access-tokens/new?${new URLSearchParams({ name: 'Map Trainer', description: 'Lets Map Trainer keep my learning progress in a gist, for all my devices.', expires_in: 'none', gists: 'write' })}`;
export const ALL_KEYS = 'https://github.com/settings/personal-access-tokens';

/** `kind`: offline, later (GitHub is busy), key (not valid any more), rights (the key may not write gists), gone (the gist was deleted),
    version (written by a newer version of this site), form (this is no key), code (the code for a new device is damaged) */
export class Trouble extends Error { constructor(kind, why = kind) { super(why); this.kind = kind; } }

const read = () => { try { return JSON.parse(localStorage.getItem(KEY)); } catch { return null; } };
let link = read(); // { key, gist, url, owner, last: time, error: kind, once: { id, until } }
let running = null, there = null, readAt = 0, ready = null, timer = 0, changes = 0, sent = 0; // there: what GitHub has, as far as this page knows; sent: how many of the changes here it contains
let page = { busy: () => false, news: () => {}, told: () => {} };
const keep = () => { try { if (link) localStorage.setItem(KEY, JSON.stringify(link)); else localStorage.removeItem(KEY); } catch { /* then it only lasts as long as the page */ } };

export const linked = () => link;
export const syncing = () => running;
/** The other devices, the last one used first. */
export const others = () => Object.values(store.parts).sort((a, b) => b.u - a.u);
const me = () => { if (!store.dev) settle((s) => { s.dev = toText(crypto.getRandomValues(new Uint8Array(6))); }); return { id: store.dev, name: /Android|iPhone|iPad|Mobile/.test(navigator.userAgent) ? 'phone' : 'pc' }; };

// ---- GitHub

async function call(path, { key = link?.key, method = 'GET', body, last = false } = {}) {
  let r;
  try {
    r = await fetch(API + path, { method, body: body && JSON.stringify(body), keepalive: last, cache: 'no-cache', signal: AbortSignal.timeout(20000), headers: { Accept: 'application/vnd.github+json', ...(key && { Authorization: `Bearer ${key}` }) } });
  } catch (e) { throw new Trouble('offline', e.message); }
  if (r.ok) return r.status === 204 ? null : r.json().catch((e) => { throw new Trouble('offline', e.message); });
  const { status: s } = r, wait = r.headers.get('x-ratelimit-remaining') === '0' || r.headers.has('retry-after');
  throw new Trouble(s === 401 ? 'key' : s === 429 || s === 409 || s >= 500 || (s === 403 && wait) ? 'later' : s === 403 || (s === 404 && method === 'POST') ? 'rights' : s === 404 ? 'gone' : 'later', `${method} ${path}: ${s}`);
}

const file = async (state) => JSON.stringify({ app: 'Map Trainer', about: 'Learning progress. Written by the site, please do not edit.', version: VERSION, saved: new Date().toISOString(), data: toText(await stream(new TextEncoder().encode(JSON.stringify(state)), new CompressionStream('deflate-raw'))) });
const upload = (content, last) => call(`/gists/${link.gist}`, { method: 'PATCH', body: { files: { [FILE]: { content } } }, last });

async function download() {
  const f = (await call(`/gists/${link.gist}`)).files?.[FILE];
  if (!f) return null;
  const text = f.truncated ? await fetch(f.raw_url).then((r) => r.text()).catch((e) => { throw new Trouble('offline', e.message); }) : f.content;
  let box; try { box = JSON.parse(text); } catch { return null; } // damaged: this device writes it anew, and GitHub keeps the old versions
  if (box?.version > VERSION) throw new Trouble('version');
  try { const s = JSON.parse(new TextDecoder().decode(await stream(toBytes(box.data), new DecompressionStream('deflate-raw')))); return s.facts && s.parts && s.set && s.notes ? s : null; } catch { return null; }
}

// ---- keeping up to date

/** Fetches, joins, and uploads if that made something new. During a sitting what comes in waits until it is over. */
export function sync() { return link ? (running ??= once().finally(() => { running = null; })) : Promise.resolve(); }
async function once() {
  const mine = link;
  let news = false;
  clearTimeout(timer);
  try {
    const got = await download();
    if (link !== mine) return;
    save(); // whatever was changed here gets its time
    const at = changes, own = meet(store, null, me()), all = meet(store, got, me()); // read and put in without a pause, so that no answer falls in between
    there = got; readAt = Date.now(); ready = null;
    if (newsOf(all) !== newsOf(own) && !page.busy()) { settle((s) => apply(s, all, me())); news = true; }
    if (!got || textOf(all) !== textOf(got)) { await upload(await file(all)); if (link !== mine) return; there = all; }
    sent = at; link.last = Date.now(); delete link.error;
    if (changes === sent) clearTimeout(timer);
  } catch (e) {
    if (link !== mine) return;
    link.error = e.kind ?? 'later'; if (!e.kind) console.error(e);
  }
  keep();
  if (news) page.news();
  page.told();
}

/** Packs everything while there is time, because a page that is being closed can only send what lies ready. */
async function prepare() { const at = changes, all = meet(store, there, me()), content = await file(all); if (at === changes) ready = { at, all, content }; }
function leave() {
  if (!link || changes === sent || stuck()) return;
  if (ready?.at !== changes || ready.content.length > 60000 || Date.now() - readAt > 5 * MINUTE) return sync();
  const { at, all, content } = ready;
  upload(content, true).then(() => { sent = at; there = all; }, () => {});
}
/** Only the learner can do something about these. */
export const stuck = () => ['key', 'rights', 'gone', 'version'].includes(link?.error);
const auto = () => { if (link && !stuck()) sync(); };

/** `busy`: is a sitting going on? `news`: another device knew more, and it is in the store now. `told`: there may be something new to say about the sync itself. */
export function begin(p) {
  page = { ...page, ...p };
  watch(() => {
    const at = ++changes; clearTimeout(timer);
    if (!link || stuck()) return;
    timer = setTimeout(async () => { await prepare(); if (at === changes && (!page.busy() || Date.now() - readAt > 2 * MINUTE)) timer = setTimeout(sync, 2500); }, 800);
  });
  document.addEventListener('visibilitychange', () => { if (document.hidden) leave(); else if (Date.now() - readAt > 15e3) auto(); });
  addEventListener('online', auto);
  addEventListener('storage', (e) => { if (e.key === KEY) { link = read(); page.told(); } if (e.key === STORE && e.newValue && !page.busy()) { reread(); page.news(); } }); // another tab
  setInterval(() => { if (!document.hidden) { page.told(); if (!page.busy() && Date.now() - readAt > 5 * MINUTE) auto(); } }, 30e3);
  if (link?.once) withdraw();
  if (link) sync();
}

// ---- connecting

/** With a key of GitHub: takes the gist this device knows or one that is already there, or makes one. */
export async function connect(key) {
  key = key.trim();
  if (!IS_KEY.test(key)) throw new Trouble('form');
  const mine = link?.gist && await call(`/gists/${link.gist}`, { key }).catch((e) => { if (e.kind !== 'gone') throw e; });
  const old = mine || (await call('/gists?per_page=100', { key })).filter((g) => g.files?.[FILE]).sort((a, b) => (a.created_at < b.created_at ? -1 : 1))[0];
  if (!old) settle((s) => { for (const k of SHARED) s.at[k] ??= Date.now(); }); // the settings of the first device are the ones that count
  const g = old ?? await call('/gists', { key, method: 'POST', body: { description: 'Map Trainer: my learning progress', public: false, files: { [FILE]: { content: await file(meet(store, null, me())) } } } });
  link = { key, gist: g.id, url: g.html_url, owner: g.owner?.login ?? '' }; keep();
  await running; await sync();
}
/** On this device only. The gist and the key stay as they are. */
export async function disconnect() { await withdraw(); link = null; there = null; keep(); }

const lock = (secret, use) => crypto.subtle.importKey('raw', secret, 'AES-GCM', false, [use]);
/** What the code for one more device says. It works once and for ten minutes. */
export async function invite() {
  await withdraw();
  const secret = crypto.getRandomValues(new Uint8Array(16)), iv = crypto.getRandomValues(new Uint8Array(12)), { key, gist, url, owner } = link;
  const box = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await lock(secret, 'encrypt'), new TextEncoder().encode(JSON.stringify({ key, gist, url, owner }))));
  const g = await call('/gists', { method: 'POST', body: { description: 'Map Trainer: connects one more device, then it is deleted', public: false, files: { [ONCE]: { content: toText([...iv, ...box]) } } } });
  link.once = { id: g.id, until: Date.now() + TEN }; keep();
  return `${g.owner?.login || owner}.${g.id}.${toText(secret)}`;
}
/** Has the other device used the code? Then the second gist is gone. */
export async function used() {
  if (!link?.once) return true;
  try { await call(`/gists/${link.once.id}`); return false; } catch (e) { if (e.kind !== 'gone') return false; delete link.once; keep(); return true; }
}
export async function withdraw() {
  const id = link?.once?.id;
  if (!id) return;
  try { await call(`/gists/${id}`, { method: 'DELETE' }); } catch (e) { if (e.kind !== 'gone') return; }
  delete link?.once; keep();
}
/** The other side of it. */
export async function accept(code) {
  const [owner, id, secret] = code.split('.');
  if (!/^[\w-]+$/.test(owner) || !/^[0-9a-f]{10,}$/.test(id ?? '') || !secret) throw new Trouble('code');
  let text, data;
  try { text = (await call(`/gists/${id}`, { key: null })).files[ONCE].content; }
  catch (e) { // without a key GitHub answers only 60 times an hour, and on the phone many people share that
    if (e.kind === 'gone' || e.kind === 'offline') throw e;
    const r = await fetch(`https://gist.githubusercontent.com/${owner}/${id}/raw/${ONCE}`).catch((x) => { throw new Trouble('offline', x.message); });
    if (!r.ok) throw new Trouble(r.status === 404 ? 'gone' : 'later');
    text = await r.text();
  }
  try { const b = toBytes(text.trim()); data = JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b.slice(0, 12) }, await lock(toBytes(secret), 'decrypt'), b.slice(12)))); } catch { throw new Trouble('code'); }
  if (!IS_KEY.test(data.key) || !/^[0-9a-f]{10,}$/.test(data.gist) || !/^https:\/\/gist\.github\.com\/[\w/-]+$/.test(data.url)) throw new Trouble('code');
  link = { key: data.key, gist: data.gist, url: data.url, owner: String(data.owner) }; there = null; keep();
  await running; await sync();
  await call(`/gists/${id}`, { method: 'DELETE' }).catch(() => {}); // if that fails, the other device does it
}

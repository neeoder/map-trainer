// node tools/test-link.mjs: progress to link and back, also between two versions of the site
import { encode, decode, merge } from '../docs/js/store.js';

const topic = (id, n, from = 0) => ({ id, items: Array.from({ length: n }, (_, i) => `${id}${i + from}`) });
const topics = [topic('place', 197), topic('st-DE', 16), topic('x', 1), topic('big', 999)], facts = {}, now = 1798169729000;
for (const t of topics) for (const i of t.items) { const r = Math.random(); if (r < 0.2) continue; facts[`${t.id}:${i}`] = r < 0.5 ? { s: 1, ok: Math.random() * 3 | 0, r: 0, t: now } : r < 0.8 ? { s: 2, ok: 3, r: Math.random() * 4 | 0, k: 0, t: now } : { s: 2, ok: 3, r: Math.random() * 2 | 0, k: 1, t: now }; }
const notes = { 'place:place3': 'Ü ß „Hügel“ 🗺' }, code = await encode(topics, facts, notes);
const key = (f) => [f.s, f.s === 1 ? f.ok : 3, f.r, f.k ?? 0].join(), check = (what, ok) => { console.log(ok ? 'ok    ' : 'FAILED', what); if (!ok) process.exitCode = 1; };
const same = await decode(topics, code);
check('same version: every fact and note', Object.keys(facts).length === Object.keys(same.facts).length && Object.entries(facts).every(([k, f]) => key(f) === key(same.facts[k])) && same.notes['place:place3'] === notes['place:place3'] && same.skipped === 0);
check('time is kept to the hour', Object.values(same.facts).every((f) => Math.abs(f.t - now) < 3600e3));
const old = await decode(topics.filter((t) => t.id !== 'st-DE'), code);
check('a topic this version does not know is skipped, the rest arrives', old.skipped === 1 && Object.keys(old.facts).length === Object.keys(facts).filter((k) => !k.startsWith('st-DE')).length && old.notes['place:place3'] === notes['place:place3']);
const changed = await decode([topic('place', 197), topic('st-DE', 17), topic('x', 1), topic('big', 999)], code);
check('a topic whose list changed is skipped, the rest arrives', changed.skipped === 1 && Object.keys(changed.facts).length === Object.keys(old.facts).length);
const own = { facts: {}, notes: {} }; check('merge takes everything', merge(own, same) === Object.keys(facts).length && merge(own, same) === 0);
let threw = 0; for (const bad of ['', 'abc', code.slice(0, 40), code.slice(5)]) try { await decode(topics, bad); } catch { threw++; }
check(`damaged codes are refused (${threw} of 4)`, threw === 4);
console.log('code length', code.length);

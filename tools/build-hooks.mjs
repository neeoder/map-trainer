// Memory hints: docs/data/hooks.json, as { "place:FR": [English, German], "cap:FR": ..., "flag:FR": ..., "st-DE:DE-BY": ..., "sc-DE:DE-BY": ... }.
// Usage: node build-hooks.mjs
import fs from 'node:fs';
import { COUNTRIES, STATES } from './content/hooks.mjs';
import { EXTRA_HINTS } from './content/hooks-extra.mjs';
import { FLAG_HINTS } from './content/hooks-flags.mjs';

const out = {}, places = JSON.parse(fs.readFileSync(new URL('../docs/data/places.json', import.meta.url)));
let failed = 0;
const fail = (text) => { failed++; console.log(`FAILED  ${text}`); };
const put = (key, en, de) => {
  if (!en || !de) return fail(`${key}: a language is missing`);
  if (out[key]) return fail(`${key}: twice`);
  if (en.length > 125 || de.length > 135) console.log(`long    ${key}: ${en.length} / ${de.length}`);
  out[key] = [en, de];
};
const TOPIC = { p: 'place', c: 'cap', f: 'flag' };
let id = null;
for (const line of COUNTRIES.split('\n').map((l) => l.trim()).filter(Boolean)) {
  if (/^[A-Z]{2}$/.test(line)) { id = line; if (!places.countries[id]) fail(`${id}: unknown country`); continue; }
  const [en, de] = line.slice(2).split(' | ');
  if (!TOPIC[line[0]] || line[1] !== ' ') fail(`${id}: ${line}`); else put(`${TOPIC[line[0]]}:${id}`, en, de);
}
for (const line of STATES.split('\n').map((l) => l.trim()).filter(Boolean)) {
  const [code, en, de, capEn, capDe] = line.split(' | '), c = code.slice(0, 2);
  if (!places.states[c]?.items.some((i) => i.id === code)) { fail(`${code}: unknown state`); continue; }
  put(`st-${c}:${code}`, en, de);
  if (capEn) put(`sc-${c}:${code}`, capEn, capDe);
}
for (const line of FLAG_HINTS.split('\n').map((l) => l.trim()).filter(Boolean)) {
  const [code, en, de, more] = line.split(' | '), c = code.slice(0, 2);
  if (more || !places.states[c]?.items.some((i) => i.id === code && !i.skip)) fail(`flag ${line}`); else put(`fl-${c}:${code}`, en, de);
}
for (const c of ['DE', 'US']) for (const i of places.states[c].items) if (!i.skip && !out[`fl-${c}:${i.id}`]) fail(`fl-${c}:${i.id} has no hint`);
const extras = JSON.parse(fs.readFileSync(new URL('../docs/data/extras.json', import.meta.url)));
let topic = null;
for (const line of EXTRA_HINTS.split('\n').map((l) => l.trim()).filter(Boolean)) {
  const head = /^\[(\w+)\]$/.exec(line);
  if (head) { topic = extras.find((t) => t.id === head[1]); if (!topic) fail(`${line}: unknown topic`); continue; }
  const [item, en, de, more] = line.split(' | ');
  if (more || !topic?.things[item]) fail(`${topic?.id}: ${line}`); else put(`${topic.id}:${item}`, en, de);
}
for (const t of extras) for (const i of t.groups.flatMap((g) => g.items)) if (!out[`${t.id}:${i}`]) fail(`${t.id}:${i} has no hint`);
for (const c of places.groups.flatMap((g) => g.items)) for (const t of Object.values(TOPIC)) if (!out[`${t}:${c}`]) fail(`${t}:${c} has no hint`);
for (const [c, s] of Object.entries(places.states)) for (const i of s.items) if (!i.skip && !out[`st-${c}:${i.id}`]) fail(`st-${c}:${i.id} has no hint`);
fs.writeFileSync(new URL('../docs/data/hooks.json', import.meta.url), JSON.stringify(out));
console.log(`hooks.json: ${Object.keys(out).length} hints, ${(fs.statSync(new URL('../docs/data/hooks.json', import.meta.url)).size / 1024).toFixed(0)} KB, ${failed} failed`);
process.exit(failed ? 1 : 0);

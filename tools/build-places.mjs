// Collects names, groups, capitals and flags into docs/data/places.json and docs/data/flags.json.
import fs from 'node:fs';
import { parseCountries, GROUPS, CAPITAL_NOTES } from './content/countries.mjs';
import { STATE_VIEWS, STATE_KIND, NOT_ASKED, stateItems, stateGroups } from './content/states.mjs';
import { countryFeatures, read } from './build-maps.mjs';
import { flagSvg } from './content/flags.mjs';

const OUT = new URL('../docs/data/', import.meta.url);
const countries = parseCountries();
const feats = countryFeatures();
const size = new Map();
for (const f of read('ne_10m_admin_0_countries_deu')) { const q = f.properties; const id = q.ISO_A2_EH !== '-99' ? q.ISO_A2_EH : q.ISO_A2; size.set(id, Math.max(size.get(id) ?? 0, Number(q.POP_EST) || 0)); }

const tidy = (o) => Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined && !(Array.isArray(v) && !v.length)));
const out = { groups: [], countries: {}, territories: {}, states: {} };
for (const g of GROUPS) {
  const items = countries.filter((c) => c.group === g.id).sort((a, b) => size.get(b.id) - size.get(a.id)).map((c) => c.id);
  out.groups.push({ id: g.id, view: g.view, en: g.en, de: g.de, items });
}
for (const c of countries) out.countries[c.id] = tidy({ en: c.en, de: c.de, alt: c.alt, cap: [c.capEn, c.capDe], capAlt: c.capAlt, note: CAPITAL_NOTES[c.id] });
for (const f of feats) if (!f.own && !out.territories[f.id]) out.territories[f.id] = { en: f.names[0], de: f.names[1], of: countries.find((c) => c.en === f.of || (f.of === 'United States of America' && c.id === 'US'))?.id };
for (const id of Object.keys(STATE_VIEWS)) {
  const list = stateItems(id, read).sort((a, b) => (b.area ?? 0) - (a.area ?? 0));
  const groups = stateGroups(id), grouped = groups?.flatMap((g) => g.items) ?? [];
  if (groups) for (const s of list) if (!NOT_ASKED.has(s.id) && grouped.filter((i) => i === s.id).length !== 1) console.log(`${s.id} ${s.en} is in ${grouped.filter((i) => i === s.id).length} groups`);
  if (groups && grouped.some((i) => !list.some((s) => s.id === i))) console.log(`${id}: unknown code in a group`);
  out.states[id] = { kind: STATE_KIND[id], groups, items: list.map((s) => tidy({ id: s.id, en: s.en, de: s.de, alt: s.alt, cap: s.capEn ? [s.capEn, s.capDe] : undefined, skip: NOT_ASKED.has(s.id) || undefined })) };
}
fs.writeFileSync(new URL('places.json', OUT), JSON.stringify(out));
const flags = Object.fromEntries(countries.map((c) => [c.id, flagSvg(c.id)]));
fs.writeFileSync(new URL('flags.json', OUT), JSON.stringify(flags));
const kb = (n) => (fs.statSync(new URL(n, OUT)).size / 1024).toFixed(0) + ' KB';
console.log(`places.json ${kb('places.json')}: ${countries.length} countries, ${Object.keys(out.territories).length} territories, ${Object.values(out.states).map((s) => s.items.filter((i) => !i.skip).length).join('+')} states; flags.json ${kb('flags.json')}`);

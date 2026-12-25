// Compares the hand-written names with two other sources: the map data and Wikidata.
// Usage: node check-names.mjs [map|wikidata|geometry]
// It prints differences only. A difference is not always a mistake (everyday vs. official names).
import { geoContains } from 'd3-geo';
import { parseCountries } from './content/countries.mjs';
import { STATE_VIEWS, STATE_CAPITALS, stateItems } from './content/states.mjs';
import { read, countryFeatures, capitals } from './build-maps.mjs';

const plain = (s) => (s ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/ß/g, 'ss').replace(/\bst\b\.?|\bsankt\b/g, 'saint').replace(/^the /, '').replace(/[^a-z0-9]/g, '');
const same = (a, list) => list.some((b) => plain(a) === plain(b));
const part = process.argv[2];
const countries = parseCountries();

if (!part || part === 'map') {
  const byId = new Map(countryFeatures().map((f) => [f.id, f]));
  for (const c of countries) {
    const [en, de] = byId.get(c.id).names;
    if (!same(en, [c.en, ...c.alt])) console.log(`map  ${c.id} en: ours "${c.en}", theirs "${en}"`);
    if (!same(de, [c.de, ...c.alt])) console.log(`map  ${c.id} de: ours "${c.de}", theirs "${de}"`);
  }
  const caps = read('ne_10m_populated_places').map((f) => f.properties).filter((q) => q.FEATURECLA === 'Admin-0 capital');
  for (const c of countries) {
    const theirs = caps.filter((q) => q.ISO_A2 === c.id);
    if (theirs.length && !theirs.some((q) => same(q.NAME_EN, [c.capEn, ...c.capAlt]) && same(q.NAME_DE, [c.capDe, ...c.capAlt]))) console.log(`map  ${c.id} capital: ours "${c.capEn}/${c.capDe}", theirs ${theirs.map((q) => `"${q.NAME_EN}/${q.NAME_DE}"`).join(', ')}`);
  }
}

if (!part || part === 'wikidata') {
  const q = async (query) => {
    const r = await fetch('https://query.wikidata.org/sparql', { method: 'POST', headers: { accept: 'application/sparql-results+json', 'content-type': 'application/x-www-form-urlencoded', 'user-agent': 'map-trainer-name-check/1.0' }, body: 'query=' + encodeURIComponent(query), signal: AbortSignal.timeout(30000) });
    if (!r.ok) throw new Error(`Wikidata answered ${r.status}`);
    return (await r.json()).results.bindings;
  };
  // small batches at the same time: one big query runs into Wikidata's time limit
  const label = (v, l) => `?${v[0]} rdfs:label ?${v[1]} . FILTER(LANG(?${v[1]})="${l}")`;
  const batch = (list, prop) => q(`SELECT ?iso ?en ?de ?capEn ?capDe WHERE { VALUES ?iso { ${list.map((c) => `"${c}"`).join(' ')} } ?c wdt:${prop} ?iso . OPTIONAL { ?c wdt:P36 ?k . ${label(['k', 'capEn'], 'en')} ${label(['k', 'capDe'], 'de')} } ${label(['c', 'en'], 'en')} ${label(['c', 'de'], 'de')} }`);
  const cut = (list, n) => Array.from({ length: Math.ceil(list.length / n) }, (_, i) => list.slice(i * n, i * n + n));
  const [rows, st] = (await Promise.all([
    Promise.all(cut(countries.map((c) => c.id), 50).map((l) => batch(l, 'P297'))),
    Promise.all(cut(Object.keys(STATE_CAPITALS), 33).map((l) => batch(l, 'P300'))),
  ])).map((x) => x.flat());
  const group = (r) => { const m = new Map(); for (const x of r) { const k = x.iso.value; if (!m.has(k)) m.set(k, []); m.get(k).push(Object.fromEntries(Object.entries(x).map(([a, b]) => [a, b.value]))); } return m; };
  const w = group(rows), ws = group(st);
  console.log(`wikidata: ${w.size} of ${countries.length} countries, ${ws.size} of ${Object.keys(STATE_CAPITALS).length} state capitals found`);
  for (const c of countries) {
    const t = w.get(c.id);
    if (!t) { console.log(`wiki ${c.id}: not found`); continue; }
    if (!t.some((x) => same(x.en, [c.en, ...c.alt]))) console.log(`wiki ${c.id} en: ours "${c.en}", theirs "${t[0].en}"`);
    if (!t.some((x) => same(x.de, [c.de, ...c.alt]))) console.log(`wiki ${c.id} de: ours "${c.de}", theirs "${t[0].de}"`);
    if (!t.some((x) => same(x.capEn, [c.capEn, ...c.capAlt]))) console.log(`wiki ${c.id} capital en: ours "${c.capEn}", theirs ${[...new Set(t.map((x) => x.capEn))].join(' / ')}`);
    if (!t.some((x) => same(x.capDe, [c.capDe, ...c.capAlt]))) console.log(`wiki ${c.id} capital de: ours "${c.capDe}", theirs ${[...new Set(t.map((x) => x.capDe))].join(' / ')}`);
  }
  for (const [id, cap] of Object.entries(STATE_CAPITALS)) {
    const [en, de = en] = cap.split('/'), t = ws.get(id);
    if (!t) console.log(`wiki ${id}: not found`);
    else if (!t.some((x) => same(x.capEn, [en]) && same(x.capDe, [de]))) console.log(`wiki ${id} capital: ours "${cap}", theirs ${t.map((x) => `${x.capEn}/${x.capDe}`).join(', ')}`);
  }
}

if (!part || part === 'geometry') {
  // every capital must lie inside its own country, every state capital inside its state
  const feats = countryFeatures(), caps = capitals();
  const shape = (id) => ({ type: 'MultiPolygon', coordinates: feats.filter((f) => f.id === id).flatMap((f) => (f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates)) });
  const near = (g, [x, y]) => [0, 0.05, 0.12].some((d) => [[0, 0], [d, 0], [-d, 0], [0, d], [0, -d]].some(([a, b]) => geoContains(g, [x + a, y + b])));
  for (const c of countries) if (!caps.get(c.id)) console.log(`geo  ${c.id}: capital has no position`); else if (!near(shape(c.id), caps.get(c.id))) console.log(`geo  ${c.id}: ${c.capEn} is not inside the country`);
  const at = (x, y) => feats.filter((f) => geoContains(f.geometry, [x, y])).map((f) => f.id).join('+') || 'none';
  console.log(`geo  Crimea: ${at(34.1, 45.2)}, Pristina: ${at(21.17, 42.66)}, Somaliland: ${at(44.5, 9.8)}, Northern Cyprus: ${at(33.4, 35.3)}, Western Sahara: ${at(-13, 24.5)}, Golan: ${at(35.8, 33)}, Kashmir (Srinagar): ${at(74.8, 34.1)}, Taiwan: ${at(121, 24)}`);
  for (const v of ['DE', 'US']) for (const s of stateItems(v, read)) if (s.capEn && !(s.capital && near(s.geometry, s.capital))) console.log(`geo  ${s.id}: ${s.capEn} is not inside the state`);
  for (const lang of ['en', 'de']) {
    const seen = new Map();
    for (const c of countries) { const k = plain(c[lang]); if (seen.has(k)) console.log(`geo  same name twice: ${c[lang]}`); seen.set(k, 1); }
    for (const v of Object.keys(STATE_VIEWS)) for (const s of stateItems(v, read)) if (!s[lang] || !s.label.every(Number.isFinite)) console.log(`geo  ${s.id}: name or label point missing`);
  }
  console.log('geo  done');
}

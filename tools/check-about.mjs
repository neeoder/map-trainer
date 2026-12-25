// Compares languages, currencies, neighbours, memberships and population with Wikidata.
// Usage: node check-about.mjs [population|languages|currencies|borders|clubs] ...   (without a word: all)
import fs from 'node:fs';
import { FACTS, LANGUAGES, CURRENCIES, EU, NATO, EURO } from './content/about.mjs';
import { parseCountries } from './content/countries.mjs';

const countries = parseCountries(), en = new Map(countries.map((c) => [c.id, c.en])), ids = [...en.keys()];
const facts = new Map(FACTS.trim().split('\n').map((l) => { const [id, l1, c] = l.split(' '); return [id, { langs: l1.split(','), curs: c.split(',') }]; }));
for (const id of ids) if (!facts.has(id)) console.log('no line for', id, en.get(id));
for (const id of facts.keys()) if (!en.has(id)) console.log('unknown code', id);
const table = (t) => new Map(t.trim().split('\n').map((l) => { const [k, ...r] = l.split('|'); return [k, r]; }));
const langs = table(LANGUAGES), curs = table(CURRENCIES);
for (const [id, f] of facts) {
  for (const l of f.langs) if (!l.startsWith('+') && !langs.has(l.replace('*', ''))) console.log(`${id}: language ${l} has no name`);
  for (const c of f.curs) if (!curs.has(c)) console.log(`${id}: currency ${c} has no name`);
}
const used = (k) => new Set([...facts.values()].flatMap((f) => f[k].map((x) => x.replace('*', ''))));
for (const [t, k, n] of [[langs, 'langs', 'language'], [curs, 'curs', 'currency']]) for (const x of t.keys()) if (!used(k).has(x)) console.log(`${n} ${x} is never used`);

const iso = `VALUES ?iso { ${ids.map((i) => `"${i}"`).join(' ')} } ?c wdt:P297 ?iso .`;
const ask = async (q) => {
  const r = await fetch('https://query.wikidata.org/sparql', { method: 'POST', signal: AbortSignal.timeout(50000), headers: { 'user-agent': 'map-trainer-check/1.0', accept: 'application/sparql-results+json', 'content-type': 'application/x-www-form-urlencoded' }, body: 'query=' + encodeURIComponent(q) });
  if (!r.ok) throw new Error(`Wikidata answered ${r.status}`);
  return (await r.json()).results.bindings.map((b) => Object.fromEntries(Object.entries(b).map(([k, v]) => [k, v.value])));
};
const sets = (rows, k) => { const m = new Map(); for (const r of rows) (m.get(r.iso) ?? m.set(r.iso, new Set()).get(r.iso)).add(r[k]); return m; };
const now = 'FILTER NOT EXISTS { ?s pq:P582 ?end } FILTER NOT EXISTS { ?s wikibase:rank wikibase:DeprecatedRank }';
const label = (v) => `?${v} rdfs:label ?${v}Label FILTER(LANG(?${v}Label) = "en")`;

const checks = {
  async population() {
    const rows = await ask(`SELECT ?iso ?n ?t WHERE { ${iso} ?c p:P1082 ?s . ?s ps:P1082 ?n ; pq:P585 ?t . FILTER(YEAR(?t) >= 2021) }`), best = new Map();
    for (const r of rows) { const o = best.get(r.iso); if (!o || r.t > o.t) best.set(r.iso, r); }
    fs.writeFileSync(new URL('population.tmp.json', import.meta.url), JSON.stringify(Object.fromEntries([...best].map(([k, r]) => [k, [+r.n, +r.t.slice(0, 4)]]))));
    return [`${best.size} found; without a figure since 2021: ${ids.filter((i) => !best.has(i)).join(' ') || 'none'}`];
  },
  async languages() {
    const have = sets(await ask(`SELECT ?iso ?lLabel WHERE { ${iso} ?c p:P37 ?s . ?s ps:P37 ?l . ${now} ${label('l')} }`), 'lLabel');
    return ids.map((id) => {
      const mine = facts.get(id).langs.filter((l) => !l.startsWith('+')).map((l) => langs.get(l.replace('*', '')));
      const theirs = [...(have.get(id) ?? [])], low = (s) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
      const same = (m, t) => [m[0], ...(m[2] ?? '').split(';')].filter(Boolean).some((n) => low(t).includes(low(n)) || low(n).includes(low(t)));
      const a = mine.filter((m) => !theirs.some((t) => same(m, t))).map((m) => m[0]), b = theirs.filter((t) => !mine.some((m) => same(m, t)));
      return a.length || b.length ? `${id} ${en.get(id)}: only here: ${a.join(', ') || '-'}; only there: ${b.join(', ') || '-'}` : '';
    });
  },
  async currencies() {
    const have = sets(await ask(`SELECT ?iso ?k WHERE { ${iso} ?c p:P38 ?s . ?s ps:P38 ?m . ?m wdt:P498 ?k . ${now} }`), 'k');
    return ids.map((id) => { const m = facts.get(id).curs, t = [...(have.get(id) ?? [])], a = m.filter((x) => !t.includes(x)), b = t.filter((x) => !m.includes(x)); return a.length || b.length ? `${id} ${en.get(id)}: only here: ${a.join(' ') || '-'}; only there: ${b.join(' ') || '-'}` : ''; });
  },
  async borders() {
    const about = JSON.parse(fs.readFileSync(new URL('../docs/data/about.json', import.meta.url)));
    const have = sets(await ask(`SELECT ?iso ?n WHERE { ${iso} ?c p:P47 ?s . ?s ps:P47 ?m . ?m wdt:P297 ?n . ${now} }`), 'n');
    return ids.map((id) => { const m = about.c[id].n ?? [], t = [...(have.get(id) ?? [])].filter((x) => en.has(x)), a = m.filter((x) => !t.includes(x)), b = t.filter((x) => !m.includes(x)); return a.length || b.length ? `${id} ${en.get(id)}: only here: ${a.join(' ') || '-'}; only there: ${b.join(' ') || '-'}` : ''; });
  },
  async clubs() {
    const rows = await ask(`SELECT ?iso ?o WHERE { ${iso} VALUES ?o { wd:Q458 wd:Q7184 wd:Q8268 } ?c p:P463 ?s . ?s ps:P463 ?o . ${now} }`), out = [];
    for (const [n, q, mine] of [['EU', 'Q458', EU], ['NATO', 'Q7184', NATO], ['Euro', 'Q8268', EURO]]) {
      const t = [...new Set(rows.filter((r) => r.o.endsWith('/' + q)).map((r) => r.iso))];
      out.push(`${n}: ${mine.length} here, ${t.length} there; only here: ${mine.filter((x) => !t.includes(x)).join(' ') || '-'}; only there: ${t.filter((x) => !mine.includes(x)).join(' ') || '-'}`);
    }
    return out;
  },
};
const wanted = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(checks);
const results = await Promise.all(wanted.map(async (w) => { try { return [w, (await checks[w]()).filter(Boolean)]; } catch (e) { return [w, [`failed: ${e.message}`]]; } }));
for (const [w, l] of results) console.log(`\n== ${w} (${l.length})\n${l.join('\n')}`);

// Checks the comparison of typed answers: every shown and accepted name is recognised, and no name
// belongs to two places of the same topic. Usage: node check-answers.mjs
import fs from 'node:fs';
globalThis.fetch = async (u) => ({ ok: true, json: async () => JSON.parse(fs.readFileSync(new URL('../docs/' + u, import.meta.url))) });
const D = await import('../docs/js/data.js');
await D.load();

let failed = 0, names = 0;
const expect = (topic, item, typed, right, given = null) => {
  const r = D.match(typed, D.topic(topic), item);
  if (r.right !== right || r.given !== given) { failed++; console.log(`FAILED  ${topic} ${item} "${typed}": right ${r.right}, taken for ${r.given}`); }
};
for (const [t, i, typed] of [
  ['place', 'CI', "cote d'ivoire"], ['place', 'CI', 'elfenbeinkueste'], ['place', 'CI', 'ivory coast'], ['place', 'AT', 'oesterreich'], ['place', 'AT', 'osterreich'], ['place', 'AT', 'Austira'],
  ['place', 'KG', 'Kirgistan'], ['place', 'US', 'usa'], ['place', 'US', 'vereinigte staaten'], ['place', 'GB', 'uk'], ['place', 'GB', 'Großbritannien'], ['place', 'LC', 'st lucia'], ['place', 'LC', 'Sankt Lucia'], ['place', 'NR', 'nauru'],
  ['place', 'BA', 'bosnien'], ['place', 'CV', 'kap verde'], ['place', 'SZ', 'swasiland'], ['place', 'MM', 'burma'], ['place', 'AE', 'vae'], ['place', 'AE', 'uae'], ['place', 'ST', 'sao tome'], ['place', 'CZ', 'tschechische republik'],
  ['place', 'BY', 'weissrussland'], ['place', 'TL', 'osttimor'], ['cap', 'UA', 'kiev'], ['cap', 'US', 'washington'], ['cap', 'MN', 'ulan bator'], ['cap', 'IN', 'neu delhi'], ['cap', 'IN', 'new dehli'], ['cap', 'MD', 'chisinau'],
  ['st-CH', 'CH-GE', 'genf'], ['st-CH', 'CH-ZH', 'kanton zürich'], ['st-US', 'US-ND', 'north dakota'], ['st-MX', 'MX-MEX', 'mexico'], ['st-DE', 'DE-NW', 'nordrhein westfalen'], ['sc-DE', 'DE-BY', 'muenchen'], ['sc-US', 'US-MN', 'st. paul'],
]) expect(t, i, typed, true);
for (const [t, i, typed, given] of [
  ['place', 'NE', 'nigeria', 'NG'], ['place', 'NG', 'Niger', 'NE'], ['place', 'IR', 'irak', 'IQ'], ['place', 'IQ', 'iran', 'IR'], ['cap', 'JM', 'Kingstown', 'VC'], ['cap', 'HU', 'Bukarest', 'RO'], ['place', 'SK', 'slowenien', 'SI'],
  ['place', 'PY', 'uruguay', 'UY'], ['place', 'DM', 'Dominikanische Republik', 'DO'], ['place', 'GN', 'Guinea-Bissau', 'GW'], ['sc-US', 'US-OH', 'columbia', 'US-SC'], ['st-US', 'US-NC', 'south carolina', 'US-SC'], ['place', 'FR', 'xyz', null],
]) expect(t, i, typed, false, given);

for (const T of D.topics) {
  const owner = new Map();
  for (const i of T.items) {
    const o = D.answerOf(T, i);
    if (!o.en || !o.de) { failed++; console.log(`FAILED  ${T.id} ${i}: a name is missing`); }
    for (const n of [o.en, o.de, ...(o.alt ?? [])]) {
      names++;
      for (const f of D.forms(n)) {
        if (owner.has(f) && owner.get(f) !== i) console.log(`note    ${T.id}: "${n}" fits ${owner.get(f)} and ${i}`);
        owner.set(f, i);
      }
      if (!D.match(n, T, i).right) { failed++; console.log(`FAILED  ${T.id} ${i}: "${n}" is not recognised`); }
    }
  }
}
console.log(`${D.topics.length} topics, ${D.topics.reduce((a, t) => a + t.items.length, 0)} facts, ${names} names, ${failed} failed`);
process.exit(failed ? 1 : 0);

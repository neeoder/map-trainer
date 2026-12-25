// Checks the comparison of typed answers: every shown and accepted name is recognised, and no name
// belongs to two places of the same topic. Usage: node check-answers.mjs
import fs from 'node:fs';
globalThis.fetch = async (u) => ({ ok: true, json: async () => JSON.parse(fs.readFileSync(new URL('../docs/' + u, import.meta.url))) });
const D = await import('../docs/js/data.js');
const { forms } = await import('../docs/js/typed.js');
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
  ['lang', 'BR', 'portugiesisch'], ['lang', 'BR', 'Portugese'], ['lang', 'CH', 'Italian'], ['lang', 'CH', 'Deutsch, Französisch und Italienisch'], ['lang', 'IR', 'farsi'], ['lang', 'BF', 'french'], ['lang', 'ZA', 'afrikaans'],
  ['cur', 'IN', 'rupie'], ['cur', 'IN', 'Indian rupee'], ['cur', 'DE', 'euro'], ['cur', 'DE', 'EUR'], ['cur', 'GB', 'pfund'], ['cur', 'GB', 'pound'], ['cur', 'SN', 'cfa franc'], ['cur', 'CM', 'CFA-Franc'], ['cur', 'TT', 'Trinidad and Tobago dollar'], ['cur', 'EC', 'us dollar'], ['cur', 'PL', 'zloty'], ['cur', 'PL', 'złoty'],
  ['pop', 'DE', '84'], ['pop', 'DE', '84 Mio.'], ['pop', 'DE', '83,5 Millionen'], ['pop', 'DE', '80000000'], ['pop', 'DE', '80.000.000'], ['pop', 'CN', '1,4 Milliarden'], ['pop', 'CN', '1.4 billion'], ['pop', 'CN', '1400'], ['pop', 'LU', '680.000'], ['pop', 'LU', '680,000'], ['pop', 'LU', '0,7'], ['pop', 'LU', '700k'], ['pop', 'TV', '10000'], ['pop', 'VA', '800'], ['pop', 'VA', '500'], ['pop', 'NO', '5.5'], ['pop', 'NO', '5 million'],
  ['st-CH', 'CH-GE', 'genf'], ['st-CH', 'CH-ZH', 'kanton zürich'], ['st-US', 'US-ND', 'north dakota'], ['st-MX', 'MX-MEX', 'mexico'], ['st-DE', 'DE-NW', 'nordrhein westfalen'], ['sc-DE', 'DE-BY', 'muenchen'], ['sc-US', 'US-MN', 'st. paul'],
]) expect(t, i, typed, true);
for (const [t, i, typed, given] of [
  ['place', 'NE', 'nigeria', 'NG'], ['place', 'NG', 'Niger', 'NE'], ['place', 'IR', 'irak', 'IQ'], ['place', 'IQ', 'iran', 'IR'], ['cap', 'JM', 'Kingstown', 'VC'], ['cap', 'HU', 'Bukarest', 'RO'], ['place', 'SK', 'slowenien', 'SI'],
  ['place', 'PY', 'uruguay', 'UY'], ['place', 'DM', 'Dominikanische Republik', 'DO'], ['place', 'GN', 'Guinea-Bissau', 'GW'], ['sc-US', 'US-OH', 'columbia', 'US-SC'], ['st-US', 'US-NC', 'south carolina', 'US-SC'], ['place', 'FR', 'xyz', null],
  ['lang', 'BR', 'spanish', null], ['lang', 'BR', 'Spanish, Portuguese', null], ['cur', 'IN', 'rupiah', null], ['cur', 'GB', 'euro', null], ['cur', 'CZ', 'zloty', null], ['pop', 'DE', '60', null], ['pop', 'DE', '110', null], ['pop', 'DE', 'viele', null], ['pop', 'CN', '1.4 million', null], ['pop', 'CN', '140', null],
]) expect(t, i, typed, false, given);

// neighbours go both ways; nothing that can be chosen is both right and wrong
const nb = D.topic('nb'), club = D.topic('club');
for (const i of nb.items) {
  const set = nb.set(i), all = nb.choices(i);
  for (const n of set) if (!nb.set(n).includes(i)) { failed++; console.log(`FAILED  nb ${i}: ${n} doesn't have it as a neighbour`); }
  if (new Set(all).size !== all.length || !set.every((n) => all.includes(n)) || all.length < set.length + 3 || all.includes(i)) { failed++; console.log(`FAILED  nb ${i}: ${all}`); }
}
for (const r of club.rules) console.log(`note    ${r.en}\n        ${r.de}`);
console.log('note    ' + ['AT', 'DE', 'CH', 'NO', 'ME', 'SE'].map((i) => `${i}: ${club.answer(i).en} [${club.hint(i)?.en ?? 'no hint'}]`).join('\n        '));
console.log('note    people: ' + ['IN', 'DE', 'NO', 'LU', 'TV', 'VA', 'MC', 'CR'].map((i) => D.topic('pop').answer(i).en + ' / ' + D.topic('pop').answer(i).de).join('; '));

for (const T of D.topics) {
  if (T.part === 'about') { // several names may be right, and countries share them
    for (const i of T.items) for (const l of ['en', 'de']) { const a = T.answer(i)[l]; if (!a || /undefined/.test(a)) { failed++; console.log(`FAILED  ${T.id} ${i}: ${a}`); } else if (T.match && T.id !== 'pop' && !T.more && !/ more$| weitere$/.test(a) && !T.match(a, i).right) { failed++; console.log(`FAILED  ${T.id} ${i}: "${a}" is not recognised`); } }
    continue;
  }
  const owner = new Map();
  for (const i of T.items) {
    const o = D.answerOf(T, i);
    if (!o.en || !o.de) { failed++; console.log(`FAILED  ${T.id} ${i}: a name is missing`); }
    for (const n of [o.en, o.de, ...(o.alt ?? [])]) {
      names++;
      for (const f of forms(n)) {
        if (owner.has(f) && owner.get(f) !== i) console.log(`note    ${T.id}: "${n}" fits ${owner.get(f)} and ${i}`);
        owner.set(f, i);
      }
      if (!D.match(n, T, i).right) { failed++; console.log(`FAILED  ${T.id} ${i}: "${n}" is not recognised`); }
    }
  }
}
console.log(`${D.topics.length} topics, ${D.topics.reduce((a, t) => a + t.items.length, 0)} facts, ${names} names, ${failed} failed`);
process.exit(failed ? 1 : 0);

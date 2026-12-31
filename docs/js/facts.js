// Facts about the countries that can't be seen on the map: neighbours, EU/NATO/euro, languages, currencies,
// population, area, time zones. Each of these topics has one kind of question (`only`) and says itself what is shown (`answer`),
// what can be chosen (`choices`, `set`) and what counts as right when it is typed (`match`).
import { forms, far, allowed } from './typed.js';
import { here, normal, clock, ahead, sky, light } from './clock.js';

/** A number of people, rounded the way one would say it. */
export function people(n) {
  if (n < 1000) return { en: 'under 1,000', de: 'unter 1000' };
  const [size, en, de] = n >= 1e9 ? [1e9, ' billion', ' Milliarden'] : n >= 1e6 ? [1e6, ' million', ' Millionen'] : [1, '', ''];
  const v = n / size, x = size === 1 ? Number(v.toPrecision(2)) : v >= 10 ? Math.round(v) : Math.round(v * 10) / 10;
  return { en: `about ${x.toLocaleString('en')}${en}`, de: `etwa ${x.toLocaleString('de')}${de}` };
}

/** An area, rounded the same way, for example "358.000 km²". */
export function size(km2) {
  const v = km2 < 1000 ? km2 : Number(km2.toPrecision(3)), big = v >= 1e6;
  const say = (l, word) => `${(big ? v / 1e6 : v).toLocaleString(l, { maximumFractionDigits: 2 })}${big ? word : ''} km²`;
  return { en: say('en', ' million'), de: say('de', v < 2e6 && v >= 1e6 && v === 1e6 ? ' Million' : ' Millionen') };
}
/** The same compared with Germany, because a number alone says little. */
function compared(km2, germany) {
  const r = km2 / germany, x = (v, l) => (v < 10 ? Number(v.toFixed(1)) : v < 1000 ? Math.round(v) : Number(v.toPrecision(2))).toLocaleString(l);
  if (r > 0.93 && r < 1.08) return { en: 'about as big as Germany', de: 'etwa so groß wie Deutschland' };
  if (r > 0.45 && r < 1) return { en: `${Math.round(r * 20) * 5}% of the size of Germany`, de: `${Math.round(r * 20) * 5} % der Fläche von Deutschland` };
  return r > 1 ? { en: `${x(r, 'en')} times as big as Germany`, de: `${x(r, 'de')}-mal so groß wie Deutschland` } : { en: `fits into Germany ${x(1 / r, 'en')} times`, de: `passt ${x(1 / r, 'de')}-mal in Deutschland hinein` };
}

/** What a typed number can mean: "84", "84 Mio", "83,5 million", "1.4 bn", "620.000". A bare number may be millions. */
function numbers(typed) {
  const s = typed.toLowerCase().replace(/[\s'’]/g, ''), raw = s.match(/\d[\d.,]*/)?.[0].replace(/[.,]+$/, '');
  if (!raw) return [];
  const values = /^\d{1,3}([.,]\d{3})+$/.test(raw) ? [Number(raw.replace(/[.,]/g, ''))] : [];
  if (!/[.,].*[.,]/.test(raw)) values.push(Number(raw.replace(',', '.')));
  const unit = /mrd|milliard|billi|bn|b$/.test(s) ? 1e9 : /mio|milli|mn|m$/.test(s) ? 1e6 : /tsd|taus|thous|k$/.test(s) ? 1e3 : 0;
  return values.flatMap((v) => (unit ? [v * unit] : [v, v * 1e6]));
}

export function factTopics({ c, langs, curs }, places) {
  const things = places.countries, base = { kind: 'country', part: 'about', fact: true, things };
  const groups = (has) => places.groups.map((g) => ({ ...g, items: g.items.filter(has) })).filter((g) => g.items.length);
  const list = (l, en = ', ', de = en) => ({ en: l.map((o) => o.en).join(en), de: l.map((o) => o.de).join(de) });
  for (const [code, o] of Object.entries(curs)) (o.alt ??= []).push(code);

  // typed: any of the right names counts, also several at once; a typo must not be closer to another name
  const named = (own, all) => (typed, item) => {
    const mine = own(item), rest = all.filter((o) => !mine.includes(o));
    const check = (text) => { const f = forms(text); if (!f.length) return 0; const d = Math.min(...mine.map((o) => far(f, o))); return !d ? 2 : d <= allowed(f) && d < Math.min(...rest.map((o) => far(f, o))) ? 1 : 0; };
    let r = check(typed);
    if (!r) { const parts = typed.split(/[,;/&+]|\s(?:and|und)\s/i).filter((p) => p.trim()); if (parts.length > 1) r = Math.min(...parts.map(check)); }
    return { right: r > 0, typo: r === 1 };
  };

  const spoken = (i) => [...c[i].l, ...(c[i].w ?? [])].map((l) => langs[l]);
  const paid = (i) => c[i].c.map((k) => curs[k]);

  const eu = (i) => !!c[i].k?.includes('EU'), nato = (i) => !!c[i].k?.includes('NATO'), euro = (i) => c[i].c.includes('EUR');
  const CLUBS = [{ id: 'EU', en: 'In the EU', de: 'In der EU', has: eu }, { id: 'NATO', en: 'In NATO', de: 'In der NATO', has: nato }, { id: 'EURO', en: 'Pays in euros', de: 'Zahlt mit Euro', has: euro }];
  const europe = groups((i) => ['TR', 'US', 'CA'].includes(i) || places.groups.some((g) => g.view === 'europe' && g.items.includes(i))), members = europe.flatMap((g) => g.items);
  const RULES = [
    ['In the EU, but not in NATO', 'In der EU, aber nicht in der NATO', (i) => eu(i) && !nato(i)],
    ['In NATO, but not in the EU', 'In der NATO, aber nicht in der EU', (i) => nato(i) && !eu(i)],
    ['In the EU, but without the euro', 'In der EU, aber ohne Euro', (i) => eu(i) && !euro(i)],
    ['Euro without being in the EU', 'Euro, ohne in der EU zu sein', (i) => euro(i) && !eu(i)],
  ].map(([en, de, has]) => { const l = members.filter(has), n = list(l.map((i) => things[i])); return { items: l, en: `${en}: ${n.en}.`, de: `${de}: ${n.de}.` }; });
  const all = members.filter((i) => eu(i) && nato(i) && euro(i)).length;

  // what time it is there when it is noon here; without summer time, so that the answer stays the same all year
  function zone() {
    const mine = normal(here()), diff = (i) => c[i].z - mine, noon = 720, cells = [...new Set(Object.values(c).map((o) => o.z - mine))].sort((a, b) => a - b);
    const same = (i) => Object.keys(c).filter((k) => c[k].z === c[i].z && k !== i);
    return {
      ...base, id: 'zone', en: 'Time zones', de: 'Zeitzonen', one: ['Time zone', 'Zeitzone'], only: 'strip', groups: groups(() => true),
      ask: ['Here it is 12:00 (without summer time). What time is it there?', 'Hier ist es 12:00 Uhr (ohne Sommerzeit). Wie spät ist es dort?'],
      asks: (i) => (c[i].zs ? ['Here it is 12:00 (without summer time). What time is it in the capital?', 'Hier ist es 12:00 Uhr (ohne Sommerzeit). Wie spät ist es in der Hauptstadt?'] : null),
      answer(i) { const d = diff(i), a = ahead(d), t = clock(noon + d); return d ? { en: `${t} when it is 12:00 here, ${a.en}`, de: `${t}, wenn es hier 12:00 ist, ${a.de}` } : a; },
      short: (i) => { const t = clock(noon + diff(i)); return { en: t, de: t }; },
      diff, same, cells: () => cells.map((d) => ({ d, text: clock(noon + d), color: sky(noon + d), light: light(noon + d) })), tint: (i) => sky(noon + diff(i)),
      hint(i) {
        const n = c[i].zs, l = same(i), big = l.sort((a, b) => c[b].p - c[a].p).slice(0, l.length === 5 ? 5 : 4), names = list(big.map((k) => things[k])), more = l.length - big.length;
        const zones = n && { en: `The country has ${n.length} different times.`, de: `Das Land hat ${n.length} verschiedene Uhrzeiten.` }, with_ = l.length && { en: `The same time: ${names.en}${more ? ` and ${more} more` : ''}.`, de: `Genauso spät: ${names.de}${more ? ` und ${more} weitere` : ''}.` };
        return zones || with_ ? list([zones, with_].filter(Boolean), ' ') : null;
      },
    };
  }

  return [
    {
      ...base, id: 'nb', en: 'Neighbouring countries', de: 'Nachbarländer', one: ['Neighbours', 'Nachbarländer'], only: 'multi', sorted: true, groups: groups((i) => c[i].n),
      ask: ['Which countries border it?', 'Welche Länder grenzen daran?'],
      answer: (i) => list(c[i].n.map((x) => things[x])), set: (i) => c[i].n, option: (x) => things[x],
      choices(i, random = Math.random) { // the neighbours and some of the nearest countries that are none
        const n = c[i].n.length, wrong = c[i].o.map((x) => [random(), x]).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
        return [...c[i].n, ...wrong.slice(0, Math.max(3, Math.min(6, Math.ceil(n / 2) + 2)))];
      },
    },
    {
      ...base, id: 'club', en: 'EU, NATO and euro', de: 'EU, NATO und Euro', one: ['EU, NATO, euro', 'EU, NATO, Euro'], only: 'multi', groups: europe,
      ask: ['What applies?', 'Was trifft zu?'], none: ['None of these', 'Nichts davon'],
      answer: (i) => { const small = (s) => s[0].toLowerCase() + s.slice(1), l = CLUBS.filter((x) => x.has(i)).map((x) => ({ en: small(x.en), de: small(x.de) })); return l.length ? list(l) : { en: 'none of the three', de: 'nichts davon' }; },
      short: (i) => { const l = CLUBS.filter((x) => x.has(i)).map((x) => (x.id === 'EURO' ? 'Euro' : x.id)).join(', '); return l ? { en: l, de: l } : { en: 'none', de: 'nichts davon' }; },
      set: (i) => CLUBS.filter((x) => x.has(i)).map((x) => x.id), option: (x) => CLUBS.find((y) => y.id === x), choices: () => CLUBS.map((x) => x.id),
      rules: RULES,
      hint(i) {
        const l = RULES.filter((r) => r.items.includes(i));
        return l.length ? list(l, ' ') : eu(i) ? { en: `${all} countries are in the EU and in NATO and use the euro. This is one of them.`, de: `${all} Länder sind in der EU, in der NATO und haben den Euro. Das hier gehört dazu.` } : null;
      },
    },
    {
      ...base, id: 'lang', en: 'Languages', de: 'Sprachen', one: ['Language', 'Sprache'], only: 'name', groups: groups(() => true),
      ask: ['What is an official language there?', 'Was ist dort Amtssprache?'], field: ['Type a language', 'Sprache eintippen'],
      answer: (i) => { const l = list(spoken(i)), more = c[i].more; return more ? { en: `${l.en} and ${more} more`, de: `${l.de} und ${more} weitere` } : l; },
      match: named(spoken, Object.values(langs)),
    },
    {
      ...base, id: 'cur', en: 'Currencies', de: 'Währungen', one: ['Currency', 'Währung'], only: 'name', groups: groups(() => true),
      ask: ['What do people pay with there?', 'Womit bezahlt man dort?'], field: ['Type the currency', 'Währung eintippen'],
      answer: (i) => list(paid(i), ' and ', ' und '), match: named(paid, Object.values(curs)),
    },
    {
      ...base, id: 'pop', en: 'Population', de: 'Einwohnerzahlen', one: ['Population', 'Einwohnerzahl'], only: 'name', groups: groups(() => true),
      ask: ['How many people live there? Up to a quarter off is right.', 'Wie viele Menschen leben dort? Bis zu einem Viertel daneben zählt.'], field: ['For example 12 million', 'Zum Beispiel 12 Millionen'],
      answer: (i) => people(c[i].p),
      match: (typed, i) => { const p = c[i].p, [lo, hi] = p < 1000 ? [400, 1100] : [p * 0.75, p * 1.25]; return { right: numbers(typed).some((v) => v >= lo && v <= hi) }; },
    },
    {
      ...base, id: 'area', en: 'Areas', de: 'Flächen', one: ['Area', 'Fläche'], only: 'name', groups: groups(() => true),
      ask: ['How big is the country? Up to a quarter off is right.', 'Wie groß ist das Land? Bis zu einem Viertel daneben zählt.'], field: ['For example 360,000 km²', 'Zum Beispiel 360.000 km²'],
      answer(i) { const s = size(c[i].a), like = i === 'DE' || c[i].a < 1000 ? null : compared(c[i].a, c.DE.a); return like ? { en: `${s.en}, ${like.en}`, de: `${s.de}, ${like.de}` } : s; },
      short: (i) => size(c[i].a),
      match(typed, i) { // a bare number may also be thousands
        const a = c[i].a, [lo, hi] = a < 1 ? [0.3, 1] : [a * 0.75, a * 1.25], text = typed.replace(/(q\s*)?km.*|quadrat.*|square.*|sq.*/i, ''), bare = !/[a-z]/i.test(text);
        return { right: numbers(text).some((v) => [v, ...(bare && v < 1000 ? [v * 1e3] : [])].some((x) => x >= lo && x <= hi)) };
      },
    },
    zone(),
  ];
}

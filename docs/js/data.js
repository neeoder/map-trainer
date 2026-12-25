// Places, topics, names in both languages, and the comparison of typed answers.
export const ui = { lang: 'en' };
export const tr = (en, de) => (ui.lang === 'de' ? de : en);
export const name = (o) => (ui.lang === 'de' ? o.de : o.en);

const get = async (url) => { const r = await fetch(url); if (!r.ok) throw new Error(`${url}: ${r.status}`); return r.json(); };
const once = new Map();
const keep = (url) => { if (!once.has(url)) once.set(url, get(url).catch((e) => { once.delete(url); throw e; })); return once.get(url); };
export const loadView = (id) => keep(`data/map-${id}.json`);
export const loadLayer = (id) => keep(`data/layer-${id}.json`);

const CONTINENTS = {
  EU: { en: 'Europe', de: 'Europa' }, AS: { en: 'Asia', de: 'Asien' }, AF: { en: 'Africa', de: 'Afrika' }, NA: { en: 'North America', de: 'Nordamerika' },
  SA: { en: 'South America', de: 'Südamerika' }, OC: { en: 'Oceania', de: 'Ozeanien', alt: ['Australia', 'Australien', 'Australia and Oceania', 'Australien und Ozeanien'] },
  AN: { en: 'Antarctica', de: 'Antarktis', alt: ['Antarktika'] },
};
export const VIEWS = [
  ['world', 'World', 'Welt'], ['europe', 'Europe', 'Europa'], ['asia', 'Asia', 'Asien'], ['africa', 'Africa', 'Afrika'],
  ['namerica', 'North America', 'Nordamerika'], ['samerica', 'South America', 'Südamerika'], ['oceania', 'Oceania', 'Ozeanien'],
  ['DE', 'Germany', 'Deutschland'], ['AT', 'Austria', 'Österreich'], ['CH', 'Switzerland', 'Schweiz'], ['US', 'USA', 'USA'], ['CA', 'Canada', 'Kanada'],
  ['MX', 'Mexico', 'Mexiko'], ['BR', 'Brazil', 'Brasilien'], ['AU', 'Australia', 'Australien'], ['IN', 'India', 'Indien'],
].map(([id, en, de]) => ({ id, en, de, state: id.length === 2 }));

export let places = null;
export const topics = [];
export const topic = (id) => topics.find((t) => t.id === id);

export async function load() {
  const [p, extras] = await Promise.all([keep('data/places.json'), keep('data/extras.json')]);
  places = p;
  const states = {};
  const add = (t) => {
    t.items = t.groups.flatMap((g) => g.items);
    t.group = new Map(t.groups.flatMap((g) => g.items.map((i) => [i, g])));
    topics.push(t);
  };
  const g = places.groups;
  add({ id: 'cont', kind: 'cont', en: 'Continents', de: 'Kontinente', one: ['Continent', 'Kontinent'], groups: [{ id: 'all', view: 'world', en: 'World', de: 'Welt', items: Object.keys(CONTINENTS) }], things: CONTINENTS });
  add({ id: 'place', kind: 'country', en: 'Countries', de: 'Länder', one: ['Country', 'Land'], groups: g, things: places.countries });
  add({ id: 'cap', kind: 'country', en: 'Capitals', de: 'Hauptstädte', one: ['Capital', 'Hauptstadt'], groups: g, things: places.countries, location: 'place', capital: true });
  add({ id: 'flag', kind: 'country', en: 'Flags', de: 'Flaggen', one: ['Flag', 'Flagge'], groups: g, things: places.countries, location: 'place' });
  for (const [c, s] of Object.entries(places.states)) {
    states[c] = Object.fromEntries(s.items.map((i) => [i.id, i]));
    add({ id: `st-${c}`, kind: 'state', en: s.kind[0], de: s.kind[1], one: [s.kind[2][0].toUpperCase() + s.kind[2].slice(1), s.kind[3]], part: 'states', groups: (s.groups ?? [{ id: 'all', en: s.kind[0], de: s.kind[1], items: s.items.filter((i) => !i.skip).map((i) => i.id) }]).map((x) => ({ ...x, view: c })), things: states[c] });
  }
  for (const [c, en, de] of [['DE', 'German state capitals', 'Deutsche Landeshauptstädte'], ['US', 'US state capitals', 'Hauptstädte der US-Bundesstaaten']]) {
    const s = topic(`st-${c}`);
    add({ id: `sc-${c}`, kind: 'state', en, de, one: ['State capital', c === 'DE' ? 'Landeshauptstadt' : 'Hauptstadt'], part: 'more', location: s.id, capital: true, groups: s.groups, things: states[c] });
  }
  for (const x of extras) add({ ...x, part: 'more' });
}

export const thing = (t, item) => t.things[item];
/** What has to be named: the country, or its capital, ... */
export const answerOf = (t, item) => { const o = t.things[item]; return t.capital ? (o.capital ??= { en: o.cap[0], de: o.cap[1], alt: o.capAlt }) : o; };
/** Name of anything that can be tapped, territories included. */
export function tappedName(id) {
  const o = places.countries[id] ?? places.territories[id] ?? CONTINENTS[id];
  if (o) return name(o) + (o.of && places.countries[o.of] ? ` (${name(places.countries[o.of])})` : '');
  for (const s of Object.values(places.states)) { const x = s.items.find((i) => i.id === id); if (x) return name(x); }
  return null;
}

// ---- flags

const urls = new Map();
let flagData = null;
export const loadFlags = async () => { flagData ??= await keep('data/flags.json'); };
export function flag(id, cls = '') {
  if (!flagData?.[id]) return '';
  if (!urls.has(id)) urls.set(id, URL.createObjectURL(new Blob([flagData[id]], { type: 'image/svg+xml' })));
  return `<img class="flag ${cls}" src="${urls.get(id)}" alt="" draggable="false">`;
}

// ---- typed answers

const DROP = new Set(['the', 'of', 'and', 'der', 'die', 'das', 'und', 'canton', 'kanton', 'state', 'bundesstaat', 'sea', 'ocean', 'lake', 'river', 'island', 'islands', 'inseln', 'peninsula', 'halbinsel', 'mountains', 'desert']);
const SAME = { st: 'saint', sankt: 'saint' };
const fold = (s, keepAll) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ß/g, 'ss').replace(/[øœ]/g, 'o').replace(/æ/g, 'ae').replace(/ł/g, 'l').replace(/đ/g, 'd').replace(/ı/g, 'i')
  .replace(/&/g, ' and ').replace(/[^\p{L}\p{N}]+/gu, ' ').trim().split(' ').filter((w) => w && (keepAll || !DROP.has(w))).map((w) => SAME[w] ?? w).join('');
export const forms = (s) => { const u = s.replace(/ä/gi, 'ae').replace(/ö/gi, 'oe').replace(/ü/gi, 'ue'); return [...new Set([fold(s) || fold(s, true), fold(u) || fold(u, true)])].filter(Boolean); };
const formCache = new Map();
const allForms = (o) => { if (!formCache.has(o)) formCache.set(o, [...new Set([o.en, o.de, ...(o.alt ?? [])].flatMap(forms))]); return formCache.get(o); };

function distance(a, b) { // letters to change, add, drop or swap
  if (Math.abs(a.length - b.length) > 2) return 9;
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) {
    d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
  }
  return d[a.length][b.length];
}

/** Compares a typed name in either language. Small typos are fine unless they lead to another place. */
export function match(typed, t, item) {
  const mine = forms(typed);
  if (!mine.length) return { right: false, empty: true, given: null };
  const far = (i) => Math.min(...allForms(answerOf(t, i)).flatMap((f) => mine.map((m) => distance(m, f))));
  const d = far(item);
  if (d === 0) return { right: true, given: null };
  const n = mine[0].length, allowed = n <= 4 ? 0 : n <= 7 ? 1 : 2;
  let other = null, od = 9;
  for (const i of t.items) if (i !== item) { const x = far(i); if (x < od) { od = x; other = i; } }
  if (d <= allowed && d < od) return { right: true, typo: true, given: null };
  return { right: false, given: od <= allowed ? other : null };
}

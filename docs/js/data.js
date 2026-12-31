// Places, topics and names in both languages.
import { forms, far, allowed } from './typed.js';
import { factTopics } from './facts.js';

export const ui = { lang: 'en' };
export const tr = (en, de) => (ui.lang === 'de' ? de : en);
export const name = (o) => (ui.lang === 'de' ? o.de : o.en);

const get = async (url) => { const r = await fetch(url); if (!r.ok) throw new Error(`${url}: ${r.status}`); return r.json(); };
const once = new Map();
export const keep = (url) => { if (!once.has(url)) once.set(url, get(url).catch((e) => { once.delete(url); throw e; })); return once.get(url); };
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

/** Where the topics stand on the first page. */
export const SECTIONS = [['', 'The world', 'Die Welt'], ['states', 'States', 'Bundesländer und Staaten'], ['more', 'More on the map', 'Noch mehr auf der Karte'], ['about', 'About the countries', 'Über die Länder']].map(([id, en, de]) => ({ id, en, de }));

export let places = null;
export const topics = [];
export const topic = (id) => topics.find((t) => t.id === id);

export async function load() {
  const [p, extras, about] = await Promise.all([keep('data/places.json'), keep('data/extras.json'), keep('data/about.json')]);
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
  add({ id: 'cap', kind: 'country', en: 'Capitals', de: 'Hauptstädte', one: ['Capital', 'Hauptstadt'], groups: g, things: places.countries, location: 'place', fact: true, capital: true });
  add({ id: 'flag', kind: 'country', en: 'Flags', de: 'Flaggen', one: ['Flag', 'Flagge'], groups: g, things: places.countries, location: 'place', flag: 'flags' });
  for (const [c, s] of Object.entries(places.states)) {
    states[c] = Object.fromEntries(s.items.map((i) => [i.id, i]));
    add({ id: `st-${c}`, kind: 'state', en: s.kind[0], de: s.kind[1], one: [s.kind[2][0].toUpperCase() + s.kind[2].slice(1), s.kind[3]], part: 'states', groups: (s.groups ?? [{ id: 'all', en: s.kind[0], de: s.kind[1], items: s.items.filter((i) => !i.skip).map((i) => i.id) }]).map((x) => ({ ...x, view: c })), things: states[c] });
  }
  for (const [c, en, de] of [['DE', 'German state capitals', 'Deutsche Landeshauptstädte'], ['US', 'US state capitals', 'Hauptstädte der US-Bundesstaaten']]) {
    const s = topic(`st-${c}`);
    add({ id: `sc-${c}`, kind: 'state', en, de, one: ['State capital', c === 'DE' ? 'Landeshauptstadt' : 'Hauptstadt'], part: 'more', location: s.id, fact: true, capital: true, groups: s.groups, things: states[c] });
  }
  for (const [c, en, de] of [['DE', 'German state flags', 'Flaggen der Bundesländer'], ['US', 'US state flags', 'Flaggen der US-Bundesstaaten']]) add({ id: `fl-${c}`, kind: 'state', en, de, one: ['Flag', 'Flagge'], part: 'more', location: `st-${c}`, flag: `flags-${c}`, groups: topic(`st-${c}`).groups, things: states[c] });
  for (const x of extras) add({ ...x, part: 'more' });
  factTopics(about, p).forEach(add);
}

/** Puts the topics into an order of one's own: { section: [topic, ...] }. A topic that is not in it comes last in the section it was made for. */
export function arrange(order = {}) {
  topics.forEach((t, i) => { t.nth ??= i; });
  const own = new Map(SECTIONS.flatMap((s, i) => (order[s.id] ?? []).map((id, j) => [id, [i, j]])));
  const at = new Map(topics.map((t) => [t, own.get(t.id) ?? [SECTIONS.findIndex((s) => s.id === (t.part ?? '')), 1000 + t.nth]]));
  for (const [t, [i]] of at) t.section = SECTIONS[i].id;
  topics.sort((a, b) => at.get(a)[0] - at.get(b)[0] || at.get(a)[1] - at.get(b)[1]);
}

export const thing = (t, item) => t.things[item];
/** What has to be named: the country, or its capital, its currency, ... */
export const answerOf = (t, item) => { if (t.answer) return t.answer(item); const o = t.things[item]; return t.capital ? (o.capital ??= { en: o.cap[0], de: o.cap[1], alt: o.capAlt }) : o; };
/** "Germany", or "Germany: Berlin" if something about the place is asked. */
export const pairText = (t, item) => `${name(t.things[item])}${t.fact ? `: ${name(answerOf(t, item))}` : ''}`;
/** Name of anything that can be tapped, territories included. */
export function tappedName(id) {
  const o = places.countries[id] ?? places.territories[id] ?? CONTINENTS[id];
  if (o) return name(o) + (o.of && places.countries[o.of] ? ` (${name(places.countries[o.of])})` : '');
  for (const s of Object.values(places.states)) { const x = s.items.find((i) => i.id === id); if (x) return name(x); }
  return null;
}

// ---- ready-made memory hints; everything works without them, so nothing waits for this file

let hooks = {};
export const loadHooks = () => keep('data/hooks.json').then((h) => { hooks = h; }, () => {});
export const hookOf = (t, item) => { const h = hooks[`${t.id}:${item}`]; return h ? tr(...h) : ''; };

// ---- flags

const urls = new Map();
const flagData = {}, flagFiles = new Set();
/** `file`: "flags" for the countries, "flags-DE" and "flags-US" for the states. */
export const loadFlags = async (file = 'flags') => { if (flagFiles.has(file)) return; Object.assign(flagData, await keep(`data/${file}.json`)); flagFiles.add(file); };
/** Address and proportions (width / height) of a flag. */
export function flagFile(id) {
  if (!flagData[id]) return null;
  if (!urls.has(id)) {
    const own = Array.isArray(flagData[id]) && flagData[id], text = own ? own[1] : flagData[id]; // the states: [width / height, SVG or finished address of a picture]
    if (text.startsWith('data:')) urls.set(id, { url: text, ratio: own[0] });
    else { // Firefox can only put it on the map if the file itself says how large it is
      const root = /<svg[^>]*>/.exec(text)[0], [, w, h] = / width="([\d.]+)" height="([\d.]+)"/.exec(root) ?? /viewBox="0 0 ([\d.]+) ([\d.]+)"/.exec(root) ?? [0, own[0], 1], ratio = own ? own[0] : (w / h).toFixed(3);
      const sized = / width="[\d.]+(px)?"/.test(root) && / height="[\d.]+(px)?"/.test(root) ? root : root.replace(/ (width|height)="[^"]*"/g, '').replace('<svg', `<svg width="${Math.round(400 * ratio)}" height="400"`);
      urls.set(id, { url: URL.createObjectURL(new Blob([text.replace(root, () => sized)], { type: 'image/svg+xml' })), ratio });
    }
  }
  return urls.get(id);
}
export function flag(id, cls = '') {
  if (!flagData[id]) return '';
  const { url, ratio } = flagFile(id);
  return `<img class="flag ${cls}" style="--r:${ratio}" src="${url}" alt="" draggable="false" decoding="sync">`;
}

// ---- typed answers

/** Compares a typed name in either language. Small typos are fine unless they lead to another place. */
export function match(typed, t, item) {
  const mine = forms(typed);
  if (!mine.length) return { right: false, empty: true, given: null };
  if (t.match) return { ...t.match(typed, item), given: null };
  const d = far(mine, answerOf(t, item));
  if (d === 0) return { right: true, given: null };
  const most = allowed(mine);
  let other = null, od = 9;
  for (const i of t.items) if (i !== item) { const x = far(mine, answerOf(t, i)); if (x < od) { od = x; other = i; } }
  if (d <= most && d < od) return { right: true, typo: true, given: null };
  return { right: false, given: od <= most ? other : null };
}

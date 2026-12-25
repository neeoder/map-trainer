// Compares the directions in the memory hints ("north of Peru", "links von Italien", "between A and B") with the positions on the maps.
// Prints what does not fit. Not every line is a mistake: "above Germany" may mean the coast, not the middle of the country.
// Usage: node check-hooks.mjs
import fs from 'node:fs';
const read = (f) => JSON.parse(fs.readFileSync(new URL(`../docs/data/${f}.json`, import.meta.url)));
const hooks = read('hooks'), places = read('places'), extras = read('extras');

// positions per map: x to the right, y downwards
const views = {}, names = [];
const name = (id, ...n) => { for (const s of n.flat()) if (s) names.push([s, id]); };
for (const v of ['world', 'europe', 'asia', 'africa', 'namerica', 'samerica', 'oceania', ...Object.keys(places.states)]) {
  const m = read(`map-${v}`);
  views[v] = new Map([...Object.entries(m.labels), ...Object.entries(m.dots ?? {}).map(([i, p]) => [`cap:${i}`, p])]);
}
for (const [c, o] of [...Object.entries(places.countries), ...Object.entries(places.territories)]) name(c, o.en, o.de, o.alt ?? []);
for (const [c, o] of Object.entries(places.countries)) name(`cap:${c}`, o.cap);
for (const s of Object.values(places.states)) for (const o of s.items) name(o.id, o.en, o.de, o.alt ?? []);
for (const t of extras) {
  for (const [i, o] of Object.entries(t.things)) name(t.kind === 'terr' ? i : `${t.id}:${i}`, o.en, o.de);
  if (!t.layer) continue;
  for (const [v, items] of Object.entries(read(`layer-${t.layer}`)).filter(([v]) => views[v])) for (const o of items) { // not `open` and `globe`
    if (o.also) continue;
    if (o.at || o.x !== undefined) { views[v].set(`${t.id}:${o.id}`, o.at ?? [o.x, o.y]); continue; }
    let sx = 0, sy = 0, n = 0;
    for (const r of o.r) { let x = 0, y = 0; for (let i = 0; i < r.length; i += 2) { x += r[i]; y += r[i + 1]; sx += x; sy += y; n++; } }
    if (n) views[v].set(`${t.id}:${o.id}`, [sx / n, sy / n]);
  }
}
names.sort((a, b) => b[0].length - a[0].length);
const find = (text) => { const t = text.replace(/^(the|der|die|das|den|dem) /i, ''); return names.filter(([n]) => t.startsWith(n) && !/[\p{L}]/u.test(t[n.length] ?? ' ')).filter(([n], i, l) => n === l[0][0]).map(([, id]) => id); };

const AFTER = "((?:the |der |dem |den |des )?\\p{Lu}[^.,;:]*)", rx = (s) => new RegExp(`(?<![\\p{L}])(?:${s}) ${AFTER}`, 'gu');
const DIR = [
  ['up', rx('[Nn]orth(?:-east|-west)? of|[Aa]bove|[Oo]n top of|[Nn]ord(?:öst|west)?lich(?: von| vom)?|[Nn]ördlich(?: von| vom)?|[Üü]ber|[Oo]ben auf')],
  ['down', rx('[Ss]outh(?:-east|-west)? of|[Bb]elow|[Ss]üd(?:öst|west)?lich(?: von| vom)?|[Uu]nter')],
  ['left', rx('[Ww]est of|[Ll]eft of|[Nn]orth-west of|[Ss]outh-west of|[Ww]estlich(?: von| vom)?|[Ll]inks (?:von|vom|neben)|[Nn]ordwestlich(?: von)?|[Ss]üdwestlich(?: von)?')],
  ['right', rx('[Ee]ast of|[Rr]ight of|[Nn]orth-east of|[Ss]outh-east of|[Öö]stlich(?: von| vom)?|[Rr]echts (?:von|vom|neben)|[Nn]ordöstlich(?: von)?|[Ss]üdöstlich(?: von)?')],
];
const BETWEEN = /(?:[Bb]etween|[Zz]wischen) ((?:the |der |dem |den )?\p{Lu}[^.,;:]*?) (?:and|und) ((?:the |der |dem |den )?\p{Lu}[^.,;:]*)/gu;
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
let checked = 0, odd = 0, without = 0;
for (const [key, both] of Object.entries(hooks)) {
  const cut = key.indexOf(':'), topic = key.slice(0, cut), item = key.slice(cut + 1);
  const mine = topic === 'cap' ? `cap:${item}` : ['place', 'terr'].includes(topic) || topic.startsWith('st-') ? item : key;
  if (topic === 'flag' || topic.startsWith('sc-') || topic.startsWith('fl-')) { without++; continue; }
  /** Compares in every map that shows both; one map where it fits is enough. */
  const fits = (ids, test) => { let seen = false; for (const id of ids) for (const v of Object.values(views)) { const a = v.get(mine), b = v.get(id); if (!a || !b || id === mine) continue; seen = true; if (test(a, b, v)) return true; } return seen ? false : null; };
  for (const text of both) {
    for (const [dir, re] of DIR) for (const m of text.matchAll(re)) {
      const ok = fits(find(m[1]), (a, b) => ({ up: a[1] < b[1], down: a[1] > b[1], left: a[0] < b[0], right: a[0] > b[0] })[dir]);
      if (ok === null) continue;
      checked++; if (!ok) { odd++; console.log(`${dir.padEnd(5)} ${key}: "${text}"`); }
    }
    for (const m of text.matchAll(BETWEEN)) {
      const other = find(m[2]);
      const ok = fits(find(m[1]), (a, b, v) => other.some((o) => { const c = v.get(o); return c && (dist(a, b) + dist(a, c)) / dist(b, c) < 1.9; }));
      if (ok === null || !other.length) continue;
      checked++; if (!ok) { odd++; console.log(`betw. ${key}: "${text}"`); }
    }
  }
}
console.log(`${checked} directions compared, ${odd} to look at, ${without} hints about flags and state capitals left out`);

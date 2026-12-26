// Look around: finds a place by its name, in either language and in every topic, and shows it from close by.
import { tr, name, topics, places, VIEWS, answerOf } from './data.js';
import { words, distance } from './typed.js';
import { icon, esc, partsOf } from './quiz.js';
import { around, outlineOf } from './globe.js';
import { mainBox } from './map.js';

const MOST = 12; // results shown at once
const PARTS = { GB: ['England', 'Scotland', 'Schottland', 'Wales', 'Northern Ireland', 'Nordirland'] }; // no places of their own here, but somebody may look for them
const FIRST = ['cont', 'place', 'cap', 'ocean', 'city', 'sea', 'reg', 'river', 'range', 'lake', 'isl']; // of two equally good results; then the states, the territories last

/** A name the ways it can be typed: "ü" as "u" or "ue", "St." with and without the dot, or as "Saint". */
const variants = (s) => [...new Set([s, s.replace(/ä/gi, 'ae').replace(/ö/gi, 'oe').replace(/ü/gi, 'ue')].flatMap((v) => [words(v).join(' '), words(v, true).join(' ')]))].filter(Boolean);

let list = null;
const every = () => (list ??= topics.filter((t) => !t.flag && t.part !== 'about').flatMap((t) => t.items.map((item) => {
  const o = answerOf(t, item), nth = FIRST.indexOf(t.id);
  return { t, item, o, rank: nth >= 0 ? nth : t.kind === 'terr' ? 99 : 20, names: [o.en, o.de, ...(o.alt ?? []), ...((t.id === 'place' && PARTS[item]) || [])].map((text) => ({ text, ways: variants(text) })) };
})));

/** How well a name fits: 0 it is the name, 1 the name begins with it, 2 a word in it does, 3 it is somewhere inside, 9 not at all. */
const fits = (way, q) => { const tight = q.replaceAll(' ', ''); return way === q ? 0 : way.startsWith(q) ? 1 : way.includes(` ${q}`) || way.replaceAll(' ', '').startsWith(tight) ? 2 : q.length > 2 && way.includes(q) ? 3 : 9; };
const typo = (way, q) => (q.length < 4 ? 9 : Math.min(distance(q, way), distance(q, way.slice(0, q.length)) + 0.5) <= (q.length < 7 ? 1.5 : 2.5) ? 4 : 9);

/** The best results for what was typed: [{ t, item, o, also }], \`also\` is another name that fits better than the one on the screen. \`now\`: the open topic, its places come first. */
export function search(typed, now) {
  const qs = variants(typed); if (!qs.length) return [];
  const find = (how) => every().map((e) => {
    const own = name(e.o), all = e.names.map((n) => [Math.min(...n.ways.flatMap((w) => qs.map((q) => how(w, q)))) + (n.text === own ? 0 : 0.4), n.text]), [score, text] = all.reduce((a, b) => (b[0] < a[0] ? b : a)); // the name on the screen comes before the others
    return { ...e, score, also: text === own ? null : text };
  });
  let out = find(fits); const good = out.some((e) => e.score < 3);
  out = out.filter((e) => e.score < (good ? 3 : 9)); // in the middle of a word only if there is nothing better
  if (!out.length) out = find(typo).filter((e) => e.score < 9);
  const here = (e) => e.t.id === now?.id;
  return out.sort((a, b) => a.score - b.score || here(b) - here(a) || a.rank - b.rank || name(a.o).localeCompare(name(b.o))).slice(0, MOST);
}

/** "Capital · France" */
function kindOf({ t, item }) {
  const o = t.things[item], of = t.capital ? o : t.kind === 'state' ? VIEWS.find((v) => v.id === t.group.get(item).view) : places.countries[o.of];
  return tr(...t.one) + (of ? ` · ${name(of)}` : '');
}

/** The part of the map that shows a place well: its main pieces and some of what lies around them. `at`: where its name stands. */
export function closeUp(map, t, item, at) {
  const parts = partsOf(map, t, item), mine = map.layer?.type === 'dots' ? [] : (map.layer?.shapes ?? map.shapes).filter((s) => parts.includes(s.id) || parts.includes(s.part));
  if (map.view.globe) {
    const most = Math.max(...mine.flatMap((s) => s.rings.map((r) => r.area ?? 0)), 0), small = !map.layer && mine.length < 3 && mine.some((s) => s.rings.some((r) => r.area < most * 0.2));
    return around([at, ...(small ? outlineOf(map, parts, null, 9, most * 0.2) : outlineOf(map, parts))], 0.12); // at least 1,500 km, so that one sees where it is
  }
  const all = map.view.frames.all, wide = all[2] - all[0], b = mine.map(mainBox).reduce((a, q) => [Math.min(a[0], q[0]), Math.min(a[1], q[1]), Math.max(a[2], q[2]), Math.max(a[3], q[3])], [...at, ...at]);
  const x = (b[0] + b[2]) / 2, y = (b[1] + b[3]) / 2, w = Math.max((b[2] - b[0]) * 1.35, wide * 0.2) / 2, h = Math.max((b[3] - b[1]) * 1.35, wide * 0.12) / 2;
  return 2 * w > wide ? all : [x - w, y - h, x + w, y + h];
}

/** The field and its results, on top of the bar. `now()`: the open topic, `pick(result)`: one was chosen. */
export class Search {
  constructor(root, now, pick) {
    Object.assign(this, { root, now, pick, hits: [], on: 0 });
    root.addEventListener('input', (e) => { if (e.target.id === 'find') this.type(e.target.value); });
    root.addEventListener('keydown', (e) => this.key(e));
    document.addEventListener('keydown', (e) => { // any letter opens it
      if (!root.querySelector('.tabs') || this.open || e.ctrlKey || e.altKey || e.metaKey || e.isComposing || !/^\p{L}$/u.test(e.key) || e.target.closest?.('input, select, textarea')) return;
      this.show(); // the letter itself then lands in the field
    });
  }

  get open() { return !!this.root.querySelector('.find'); }

  show() {
    if (this.open) return this.close();
    this.root.insertAdjacentHTML('beforeend', `<div class="find" role="search"><div class="typed"><button class="round" data-do="search" aria-label="${tr('Close the search', 'Suche schließen')}">${icon('x')}</button><input class="field" id="find" type="search" role="combobox" aria-expanded="false" aria-controls="hits" aria-label="${tr('Find a place', 'Ort suchen')}" placeholder="${tr('Find a place', 'Ort suchen')}" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="search"></div><div class="hits" id="hits" role="listbox" hidden></div></div>`);
    this.hits = []; this.on = 0;
    this.root.querySelector('#find').focus({ preventScroll: true });
  }

  close(back = true) { const e = this.root.querySelector('.find'); if (!e) return; e.remove(); if (back) this.root.querySelector('.tools [data-do=search]')?.focus({ preventScroll: true }); }

  type(typed) {
    this.hits = search(typed, this.now()); this.on = 0;
    const box = this.root.querySelector('#hits'), some = !!typed.trim();
    box.hidden = !some; this.root.querySelector('#find').setAttribute('aria-expanded', some);
    box.innerHTML = this.hits.map((e, i) => `<button role="option" tabindex="-1" id="hit-${i}" data-do="hit" data-v="${i}"><b>${esc(name(e.o))}${e.also ? ` <span class="dim">${esc(e.also)}</span>` : ''}</b><span class="small dim">${esc(kindOf(e))}</span></button>`).join('') || `<p class="dim">${tr('No place with this name', 'Kein Ort mit diesem Namen')}</p>`;
    box.scrollTop = 0;
    this.mark();
  }

  mark() {
    this.root.querySelectorAll('#hits [role=option]').forEach((b, i) => { b.setAttribute('aria-selected', i === this.on); if (i === this.on) b.scrollIntoView({ block: 'nearest' }); });
    this.root.querySelector('#find').setAttribute('aria-activedescendant', this.hits.length ? `hit-${this.on}` : '');
  }

  key(e) {
    if (e.target.id !== 'find') return;
    const step = { ArrowDown: 1, ArrowUp: -1 }[e.key], n = this.hits.length;
    if (e.key === 'Escape') { e.preventDefault(); this.close(); }
    else if (e.key === 'Enter' && n) { e.preventDefault(); this.choose(this.on); }
    else if (step && n) { e.preventDefault(); this.on = (this.on + step + n) % n; this.mark(); }
  }

  choose(i) { const hit = this.hits[i]; if (!hit) return; this.close(); this.pick(hit); }
}

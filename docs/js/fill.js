// Filling the map from memory: type every name you can think of, in any order. Doesn't change the progress.
// Has the same buttons and methods as Quiz, so that app.js can treat both alike.
import { ui, tr, name, answerOf, pairText } from './data.js';
import { forms, allForms, far, allowed } from './typed.js';
import { save } from './store.js';
import { countTime } from './count.js';
import { showMap, covered, partsOf, anchorOf, zoomButtons, icon, esc, langSwitch, pauseButton, pauseScreen } from './quiz.js';

const PAUSE = 1200; // "Niger" may become "Nigeria": it counts after this many ms without another letter, or with Enter

/** The map section for a region of a topic, or null if one map can't show all of it. */
export function sectionOf(t, region) {
  const views = [...new Set(t.groups.map((g) => g.view))], group = t.groups.find((g) => g.id === region);
  if (region === 'all') return views.length === 1 ? { view: views[0] } : t.kind === 'country' ? { view: 'world' } : null;
  return region.startsWith('v-') ? { view: region.slice(2) } : group;
}

export class Fill {
  constructor({ root, map, topic, items, section, onEnd, onPractise }) {
    Object.assign(this, { root, map, topic, items, section, onEnd, onPractise, phase: 'fill', found: new Set(), text: '', last: performance.now() });
    this.key = (e) => {
      if (e.repeat && /^(Escape|Pause)$/.test(e.key)) return;
      if (e.key === 'Pause' || (this.paused && /^(Escape|Enter| )$/.test(e.key) && !e.target.closest?.('.bar button'))) { e.preventDefault(); this.pause(); } else if (e.key === 'Escape') this.finish(); else if (e.key === 'Enter' && e.target.id === 'fill') { e.preventDefault(); this.typed(true); }
    };
    this.input = (e) => { if (e.target.id === 'fill') this.typed(false); };
    document.addEventListener('keydown', this.key);
    root.addEventListener('input', this.input);
  }

  async next() {
    const { map, section } = this, v = await showMap(map, this.topic, section);
    if (this.closed) return;
    map.pulse = null; map.onTap = () => this.focus();
    this.render();
    map.measure = () => { if (this.paused) this.turned = true; else map.setInset(covered(this.root, map)); };
    map.setInset(covered(this.root, map, 70));
    map.fit(section.frame ?? (section.id && v.frames[section.id]) ?? v.frames.all, 0);
    this.focus();
  }

  focus() { this.root.querySelector('#fill')?.focus({ preventScroll: true }); }

  /** The time since the last name; a long break counts as a minute. */
  spend() { const now = this.paused || performance.now(); countTime(Math.min(now - this.last, 60000), 'fill', this.topic.id); this.last = now; }

  /** Covers everything and stops the clock, or goes on. */
  pause() {
    if (this.closed || this.over) return;
    if (this.paused) { this.last += performance.now() - this.paused; this.paused = 0; this.render(); if (this.turned) { this.turned = false; this.map.settle(); } return this.focus(); }
    this.draft = this.root.querySelector('#fill')?.value; this.paused = performance.now(); clearTimeout(this.timer); this.render();
    this.root.querySelector('.pause button').focus({ preventScroll: true });
  }

  finish() {
    if (this.closed) return;
    this.spend(); save();
    this.closed = true; clearTimeout(this.timer);
    document.removeEventListener('keydown', this.key); this.root.removeEventListener('input', this.input);
    this.map.onTap = () => {}; this.map.clearMarks();
    this.onEnd();
  }

  open() { return this.items.filter((i) => !this.found.has(i)); }

  typed(enter) {
    clearTimeout(this.timer);
    const field = this.root.querySelector('#fill'), mine = forms(field.value);
    if (!mine.length || this.over) return;
    const of = (i) => allForms(answerOf(this.topic, i)), is = (i) => of(i).some((f) => mine.includes(f)), open = this.open(), exact = open.filter(is);
    if (exact.length) {
      const longer = open.some((i) => !exact.includes(i) && of(i).some((f) => mine.some((m) => f.startsWith(m))));
      if (enter || !longer) return this.add(exact);
      this.timer = setTimeout(() => this.typed(true), PAUSE);
      return;
    }
    if (!enter) return;
    const known = this.items.find((i) => this.found.has(i) && is(i));
    if (known) { field.value = ''; return this.say(tr(`${name(answerOf(this.topic, known))} is already on the map.`, `${name(answerOf(this.topic, known))} steht schon auf der Karte.`)); }
    // a typo counts if only one name is that close
    const near = open.map((i) => [far(mine, answerOf(this.topic, i)), i]).sort((a, b) => a[0] - b[0]);
    if (near[0]?.[0] <= allowed(mine) && near[0][0] < (near[1]?.[0] ?? 9)) return this.add([near[0][1]]);
    this.say(tr(`Nothing here is called "${field.value.trim()}".`, `„${field.value.trim()}“ gibt es hier nicht.`));
    field.select();
  }

  add(items) {
    this.spend();
    for (const i of items) { this.found.delete(i); this.found.add(i); }
    this.root.querySelector('#fill').value = '';
    if (!this.open().length) this.over = true;
    this.say(''); this.render();
  }

  say(text) { this.text = text; const e = this.root.querySelector('.tell'); if (e) { e.textContent = text; e.hidden = !text; } }

  act(what, value) {
    if (what === 'quit') return this.finish();
    if (what === 'pause') return this.pause();
    if (what === 'zoom') return this.map.step(value);
    if (what === 'rest') { this.over = true; clearTimeout(this.timer); return this.render(); }
    if (what === 'practise') { const missing = this.open(); this.onEnd = () => this.onPractise(missing); return this.finish(); }
  }

  render() {
    if (this.closed) return;
    const { topic: t, items, found, over, map } = this, c = map.colors, missing = this.open(), typed = this.root.querySelector('#fill')?.value ?? this.draft ?? '';
    const bar = `<div class="bar"><button class="round" data-do="quit" aria-label="${tr('End', 'Beenden')}">${icon('x')}</button><div class="track"><i style="width:${((found.size / items.length) * 100).toFixed(1)}%"></i></div><span class="left">${found.size} / ${items.length}</span>${this.paused || over ? '' : pauseButton()}${langSwitch()}</div>`;
    if (this.paused) { this.root.innerHTML = `<div class="quiz is-paused"><div class="top">${bar}</div>${pauseScreen()}</div>`; return; }
    this.draft = null;
    this.root.innerHTML = `<div class="quiz is-fill">
      <div class="top">${bar}
        <div class="ask"><div class="kind">${name(t)}${this.section.en ? `: ${name(this.section)}` : ''}</div>${over ? `<div class="big">${missing.length ? tr(`${found.size} of ${items.length} found`, `${found.size} von ${items.length} gefunden`) : tr('All of them!', 'Alle gefunden!')}</div>` : `<input id="fill" class="field" type="text" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" enterkeyhint="done" aria-label="${tr('Type a name', 'Namen eintippen')}" placeholder="${tr('Type any name you know', 'Tippe Namen, die du kennst')}">`}</div></div>
      ${zoomButtons()}
      <div class="foot" aria-live="polite">${over ? `<div class="panel">${missing.length ? `<p class="kind">${tr('Missing', 'Es fehlen')}</p><p class="rest">${missing.map((i) => esc(pairText(t, i))).sort((a, b) => a.localeCompare(b, ui.lang)).join(', ')}</p>` : ''}<div class="two">${missing.length ? `<button data-do="practise">${tr('Practise these', 'Diese üben')}</button>` : ''}<button class="main" data-do="quit">${tr('Done', 'Fertig')}</button></div></div>` : `<p class="tell" ${this.text ? '' : 'hidden'}>${esc(this.text)}</p><button class="ghost" data-do="rest">${tr('Show the rest', 'Den Rest zeigen')}</button>`}</div></div>`;
    const field = this.root.querySelector('#fill');
    if (field) { field.value = typed; field.focus({ preventScroll: true }); }
    // the newest name first, so that its label surely fits
    map.clearMarks();
    if (t.kind === 'country' || t.kind === 'state') { map.quiet = false; map.asked = new Set(map.view.id !== 'world' || over ? items : found); } // on the whole world only the found ones get a ring
    const put = (i, color) => { for (const p of partsOf(map, t, i)) map.paint.set(p, { fill: color }); const a = anchorOf(map, t, i); if (a) map.labels.push({ x: a[0], y: a[1], text: name(answerOf(t, i)), color, soft: true }); };
    if (over) for (const i of missing) put(i, c.warn);
    for (const i of [...found].reverse()) put(i, c.right);
    if (over) { map.setInset(covered(this.root, map)); map.fit(map.lastFrame, 300); }
    map.draw();
  }
}

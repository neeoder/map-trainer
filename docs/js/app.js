// Pages and navigation. The address after "#" says which page is open, so that "back" works everywhere.
import { ui, tr, name, load, loadView, loadLayer, topics, topic, arrange, places, VIEWS, SECTIONS, loadFlags, loadHooks, hookOf, flag, answerOf, pairText, tappedName } from './data.js';
import { MapView } from './map.js';
import { Sitting, Test, Practice, level, mastery } from './learn.js';
import * as counting from './count.js';
import { count, total, bar, percent, waiting, shade, useColours } from './count.js';
import { LEVELS, legend, num, when, placeLine, dayLine, hardest, mixups, statsPage, placeTable } from './stats.js';
import { known } from './hints.js';
import { Quiz, showMap, partsOf, anchorOf, onGlobe, viewButton, zoomButtons, beside, icon, esc, langSwitch, sayButton, typing } from './quiz.js';
import { WHOLE, toPlace } from './globe.js';
import { Fill, sectionOf } from './fill.js';
import { store, save, reset, broken } from './store.js';
import { movePage, moveAction, importFrom, pairPage, syncState, tellState } from './move.js';
import { begin, sync, syncing, linked, stuck } from './gist.js';
import { namesOf } from './names.js';
import { zonesFor, paintZones, zoneNames, partAt, nearby, spotOf, clockPanel, tellClock, tellPlace, setMoment, stopDay, playDay, keepTime } from './zones.js';
import { Search, closeUp } from './search.js';
import { orderPage, orderAction, listen, grip } from './order.js';
import { speak, hush, canSpeak } from './voice.js';
import { tomorrow, addToCalendar } from './calendar.js';

const root = document.getElementById('ui');
const css = getComputedStyle(document.documentElement), color = (n) => css.getPropertyValue(`--${n}`).trim();
const COLORS = { space: color('bg'), sea: color('sea'), land: color('land'), context: color('context'), border: color('sea'), ring: '#8c95a8', ringFill: 'rgb(140 149 168 / .28)', river: '#6f96c4', relief: 'rgb(214 178 122 / .3)', grid: 'rgb(237 239 244 / .06)', rim: 'rgb(157 166 181 / .3)', seam: '#ddd5ff', dot: color('text'), tag: 'rgb(13 15 19 / .92)', accent: color('accent'), right: color('right'), wrong: color('wrong'), warn: color('warn'), text: color('text'), soft: '#c9cfda', edge: 'rgb(13 15 19 / .88)' };
const LEVEL = { shaky: '#c4893b', learned: color('learned'), solid: color('right') };
const TINT = { land: '#706d9d', sea: '#5d5884', thing: '#988cdb' }; // everything highlighted; the tapped place then gets the accent itself
const map = new MapView(document.querySelector('#stage canvas'));
map.setColors(COLORS);

let quiz = null, pending = null, result = null, chosen = null, looking = null, found = null, colourBy = 'place';
const MINUTES = [10, 20, 30, 45, 60, 90];
const wide = () => innerWidth > 760;
const isOn = (t) => store.on[t.id] ?? !['more', 'about'].includes(t.part); // extra topics are off until switched on
const fact = (t, i) => store.facts[`${t.id}:${i}`];
const go = (hash) => { if (location.hash === hash) route(); else location.hash = hash; };

const twins = (id, a, b) => !!known(topic(id), a, b);
const header = (title, back) => `<header>${back ? `<button class="round" data-do="go" data-v="${back}" aria-label="${tr('Back', 'Zurück')}">${icon('back')}</button>` : ''}<h1>${title}</h1>${langSwitch()}</header>`;
let tops = {}; // how far down: a page that is drawn again stays where it is, and the first page is found the way it was left
const page = (html) => { const here = location.hash; root.innerHTML = `<div class="page" data-at="${here}"><main class="sheet">${html}</main></div>`; root.firstChild.scrollTop = tops[here] ?? 0; };
const link = (to, text) => `<button data-do="go" data-v="${to}">${text}</button>`;

// ---- pages

function plan() { // what Learn would do now
  const list = topics.filter(isOn), next = list.find((t) => t.items.some((i) => (fact(t, i)?.s ?? 0) < 2));
  const sum = total(list), { due, fade } = sum, again = waiting(list).next;
  const item = next && (next.items.find((i) => fact(next, i)?.s === 1) ?? next.items.find((i) => !fact(next, i)?.s));
  return { list, next, due, fade, sum, again, group: next && next.groups.length > 1 ? next.group.get(item) : null };
}
/** Minutes it takes to ask so many solid places once. */
const refreshing = (n) => Math.max(1, Math.round(n / 10));
const minutes = () => `<div class="mins" role="group" aria-label="${tr('Minutes', 'Minuten')}">${MINUTES.map((m) => `<button data-do="minutes" data-v="${m}" aria-pressed="${store.minutes === m}">${m}</button>`).join('')}</div>`;

function home() {
  const p = plan(), c = p.next && count(p.next);
  let head;
  if (!p.list.length) head = `<div><p class="next">${tr('Nothing is switched on', 'Nichts ist eingeschaltet')}</p><p class="dim">${tr('Switch on below what you want to learn.', 'Schalte unten ein, was du lernen willst.')}</p></div>`;
  else if (p.next) {
    const parts = [c.new && tr(`${c.new} new`, `${c.new} neu`), c.shaky && tr(`${c.shaky} shaky`, `${c.shaky} wackelig`), p.due && tr(`${p.due} to re-check`, `${p.due} zu kontrollieren`), p.fade && tr(`${p.fade} to refresh`, `${p.fade} aufzufrischen`)].filter(Boolean);
    head = `<div><p class="next">${name(p.next)}${p.group ? `: ${name(p.group)}` : ''}</p><p class="dim">${parts.join(', ')}</p></div>${minutes()}<button class="main start" data-do="learn">${tr(`Learn for ${store.minutes} minutes`, `${store.minutes} Minuten lernen`)}</button>`;
  } else if (p.due) head = `<div><p class="next">${tr('Re-checks', 'Kontrolle')}</p><p class="dim">${tr(`${p.due} places are due`, `${p.due} sind fällig`)}</p></div>${minutes()}<button class="main start" data-do="learn">${tr('Start', 'Los')}</button>`;
  else if (p.fade) head = `<div><p class="next">${tr('Refresh', 'Auffrischen')}</p><p class="dim">${tr(`${p.fade} solid places haven’t been asked for weeks. That takes about ${refreshing(p.fade)} minutes.`, `${p.fade} Orte, die sitzen, waren seit Wochen nicht dran. Das dauert etwa ${refreshing(p.fade)} Minuten.`)}</p></div>${minutes()}<button class="main start" data-do="fade">${tr('Start', 'Los')}</button>`;
  else head = `<div><p class="next">${tr('Everything is learned for now', 'Für jetzt ist alles gelernt')}</p><p class="dim">${p.again < Infinity ? tr(`The next re-check is due ${when(p.again)}.`, `Die nächste Kontrolle ist ${when(p.again)} fällig.`) : tr('More topics are waiting below.', 'Weiter unten warten noch mehr Themen.')}</p></div>${minutes()}`;
  if (p.fade && (p.next || p.due)) head += `<button data-do="fade">${tr(`Only refresh ${p.fade} solid ones, about ${refreshing(p.fade)} min`, `Nur auffrischen: ${p.fade} Orte, etwa ${refreshing(p.fade)} min`)}</button>`;
  if (p.sum.can || p.sum.shaky) head += `<button data-do="repeat">${tr('Only repeat, nothing new', 'Nur wiederholen, nichts Neues')}</button>`;
  const row = (t) => { const k = count(t), on = isOn(t); return `<div class="row pair ${on ? '' : 'off'}" data-id="${t.id}">${grip(t)}<button class="open" data-do="go" data-v="#topic/${t.id}"><span>${name(t)}</span><span class="num">${k.learned + k.solid} / ${t.items.length}</span>${bar(k)}</button><button class="flip" role="switch" aria-checked="${on}" data-do="toggle" data-v="${t.id}" aria-label="${tr(`Learn: ${name(t)}`, `${name(t)} lernen`)}"></button></div>`; };
  const list = (s) => { const ts = topics.filter((t) => t.section === s.id), any = ts.some(isOn); return !ts.length ? '' : `<div class="head" data-section="${s.id}"><h2>${name(s)}</h2><button class="link" data-do="all" data-v="${s.id}">${any ? tr('All off', 'Alle aus') : tr('All on', 'Alle an')}</button></div>${ts.map(row).join('')}`; };
  page(`${header('Map Trainer')}
    ${p.list.length ? `<button class="total" data-do="go" data-v="#stats"><span>${tr(`<b>${num(p.sum.can)}</b> of ${num(p.sum.all)} known`, `<b>${num(p.sum.can)}</b> von ${num(p.sum.all)} gekonnt`)}</span><span>${percent(p.sum.can, p.sum.all)}${tr('%', ' %')}</span>${bar(p.sum)}</button>` : ''}
    <section>${head}</section>
    <nav class="links">${link('#map', tr('Look around', 'Umsehen'))}${link('#stats', tr('Statistics', 'Statistik'))}${link('#move', `${tr('Devices', 'Geräte')}${linked() ? ` <small class="dim" data-sync="short">${syncState(true)}</small>` : ''}`)}${link('#settings', tr('Settings', 'Optionen'))}</nav>
    ${stuck() ? `<p class="warnline">${tr('Your devices are not kept up to date any more. “Devices” says why.', 'Deine Geräte gleichen sich nicht mehr ab. Unter „Geräte“ steht, warum.')}</p>` : ''}
    ${broken ? `<p class="warnline">${tr('This browser does not store anything, so your progress will be lost.', 'Dieser Browser speichert nichts, dein Fortschritt geht verloren.')}</p>` : ''}
    <section><div class="head"><h2>${tr('Topics', 'Themen')}</h2><button class="link" data-do="go" data-v="#order">${tr('Change the order', 'Reihenfolge ändern')}</button></div>${legend()}</section>
    <div class="order">${SECTIONS.map(list).join('')}</div>`);
  background(p.next ?? topic('place'));
}

const regions = (t) => { // everything, whole continents, single groups
  const all = [['all', tr('Everything', 'Alles'), t.items]];
  const views = [...new Set(t.groups.map((g) => g.view))];
  if (views.length > 1) for (const v of views) all.push([`v-${v}`, name(VIEWS.find((x) => x.id === v)), t.groups.filter((g) => g.view === v).flatMap((g) => g.items)]);
  if (t.groups.length > 1) for (const g of t.groups) all.push([g.id, `· ${name(g)}`, g.items]);
  return all;
};
const regionSelect = (t, id, fits = () => true) => `<select id="${id}" aria-label="${tr('Region', 'Region')}">${regions(t).filter((r) => fits(r[0])).map(([v, n, l]) => `<option value="${v}">${esc(n)} (${l.length})</option>`).join('')}</select>`;

function topicPage(id) {
  const t = topic(id);
  if (!t) return go('#');
  const c = count(t), forms = [['tap', tr('Tap the place', 'Auf der Karte antippen')], ['name', tr('Name it', 'Benennen')], ['choose', tr('Choose from four', 'Aus vier wählen')], ['mix', tr('Tap and name, mixed', 'Antippen und benennen gemischt')]];
  if (t.only) forms.length = 0;
  if (t.flag) forms.splice(2, 0, ['pick', tr('Find the flag among four', 'Flagge unter vier finden')]);
  page(`${header(name(t), '#')}
    <section>${legend()}<div class="tiles">${Object.entries(LEVELS).map(([k, n]) => `<div><b>${c[k]}</b><span class="dim">${tr(...n)}</span></div>`).join('')}</div></section>
    <section>${minutes()}<button class="main start" data-do="learn" data-v="${t.id}">${tr('Learn only this topic', 'Nur dieses Thema lernen')}</button>
      ${c.new < t.items.length ? `<button data-do="repeat" data-v="${t.id}">${tr('Only repeat, nothing new', 'Nur wiederholen, nichts Neues')}</button>` : ''}
      <button class="switch" role="switch" aria-checked="${isOn(t)}" data-do="toggle" data-v="${t.id}">${tr('Part of Learn on the first page', 'Beim Lernen auf der Startseite dabei')}</button></section>
    ${t.id === 'zone' ? `<section><button data-do="go" data-v="#map/zone">${tr('See the day move around the world', 'Den Tag um die Welt wandern sehen')}</button></section>` : ''}
    <section><h2>${tr('Free practice, does not change your progress', 'Freies Üben, ändert deinen Fortschritt nicht')}</h2><div class="pick">${regionSelect(t, 'p-region')}${forms.length ? `<select id="p-form" aria-label="${tr('Kind of question', 'Art der Frage')}">${forms.map(([v, n]) => `<option value="${v}">${n}</option>`).join('')}</select>` : ''}<button data-do="practice" data-v="${t.id}">${tr('Practise', 'Üben')}</button></div></section>
    ${t.only || t.flag ? '' : `<section><h2>${tr('Fill the map: type every name you can think of', 'Karte füllen: alle Namen eintippen, die dir einfallen')}</h2><div class="pick">${regionSelect(t, 'f-region', (r) => sectionOf(t, r))}<button data-do="fill" data-v="${t.id}">${tr('Fill the map', 'Karte füllen')}</button></div></section>`}
    <section><h2>${tr('Final test: every place once, without help', 'Abschlusstest: alles einmal, ohne Hilfe')}</h2><div class="pick">${regionSelect(t, 't-region')}<button data-do="test" data-v="${t.id}">${tr('Start the test', 'Test starten')}</button></div></section>
    ${t.rules ? `<section><h2>${tr('Easier to remember than every country by itself', 'Leichter zu merken als jedes Land einzeln')}</h2>${t.rules.map((r) => `<p>${esc(name(r))}</p>`).join('')}</section>` : ''}
    ${t.groups.length > 1 ? `<section><h2>${tr('Regions', 'Regionen')}</h2><div>${t.groups.map((g) => { const k = count(t, g.items); return `<div class="row"><span>${name(g)}</span><span class="num">${k.learned + k.solid} / ${g.items.length}</span>${bar(k)}</div>`; }).join('')}</div></section>` : ''}
    <section class="places"><details><summary>${tr('Every place with its numbers', 'Alle Orte mit ihren Zahlen')}</summary></details></section>
    <nav class="links">${link(`#map/${t.id}`, tr('Open the map', 'Karte öffnen'))}</nav>`);
  const d = root.querySelector('.places details');
  d.addEventListener('toggle', () => { if (d.open && !d.querySelector('table, p')) d.insertAdjacentHTML('beforeend', placeTable(t)); });
  background(t);
}

function settings() {
  const o = (v, n) => `<option value="${v}" ${store.naming === v ? 'selected' : ''}>${n}</option>`;
  page(`${header(tr('Settings', 'Optionen'), '#')}
    <section><h2>${tr('When you have to name a place', 'Wenn du einen Ort benennen sollst')}</h2><select data-change="naming">${o('auto', tr('Type on the PC, think on the phone', 'Am PC tippen, am Handy denken'))}${o('type', tr('Always type', 'Immer tippen'))}${o('think', tr('Always think, then compare', 'Immer denken, dann vergleichen'))}</select></section>
    <section><h2>${tr('On the globe instead of the flat map', 'Auf dem Globus statt auf der flachen Karte')}</h2>${[['cont', tr('Continents', 'Kontinente')], ['sea', tr('Oceans and seas', 'Ozeane und Meere')], ['land', tr('Cities, mountains, rivers, islands and lakes', 'Städte, Gebirge, Flüsse, Inseln und Seen')], ['other', tr('Countries, capitals, flags and regions', 'Länder, Hauptstädte, Flaggen und Regionen')]].map(([k, n]) => `<button class="switch" role="switch" aria-checked="${!!store.globe[k]}" data-do="globe" data-v="${k}">${n}</button>`).join('')}<p class="small dim">${tr('The button beside a question, on the first page and in Look around does the same.', 'Der Knopf neben einer Frage, auf der Startseite und beim Umsehen macht dasselbe.')}</p></section>
    <section><h2>${tr('Colours for what you know', 'Farben für das, was du kannst')}</h2><button class="switch" role="switch" aria-checked="${!!store.smooth}" data-do="smooth">${tr('Colour gradient instead of three fixed colours', 'Farbverlauf statt drei fester Farben')}</button>${legend()}<p class="small dim">${store.smooth ? tr('The better you know a place, the greener it gets: with every right answer, and a little less with every miss.', 'Je besser du einen Ort kannst, desto grüner wird er: mit jeder richtigen Antwort, und mit jedem Fehler etwas weniger.') : tr('On the maps, in the bars and in the statistics.', 'Auf den Karten, in den Balken und in der Statistik.')}</p></section>
    <section><h2>${tr('Voice', 'Stimme')}</h2><button class="switch" role="switch" aria-checked="${!!store.voice}" data-do="voice">${tr('Read every answer aloud', 'Jede Antwort vorlesen')}</button>${canSpeak() ? '' : `<p class="warnline">${tr('This device has no English voice.', 'Dieses Gerät hat keine deutsche Stimme.')}</p>`}</section>
    <section><h2>${tr('Progress', 'Fortschritt')}</h2><p>${linked() ? tr('It is stored in this browser and in your GitHub account.', 'Er liegt in diesem Browser und in deinem GitHub-Konto.') : tr('It is stored only in this browser.', 'Er liegt nur in diesem Browser.')}</p><nav class="links">${link('#move', tr('Devices, backup', 'Geräte, Sicherung'))}<button data-do="reset">${tr('Delete everything', 'Alles löschen')}</button></nav><p class="warnline" id="sure" hidden>${linked() ? tr('This deletes all progress on every connected device. Press again to do it.', 'Das löscht den Fortschritt auf allen verbundenen Geräten. Noch mal drücken, um alles zu löschen.') : tr('This cannot be undone. Press again to delete all progress.', 'Das lässt sich nicht rückgängig machen. Noch mal drücken, um alles zu löschen.')}</p></section>
    <section><h2>${tr('About', 'Über')}</h2><p class="small dim">${tr('Borders and places: Natural Earth. Flags: flag-icons by Panayiotis Lipiridis (MIT), those of the states from Wikimedia Commons. Font: Geist (OFL). 197 countries: the 193 members of the United Nations plus Vatican City, Palestine, Kosovo and Taiwan.', 'Grenzen und Orte: Natural Earth. Flaggen: flag-icons von Panayiotis Lipiridis (MIT), die der Bundesstaaten und Bundesländer von Wikimedia Commons. Schrift: Geist (OFL). 197 Länder: die 193 Mitglieder der Vereinten Nationen und dazu Vatikanstadt, Palästina, Kosovo und Taiwan.')}</p></section>`);
  background(topic('place'));
}

function donePage() {
  if (!result) return go('#');
  const { mode, engine, t } = result;
  const what = (key) => { const i = key.indexOf(':'), x = topic(key.slice(0, i)), item = key.slice(i + 1); return `<p>${x.flag ? flag(item) : ''}${esc(pairText(x, item))}</p>`; };
  if (mode === 'learn') {
    const s = engine.s.stats, spent = Math.round(engine.s.spent / 60000), p = plan(), sum = total(engine.topics);
    page(`${header(tr('Done for now', 'Fertig für jetzt'), '#')}
      <section><div class="tiles"><div><b>${s.learned.length}</b><span class="dim">${tr('newly learned', 'neu gelernt')}</span></div><div><b>${s.known.length}</b><span class="dim">${tr('already known', 'schon gewusst')}</span></div><div><b>${s.checked ? `${s.checkedRight} / ${s.checked}` : '–'}</b><span class="dim">${tr('re-checks right', 'Kontrollen richtig')}</span></div><div><b>${spent}</b><span class="dim">${tr('minutes', 'Minuten')}</span></div></div><button class="total" data-do="go" data-v="#stats"><span>${engine.topics.length > 1 ? tr('In total', 'Insgesamt') : name(engine.topics[0])}: ${tr(`<b>${num(sum.can)}</b> of ${num(sum.all)} known`, `<b>${num(sum.can)}</b> von ${num(sum.all)} gekonnt`)}</span><span>${percent(sum.can, sum.all)}${tr('%', ' %')}</span>${bar(sum)}</button></section>
      ${s.parked.length ? `<section><h2>${tr('Resting until next time', 'Ruht bis zum nächsten Mal')}</h2><div class="list">${s.parked.map(what).join('')}</div></section>` : ''}
      ${engine.s.open.size ? `<section><h2>${tr('Not finished, first in line next time', 'Nicht fertig, kommt nächstes Mal zuerst')}</h2><div class="list">${[...engine.s.open.keys()].map(what).join('')}</div></section>` : ''}
      <section><p>${tr('What you learned comes back three times, with a break each time: the difficult places after an hour, the others after four, the last time on another day. After that it is only refreshed after weeks and months.', 'Was du gelernt hast, kommt noch dreimal wieder, jedes Mal nach einer Pause: Schwieriges nach einer Stunde, der Rest nach vier, zuletzt an einem anderen Tag. Danach wird es nur noch nach Wochen und Monaten aufgefrischt.')}${p.due + p.fade ? ` ${tr(`${p.due + p.fade} places are due right now.`, `${p.due + p.fade} Orte sind jetzt schon fällig.`)}` : p.again < Infinity ? ` ${tr(`The next ones are due ${when(p.again)}.`, `Die nächsten sind ${when(p.again)} fällig.`)}` : ''}</p>${p.next || p.due || p.fade ? `<button data-do="learn">${tr(`Another ${store.minutes} minutes`, `Noch ${store.minutes} Minuten`)}</button>` : `<button data-do="repeat">${tr('Repeat until it sticks', 'Weiter wiederholen')}</button>`}<button class="main" data-do="go" data-v="#">${tr('To the first page', 'Zur Startseite')}</button></section>
      <section><h2>${tr('Put the next sitting into your calendar', 'Die nächste Sitzung in den Kalender eintragen')}</h2><input class="field" id="sitting" type="datetime-local" value="${tomorrow(Date.now(), p.next || p.due || p.fade ? 0 : p.again)}" aria-label="${tr('Day and time', 'Tag und Uhrzeit')}"><div class="two"><button data-do="calendar" data-v="google">Google ${tr('Calendar', 'Kalender')}</button><button data-do="calendar" data-v="file">${tr('Calendar file', 'Kalenderdatei')}</button></div></section>`);
    background(p.next ?? topic('place'));
  } else if (mode === 'test') {
    const miss = engine.results.filter((r) => !r.right), all = engine.results.length;
    page(`${header(tr('Test result', 'Testergebnis'), `#topic/${t.id}`)}
      <section><p class="next">${tr(`${all - miss.length} of ${all} right`, `${all - miss.length} von ${all} richtig`)}</p>${engine.i < engine.list.length ? `<p class="dim">${tr(`Stopped early, ${engine.list.length - engine.i} not asked.`, `Vorzeitig beendet, ${engine.list.length - engine.i} nicht gefragt.`)}</p>` : ''}</section>
      ${miss.length ? `<section><h2>${tr('Missed, comes back in Learn', 'Daneben, kommt beim Lernen wieder')}</h2><div class="list">${miss.map((r) => what(`${t.id}:${r.item}`)).join('')}</div></section><button class="main" data-do="learn" data-v="${t.id}">${tr('Learn these', 'Die jetzt lernen')}</button>` : ''}`);
    background(t);
  } else go(t ? `#topic/${t.id}` : '#stats');
}

// ---- the map behind the pages, coloured by what is known

let latest = 0;
async function background(t) {
  const mine = ++latest, v = onGlobe(t) ? 'globe' : t.kind === 'state' ? t.groups[0].view : 'world';
  root.firstChild.insertAdjacentHTML('afterbegin', viewButton(t));
  await Promise.all([loadView(v), t.layer && loadLayer(t.layer)]).catch(() => {});
  if (mine !== latest || quiz || !root.querySelector('.page')) return; // meanwhile another page was opened
  await showMap(map, t, { view: v }).catch(() => showMap(map, topic('place'), { view: 'world' }));
  if (mine !== latest || quiz || !root.querySelector('.page')) return;
  map.quiet = true; map.dots = null;
  const w = root.querySelector('.page').getBoundingClientRect();
  map.setInset(wide() ? { top: 0, right: 0, bottom: 0, left: w.width } : { top: 0, right: 0, left: 0, bottom: Math.round(innerHeight * 0.62) });
  paintKnown(t);
  map.fit(map.view.frames.all, 0);
}
function paintKnown(t) {
  map.clearMarks(); map.pulse = null;
  for (const i of t.items) { const l = level(fact(t, i)); if (l !== 'new') for (const p of partsOf(map, t, i)) map.paint.set(p, { fill: store.smooth ? shade(mastery(fact(t, i))) : LEVEL[l] }); }
  map.draw();
}
/** Everything there is in one colour, with its borders: nothing about what is known. */
function paintAll(t) {
  map.clearMarks(); map.pulse = null;
  const fill = !map.layer ? TINT.land : map.layer.under ? TINT.sea : TINT.thing, part = (p) => p.split('~')[0];
  for (const i of t.items) for (const p of partsOf(map, t, i)) map.paint.set(p, { fill });
  if (t.capital) for (const i of t.items) { const d = map.view.dots?.[i]; if (d) map.marks.push({ x: d[0], y: d[1], color: COLORS.text, r: 2.6 }); }
  map.light(t.id, t.kind === 'cont' ? (p) => (p === 'RU~AS' ? 'AS' : map.view.continents[part(p)]) : t.kind === 'set' ? (p) => t.items.filter((i) => t.things[i].set.includes(part(p))).join() : null);
}

// ---- look around: the whole map, tap to see what it is

async function mapPage(id, viewId) {
  const t = topic(id ?? '') ?? topic(colourBy);
  colourBy = t.id;
  const time = t.id === 'zone'; // the times of day instead of what is known, see zones.js
  const flat = t.kind === 'state' ? [t.groups[0].view] : t.kind === 'country' ? VIEWS.filter((v) => !v.state || (places.states[v.id] && !time)).map((v) => v.id) : [...new Set(t.groups.map((g) => g.view))];
  const vs = onGlobe(t) ? [...new Set(['world', ...flat])] : flat, v = vs.includes(viewId) ? viewId : vs[0]; // the whole globe can always be shown
  const shown = VIEWS.find((x) => x.id === v), st = shown.state && t.kind === 'country' ? topic(`st-${v}`) : t, round = onGlobe(st), here = [st.id, v, round].join();
  await Promise.all([loadFlags(), st.kind === 'state' && topic(`fl-${st.groups[0].view}`) && loadFlags(`flags-${st.groups[0].view}`)]);
  const before = map.view;
  const Z = time && await zonesFor(round ? 'globe' : v);
  await showMap(map, st, { view: round ? 'globe' : v });
  if (!location.hash.startsWith('#map')) return;
  map.dots = null; map.quiet = time || st.kind === 'cont' || (v === 'world' && !round);
  const held = document.activeElement?.closest?.('[data-do]')?.dataset.do; // this button is drawn anew and keeps the focus
  root.innerHTML = `<div class="tabs"><button class="round" data-do="go" data-v="#" aria-label="${tr('Back', 'Zurück')}">${icon('back')}</button>
      ${vs.length > 1 ? `<select data-change="view" aria-label="${tr('Section', 'Ausschnitt')}">${vs.map((x) => `<option value="${x}" ${x === v ? 'selected' : ''}>${name(VIEWS.find((y) => y.id === x))}</option>`).join('')}</select>` : ''}
      <select data-change="colour" aria-label="${tr('Colours show', 'Farben zeigen')}">${topics.map((x) => `<option value="${x.id}" ${x.id === t.id ? 'selected' : ''}>${name(x)}</option>`).join('')}</select>
      <div class="tools">${time ? '' : `<button data-do="lit" aria-pressed="${!!store.lit}">${tr('Highlight all', 'Alle hervorheben')}</button>`}<button data-do="names" aria-pressed="${!!(time ? store.zoneNames : store.names)}" ${store.lit || time ? '' : 'hidden'}>${tr('Names', 'Namen')}</button><button class="round" data-do="search" aria-label="${tr('Find a place', 'Ort suchen')}" title="${tr('Find a place', 'Ort suchen')}">${icon('find')}</button>${viewButton(st)}</div><span class="space"></span>${langSwitch()}</div>
    ${zoomButtons()}<div class="under foot"><div class="panel" id="card">${time ? `<div id="place"></div>${clockPanel()}` : ''}</div></div>`;
  if (held) root.querySelector(`[data-do=${held}]`)?.focus({ preventScroll: true });
  const room = () => { const p = root.querySelector('.under').getBoundingClientRect(), top = Math.max(...['.tabs', '.tools'].map((s) => root.querySelector(s).getBoundingClientRect().bottom)) + 4; map.setInset(beside() ? { top, left: p.right, right: 0, bottom: 0 } : { top, bottom: p.height + 8, left: 0, right: 0 }); const zoom = root.querySelector('.zoom'), f = map.free(); zoom.style.top = `${f.y + f.h / 2}px`; map.covers = [zoom, document.getElementById('card')].map((e) => e.getBoundingClientRect()).filter((r) => r.width).map((r) => [r.x - 4, r.y - 4, r.width + 8, r.height + 8]); };
  const spot = (c) => c.at ?? (c.part != null ? spotOf(map, Z, c.part) : null) ?? (c.capital ? map.view.dots?.[c.item] : null) ?? (c.item ? anchorOf(map, st, c.item) : map.anchor(c.id)); // `capital`: that is what was searched for
  if (found) chosen = { ...found, id: found.item, on: st.id + v };
  if (chosen && looking?.here !== here) chosen.at = null;
  if (chosen && (chosen.on !== st.id + v || !spot(chosen))) chosen = null; // the card stays open if its place is on this map as well
  const times = () => { // the colours and texts for the moment that is shown; the slider itself stays
    paintZones(map, Z, chosen); map.names = zoneNames(map, Z, chosen); tellClock();
    const e = document.getElementById('place'), open = e.querySelector('details')?.open;
    e.innerHTML = chosen ? `${tellPlace(Z, chosen)}${chosen.item ? `<p class="small dim">${tr('Learning', 'Lernstand')}: ${placeLine(fact(st, chosen.item))}</p>` : ''}` : `<p class="dim">${tr('Move the slider to let the day pass. Tap a country to see everything with the same time.', 'Verschieb den Regler, um den Tag wandern zu lassen. Tippe auf ein Land, um alles mit derselben Uhrzeit zu sehen.')}</p>`;
    if (open && e.querySelector('details')) e.querySelector('details').open = true;
    map.draw();
  };
  const draw = () => {
    if (time) { map.clearMarks(); map.pulse = null; if (chosen?.id && Z.of[chosen.id] && chosen.part == null) chosen.part = Z.of[chosen.id].find((i) => Z.parts[i].z === Z.home[chosen.id]) ?? null; const a = chosen && spot(chosen); if (a) map.labels.push({ x: a[0], y: a[1], text: tappedName(chosen.id), color: COLORS.accent, big: true }); times(); room(); return a; }
    const { item, id: raw } = chosen ?? {}, o = item && st.things[item], a = chosen && spot(chosen), dot = map.view.dots?.[raw];
    (store.lit ? paintAll : paintKnown)(st);
    if (item) for (const p of partsOf(map, st, item)) map.paint.set(p, { ...map.paint.get(p), ...((store.lit || st.under) && { fill: COLORS.accent }), line: COLORS.accent });
    if (dot && o?.cap) map.marks.push({ x: dot[0], y: dot[1], color: COLORS.text });
    if (a) map.labels.push({ x: a[0], y: a[1], text: chosen.capital ? tr(...o.cap) : o ? name(o) : tappedName(raw), color: COLORS.accent, big: true });
    const named = store.lit && store.names;
    if (named) map.names = namesOf(map, st, v, a && item);
    map.draw();
    document.getElementById('card').innerHTML = chosen ? card(st, item, raw) : `${store.lit ? '' : legend()}<p class="dim">${tr('Tap a place to see what it is.', 'Tippe auf einen Ort, um zu sehen, was es ist.')}</p>${named ? '<p class="small dim" id="more">&nbsp;</p>' : ''}`;
    room();
    return a;
  };
  map.onNames = (n) => { const e = document.getElementById('more'); if (e) e.innerHTML = !n ? '&nbsp;' : n === 1 ? tr('1 more name when you zoom in', '1 weiterer Name beim Heranzoomen') : tr(`${n} more names when you zoom in`, `${n} weitere Namen beim Heranzoomen`); };
  const show = (tapped) => { chosen = tapped; const a = draw(); if (a) map.bring(a); }; // null: a tap on the sea closes the card
  const open = draw(); // first the card: its height says how much room the map has
  const section = round ? map.view.frames[v] ?? WHOLE : map.view.frames.all;
  if (found && open) { // from the section, or from where the map is, to the place
    if (before === map.view) map.lastFrame = section; else map.fit(section, 0);
    map.fly(map.target(closeUp(map, st, found.item, open)), 700); document.body.classList.add('moved');
  } else {
    if (looking?.here !== here) map.fit(section, round && before === map.view ? 380 : 0);
    if (open) map.bring(open);
  }
  found = null; looking = { here, draw, topic: st, times: time ? () => { times(); room(); } : null };
  if (time) keepTime(times);
  map.measure = () => { if (time) times(); room(); return chosen && spot(chosen); };
  map.onTap = (x, y) => {
    if (finder.open) return finder.close(false);
    if (time) {
      const [id, part] = (map.nameAt(x, y) ?? map.hit(x, y) ?? nearby(map, x, y) ?? '').split('~');
      return show(id ? { item: st.things[id] ? id : null, id, part: part !== undefined ? +part : partAt(map, Z, id, x, y), on: st.id + v } : null);
    }
    const named = map.nameAt(x, y), raw = named ?? map.hit(x, y);
    if (named) return show({ item: named, id: named, on: st.id + v });
    if (!raw) return show(null);
    let item = st.items.includes(raw) || st.things[raw] ? raw : null;
    if (st.kind === 'cont') item = raw === 'RU~AS' ? 'AS' : raw === 'RU~EU' ? 'EU' : map.view.continents[raw];
    if (st.kind === 'set') item = st.items.filter((i) => st.things[i].set.includes(raw)).sort((p, q) => st.things[p].set.length - st.things[q].set.length)[0];
    const home = st.under && item && anchorOf(map, st, item); // a sea can be large: if the place of its name is out of sight, the name goes where the tap was
    show({ item, id: raw, on: st.id + v, at: home && !map.sees(home) ? (round ? toPlace(map, x, y) : map.toMap(x, y)) : null });
  };
}

function card(t, item, raw) {
  const o = item && t.things[item], other = (x) => (x.en === x.de ? '' : ` <span class="dim">${esc(ui.lang === 'de' ? x.en : x.de)}</span>`);
  if (!o) return `<p class="sol">${esc(tappedName(raw) ?? '')}</p>`;
  const about = t.kind === 'country' ? topics.filter((x) => x.part === 'about' && x.group.has(item)) : [];
  const asks = t.kind === 'country' ? ['place', 'cap', 'flag', ...about.filter(isOn).map((x) => x.id)] : t.kind === 'state' ? topics.filter((x) => x.groups[0].view === t.groups[0].view && x.kind === 'state').map((x) => x.id) : [t.id];
  const states = asks.map((id) => { const f = store.facts[`${id}:${item}`]; return `<span><i class="${level(f)}" ${store.smooth && f?.s ? `style="background:${shade(mastery(f))}"` : ''}></i>${name(topic(id))}: ${placeLine(f)}</span>`; }).join('');
  const hooks = asks.map((id) => store.notes[`${id}:${item}`]).filter(Boolean).map((n) => `<p class="mine">${esc(n)}</p>`).join('');
  const hints = asks.map((id) => [topic(id), hookOf(topic(id), item)]).filter((x) => x[1]).map(([x, h]) => (asks.length > 1 ? `<dt>${tr(...x.one)}</dt><dd>${esc(h)}</dd>` : `<p>${esc(h)}</p>`)).join('');
  return `<div class="flagrow">${['country', 'state'].includes(t.kind) ? flag(item, 'large') : ''}<div class="grow"><p class="sol">${esc(name(o))}${other(o)}</p>${o.cap ? `<p>${tr('Capital', 'Hauptstadt')}: ${esc(tr(...o.cap))}${other({ en: o.cap[0], de: o.cap[1] })}</p>` : ''}</div>${sayButton(o.cap ? `${name(o)}, ${tr(...o.cap)}` : name(o))}</div>${o.note ? `<p class="small">${esc(tr(...o.note))}</p>` : ''}${about.length ? `<dl>${about.map((x) => `<dt>${tr(...x.one)}</dt><dd>${esc(name(answerOf(x, item)))}</dd>`).join('')}</dl>` : ''}${hints ? (asks.length > 1 ? `<dl>${hints}</dl>` : hints) : ''}${hooks}${store.lit ? '' : `<div class="legend">${states}</div>`}`;
}

/** A result of the search: stays in the open topic if the place is part of it. */
const finder = new Search(root, () => looking?.topic, ({ t, item }) => {
  const st = looking.topic, same = st.things === t.things && st.items.includes(item);
  found = { item, capital: !!t.capital };
  go(`#map/${same ? colourBy : t.id}/${t.group.get(item).view}`);
});

// ---- starting and ending

function start(mode, t, repeat = false, waited = false) {
  const region = (id) => { const v = document.getElementById(id).value; return regions(t).find((r) => r[0] === v)[2]; };
  let engine, section;
  if (mode === 'learn' && syncing() && !waited) { // so that nothing is asked that was just learned on another device
    const here = location.hash;
    for (const b of root.querySelectorAll('[data-do=learn], [data-do=repeat], [data-do=fade]')) b.disabled = true;
    return Promise.race([syncing(), new Promise((r) => setTimeout(r, 2000))]).then(() => { if (location.hash === here && !quiz) start(mode, t, repeat, true); });
  }
  if (mode === 'learn') {
    const list = t ? [t] : topics.filter(isOn);
    if (!list.length) return;
    engine = new Sitting({ topics: list, facts: store.facts, pairs: store.pairs, mixed: store.mixed, times: store.times, minutes: store.minutes, twins, repeat });
    store.sittings++;
    navigator.storage?.persist?.().catch(() => {});
  } else if (mode === 'fill') { engine = { items: region('f-region') }; section = sectionOf(t, document.getElementById('f-region').value); }
  else if (mode === 'test') engine = new Test({ topic: t, items: region('t-region'), facts: store.facts });
  else if (t) engine = new Practice({ topic: t, items: region('p-region'), form: document.getElementById('p-form')?.value });
  else engine = new Practice({ entries: mode === 'hard' ? hardest() : mixups().flatMap(([x, a, b]) => [[x, a], [x, b]]), form: 'mix' });
  if (!t && mode !== 'learn') mode = 'practice';
  pending = { mode, engine, t, section };
  go('#go');
}

function play() {
  if (!pending) return go('#');
  const { mode, engine, t, section } = pending; pending = null;
  root.innerHTML = '';
  if (mode === 'fill') {
    const practise = (items) => { quiz = null; pending = { mode: 'practice', engine: new Practice({ topic: t, items, form: 'mix' }), t }; play(); };
    quiz = new Fill({ root, map, topic: t, items: engine.items, section, onPractise: practise, onEnd: () => { quiz = null; sync(); if (location.hash === '#go') location.replace(`#topic/${t.id}`); } });
    return quiz.next().catch(fail);
  }
  quiz = new Quiz({ root, map, engine, mode, onEnd: () => { quiz = null; sync(); result = { mode, engine, t }; if (location.hash === '#go') location.replace('#done'); } });
  quiz.next().catch(fail);
  if (mode === 'learn' && engine.s.n === 0 && !engine.q) quiz = null;
}

function route() {
  const [where, a, b] = location.hash.slice(1).split('/'), old = root.querySelector('.page');
  tops = { '': tops[''], ...(old && { [old.dataset.at]: old.scrollTop }) };
  if (where !== 'go') { pending = null; if (quiz) quiz.finish(true); }
  hush();
  stopDay(); if (!quiz) map.measure = null;
  if (where !== 'map') { map.onTap = () => {}; chosen = looking = null; map.zones = null; }
  if (where.startsWith('pair=')) { page(pairPage(header, where.slice(5))); return background(topic('place')); }
  if (where.startsWith('t=')) return importFrom(where.slice(2), () => go('#move'));
  ({ '': home, topic: () => topicPage(a), settings, stats: () => { page(statsPage(header, isOn)); background(plan().next ?? topic('place')); }, map: () => mapPage(a, b).catch(fail), go: play, done: donePage, move: () => { page(movePage(header)); background(topic('place')); }, order: () => { page(orderPage(header, isOn)); background(plan().next ?? topic('place')); } }[where] ?? home)();
}
const fail = (e) => { console.error(e); page(`${header('Map Trainer', '#')}<p>${tr('Something could not be loaded. Check the connection and try again.', 'Etwas konnte nicht geladen werden. Prüfe die Verbindung und versuch es noch mal.')}</p><button class="main" data-do="reload">${tr('Try again', 'Noch mal')}</button>`); };

root.addEventListener('click', (e) => {
  const b = e.target.closest('[data-do]');
  if (!b) return;
  const { do: what, v } = b.dataset;
  if (what === 'lang') { ui.lang = store.lang = v; document.documentElement.lang = v; save(); return quiz ? (quiz.phase === 'mixup' && !quiz.paused ? quiz.contrast() : quiz.render()) : route(); }
  if (quiz) return quiz.act(what, v);
  if (what === 'go') return go(v);
  if (what === 'minutes') { store.minutes = +v; save(); return route(); }
  if (what === 'learn' || what === 'repeat' || what === 'fade') return start('learn', v && topic(v), what === 'fade' ? 'fade' : what === 'repeat');
  if (what === 'practice' || what === 'test' || what === 'fill') return start(what, topic(v));
  if (what === 'hard' || what === 'pairs') return start(what);
  if (what === 'toggle') { store.on[v] = !isOn(topic(v)); save(); route(); return root.querySelector(`[data-do=toggle][data-v="${v}"]`)?.focus({ preventScroll: true }); }
  if (what === 'all') { const ts = topics.filter((t) => t.section === v), any = ts.some(isOn); for (const t of ts) store.on[t.id] = !any; save(); return route(); }
  if (['up', 'down', 'unsort'].includes(what)) return orderAction(what, b, route);
  if (what === 'say') return speak(v);
  if (what === 'zoom') return map.step(v);
  if (what === 'search') return finder.open ? finder.close() : finder.show();
  if (what === 'hit') return finder.choose(+v);
  if (what === 'globe') {
    store.globe[v] = !store.globe[v]; save();
    const home = looking && ['sea', 'land'].includes(v) && !store.globe[v] && chosen?.item && topic(colourBy).group.get(chosen.item)?.view; // no flat map has all seas or all rivers: the one with the open card
    if (home) { chosen.on = colourBy + home; history.replaceState(null, '', `#map/${colourBy}/${home}`); }
    route(); return root.querySelector(`[data-do=globe][data-v="${v}"]${b.matches('.view') ? '.view' : ':not(.view)'}`)?.focus({ preventScroll: true });
  }
  if (what === 'lit' || what === 'names') { const k = looking?.times ? 'zoneNames' : what; store[k] = !store[k]; save(); b.setAttribute('aria-pressed', store[k]); if (!looking?.times) root.querySelector('[data-do=names]').hidden = !store.lit; return looking?.draw(); }
  if (what === 'day') { if (!looking?.times) return showDay(b); return playDay(looking.times); }
  if (what === 'now') { stopDay(); setMoment(null); return looking.times(); }
  if (what === 'smooth') { store.smooth = !store.smooth; save(); useColours(); route(); return root.querySelector('[data-do=smooth]').focus({ preventScroll: true }); }
  if (what === 'voice') { store.voice = !store.voice; save(); route(); return store.voice && speak(tr('Read every answer aloud', 'Jede Antwort vorlesen')); }
  if (what === 'calendar') return addToCalendar(v, document.getElementById('sitting').value, store.minutes);
  if (what === 'reload') return location.reload();
  if (what === 'reset') { const s = document.getElementById('sure'); if (s.hidden) s.hidden = false; else { reset(); useColours(); go('#'); } return; }
  moveAction(what, v, route);
});
useColours();
listen(root, (id) => { if (location.hash.length > 1) return; route(); root.querySelector(`[data-id="${id}"] .grip`).focus({ preventScroll: true }); }); // on the first page another topic may be the next one now
const showDay = (e) => { const col = e.closest?.('.col'), out = document.getElementById('day'); if (col && out) { root.querySelectorAll('.col.shown').forEach((c) => c.classList.remove('shown')); col.classList.add('shown'); out.innerHTML = dayLine(col.dataset.v); } };
root.addEventListener('pointerover', (e) => showDay(e.target));
root.addEventListener('focusin', (e) => showDay(e.target));
root.addEventListener('change', (e) => {
  const what = e.target.dataset.change, v = e.target.value;
  if (what === 'naming') { store.naming = v; save(); }
  if (what === 'view') location.replace(`#map/${colourBy}/${v}`);
  if (what === 'colour') { const cur = location.hash.split('/')[2]; location.replace(`#map/${v}${cur ? `/${cur}` : ''}`); }
  if (e.target.classList.contains('hook')) { const n = e.target.value.trim(); if (n) store.notes[e.target.dataset.key] = n; else delete store.notes[e.target.dataset.key]; save(); }
});
root.addEventListener('input', (e) => { if (e.target.id === 'hour') { stopDay(); setMoment(+e.target.value); return looking?.times?.(); } if (e.target.classList.contains('hook')) store.notes[e.target.dataset.key] = e.target.value; });
addEventListener('hashchange', route);
addEventListener('resize', () => { if (!quiz && !location.hash.startsWith('#map')) route(); });
addEventListener('pagehide', save);

/** Another device or another tab knew more: shows it, unless something is being typed, dragged or looked at on the map. */
function news() {
  ui.lang = store.lang; document.documentElement.lang = ui.lang; arrange(store.order); useColours();
  if (quiz || pending || root.querySelector('.held') || location.hash.startsWith('#map') || document.activeElement?.matches('input, select')) return;
  route();
}

ui.lang = store.lang; document.documentElement.lang = ui.lang;
load().then(() => { arrange(store.order); route(); begin({ busy: () => !!(quiz || pending), news, told: tellState }); if (Object.values(store.globe).some(Boolean)) loadView('globe').catch(() => {}); }, fail);
loadHooks();
if ('serviceWorker' in navigator && location.hostname !== 'localhost') navigator.serviceWorker.register('sw.js').catch(() => {});
window.trainer = { map, store, topics, finder, count: counting, get quiz() { return quiz; }, typing }; // for tests in the console

// The statistics: everything that is learned, the days, the topics, and the places that go wrong most often.
import { ui, tr, name, topic, topics, answerOf } from './data.js';
import { store } from './store.js';
import { level, dueAt, asked } from './learn.js';
import { dayKey, count, total, bar, percent, record, timeToGo, waiting, gradient } from './count.js';
import { esc } from './quiz.js';

export const LEVELS = { solid: ['solid', 'sitzt'], learned: ['learned', 'gelernt'], shaky: ['shaky', 'wackelig'], new: ['new', 'neu'] };
/** What the four colours mean; with numbers if there are some. */
export const legend = (c) => (store.smooth && !c ? `<div class="legend"><span><i class="new"></i>${tr(...LEVELS.new)}</span><span>${tr(...LEVELS.shaky)}<i class="scale" style="background:${gradient}"></i>${tr(...LEVELS.solid)}</span></div>` : `<div class="legend">${Object.entries(LEVELS).map(([k, n]) => `<span><i class="${k}"></i>${tr(...n)}${c ? ` <b>${num(c[k])}</b>` : ''}</span>`).join('')}</div>`);

export const num = (n) => n.toLocaleString(ui.lang);
/** 25 min, 1 h 20 min */
export function span(ms) { const m = Math.max(1, Math.round(ms / 60000)); return m < 60 ? `${m} min` : `${Math.floor(m / 60)} h${m % 60 ? ` ${m % 60} min` : ''}`; }
const about = (ms) => span(ms < 36e5 ? Math.ceil(ms / 3e5) * 3e5 : Math.ceil(ms / 6e5) * 6e5); // rounded up to 5 or 10 minutes
const secs = (ms) => `${(ms / 1000).toLocaleString(ui.lang, { minimumFractionDigits: 1, maximumFractionDigits: 1 })} s`;
const clock = (t) => new Date(t).toLocaleTimeString(ui.lang === 'de' ? 'de' : 'en-GB', { hour: '2-digit', minute: '2-digit' });
const date = (t) => new Date(t).toLocaleDateString(ui.lang === 'de' ? 'de' : 'en-GB', { day: 'numeric', month: 'long', ...(new Date(t).getFullYear() !== new Date().getFullYear() && t - Date.now() > 180 * 864e5 && { year: 'numeric' }) });
/** today at 16:40, tomorrow, on 14 January */
export const when = (t) => (t <= Date.now() ? tr('now', 'jetzt') : dayKey(t) === dayKey() ? tr(`today from ${clock(t)}`, `heute ab ${clock(t)} Uhr`) : dayKey(t) === dayKey(Date.now() + 864e5) ? tr('tomorrow', 'morgen') : tr(`on ${date(t)}`, `am ${date(t)}`));

/** How it went with one place so far: "5 of 7 right, usually in 2.4 s, comes back tomorrow". */
export function placeLine(f) {
  const n = asked(f), at = dueAt(f);
  return [tr(...LEVELS[level(f)]), n && tr(`${n - f.m} of ${n} right`, `${n - f.m} von ${n} richtig`), f?.w && tr(`usually in ${secs(f.w)}`, `meist in ${secs(f.w)}`), at < Infinity && tr(`comes back ${when(at)}`, `kommt wieder: ${when(at)}`)].filter(Boolean).join(', ');
}

// ---- days

const dateOf = (key, how) => new Date(`${key}T12:00`).toLocaleDateString(ui.lang === 'de' ? 'de' : 'en-GB', how);
function lastDays() { // a week, or more once there is more to show, up to four weeks
  const first = Object.keys(store.days).sort()[0], since = first ? Math.round((new Date(`${dayKey()}T12:00`) - new Date(`${first}T12:00`)) / 864e5) + 1 : 1;
  return Array.from({ length: Math.min(28, Math.max(7, since)) }, (_, i) => dayKey(Date.now() - i * 864e5)).reverse();
}
export function dayLine(key) {
  const d = store.days[key], day = key === dayKey() ? tr('Today', 'Heute') : dateOf(key, { weekday: 'long', day: 'numeric', month: 'long' });
  if (!d?.n && !d?.ms) return `<b>${day}</b> ${tr('nothing', 'nichts')}`;
  return `<b>${day}</b> ${span(d.ms)}, ${tr(`${num(d.got)} learned, ${num(d.n)} answers, ${percent(d.ok, d.n)}% right`, `${num(d.got)} gelernt, ${num(d.n)} Antworten, ${percent(d.ok, d.n)} % richtig`)}`;
}
function chart() {
  const days = lastDays(), min = days.map((k) => (store.days[k]?.ms ?? 0) / 60000), most = Math.max(...min, 10), step = [5, 10, 15, 30, 60, 120, 240].find((s) => most / s <= 3) ?? 480, top = Math.ceil(most / step) * step, few = days.length <= 7;
  const lines = Array.from({ length: top / step }, (_, i) => (i + 1) * step);
  const label = (k, i) => (few ? `${dateOf(k, { weekday: 'short' }).slice(0, 2)}` : (days.length - 1 - i) % 7 === 0 ? dateOf(k, { day: 'numeric', month: 'numeric' }) : '');
  return `<div class="chart" style="--n:${days.length}">
      ${lines.map((v) => `<span class="grid" style="bottom:${(v / top) * 100}%"><small>${v}</small></span>`).join('')}
      ${days.map((k, i) => `<button class="col" data-do="day" data-v="${k}" aria-label="${dayLine(k).replace(/<\/?b>/g, '')}"><i style="height:${(min[i] / top) * 100}%"></i><small>${label(k, i)}</small></button>`).join('')}</div>
    <p class="small" id="day" aria-live="polite">${dayLine(days.at(-1))}</p>
    <details><summary>${tr('As a table', 'Als Tabelle')}</summary><table><tr><th>${tr('Day', 'Tag')}</th><th>min</th><th>${tr('learned', 'gelernt')}</th><th>${tr('answers', 'Antworten')}</th><th>${tr('right', 'richtig')}</th></tr>${days.filter((k) => store.days[k]).reverse().map((k) => { const d = store.days[k]; return `<tr><td>${dateOf(k, { weekday: 'short', day: 'numeric', month: 'numeric' })}</td><td>${Math.round(d.ms / 60000)}</td><td>${num(d.got)}</td><td>${num(d.n)}</td><td>${percent(d.ok, d.n)}${tr('%', ' %')}</td></tr>`; }).join('')}</table></details>`;
}

// ---- places that go wrong

const split = (key) => { const i = key.indexOf(':'); return [topic(key.slice(0, i)), key.slice(i + 1)]; };
/** The places with the most misses, as [topic, item]. */
export const hardest = (list = topics, most = 10) => list.flatMap((t) => t.items.map((i) => [t, i, store.facts[`${t.id}:${i}`]])).filter(([, , f]) => f?.m).sort((a, b) => b[2].m - a[2].m || b[2].m / asked(b[2]) - a[2].m / asked(a[2])).slice(0, most).map(([t, i]) => [t, i]);
/** The pairs that were taken for each other most often: [topic, one, other, how often]. */
export const mixups = (most = 6) => Object.entries(store.mixed).sort((a, b) => b[1] - a[1]).map(([k, n]) => { const [t, pair] = split(k), [a, b] = pair.split('|'); return [t, a, b, n]; }).filter(([t, a, b]) => t?.things[a] && t.things[b]).slice(0, most);
/** What a place is called in a list: for capitals and the like together with the place. */
const called = (t, i) => esc(t.fact && !t.capital ? name(t.things[i]) : t.capital ? `${name(answerOf(t, i))} (${name(t.things[i])})` : name(t.things[i]));

const minus = (f) => tr(`${f.m} of ${asked(f)} wrong`, `${f.m} von ${asked(f)} falsch`);

// ---- the page

export function statsPage(header, isOn) {
  const on = topics.filter(isOn), c = total(on), days = Object.values(store.days), sum = (k) => days.reduce((a, d) => a + d[k], 0);
  const top = header(tr('Statistics', 'Statistik'), '#');
  if (!Object.values(store.facts).some((f) => f.s)) return `${top}<p>${tr('Numbers appear here as soon as you have answered the first questions.', 'Hier stehen Zahlen, sobald du die ersten Fragen beantwortet hast.')}</p>`;
  const togo = timeToGo(on), w = waiting(on), hard = hardest(), pairs = mixups(), first = Object.keys(store.days).sort()[0];
  const tile = (value, text) => `<div><b>${value}</b><span class="dim">${text}</span></div>`, row = (text, n) => `<div class="line"><span>${text}</span><b>${n}</b></div>`;
  const mine = topics.filter((t) => t.items.some((i) => store.facts[`${t.id}:${i}`]?.s));
  return `${top}
    <section>${on.length ? `<p class="next">${tr(`${num(c.can)} of ${num(c.all)} known`, `${num(c.can)} von ${num(c.all)} gekonnt`)}</p><div class="total">${bar(c)}</div>${legend(c)}
      <p>${!c.new && !c.shaky ? tr('Everything that is switched on has been learned.', 'Alles, was eingeschaltet ist, ist gelernt.') : togo ? tr(`At your pace it takes about ${about(togo)} more until everything that is switched on has been learned.`, `Bei deinem Tempo dauert es noch etwa ${about(togo)}, bis alles Eingeschaltete gelernt ist.`) : tr('After 15 learned places you will see here how long the rest takes at your pace.', 'Nach 15 gelernten Orten steht hier, wie lange der Rest bei deinem Tempo dauert.')}</p>` : `<p class="next">${tr('Nothing is switched on', 'Nichts ist eingeschaltet')}</p><p class="dim">${tr('The switches are on the first page.', 'Die Schalter sind auf der Startseite.')}</p>`}</section>
    <section><div class="tiles">${tile(days.length ? span(sum('ms')) : '–', tr('learning time', 'Lernzeit'))}${tile(num(sum('n')), tr('answers', 'Antworten'))}${tile(sum('n') ? `${percent(sum('ok'), sum('n'))}${tr('%', ' %')}` : '–', tr('of them right', 'davon richtig'))}${tile(sum('c') ? `${percent(sum('cr'), sum('c'))}${tr('%', ' %')}` : '–', tr('still known at re-checks', 'bei Kontrollen noch gewusst'))}</div></section>
    <section><h2>${tr('Minutes per day', 'Minuten pro Tag')}</h2>${chart()}</section>
    ${on.length ? `<section><h2>${tr('When learned places come back', 'Wann Gelerntes wiederkommt')}</h2><div>${row(tr('Now', 'Jetzt'), num(w.now))}${w.fade ? row(tr('Now, to refresh', 'Jetzt, zum Auffrischen'), num(w.fade)) : ''}${row(`${tr('Later today', 'Heute noch')}${w.today ? `, ${tr(`from ${clock(w.next)}`, `ab ${clock(w.next)} Uhr`)}` : ''}`, num(w.today))}${row(tr('Tomorrow', 'Morgen'), num(w.tomorrow))}${w.week ? row(tr('Within a week', 'In den nächsten 7 Tagen'), num(w.week)) : ''}${w.month ? row(tr('Within a month', 'In den nächsten 30 Tagen'), num(w.month)) : ''}${w.later ? row(tr('Later', 'Später'), num(w.later)) : ''}</div><p class="small dim">${tr('What is solid comes back after about 2 weeks, then after 6 weeks, 4 months and 10 months, so that you don’t forget it.', 'Was sitzt, kommt nach etwa 2 Wochen wieder, dann nach 6 Wochen, 4 Monaten und 10 Monaten, damit du es nicht vergisst.')}</p></section>` : ''}
    <section><h2>${tr('Topics', 'Themen')}</h2><div>${mine.map((t) => { const k = count(t), r = record(t), s = store.spent[t.id], go = timeToGo([t]); return `<button class="row" data-do="go" data-v="#topic/${t.id}"><span>${name(t)}</span><span class="num">${k.learned + k.solid} / ${t.items.length}</span>${bar(k)}<span class="sub">${[tr(`${percent(r.n - r.m, r.n)}% right`, `${percent(r.n - r.m, r.n)} % richtig`), r.ms && secs(r.ms), s?.ms > 3e4 && tr(`${span(s.ms)} spent`, `${span(s.ms)} gelernt`), go && tr(`about ${about(go)} to go`, `noch etwa ${about(go)}`)].filter(Boolean).join(' · ')}</span></button>`; }).join('')}</div></section>
    ${hard.length ? `<section><h2>${tr('Most often wrong', 'Am häufigsten falsch')}</h2><div>${hard.map(([t, i]) => `<div class="line"><span>${called(t, i)} <span class="dim">${name(t)}</span></span><span class="num">${minus(store.facts[`${t.id}:${i}`])}</span></div>`).join('')}</div><button data-do="hard">${tr('Practise these', 'Diese üben')}</button></section>` : ''}
    ${pairs.length ? `<section><h2>${tr('Mixed up most often', 'Am häufigsten verwechselt')}</h2><div>${pairs.map(([t, a, b, n]) => `<div class="line"><span>${called(t, a)} – ${called(t, b)} <span class="dim">${name(t)}</span></span><span class="num">${n}×</span></div>`).join('')}</div><button data-do="pairs">${tr('Practise these', 'Diese üben')}</button></section>` : ''}
    <p class="small dim">${first ? tr(`Time and answers have been counted since ${dateOf(first, { day: 'numeric', month: 'long', year: 'numeric' })}, only on this device.`, `Zeit und Antworten werden seit dem ${dateOf(first, { day: 'numeric', month: 'long', year: 'numeric' })} gezählt, nur auf diesem Gerät.`) : tr('Time and answers are counted from the next sitting on, only on this device.', 'Zeit und Antworten werden ab der nächsten Sitzung gezählt, nur auf diesem Gerät.')}</p>`;
}

const again = (t) => (t <= Date.now() ? tr('now', 'jetzt') : dayKey(t) === dayKey() ? clock(t) : dayKey(t) === dayKey(Date.now() + 864e5) ? tr('tomorrow', 'morgen') : new Date(t).toLocaleDateString(ui.lang === 'de' ? 'de' : 'en-GB', { day: 'numeric', month: 'short' }));
/** Every single place of a topic, the shaky ones first. */
export function placeTable(t) {
  const of = (i) => store.facts[`${t.id}:${i}`], groups = { shaky: [], learned: [], solid: [], new: [] };
  for (const i of t.items) groups[level(of(i))].push(i);
  const worse = (a, b) => of(b).m / asked(of(b)) - of(a).m / asked(of(a)) || (of(b).w ?? 0) - (of(a).w ?? 0);
  return Object.entries(groups).filter(([, l]) => l.length).map(([k, l]) => `<h3><i class="${k}"></i>${tr(...LEVELS[k])} (${l.length})</h3>${k === 'new' ? `<p class="small dim">${l.map((i) => called(t, i)).join(', ')}</p>`
    : `<table><tr><th>${tr('Place', 'Ort')}</th><th>${tr('right', 'richtig')}</th><th>${tr('usually', 'meist')}</th>${k !== 'shaky' ? `<th>${tr('again', 'wieder')}</th>` : ''}</tr>${l.sort(worse).map((i) => { const f = of(i), n = asked(f); return `<tr><td>${called(t, i)}</td><td>${n - f.m} / ${n}</td><td>${f.w ? secs(f.w) : '–'}</td>${k !== 'shaky' ? `<td>${again(dueAt(f))}</td>` : ''}</tr>`; }).join('')}</table>`}`).join('');
}

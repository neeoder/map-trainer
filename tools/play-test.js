// Run in the browser console of the local site: plays like a person, only faster, and checks every screen on the way.
//   const P = await import('/tools/play-test.js');
//   await P.everything('de')              every place of every topic: once missed, once named right
//   await P.learn({ minutes: 30 })        one sitting of Learn from the first page to the summary
//   await P.finalTest('place', 'sa')      the final test of a region
// Overwrites the progress that is stored for this address.
const $ = (s) => document.querySelector(s), $$ = (s) => [...document.querySelectorAll(s)];
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const perf = performance.now.bind(performance), date = Date.now.bind(Date), media = window.matchMedia.bind(window);
let skew = 0;
performance.now = () => perf() + skew; Date.now = () => date() + skew;
window.matchMedia = (q) => (q.includes('reduced-motion') ? { matches: true } : media(q)); // no camera flights, so that everything can be checked at once
Element.prototype.setPointerCapture = () => {};
export const later = (ms) => { skew += ms; };
let lines = 0; // how many lines about directions were compared on the globe

const { store, save, reset } = await import('/js/store.js');
const { apart } = await import('/js/globe.js');
const { answerOf, name, thing, ui, pairText } = await import('/js/data.js');
const { anchorOf, partsOf, beside, onGlobe } = await import('/js/quiz.js');
const { difference, known } = await import('/js/hints.js');
export const problems = [];
const errors = []; addEventListener('error', (e) => errors.push(e.message)); addEventListener('unhandledrejection', (e) => errors.push(String(e.reason)));
let where = '';
const bad = (text) => { const t = `${where}: ${text}`; if (!problems.includes(t)) problems.push(t); };

/** Taps like a finger: whatever lies on top at that spot gets the tap, and that has to be the map. */
function tap(p) {
  const o = { bubbles: true, clientX: p[0], clientY: p[1], pointerId: 1, pointerType: 'touch', isPrimary: true, button: 0 }, c = document.elementFromPoint(p[0], p[1]) ?? document.body;
  if (c !== $('#stage canvas')) bad(`a tap on the map lands on "${c.className || c.tagName}" (${trainer.quiz?.phase ?? 'no question'})`);
  c.dispatchEvent(new PointerEvent('pointerdown', o)); c.dispatchEvent(new PointerEvent('pointerup', o));
}
/** Turns the globe with one finger until a place is in sight, the way a person looks for it. */
function turnTo(p) {
  const { map } = trainer, c = $('#stage canvas'), send = (type, [x, y]) => c.dispatchEvent(new PointerEvent(type, { bubbles: true, clientX: x, clientY: y, pointerId: 1, pointerType: 'touch', isPrimary: true, button: 0 }));
  for (let n = 0; n < 12; n++) {
    const [, , facing] = map.toScreen(...p); if (facing > 0.6) return true;
    const f = map.free(), mid = [f.x + f.w / 2, f.y + f.h / 2], far = Math.min(f.w, f.h) * 0.35, left = ((p[0] - map.cam.x + 540) % 360) - 180, up = p[1] - map.cam.y, l = Math.hypot(left, up), was = apart([map.cam.x, map.cam.y], p);
    send('pointerdown', mid); for (let i = 1; i <= 6; i++) send('pointermove', [mid[0] - ((left / l) * far * i) / 6, mid[1] + ((up / l) * far * i) / 6]); send('pointerup', mid);
    if (Math.abs(left) > 20 && apart([map.cam.x, map.cam.y], p) > was + 0.01) bad('dragging turns the globe the wrong way');
  }
  return bad('the globe cannot be turned to the place');
}
const press = (sel) => { const b = $(sel); if (!b) return bad(`no button ${sel}`); b.click(); return true; };
const key = (e, k) => e.dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true }));

/** Things that are always wrong, whatever is on the screen. */
export function look() {
  const text = $('#ui').innerText, odd = /undefined|NaN|\[object|\bnull\b|: *$/m.exec(text);
  if (odd && location.hash !== '#move') bad(`strange text "${text.slice(Math.max(0, odd.index - 30), odd.index + 20).replace(/\n/g, ' / ')}"`);
  for (const e of $$('#ui button, #ui p, #ui .big, #ui select, #ui input, #ui h1, #ui .flag')) {
    const r = e.getBoundingClientRect(); if (!r.width) continue;
    if (r.right > innerWidth + 1 || r.left < -1) bad(`too wide: ${e.className || e.tagName} "${e.textContent.slice(0, 30)}"`);
    if (e.tagName === 'BUTTON' && r.height < 34) bad(`small button "${e.textContent.slice(0, 30)}"`);
    if (e.tagName === 'BUTTON' && e.scrollWidth > e.clientWidth + 1) bad(`text wider than its button: "${e.textContent.slice(0, 40)}"`);
  }
  for (const e of $$('#ui .flag')) {
    const r = e.getBoundingClientRect(), real = +e.style.getPropertyValue('--r');
    if (Math.abs(r.width / r.height / real - 1) > 0.05) bad(`a flag is squeezed: ${Math.round(r.width)} x ${Math.round(r.height)} instead of ${real} : 1`);
  }
  const ask = $('.quiz .ask'), foot = $('.quiz .foot');
  if (ask && foot) {
    const a = ask.getBoundingClientRect(), f = foot.getBoundingClientRect();
    if (f.height && f.top < a.bottom + (beside() ? 0 : 60)) bad(`only ${Math.round(f.top - a.bottom)} px of map left (${trainer.quiz?.phase})`);
    if (f.bottom > innerHeight + 1 && !beside()) bad('the lower panel leaves the screen');
  }
  while (errors.length) bad(`error: ${errors.shift()}`);
}
const free = () => { if (beside()) return { left: $('.quiz').getBoundingClientRect().right, top: 0, bottom: innerHeight }; const a = ($('.quiz .ask') ?? $('.quiz .bar')).getBoundingClientRect().bottom, f = $('.quiz .foot').getBoundingClientRect(); return { left: 0, top: a, bottom: f.height ? f.top : innerHeight }; };
const sight = (p, slack = 0) => { const f = free(); return p && (p[2] ?? 1) > 0.05 && p[0] >= f.left - slack && p[0] <= innerWidth + slack && p[1] >= f.top - slack && p[1] <= f.bottom + slack; };

/** Answers the question on the screen with real taps, clicks and keys. Returns what came of it. */
export function answer(right) {
  const quiz = trainer.quiz, { map } = trainer, { q } = quiz, t = q.topic, at = () => { const a = anchorOf(map, t, q.item); return a && map.toScreen(...a); };
  look();
  if (quiz.phase === 'mixup') { press('[data-do=go]'); return 'mixup'; }
  if (q.form === 'tap') {
    if (t.kind === 'cont' && onGlobe(t)) turnTo(anchorOf(map, t, q.item));
    if (!!map.view.globe !== onGlobe(t)) bad('the wrong kind of map');
    if (!sight(at())) bad('the place is not in sight');
    if (right) tap(t.kind === 'set' ? map.toScreen(...map.anchor(t.things[q.item].set[0])) : at()); // the middle of a region may lie outside of it
    else {
      const mine = new Set(partsOf(map, t, q.item)), others = t.items.filter((i) => i !== q.item && !partsOf(map, t, i).some((x) => mine.has(x))).map((i) => { const a = anchorOf(map, t, i); return [i, a && map.toScreen(...a)]; }).filter(([, p]) => sight(p, -8) && map.hit(...p));
      const o = others.sort((a, b) => Math.hypot(a[1][0] - at()[0], a[1][1] - at()[1]) - Math.hypot(b[1][0] - at()[0], b[1][1] - at()[1])).find(([, p]) => Math.hypot(p[0] - at()[0], p[1] - at()[1]) > 24);
      if (o) tap(o[1]); else press('[data-do=show]');
      if (quiz.phase === 'right') return 'lies inside'; // the Adriatic is a part of the Mediterranean
    }
  } else if (q.form === 'multi') {
    const set = t.set(q.item), wrong = quiz.options.find((i) => !set.includes(i));
    for (const i of set) press(`[data-do=flip][data-v="${i}"]`);
    if (!right) press(`[data-do=flip][data-v="${wrong ?? set[0]}"]`);
    if ($('[data-do=check]').disabled) press('[data-do=show]'); else press('[data-do=check]');
  } else if (quiz.options) press(`[data-do=pick][data-v="${right ? q.item : quiz.options.find((i) => i !== q.item)}"]`);
  else if ($('.answer input')) {
    const e = $('.answer input'); e.value = !right ? 'Xyzzy' : t.id === 'lang' ? name(answerOf(t, q.item)).split(/, | und | and /)[0] : name(answerOf(t, q.item));
    key(e, 'Enter');
  } else {
    press('[data-do=reveal]'); look();
    if (!$('.panel')?.innerText.includes(name(thing(t, q.item)))) bad('the shown answer is missing');
    press(`[data-do=knew][data-v="${right ? 1 : 0}"]`);
  }
  return quiz.phase;
}

/** After the answer: is the solution there, in words and on the map? */
function solution(right) {
  const quiz = trainer.quiz, { map } = trainer, { q } = quiz, t = q.topic;
  look();
  if (quiz.phase !== (right ? 'right' : 'wrong')) return bad(`${quiz.phase} instead of ${right ? 'right' : 'wrong'} (${q.form})`);
  const text = $('#ui').innerText;
  if (!text.includes(name(thing(t, q.item)))) bad(`the name is missing after a ${quiz.phase} answer`);
  if (!right && !text.includes(pairText(t, q.item).replace(/ +/g, ' '))) bad('the solution is missing in the panel');
  const { given } = quiz;
  if (!right && given && t.things[given] && map.view.globe && !known(t, q.item, given)) { // "X lies north of Y": do the latitudes agree?
    const line = difference(t, q.item, given, (i) => quiz.spot(i)), up = anchorOf(map, t, q.item)[1] - anchorOf(map, t, given)[1];
    if (line) lines++;
    if ((up < 0 ? / (nördlich|nordöstlich|nordwestlich)[ .]| north(-east|-west)?( of|\.)/ : / (südlich|südöstlich|südwestlich)[ .]| south(-east|-west)?( of|\.)/).test(line)) bad(`wrong direction: ${line}`);
  }
  const a = anchorOf(map, t, q.item);
  if (!right && a && !sight(map.toScreen(...a), 12)) bad(`the solution is behind the panel (${q.form})`);
}

const start = async (id, form, items) => { // practice, but with a fixed list of questions
  location.hash = `#topic/${id}`; await wait(60);
  look();
  if ($('#p-form')) $('#p-form').value = form;
  press('[data-do=practice]'); await wait(30);
  const quiz = trainer.quiz, t = trainer.topics.find((x) => x.id === id), list = [...items];
  quiz.engine.next = function next() { const item = list.shift(); return item ? (this.q = { key: `${id}:${item}`, topic: t, item, phase: 'practice', form, place: null }) : null; };
  await quiz.next();
};

/** `globe`: also the countries on the globe. The continents are there anyway. */
export async function everything(lang, { only = null, naming = 'type', globe = false } = {}) {
  Object.assign(store, { lang, naming, voice: false, globe: { cont: true, other: globe } }); ui.lang = lang; save();
  const t0 = perf(); let n = 0; const inside = [];
  for (const t of trainer.topics) {
    if (only && !only.includes(t.id)) continue;
    for (const form of t.only ? [t.only] : t.flag ? ['tap', 'name', 'pick'] : ['tap', 'name']) {
      for (const right of form === 'tap' ? [false] : form === 'pick' ? [false] : [true, false]) {
        await start(t.id, form, t.items);
        while (trainer.quiz && !trainer.quiz.closed) {
          const quiz = trainer.quiz, { item } = quiz.q;
          where = `${lang} ${innerWidth} ${t.id}:${item} ${form}`;
          const res = answer(right); n++;
          if (res === 'lies inside') inside.push(`${t.id}:${item}`); else solution(right);
          clearTimeout(quiz.timer);
          await quiz.next();
        }
        await wait(20);
      }
    }
  }
  return { questions: n, seconds: Math.round((perf() - t0) / 1000), inside, lines, problems: problems.length };
}

/** One sitting, started on the first page. `skill`: chance that a new fact is known; it rises with every question about it. */
export async function learn({ minutes = 30, skill = 0.3, lang = 'de', naming = 'type', think = 3500, topic = null, slip = 0.1, grow = 0.28, globe = store.globe } = {}) {
  Object.assign(store, { lang, naming, minutes, voice: false, globe }); ui.lang = lang; save();
  location.hash = topic ? `#topic/${topic}` : '#'; await wait(150); where = `${lang} first page`; look();
  press('.start'); await wait(60);
  const seen = new Map(), t0 = perf(), forms = {}; let n = 0, slips = 0, mixups = 0, parked = 0;
  while (trainer.quiz && !trainer.quiz.closed && n < 3000) {
    const quiz = trainer.quiz, { q } = quiz;
    where = `${lang} Learn ${q.key} ${q.form} ${q.phase}`;
    const c = seen.get(q.key) ?? 0, right = Math.random() < Math.min(0.97, skill + c * grow); seen.set(q.key, c + 1);
    later(think + Math.random() * 1500); forms[q.form] = (forms[q.form] ?? 0) + 1; n++;
    const res = answer(right);
    if (res !== 'lies inside' && res !== 'mixup') solution(right);
    if (quiz.phase === 'wrong' && $('[data-do=slip]') && Math.random() < slip) { const m = quiz.engine.s.stats.wrong; press('[data-do=slip]'); slips++; if (quiz.engine.s.stats.wrong !== m - 1) bad('the slip still counts as a miss'); }
    if (quiz.result?.parked) { parked++; const e = $('.hook'); if (!e) bad('no field for a memory hook'); else { e.value = 'Test'; e.dispatchEvent(new Event('change', { bubbles: true })); } }
    later(1200);
    clearTimeout(quiz.timer);
    if (quiz.phase === 'wrong') { press('[data-do=go]'); if (quiz.phase === 'mixup') { mixups++; look(); press('[data-do=go]'); } } else await quiz.next();
    for (let i = 0; i < 50 && !quiz.closed && quiz.phase !== 'ask'; i++) await wait(2);
  }
  await wait(120); where = `${lang} summary`; look();
  return { questions: n, forms, slips, mixups, parked, seconds: Math.round((perf() - t0) / 1000), page: location.hash, summary: $('.sheet')?.innerText.slice(0, 700), problems: problems.length };
}

export async function finalTest(id, region = 'all', { skill = 0.8, lang = 'de' } = {}) {
  Object.assign(store, { lang, naming: 'type', voice: false }); ui.lang = lang; save();
  location.hash = `#topic/${id}`; await wait(100);
  $('#t-region').value = region; press('[data-do=test]'); await wait(60);
  let n = 0, wrong = 0;
  while (trainer.quiz && !trainer.quiz.closed && n < 1000) {
    const quiz = trainer.quiz, { q } = quiz; where = `${lang} test ${q.key}`;
    const right = Math.random() < skill, i = quiz.engine.i;
    answer(right); n++;
    const last = quiz.engine.results.at(-1);
    if (quiz.engine.i !== i + 1) bad('the test did not go on');
    if (last && last.right !== right && right) bad('a right answer was counted as wrong');
    if (last && !last.right) wrong++;
    for (let k = 0; k < 50 && !quiz.closed && quiz.phase !== 'ask'; k++) await wait(2);
  }
  await wait(120); where = `${lang} test result`; look();
  return { questions: n, wrong, page: location.hash, result: $('.sheet')?.innerText.slice(0, 300), problems: problems.length };
}

/** Every page, and "Look around" for every topic and section: is the map section centred, and does a tap show its card? */
export async function pages(lang, { topics = trainer.topics } = {}) {
  store.lang = ui.lang = lang; save();
  const { map } = trainer, open = async (h, ms = 50) => { location.hash = h; await wait(ms); where = `${lang} ${innerWidth} ${h}`; n++; };
  let n = 0, taps = 0, hidden = 0;
  for (const h of ['#', '#stats', '#settings', '#move', ...topics.map((t) => `#topic/${t.id}`)]) { await open(h); look(); }
  for (const t of topics) {
    await open(`#map/${t.id}`, 130);
    const views = $$('[data-change=view] option').map((o) => o.value);
    for (const v of views.length ? views : [null]) {
      if (v) await open(`#map/${t.id}/${v}`, 130);
      look();
      const f = map.free(), b = map.view.frames.all, { k, ox, oy } = map.cam, mid = [f.x + f.w / 2 + ox, f.y + f.h / 2 + oy];
      const [[x0, y0], [x1, y1]] = map.view.globe ? [[mid[0] - k, mid[1] - k], [mid[0] + k, mid[1] + k]] : [map.toScreen(b[0], b[1]), map.toScreen(b[2], b[3])];
      if (Math.max((x1 - x0) / f.w, (y1 - y0) / f.h) < 0.8) bad('the section fills only a small part of the map');
      if (Math.abs((x0 + x1) / 2 - f.x - f.w / 2) > f.w * 0.08 || Math.abs((y0 + y1) / 2 - f.y - f.h / 2) > f.h * 0.08) bad('the section is not in the middle');
      const st = (t.kind === 'country' && topics.find((x) => x.id === `st-${v}`)) || t;
      const spot = (i) => (st.kind === 'set' ? map.anchor(st.things[i].set[0]) : anchorOf(map, st, i)), inside = ([x, y, facing = 1]) => facing > 0.3 && x > f.x + 6 && x < f.x + f.w - 6 && y > f.y + 6 && y < f.y + f.h - 6;
      const seen = st.items.filter((i) => { const a = spot(i); return a && inside(map.toScreen(...a)) && map.hit(...map.toScreen(...a)); });
      for (const i of new Set(seen.length ? [seen[0], seen[seen.length >> 1], seen.at(-1)] : [])) {
        if ($('#card h2, #card .flagrow, #card .sol')) { // close the card of the place before: tap the sea
          const g = map.free(), sea = [...Array(400)].map((_, k) => [g.x + 8 + ((k % 20) / 19) * (g.w - 16), g.y + 8 + (Math.floor(k / 20) / 19) * (g.h - 16)]).find((p) => !map.hit(...p) && document.elementFromPoint(...p) === $('#stage canvas'));
          if (sea) { tap(sea); if ($('#card .sol')) bad('a tap on the sea does not close the card'); }
          map.fit(b, 0);
        }
        const a = spot(i); if (!inside(map.toScreen(...a)) || document.elementFromPoint(...map.toScreen(...a)) !== $('#stage canvas')) { hidden++; continue; }
        tap(map.toScreen(...a)); await wait(20); taps++;
        const [x, y, facing = 1] = map.toScreen(...a), g = map.free();
        if (!$('#card b, #card strong, #card h2, #card .name') && !$('#card').innerText.trim()) bad(`${i}: no card`);
        if (facing < 0.05 || x < g.x || x > g.x + g.w || y < g.y || y > g.y + g.h) bad(`${i}: the place is behind the card`);
        look();
      }
    }
  }
  return { pages: n, taps, hidden, problems: problems.length };
}
export const wipe = () => { reset(); Object.assign(store, { on: {} }); save(); };
/** Invents the last days, to look at the statistics. */
export function pretend(days = 9) {
  const { dayKey } = trainer.count;
  for (let i = 1; i < days; i++) { if (i === 3) continue; const n = 60 + ((i * 137) % 500); store.days[dayKey(Date.now() - i * 864e5)] = { ms: n * 5200, n, ok: Math.round(n * (0.72 + (i % 4) * 0.05)), got: Math.round(n / 6), c: Math.round(n / 5), cr: Math.round(n / 5.8) }; }
  save();
}

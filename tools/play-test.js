// Run in the browser console of the local site: plays like a person, only faster, and checks every screen on the way.
//   const P = await import('/tools/play-test.js');
//   await P.everything('de')              every place of every topic: once missed, once named right
//   await P.learn({ minutes: 30 })        one sitting of Learn from the first page to the summary
//   await P.finalTest('place', 'sa')      the final test of a region
//   await P.pages('de')                   every page, and Look around for every topic and section
//   await P.finds('de')                   looks up every place in the search of Look around
// Overwrites the progress that is stored for this address.
const $ = (s) => document.querySelector(s), $$ = (s) => [...document.querySelectorAll(s)];
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const perf = performance.now.bind(performance), date = Date.now.bind(Date), media = window.matchMedia.bind(window);
let skew = 0;
performance.now = () => perf() + skew; Date.now = () => date() + skew;
window.matchMedia = (q) => (q.includes('reduced-motion') ? { matches: true } : media(q)); // no camera flights, so that everything can be checked at once
const capture = Element.prototype.setPointerCapture;
Element.prototype.setPointerCapture = function (id) { try { capture.call(this, id); } catch { /* a scripted event: there is no such pointer */ } }; // real ones are still captured
export const later = (ms) => { skew += ms; };
let lines = 0; // how many lines about directions were compared on the globe

const { store, save, reset } = await import('/js/store.js');
const { apart, outlineOf } = await import('/js/globe.js');
const { answerOf, name, thing, ui, pairText } = await import('/js/data.js');
const { anchorOf, partsOf, beside, onGlobe, globeKey, anywhere } = await import('/js/quiz.js');
const { search } = await import('/js/search.js');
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
/** Whether a colour can be seen at a place on the map, or right beside it. */
export function shows([x, y], color, reach = 5) {
  const { g, dpr } = trainer.map, want = [1, 3, 5].map((i) => parseInt(color.slice(i, i + 2), 16)), d = Math.round(2 * reach * dpr), { data } = g.getImageData(Math.round((x - reach) * dpr), Math.round((y - reach) * dpr), d, d);
  for (let i = 0; i < data.length; i += 4) if (Math.hypot(data[i] - want[0], data[i + 1] - want[1], data[i + 2] - want[2]) < 54) return true; // a sea that is not highlighted lets 15 % of the map through (48); the lines between highlighted seas are 58 away
  return false;
}
/** Whether a tiny place has the ring that marks it. */
const ringed = ([x, y], color) => [...Array(12)].filter((_, i) => shows([x + 10 * Math.cos((i * Math.PI) / 6), y + 10 * Math.sin((i * Math.PI) / 6)], color, 1.5)).length > 8;
/** Whether the outline of an area on the map is drawn in a colour: most of what can be seen of it has to show it. */
function outlined(id, color, most = 0.6) {
  const { map } = trainer, f = map.free(), all = map.view.globe ? outlineOf(map, [id]).map((p) => map.toScreen(...p)).filter((p) => p[2] > 0.1) : map.layer.shapes.filter((s) => s.id === id).flatMap((s) => s.rings ?? []).flatMap((r) => { const p = []; for (let i = 0; i < r.length; i += 2) p.push(map.toScreen(r[i], r[i + 1])); return p; });
  const seen = all.filter(([x, y]) => x > f.x + 4 && x < f.x + f.w - 4 && y > f.y + 4 && y < f.y + f.h - 4), some = seen.filter((_, i) => i % Math.ceil(seen.length / 40) === 0);
  return some.length > 0 && some.filter((p) => shows(p, color, 2)).length > some.length * most;
}
let written = 0; // names that stood on the map and were checked
/** The names on the map while everything is highlighted: in the free part, none on another one or on the label, each one at its place, none forgotten. */
function names(st) {
  const { map } = trainer; map.render(); if (!map.names) return bad('no names on the map');
  const f = map.free(), covers = ['#card', '.zoom', '.tabs', '.tools'].map((s) => $(s)?.getBoundingClientRect()).filter((r) => r?.width).map((r) => [r.x, r.y, r.width, r.height]);
  const meet = (a, b) => a[0] < b[0] + b[2] - 0.01 && b[0] < a[0] + a[2] - 0.01 && a[1] < b[1] + b[3] - 0.01 && b[1] < a[1] + a[3] - 0.01, tapped = map.labels.length && $('#card .sol') ? 1 : 0;
  map.written.forEach(({ id, spot: s }, i) => {
    written++;
    if (s[0] < f.x - 0.01 || s[1] < f.y - 0.01 || s[0] + s[2] > innerWidth + 0.01 || s[1] + s[3] > innerHeight + 0.01) bad(`the name of ${id} leaves the map`);
    if (covers.some((r) => meet(s, r))) bad(`the name of ${id} lies under a button or the card`);
    for (const o of map.written.slice(i + 1)) if (meet(s, o.spot)) bad(`the names of ${id} and ${o.id} overlap`);
    for (const o of map.placed) if (meet(s, o)) bad(`the name of ${id} lies on the label`);
    const far = Math.min(...map.names.find((n) => n.id === id).at.map((p) => { const [x, y, facing = 1] = map.toScreen(...p); return facing < 0 ? 999 : Math.hypot(Math.max(s[0] - x, 0, x - s[0] - s[2]), Math.max(s[1] - y, 0, y - s[1] - s[3])); }));
    if (far > 20) bad(`the name of ${id} stands ${Math.round(far)} px away from its place`);
  });
  const all = st.items.filter((i) => anchorOf(map, st, i)).length; if (Math.abs(all - map.names.length - tapped) > (tapped ? 1 : 0)) bad(`${map.names.length} names for ${all} places`);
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
    if (onGlobe(t) && anywhere(t, q.item)) turnTo(anchorOf(map, t, q.item));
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
  } else if (q.form === 'strip') {
    if ($$('[data-do=cell]').length < 20) bad('hardly any times to choose from');
    press(`[data-do=cell][data-v="${right ? t.diff(q.item) : t.cells().find((c) => c.d !== t.diff(q.item)).d}"]`);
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

/** `globe`: also the seas, the rivers and the like, and the countries on the globe. The continents are there anyway. */
export async function everything(lang, { only = null, naming = 'type', globe = false } = {}) {
  Object.assign(store, { lang, naming, voice: false, globe: { cont: true, other: globe, sea: globe, land: globe } }); ui.lang = lang; save();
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
  press('.start'); await wait(60); for (let i = 0; i < 60 && !trainer.quiz; i++) await wait(50); // it waits for the other devices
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

/** The time zones in Look around: every section, the slider, and taps on countries with one and with several zones. The times are compared with what the browser says. */
async function zonePages(lang, open) {
  const { map } = trainer, all = await (await fetch('data/zones.json')).json(), told = (z, t) => new Date(t).toLocaleTimeString('de', { timeZone: z, hour: 'numeric', minute: '2-digit' }).replace(/^0(\d)/, '$1');
  const at = () => { const m = +$('#hour').value, d = new Date(); d.setHours(0, m, 0, 0); return d.getTime(); }; let taps = 0, sections = 0;
  await open('#map/zone', 400);
  for (const v of $$('[data-change=view] option').map((o) => o.value)) {
    await open(`#map/zone/${v}`, 350); look(); sections++;
    if (!map.zones || $('[data-do=lit]')) { bad('no time zones on the map'); continue; }
    for (const m of [30, 725, 1380]) {
      const e = $('#hour'); e.value = m; e.dispatchEvent(new Event('input', { bubbles: true })); await wait(40);
      if ($('#when').textContent !== told(undefined, at())) bad(`the slider says ${$('#when').textContent} instead of ${told(undefined, at())}`);
      for (const n of map.names) { const [id, i] = n.id.split('~'), z = i === undefined ? all.home[id] : all.parts[+i].z; if (n.forms[0].text !== told(z, at())) bad(`${n.id}: ${n.forms[0].text} on the map, but it is ${told(z, at())}`); }
      map.render(); if (map.written.length < 3) bad('hardly any times on the map');
    }
    const f = () => map.free(), seen = map.names.filter((n) => { const [x, y, facing = 1] = map.toScreen(...n.at[0]), g = f(); return facing > 0.4 && x > g.x + 8 && x < g.x + g.w - 8 && y > g.y + 8 && y < g.y + g.h - 8; }), parts = seen.filter((n) => n.id.includes('~'));
    for (const n of new Set([seen[0], seen[seen.length >> 1], seen.at(-1), parts[0], parts.at(-1)].filter(Boolean))) {
      const [x, y] = map.toScreen(...n.at[0]); if (document.elementFromPoint(x, y) !== $('#stage canvas')) continue;
      const who = (map.nameAt(x, y) ?? n.id).split('~')[0]; tap([x, y]); await wait(30); taps++; look(); where = `${lang} ${innerWidth} ${location.hash} ${n.id}`;
      const card = $('#place').innerText, z = map.zones.chosen?.part != null ? all.parts[map.zones.chosen.part].z : all.home[map.zones.chosen?.id];
      if (!map.zones.chosen) { bad('the tap chose nothing'); continue; }
      if (map.nameAt(x, y) === undefined && map.zones.chosen.id !== who && !map.shapes.some((s) => s.id === who && s.area < 1e5)) bad(`the tap means ${map.zones.chosen.id}`);
      if (!card.includes(told(z, at()))) bad(`the card doesn't say ${told(z, at())}: ${card.slice(0, 60)}`);
      const g = f(), sea = [...Array(400)].map((_, k) => [g.x + 8 + ((k % 20) / 19) * (g.w - 16), g.y + 8 + (Math.floor(k / 20) / 19) * (g.h - 16)]).find((p) => !map.nameAt(...p) && !map.hit(...p) && map.names.every((o) => { const q = map.toScreen(...o.at[0]); return Math.hypot(q[0] - p[0], q[1] - p[1]) > 26; }) && document.elementFromPoint(...p) === $('#stage canvas'));
      if (sea) { tap(sea); await wait(20); if (map.zones.chosen) bad('a tap on the sea does not close the card'); }
      map.fit(map.lastFrame, 0);
    }
  }
  const was = !!store.zoneNames; press('[data-do=names]'); await wait(20); if (!!store.zoneNames === was || !store.names || $('[data-do=names]').hidden) bad('the button for the names'); press('[data-do=names]');
  press('[data-do=now]'); await wait(20); if (!$('#tonow').disabled) bad('"Now" does nothing');
  press('[data-do=day]'); await wait(700); if ($('#tonow').disabled) bad('the day does not pass'); press('[data-do=day]'); const stop = $('#hour').value; await wait(200); if ($('#hour').value !== stop) bad('the day does not stop'); press('[data-do=now]');
  await open('#map/place', 200); if (map.zones) bad('the colours of the hours stay on other topics');
  return { sections, taps };
}

/** Every page, and "Look around" for every topic and section: is the map section centred, and does a tap show its card? Also the button for the globe
    and the switch that highlights everything. `globe` and `lit`: how they stand meanwhile. */
export async function pages(lang, { topics = trainer.topics, globe = false, lit = false } = {}) {
  Object.assign(store, { lang, lit, names: true, globe: { cont: globe, other: globe, sea: globe, land: globe } }); ui.lang = lang; save(); written = 0;
  const { map } = trainer, open = async (h, ms = 50) => { location.hash = h; await wait(ms); where = `${lang} ${innerWidth} ${h}`; n++; };
  let n = 0, taps = 0, hidden = 0, covered = 0;
  for (const h of ['#stats', '#', '#order', '#settings', '#move', ...topics.map((t) => `#topic/${t.id}`)]) {
    await open(h); look();
    const t = topics.find((x) => h === `#topic/${x.id}`), b = $('.page > .view');
    if (t && !!b !== !!globeKey(t)) bad('the button for the globe is missing, or there without a reason');
    if (!b) continue;
    await wait(80); const was = !!map.view.globe; b.click(); await wait(130);
    for (let i = 0; i < 40 && !!map.view.globe === was; i++) await wait(25); // the globe is loaded when it is needed for the first time
    if (!!map.view.globe === was) bad('the button does not change the map behind the page');
    press('.page > .view'); await wait(30);
  }
  for (const t of topics) {
    if (t.id === 'zone') { const z = await zonePages(lang, open); taps += z.taps; continue; }
    await open(`#map/${t.id}`, 130);
    if (!!$('.tools .view') !== !!globeKey(t)) bad('the button for the globe is missing, or there without a reason');
    if ($('.tools .view')) for (let i = 0; i < 2; i++) { const was = !!map.view.globe; press('.tools .view'); await wait(130); if (!!map.view.globe === was) bad('the button does not change the map'); look(); }
    for (let i = 0; i < 2; i++) { const was = !!map.lit; press('[data-do=lit]'); await wait(20); if (!!map.lit === was || !!$('#card .legend') === !was || !$('[data-do=names]').hidden === was) bad('the switch does not highlight everything'); }
    if (lit) for (let i = 0; i < 2; i++) { const was = !!map.names; press('[data-do=names]'); await wait(20); if (!!map.names === was) bad('the switch does not change the names'); }
    const views = $$('[data-change=view] option').map((o) => o.value);
    for (const v of views.length ? views : [null]) {
      if (v) await open(`#map/${t.id}/${v}`, 130);
      look();
      const f = map.free(), b = map.view.frames.all, { k, ox, oy } = map.cam, mid = [f.x + f.w / 2 + ox, f.y + f.h / 2 + oy];
      const [[x0, y0], [x1, y1]] = map.view.globe ? [[mid[0] - k, mid[1] - k], [mid[0] + k, mid[1] + k]] : [map.toScreen(b[0], b[1]), map.toScreen(b[2], b[3])];
      if (Math.max((x1 - x0) / f.w, (y1 - y0) / f.h) < 0.8) bad('the section fills only a small part of the map');
      if (Math.abs((x0 + x1) / 2 - f.x - f.w / 2) > f.w * 0.08 || Math.abs((y0 + y1) / 2 - f.y - f.h / 2) > f.h * 0.08) bad('the section is not in the middle');
      const st = (t.kind === 'country' && trainer.topics.find((x) => x.id === `st-${v}`)) || t, home = map.lastFrame;
      if (lit) for (const i of st.items) if (anchorOf(map, st, i) && !partsOf(map, st, i).every((p) => map.paint.has(p))) bad(`${i} is not highlighted`);
      if (lit) names(st);
      const spot = (i) => (st.kind === 'set' ? map.anchor(st.things[i].set[0]) : anchorOf(map, st, i)), inside = ([x, y, facing = 1]) => facing > 0.3 && x > f.x + 6 && x < f.x + f.w - 6 && y > f.y + 6 && y < f.y + f.h - 6;
      const seen = st.items.filter((i) => { const a = spot(i); return a && inside(map.toScreen(...a)) && map.hit(...map.toScreen(...a)); });
      for (const i of new Set(seen.length ? [seen[0], seen[seen.length >> 1], seen.at(-1)] : [])) {
        if ($('#card h2, #card .flagrow, #card .sol')) { // close the card of the place before: tap the sea
          const g = map.free(), sea = [...Array(400)].map((_, k) => [g.x + 8 + ((k % 20) / 19) * (g.w - 16), g.y + 8 + (Math.floor(k / 20) / 19) * (g.h - 16)]).find((p) => !map.nameAt(...p) && !map.hit(...p) && document.elementFromPoint(...p) === $('#stage canvas'));
          if (sea) { tap(sea); if ($('#card .sol')) bad('a tap on the sea does not close the card'); }
          map.fit(home, 0);
        }
        const a = spot(i); if (!inside(map.toScreen(...a)) || document.elementFromPoint(...map.toScreen(...a)) !== $('#stage canvas')) { hidden++; continue; }
        const who = map.nameAt(...map.toScreen(...a)) ?? map.hit(...map.toScreen(...a)), named = who !== i && map.nameAt(...map.toScreen(...a)); if (named) covered++; // a tap on a name means that place, also on top of another one
        tap(map.toScreen(...a)); await wait(20); taps++; map.render();
        if (lit) names(st);
        if (!['set', 'cont'].includes(st.kind) && !st.things[who]) { bad(`${i}: a tap on its place hits ${who} (${location.hash}, ${map.view.id ?? ''}, ${JSON.stringify([a, map.toScreen(...a), map.cam.k])})`); continue; }
        if (!['set', 'cont'].includes(st.kind) && !$('#card .sol')?.textContent.includes(name(st.things[who]))) bad(`${i}: the card shows "${$('#card .sol')?.textContent}" instead of ${who}`);
        if (named) { look(); continue; }
        const [x, y, facing = 1] = map.toScreen(...a), g = map.free();
        if (!$('#card b, #card strong, #card h2, #card .name') && !$('#card').innerText.trim()) bad(`${i}: no card`);
        if (facing < 0.05 || x < g.x || x > g.x + g.w || y < g.y || y > g.y + g.h) bad(`${i}: the place is behind the card`);
        else if (st.layer && !shows([x, y], map.colors.accent, st.kind === 'dots' ? 9 : 5) && !ringed([x, y], map.colors.accent) && (lit || st.under || !outlined(i, map.colors.accent))) bad(`${i}: tapped, but not in colour`);
        look();
      }
    }
  }
  return { pages: n, taps, hidden, ...(lit && { covered, names: written }), problems: problems.length };
}

/** Looks up every place by all of its names. Then types the name it has in this language and picks the result: is the place on the map, with its card? */
export async function finds(lang, { globe = false, only = null } = {}) {
  Object.assign(store, { lang, lit: false, globe: { cont: globe, other: globe, sea: globe, land: globe } }); ui.lang = lang; save();
  const { map, finder } = trainer, t0 = perf(), all = trainer.topics.filter((t) => !t.flag && t.part !== 'about' && (!only || only.includes(t.id))).flatMap((t) => t.items.map((i) => [t, i])); let texts = 0, first = 0;
  for (const [t, i] of all) { const o = answerOf(t, i); for (const text of [o.en, o.de, ...(o.alt ?? [])]) { texts++; where = `${lang} search`; if (!search(text).some((e) => e.t === t && e.item === i)) bad(`"${text}" does not find ${t.id}:${i}`); } }
  location.hash = '#'; await wait(60); location.hash = '#map/place/europe'; await wait(200);
  for (const [t, i] of all) {
    where = `${lang} ${innerWidth} search ${t.id}:${i}`;
    press('.tools [data-do=search]'); const e = $('#find'); if (document.activeElement !== e) bad('the field is not ready for typing');
    e.value = name(answerOf(t, i)); e.dispatchEvent(new Event('input', { bubbles: true })); look();
    const nth = finder.hits.findIndex((h) => h.t === t && h.item === i); if (nth < 0) { finder.close(); continue; } if (!nth) first++;
    press(`#hit-${nth}`); if (finder.open) bad('the search stays open');
    for (let k = 0; k < 60 && !$('#card .sol')?.textContent.includes(name(t.things[i])); k++) await wait(4);
    if (!$('#card .sol')?.textContent.includes(name(t.things[i]))) { bad('no card for the place that was found'); continue; }
    map.render(); look();
    const st = trainer.topics.find((x) => `#map/${x.id}/` === location.hash.slice(0, x.id.length + 6)), a = t.capital ? map.view.dots[i] : anchorOf(map, t, i), [x, y, facing = 1] = map.toScreen(...a), f = map.free();
    if (!st) bad(`strange address ${location.hash}`);
    if (facing < 0.3 || x < f.x || y < f.y || x > f.x + f.w || y > f.y + f.h) bad('the place that was found is not in sight');
    if (map.placed.length !== 1) bad('the place that was found has no label');
    if (t.layer && !shows([x, y], map.colors.accent, t.kind === 'dots' ? 9 : 5) && !ringed([x, y], map.colors.accent) && !outlined(i, map.colors.accent, 0.3)) bad('the place that was found is not in colour'); // its label may cover some of it
  }
  return { places: all.length, texts, first, seconds: Math.round((perf() - t0) / 1000), problems: problems.length };
}
export const wipe = () => { reset(); Object.assign(store, { on: {} }); save(); };
/** Invents the last days, to look at the statistics. */
export function pretend(days = 9) {
  const { dayKey } = trainer.count;
  for (let i = 1; i < days; i++) { if (i === 3) continue; const n = 60 + ((i * 137) % 500); store.days[dayKey(Date.now() - i * 864e5)] = { ms: n * 5200, n, ok: Math.round(n * (0.72 + (i % 4) * 0.05)), got: Math.round(n / 6), c: Math.round(n / 5), cr: Math.round(n / 5.8) }; }
  save();
}

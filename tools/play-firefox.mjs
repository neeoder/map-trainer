// Runs the test robot (play-test.js) in Firefox or a browser built on it, without a window and with an empty profile of its own.
// Before that it uses the map with real mouse, touch and key events: the robot itself only sends scripted ones.
// Usage, while tools/serve.mjs runs: node tools/play-firefox.mjs <path to the browser> [width] [height] [de|en] [input|tools|questions|globe|pages|search]
// The last word picks one part: real input (first the questions, then names, search and pause), the questions on flat maps or on the globe, every page
// (or only pages:flat, pages:lit with everything highlighted, pages:globe with that on the globe), or the search. The parts can run at the same time.
import { browser, wait } from './firefox.mjs';

const point = (id, pointerType, steps) => ({ type: 'pointer', id, parameters: { pointerType }, actions: steps.map(([type, x, y]) => (type === 'wait' ? { type: 'pause', duration: 200 } : type === 'move' ? { type: 'pointerMove', x: Math.round(x), y: Math.round(y), duration: 60 } : { type: type === 'down' ? 'pointerDown' : 'pointerUp', button: 0 })) });
const press = (text) => ({ type: 'key', id: 'keys', actions: [...text].flatMap((c) => [{ type: 'keyDown', value: c }, { type: 'keyUp', value: c }]) });

/** The things a finger, a mouse and a keyboard do. */
function hands(p) {
  const out = { failed: 0 }, check = (ok, text) => { if (!ok) out.failed++; console.log(`  ${ok ? 'ok    ' : 'FAILED'} ${text}`); };
  const js = async (body) => JSON.parse(await p.run(`const wait = (ms) => new Promise((r) => setTimeout(r, ms)), q = trainer.quiz, map = trainer.map; ${body}`));
  const ask = (item, form, topic = 'place') => js(`if (q && !q.closed) q.finish(true); await wait(200); location.hash = '#topic/${topic}'; await wait(400); document.getElementById('p-form').value = '${form}'; document.querySelector('[data-do=practice]').click(); await wait(400); const n = trainer.quiz; n.engine.wait.set('${topic}:${item}', -9); n.engine.last = null; await n.next(); await wait(500); return JSON.stringify(n.map.toScreen(...(await import('/js/quiz.js')).anchorOf(n.map, n.q.topic, '${item}')));`);
  const state = () => js(`return JSON.stringify({ phase: q.phase, item: q.q?.item, x: map.cam.x, y: map.cam.y, k: map.cam.k });`);
  const middle = (sel) => js(`const b = document.querySelector('${sel}').getBoundingClientRect(); return JSON.stringify([b.x + b.width / 2, b.y + b.height / 2]);`), open = (hash) => js(`if (q && !q.closed) q.finish(true); location.hash = '#'; await wait(150); location.hash = '${hash}'; await wait(700); return "1";`);
  return Object.assign(out, { check, js, ask, state, middle, open });
}

/** Questions on both maps, Look around, the order of the topics. */
async function realInput(p) {
  const h = hands(p), { check, js, ask, state, middle, open } = h;
  for (const kind of ['mouse', 'touch']) {
    let [x, y] = await ask('FR', 'tap'), was = await state(), now;
    if (kind === 'mouse') { await p.act({ type: 'wheel', id: 'wheel', actions: [{ type: 'scroll', x: Math.round(x), y: Math.round(y), deltaX: 0, deltaY: -200 }] }); await wait(300); now = await state(); check(now.k > was.k * 1.1, 'the wheel zooms'); }
    else { await p.act(point('one', 'touch', [['move', x - 20, y], ['down'], ['move', x - 45, y], ['move', x - 70, y], ['up']]), point('two', 'touch', [['move', x + 20, y], ['down'], ['move', x + 45, y], ['move', x + 70, y], ['up']])); await wait(300); now = await state(); check(now.k > was.k * 1.5, 'two fingers zoom'); }
    was = now; await p.act(point('one', kind, [['move', x, y], ['down'], ['move', x + 30, y + 20], ['move', x + 60, y + 40], ['up']])); await wait(300); now = await state();
    check(Math.hypot(now.x - was.x, now.y - was.y) * now.k > 30 && now.phase === 'ask', `${kind}: dragging moves the map and answers nothing`);
    [x, y] = await ask('FR', 'tap'); await p.act(point('one', kind, [['move', x, y], ['down'], ['up']])); await wait(150); check((await state()).phase === 'right', `${kind}: a tap on the right place counts`);
    [x, y] = await ask('FR', 'tap'); const [a, b] = await js(`return JSON.stringify(map.toScreen(...map.anchor('ES')));`); await p.act(point('one', kind, [['move', a, b], ['down'], ['up']])); await wait(300); check((await state()).phase === 'wrong', `${kind}: a tap on another place is a miss`);
  }
  for (const kind of ['mouse', 'touch']) { // the globe
    await js('trainer.store.globe = { cont: true, other: false, sea: true }; map.turned = null; return "1";');
    await js("if (q && !q.closed) q.finish(true); location.hash = '#map/place/europe'; await wait(300); return '1';"); // so that it starts at the same place each time
    await ask('SA', 'tap', 'cont'); const [mx, my, k] = await js('const f = map.free(); return JSON.stringify([f.x + f.w / 2, f.y + f.h / 2, map.cam.k]);'), d = Math.round(k * 0.4);
    const under = await js(`const G = await import('/js/globe.js'); return JSON.stringify(G.toPlace(map, ${mx}, ${my}));`);
    await p.act(point('one', kind, [['move', mx, my], ['down'], ['move', mx + d / 2, my], ['move', mx + d, my - 20], ['wait'], ['up']])); await wait(300);
    const [sx, sy] = await js(`return JSON.stringify(map.toScreen(${under}));`), quiet = await state(); await wait(200);
    check(Math.hypot(sx - mx - d, sy - my + 20) < 12 && quiet.phase === 'ask', `${kind}: the globe follows the finger (${Math.round(Math.hypot(sx - mx - d, sy - my + 20))} px off)`);
    check((await state()).x === quiet.x, `${kind}: it stays where it was let go`);
    await p.act(point('one', kind, [['move', mx, my], ['down'], ['move', mx + d / 3, my], ['move', mx + (d * 2) / 3, my], ['up']])); const a = await state(); await wait(150); const b = await state();
    check(Math.abs(b.x - a.x) > 0.5, `${kind}: a flick keeps it turning (${Math.abs(b.x - a.x).toFixed(1)}° more)`);
    await wait(2500);
    await ask('SA', 'tap', 'cont'); let at = await js("return JSON.stringify(map.toScreen(...map.view.labels['c:SA']));");
    if (at[2] < 0.3) { await p.act(point('one', kind, [['move', mx - d, my], ['down'], ['move', mx, my], ['move', mx + d, my], ['wait'], ['up']])); await wait(200); at = await js("return JSON.stringify(map.toScreen(...map.view.labels['c:SA']));"); }
    await p.act(point('one', kind, [['move', at[0], at[1]], ['down'], ['up']])); await wait(150); check((await state()).phase === 'right', `${kind}: a tap on the right continent counts`);
    await ask('OC', 'tap', 'cont'); at = await js("return JSON.stringify(map.toScreen(...map.view.labels['c:SA']));");
    await p.act(point('one', kind, [['move', at[0], at[1]], ['down'], ['up']])); await wait(1200);
    check((await state()).phase === 'wrong' && (await js("return JSON.stringify(map.toScreen(...map.view.labels['c:OC']));"))[2] > 0.9, `${kind}: after a miss the globe turns to the right continent`);
    await ask('SA', 'tap', 'cont'); const button = await js("const b = document.querySelector('.ask [data-do=globe]').getBoundingClientRect(); return JSON.stringify([b.x + b.width / 2, b.y + b.height / 2]);");
    await p.act(point('one', kind, [['move', ...button], ['down'], ['up']])); await wait(600);
    check(await js("return JSON.stringify(q.phase === 'ask' && q.q.item === 'SA' && map.view.id === 'world');"), `${kind}: the button changes to the flat map, the question stays`);
  }
  const place = (topic, item) => js(`return JSON.stringify(map.toScreen(...(await import('/js/quiz.js')).anchorOf(map, trainer.topics.find((t) => t.id === '${topic}'), '${item}')));`), purple = ([x, y]) => js(`return JSON.stringify((await import('/tools/play-test.js')).shows([${x}, ${y}], map.colors.accent));`);
  const order = () => js("return JSON.stringify([...document.querySelectorAll('.order [data-id]')].map((e) => e.dataset.id));"), first = await js('return JSON.stringify(trainer.topics.map((t) => t.id));');
  for (const kind of ['mouse', 'touch']) { // look around, seas, the order of the topics
    const click = async ([x, y], ms = 500) => { await p.act(point('one', kind, [['move', x, y], ['down'], ['up']])); await wait(ms); };
    await js('Object.assign(trainer.store, { lit: false, globe: { cont: true, other: false, sea: true } }); map.turned = { x: -30, y: 20 }; return "1";');
    await open('#map/river/europe'); await click(await place('river', 'danube')); check(await purple(await place('river', 'danube')) && await js("return JSON.stringify(/Donau|Danube/.test(document.getElementById('card').innerText));"), `${kind}: a tapped river stays, in colour`);
    await click(await middle('[data-do=lit]')); check(await js("return JSON.stringify(map.lit?.id === 'river' && trainer.topics.find((t) => t.id === 'river').items.filter((i) => map.paint.has(i)).length > 5);"), `${kind}: the switch highlights all rivers`);
    await open('#map/ocean'); const from = await js("return JSON.stringify([!!map.view.globe, map.layer.shapes.length]);"); await click(await place('ocean', 'atlanticocean')); check(from[0] && from[1] === 5 && await purple(await place('ocean', 'atlanticocean')), `${kind}: a tapped ocean gets its colour on the globe`);
    await click(await middle('.tools .view'), 900); check(await js("return JSON.stringify(map.view.id === 'world' && /Atlanti/.test(document.getElementById('card').innerText));"), `${kind}: the button in Look around changes to the flat map, the card stays open`);
    await js('trainer.store.lit = false; trainer.store.globe.sea = true; return "1";');
    await open('#topic/ocean'); await click(await middle('.page > .view'), 900); check(await js("return JSON.stringify(map.view.id === 'world' && !trainer.store.globe.sea);"), `${kind}: the button on a page changes the map behind it`);
    await js('trainer.store.globe.sea = true; return "1";');
    await ask('southernocean', 'tap', 'ocean'); const [mx, my, k] = await js('const f = map.free(); return JSON.stringify([f.x + f.w / 2, f.y + f.h / 2, map.cam.k]);'); let at;
    for (let n = 0; n < 4 && (at = await place('ocean', 'southernocean'))[2] < 0.35; n++) { await p.act(point('one', kind, [['move', mx, my + k * 0.4], ['down'], ['move', mx, my], ['move', mx, my - k * 0.4], ['wait'], ['up']])); await wait(200); }
    await click(at, 150); check((await state()).phase === 'right', `${kind}: the globe can be turned to the Southern Ocean, and a tap on it counts`);
    await ask('atlanticocean', 'tap', 'ocean'); await js('map.fit([15, 18, 1, 1], 0); return "1";'); await click(await js("return JSON.stringify(map.toScreen(18, 35));"), 150); check((await state()).phase === 'right', `${kind}: the Mediterranean counts for the Atlantic`);
    for (const at of ['#', '#order']) { // topics can be dragged on the first page and on a page of its own
      const who = `${kind}, ${at === '#' ? 'first page' : 'order page'}`;
      await js('if (q && !q.closed) q.finish(true); delete trainer.store.order; return "1";');
      await open(at); const top = await js("const page = document.querySelector('.page'); document.querySelector('.order').scrollIntoView(); page.scrollTop -= 100; return JSON.stringify(page.scrollTop);"); // on small screens the first rows are further down
      const [gx, gy] = await middle('[data-id=flag] .grip'), [, ty] = await middle('[data-id=cont] .grip');
      await p.act(point('one', kind, [['move', gx, gy], ['down'], ['move', gx, gy - 20], ['move', gx, ty - 12], ['wait'], ['up']])); await wait(400);
      check((await order())[0] === 'flag' && await js("return JSON.stringify(trainer.topics[0].id === 'flag' && trainer.store.order['']?.[0] === 'flag');"), `${who}: a topic can be dragged to the top`);
      if (at === '#') check(await js(`return JSON.stringify(/^(Flaggen|Flags)/.test(document.querySelector('.next').innerText) && document.querySelector('.page').scrollTop === ${top});`), `${who}: it comes first in Learn, and the page stays where it was`);
      await p.act(point('one', kind, [['move', gx, ty], ['down'], ['move', gx, ty + 60], ['move', gx, +height - 12], ...Array(9).fill(['wait']), ['up']])); await wait(400);
      check((await order()).indexOf('flag') > 6 && await js("return JSON.stringify(document.querySelector('.page').scrollTop);") > top + 40, `${who}: near the edge the list moves along (now at place ${(await order()).indexOf('flag') + 1})`);
      await js("document.querySelector('.page').scrollTop = 0; return '1';"); const was = await order(), focus = () => js(`document.querySelector('[data-id=${was[0]}] .grip').focus(); return "1";`);
      if (at === '#') { await focus(); await p.act(press('\uE015')); await wait(400); } else await click(await middle(`[data-id=${was[0]}] [data-do=down]`), 200);
      check((await order())[1] === was[0], `${who}: the ${at === '#' ? 'down key' : 'arrow'} moves a topic down`);
      if (at !== '#') await focus(); // on the first page the handle must have kept it
      await p.act(press('\uE013')); await wait(400); check((await order())[0] === was[0], `${who}: the up key moves it back`);
      if (at === '#') { await js(`document.querySelector('[data-id=${was[0]}]').scrollIntoView({ block: 'center' }); return '1';`); await click(await middle(`[data-id=${was[0]}] .open`)); check(await js(`return JSON.stringify(location.hash === '#topic/${was[0]}');`), `${who}: a tap on the name still opens the topic`); await open('#order'); }
      await js("document.querySelector('[data-do=unsort]').click(); await wait(100); return '1';"); check(String(await order()) === String(first), 'the original order comes back');
    }
  }
  return h.failed;
}

/** Names on the map, the search, the pause, typed answers. */
async function realTools(p) {
  const h = hands(p), { check, js, ask, state, middle, open } = h, text = (sel) => js(`return JSON.stringify(document.querySelector('${sel}')?.innerText ?? '');`), value = (sel) => js(`return JSON.stringify(document.querySelector('${sel}')?.value ?? null);`);
  const inSight = (topic, item) => js(`const f = map.free(), [x, y, facing = 1] = map.toScreen(...(await import('/js/quiz.js')).anchorOf(map, trainer.topics.find((t) => t.id === '${topic}'), '${item}')); return JSON.stringify(facing > 0.3 && x > f.x && x < f.x + f.w && y > f.y && y < f.y + f.h);`);
  for (const kind of ['mouse', 'touch']) { // names on the map, the search, the pause
    const click = async ([x, y], ms = 500) => { await p.act(point('one', kind, [['move', x, y], ['down'], ['up']])); await wait(ms); };
    await js('if (q && !q.closed) q.finish(true); Object.assign(trainer.store, { lit: false, names: true, globe: { cont: true, other: false, sea: true, land: true } }); return "1";');
    await open('#map/river/europe'); await click(await middle('[data-do=lit]'), 700); check(await js("return JSON.stringify(!!map.view.globe && map.written.length > 8 && /\\d/.test(document.getElementById('more').innerText) === map.left > 0);"), `${kind}: highlighted rivers stand on the globe with their names (${await js('return JSON.stringify(map.written.length);')})`);
    await click(await js("const { spot: [x, y, w, h] } = map.written.find((n) => n.id === 'volga') ?? map.written[0]; return JSON.stringify([x + w / 2, y + h / 2]);")); check(/Wolga|Volga/.test(await text('#card .sol')), `${kind}: a tap on a name opens its card (${await text('#card .sol')})`);
    await click(await middle('[data-do=names]')); check(await js('return JSON.stringify(!map.names && !!map.lit);'), `${kind}: the names can be switched off`); await click(await middle('[data-do=names]'));
    await click(await middle('.tools [data-do=search]'), 200); await p.act(press('bodens')); await wait(200); const hit = await text('#hit-0');
    if (kind === 'touch') await click(await middle('#hit-0'), 1300); else { await p.act(press('\uE007')); await wait(1300); }
    check(/Bodensee/.test(hit) && /Bodensee/.test(await text('#card .sol')) && await inSight('lake', 'lakeconstance') && await js("return JSON.stringify(location.hash === '#map/lake/europe' && !document.querySelector('.find'));"), `${kind}: the search finds Lake Constance and shows it`);
    const k = await js('return JSON.stringify(map.cam.k);'); await click(await middle('.zoom [data-v=fit]'), 900); check(await js('return JSON.stringify(map.cam.k);') < k * 0.8, `${kind}: the button leads back to the whole section`);
    await click(await middle('.tools [data-do=search]'), 200); await click(await js('return JSON.stringify([innerWidth - 30, map.free().y + map.free().h - 12]);'), 200); check(await js("return JSON.stringify(!document.querySelector('.find'));") && /Bodensee/.test(await text('#card .sol')), `${kind}: a tap on the map closes the search and nothing else`);
    await open('#map/place/europe'); await js('document.activeElement.blur(); return "1";'); await p.act(press('paris')); await wait(200); const typed = await value('#find'); await p.act(press('\uE015\uE013\uE007')); await wait(1300);
    check(typed === 'paris' && await js("return JSON.stringify(location.hash === '#map/place/europe' && map.labels.some((l) => l.text === 'Paris'));") && /Frankreich|France/.test(await text('#card .sol')), `any letter opens the search ("${typed}"), the arrow keys and Enter pick Paris`);
    await p.act(press('x\uE00C')); await wait(200); check(await js("return JSON.stringify(!document.querySelector('.find') && location.hash === '#map/place/europe');"), 'Escape closes the search');
    // the pause: covers everything, stops the clock, keeps what was typed
    await ask('HU', 'name'); await p.act(press('unga')); await click(await middle('.bar [data-do=pause]'), 300);
    check(await js("const at = (y) => document.elementFromPoint(innerWidth / 2, innerHeight * y); return JSON.stringify([0.15, 0.4, 0.6, 0.9].every((y) => at(y)?.closest('.is-paused')) && !document.querySelector('.ask, .answer'));"), `${kind}: the pause covers the question and the map`);
    if (kind === 'mouse') await p.act(press('\uE007')); else await click(await middle('.pause button'), 100);
    await wait(200); const kept = await value('.answer input'); await p.act(press('rn\uE007')); await wait(200); check(kept === 'unga' && (await state()).phase === 'right', `${kind}: after the pause the typed text is still there, and the answer counts`);
    await click(await middle('.bar [data-do=pause]'), 1500); check((await state()).phase === 'right', `${kind}: during a pause no new question comes`); await p.act(press('\uE00C')); await wait(500); check((await state()).phase === 'ask', `${kind}: then it does`);
    await js("q.finish(true); await wait(200); location.hash = '#'; await wait(300); trainer.store.naming = 'think'; document.querySelector('.start').click(); await wait(500); return '1';"); const from = await js('return JSON.stringify([q.last, q.thinking()]);');
    await click(await middle('.bar [data-do=pause]'), 2000); const during = await js('return JSON.stringify(q.thinking());'); await click(await middle('.pause button'), 100); const after = await js('return JSON.stringify([performance.now() - q.last, q.thinking()]);');
    await js("q.answer(false); q.go(); await wait(300); return '1';"); const spent = await js('return JSON.stringify(q.engine.s.spent);');
    check(during - from[1] < 900 && after[1] - from[1] < 1100 && after[0] > 2300 && spent < after[0] - 1200, `${kind}: the clock stands still during a pause (${Math.round(after[0])} ms went by, ${Math.round(after[1])} ms count as thinking, ${Math.round(spent)} ms for the sitting)`);
    await js("q.finish(true); trainer.store.naming = 'auto'; trainer.store.lit = false; return '1';");
    // the same while filling the map
    await js("location.hash = '#topic/place'; await wait(300); document.getElementById('f-region').value = 'v-europe'; document.querySelector('[data-do=fill]').click(); await wait(500); return '1';");
    await p.act(press('spanien')); await wait(200); await p.act(press('polk')); await click(await middle('.bar [data-do=pause]'), 700); const last = await js('return JSON.stringify(q.last);'), shut = await js("return JSON.stringify(!!document.querySelector('.is-paused') && !document.getElementById('fill'));");
    if (kind === 'mouse') await p.act(press(' ')); else await click(await middle('.pause button'), 100);
    await wait(200); check(shut && await value('#fill') === 'polk' && await js(`return JSON.stringify(q.found.size === 1 && q.last - ${last} > 600);`), `${kind}: filling the map can be paused too, the text stays and the clock stands still`);
    await p.act(press('\uE003en')); await wait(200); check(await js('return JSON.stringify(q.found.size === 2);'), `${kind}: and it goes on`); await js("q.finish(); await wait(200); return '1';");
  }
  // the colours for what is known: three fixed ones, or a gradient
  await js("if (q && !q.closed) q.finish(true); Object.assign(trainer.store, { lit: false, facts: {} }); const F = [null, { s: 1, ok: 0, r: 0, m: 2, n: 2 }, { s: 1, ok: 2, r: 0, m: 0, n: 2 }, { s: 2, ok: 3, r: 0, m: 3, n: 8 }, { s: 2, ok: 3, r: 0, m: 0, n: 3 }, { s: 2, ok: 3, r: 2, m: 1, n: 6 }, { s: 2, ok: 3, r: 3, m: 0, n: 6 }]; trainer.topics.find((t) => t.id === 'place').items.forEach((i, n) => { if (F[n % 7]) trainer.store.facts['place:' + i] = { ...F[n % 7], t: Date.now() }; }); return '1';");
  const colours = async () => { await open('#map/place/europe'); const n = await js('return JSON.stringify(new Set([...map.paint.values()].map((p) => p.fill)).size);'); await open('#'); return [n, await js("return JSON.stringify([!!document.querySelector('.scale'), document.querySelectorAll('.know.flow').length, new Set([...document.querySelectorAll('[data-id=place] .know i:not(.new)')].map((e) => getComputedStyle(e).backgroundColor)).size]);")].flat(); };
  const before = await colours(); await open('#settings'); await js("document.querySelector('[data-do=smooth]').scrollIntoView({ block: 'center' }); return '1';");
  check(String(before) === '3,false,0,3' && await js('return JSON.stringify(trainer.store.smooth === false);'), `at first there are three fixed colours (${before})`);
  await p.act(point('one', 'touch', [['move', ...await middle('[data-do=smooth]')], ['down'], ['up']])); await wait(400); const after = await colours();
  check(after[0] === 6 && after[1] && after[2] > 5 && after[3] > 4 && await js("return JSON.stringify(JSON.parse(localStorage.getItem(Object.keys(localStorage)[0])).smooth === true);"), `the switch turns them into a gradient on the map and in the bars, and is remembered (${after})`);
  for (const hash of ['#stats', '#topic/place', '#order']) { await open(hash); check(await js("return JSON.stringify(!!document.querySelector('.page') && !document.querySelector('[data-do=reload]'));"), `${hash} opens with the gradient`); }
  await open('#settings'); await js("document.querySelector('[data-do=smooth]').click(); await wait(200); return '1';"); check(String(await colours()) === String(before), 'and back again'); await js("trainer.store.facts = {}; return '1';");
  await js("trainer.store.naming = 'type'; return '1';");
  await ask('HU', 'name'); await p.act(press('ungarn\uE007')); await wait(200); check((await state()).phase === 'right', 'typing a name and Enter counts');
  await ask('HU', 'name'); await p.act(press('u')); const first = await js('return JSON.stringify(q.thought);'); await wait(900); await p.act(press('ngarn')); check(first > 0 && await js('return JSON.stringify(q.thought);') === first && await js('return JSON.stringify(q.thinking());') > first + 800, 'the time for typing does not count as thinking'); await p.act(press('\uE007')); await wait(200);
  await wait(900); await p.act(press('xyz\uE007')); await wait(300); check((await state()).phase === 'wrong', 'a wrong name is a miss');
  await p.act(press('\uE007')); await wait(500); check((await state()).phase === 'ask', 'Enter goes on');
  await js('if (q && !q.closed) q.finish(true); return "1";');
  return h.failed;
}

/** The time zones and the refreshing of what was learned long ago. */
async function realNew(p, lang) {
  const h = hands(p), { check, js, state, middle, open } = h, text = (sel) => js(`return JSON.stringify(document.querySelector('${sel}')?.innerText ?? '');`);
  await js(`document.querySelector('[data-do=lang][data-v=${lang}]').click(); await wait(300); return '1';`);
  for (const kind of ['mouse', 'touch']) for (const globe of [false, true]) {
    const click = async ([x, y], ms = 400) => { await p.act(point('one', kind, [['move', x, y], ['down'], ['up']])); await wait(ms); }, how = `${kind}, ${globe ? 'globe' : 'flat'}`;
    await js(`if (q && !q.closed) q.finish(true); Object.assign(trainer.store, { names: false, globe: { other: ${globe} } }); map.turned = null; return "1";`);
    await open('#'); await open('#map/zone'); await wait(500);
    const cam = () => js('return JSON.stringify([map.cam.x, map.cam.y]);'), was = await cam(), handle = await js("const e = document.getElementById('hour'), b = e.getBoundingClientRect(); return JSON.stringify([b.left + 7 + (b.width - 14) * (+e.value / 1435), b.top + b.height / 2, b.left + 7, b.width - 14]);");
    const to = Math.round(handle[2] + handle[3] / 4), steps = [1, 2, 3, 4].map((i) => ['move', Math.round(handle[0] + ((to - handle[0]) * i) / 4), Math.round(handle[1])]);
    await p.act(point('one', kind, [['move', Math.round(handle[0]), Math.round(handle[1])], ['down'], ...steps, ['up']])); await wait(300);
    const [hour, minute] = (await text('#when')).split(':').map(Number); check(Math.abs(hour * 60 + minute - 359) < 20 && String(await cam()) === String(was), `${how}: the slider can be dragged to about six o'clock (${await text('#when')}), the map stays`);
    check(await js("return JSON.stringify(map.names.find((n) => n.id === 'PL' || n.id === 'FR').forms[0].text === document.getElementById('when').textContent);"), `${how}: the times on the map go along`);
    await click(await js("const f = map.free(), p = map.names.filter((x) => x.id.startsWith('RU~')).map((n) => map.toScreen(...n.at[0])).find(([x, y, facing = 1]) => facing > 0.3 && x > f.x + 8 && x < f.x + f.w - 8 && y > f.y + 8 && y < f.y + f.h - 8 && /^RU/.test(map.nameAt(x, y) ?? map.hit(x, y))); return JSON.stringify(p.slice(0, 2));"), 700);
    check(/Russland|Russia/.test(await text('#place')) && /1[01] /.test(await text('#place')) && await js('return JSON.stringify(map.zones.chosen.part != null);'), `${how}: a tap chooses one zone of Russia (${(await text('#place')).replace(/\n+/g, ' / ').slice(0, 90)})`);
    await click(await middle('#tonow')); const d = new Date(); check(Math.abs((d.getHours() * 60 + d.getMinutes()) - (await text('#when')).split(':').reduce((a, b) => a * 60 + +b, 0)) < 2, `${how}: "Now" leads back`);
    await click(await middle('[data-do=day]'), 1200); const one = await text('#when'); await wait(500); const two = await text('#when'); await click(await middle('[data-do=day]'), 300); const three = await text('#when'); await wait(400);
    check(one !== two && three === await text('#when'), `${how}: the day passes by itself and stops (${one}, ${two}, ${three})`);
    const still = await js("const e = document.getElementById('hour'), at = () => { const b = e.getBoundingClientRect(); return [b.x, b.y].map(Math.round).join(); }, was = at(), all = new Set(); for (let m = 0; m < 1440; m += 45) { e.value = m; e.dispatchEvent(new Event('input', { bubbles: true })); await wait(8); all.add(at()); } return JSON.stringify(all.size === 1 && all.has(was));"); check(still, `${how}: the slider stays in its place all day, whatever the card says`); await click(await middle('#tonow'));
    // the strip of times
    await js("location.hash = '#topic/zone'; await wait(300); document.querySelector('[data-do=practice]').click(); await wait(700); return '1';");
    const cell = (right) => js(`const t = q.q.topic, c = [...document.querySelectorAll('[data-do=cell]')].find((b) => (+b.dataset.v === t.diff(q.q.item)) === ${right}), b = c.getBoundingClientRect(); return JSON.stringify([b.x + b.width / 2, b.y + b.height / 2]);`);
    await click(await cell(true), 200); const good = (await state()).phase; await wait(2300); const next = (await state()).phase; await click(await cell(false), 300); check(good === 'right' && next === 'ask' && (await state()).phase === 'wrong' && /12:00|hier|here/.test(await text('.panel .sol')), `${how}: the strip of times takes right and wrong answers`);
  }
  // a phone that is turned: the same section must fill the room that is left then, in Look around, in a question and after a pause
  const [w, h2] = await js('return JSON.stringify([innerWidth, innerHeight]);'), turn = async (on) => { await p.size(...(on ? [h2, w] : [w, h2])); await wait(500); };
  if (w < 900) {
    const fits = () => js("const f = map.free(), b = map.view.frames.all, { k, ox, oy } = map.cam, g = map.view.globe, [x0, y0, x1, y1] = g ? [f.x + f.w / 2 + ox - k, f.y + f.h / 2 + oy - k, f.x + f.w / 2 + ox + k, f.y + f.h / 2 + oy + k] : [...map.toScreen(b[0], b[1]), ...map.toScreen(b[2], b[3])]; return JSON.stringify(Math.max((x1 - x0) / f.w, (y1 - y0) / f.h) > 0.75 && Math.abs((x0 + x1) / 2 - f.x - f.w / 2) < f.w * 0.1 && Math.abs((y0 + y1) / 2 - f.y - f.h / 2) < f.h * 0.1 && f.w > 200 && f.h > 120);");
    for (const [hash, globe] of [['#map/zone', false], ['#map/zone', true], ['#map/place/europe', false], ['#map/place', true]]) {
      await js(`trainer.store.globe = { other: ${globe} }; map.turned = null; return '1';`); await open(hash); await wait(300); const one = await fits(); await turn(true); const two = await fits(); await turn(false); check(one && two && await fits(), `${hash}${globe ? ' on the globe' : ''} fits after the phone was turned, and turned back`);
    }
    const seen = () => js("const { anchorOf } = await import('/js/quiz.js'), f = map.free(), [x, y] = map.toScreen(...anchorOf(map, q.q.topic, q.q.item)); return JSON.stringify(x > f.x && x < f.x + f.w && y > f.y && y < f.y + f.h && f.h > 100);");
    await js("trainer.store.globe = {}; return '1';"); await h.ask('HU', 'name'); await turn(true); const one = await seen(); await js('q.answer(false); await wait(200); return "1";'); await turn(false); const two = await seen();
    await h.ask('HU', 'name'); await js("q.pause(); await wait(100); return '1';"); await turn(true); await js("q.pause(); await wait(200); return '1';"); const three = await seen(); await turn(false);
    check(one && two && three, `a question keeps its place in sight when the phone is turned, also after a miss and during a pause (${[one, two, three]})`);
    await js("location.hash = '#topic/place'; if (q && !q.closed) q.finish(true); await wait(300); document.getElementById('f-region').value = 'v-europe'; document.querySelector('[data-do=fill]').click(); await wait(500); trainer.quiz.pause(); await wait(100); return '1';"); await turn(true); await js("q.pause(); await wait(200); return '1';"); const four = await js("const f = map.free(); const b = map.lastFrame, [x0, y0] = map.toScreen(b[0], b[1]), [x1, y1] = map.toScreen(b[2], b[3]); return JSON.stringify(f.w > 200 && f.h > 200 && Math.max((x1 - x0) / f.w, (y1 - y0) / f.h) > 0.8 && x0 >= f.x && x1 <= f.x + f.w && y0 >= f.y && y1 <= f.y + f.h);"); await turn(false); check(four, 'so does filling the map'); await js("q.finish(); return '1';");
  }
  // refreshing: places that are solid but haven't been asked for weeks
  await js("if (q && !q.closed) q.finish(true); trainer.store.naming = 'think'; trainer.store.globe = {}; trainer.store.facts = {}; const old = Date.now() - 25 * 864e5; trainer.topics.find((t) => t.id === 'place').items.slice(0, 30).forEach((i) => { trainer.store.facts['place:' + i] = { s: 2, ok: 3, r: 3, k: 0, m: 0, n: 6, t: old, w: 2000 }; }); return '1';");
  await open('#stats'); check(/(Auffrischen|refresh)\s+30/i.test(await text('.page')), 'the statistics say what has to be refreshed');
  await open('#'); check(/30 (aufzufrischen|to refresh)/.test(await text('.page')), 'so does the first page');
  await js("document.querySelector('[data-do=fade]').scrollIntoView({ block: 'center' }); return '1';"); await p.act(point('one', 'touch', [['move', ...await middle('[data-do=fade]')], ['down'], ['up']])); await wait(900);
  check(/Auffrischen|refresh/.test(await text('.tag')), `its button starts with them ("${await text('.tag')}")`);
  const n = await js("let n = 0; while (!q.closed && n < 200) { q.answer(n !== 4); n++; clearTimeout(q.timer); if (q.phase === 'wrong') q.go(); else await q.next(); await wait(5); if (q.phase === 'mixup') q.go(); } return JSON.stringify(n);"); await wait(500);
  check(n >= 30 && n < 60 && await js("const f = Object.values(trainer.store.facts); return JSON.stringify(f.length === 30 && f.filter((x) => x.r === 4).length === 29 && f.filter((x) => x.s === 2 && x.r === 1).length === 1 && f.every((x) => Date.now() - x.t < 1e6));"), `${n} questions refresh all 30, and nothing new comes`);
  await open('#'); check(!/aufzufrischen|to refresh/.test(await text('.page')) && await js("return JSON.stringify(!document.querySelector('[data-do=fade]'));"), 'then nothing is left to refresh');
  await js("trainer.store.facts = {}; trainer.store.naming = 'auto'; return '1';");
  return h.failed;
}

const [, , exe, width = 412, height = 915, lang = 'de', part] = process.argv;
if (!exe) { console.log('Usage: node tools/play-firefox.mjs <path to the browser> [width] [height] [de|en]'); process.exit(1); }
await browser(exe, async (p) => {
  await p.size(+width, +height); await p.open('http://localhost:8796/'); await wait(1200);
  const run = (js) => p.run(`window.P ??= await import('/tools/play-test.js'); P.wipe(); trainer.map.resize(); const r = await ${js}; return JSON.stringify([r, P.problems.splice(0)]);`);
  console.log(p.about, `${width} x ${height}, ${lang}`);
  const does = (name) => !part || part === name;
  if (does('input')) console.log(`real input: ${await realInput(p)} failed`);
  if (does('tools')) console.log(`real input, names, search and pause: ${await realTools(p)} failed`);
  if (does('new')) console.log(`real input, time zones and refreshing: ${await realNew(p, lang)} failed`);
  if (does('questions')) console.log('questions:', await run(`P.everything('${lang}')`));
  if (does('globe')) console.log('on the globe:', await run(`P.everything('${lang}', { globe: true, only: trainer.topics.filter((t) => t.layer || ['country', 'set', 'terr'].includes(t.kind)).map((t) => t.id) })`));
  for (const [name, globe, lit] of [['pages:flat', false, false], ['pages:lit', false, true], ['pages:globe', true, true]]) if (does('pages') || part === name) console.log(`pages, ${globe ? 'globe' : 'flat'}${lit ? ', everything highlighted' : ''}:`, await run(`P.pages('${lang}', { globe: ${globe}, lit: ${lit} })`));
  if (does('search')) for (const globe of [false, true]) console.log(`search, ${globe ? 'globe' : 'flat'}:`, await run(`P.finds('${lang}', { globe: ${globe} })`));
});

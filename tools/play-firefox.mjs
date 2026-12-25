// Runs the test robot (play-test.js) in Firefox or a browser built on it, without a window and with an empty profile of its own.
// Before that it uses the map with real mouse, touch and key events: the robot itself only sends scripted ones.
// Usage, while tools/serve.mjs runs: node tools/play-firefox.mjs <path to the browser> [width] [height] [de|en] [input|pages]
// With "input" or "pages" as the last word it only does the part with real input, or only opens every page.
import { browser, wait } from './firefox.mjs';

const point = (id, pointerType, steps) => ({ type: 'pointer', id, parameters: { pointerType }, actions: steps.map(([type, x, y]) => (type === 'wait' ? { type: 'pause', duration: 200 } : type === 'move' ? { type: 'pointerMove', x: Math.round(x), y: Math.round(y), duration: 60 } : { type: type === 'down' ? 'pointerDown' : 'pointerUp', button: 0 })) });
const press = (text) => ({ type: 'key', id: 'keys', actions: [...text].flatMap((c) => [{ type: 'keyDown', value: c }, { type: 'keyUp', value: c }]) });

/** The things a finger, a mouse and a keyboard do. */
async function realInput(p) {
  let failed = 0;
  const check = (ok, text) => { if (!ok) failed++; console.log(`  ${ok ? 'ok    ' : 'FAILED'} ${text}`); };
  const js = async (body) => JSON.parse(await p.run(`const wait = (ms) => new Promise((r) => setTimeout(r, ms)), q = trainer.quiz, map = trainer.map; ${body}`));
  const ask = (item, form, topic = 'place') => js(`if (q && !q.closed) q.finish(true); await wait(200); location.hash = '#topic/${topic}'; await wait(400); document.getElementById('p-form').value = '${form}'; document.querySelector('[data-do=practice]').click(); await wait(400); const n = trainer.quiz; n.engine.wait.set('${topic}:${item}', -9); n.engine.last = null; await n.next(); await wait(500); return JSON.stringify(n.map.toScreen(...(await import('/js/quiz.js')).anchorOf(n.map, n.q.topic, '${item}')));`);
  const state = () => js(`return JSON.stringify({ phase: q.phase, item: q.q?.item, x: map.cam.x, y: map.cam.y, k: map.cam.k });`);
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
  const middle = (sel) => js(`const b = document.querySelector('${sel}').getBoundingClientRect(); return JSON.stringify([b.x + b.width / 2, b.y + b.height / 2]);`), open = (hash) => js(`if (q && !q.closed) q.finish(true); location.hash = '#'; await wait(150); location.hash = '${hash}'; await wait(700); return "1";`);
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
    await js('if (q && !q.closed) q.finish(true); delete trainer.store.order; return "1";');
    await open('#order'); const top = await js("const page = document.querySelector('.page'); document.querySelector('.order').scrollIntoView(); page.scrollTop -= 100; return JSON.stringify(page.scrollTop);"); // on small screens the first rows are further down
    const [gx, gy] = await middle('[data-id=flag] .grip'), [, ty] = await middle('[data-id=cont] .grip');
    await p.act(point('one', kind, [['move', gx, gy], ['down'], ['move', gx, gy - 20], ['move', gx, ty - 12], ['wait'], ['up']])); await wait(300);
    check((await order())[0] === 'flag' && await js("return JSON.stringify(trainer.topics[0].id === 'flag' && trainer.store.order['']?.[0] === 'flag');"), `${kind}: a topic can be dragged to the top`);
    await p.act(point('one', kind, [['move', gx, ty], ['down'], ['move', gx, ty + 60], ['move', gx, +height - 12], ...Array(9).fill(['wait']), ['up']])); await wait(300);
    check((await order()).indexOf('flag') > 6 && await js("return JSON.stringify(document.querySelector('.page').scrollTop);") > top + 40, `${kind}: near the edge the list moves along (now at place ${(await order()).indexOf('flag') + 1})`);
    await js("document.querySelector('.page').scrollTop = 0; return '1';"); const was = await order(); await click(await middle(`[data-id=${was[0]}] [data-do=down]`), 200); check((await order())[1] === was[0], `${kind}: the arrow moves a topic down`);
    await js(`document.querySelector('[data-id=${was[0]}] .grip').focus(); return "1";`); await p.act(press('\uE013')); await wait(200); check((await order())[0] === was[0], 'the up key moves it back');
    await js("document.querySelector('[data-do=unsort]').click(); await wait(100); return '1';"); check(String(await order()) === String(first), 'the original order comes back');
  }
  await ask('HU', 'name'); await p.act(press('ungarn\uE007')); await wait(200); check((await state()).phase === 'right', 'typing a name and Enter counts');
  await wait(900); await p.act(press('xyz\uE007')); await wait(300); check((await state()).phase === 'wrong', 'a wrong name is a miss');
  await p.act(press('\uE007')); await wait(500); check((await state()).phase === 'ask', 'Enter goes on');
  await js('if (q && !q.closed) q.finish(true); return "1";');
  return failed;
}

const [, , exe, width = 412, height = 915, lang = 'de', part] = process.argv;
if (!exe) { console.log('Usage: node tools/play-firefox.mjs <path to the browser> [width] [height] [de|en]'); process.exit(1); }
await browser(exe, async (p) => {
  await p.size(+width, +height); await p.open('http://localhost:8796/'); await wait(1200);
  const run = (js) => p.run(`window.P ??= await import('/tools/play-test.js'); P.wipe(); trainer.map.resize(); const r = await ${js}; return JSON.stringify([r, P.problems.splice(0)]);`);
  console.log(p.about, `${width} x ${height}, ${lang}`);
  if (part !== 'pages') console.log(`real input: ${await realInput(p)} failed`);
  if (part === 'input') return;
  if (part !== 'pages') console.log('questions:', await run(`P.everything('${lang}')`));
  if (part !== 'pages') console.log('on the globe:', await run(`P.everything('${lang}', { globe: true, only: trainer.topics.filter((t) => t.under || ['country', 'set', 'terr'].includes(t.kind)).map((t) => t.id) })`));
  console.log('pages, flat:', await run(`P.pages('${lang}', {})`));
  console.log('pages, globe, everything highlighted:', await run(`P.pages('${lang}', { globe: true, lit: true })`));
});

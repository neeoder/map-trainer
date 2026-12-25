// Runs the test robot (play-test.js) in Firefox or a browser built on it, without a window and with an empty profile of its own.
// Before that it uses the map with real mouse, touch and key events: the robot itself only sends scripted ones.
// Usage, while tools/serve.mjs runs: node tools/play-firefox.mjs <path to the browser> [width] [height] [de|en]
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const PREFS = {
  'app.update.enabled': false, 'app.update.auto': false, 'app.update.background.enabled': false, 'app.update.service.enabled': false, 'browser.shell.checkDefaultBrowser': false,
  'datareporting.policy.dataSubmissionEnabled': false, 'datareporting.healthreport.uploadEnabled': false, 'toolkit.telemetry.enabled': false, 'app.normandy.enabled': false,
  'browser.startup.homepage_override.mstone': 'ignore', 'browser.aboutwelcome.enabled': false, 'zen.welcome-screen.seen': true, 'browser.startup.page': 0, 'extensions.update.enabled': false,
  'extensions.getAddons.cache.enabled': false, 'network.captive-portal-service.enabled': false, 'network.connectivity-service.enabled': false, 'signon.rememberSignons': false, 'browser.safebrowsing.update.enabled': false,
};

async function browser(exe, profile, port, { offline = false } = {}, work) {
  fs.mkdirSync(profile, { recursive: true });
  const prefs = { ...PREFS, ...(offline ? { 'network.proxy.type': 1, 'network.proxy.http': '127.0.0.1', 'network.proxy.http_port': 9, 'network.proxy.ssl': '127.0.0.1', 'network.proxy.ssl_port': 9, 'network.proxy.no_proxies_on': '' } : { 'network.proxy.type': 0 }) };
  fs.writeFileSync(`${profile}/user.js`, Object.entries(prefs).map(([k, v]) => `user_pref(${JSON.stringify(k)}, ${JSON.stringify(v)});`).join('\n'));
  const child = spawn(exe, ['--headless', '--no-remote', '--new-instance', '--profile', profile, `--remote-debugging-port=${port}`, 'about:blank'], { stdio: 'ignore' });
  let ws;
  for (let i = 0; i < 60 && !ws; i++) { await wait(400); ws = await new Promise((r) => { const s = new WebSocket(`ws://127.0.0.1:${port}/session`); s.onopen = () => r(s); s.onerror = () => r(null); }); }
  if (!ws) { child.kill(); throw new Error('no connection to the browser'); }
  const waiting = new Map(); let n = 0;
  ws.onmessage = (e) => { const m = JSON.parse(e.data); if (m.id && waiting.has(m.id)) { const [ok, no] = waiting.get(m.id); waiting.delete(m.id); if (m.type === 'error') no(new Error(`${m.error}: ${m.message}`)); else ok(m.result); } };
  const send = (method, params = {}) => new Promise((ok, no) => { waiting.set(++n, [ok, no]); ws.send(JSON.stringify({ id: n, method, params })); });
  try {
    const { capabilities: c } = await send('session.new', { capabilities: {} });
    const context = (await send('browsingContext.getTree')).contexts[0].context;
    const page = {
      act: (...actions) => send('input.performActions', { context, actions }),
      about: `${c.browserName} ${c.browserVersion}`,
      size: (width, height) => send('browsingContext.setViewport', { context, viewport: { width, height } }),
      open: (url) => send('browsingContext.navigate', { context, url, wait: 'complete' }),
      reload: () => send('browsingContext.reload', { context, wait: 'complete' }),
      shot: async (file) => fs.writeFileSync(file, Buffer.from((await send('browsingContext.captureScreenshot', { context })).data, 'base64')),
      run: async (body) => {
        const r = await send('script.evaluate', { expression: `(async () => { ${body} })()`, target: { context }, awaitPromise: true });
        return r.type === 'success' ? r.result.value : `ERROR ${r.exceptionDetails.text}`;
      },
    };
    return await work(page);
  } finally {
    await Promise.race([send('browser.close').catch(() => {}), wait(3000)]);
    await Promise.race([new Promise((r) => (child.exitCode === null ? child.once('exit', r) : r())), wait(6000)]);
    if (child.exitCode === null) child.kill();
  }
}

const point = (id, pointerType, steps) => ({ type: 'pointer', id, parameters: { pointerType }, actions: steps.map(([type, x, y]) => (type === 'move' ? { type: 'pointerMove', x: Math.round(x), y: Math.round(y), duration: 60 } : { type: type === 'down' ? 'pointerDown' : 'pointerUp', button: 0 })) });
const press = (text) => ({ type: 'key', id: 'keys', actions: [...text].flatMap((c) => [{ type: 'keyDown', value: c }, { type: 'keyUp', value: c }]) });

/** The things a finger, a mouse and a keyboard do. */
async function realInput(p) {
  let failed = 0;
  const check = (ok, text) => { if (!ok) failed++; console.log(`  ${ok ? 'ok    ' : 'FAILED'} ${text}`); };
  const js = async (body) => JSON.parse(await p.run(`const wait = (ms) => new Promise((r) => setTimeout(r, ms)), q = trainer.quiz, map = trainer.map; ${body}`));
  const ask = (item, form) => js(`if (q && !q.closed) q.finish(true); await wait(200); location.hash = '#topic/place'; await wait(400); document.getElementById('p-form').value = '${form}'; document.querySelector('[data-do=practice]').click(); await wait(400); const n = trainer.quiz; n.engine.wait.set('place:${item}', -9); n.engine.last = null; await n.next(); await wait(500); return JSON.stringify(n.map.toScreen(...n.map.anchor('${item}')));`);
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
  await ask('HU', 'name'); await p.act(press('ungarn\uE007')); await wait(200); check((await state()).phase === 'right', 'typing a name and Enter counts');
  await wait(900); await p.act(press('xyz\uE007')); await wait(300); check((await state()).phase === 'wrong', 'a wrong name is a miss');
  await p.act(press('\uE007')); await wait(500); check((await state()).phase === 'ask', 'Enter goes on');
  await js('if (q && !q.closed) q.finish(true); return "1";');
  return failed;
}

const [, , exe, width = 412, height = 915, lang = 'de'] = process.argv;
if (!exe) { console.log('Usage: node tools/play-firefox.mjs <path to the browser> [width] [height] [de|en]'); process.exit(1); }
const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'map-trainer-firefox-'));
await browser(exe, profile, 9000 + Math.floor(Math.random() * 900), {}, async (p) => {
  await p.size(+width, +height); await p.open('http://localhost:8796/'); await wait(1200);
  const run = (js) => p.run(`window.P ??= await import('/tools/play-test.js'); P.wipe(); trainer.map.resize(); const r = await ${js}; return JSON.stringify([r, P.problems.splice(0)]);`);
  console.log(p.about, `${width} x ${height}, ${lang}`);
  console.log(`real input: ${await realInput(p)} failed`);
  console.log('questions:', await run(`P.everything('${lang}')`));
  console.log('pages:', await run(`P.pages('${lang}', {})`));
});

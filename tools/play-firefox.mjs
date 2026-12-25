// Runs the test robot (play-test.js) in Firefox or a browser built on it, without a window and with an empty profile of its own.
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

const [, , exe, width = 412, height = 915, lang = 'de'] = process.argv;
if (!exe) { console.log('Usage: node tools/play-firefox.mjs <path to the browser> [width] [height] [de|en]'); process.exit(1); }
const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'map-trainer-firefox-'));
await browser(exe, profile, 9000 + Math.floor(Math.random() * 900), {}, async (p) => {
  await p.size(+width, +height); await p.open('http://localhost:8796/'); await wait(1200);
  const run = (js) => p.run(`window.P ??= await import('/tools/play-test.js'); P.wipe(); trainer.map.resize(); const r = await ${js}; return JSON.stringify([r, P.problems.splice(0)]);`);
  console.log(p.about, `${width} x ${height}, ${lang}`);
  console.log('questions:', await run(`P.everything('${lang}')`));
  console.log('pages:', await run(`P.pages('${lang}', {})`));
});

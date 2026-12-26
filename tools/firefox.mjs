// Starts Firefox or a browser built on it without a window and with an empty profile of its own, and drives it over WebDriver BiDi.
import { spawn, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

export const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const PREFS = {
  'app.update.enabled': false, 'app.update.auto': false, 'app.update.background.enabled': false, 'app.update.service.enabled': false, 'browser.shell.checkDefaultBrowser': false,
  'datareporting.policy.dataSubmissionEnabled': false, 'datareporting.healthreport.uploadEnabled': false, 'toolkit.telemetry.enabled': false, 'app.normandy.enabled': false,
  'browser.startup.homepage_override.mstone': 'ignore', 'browser.aboutwelcome.enabled': false, 'zen.welcome-screen.seen': true, 'browser.startup.page': 0, 'extensions.update.enabled': false,
  'extensions.getAddons.cache.enabled': false, 'network.captive-portal-service.enabled': false, 'network.connectivity-service.enabled': false, 'signon.rememberSignons': false, 'browser.safebrowsing.update.enabled': false,
};

/** `work` gets a page with open, size, before (runs in every page before its own code), run (JavaScript in the page), act (mouse, touch, keys) and shot. After `minutes` it gives up: with too many browsers starting at once some never answer. */
export async function browser(exe, work, { offline = false, profile = fs.mkdtempSync(path.join(os.tmpdir(), 'map-trainer-firefox-')), port = 9000 + Math.floor(Math.random() * 900), minutes = 4 } = {}) {
  fs.mkdirSync(profile, { recursive: true });
  const prefs = { ...PREFS, ...(offline ? { 'network.proxy.type': 1, 'network.proxy.http': '127.0.0.1', 'network.proxy.http_port': 9, 'network.proxy.ssl': '127.0.0.1', 'network.proxy.ssl_port': 9, 'network.proxy.no_proxies_on': '' } : { 'network.proxy.type': 0 }) };
  fs.writeFileSync(`${profile}/user.js`, Object.entries(prefs).map(([k, v]) => `user_pref(${JSON.stringify(k)}, ${JSON.stringify(v)});`).join('\n'));
  const child = spawn(exe, ['--headless', '--no-remote', '--new-instance', '--profile', profile, `--remote-debugging-port=${port}`, 'about:blank'], { stdio: 'ignore' });
  const stop = () => { if (process.platform === 'win32') spawnSync('taskkill', ['/PID', String(child.pid), '/T', '/F'], { stdio: 'ignore' }); else child.kill(); }; // on Windows the first process only starts the real one
  const late = new Promise((_, no) => { setTimeout(() => no(new Error(`gave up after ${minutes} minutes`)), minutes * 60e3).unref(); }); late.catch(() => {});
  let ws;
  for (let i = 0; i < 60 && !ws; i++) { await wait(400); ws = await new Promise((r) => { const s = new WebSocket(`ws://127.0.0.1:${port}/session`); s.onopen = () => r(s); s.onerror = () => r(null); setTimeout(r, 3000, null); }); }
  if (!ws) { stop(); throw new Error('no connection to the browser'); }
  const waiting = new Map(); let n = 0;
  ws.onmessage = (e) => { const m = JSON.parse(e.data); if (m.id && waiting.has(m.id)) { const [ok, no] = waiting.get(m.id); waiting.delete(m.id); if (m.type === 'error') no(new Error(`${m.error}: ${m.message}`)); else ok(m.result); } };
  const send = (method, params = {}) => new Promise((ok, no) => { waiting.set(++n, [ok, no]); ws.send(JSON.stringify({ id: n, method, params })); });
  try {
    const soon = (what) => Promise.race([what, wait(30000).then(() => { throw new Error('the browser does not answer'); })]);
    const { capabilities: c } = await soon(send('session.new', { capabilities: {} }));
    const context = (await soon(send('browsingContext.getTree'))).contexts[0].context;
    const page = {
      act: (...actions) => send('input.performActions', { context, actions }),
      about: `${c.browserName} ${c.browserVersion}`,
      size: (width, height) => send('browsingContext.setViewport', { context, viewport: { width, height } }),
      open: (url) => send('browsingContext.navigate', { context, url, wait: 'complete' }),
      before: (body) => send('script.addPreloadScript', { functionDeclaration: body }),
      reload: () => send('browsingContext.reload', { context, wait: 'complete' }),
      shot: async (file) => fs.writeFileSync(file, Buffer.from((await send('browsingContext.captureScreenshot', { context })).data, 'base64')),
      run: async (body) => {
        const r = await send('script.evaluate', { expression: `(async () => { ${body} })()`, target: { context }, awaitPromise: true });
        return r.type === 'success' ? r.result.value : `ERROR ${r.exceptionDetails.text}`;
      },
    };
    return await Promise.race([work(page), late]);
  } finally {
    await Promise.race([send('browser.close').catch(() => {}), wait(3000)]);
    await Promise.race([new Promise((r) => (child.exitCode === null ? child.once('exit', r) : r())), wait(6000)]);
    if (child.exitCode === null) stop();
    ws.close();
  }
}

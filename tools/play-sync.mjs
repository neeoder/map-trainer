// Two browsers, one as the PC and one as the phone, keep each other up to date over the stand-in for GitHub (fake-gist.mjs).
// Usage, while tools/serve.mjs runs: node tools/play-sync.mjs <path to Firefox or a browser built on it> [de|en] [folder for pictures]
import { browser, wait } from './firefox.mjs';
import { fakeGitHub, redirect, KEY } from './fake-gist.mjs';

const [, , exe, lang = 'de', pictures] = process.argv, port = 8800 + Math.floor(Math.random() * 90);
const git = await fakeGitHub(port); let failed = 0;
const check = (ok, text) => { if (!ok) failed++; console.log(`  ${ok ? 'ok    ' : 'FAILED'} ${text}`); };
const de = lang === 'de';

/** What the tests need of one device. */
function device(p, kind) {
  const js = async (body) => { const r = await p.run(`const wait = (ms) => new Promise((r) => setTimeout(r, ms)), $ = (s) => document.querySelector(s); ${body}`); try { return r === undefined ? r : JSON.parse(r); } catch { throw new Error(`${kind}: ${r}`); } };
  const d = {
    p, js, kind, open: async (hash) => { await js(`location.hash = '#x'; await wait(100); location.hash = '${hash}'; await wait(400); return '1';`); },
    hit: async (sel) => { // a real click or tap, on whatever lies there
      const at = await js(`const e = $('${sel}'); if (!e) return 'null'; e.scrollIntoView({ block: 'center' }); await wait(80); const b = e.getBoundingClientRect(), x = b.x + b.width / 2, y = b.y + b.height / 2; return JSON.stringify(e.contains(document.elementFromPoint(x, y)) ? [x, y] : null);`);
      if (!at) throw new Error(`${kind}: ${sel} is not there or covered`);
      await p.act({ type: 'pointer', id: 'one', parameters: { pointerType: kind === 'phone' ? 'touch' : 'mouse' }, actions: [{ type: 'pointerMove', x: Math.round(at[0]), y: Math.round(at[1]), duration: 0 }, { type: 'pointerDown', button: 0 }, { type: 'pointerUp', button: 0 }] });
    },
    text: () => js("return JSON.stringify($('.page')?.innerText ?? '');"),
    store: () => js('return JSON.stringify(trainer.store);'),
    until: async (body, ms = 9000) => { for (const t = Date.now(); Date.now() - t < ms; await wait(150)) if (await js(`return JSON.stringify(!!(${body}));`)) return true; return false; },
    quiet: () => js("const G = await import('/js/gist.js'); await G.syncing(); return JSON.stringify(G.linked()?.error ?? 'fine');"),
    sync: () => js("const G = await import('/js/gist.js'); await G.syncing(); await G.sync(); await wait(50); return JSON.stringify(G.linked()?.error ?? 'fine');"),
    robot: (body) => js(`window.P ??= await import('/tools/play-test.js'); ${body}`),
    reload: async () => { await p.reload(); await wait(900); await d.quiet(); },
    shot: (name) => pictures && p.shot(`${pictures}/sync-${name}-${lang}.png`),
  };
  return d;
}
const prepare = async (p, w, h, phone) => {
  await p.before(redirect(port)); if (phone) await p.before("() => { Object.defineProperty(navigator, 'userAgent', { get: () => 'Mozilla/5.0 (Linux; Android 16; Pixel) Chrome/140 Mobile' }); }");
  await p.size(w, h); await p.open('http://localhost:8796/'); await wait(1200); await p.run(`trainer.store.lang = '${lang}'; return '1';`);
};
const main = () => [...git.gists.values()].find((g) => g.files['map-trainer.json']), box = () => JSON.parse(main().files['map-trainer.json']);
const facts = (s) => JSON.stringify(Object.entries(s.facts).map(([k, f]) => [k, f.s, f.ok, f.r, f.n, f.m, f.t, f.u]).sort()), counts = (s) => JSON.stringify([s.sittings, Object.entries(s.days).map(([d, x]) => [d, x.n, x.ok, x.got, Math.round(x.ms / 1000)]).sort()]);
const learned = (s) => Object.values(s.facts).filter((f) => f.s === 2).length, answers = (s) => Object.values(s.days).reduce((n, d) => n + d.n, 0);
const uploads = () => git.log.filter((l) => l.method === 'PATCH').length;

try {
  await browser(exe, async (a) => browser(exe, async (b) => {
    await Promise.all([prepare(a, 1500, 950), prepare(b, 412, 915, true)]);
    const pc = device(a, 'pc'), phone = device(b, 'phone'); let x, y, n;

    // ---- setting it up
    await Promise.all([pc.robot(`await P.learn({ minutes: 10, lang: '${lang}' }); return '1';`), phone.robot(`await P.learn({ minutes: 10, lang: '${lang}', topic: 'st-DE' }); return '1';`)]);
    x = await pc.store(); y = await phone.store(); const apart = [learned(x), learned(y), answers(x) + answers(y)];
    check(learned(x) > 5 && learned(y) > 5 && !git.log.length, `both have learned something of their own (${apart}), and nobody has asked GitHub`);
    await pc.open('#move'); await pc.shot('setup');
    check(await pc.js("const u = new URL($('a.button').href); return JSON.stringify(u.origin === 'https://github.com' && u.searchParams.get('gists') === 'write' && u.searchParams.get('expires_in') === 'none');"), 'the button opens the form for a key that can only write gists');
    await pc.hit('#key'); await a.act({ type: 'key', id: 'keys', actions: [...'something else'].flatMap((c) => [{ type: 'keyDown', value: c }, { type: 'keyUp', value: c }]) }); await pc.hit('[data-do=connect]');
    check(await pc.until("$('.pill')") && /github_pat_/.test(await pc.text()) && !git.log.length, 'something that is no key is refused without asking GitHub');
    await pc.js(`$('#key').value = 'github_pat_${'WRONG'.repeat(8)}'; return '1';`); await pc.hit('[data-do=connect]'); await wait(700);
    check((await pc.text()).includes(de ? 'nimmt diesen Schlüssel nicht' : 'does not accept this key') && !(await pc.js("return JSON.stringify(localStorage.getItem('map-trainer-sync'));")), 'a wrong key is refused and not kept');
    await pc.js(`$('#key').value = ' ${KEY}\\n'; return '1';`); await pc.hit('[data-do=connect]');
    check(await pc.until("$('[data-do=invite]') && !$('[data-do=invite]').disabled"), 'the right key connects');
    check(git.gists.size === 1 && main().public === false && !JSON.stringify([...git.gists.values()]).includes(KEY), 'one gist, not public, and the key is not in it');
    check(!JSON.stringify(await pc.store()).includes('github_pat'), 'the key does not lie with the progress');

    // ---- the phone scans the code
    await pc.hit('[data-do=invite]'); check(await pc.until("$('#qr-once svg')"), 'the code for one more device appears'); await pc.shot('code');
    const link = await pc.js("const c = []; navigator.clipboard.writeText = async (t) => { c.push(t); }; $('[data-do=copypair]').click(); await wait(200); return JSON.stringify(c[0]);");
    check(/^http:\/\/localhost:8796\/#pair=tester\.[0-9a-f]{32}\.[\w-]{22}$/.test(link) && !link.includes('github_pat'), 'it holds an address and something to open it with, not the key');
    const once = [...git.gists.values()].at(-1); check(git.gists.size === 2 && once.public === false && !JSON.stringify(once).includes('github_pat'), 'the key lies encrypted in a second gist');
    await b.open(link); await wait(900); check((await phone.text()).includes('tester') && !(await phone.js("return JSON.stringify(localStorage.getItem('map-trainer-sync'));")), 'the phone asks first'); await phone.shot('ask');
    await phone.hit('[data-do=pair]'); check(await phone.until("$('[data-do=disconnect]')"), 'one tap connects it'); await phone.quiet(); await phone.shot('connected');
    check(!git.gists.has(once.id) && !(await phone.js('return JSON.stringify(location.href);')).includes('pair'), 'the code is used up and gone from the address');
    check(await pc.until("!$('#qr-once') && $('.pill')", 12000), 'the PC notices it by itself'); await pc.sync(); await phone.sync(); await pc.shot('two');
    x = await pc.store(); y = await phone.store();
    check(facts(x) === facts(y) && learned(x) === apart[0] + apart[1], `both know everything of both (${learned(x)} learned)`);
    check(counts(x) === counts(y) && answers(x) === apart[2] && x.sittings === 2, `answers and sittings are added up (${answers(x)} answers)`);
    check((await pc.text()).includes(de ? 'Handy' : 'Phone') && (await phone.text()).includes('PC'), 'each lists the other one');
    n = uploads(); for (const d of [pc, phone, pc, phone]) await d.sync(); check(uploads() === n, 'when nothing is new, nothing is uploaded');

    // ---- every day
    await phone.robot(`await P.learn({ minutes: 10, lang: '${lang}' }); return '1';`); check(await phone.until('location.hash === "#done"') && (await wait(600), await phone.quiet()) === 'fine', 'a sitting on the phone ends');
    await pc.reload(); x = await pc.store(); y = await phone.store(); check(facts(x) === facts(y) && counts(x) === counts(y) && x.sittings === 3, 'opened on the PC, everything of it is there');
    await pc.open('#'); check((await pc.js("return JSON.stringify($('[data-sync=short]')?.textContent);"))?.length > 3, 'the first page says when it was brought up to date'); await pc.shot('first');

    const sit = (d, k) => d.robot(`location.hash = '#'; await wait(200); $('.start').click(); await wait(300); for (let i = 0; i < 60 && !trainer.quiz; i++) await wait(100); for (let i = 0; i < ${k}; i++) { const q = trainer.quiz; P.answer(Math.random() < .8); await wait(30); clearTimeout(q.timer); if (q.phase === 'wrong') { $('[data-do=go]').click(); if (q.phase === 'mixup') $('[data-do=go]').click(); } else await q.next(); await wait(40); } return JSON.stringify(trainer.quiz.q.key);`);
    const asked = await sit(phone, 8); await sit(pc, 6); await pc.js("trainer.quiz.finish(true); await wait(700); return '1';"); await pc.quiet();
    n = answers(await phone.store()); await phone.sync();
    check(answers(await phone.store()) === n && await phone.js(`return JSON.stringify(trainer.quiz?.q.key === ${JSON.stringify(asked)});`), 'in the middle of a sitting nothing changes under your fingers');
    await phone.js("trainer.quiz.finish(true); await wait(900); return '1';"); await phone.quiet(); await pc.sync(); x = await pc.store(); y = await phone.store();
    check(facts(x) === facts(y) && counts(x) === counts(y) && answers(y) === n + 6, `after it, both have both (${[facts(x) === facts(y), counts(x) === counts(y), n, answers(y)]})`);

    await sit(phone, 5); await wait(1500); n = git.log.length; await b.open('about:blank'); await wait(700); // closed in the middle of a sitting
    check(git.log.slice(n).some((l) => l.method === 'PATCH'), `closing the page still sends the last answers (${git.log.slice(n).map((l) => `${l.method} ${l.bytes}`).join(', ')} bytes)`);
    await pc.sync(); await b.open('http://localhost:8796/'); await wait(1000); await phone.quiet(); check(facts(await pc.store()) === facts(await phone.store()), 'and the PC has them');

    // ---- without internet
    git.mode = 'offline'; await phone.robot(`await P.learn({ minutes: 10, lang: '${lang}' }); return '1';`); await wait(500); await phone.open('#move');
    check((await phone.quiet()) === 'offline' && (await phone.text()).includes(de ? 'kein Internet' : 'No internet'), 'without internet learning goes on, and the page says so'); await phone.shot('offline');
    git.mode = 'ok'; await phone.js("dispatchEvent(new Event('online')); await wait(300); return '1';"); check((await phone.quiet()) === 'fine', 'back online it catches up by itself');
    await pc.sync(); check(facts(await pc.store()) === facts(await phone.store()) && counts(await pc.store()) === counts(await phone.store()), 'nothing of it is lost');

    // ---- settings, order, memory hooks
    await pc.open('#settings'); await pc.hit('[data-do=smooth]'); await pc.hit('[data-do=voice]'); await pc.open('#'); await pc.hit('[data-do=toggle][data-v=flag]');
    await pc.js("trainer.store.notes['place:FR'] = 'Ü „Test“'; $('.order [data-id=cap] .grip').focus(); return '1';"); await a.act({ type: 'key', id: 'keys', actions: [{ type: 'keyDown', value: '\uE013' }, { type: 'keyUp', value: '\uE013' }] }); await wait(200);
    const order = () => "return JSON.stringify(trainer.topics.map((t) => t.id).join());", mine = await pc.js(order());
    check(await pc.until("$('[data-sync=short]')", 1000) && (await wait(4300), await pc.quiet()) === 'fine', 'changes are sent a few seconds later'); await phone.open('#'); await phone.sync(); y = await phone.store();
    check(y.smooth && !y.voice && y.on.flag === false && y.notes['place:FR'] === 'Ü „Test“', `colours, topics and memory hooks arrive, reading aloud stays a matter of each device (${[y.smooth, y.voice, y.on.flag, y.notes['place:FR']]})`);
    check(await phone.js(order()) === mine && await phone.js("return JSON.stringify([...document.querySelectorAll('.order [data-id]')].slice(0, 4).map((e) => e.dataset.id).join() === trainer.topics.slice(0, 4).map((t) => t.id).join());"), 'the order arrives too, and the open page shows it');
    await phone.js("const f = $('.lang [data-v=" + (de ? 'en' : 'de') + "]'); f.click(); return '1';"); await phone.sync(); await pc.sync(); check((await pc.js('return JSON.stringify(document.documentElement.lang);')) === (de ? 'en' : 'de'), 'the language as well');
    await phone.js(`$('.lang [data-v=${lang}]').click(); return '1';`); await phone.sync(); await pc.sync();

    // ---- what can go wrong at GitHub
    git.keys.clear(); await pc.sync(); await pc.open('#'); check((await pc.text()).includes(de ? 'gleichen sich nicht mehr ab' : 'not kept up to date'), 'a key that was deleted is reported on the first page');
    await pc.open('#move'); await pc.shot('key'); check(await pc.js("return JSON.stringify(!!$('#key'));"), 'and can be replaced'); n = git.log.length; await pc.js("trainer.store.minutes = 20; $('.lang button').click(); await wait(4500); return '1';"); check(git.log.length === n, 'until then GitHub is left alone');
    await pc.js(`$('.lang [data-v=${lang}]').click(); return '1';`); git.keys.add(KEY.replace(/T/g, 'N')); await pc.js(`$('#key').value = '${KEY.replace(/T/g, 'N')}'; return '1';`); await pc.hit('[data-do=connect]'); await wait(900);
    check((await pc.quiet()) === 'fine' && git.gists.size === 1, 'a new key finds the same gist'); git.keys.add(KEY);
    git.gists.clear(); await phone.sync(); await phone.open('#move'); check((await phone.text()).includes(de ? 'gelöscht' : 'deleted'), 'a deleted gist is reported'); await phone.hit('[data-do=renew]'); await wait(900);
    check((await phone.quiet()) === 'fine' && git.gists.size === 1, 'one press stores it again'); await pc.sync(); await pc.open('#move'); await pc.hit('[data-do=renew]'); await wait(900); check(git.gists.size === 1 && (await pc.quiet()) === 'fine', 'and the other device finds the new one');
    main().files['map-trainer.json'] = '{"version":1,"data":"broken'; await pc.sync(); check(box().data.length > 100 && (await pc.quiet()) === 'fine', 'a damaged file is written anew');
    for (const m of ['429', '500']) { git.mode = m; await pc.sync(); check((await pc.quiet()) === 'later', `${m}: tried again later`); } git.mode = 'ok';
    const good = main().files['map-trainer.json']; main().files['map-trainer.json'] = JSON.stringify({ ...JSON.parse(good), version: 2 }); await pc.sync(); check((await pc.quiet()) === 'version' && box().version === 2, 'what a newer version wrote is not overwritten'); main().files['map-trainer.json'] = good; await pc.sync();

    // ---- codes that don't work, and the way around the limit for asking without a key
    await phone.open('#move'); await phone.hit('[data-do=disconnect]'); await wait(400); check(!(await phone.js("return JSON.stringify(localStorage.getItem('map-trainer-sync'));")) && learned(await phone.store()) > 5, 'a device can leave and keeps its progress');
    await b.open('about:blank'); await b.open(link); await wait(900); await phone.hit('[data-do=pair]'); await wait(700); check((await phone.text()).includes(de ? 'schon benutzt' : 'used already'), 'the old code does not work a second time'); await phone.shot('used');
    await b.open('about:blank'); await b.open(`${link.slice(0, 60)}<b>`); await wait(900); await phone.hit('[data-do=pair]'); await wait(500); check((await phone.text()).includes(de ? 'beschädigt' : 'damaged'), 'half a code is refused');
    const before = counts(await pc.store()); await pc.open('#move'); await pc.hit('[data-do=invite]'); await pc.until("$('#qr-once svg')"); const second = await pc.js("const c = []; navigator.clipboard.writeText = async (t) => { c.push(t); }; $('[data-do=copypair]').click(); await wait(200); return JSON.stringify(c[0]);");
    git.anonymous = 'no'; await b.open('about:blank'); await b.open(second); await wait(900); await phone.hit('[data-do=pair]'); check(await phone.until("$('[data-do=disconnect]')") && (await phone.quiet()) === 'fine', 'it also works when GitHub answers nobody without a key'); git.anonymous = 'ok';
    await pc.until("!$('#qr-once')", 9000); await phone.sync(); await pc.sync(); check(counts(await pc.store()) === before && counts(await phone.store()) === before, 'a device that comes back is not counted twice');

    // ---- pages in both languages, then everything is deleted
    const seen = await pc.robot(`try { await P.pages('${lang}', { topics: trainer.topics.slice(0, 4) }); } catch (e) { return JSON.stringify([e.message, e.stack]); } return JSON.stringify(P.problems);`); check(!seen.length, `no page has a problem while connected ${JSON.stringify(seen).slice(0, 300)}`);
    await pc.sync(); await phone.sync(); await pc.open('#settings'); await pc.hit('[data-do=reset]'); await wait(150); check((await pc.text()).includes(de ? 'auf allen verbundenen Geräten' : 'on every connected device'), 'deleting everything says that it means all devices'); await pc.hit('[data-do=reset]'); await wait(300);
    await pc.sync(); await phone.sync(); x = await pc.store(); y = await phone.store(); check([x, y].every((s) => !Object.keys(s.facts).length && !s.sittings && !Object.keys(s.days).length) && y.smooth, `and does it, the settings stay (${[x, y].map((s) => [Object.keys(s.facts).length, s.sittings, Object.keys(s.days).length, s.smooth])})`);
    await phone.robot(`await P.learn({ minutes: 10, lang: '${lang}' }); return '1';`); await wait(600); await phone.quiet(); await pc.sync(); x = await pc.store(); y = await phone.store(); check(learned(x) > 5 && facts(x) === facts(y) && counts(x) === counts(y), 'and it starts afresh');
    const wrong = [await pc.robot('return JSON.stringify(P.problems);'), await phone.robot('return JSON.stringify(P.problems);')]; check(!wrong.flat().length, `the test robot has nothing to complain about ${JSON.stringify(wrong).slice(0, 400)}`);
    console.log(`  largest upload: ${Math.max(...git.log.map((l) => l.bytes))} bytes, ${git.log.length} requests in all`);
  }));
} catch (e) { failed++; console.log('  FAILED', e.message); }
git.stop(); console.log(`two devices: ${failed} failed`); process.exitCode = failed ? 1 : 0;

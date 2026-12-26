// The page "Devices": keeping them up to date by themselves, or moving the progress once by QR code or link. The same link is a backup.
import { tr, topics } from './data.js';
import { store, save, encode, decode, merge } from './store.js';
import { linked, others, sync, syncing, stuck, connect, disconnect, invite, used, accept, NEW_KEY, ALL_KEYS } from './gist.js';
import { esc } from './quiz.js';
import { qr } from './qr.js';

const LIMIT = 800; // more characters than this make a code that phones read badly
let message = '', shown = null, waiting = ''; // shown: { code, until } while one more device may be connected; waiting: what a pressed button is doing
const address = (code, what = 't') => `${location.origin}${location.pathname}#${what}=${code}`;

// ---- by itself

const TROUBLE = {
  offline: ['No internet right now. Everything is caught up on as soon as there is some.', 'Gerade kein Internet. Sobald es wieder da ist, wird alles nachgeholt.'],
  later: ['GitHub does not answer right now. It is tried again by itself.', 'GitHub antwortet gerade nicht. Es wird von selbst noch mal versucht.'],
  key: ['GitHub does not accept this key (any more). Make a new one and paste it below.', 'GitHub nimmt diesen Schlüssel nicht (mehr) an. Leg einen neuen an und füge ihn unten ein.'],
  rights: ['This key may not write gists. Make a new one with the button below and change nothing on GitHub’s page.', 'Dieser Schlüssel darf keine Gists schreiben. Leg mit dem Knopf unten einen neuen an und ändere auf der Seite von GitHub nichts.'],
  gone: ['The stored progress was deleted on GitHub. Yours is still here on this device.', 'Der gespeicherte Fortschritt wurde bei GitHub gelöscht. Auf diesem Gerät ist deiner noch da.'],
  version: ['Another device already has a newer version of Map Trainer. Reload this page.', 'Ein anderes Gerät hat schon eine neuere Version von Map Trainer. Lade diese Seite neu.'],
  form: ['This is not a key from GitHub. It starts with “github_pat_”.', 'Das ist kein Schlüssel von GitHub. Er beginnt mit „github_pat_“.'],
  code: ['This code is damaged or incomplete. Show a new one on the other device.', 'Dieser Code ist beschädigt oder unvollständig. Lass dir auf dem anderen Gerät einen neuen zeigen.'],
  used: ['This code has been used already, or its ten minutes are over. Show a new one on the other device.', 'Dieser Code ist schon benutzt oder seine zehn Minuten sind um. Lass dir auf dem anderen Gerät einen neuen zeigen.'],
};
const trouble = (kind) => tr(...(TROUBLE[kind] ?? TROUBLE.later));
const ago = (t) => {
  const m = Math.floor((Date.now() - t) / 60e3), d = new Date(t);
  if (m < 1) return tr('just now', 'gerade eben');
  if (m < 60) return tr(`${m} min ago`, `vor ${m} Min.`);
  return m < 1440 ? tr(`${Math.floor(m / 60)} h ago`, `vor ${Math.floor(m / 60)} Std.`) : d.toLocaleDateString(tr('en-GB', 'de-DE'), { day: 'numeric', month: 'short' });
};
/** How it stands with the other devices. `short`: for the button on the first page. */
export function syncState(short) {
  const l = linked();
  if (!l) return '';
  if (short) return stuck() ? tr('stopped', 'unterbrochen') : l.last ? ago(l.last) : '';
  if (l.error) return `${trouble(l.error)}${l.last ? ` ${tr(`Last time it worked: ${ago(l.last)}.`, `Zuletzt geklappt: ${ago(l.last)}.`)}` : ''}`;
  return l.last ? tr(`Up to date: ${ago(l.last)}`, `Abgeglichen: ${ago(l.last)}`) : tr('Being brought up to date …', 'Wird abgeglichen …');
}
/** Renews only these texts, wherever they are. */
export function tellState() { for (const e of document.querySelectorAll('[data-sync]')) e.textContent = syncState(e.dataset.sync === 'short'); }

const steps = () => `<ol class="steps">
  <li><p>${tr('Make a key on GitHub. Everything is filled in already: press “Generate token” at the bottom of the page, confirm, and copy the key.', 'Leg bei GitHub einen Schlüssel an. Alles ist schon ausgefüllt: Drück ganz unten auf „Generate token“, bestätige und kopier den Schlüssel.')}</p><a class="button" href="${NEW_KEY}" target="_blank" rel="noopener">${tr('Make the key on GitHub', 'Schlüssel bei GitHub anlegen')}</a></li>
  <li><p>${tr('Paste it here:', 'Füg ihn hier ein:')}</p><input class="field" id="key" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="github_pat_…" aria-label="${tr('Key from GitHub', 'Schlüssel von GitHub')}"><button class="main" data-do="connect" ${waiting ? 'disabled' : ''}>${waiting === 'connect' ? tr('Connecting …', 'Verbinde …') : tr('Connect', 'Verbinden')}</button></li></ol>`;

function automatic() {
  const l = linked();
  if (!l) return `<section><h2>${tr('Keep your devices up to date by themselves', 'Geräte von selbst abgleichen')}</h2>
    <p>${tr('Your progress is then also stored in your GitHub account, and every connected device fetches it from there. You set this up once; other devices only scan a code.', 'Dein Fortschritt liegt dann zusätzlich in deinem GitHub-Konto, und jedes verbundene Gerät holt ihn sich von dort. Das richtest du einmal ein, weitere Geräte scannen nur noch einen Code.')}</p>${steps()}
    <p class="small dim">${tr('The key can only write “gists”, small notes on GitHub, and stays on your devices. The note is not listed anywhere, but whoever knows its address could read your progress.', 'Der Schlüssel kann nur „Gists“ schreiben, kleine Notizen bei GitHub, und bleibt auf deinen Geräten. Die Notiz ist nirgends aufgelistet, aber wer ihre Adresse kennt, könnte deinen Fortschritt lesen.')}</p>
    <p class="small dim">${tr('Is another device connected already? Open “Devices” there, press “Connect another device” and scan the code with this one.', 'Ist ein anderes Gerät schon verbunden? Öffne dort „Geräte“, drück auf „Weiteres Gerät verbinden“ und scanne den Code mit diesem hier.')}</p></section>`;
  const names = { phone: tr('Phone or tablet', 'Handy oder Tablet'), pc: 'PC' };
  const list = others().map((d) => `<div class="row"><span>${names[d.name] ?? names.pc}</span><span class="num">${tr(`last used ${ago(d.u)}`, `zuletzt benutzt ${ago(d.u)}`)}</span></div>`).join('');
  return `<section><h2>${tr('Your devices keep each other up to date', 'Deine Geräte gleichen sich ab')}</h2>
    <p class="${stuck() ? 'warnline' : ''}" role="status" data-sync="long">${syncState()}</p>
    ${l.error === 'gone' ? `<button class="main" data-do="renew" ${waiting ? 'disabled' : ''}>${tr('Store it again', 'Neu speichern')}</button>` : ''}${['key', 'rights'].includes(l.error) ? steps() : ''}
    ${list ? `<div>${list}</div>` : stuck() ? '' : `<p>${tr('So far only this device is connected.', 'Bisher ist nur dieses Gerät verbunden.')}</p>`}
    ${shown ? `<div id="qr-once">${qr(address(shown.code, 'pair'))}</div><p>${tr('Scan this code with the other device and press “Connect” there. It works once and for ten minutes.', 'Scanne den Code mit dem anderen Gerät und drück dort auf „Verbinden“. Er gilt einmal und zehn Minuten lang.')}</p><button data-do="copypair">${tr('Copy it as a link instead', 'Stattdessen als Link kopieren')}</button>` : stuck() ? '' : `<button class="${list ? '' : 'main'}" data-do="invite" ${waiting ? 'disabled' : ''}>${waiting === 'invite' ? tr('One moment …', 'Moment …') : tr('Connect another device', 'Weiteres Gerät verbinden')}</button>`}
    <button data-do="syncnow">${tr('Bring up to date now', 'Jetzt abgleichen')}</button>
    <button data-do="disconnect">${tr('Stop on this device', 'Auf diesem Gerät beenden')}</button>
    <p class="small dim">${tr('Progress, statistics, your own memory hooks, topics and their order, language, map and colours are the same everywhere. Reading aloud, minutes per sitting and typing or thinking are set on each device.', 'Fortschritt, Statistik, eigene Eselsbrücken, Themen und ihre Reihenfolge, Sprache, Karte und Farben sind überall gleich. Vorlesen, Minuten pro Sitzung und Tippen oder Denken stellst du auf jedem Gerät einzeln ein.')}</p>
    <p class="small"><a href="${esc(l.url ?? 'https://gist.github.com')}" target="_blank" rel="noopener">${tr('See it on GitHub', 'Bei GitHub ansehen')}</a> · <a href="${ALL_KEYS}" target="_blank" rel="noopener">${tr('Delete the key', 'Schlüssel löschen')}</a></p></section>`;
}

/** The other device has scanned the code. It is asked first, because somebody else could have sent the link. */
export function pairPage(header, code) {
  const said = message; message = '';
  return `${header(tr('Connect this device', 'Dieses Gerät verbinden'), '#')}
    ${said ? `<p class="pill" role="status">${said}</p>` : ''}
    <section><p>${tr(`Keep this device up to date with the GitHub account <b>${esc(code.split('.')[0])}</b>?`, `Dieses Gerät mit dem GitHub-Konto <b>${esc(code.split('.')[0])}</b> abgleichen?`)}</p><p class="dim">${tr('What you have learned here is added to it, nothing gets lost. Only connect if the code comes from your own device.', 'Was du hier gelernt hast, kommt dazu, nichts geht verloren. Verbinde nur, wenn der Code von deinem eigenen Gerät stammt.')}</p>
    <button class="main" data-do="pair" data-v="${esc(code)}" ${waiting ? 'disabled' : ''}>${waiting === 'pair' ? tr('Connecting …', 'Verbinde …') : tr('Connect', 'Verbinden')}</button><button data-do="go" data-v="#">${tr('Not now', 'Jetzt nicht')}</button></section>`;
}

/** Looks every few seconds whether the other device has used the code. */
async function watchCode(again) {
  const mine = shown;
  while (shown === mine) {
    await new Promise((r) => setTimeout(r, 3000));
    if (shown !== mine) return;
    if (Date.now() > mine.until) shown = null;
    else if (!document.hidden && await used()) { shown = null; await sync(); message = tr('The device is connected.', 'Das Gerät ist verbunden.'); }
  }
  if (location.hash === '#move') again();
}

// ---- the page

export function movePage(header) {
  const started = Object.values(store.facts).some((f) => f.s);
  setTimeout(fill);
  return `${header(tr('Devices', 'Geräte'), '#')}
    ${message ? `<p class="pill" role="status">${message}</p>` : ''}
    ${automatic()}
    <section><details class="once"><summary>${tr('Move the progress once, or back it up', 'Fortschritt einmalig übertragen oder sichern')}</summary>
      <h2>${tr('To another device', 'Auf ein anderes Gerät')}</h2>
      ${started ? `<p>${tr('Scan this code with the other device. It opens Map Trainer there and adds your progress to what is already there.', 'Scanne den Code mit dem anderen Gerät. Dort öffnet sich Map Trainer und übernimmt deinen Fortschritt zusätzlich zu dem, was schon da ist.')}</p><div id="qr"></div><button data-do="copy">${tr('Copy the link instead', 'Stattdessen den Link kopieren')}</button><p class="small dim">${tr('The link is also a backup: keep it somewhere and open it whenever you need it.', 'Der Link ist auch eine Sicherung: Heb ihn auf und öffne ihn, wenn du ihn brauchst.')}</p>` : `<p>${tr('There is no progress on this device yet.', 'Auf diesem Gerät gibt es noch keinen Fortschritt.')}</p>`}
      <h2>${tr('From another device', 'Von einem anderen Gerät')}</h2><p>${tr('Open its link here, or paste it:', 'Öffne dessen Link hier oder füge ihn ein:')}</p><input class="field" id="paste" type="text" autocomplete="off" spellcheck="false" aria-label="${tr('Link from the other device', 'Link vom anderen Gerät')}"><button data-do="take">${tr('Take over the progress', 'Fortschritt übernehmen')}</button></details></section>`;
}

async function fill() {
  message = '';
  const box = document.getElementById('qr');
  if (!box) return;
  let code = await encode(topics, store.facts, store.notes), left = '';
  if (address(code).length > LIMIT && Object.keys(store.notes).length) { code = await encode(topics, store.facts); left = tr('Your own memory hooks are too long for the code. The link contains them.', 'Deine Eselsbrücken sind zu lang für den Code. Im Link sind sie dabei.'); }
  const n = Object.values(store.facts).filter((f) => f.s === 2).length;
  box.innerHTML = `${qr(address(code))}<p class="small dim">${tr(`${n} learned places are in this code.`, `In diesem Code stecken ${n} gelernte Orte.`)} ${left} ${address(code).length > LIMIT ? tr('It is a large code: if the camera does not read it, send yourself the link instead.', 'Der Code ist groß: Wenn die Kamera ihn nicht liest, schick dir stattdessen den Link.') : ''}</p>`;
}

/** Does something that takes a moment, and says how it went. */
async function doing(what, work, again, done = '') {
  if (waiting) return;
  waiting = what; again();
  try { await work(); message = done; } catch (e) { message = trouble(what === 'pair' && e.kind === 'gone' ? 'used' : e.kind); if (!e.kind) console.error(e); }
  waiting = ''; again();
}

export async function moveAction(what, value, again) {
  if (what === 'connect') { const key = document.getElementById('key').value; return doing(what, () => connect(key), again, tr('Connected. Now add your other devices.', 'Verbunden. Jetzt kannst du deine anderen Geräte dazunehmen.')); }
  if (what === 'renew') return doing(what, () => connect(linked().key), again);
  if (what === 'invite') { await doing(what, async () => { shown = { code: await invite(), until: Date.now() + 9.5 * 60e3 }; }, again); if (shown) { document.getElementById('qr-once')?.scrollIntoView({ block: 'center' }); watchCode(again); } return; }
  if (what === 'pair') return doing(what, async () => { await accept(value); history.replaceState(null, '', '#move'); }, again, tr('Connected. From now on this device keeps itself up to date.', 'Verbunden. Ab jetzt hält sich dieses Gerät selbst auf dem Stand.'));
  if (what === 'syncnow') { if (!syncing()) for (const e of document.querySelectorAll('[data-sync=long]')) e.textContent = tr('Being brought up to date …', 'Wird abgeglichen …'); await sync(); return location.hash === '#move' && again(); }
  if (what === 'disconnect') { shown = null; await disconnect(); message = tr('This device is on its own again. Your progress stays here.', 'Dieses Gerät ist wieder für sich. Dein Fortschritt bleibt hier.'); return again(); }
  if (what === 'copy' || what === 'copypair') {
    const link = what === 'copypair' ? address(shown.code, 'pair') : address(await encode(topics, store.facts, store.notes));
    try { await navigator.clipboard.writeText(link); message = tr('The link is copied.', 'Der Link ist kopiert.'); again(); } catch { const f = document.getElementById('paste'); f.closest('details').open = true; f.value = link; f.select(); }
  }
  if (what === 'take') { const v = document.getElementById('paste').value; if (v.trim()) importFrom(v.split('#t=').pop(), again); }
}

export async function importFrom(code, done) {
  try {
    const other = await decode(topics, code), n = merge(store, other);
    save();
    message = n ? tr(`${n} places taken over.`, `${n} Orte übernommen.`) : tr('Nothing new: this device already knows all of it.', 'Nichts Neues: Dieses Gerät ist schon auf dem Stand.');
    if (other.skipped) message += tr(' Some topics come from another version and were left out.', ' Einige Themen stammen aus einer anderen Version und fehlen.');
  } catch { message = tr('This link is damaged or incomplete. Nothing was changed.', 'Dieser Link ist beschädigt oder unvollständig. Es wurde nichts geändert.'); }
  done();
}

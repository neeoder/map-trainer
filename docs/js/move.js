// Moving the progress to another device by QR code or link. The same link is a backup.
import { tr, topics } from './data.js';
import { store, save, encode, decode, merge } from './store.js';
import { qr } from './qr.js';

const LIMIT = 800; // more characters than this make a code that phones read badly
let message = '';
const address = (code) => `${location.origin}${location.pathname}#t=${code}`;

export function movePage(header) {
  const started = Object.values(store.facts).some((f) => f.s);
  setTimeout(fill);
  return `${header(tr('Move progress', 'Übertragen'), '#')}
    ${message ? `<p class="pill" role="status">${message}</p>` : ''}
    <section><h2>${tr('To another device', 'Auf ein anderes Gerät')}</h2>
      ${started ? `<p>${tr('Scan this code with the other device. It opens Map Trainer there and adds your progress to what is already there.', 'Scanne den Code mit dem anderen Gerät. Dort öffnet sich Map Trainer und übernimmt deinen Fortschritt zusätzlich zu dem, was schon da ist.')}</p><div id="qr"></div><button data-do="copy">${tr('Copy the link instead', 'Stattdessen den Link kopieren')}</button><p class="small dim">${tr('The link is also a backup: keep it somewhere and open it whenever you need it.', 'Der Link ist auch eine Sicherung: Heb ihn auf und öffne ihn, wenn du ihn brauchst.')}</p>` : `<p>${tr('There is no progress on this device yet.', 'Auf diesem Gerät gibt es noch keinen Fortschritt.')}</p>`}</section>
    <section><h2>${tr('From another device', 'Von einem anderen Gerät')}</h2><p>${tr('Open its link here, or paste it:', 'Öffne dessen Link hier oder füge ihn ein:')}</p><input class="field" id="paste" type="text" autocomplete="off" spellcheck="false" aria-label="${tr('Link from the other device', 'Link vom anderen Gerät')}"><button data-do="take">${tr('Take over the progress', 'Fortschritt übernehmen')}</button></section>`;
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

export async function moveAction(what, value, again) {
  if (what === 'copy') {
    const link = address(await encode(topics, store.facts, store.notes));
    try { await navigator.clipboard.writeText(link); message = tr('The link is copied.', 'Der Link ist kopiert.'); again(); } catch { const f = document.getElementById('paste'); f.value = link; f.select(); }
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

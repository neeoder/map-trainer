// The order of the topics: rows that are dragged by their handle, also into another section. That works on the first page
// and on a page of its own, which has arrows as well. In both, the headings and the rows of all sections lie in one list.
import { tr, name, topics, arrange, SECTIONS } from './data.js';
import { store, save } from './store.js';
import { icon } from './quiz.js';

export const grip = (t) => `<button class="grip" title="${tr('Drag to change the order', 'Ziehen ändert die Reihenfolge')}" aria-label="${tr(`Move ${name(t)}: drag, or use the up and down keys`, `${name(t)} verschieben: ziehen oder Pfeiltasten`)}">${icon('grip')}</button>`;

export function orderPage(header, isOn) {
  const row = (t) => `<div class="item ${isOn(t) ? '' : 'off'}" data-id="${t.id}">${grip(t)}<span>${name(t)}</span><button class="step" data-do="up" aria-label="${tr(`${name(t)} up`, `${name(t)} nach oben`)}">${icon('up')}</button><button class="step" data-do="down" aria-label="${tr(`${name(t)} down`, `${name(t)} nach unten`)}">${icon('down')}</button></div>`;
  return `${header(tr('Order of the topics', 'Reihenfolge der Themen'), '#')}
    <p class="dim">${tr('Learn goes through the topics from top to bottom. Drag them by the handle, also into another section.', 'Beim Lernen kommen die Themen von oben nach unten dran. Zieh sie am Griff, auch in einen anderen Abschnitt.')}</p>
    <div class="order">${SECTIONS.map((s) => `<h2 data-section="${s.id}">${name(s)}</h2>${topics.filter((t) => t.section === s.id).map(row).join('')}`).join('')}</div>
    <button data-do="unsort" ${store.order ? '' : 'disabled'}>${tr('Back to the original order', 'Ursprüngliche Reihenfolge')}</button>`;
}

/** Remembers the order that is on the screen. */
function keep(list) {
  const order = {}; let here;
  for (const e of list.children) if (e.dataset.id) here.push(e.dataset.id); else here = order[e.dataset.section] = [];
  store.order = order; save(); arrange(order);
  const undo = document.querySelector('[data-do=unsort]'); if (undo) undo.disabled = false;
}

/** One place up or down. Its neighbour is the one that is moved, so that the row keeps the focus and the finger. Nothing goes above the first heading. */
function step(row, down) {
  const list = row.parentElement, other = down ? row.nextElementSibling : row.previousElementSibling;
  if (!other || other === list.firstElementChild) return false;
  list.insertBefore(other, down ? row : row.nextElementSibling);
  return true;
}

export function orderAction(what, button, again) {
  if (what === 'unsort') { delete store.order; save(); arrange(); return again(); }
  const row = button.closest('[data-id]');
  if (row && step(row, what === 'down')) { keep(row.parentElement); row.scrollIntoView({ block: 'nearest' }); }
}

/** Listens for the handles inside `root`. `changed` is told which topic has a new place. */
export function listen(root, changed) {
  root.addEventListener('keydown', (e) => {
    const row = e.target.closest?.('.grip')?.parentElement;
    if (row && ['ArrowUp', 'ArrowDown'].includes(e.key)) { e.preventDefault(); orderAction(e.key === 'ArrowUp' ? 'up' : 'down', e.target); changed(row.dataset.id); }
  });
  root.addEventListener('pointerdown', (e) => {
    const grip = e.target.closest('.grip');
    if (!grip || e.button > 0) return;
    const row = grip.parentElement, list = row.parentElement, page = row.closest('.page'), hold = e.clientY - row.getBoundingClientRect().top;
    const start = e.clientY; let y = start, frame = 0, moved = false, last = 0, exact = null;
    grip.setPointerCapture(e.pointerId); row.classList.add('held');
    const place = () => { // the row follows the pointer; whatever its middle has passed goes to the other side
      row.style.transform = '';
      const at = () => row.getBoundingClientRect(), half = at().height / 2, middle = (r) => r.top + r.height / 2;
      for (let n = 0; n < 60; n++) {
        const next = row.nextElementSibling, before = row.previousElementSibling, want = y - hold + half;
        if (next && want > middle(next.getBoundingClientRect())) moved = step(row, true) || moved;
        else if (before !== list.firstElementChild && want < middle(before.getBoundingClientRect())) moved = step(row, false) || moved;
        else break;
      }
      row.style.transform = `translateY(${y - hold - at().top}px)`;
    };
    const scroll = (now) => { // near the edge of the screen the list moves along, the closer the faster, up to 560 px a second on every screen; not yet for a row that was there from the start
      const { top, bottom } = page.getBoundingClientRect(), by = y > start + 8 ? Math.max(0, y - bottom + 70) : y < start - 8 ? -Math.max(0, top + 70 - y) : 0, was = page.scrollTop, ms = Math.min(50, now - (last || now));
      last = now;
      if (!by) exact = null;
      else {
        exact = Math.max(0, Math.min(page.scrollHeight - page.clientHeight, (exact ?? was) + Math.max(-80, Math.min(80, by)) * ms * 0.007)); // slow steps are smaller than a pixel
        page.scrollTop = exact; if (page.scrollTop !== was) place();
      }
      frame = requestAnimationFrame(scroll);
    };
    const move = (m) => { y = m.clientY; place(); };
    const end = () => {
      cancelAnimationFrame(frame); row.classList.remove('held'); row.style.transform = '';
      grip.removeEventListener('pointermove', move);
      for (const n of ['pointerup', 'pointercancel']) grip.removeEventListener(n, end);
      if (moved && list.isConnected) { keep(list); changed(row.dataset.id); }
    };
    grip.addEventListener('pointermove', move);
    for (const n of ['pointerup', 'pointercancel']) grip.addEventListener(n, end);
    frame = requestAnimationFrame(scroll);
  });
}

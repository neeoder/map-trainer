// The world by its clocks: Look around with the topic "Time zones". The land has the colour of the time of day there, the sea
// more faintly the one of its 15 degrees of longitude, and a slider moves the day around the world.
import { ui, tr, name, places, keep, tappedName } from './data.js';
import { prepare, middle, seams } from './map.js';
import { prepareLayer, laidOver } from './globe.js';
import { offset, normal, clock, ahead, utc, sky, day, learnZones } from './clock.js';
import { store } from './store.js';
import { esc } from './quiz.js';

const SEA = [19, 23, 32], DARK = [24, 28, 38];
let picked = null; // minutes of the day here, chosen with the slider; null: now
let playing = 0, ticking = 0;

/** The outlines for a flat view or for the globe. */
export async function zonesFor(view) {
  const [all, own] = await Promise.all([keep('data/zones.json'), keep(`data/zones-${view}.json`)]);
  learnZones(all.normal);
  own.ready ??= view === 'globe'
    ? { layer: prepareLayer({ arcs: own.arcs, open: [], shapes: own.parts.map((a, i) => ({ id: String(i), a, at: own.at[i] })) }) }
    : { shapes: prepare(own.parts.map((r, i) => ({ id: String(i), r }))), sea: own.sea.map(([h, r]) => ({ h, path: prepare([{ id: 'sea', r }])[0].path })) };
  if (own.ready.shapes) own.ready.lines ??= seams(own.ready.shapes, (id) => id);
  const of = {}; all.parts.forEach((p, i) => (of[p.of] ??= []).push(i));
  return { ...all, ...own.ready, of, globe: view === 'globe' };
}

/** The moment that is shown, and how far this place is ahead of UTC then. */
export function moment() {
  let t = Date.now();
  if (picked !== null) { const d = new Date(t); d.setHours(0, picked, 0, 0); t = d.getTime(); }
  return { t, off: -new Date(t).getTimezoneOffset() };
}
const minutesNow = () => { const d = new Date(); return d.getHours() * 60 + d.getMinutes(); };
/** Minutes since midnight UTC of the day; can be used with clock() and sky(). */
const atUtc = (t) => Math.floor((t % 864e5) / 6e4);

/** Hands the colours over to the map. `chosen`: { id, part }, then everything with another time gets dark. */
export function paintZones(map, Z, chosen) {
  const { t } = moment(), base = atUtc(t), pick = chosen && zoneOf(Z, chosen), only = pick ? offset(pick, t) : null, shade = new Map();
  const color = (off, faint) => { const key = off + (faint ? 'f' : ''); if (!shade.has(key)) { const on = only === null || off === only, ground = faint ? SEA : DARK; shade.set(key, sky(base + off, ground, (on ? 1 : 0.26) * (faint ? 0.3 : 1))); } return shade.get(key); };
  map.zones = {
    key: [Math.floor(t / 6e4), only, chosen?.id, chosen?.part].join(), globe: Z.layer, of: Z.of, shapes: Z.shapes, lines: Z.lines,
    land: (id) => (Z.home[id] ? color(offset(Z.home[id], t)) : null),
    part: (i) => color(offset(Z.parts[i].z, t)),
    sea: (h) => color(h * 60, true), bands: Z.sea,
    chosen: chosen && { id: chosen.id, part: chosen.part },
  };
}

export const zoneOf = (Z, { id, part }) => (part != null ? Z.parts[part].z : Z.home[id]) ?? null;

/** Which part of a country with several zones is at a screen position. */
export function partAt(map, Z, id, x, y) {
  const g = map.g, own = Z.of[id];
  if (!own) return null;
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0);
  const paths = Z.globe ? new Map(laidOver(map, Z.layer).map((s) => [+s.id, s.path])) : null, [px, py] = Z.globe ? [x, y] : map.toMap(x, y);
  const hit = own.find((i) => { const path = Z.globe ? paths.get(i) : Z.shapes[i].path; return path && g.isPointInPath(path, px, py, 'evenodd'); });
  g.restore();
  if (hit !== undefined) return hit;
  // on the coast, where the outlines differ a little: the nearest one
  const far = (i) => { const p = spotOf(map, Z, i); if (!p) return 1e9; const [a, b, facing = 1] = map.toScreen(...p); return facing < 0 ? 1e9 : Math.hypot(a - x, b - y); };
  return own.slice().sort((a, b) => far(a) - far(b))[0];
}
/** Where the time of a part is written. */
export const spotOf = (map, Z, i) => (Z.globe ? Z.layer.shapes.find((s) => s.id === String(i))?.at : Z.shapes[i]?.rings.length ? middle(Z.shapes[i]) : null) ?? null;

/** The time in every zone as text for the map: the large ones first, and not the same time again right beside it. */
export function zoneNames(map, Z, chosen) {
  const { t } = moment(), base = atUtc(t), out = [], areas = new Map(), room = map.free().w, least = Math.min(24, room / 38), apart = Math.max(46, Math.min(84, room / 8)); // without names only as many times as leave the colours to be seen
  const put = (id, at, area, zone, sub) => { if (at && area) { const text = clock(base + offset(zone, t)); out.push({ id, at: [at], size: Math.sqrt(area), least: store.zoneNames ? 0 : least, apart: store.zoneNames ? 0 : apart, forms: store.zoneNames && sub ? [{ text, sub }, { text }] : [{ text }] }); } };
  for (const s of map.shapes) areas.set(s.id, (areas.get(s.id) ?? 0) + s.area);
  for (const [id, area] of areas) if (Z.home[id] && !Z.of[id] && !(chosen?.id === id)) put(id, map.anchor(id), area, Z.home[id], tappedName(id));
  for (const id in Z.of) for (const i of Z.of[id]) if (!(chosen?.id === id && chosen.part === i)) put(`${id}~${i}`, spotOf(map, Z, i), Z.globe ? Z.layer.shapes.find((s) => s.id === String(i)).size : Z.shapes[i].area, Z.parts[i].z, null);
  return out.sort((a, b) => b.size - a.size);
}

// ---- the slider and what is said about a place

/** The atolls in the Pacific are hardly to be hit: a tap close to one of them means it, if nothing else lies there. */
export function nearby(map, x, y) {
  let best = null, least = 24;
  for (const n of map.names) { const [a, b, facing = 1] = map.toScreen(...n.at[0]), d = Math.hypot(a - x, b - y); if (facing > 0.1 && d < least) { least = d; best = n.id; } }
  return best;
}

/** The slider with the day as its background: the same colours as on the map. */
export function clockPanel() {
  return `<div class="clock"><div class="now"><b id="when"></b><span class="dim" id="date"></span><button class="round" data-do="day" aria-label="${tr('Let the day pass', 'Den Tag ablaufen lassen')}" title="${tr('Let the day pass', 'Den Tag ablaufen lassen')}" aria-pressed="false"><svg viewBox="0 0 24 24" class="ico" aria-hidden="true"><path d="M8 5.5v13l10.5-6.5z"/></svg></button><button data-do="now" id="tonow">${tr('Now', 'Jetzt')}</button></div>
    <input type="range" id="hour" min="0" max="1435" step="5" style="--day:${day}" aria-label="${tr('Time here', 'Uhrzeit bei dir')}"></div>`;
}
/** Only the texts and the handle, so that the slider can be held. */
export function tellClock() {
  const { t } = moment(), d = new Date(t), at = d.getHours() * 60 + d.getMinutes(), slider = document.getElementById('hour');
  if (!slider) return;
  document.getElementById('when').textContent = clock(at);
  document.getElementById('date').textContent = `${tr('your time', 'bei dir')}, ${d.toLocaleDateString(ui.lang === 'de' ? 'de' : 'en-GB', { weekday: 'short', day: 'numeric', month: 'short' })}`;
  if (+slider.value !== Math.floor(at / 5) * 5) slider.value = at;
  slider.setAttribute('aria-valuetext', clock(at));
  document.getElementById('tonow').disabled = picked === null;
}

export function tellPlace(Z, { id, part }) {
  const zone = zoneOf(Z, { id, part }), title = esc(tappedName(id) ?? '');
  if (!zone) return `<p class="sol">${title}</p><p>${tr('No common time: every station uses the one it is supplied from.', 'Keine gemeinsame Uhrzeit: Jede Station nimmt die Zeit, aus der sie versorgt wird.')}</p>`;
  const { t, off: mine } = moment(), off = offset(zone, t), base = atUtc(t), std = normal(zone, new Date(t).getFullYear()), a = name(ahead(off - mine));
  const date = (o) => Math.floor((t / 6e4 + o) / 1440), later = date(off) - date(mine), dayText = later > 0 ? tr('already tomorrow', 'schon morgen') : later < 0 ? tr('still yesterday', 'noch gestern') : '';
  const year = new Date(t).getFullYear(), changes = offset(zone, Date.UTC(year, 0, 15)) !== offset(zone, Date.UTC(year, 6, 15));
  const n = Z.of[id] && new Set(Z.of[id].map((i) => offset(Z.parts[i].z, t))).size;
  const same = Object.keys(places.countries).filter((c) => c !== id && Z.home[c] && offset(Z.home[c], t) === off).map((c) => name(places.countries[c])).sort((x, y) => x.localeCompare(y, ui.lang));
  return `<div class="there"><i style="background:${sky(base + off)}"></i><b>${clock(base + off)}</b><p class="sol">${title}</p></div>
    <p>${[a[0].toUpperCase() + a.slice(1), dayText].filter(Boolean).join(', ')}. <span class="dim">${utc(off)}${off !== std ? tr(', summer time', ', Sommerzeit') : ''}${changes ? '' : tr(', no summer time', ', keine Sommerzeit')}</span></p>
    ${n > 1 ? `<p>${tr(`At the moment ${n} different times apply in this country.`, `In diesem Land gelten gerade ${n} verschiedene Uhrzeiten.`)}</p>` : ''}
    ${same.length ? `<details><summary>${same.length === 1 ? tr('The same time in 1 other country', 'Genauso spät in 1 weiteren Land') : tr(`The same time in ${same.length} other countries`, `Genauso spät in ${same.length} weiteren Ländern`)}</summary><p class="small">${esc(same.join(', '))}</p></details>` : ''}`;
}

/** The slider was moved, or "Now" was tapped (null). */
export function setMoment(minutes) { picked = minutes; }
export const stopDay = () => { cancelAnimationFrame(playing); playing = 0; document.querySelector('[data-do=day]')?.setAttribute('aria-pressed', 'false'); };
/** Lets a whole day pass in about 20 seconds, or stops it. `show` draws the new moment. */
export function playDay(show) {
  if (playing) return stopDay();
  document.querySelector('[data-do=day]').setAttribute('aria-pressed', 'true');
  let last = performance.now(), at = picked ?? minutesNow();
  const step = (now) => {
    if (!document.getElementById('hour')) { playing = 0; return; }
    at = (at + (Math.min(now - last, 100) / 20000) * 1440) % 1440; last = now;
    const five = Math.floor(at / 5) * 5; if (five !== picked) { picked = five; show(); }
    playing = requestAnimationFrame(step);
  };
  playing = requestAnimationFrame(step);
}
/** Keeps the time right while the page stays open. */
export function keepTime(show) {
  clearInterval(ticking);
  let last = Math.floor(Date.now() / 6e4);
  ticking = setInterval(() => { if (!document.getElementById('hour')) return clearInterval(ticking); const m = Math.floor(Date.now() / 6e4); if (picked === null && m !== last) { last = m; show(); } }, 2000);
}

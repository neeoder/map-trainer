// Times of day: how far a time zone is ahead of UTC at a moment, and the colour that every hour has on the map and on the strip.
const formats = new Map(), known = new Map(), spare = new Map();

/** For browsers that don't know a new zone yet: its normal time in minutes. */
export const learnZones = (list) => { for (const z in list) spare.set(z, list[z]); };

/** Minutes ahead of UTC at a moment, with summer time where it applies. */
export function offset(zone, t) {
  const key = `${zone} ${Math.floor(t / 36e5)}`;
  if (known.has(key)) return known.get(key);
  let off = spare.get(zone) ?? 0;
  try {
    if (!formats.has(zone)) formats.set(zone, new Intl.DateTimeFormat('en-US', { timeZone: zone, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric' }));
    const p = Object.fromEntries(formats.get(zone).formatToParts(t).map((x) => [x.type, +x.value]));
    off = Math.round((Date.UTC(p.year, p.month - 1, p.day, p.hour % 24, p.minute) - Math.floor(t / 6e4) * 6e4) / 6e4);
  } catch { /* then the normal time has to do */ }
  if (known.size > 40000) known.clear();
  known.set(key, off);
  return off;
}
/** Without summer time: what is lower of January and July. */
export function normal(zone, year = new Date().getFullYear()) { return Math.min(offset(zone, Date.UTC(year, 0, 15)), offset(zone, Date.UTC(year, 6, 15))); }
export const here = () => { try { return Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC'; } catch { return 'UTC'; } };

const DAY = 1440, two = (n) => String(n).padStart(2, '0');
const within = (m) => ((Math.round(m) % DAY) + DAY) % DAY;
/** 14:05 */
export const clock = (minutes) => { const m = within(minutes); return `${Math.floor(m / 60)}:${two(m % 60)}`; };
/** "8 hours ahead", "3 hours 30 minutes behind", from the difference in minutes. */
export function ahead(diff) {
  if (!diff) return { en: 'the same time as here', de: 'genauso spät wie hier' };
  const h = Math.floor(Math.abs(diff) / 60), m = Math.abs(diff) % 60, some = (n, one, more) => (n ? `${n} ${n === 1 ? one : more}` : '');
  const all = (...l) => l.filter(Boolean).join(' ');
  return { en: all(some(h, 'hour', 'hours'), some(m, 'minute', 'minutes'), diff > 0 ? 'ahead' : 'behind'), de: all(some(h, 'Stunde', 'Stunden'), some(m, 'Minute', 'Minuten'), diff > 0 ? 'voraus' : 'zurück') };
}
export const utc = (off) => `UTC${off ? `${off < 0 ? '−' : '+'}${Math.floor(Math.abs(off) / 60)}${off % 60 ? `:${two(Math.abs(off) % 60)}` : ''}` : ''}`;

// midnight dark blue, morning rose, noon yellow, evening orange and violet
const SKY = [[0, 41, 51, 118], [4, 62, 66, 142], [6, 184, 100, 142], [8, 234, 152, 120], [10.5, 242, 203, 112], [12.5, 250, 229, 132], [15, 245, 199, 96], [17.5, 235, 141, 80], [19.5, 176, 84, 112], [21.5, 86, 70, 144], [24, 41, 51, 118]];
/** The colour of a time of day, in minutes. `base`, `much`: laid over another colour [r, g, b]. */
export function sky(minutes, base, much = 1) {
  const h = within(minutes) / 60, i = SKY.findIndex((s) => s[0] > h), a = SKY[i - 1], b = SKY[i], t = (h - a[0]) / (b[0] - a[0]);
  return `rgb(${[1, 2, 3].map((n) => { const v = a[n] + (b[n] - a[n]) * t; return Math.round(base ? base[n - 1] + (v - base[n - 1]) * much : v); }).join(' ')})`;
}
/** Whether dark letters can be read better on it. */
export const light = (minutes) => { const h = within(minutes) / 60; return h > 6.8 && h < 18.6; };
/** The whole day as a background. */
export const day = `linear-gradient(90deg, ${Array.from({ length: 25 }, (_, i) => `${sky(i * 60)} ${((i / 24) * 100).toFixed(1)}%`).join(', ')})`;

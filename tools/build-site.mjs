// Icons, licence notes and the offline list. Run it last, after every change in docs/:
//   node build-site.mjs
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { geoOrthographic, geoPath } from 'd3-geo';

const DOCS = fileURLToPath(new URL('../docs/', import.meta.url));
const at = (p) => new URL(p, import.meta.url);

// ---- icon: the globe, drawn from the real map data

function globe() {
  const size = 512, projection = geoOrthographic().rotate([-16, -22]).translate([256, 256]).scale(172).clipAngle(90).precision(2);
  const rings = [];
  let ring = null;
  const sink = { moveTo: (x, y) => rings.push((ring = [[x, y]])), lineTo: (x, y) => ring.push([x, y]), closePath() {}, arc() {} };
  const draw = geoPath(projection, sink);
  for (const f of JSON.parse(fs.readFileSync(at('sources/ne_10m_admin_0_countries_deu/ne_10m_admin_0_countries_deu.geojson'))).features) draw(f);
  const area = (r) => Math.abs(r.reduce((a, p, i) => { const q = r[(i + 1) % r.length]; return a + p[0] * q[1] - q[0] * p[1]; }, 0) / 2);
  const land = rings.map((r) => r.filter((p, i, l) => { if (!i) { l.last = p; return true; } if (Math.hypot(p[0] - l.last[0], p[1] - l.last[1]) < 2.2) return false; l.last = p; return true; })).filter((r) => r.length > 3 && area(r) > 26);
  const d = land.map((r) => 'M' + r.map((p) => `${p[0].toFixed(0)} ${p[1].toFixed(0)}`).join('L') + 'Z').join('');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><rect width="512" height="512" rx="112" fill="#171a21"/><circle cx="256" cy="256" r="172" fill="#b8a8ff"/><path d="${d}" fill="#2d2456" stroke="#2d2456" stroke-width="2"/></svg>`;
  const png = (n) => {
    const S = 3, k = size / (n * S), W = n * S, cover = new Uint8Array(W * W);
    for (const r of land) for (let y = 0; y < W; y++) { // one country after the other, so that neighbours don't cancel out
      const py = (y + 0.5) * k, xs = [];
      for (let i = 0, j = r.length - 1; i < r.length; j = i++) if (r[i][1] > py !== r[j][1] > py) xs.push(((r[j][0] - r[i][0]) * (py - r[i][1])) / (r[j][1] - r[i][1]) + r[i][0]);
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) cover.fill(1, y * W + Math.max(0, Math.round((xs[i] - 1) / k)), y * W + Math.min(W, Math.round((xs[i + 1] + 1) / k)));
    }
    const raw = Buffer.alloc(n * (n * 3 + 1));
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      const c = [0, 0, 0];
      for (let a = 0; a < S; a++) for (let b = 0; b < S; b++) {
        const X = x * S + b, Y = y * S + a, inside = Math.hypot((X + 0.5) * k - 256, (Y + 0.5) * k - 256) < 172;
        const q = !inside ? [23, 26, 33] : cover[Y * W + X] ? [45, 36, 86] : [184, 168, 255];
        for (let i = 0; i < 3; i++) c[i] += q[i];
      }
      for (let i = 0; i < 3; i++) raw[y * (n * 3 + 1) + 1 + x * 3 + i] = Math.round(c[i] / (S * S));
    }
    const chunk = (type, data) => { const b = Buffer.concat([Buffer.from(type), data]), l = Buffer.alloc(4), c = Buffer.alloc(4); l.writeUInt32BE(data.length); c.writeUInt32BE(zlib.crc32(b)); return Buffer.concat([l, b, c]); };
    const head = Buffer.alloc(13); head.writeUInt32BE(n, 0); head.writeUInt32BE(n, 4); head.set([8, 2, 0, 0, 0], 8);
    return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', head), chunk('IDAT', zlib.deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0))]);
  };
  fs.writeFileSync(DOCS + 'icons/icon.svg', svg);
  for (const n of [192, 512]) fs.writeFileSync(`${DOCS}icons/icon-${n}.png`, png(n));
}
if (!fs.existsSync(DOCS + 'icons/icon-512.png') || process.argv.includes('icons')) globe();

fs.writeFileSync(DOCS + 'manifest.webmanifest', JSON.stringify({
  name: 'Map Trainer', short_name: 'Map Trainer', description: 'Learn countries, capitals, flags and states on the map.', start_url: './', scope: './', display: 'standalone',
  background_color: '#0d0f13', theme_color: '#0d0f13', icons: [{ src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any maskable' }, { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any maskable' }],
}, null, 2) + '\n');

// ---- licence notes of what the site contains

const stateFlags = JSON.parse(fs.readFileSync(at('sources/state-flags/list.json'), 'utf8')).sort((a, b) => (a.id < b.id ? -1 : 1));
const license = (p) => fs.readFileSync(at(`node_modules/${p}`), 'utf8').trim();
fs.writeFileSync(DOCS + 'licenses.txt', `Map Trainer uses the work of others:

Borders, places, seas, rivers and mountains: Natural Earth (naturalearthdata.com), public domain.
Time zones: IANA Time Zone Database (iana.org/time-zones), public domain.
Flags of the countries: flag-icons, github.com/lipis/flag-icons
Flags of the German and US states: Wikimedia Commons, listed at the end
Font: Geist, github.com/vercel/geist-font


======== flag-icons ========

${license('flag-icons/LICENSE')}


======== Geist ========

${license('@fontsource-variable/geist/LICENSE')}


======== Flags of the German and US states ========

From Wikimedia Commons. The detailed ones were turned into smaller pictures.

${stateFlags.map((x) => `${x.id}  ${x.licence}  ${x.page}`).join('\n')}
`);

// ---- offline list: a new version number whenever any file has changed

const files = [];
const walk = (dir) => { for (const e of fs.readdirSync(dir, { withFileTypes: true })) { const p = path.join(dir, e.name); if (e.isDirectory()) walk(p); else files.push(path.relative(DOCS, p).replaceAll('\\', '/')); } };
walk(DOCS);
const list = files.filter((f) => !['sw.js', 'js/package.json', '.nojekyll', 'licenses.txt'].includes(f)).sort();
const version = crypto.createHash('sha256').update(list.map((f) => f + crypto.createHash('sha256').update(fs.readFileSync(DOCS + f)).digest('hex')).join()).digest('hex').slice(0, 10);
fs.writeFileSync(DOCS + 'sw.js', `// Written by tools/build-site.mjs. Keeps the whole site on the device, so that it works offline.
const CACHE = 'map-trainer-${version}';
const FILES = ${JSON.stringify(['./', ...list.filter((f) => f !== 'index.html')])};
self.addEventListener('install', (e) => e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((all) => Promise.all(all.filter((k) => k.startsWith('map-trainer-') && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.open(CACHE).then((c) => c.match(e.request, { ignoreSearch: true })).then((hit) => hit ?? fetch(e.request)));
});
`);
fs.writeFileSync(DOCS + '.nojekyll', '');
console.log(`version ${version}, ${list.length} files, ${(list.reduce((a, f) => a + fs.statSync(DOCS + f).size, 0) / 1048576).toFixed(1)} MB`);

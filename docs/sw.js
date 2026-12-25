// Written by tools/build-site.mjs. Keeps the whole site on the device, so that it works offline.
const CACHE = 'map-trainer-95a1890372';
const FILES = ["./","css/app.css","data/about.json","data/extras.json","data/flags.json","data/hooks.json","data/layer-city.json","data/layer-isl.json","data/layer-lake.json","data/layer-ocean.json","data/layer-range.json","data/layer-river.json","data/layer-sea.json","data/map-AT.json","data/map-AU.json","data/map-BR.json","data/map-CA.json","data/map-CH.json","data/map-DE.json","data/map-IN.json","data/map-MX.json","data/map-US.json","data/map-africa.json","data/map-asia.json","data/map-europe.json","data/map-namerica.json","data/map-oceania.json","data/map-samerica.json","data/map-world.json","data/places.json","fonts/geist-ext.woff2","fonts/geist.woff2","icons/icon-192.png","icons/icon-512.png","icons/icon.svg","js/app.js","js/calendar.js","js/count.js","js/data.js","js/facts.js","js/fill.js","js/hints.js","js/learn.js","js/map.js","js/move.js","js/qr.js","js/quiz.js","js/stats.js","js/store.js","js/typed.js","js/voice.js","manifest.webmanifest"];
self.addEventListener('install', (e) => e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((all) => Promise.all(all.filter((k) => k.startsWith('map-trainer-') && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.open(CACHE).then((c) => c.match(e.request, { ignoreSearch: true })).then((hit) => hit ?? fetch(e.request)));
});

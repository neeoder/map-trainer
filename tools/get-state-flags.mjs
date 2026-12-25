// Downloads the flags of the German and US states from Wikimedia Commons into tools/sources/state-flags (about 8 MB, needed once).
// Which file belongs to which state comes from Wikidata (P41), the licences are noted in list.json.
// Usage: node tools/get-state-flags.mjs
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..'), to = path.join(root, 'tools/sources/state-flags');
const agent = { 'User-Agent': 'generic-build-script/1.0' };
const SKIP = ['Flag of Bavaria (striped).svg']; // both flags of Bavaria are official; the one with the lozenges is the one people know
const json = async (url) => { const r = await fetch(url, { headers: { ...agent, Accept: 'application/json' } }); if (!r.ok) throw new Error(`${r.status} ${url.slice(0, 80)}`); return r.json(); };

const states = JSON.parse(fs.readFileSync(path.join(root, 'docs/data/places.json'), 'utf8')).states;
const wanted = [...states.DE.items, ...states.US.items].filter((s) => !s.skip).map((s) => s.id);
const query = 'SELECT ?code ?flag WHERE { ?item wdt:P300 ?code; wdt:P41 ?flag. FILTER(STRSTARTS(?code,"US-") || STRSTARTS(?code,"DE-")) }';
const list = (await json(`https://query.wikidata.org/sparql?format=json&query=${encodeURIComponent(query)}`)).results.bindings
  .map((b) => ({ id: b.code.value, file: decodeURIComponent(b.flag.value.split('/').pop()).replace(/_/g, ' ') })).filter((x) => wanted.includes(x.id) && !SKIP.includes(x.file));
for (const id of wanted) if (list.filter((x) => x.id === id).length !== 1) throw new Error(`${id}: ${list.filter((x) => x.id === id).length} flags`);
for (let i = 0; i < list.length; i += 40) {
  const part = list.slice(i, i + 40), titles = part.map((x) => `File:${x.file}`).join('|');
  const { query: q } = await json(`https://commons.wikimedia.org/w/api.php?action=query&format=json&prop=imageinfo&iiprop=url|size|sha1|extmetadata&iiextmetadatafilter=LicenseShortName&titles=${encodeURIComponent(titles)}`);
  for (const p of Object.values(q.pages)) { const x = part.find((y) => `File:${y.file}` === p.title), n = p.imageinfo[0]; Object.assign(x, { url: n.url, page: n.descriptionurl, size: n.size, sha1: n.sha1, licence: n.extmetadata.LicenseShortName.value }); }
}
fs.mkdirSync(to, { recursive: true });
let bytes = 0;
for (const x of list) {
  const file = path.join(to, `${x.id}.svg`), right = (b) => createHash('sha1').update(b).digest('hex') === x.sha1;
  if (!fs.existsSync(file) || !right(fs.readFileSync(file))) {
    let r; for (let n = 0; n < 5; n++) { r = await fetch(x.url, { headers: agent }); if (r.status !== 429) break; await new Promise((ok) => setTimeout(ok, 5000 * (n + 1))); }
    if (!r.ok) throw new Error(`${x.id}: ${r.status}`);
    const b = Buffer.from(await r.arrayBuffer());
    if (!right(b)) throw new Error(`${x.id}: the file is not the one that was announced`);
    fs.writeFileSync(file, b); await new Promise((ok) => setTimeout(ok, 250));
  }
  bytes += x.size;
}
fs.writeFileSync(path.join(to, 'list.json'), JSON.stringify(list, null, 1));
console.log(`${list.length} flags, ${(bytes / 1048576).toFixed(2)} MB, licences: ${JSON.stringify(list.reduce((m, x) => ({ ...m, [x.licence]: (m[x.licence] ?? 0) + 1 }), {}))}`);

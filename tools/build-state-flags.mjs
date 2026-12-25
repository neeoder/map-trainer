// Flags of the German and US states: docs/data/flags-DE.json and flags-US.json, as { "DE-BY": [width / height, picture] }.
// Simple flags stay SVG. Detailed seals would be up to 600 KB each, so they become WebP pictures, drawn by a browser.
// Usage, after get-state-flags.mjs: node tools/build-state-flags.mjs <path to a browser with a Firefox engine>
import fs from 'node:fs';
import path from 'node:path';
import { browser } from './firefox.mjs';

const root = path.resolve(import.meta.dirname, '..'), from = path.join(root, 'tools/sources/state-flags');
const WIDTH = 480, KEEP = 7000; // bytes: SVG files up to this size are kept
const exe = process.argv[2];
if (!exe) { console.log('Usage: node tools/build-state-flags.mjs <path to the browser>'); process.exit(1); }

const list = JSON.parse(fs.readFileSync(path.join(from, 'list.json'), 'utf8'));
/** Without everything that is only there for the drawing program, and always with a viewBox. */
function tidy(svg) {
  let s = svg.replace(/^\uFEFF/, '').replace(/<\?xml[^>]*\?>|<!DOCTYPE[^>]*>|<!--[^]*?-->/g, '').replace(/<metadata[^]*?<\/metadata>|<sodipodi:namedview[^]*?(?:\/>|<\/sodipodi:namedview>)|<title>[^]*?<\/title>/g, '').replace(/\s+/g, ' ').replace(/> </g, '><').trim();
  const head = /^<svg[^>]*>/.exec(s)[0], size = (n) => parseFloat(new RegExp(` ${n}="([\\d.]+)`).exec(head)?.[1]);
  const box = / viewBox="([^"]+)"/.exec(head)?.[1].trim().split(/[ ,]+/).map(Number), sized = / width="[\d.]+(px)?"/.test(head) && / height="[\d.]+(px)?"/.test(head);
  if (box && !sized) s = s.replace(head, head.replace(/ (width|height)="[^"]*"/g, '').replace('<svg', `<svg width="${box[2]}" height="${box[3]}"`)); // otherwise the browser draws it into a box of its own
  if (!box) s = s.replace('<svg', `<svg viewBox="0 0 ${size('width')} ${size('height')}"`);
  return s;
}
const uri = (s) => `data:image/svg+xml;base64,${Buffer.from(s).toString('base64')}`;

await browser(exe, async (p) => {
  const out = { DE: {}, US: {} }, report = [];
  for (const x of list) {
    const svg = tidy(fs.readFileSync(path.join(from, `${x.id}.svg`), 'utf8')), keep = Buffer.byteLength(svg) <= KEEP;
    const r = JSON.parse(await p.run(`
      const i = new Image(); i.src = ${JSON.stringify(uri(svg))}; await i.decode();
      const w = i.naturalWidth, h = i.naturalHeight, c = document.createElement('canvas'); c.width = ${WIDTH}; c.height = Math.round(${WIDTH} * h / w);
      const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(i, 0, 0, c.width, c.height);
      return JSON.stringify([w / h, c.toDataURL('image/webp', 0.84)]);`));
    if (!r[1].startsWith('data:image/webp')) throw new Error(`${x.id}: this browser cannot write WebP`);
    out[x.id.slice(0, 2)][x.id] = [+r[0].toFixed(3), keep ? svg : r[1]];
    report.push(`${x.id} ${r[0].toFixed(2)} ${keep ? 'svg' : 'webp'} ${((keep ? svg : r[1]).length / 1024).toFixed(1)}`);
  }
  console.log(report.join(', '));
  for (const c of ['DE', 'US']) { const f = path.join(root, `docs/data/flags-${c}.json`); fs.writeFileSync(f, JSON.stringify(out[c])); console.log(`flags-${c}.json: ${Object.keys(out[c]).length} flags, ${(fs.statSync(f).size / 1024).toFixed(0)} KB`); }
});

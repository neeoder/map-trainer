// Flags come from flag-icons (MIT). There every flag is redrawn to 4:3. That hides the one real difference
// between Monaco and Indonesia, so flags whose shape matters are shown in their official proportions.
import fs from 'node:fs';
const DIR = new URL('../node_modules/flag-icons/flags/', import.meta.url);

// height : width
const PROPORTIONS = { MC: [4, 5], ID: [2, 3], TD: [2, 3], RO: [2, 3], NL: [2, 3], LU: [3, 5], PL: [5, 8], AT: [2, 3], LV: [1, 2], BE: [13, 15], IT: [2, 3], IE: [1, 2], CI: [2, 3], FR: [2, 3], HU: [1, 2], BG: [3, 5], DE: [3, 5], EE: [7, 11], LT: [3, 5], RU: [2, 3], UA: [2, 3], ML: [2, 3], GN: [2, 3], NG: [1, 2], CO: [2, 3], PE: [2, 3], AM: [1, 2], GA: [3, 4], QA: [11, 28], BH: [3, 5], KW: [1, 2], SL: [2, 3], MU: [2, 3], YE: [2, 3], TH: [2, 3], MG: [2, 3] };
const SQUARE = new Set(['CH', 'VA']);

export function flagSvg(id) {
  const svg = fs.readFileSync(new URL(`${SQUARE.has(id) ? '1x1' : '4x3'}/${id.toLowerCase()}.svg`, DIR), 'utf8').replace(/\s*\n\s*/g, ' ').replace(/ id="flag-icons-[^"]*"/, '').trim();
  const q = PROPORTIONS[id];
  if (!q) return svg;
  // only plain stripes are listed above, so stretching them changes nothing but the shape
  const w = Math.round((480 * q[1]) / q[0]);
  return svg.replace('<svg ', `<svg width="${w}" height="480" preserveAspectRatio="none" `);
}

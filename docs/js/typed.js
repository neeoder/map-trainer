// Comparison of typed answers: capitals, accents, umlauts and small words don't matter, small typos are fine.
// A name is { en, de, alt }: any of them counts.

const DROP = new Set(['the', 'of', 'and', 'der', 'die', 'das', 'und', 'canton', 'kanton', 'state', 'bundesstaat', 'sea', 'ocean', 'lake', 'river', 'island', 'islands', 'inseln', 'peninsula', 'halbinsel', 'mountains', 'desert']);
const SAME = { st: 'saint', sankt: 'saint' };
/** The words of a name without capitals, accents and punctuation. `same`: "St." and "Sankt" become "saint". */
export const words = (s, same) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ß/g, 'ss').replace(/[øœ]/g, 'o').replace(/æ/g, 'ae').replace(/ł/g, 'l').replace(/đ/g, 'd').replace(/ı/g, 'i')
  .replace(/&/g, ' and ').replace(/[^\p{L}\p{N}]+/gu, ' ').trim().split(' ').map((w) => (same && SAME[w]) || w);
const fold = (s, keepAll) => words(s, true).filter((w) => keepAll || !DROP.has(w)).join('');

/** The text without everything that doesn't matter; two versions if it has umlauts (ä = a or ae). */
export const forms = (s) => { const u = s.replace(/ä/gi, 'ae').replace(/ö/gi, 'oe').replace(/ü/gi, 'ue'); return [...new Set([fold(s) || fold(s, true), fold(u) || fold(u, true)])].filter(Boolean); };

const cache = new Map();
export const allForms = (o) => { if (!cache.has(o)) cache.set(o, [...new Set([o.en, o.de, ...(o.alt ?? [])].flatMap(forms))]); return cache.get(o); };

export function distance(a, b) { // letters to change, add, drop or swap
  if (Math.abs(a.length - b.length) > 2) return 9;
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) {
    d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
  }
  return d[a.length][b.length];
}

/** Wrong letters between the typed forms and the closest version of a name. */
export const far = (mine, o) => Math.min(...allForms(o).flatMap((f) => mine.map((m) => distance(m, f))));
/** How many wrong letters are still a typo. */
export const allowed = (mine) => { const n = mine[0].length; return n <= 4 ? 0 : n <= 6 ? 1 : 2; };

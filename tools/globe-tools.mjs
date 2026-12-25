// What the tools for the globe have in common.
export const EARTH = 6371 ** 2; // square kilometres per steradian
export const RAD = Math.PI / 180;

export const polygons = (g) => (g.type === 'Polygon' ? [g.coordinates] : g.coordinates);
/** Area of a ring in degrees, positive if it runs counterclockwise. */
export const signed = (r) => { let a = 0; for (let i = 1; i < r.length; i++) a += r[i - 1][0] * r[i][1] - r[i][0] * r[i - 1][1]; return a / 2; };

const letters = (n) => { let v = n < 0 ? ~(n << 1) : n << 1, s = ''; while (v >= 32) { s += String.fromCharCode((32 | (v & 31)) + 63); v >>= 5; } return s + String.fromCharCode(v + 63); };
/** Points in hundredths of a degree as a string of differences (Google's polyline encoding). */
export const encodeArc = (l) => { let px = 0, py = 0, s = ''; for (const [x, y] of l) { s += letters(x - px) + letters(y - py); px = x; py = y; } return s; };

// Run in the browser console of the local site, at phone size: does every tap mean the right place?
//   const T = await import('/tools/tap-test.js'); await T.run()      (serve.mjs also serves tools/ for this)
// With { globe: true } the same on the globe, for the topics that can be asked there.
// For every group of every topic, with the map section that Learn uses for new places (or with { phase: 'recheck' } or { phase: 'test' }):
//   1. a tap on the middle of the wanted place must count as right
//   2. a tap on the middle of any other place must not
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

export async function run({ only = null, phase = 'new', globe = false, inset = { top: 157, bottom: 70, left: 0, right: 0 } } = {}) {
  const { Quiz, showMap, partsOf, anchorOf, globeKey } = await import('/js/quiz.js');
  const { map, topics } = window.trainer; map.resize();
  const out = { size: `${map.w} x ${map.h}`, taps: 0, notHit: [], wrongAsRight: [], tooClose: [] };
  for (const t of topics) {
    if (t.capital || t.flag || t.only || (only && !only.includes(t.id)) || (globe && !globeKey(t))) continue;
    for (const g of t.groups) {
      const v = await showMap(map, t, globe ? { view: 'globe' } : g);
      map.setInset(inset);
      const seen = (p) => (p[2] ?? 1) > 0.15 && p[0] > 4 && p[0] < map.w - 4 && p[1] > inset.top && p[1] < map.h - inset.bottom;
      const same = (a, b) => { const x = new Set(partsOf(map, t, a)); return partsOf(map, t, b).some((i) => x.has(i)); };
      const hit = (p, w) => {
        const id = map.hit(p[0], p[1], t.kind === 'set' || t.kind === 'cont' ? undefined : w);
        if (t.kind === 'cont') return (id === 'RU~AS' ? 'AS' : id === 'RU~EU' ? 'EU' : map.view.continents[id]) === w ? w : id;
        if (t.kind === 'set') return t.things[w].set.includes(id) || t.things[w].also?.includes(id) ? w : id;
        return id;
      };
      for (const w of g.items) {
        const q = { topic: t, phase, item: w, form: 'tap' }, f = Object.assign(Object.create(Quiz.prototype), { map, q }).frame(v, g, q);
        map.fit(f[0] === null ? [...anchorOf(map, t, w), 1, 1] : f, 0); // a continent has to be turned into sight first
        const at = new Map(t.items.map((i) => [i, anchorOf(map, t, i)]).filter((x) => x[1]).map(([i, a]) => [i, map.toScreen(...a)]));
        const p = at.get(w);
        if (!p || !seen(p)) { out.notHit.push(`${t.id}/${g.id}: ${w} is not in sight`); continue; }
        out.taps++;
        if (t.kind !== 'set' && t.kind !== 'cont' && hit(p, w) !== w) out.notHit.push(`${t.id}/${g.id}: ${w} gives ${hit(p, w)}`);
        for (const [o, q] of at) {
          if (o === w || !seen(q) || same(o, w)) continue;
          out.taps++;
          if (hit(q, w) !== w) continue;
          const d = Math.round(Math.hypot(p[0] - q[0], p[1] - q[1]));
          (d < 12 ? out.tooClose : out.wrongAsRight).push(`${t.id}/${g.id}: ${w} asked, middle of ${o} tapped (${d} px apart)`);
        }
      }
    }
    await wait(0);
  }
  return out;
}

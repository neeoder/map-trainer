// What stands on the map while everything is highlighted: the name of every place, or what there is to know about it.
import { name, answerOf, flagFile } from './data.js';
import { along } from './map.js';
import { anchorOf, partsOf } from './quiz.js';

/** For `names` in map.js: first the places of the section on the screen, the largest ones first. `without`: the tapped place, which has a label of its own. */
export function namesOf(map, t, section, without) {
  const L = map.layer, shapes = L?.shapes ?? map.shapes, dots = t.capital && map.view.dots, out = [];
  for (const item of t.items) {
    if (item === without) continue;
    const own = name(t.things[item]), said = t.fact && t.id !== 'nb' ? name(t.short?.(item) ?? answerOf(t, item)) : null, pic = t.flag && flagFile(item), flag = pic && { ...pic, id: item };
    const line = L?.type === 'line' && L.shapes.find((s) => s.id === item), dot = dots?.[item], at = line ? along(map, line) : [dot ?? anchorOf(map, t, item)].filter(Boolean);
    if (!at.length) continue;
    const parts = partsOf(map, t, item), size = line ? line.long : L?.type === 'dots' ? 0 : Math.sqrt(shapes.reduce((a, s) => (parts.includes(s.id) || parts.includes(s.part) ? a + s.area : a), 0));
    out.push({ id: item, at, size, first: t.group.get(item).view === section, ...((line || dot || L?.type === 'dots') && { gap: 8 }), forms: flag ? [{ flag, sub: own }, { flag }] : said && said !== own ? [{ text: said, sub: own }, { text: said }] : [{ text: own }] });
  }
  return out.sort((a, b) => b.first - a.first || b.size - a.size);
}

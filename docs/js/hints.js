// How to tell places apart that are easily confused. Pairs without an entry get a computed line
// ("X lies south of Y"). A pair listed here is trained after a single confusion.
import { ui, name } from './data.js';

const FLAGS = {
  'RO TD': ["Chad's blue is dark navy, Romania's blue is brighter.", 'Das Blau des Tschad ist dunkel, das von Rumänien heller.'],
  'ID MC': ["Monaco's flag is almost square, Indonesia's is clearly wider.", 'Die Flagge von Monaco ist fast quadratisch, die von Indonesien deutlich breiter.'],
  'ID PL': ['Indonesia has red on top, Poland white.', 'Indonesien hat oben Rot, Polen oben Weiß.'],
  'MC PL': ['Monaco has red on top, Poland white.', 'Monaco hat oben Rot, Polen oben Weiß.'],
  'LU NL': ["Luxembourg's blue is light, the Dutch blue is dark.", 'Das Blau von Luxemburg ist hell, das der Niederlande dunkel.'],
  'CI IE': ['Ireland starts with green at the pole, Ivory Coast with orange.', 'Irland beginnt am Mast mit Grün, die Elfenbeinküste mit Orange.'],
  'IE IT': ['Ireland ends in orange, Italy in red.', 'Irland endet mit Orange, Italien mit Rot.'],
  'IT MX': ['Mexico has an eagle in the middle, Italy has nothing.', 'Mexiko hat einen Adler in der Mitte, Italien nichts.'],
  'AU NZ': ['New Zealand has four red stars. Australia has white ones and a big star below the Union Jack.', 'Neuseeland hat vier rote Sterne. Australien hat weiße und einen großen Stern unter dem Union Jack.'],
  'SI SK': ['Slovakia: a big shield with a double cross. Slovenia: a small shield with a mountain, high up.', 'Slowakei: großes Wappen mit Doppelkreuz. Slowenien: kleines Wappen mit Berg, weit oben.'],
  'RU SK': ['Slovakia has a shield with a double cross, Russia is plain.', 'Die Slowakei hat ein Wappen mit Doppelkreuz, Russland keins.'],
  'RU SI': ['Slovenia has a small shield with a mountain, Russia is plain.', 'Slowenien hat ein kleines Wappen mit Berg, Russland keins.'],
  'IS NO': ['Norway is red with a blue cross, Iceland blue with a red cross.', 'Norwegen ist rot mit blauem Kreuz, Island blau mit rotem Kreuz.'],
  'GN ML': ['Mali starts with green at the pole, Guinea with red.', 'Mali beginnt am Mast mit Grün, Guinea mit Rot.'],
  'ML SN': ['Senegal has a green star in the middle, Mali has none.', 'Senegal hat einen grünen Stern in der Mitte, Mali keinen.'],
  'CO EC': ['Ecuador has a coat of arms, Colombia is plain.', 'Ecuador hat ein Wappen, Kolumbien keins.'],
  'CO VE': ['Venezuela has an arc of stars and equal stripes. Colombia is plain, half of it yellow.', 'Venezuela hat einen Bogen aus Sternen und gleich breite Streifen. Kolumbien ist schlicht, zur Hälfte gelb.'],
  'EC VE': ['Venezuela has an arc of stars, Ecuador a coat of arms.', 'Venezuela hat einen Bogen aus Sternen, Ecuador ein Wappen.'],
  'NI SV': ['Nicaragua: a triangle inside a circle. El Salvador: a triangle inside a green wreath.', 'Nicaragua: Dreieck in einem Kreis. El Salvador: Dreieck in einem grünen Kranz.'],
  'HN NI': ['Honduras has five stars, Nicaragua a round emblem.', 'Honduras hat fünf Sterne, Nicaragua ein rundes Emblem.'],
  'HN SV': ['Honduras has five stars, El Salvador a round emblem.', 'Honduras hat fünf Sterne, El Salvador ein rundes Emblem.'],
  'BH QA': ['Qatar is maroon with nine points, Bahrain red with five.', 'Katar ist weinrot mit neun Zacken, Bahrain rot mit fünf.'],
  'EG IQ': ['Egypt has a golden eagle, Iraq green writing.', 'Ägypten hat einen goldenen Adler, der Irak grüne Schrift.'],
  'EG YE': ['Egypt has a golden eagle, Yemen is plain.', 'Ägypten hat einen goldenen Adler, der Jemen nichts.'],
  'IQ YE': ['Iraq has green writing, Yemen is plain.', 'Der Irak hat grüne Schrift, der Jemen nichts.'],
  'IQ SY': ['Syria has green on top and three red stars. Iraq has red on top and green writing.', 'Syrien hat oben Grün und drei rote Sterne. Der Irak hat oben Rot und grüne Schrift.'],
  'JO PS': ['Jordan has a white star in the red triangle, Palestine has none.', 'Jordanien hat einen weißen Stern im roten Dreieck, Palästina keinen.'],
  'AE KW': ['Kuwait: a black trapezoid at the pole. Emirates: a red bar at the pole.', 'Kuwait: schwarzes Trapez am Mast. Emirate: roter Balken am Mast.'],
  'PS SD': ["Sudan's triangle is green, Palestine's is red.", 'Das Dreieck des Sudan ist grün, das von Palästina rot.'],
  'AT LV': ["Latvia is dark red with a thin white stripe. Austria's stripes are equal.", 'Lettland ist dunkelrot mit schmalem weißem Streifen. Bei Österreich sind alle Streifen gleich.'],
  'IN NE': ['India has a blue wheel, Niger an orange disc.', 'Indien hat ein blaues Rad, Niger eine orange Scheibe.'],
  'TN TR': ['Tunisia has a white disc in the middle, Turkey a white crescent on plain red.', 'Tunesien hat eine weiße Scheibe in der Mitte, die Türkei einen weißen Halbmond auf Rot.'],
  'LR US': ['Liberia has one big star, the USA fifty.', 'Liberia hat einen großen Stern, die USA fünfzig.'],
  'LR MY': ['Liberia has one star, Malaysia a yellow crescent and star.', 'Liberia hat einen Stern, Malaysia einen gelben Halbmond mit Stern.'],
  'CR TH': ['Costa Rica has red in the middle, Thailand blue.', 'Costa Rica hat in der Mitte Rot, Thailand Blau.'],
  'AD MD': ["Moldova's emblem is an eagle, Andorra's a shield with four fields.", 'Das Wappen von Moldau ist ein Adler, das von Andorra ein Schild mit vier Feldern.'],
  'AD RO': ['Andorra has a coat of arms, Romania is plain.', 'Andorra hat ein Wappen, Rumänien keins.'],
  'MD RO': ['Moldova has an eagle in the middle, Romania is plain.', 'Moldau hat einen Adler in der Mitte, Rumänien nichts.'],
  'MD TD': ['Moldova has an eagle in the middle, Chad is plain.', 'Moldau hat einen Adler in der Mitte, der Tschad nichts.'],
  'FJ TV': ['Tuvalu has yellow stars, Fiji a shield.', 'Tuvalu hat gelbe Sterne, Fidschi ein Wappen.'],
  'FM SO': ['Micronesia has four stars, Somalia one.', 'Mikronesien hat vier Sterne, Somalia einen.'],
  'BD JP': ['Bangladesh is green, Japan white.', 'Bangladesch ist grün, Japan weiß.'],
  'HT LI': ['Liechtenstein has a golden crown at the pole, Haiti a white box in the middle.', 'Liechtenstein hat eine goldene Krone am Mast, Haiti ein weißes Feld in der Mitte.'],
  'GA SL': ['Gabon has yellow in the middle, Sierra Leone white.', 'Gabun hat in der Mitte Gelb, Sierra Leone Weiß.'],
  'BJ GW': ['Guinea-Bissau has a black star, Benin none.', 'Guinea-Bissau hat einen schwarzen Stern, Benin keinen.'],
  'BO GH': ['Ghana has a black star in the middle.', 'Ghana hat einen schwarzen Stern in der Mitte.'],
  'BO ET': ['Ethiopia has green on top and a blue disc, Bolivia red on top.', 'Äthiopien hat oben Grün und eine blaue Scheibe, Bolivien oben Rot.'],
  'CZ PH': ["The Philippines have a white triangle with a sun, Czechia's triangle is blue.", 'Die Philippinen haben ein weißes Dreieck mit Sonne, das Dreieck von Tschechien ist blau.'],
  'BE DE': ["Belgium's stripes stand, Germany's lie.", 'Die Streifen von Belgien stehen, die von Deutschland liegen.'],
  'BG HU': ['Hungary is red, white, green. Bulgaria is white, green, red.', 'Ungarn ist rot, weiß, grün. Bulgarien ist weiß, grün, rot.'],
  'KE SS': ['South Sudan has a blue triangle with a star, Kenya a shield with spears.', 'Der Südsudan hat ein blaues Dreieck mit Stern, Kenia ein Schild mit Speeren.'],
};

const PLACES = {
  'NE NG': ['Niger is the dry one in the north, Nigeria lies on the coast.', 'Niger ist das trockene Land im Norden, Nigeria liegt an der Küste.'],
  'CD CG': ['DR Congo is the huge one. The Republic of the Congo is the smaller one to the west.', 'Die DR Kongo ist das riesige Land, die Republik Kongo das kleinere westlich davon.'],
  'GN GW': ['Guinea-Bissau is the tiny one next to Senegal, Guinea curves around it.', 'Guinea-Bissau ist das kleine neben dem Senegal, Guinea liegt im Bogen darum.'],
  'GN GQ': ['Equatorial Guinea lies near the equator below Cameroon, Guinea far to the west.', 'Äquatorialguinea liegt am Äquator unter Kamerun, Guinea weit im Westen.'],
  'SI SK': ['Slovenia touches the Adriatic, Slovakia lies between Poland and Hungary.', 'Slowenien liegt an der Adria, die Slowakei zwischen Polen und Ungarn.'],
  'LT LV': ['From north to south in alphabetical order: Estonia, Latvia, Lithuania.', 'Von Nord nach Süd alphabetisch: Estland, Lettland, Litauen.'],
  'EE LV': ['From north to south in alphabetical order: Estonia, Latvia, Lithuania.', 'Von Nord nach Süd alphabetisch: Estland, Lettland, Litauen.'],
  'IQ IR': ['Iran is the big one in the east, Iraq lies between Iran and Syria.', 'Der Iran ist das große Land im Osten, der Irak liegt zwischen Iran und Syrien.'],
  'PY UY': ['Uruguay lies on the coast, Paraguay has no sea.', 'Uruguay liegt an der Küste, Paraguay hat kein Meer.'],
  'DM DO': ['The Dominican Republic is the eastern part of the big island, Dominica a tiny island of its own.', 'Die Dominikanische Republik ist der Osten der großen Insel, Dominica eine eigene kleine Insel.'],
  'KH LA': ['Laos has no sea, Cambodia lies on the gulf in the south.', 'Laos hat kein Meer, Kambodscha liegt am Golf im Süden.'],
  'KG TJ': ['From north to south in alphabetical order: Kazakhstan, Kyrgyzstan, Tajikistan.', 'Von Nord nach Süd alphabetisch: Kasachstan, Kirgisistan, Tadschikistan.'],
  'TM UZ': ['Turkmenistan lies on the Caspian Sea, Uzbekistan behind it.', 'Turkmenistan liegt am Kaspischen Meer, Usbekistan dahinter.'],
  'AM AZ': ['Azerbaijan lies on the Caspian Sea, Armenia has no sea.', 'Aserbaidschan liegt am Kaspischen Meer, Armenien hat kein Meer.'],
  'BI RW': ['Rwanda lies above Burundi.', 'Ruanda liegt über Burundi.'],
  'LS SZ': ['Lesotho is completely inside South Africa, Eswatini touches Mozambique.', 'Lesotho liegt ganz in Südafrika, Eswatini grenzt an Mosambik.'],
  'ZM ZW': ['Alphabetical from north to south: Zambia, Zimbabwe.', 'Von Nord nach Süd: erst Sambia, dann Simbabwe.'],
  'BJ TG': ['From west to east: Ivory Coast, Ghana, Togo, Benin.', 'Von West nach Ost: Elfenbeinküste, Ghana, Togo, Benin.'],
  'GH TG': ['From west to east: Ivory Coast, Ghana, Togo, Benin.', 'Von West nach Ost: Elfenbeinküste, Ghana, Togo, Benin.'],
  'CI GH': ['From west to east: Ivory Coast, Ghana, Togo, Benin.', 'Von West nach Ost: Elfenbeinküste, Ghana, Togo, Benin.'],
  'GY SR': ['From west to east in alphabetical order: Guyana, Suriname.', 'Von West nach Ost alphabetisch: Guyana, Suriname.'],
  'US-NH US-VT': ['Vermont is wide at the top like a V, New Hampshire wide at the bottom.', 'Vermont ist oben breit wie ein V, New Hampshire unten.'],
  'US-AL US-MS': ['Mississippi is the western one, along the river.', 'Mississippi ist der westliche, am Fluss entlang.'],
  'US-CO US-WY': ['Wyoming lies above Colorado.', 'Wyoming liegt über Colorado.'],
  'US-KS US-NE': ['Nebraska lies above Kansas.', 'Nebraska liegt über Kansas.'],
  'CH-NW CH-OW': ['Nidwalden lies at the lake in the north, Obwalden behind it.', 'Nidwalden liegt im Norden am See, Obwalden dahinter.'],
  'CH-AI CH-AR': ['Ausserrhoden lies around the north of Innerrhoden.', 'Ausserrhoden liegt außen herum im Norden, Innerrhoden innen im Süden.'],
  'atlanticocean pacificocean': ['The Atlantic lies between America and Europe with Africa, the Pacific between Asia and America. This map cuts it in two at the edges.', 'Der Atlantik liegt zwischen Amerika und Europa mit Afrika, der Pazifik zwischen Asien und Amerika. Diese Karte teilt ihn an den Rändern.'],
  'indianocean pacificocean': ['The Indian Ocean lies between Africa and Australia, the Pacific between Australia and America.', 'Der Indische Ozean liegt zwischen Afrika und Australien, der Pazifik zwischen Australien und Amerika.'],
  'arcticocean pacificocean': ['The Arctic Ocean lies around the North Pole at the top of the map, the Pacific at its left and right edge.', 'Der Arktische Ozean liegt rund um den Nordpol oben auf der Karte, der Pazifik an ihrem linken und rechten Rand.'],
  'pacificocean southernocean': ['The Southern Ocean is the ring around Antarctica. The Pacific lies north of it, at the left and right edge of the map.', 'Der Südliche Ozean ist der Ring um die Antarktis. Der Pazifik liegt nördlich davon, am linken und rechten Rand der Karte.'],
  'AT-3 AT-4': ['Upper Austria lies upstream on the Danube, in the west.', 'Oberösterreich liegt donauaufwärts, also im Westen.'],
};

const CAPITALS = {
  'HU RO': ['Hungary has Budapest. Romania has Bucharest: both with an R.', 'Ungarn hat Budapest. Rumänien hat Bukarest: beide mit R.'],
};

const pair = (a, b) => [a, b].sort().join(' ');
const tableFor = (t) => (t.id === 'flag' ? FLAGS : t.capital ? CAPITALS : PLACES);
export const known = (t, a, b) => tableFor(t)?.[pair(a, b)];

// Names as they stand after "of" / "von", where that needs an article
const AFTER = {
  US: ['the United States', 'den USA'], GB: ['the United Kingdom', 'dem Vereinigten Königreich'], NL: ['the Netherlands', 'den Niederlanden'], CH: [null, 'der Schweiz'], SK: [null, 'der Slowakei'], UA: [null, 'der Ukraine'],
  TR: [null, 'der Türkei'], MN: [null, 'der Mongolei'], PH: ['the Philippines', 'den Philippinen'], MV: ['the Maldives', 'den Malediven'], DO: ['the Dominican Republic', 'der Dominikanischen Republik'], CF: ['the Central African Republic', 'der Zentralafrikanischen Republik'],
  CD: [null, 'der DR Kongo'], CG: ['the Republic of the Congo', 'der Republik Kongo'], VA: [null, 'der Vatikanstadt'], AE: ['the United Arab Emirates', 'den Vereinigten Arabischen Emiraten'], BS: ['the Bahamas', 'den Bahamas'], KM: ['the Comoros', 'den Komoren'], SC: [null, 'den Seychellen'],
  SB: ['the Solomon Islands', 'den Salomonen'], MH: ['the Marshall Islands', 'den Marshallinseln'], CI: [null, 'der Elfenbeinküste'], IR: [null, 'dem Iran'], IQ: [null, 'dem Irak'], LB: [null, 'dem Libanon'], YE: [null, 'dem Jemen'], TD: [null, 'dem Tschad'], SD: [null, 'dem Sudan'],
  SS: [null, 'dem Südsudan'], SN: [null, 'dem Senegal'], XK: [null, 'dem Kosovo'], 'DE-SL': [null, 'dem Saarland'], 'AT-1': [null, 'dem Burgenland'], 'AT-6': [null, 'der Steiermark'],
};
const after = (o, id) => AFTER[id]?.[ui.lang === 'de' ? 1 : 0] ?? (ui.lang === 'de' && id.startsWith('CH-') ? `dem Kanton ${o.de}` : name(o));
const DIRECTIONS = [['east', 'östlich'], ['south-east', 'südöstlich'], ['south', 'südlich'], ['south-west', 'südwestlich'], ['west', 'westlich'], ['north-west', 'nordwestlich'], ['north', 'nördlich'], ['north-east', 'nordöstlich']];

/** One line that helps to tell a from b. `at` gives the position of an item on the map, `both` asks for a line about both of them. */
export function difference(t, a, b, at, both) {
  const de = ui.lang === 'de' ? 1 : 0, k = known(t, a, b);
  if (k) return k[de];
  if (t.id === 'flag' || t.capital) return '';
  const p = at(a), q = at(b);
  if (!p || !q || a === 'beringsea' || b === 'beringsea') return ''; // the edge of the map cuts this sea in two: no direction would be right
  const n = (Math.round(Math.atan2(p[1] - q[1], p[0] - q[0]) / (Math.PI / 4)) + 8) % 8, d = DIRECTIONS[n][de];
  if (t.layer || t.kind === 'set' || t.kind === 'terr') { // rivers, seas and mountains would need an article in both languages
    const other = DIRECTIONS[(n + 4) % 8][de];
    if (both) return de ? `${t.things[a].de}: weiter ${d}. ${t.things[b].de}: weiter ${other}.` : `${t.things[a].en}: further ${d}. ${t.things[b].en}: further ${other}.`;
    return de ? `Die richtige Stelle liegt weiter ${d}.` : `The right place is further ${d}.`;
  }
  return de ? `${name(t.things[a])} liegt ${d} von ${after(t.things[b], b)}.` : `${name(t.things[a])} is ${d} of ${after(t.things[b], b)}.`;
}

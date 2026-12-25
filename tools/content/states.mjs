import { geoContains, geoCentroid, geoArea } from 'd3-geo';

// States, provinces and cantons of nine countries. Names come from the map data and are corrected here.

export const STATE_VIEWS = {
  DE: { country: 'DE', center: [10.4, 51.2], box: [5.5, 47.1, 15.4, 55.2] },
  AT: { country: 'AT', center: [13.3, 47.6], box: [9.3, 46.2, 17.3, 49.2] },
  CH: { country: 'CH', center: [8.2, 46.8], box: [5.8, 45.7, 10.6, 47.95] },
  US: { country: 'US', usa: true, detail: 12 },
  CA: { country: 'CA', center: [-96, 62], box: [-138, 42, -54, 79] },
  MX: { country: 'MX', center: [-102, 23.5], box: [-118, 14.3, -86.3, 33] },
  BR: { country: 'BR', center: [-53, -14], box: [-74.5, -34, -34, 5.8] },
  AU: { country: 'AU', center: [134, -26], box: [112.5, -44, 154.5, -9.8] },
  IN: { country: 'IN', center: [82, 22], box: [67.5, 6, 97.8, 37.5] },
};

// What the parts are called, for prompts and headings
export const STATE_KIND = {
  DE: ['German states', 'Deutsche Bundesländer', 'state', 'Bundesland'],
  AT: ['Austrian states', 'Österreichische Bundesländer', 'state', 'Bundesland'],
  CH: ['Swiss cantons', 'Schweizer Kantone', 'canton', 'Kanton'],
  US: ['US states', 'US-Bundesstaaten', 'state', 'Bundesstaat'],
  CA: ['Canadian provinces', 'Kanadische Provinzen', 'province or territory', 'Provinz oder Territorium'],
  MX: ['Mexican states', 'Mexikanische Bundesstaaten', 'state', 'Bundesstaat'],
  BR: ['Brazilian states', 'Brasilianische Bundesstaaten', 'state', 'Bundesstaat'],
  AU: ['Australian states', 'Australische Bundesstaaten', 'state or territory', 'Bundesstaat oder Territorium'],
  IN: ['Indian states', 'Indische Bundesstaaten', 'state or territory', 'Bundesstaat oder Territorium'],
};

// code: [English, Deutsch, other accepted names]
const FIX = {
  'DE-HB': ['Bremen', 'Bremen'], 'DE-BY': ['Bavaria', 'Bayern'],
  'CH-ZH': ['Zurich', 'Zürich'], 'CH-GR': ['Graubünden', 'Graubünden', 'Grisons'], 'CH-BS': ['Basel-Stadt', 'Basel-Stadt', 'Basel-City', 'Basel'],
  'CH-BL': ['Basel-Landschaft', 'Basel-Landschaft', 'Basel-Country', 'Baselland'],
  'CA-QC': ['Quebec', 'Québec'], 'CA-NT': ['Northwest Territories', 'Nordwest-Territorien'], 'CA-BC': ['British Columbia', 'British Columbia', 'Britisch-Kolumbien'],
  'CA-NB': ['New Brunswick', 'New Brunswick', 'Neubraunschweig'], 'CA-NS': ['Nova Scotia', 'Nova Scotia', 'Neuschottland'], 'CA-PE': ['Prince Edward Island', 'Prince Edward Island', 'Prinz-Edward-Insel'],
  'CA-NL': ['Newfoundland and Labrador', 'Neufundland und Labrador', 'Newfoundland', 'Neufundland'],
  'MX-DIF': ['Mexico City', 'Mexiko-Stadt', 'Distrito Federal', 'Ciudad de México'], 'MX-MEX': ['State of Mexico', 'Bundesstaat México', 'México'],
  'BR-DF': ['Federal District', 'Bundesdistrikt', 'Distrito Federal'],
  'AU-NSW': ['New South Wales', 'New South Wales', 'Neusüdwales'], 'AU-WA': ['Western Australia', 'Western Australia', 'Westaustralien'], 'AU-SA': ['South Australia', 'South Australia', 'Südaustralien'],
  'AU-NT': ['Northern Territory', 'Northern Territory', 'Nordterritorium'], 'AU-ACT': ['Australian Capital Territory', 'Australian Capital Territory', 'ACT', 'Hauptstadtterritorium', 'Australisches Hauptstadtterritorium'],
  'US-NM': ['New Mexico', 'New Mexico', 'Neumexiko'], 'US-PA': ['Pennsylvania', 'Pennsylvania', 'Pennsylvanien'], 'US-NC': ['North Carolina', 'North Carolina', 'Nordkarolina'], 'US-SC': ['South Carolina', 'South Carolina', 'Südkarolina'],
  'US-ND': ['North Dakota', 'North Dakota', 'Norddakota'], 'US-SD': ['South Dakota', 'South Dakota', 'Süddakota'], 'US-DC': ['Washington, D.C.', 'Washington, D.C.'],
  'IN-OR': ['Odisha', 'Odisha', 'Orissa'], 'IN-AN': ['Andaman and Nicobar Islands', 'Andamanen und Nikobaren', 'Andaman Islands', 'Andamanen'], 'IN-DH': ['Dadra and Nagar Haveli and Daman and Diu', 'Dadra und Nagar Haveli und Daman und Diu', 'Daman and Diu', 'Daman und Diu', 'Dadra and Nagar Haveli', 'Dadra und Nagar Haveli'],
};

// On the map, but not asked for: the capital district is not a state
export const NOT_ASKED = new Set(['US-DC']);

// State capitals of Germany and the USA: name, or "English/Deutsch"
export const STATE_CAPITALS = {
  'DE-BW': 'Stuttgart', 'DE-BY': 'Munich/München', 'DE-BE': 'Berlin', 'DE-BB': 'Potsdam', 'DE-HB': 'Bremen', 'DE-HH': 'Hamburg', 'DE-HE': 'Wiesbaden', 'DE-MV': 'Schwerin',
  'DE-NI': 'Hanover/Hannover', 'DE-NW': 'Düsseldorf', 'DE-RP': 'Mainz', 'DE-SL': 'Saarbrücken', 'DE-SN': 'Dresden', 'DE-ST': 'Magdeburg', 'DE-SH': 'Kiel', 'DE-TH': 'Erfurt',
  'US-AL': 'Montgomery', 'US-AK': 'Juneau', 'US-AZ': 'Phoenix', 'US-AR': 'Little Rock', 'US-CA': 'Sacramento', 'US-CO': 'Denver', 'US-CT': 'Hartford', 'US-DE': 'Dover',
  'US-FL': 'Tallahassee', 'US-GA': 'Atlanta', 'US-HI': 'Honolulu', 'US-ID': 'Boise', 'US-IL': 'Springfield', 'US-IN': 'Indianapolis', 'US-IA': 'Des Moines', 'US-KS': 'Topeka',
  'US-KY': 'Frankfort', 'US-LA': 'Baton Rouge', 'US-ME': 'Augusta', 'US-MD': 'Annapolis', 'US-MA': 'Boston', 'US-MI': 'Lansing', 'US-MN': 'Saint Paul', 'US-MS': 'Jackson',
  'US-MO': 'Jefferson City', 'US-MT': 'Helena', 'US-NE': 'Lincoln', 'US-NV': 'Carson City', 'US-NH': 'Concord', 'US-NJ': 'Trenton', 'US-NM': 'Santa Fe', 'US-NY': 'Albany',
  'US-NC': 'Raleigh', 'US-ND': 'Bismarck', 'US-OH': 'Columbus', 'US-OK': 'Oklahoma City', 'US-OR': 'Salem', 'US-PA': 'Harrisburg', 'US-RI': 'Providence', 'US-SC': 'Columbia',
  'US-SD': 'Pierre', 'US-TN': 'Nashville', 'US-TX': 'Austin', 'US-UT': 'Salt Lake City', 'US-VT': 'Montpelier', 'US-VA': 'Richmond', 'US-WA': 'Olympia', 'US-WV': 'Charleston',
  'US-WI': 'Madison', 'US-WY': 'Cheyenne',
};

/** The states of one country with names, geometry, label point and (Germany, USA) capital position. */
export function stateItems(country, read) {
  const plain = (s) => (s ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/^st\.? /, 'saint ');
  const places = country === 'DE' || country === 'US' ? read('ne_10m_populated_places').filter((f) => f.properties.ISO_A2 === country) : [];
  const out = [];
  for (const f of read('ne_10m_admin_1_states_provinces_lakes')) {
    const q = f.properties, id = q.iso_3166_2;
    if (q.iso_a2 !== country || id.endsWith('~') || (id === 'AU-NSW' && q.name !== 'New South Wales')) continue;
    const fix = FIX[id];
    const en = fix?.[0] ?? q.name_en ?? q.name;
    const de = fix?.[1] ?? (q.name_de ?? q.name).replace(/^Kanton /, '');
    const item = { id, en, de, alt: fix?.slice(2) ?? [], geometry: f.geometry, label: [q.longitude, q.latitude], area: q.area_sqkm };
    if (!geoContains(f.geometry, item.label)) { // outdated label point: take the middle of the largest part
      const parts = f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates;
      item.label = geoCentroid(parts.map((c) => ({ type: 'Polygon', coordinates: c })).sort((a, b) => Math.min(geoArea(b), 1) - Math.min(geoArea(a), 1))[0]);
      console.log(`${id}: label point moved into the state`);
    }
    const cap = STATE_CAPITALS[id];
    if (cap) {
      const [cEn, cDe = cEn] = cap.split('/');
      item.capEn = cEn; item.capDe = cDe;
      const hits = places.filter((c) => [c.properties.NAME, c.properties.NAME_EN, c.properties.NAME_DE].some((n) => plain(n) === plain(cEn) || plain(n) === plain(cDe)));
      const best = hits.sort((a, b) => dist(a.geometry.coordinates, item.label) - dist(b.geometry.coordinates, item.label))[0];
      if (best) item.capital = best.geometry.coordinates; else console.log(`NO PLACE for state capital ${id} ${cEn}`);
    }
    out.push(item);
  }
  return out;
}
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);

// Neighbours that are learned together. Without them, the small states of large countries would be
// too close together on a phone.
export const STATE_GROUPS = {
  CH: [['ch-w', 'Western Switzerland', 'Westschweiz', 'GE VD VS FR NE JU BE'], ['ch-n', 'Northern Switzerland', 'Nordschweiz', 'ZH AG SO BL BS SH TG'], ['ch-c', 'Central and Eastern Switzerland', 'Zentral- und Ostschweiz', 'GR TI SG LU SZ UR GL ZG OW NW AR AI']],
  US: [['us-w', 'West', 'Westen', 'TX CA AK MT NM AZ NV CO OR WY UT ID WA OK HI'], ['us-m', 'Midwest', 'Mittlerer Westen', 'MN KS NE SD ND MO WI IL IA MI OH IN'], ['us-s', 'South', 'Süden', 'GA FL AR NC AL LA MS VA TN KY SC WV'], ['us-n', 'Northeast', 'Nordosten', 'NY PA ME MD VT NH MA NJ CT DE RI']],
  CA: [['ca-w', 'West and North', 'Westen und Norden', 'NU NT BC AB SK MB YT'], ['ca-e', 'East', 'Osten', 'QC ON NL NB NS PE']],
  MX: [['mx-n', 'North', 'Norden', 'CHH SON COA DUR ZAC TAM BCN BCS NLE SLP SIN'], ['mx-c', 'Centre', 'Zentrum', 'JAL MIC PUE GUA NAY MEX HID QUE COL AGU MOR TLA DIF'], ['mx-s', 'South', 'Süden', 'OAX CHP VER GRO CAM ROO YUC TAB']],
  BR: [['br-n', 'North', 'Norden', 'AM PA TO RO RR AC AP'], ['br-e', 'Northeast', 'Nordosten', 'BA MA PI CE PE PB RN AL SE'], ['br-s', 'Centre and South', 'Mitte und Süden', 'MT MG MS GO RS SP PR SC ES RJ DF']],
  IN: [['in-n', 'North', 'Norden', 'RJ UP LA UT HP PB HR JK DL CH'], ['in-o', 'East and Northeast', 'Osten und Nordosten', 'OR BR WB JH AR AS MN ML MZ NL TR SK'], ['in-w', 'West and Centre', 'Westen und Mitte', 'MH MP GJ CT GA DH'], ['in-s', 'South', 'Süden', 'KA AP TN TG KL PY AN LD']],
};
export const stateGroups = (country) => STATE_GROUPS[country]?.map(([id, en, de, list]) => ({ id, en, de, items: list.split(' ').map((s) => `${country}-${s}`) }));

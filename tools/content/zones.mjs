// Time zones of countries that have more than one, by province (the part of the ISO code after the dash, or the name).
// The first line is the zone of every province that isn't named. A province that lies in two zones is cut along straight
// lines: `cut` holds [zone, conditions], and a condition is 'lon<-104.9' or a line [a, b, c] with a * lon + b * lat < c.
// Areas with few people that are left out: southwest Michigan and four counties in Kansas, Lord Howe Island, Fernando de Noronha.
export const SPLIT = {
  RU: {
    'Europe/Moscow': '',
    'Europe/Kaliningrad': 'KGD', 'Europe/Samara': 'UD SAM SAR AST ULY', 'Asia/Yekaterinburg': 'PER SVE CHE KGN TYU KHM YAN BA ORE X01~', 'Asia/Omsk': 'OMS',
    'Asia/Krasnoyarsk': 'ALT AL NVS TOM KEM KYA KK TY', 'Asia/Irkutsk': 'IRK BU', 'Asia/Yakutsk': 'ZAB AMU', 'Asia/Vladivostok': 'PRI KHA YEV', 'Asia/Magadan': 'MAG SAK', 'Asia/Kamchatka': 'KAM CHU',
    cut: { SA: [['Asia/Yakutsk', ['lon<131.5']], ['Asia/Yakutsk', ['lon>131.5', 'lat<62.9', 'lon<140.5']], ['Asia/Vladivostok', ['lon>131.5', 'lat>62.9', 'lon<140.5']], ['Asia/Vladivostok', ['lon>140.5', 'lat<65']], ['Asia/Magadan', ['lon>140.5', 'lat>65']]] },
  },
  US: {
    'America/New_York': '',
    'America/Chicago': 'MN LA MS AL OK IA MO WI IL AR KS', 'America/Denver': 'MT NM UT WY CO', 'America/Phoenix': 'AZ', 'America/Los_Angeles': 'WA CA NV OR', 'Pacific/Honolulu': 'HI',
    cut: {
      AK: [['America/Anchorage', ['lon>-169.5', 'lon<0']], ['Pacific/Honolulu', ['lon<-169.5']], ['Pacific/Honolulu', ['lon>0']]],
      ID: [['America/Denver', ['lat<45.5']], ['America/Los_Angeles', ['lat>45.5']]],
      ND: [['America/Chicago', ['lon>-101.3']], ['America/Chicago', ['lon<-101.3', 'lat>47.5']], ['America/Denver', ['lon<-101.3', 'lat<47.5']]],
      SD: [['America/Chicago', ['lon>-100.6']], ['America/Denver', ['lon<-100.6']]],
      NE: [['America/Chicago', ['lon>-101.3']], ['America/Denver', ['lon<-101.3']]],
      TX: [['America/Chicago', ['lon>-104.9']], ['America/Denver', ['lon<-104.9']]],
      FL: [['America/New_York', ['lon>-85.1']], ['America/Chicago', ['lon<-85.1']]],
      TN: [['America/New_York', ['lon>-85.4']], ['America/Chicago', ['lon<-85.4']]],
      KY: [['America/New_York', ['lon>-86']], ['America/Chicago', ['lon<-86']]],
      IN: [['America/New_York', ['lon>-86.8']], ['America/New_York', ['lon<-86.8', 'lat>38.5', 'lat<40.8']], ['America/Chicago', ['lon<-86.8', 'lat>40.8']], ['America/Chicago', ['lon<-86.8', 'lat<38.5']]],
    },
  },
  CA: {
    'America/Toronto': '',
    'America/Vancouver': 'BC', 'America/Whitehorse': 'YT', 'America/Edmonton': 'AB NT', 'America/Regina': 'SK', 'America/Winnipeg': 'MB', 'America/Halifax': 'NB NS PE',
    cut: {
      ON: [['America/Toronto', ['lon>-90']], ['America/Winnipeg', ['lon<-90']]],
      NU: [['America/Toronto', ['lon>-85']], ['America/Winnipeg', ['lon<-85', 'lon>-102']], ['America/Edmonton', ['lon<-102']]],
      NL: [['America/St_Johns', ['lat<51.65']], ['America/Halifax', ['lat>51.65']]],
    },
  },
  MX: { 'America/Mexico_City': '', 'America/Tijuana': 'BCN', 'America/Mazatlan': 'BCS SIN NAY SON', 'America/Cancun': 'ROO' },
  BR: {
    'America/Sao_Paulo': '', 'America/Manaus': 'RR MS RO MT', 'America/Rio_Branco': 'AC',
    cut: { AM: [['America/Rio_Branco', [[5.4, 2.4, -387.54]]], ['America/Manaus', [[-5.4, -2.4, 387.54]]]] }, // from Tabatinga to Porto Acre
  },
  AU: { 'Australia/Sydney': '', 'Australia/Perth': 'WA X04~', 'Australia/Darwin': 'NT', 'Australia/Adelaide': 'SA', 'Australia/Brisbane': 'QLD' },
  ID: { 'Asia/Jakarta': '', 'Asia/Makassar': 'KI KS BA NT NB SN SG ST GO SA SR', 'Asia/Jayapura': 'PA PB MA MU' },
  MN: { 'Asia/Ulaanbaatar': '', 'Asia/Hovd': '071 043 046' },
  CD: { 'Africa/Kinshasa': 'KN BC BN EQ', 'Africa/Lubumbashi': '' },
  CL: { 'America/Santiago': '', 'America/Punta_Arenas': 'MA AI', cut: { VS: [['America/Santiago', ['lon>-100']], ['Pacific/Easter', ['lon<-100']]] } },
  EC: { 'America/Guayaquil': '', 'Pacific/Galapagos': 'W' },
  PT: { 'Europe/Lisbon': '', 'Atlantic/Azores': '20' },
  ES: { 'Europe/Madrid': '', 'Atlantic/Canary': 'TF GC' },
  GL: { 'America/Nuuk': '', 'America/Thule': 'Pituffik', 'America/Danmarkshavn': 'Nationalparken' },
  PG: { 'Pacific/Port_Moresby': '', 'Pacific/Bougainville': 'NSB' },
  NZ: { 'Pacific/Auckland': '', 'Pacific/Chatham': 'CIT' },
  // small islands: the country itself is cut
  FM: { all: [['Pacific/Pohnpei', ['lon>154.5']], ['Pacific/Port_Moresby', ['lon<154.5']]] },
  KI: { all: [['Pacific/Tarawa', ['lon>0']], ['Pacific/Kanton', ['lon<-165']], ['Pacific/Kiritimati', ['lon>-165', 'lon<0']]] },
  PF: { all: [['Pacific/Tahiti', ['lon<-141.5']], ['Pacific/Tahiti', ['lon>-141.5', 'lat<-11', 'lat>-22']], ['Pacific/Marquesas', ['lon>-141.5', 'lat>-11']], ['Pacific/Gambier', ['lon>-141.5', 'lat<-22']]] },
  UM: { all: [['Pacific/Wake', ['lon>0']], ['Pacific/Midway', ['lon<0']]] },
};

// Capitals of countries for which the official table (zone.tab of the IANA time zone database) names several zones, and areas that aren't in it
export const CAPITAL = {
  RU: 'Europe/Moscow', US: 'America/New_York', CA: 'America/Toronto', MX: 'America/Mexico_City', BR: 'America/Sao_Paulo', AU: 'Australia/Sydney', ID: 'Asia/Jakarta', MN: 'Asia/Ulaanbaatar',
  CD: 'Africa/Kinshasa', CL: 'America/Santiago', EC: 'America/Guayaquil', PT: 'Europe/Lisbon', ES: 'Europe/Madrid', GL: 'America/Nuuk', PG: 'Pacific/Port_Moresby', NZ: 'Pacific/Auckland',
  FM: 'Pacific/Pohnpei', KI: 'Pacific/Tarawa', PF: 'Pacific/Tahiti', UM: 'Pacific/Midway', DE: 'Europe/Berlin', CY: 'Asia/Nicosia', UA: 'Europe/Kyiv', PS: 'Asia/Hebron', KZ: 'Asia/Almaty', UZ: 'Asia/Tashkent',
  CN: 'Asia/Shanghai', MY: 'Asia/Kuala_Lumpur', AR: 'America/Argentina/Buenos_Aires', MH: 'Pacific/Majuro',
  XK: 'Europe/Belgrade', 'X-GOL': 'Asia/Jerusalem', 'X-ABY': 'Africa/Juba', 'X-BRT': 'America/Sao_Paulo', HM: 'Indian/Maldives',
};
export const NO_TIME = ['AQ']; // every station has its own


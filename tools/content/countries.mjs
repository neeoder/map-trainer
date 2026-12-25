// The 197 countries: 193 UN members plus Vatican City, Palestine, Kosovo and Taiwan.
// Written by hand and compared with two other sources in check-names.mjs.
//
// code | English | Deutsch | capital (en) | capital (de) | other accepted names | other accepted capital names
// Several names are separated by ";". Everyday names are shown, official ones are accepted too.

// Groups of neighbours. They are learned together, and `frame` is the part of the map that is
// shown while asking for them: [west, south, east, north] in degrees.
export const GROUPS = [
  { id: 'eu-nordic', view: 'europe', en: 'Northern Europe', de: 'Nordeuropa', frame: [-25, 53.5, 32, 71.3], list: `
IS|Iceland|Island|Reykjavik|Reykjavík
NO|Norway|Norwegen|Oslo|Oslo
SE|Sweden|Schweden|Stockholm|Stockholm
FI|Finland|Finnland|Helsinki|Helsinki
DK|Denmark|Dänemark|Copenhagen|Kopenhagen
EE|Estonia|Estland|Tallinn|Tallinn
LV|Latvia|Lettland|Riga|Riga
LT|Lithuania|Litauen|Vilnius|Vilnius||Wilna` },
  { id: 'eu-west', view: 'europe', en: 'Western Europe', de: 'Westeuropa', frame: [-10.5, 42, 17.5, 59.5], list: `
IE|Ireland|Irland|Dublin|Dublin|Republic of Ireland;Republik Irland
GB|United Kingdom|Vereinigtes Königreich|London|London|UK;Great Britain;Großbritannien;Britain
NL|Netherlands|Niederlande|Amsterdam|Amsterdam|Holland
BE|Belgium|Belgien|Brussels|Brüssel
LU|Luxembourg|Luxemburg|Luxembourg|Luxemburg||Luxembourg City;Luxemburg-Stadt;Stadt Luxemburg
FR|France|Frankreich|Paris|Paris
DE|Germany|Deutschland|Berlin|Berlin
CH|Switzerland|Schweiz|Bern|Bern||Berne
LI|Liechtenstein|Liechtenstein|Vaduz|Vaduz
AT|Austria|Österreich|Vienna|Wien
MC|Monaco|Monaco|Monaco|Monaco` },
  { id: 'eu-south', view: 'europe', en: 'Southern Europe', de: 'Südeuropa', frame: [-10, 33.5, 35, 47.5], list: `
PT|Portugal|Portugal|Lisbon|Lissabon
ES|Spain|Spanien|Madrid|Madrid
AD|Andorra|Andorra|Andorra la Vella|Andorra la Vella
IT|Italy|Italien|Rome|Rom
SM|San Marino|San Marino|San Marino|San Marino
VA|Vatican City|Vatikanstadt|Vatican City|Vatikanstadt|Vatican;Vatikan;Holy See;Heiliger Stuhl|Vatican;Vatikan
MT|Malta|Malta|Valletta|Valletta
GR|Greece|Griechenland|Athens|Athen
CY|Cyprus|Zypern|Nicosia|Nikosia` },
  { id: 'eu-east', view: 'europe', en: 'Eastern Europe', de: 'Osteuropa', frame: [12, 43.5, 50, 61], list: `
PL|Poland|Polen|Warsaw|Warschau
CZ|Czechia|Tschechien|Prague|Prag|Czech Republic;Tschechische Republik
SK|Slovakia|Slowakei|Bratislava|Bratislava|Slovak Republic;Slowakische Republik|Pressburg
HU|Hungary|Ungarn|Budapest|Budapest
UA|Ukraine|Ukraine|Kyiv|Kiew||Kiev;Kyjiw
BY|Belarus|Belarus|Minsk|Minsk|Weißrussland;White Russia
MD|Moldova|Moldau|Chișinău|Chișinău|Moldawien;Republic of Moldova;Republik Moldau|Kishinev;Kischinau
RO|Romania|Rumänien|Bucharest|Bukarest
RU|Russia|Russland|Moscow|Moskau|Russian Federation;Russische Föderation` },
  { id: 'eu-balkan', view: 'europe', en: 'The Balkans', de: 'Balkan', frame: [13, 39.3, 29, 47], list: `
SI|Slovenia|Slowenien|Ljubljana|Ljubljana||Laibach
HR|Croatia|Kroatien|Zagreb|Zagreb
BA|Bosnia and Herzegovina|Bosnien und Herzegowina|Sarajevo|Sarajevo|Bosnia;Bosnien;Bosnien-Herzegowina|Sarajewo
RS|Serbia|Serbien|Belgrade|Belgrad
ME|Montenegro|Montenegro|Podgorica|Podgorica
XK|Kosovo|Kosovo|Pristina|Pristina||Prishtina
MK|North Macedonia|Nordmazedonien|Skopje|Skopje|Macedonia;Mazedonien
AL|Albania|Albanien|Tirana|Tirana
BG|Bulgaria|Bulgarien|Sofia|Sofia` },

  { id: 'as-mideast', view: 'asia', en: 'Middle East', de: 'Naher Osten', frame: [26, 25, 63, 42.5], list: `
TR|Turkey|Türkei|Ankara|Ankara|Türkiye
IQ|Iraq|Irak|Baghdad|Bagdad
IR|Iran|Iran|Tehran|Teheran` },
  { id: 'as-levant', view: 'asia', en: 'The Levant', de: 'Levante', frame: [32, 29, 42.5, 37.5], list: `
SY|Syria|Syrien|Damascus|Damaskus
LB|Lebanon|Libanon|Beirut|Beirut
IL|Israel|Israel|Jerusalem|Jerusalem
PS|Palestine|Palästina|Ramallah|Ramallah|State of Palestine;Staat Palästina;Palestinian territories|East Jerusalem;Ostjerusalem;Ost-Jerusalem;Jerusalem
JO|Jordan|Jordanien|Amman|Amman` },
  { id: 'as-arabia', view: 'asia', en: 'Arabian Peninsula', de: 'Arabische Halbinsel', frame: [34, 12, 60.5, 32.5], list: `
SA|Saudi Arabia|Saudi-Arabien|Riyadh|Riad
YE|Yemen|Jemen|Sanaa|Sanaa
OM|Oman|Oman|Muscat|Maskat` },
  { id: 'as-gulf', view: 'asia', en: 'Persian Gulf', de: 'Persischer Golf', frame: [46.3, 22.3, 57, 30.6], list: `
AE|United Arab Emirates|Vereinigte Arabische Emirate|Abu Dhabi|Abu Dhabi|UAE;VAE;Emirates;Emirate
QA|Qatar|Katar|Doha|Doha
BH|Bahrain|Bahrain|Manama|Manama
KW|Kuwait|Kuwait|Kuwait City|Kuwait-Stadt|Kuweit|Kuwait;Kuweit;Kuweit-Stadt` },
  { id: 'as-caucasus', view: 'asia', en: 'The Caucasus', de: 'Kaukasus', frame: [38, 37.3, 51.5, 44.8], list: `
GE|Georgia|Georgien|Tbilisi|Tiflis
AM|Armenia|Armenien|Yerevan|Jerewan||Eriwan
AZ|Azerbaijan|Aserbaidschan|Baku|Baku` },
  { id: 'as-central', view: 'asia', en: 'Central Asia', de: 'Zentralasien', frame: [46.5, 34.5, 88, 55.5], list: `
KZ|Kazakhstan|Kasachstan|Astana|Astana||Nur-Sultan
UZ|Uzbekistan|Usbekistan|Tashkent|Taschkent
TM|Turkmenistan|Turkmenistan|Ashgabat|Aschgabat||Aşgabat
KG|Kyrgyzstan|Kirgisistan|Bishkek|Bischkek|Kirgistan;Kirgisien;Kyrgyz Republic
TJ|Tajikistan|Tadschikistan|Dushanbe|Duschanbe` },
  { id: 'as-south', view: 'asia', en: 'South Asia', de: 'Südasien', frame: [60, -1, 98, 39], list: `
AF|Afghanistan|Afghanistan|Kabul|Kabul
PK|Pakistan|Pakistan|Islamabad|Islamabad
IN|India|Indien|New Delhi|Neu-Delhi||Delhi
NP|Nepal|Nepal|Kathmandu|Kathmandu||Katmandu
BT|Bhutan|Bhutan|Thimphu|Thimphu
BD|Bangladesh|Bangladesch|Dhaka|Dhaka
LK|Sri Lanka|Sri Lanka|Sri Jayawardenepura Kotte|Sri Jayawardenepura Kotte||Kotte;Colombo
MV|Maldives|Malediven|Malé|Malé` },
  { id: 'as-east', view: 'asia', en: 'East Asia', de: 'Ostasien', frame: [74, 17, 147, 53.5], list: `
CN|China|China|Beijing|Peking|People's Republic of China;Volksrepublik China
MN|Mongolia|Mongolei|Ulaanbaatar|Ulaanbaatar||Ulan Bator
KP|North Korea|Nordkorea|Pyongyang|Pjöngjang
KR|South Korea|Südkorea|Seoul|Seoul
JP|Japan|Japan|Tokyo|Tokio
TW|Taiwan|Taiwan|Taipei|Taipeh` },
  { id: 'as-southeast', view: 'asia', en: 'Southeast Asia', de: 'Südostasien', frame: [92, -11, 141, 28.6], list: `
MM|Myanmar|Myanmar|Naypyidaw|Naypyidaw|Burma;Birma|Nay Pyi Taw
TH|Thailand|Thailand|Bangkok|Bangkok
LA|Laos|Laos|Vientiane|Vientiane
KH|Cambodia|Kambodscha|Phnom Penh|Phnom Penh
VN|Vietnam|Vietnam|Hanoi|Hanoi
MY|Malaysia|Malaysia|Kuala Lumpur|Kuala Lumpur
SG|Singapore|Singapur|Singapore|Singapur
ID|Indonesia|Indonesien|Jakarta|Jakarta
BN|Brunei|Brunei|Bandar Seri Begawan|Bandar Seri Begawan|Brunei Darussalam
PH|Philippines|Philippinen|Manila|Manila
TL|Timor-Leste|Osttimor|Dili|Dili|East Timor` },

  { id: 'af-north', view: 'africa', en: 'North Africa', de: 'Nordafrika', frame: [-17.5, 8.5, 38.5, 37.5], list: `
MA|Morocco|Marokko|Rabat|Rabat
DZ|Algeria|Algerien|Algiers|Algier
TN|Tunisia|Tunesien|Tunis|Tunis
LY|Libya|Libyen|Tripoli|Tripolis
EG|Egypt|Ägypten|Cairo|Kairo
SD|Sudan|Sudan|Khartoum|Khartum||Chartum
MR|Mauritania|Mauretanien|Nouakchott|Nouakchott
ML|Mali|Mali|Bamako|Bamako
NE|Niger|Niger|Niamey|Niamey` },
  { id: 'af-westcoast', view: 'africa', en: 'West African coast', de: 'Westafrikanische Küste', frame: [-25.6, 3.8, -7, 17.6], list: `
SN|Senegal|Senegal|Dakar|Dakar
GM|Gambia|Gambia|Banjul|Banjul|The Gambia
GW|Guinea-Bissau|Guinea-Bissau|Bissau|Bissau
GN|Guinea|Guinea|Conakry|Conakry
SL|Sierra Leone|Sierra Leone|Freetown|Freetown
LR|Liberia|Liberia|Monrovia|Monrovia
CV|Cape Verde|Kap Verde|Praia|Praia|Cabo Verde` },
  { id: 'af-guinea', view: 'africa', en: 'Gulf of Guinea', de: 'Golf von Guinea', frame: [-9, 2.5, 15.5, 16], list: `
CI|Ivory Coast|Elfenbeinküste|Yamoussoukro|Yamoussoukro|Côte d'Ivoire
BF|Burkina Faso|Burkina Faso|Ouagadougou|Ouagadougou
GH|Ghana|Ghana|Accra|Accra
TG|Togo|Togo|Lomé|Lomé
BJ|Benin|Benin|Porto-Novo|Porto-Novo
NG|Nigeria|Nigeria|Abuja|Abuja` },
  { id: 'af-central', view: 'africa', en: 'Central Africa', de: 'Zentralafrika', frame: [4.5, -18.5, 32, 24], list: `
TD|Chad|Tschad|N'Djamena|N'Djamena
CM|Cameroon|Kamerun|Yaoundé|Yaoundé||Jaunde
CF|Central African Republic|Zentralafrikanische Republik|Bangui|Bangui
GQ|Equatorial Guinea|Äquatorialguinea|Ciudad de la Paz|Ciudad de la Paz||Oyala;Djibloho
GA|Gabon|Gabun|Libreville|Libreville
CG|Republic of the Congo|Republik Kongo|Brazzaville|Brazzaville|Congo-Brazzaville;Kongo-Brazzaville;Congo Republic;Congo;Kongo
CD|DR Congo|DR Kongo|Kinshasa|Kinshasa|Democratic Republic of the Congo;Demokratische Republik Kongo;Congo-Kinshasa;Kongo-Kinshasa;DRC
ST|São Tomé and Príncipe|São Tomé und Príncipe|São Tomé|São Tomé|São Tomé
AO|Angola|Angola|Luanda|Luanda` },
  { id: 'af-east', view: 'africa', en: 'East Africa', de: 'Ostafrika', frame: [23.5, -12, 52, 18], list: `
SS|South Sudan|Südsudan|Juba|Juba||Dschuba
ER|Eritrea|Eritrea|Asmara|Asmara
ET|Ethiopia|Äthiopien|Addis Ababa|Addis Abeba
DJ|Djibouti|Dschibuti|Djibouti|Dschibuti
SO|Somalia|Somalia|Mogadishu|Mogadischu
KE|Kenya|Kenia|Nairobi|Nairobi
UG|Uganda|Uganda|Kampala|Kampala
RW|Rwanda|Ruanda|Kigali|Kigali
BI|Burundi|Burundi|Gitega|Gitega
TZ|Tanzania|Tansania|Dodoma|Dodoma` },
  { id: 'af-south', view: 'africa', en: 'Southern Africa', de: 'Südliches Afrika', frame: [11, -35.2, 41.5, -8], list: `
ZM|Zambia|Sambia|Lusaka|Lusaka
MW|Malawi|Malawi|Lilongwe|Lilongwe
MZ|Mozambique|Mosambik|Maputo|Maputo
ZW|Zimbabwe|Simbabwe|Harare|Harare
BW|Botswana|Botswana|Gaborone|Gaborone
NA|Namibia|Namibia|Windhoek|Windhoek||Windhuk
ZA|South Africa|Südafrika|Pretoria|Pretoria||Cape Town;Kapstadt;Bloemfontein;Tshwane
LS|Lesotho|Lesotho|Maseru|Maseru
SZ|Eswatini|Eswatini|Mbabane|Mbabane|Swaziland;Swasiland|Lobamba` },
  { id: 'af-islands', view: 'africa', en: 'Indian Ocean islands', de: 'Inseln im Indischen Ozean', frame: [38.5, -26.5, 60.5, -2], list: `
MG|Madagascar|Madagaskar|Antananarivo|Antananarivo
KM|Comoros|Komoren|Moroni|Moroni
MU|Mauritius|Mauritius|Port Louis|Port Louis
SC|Seychelles|Seychellen|Victoria|Victoria` },

  { id: 'na-north', view: 'namerica', en: 'Northern America', de: 'Nordamerika', frame: [-150, 14, -55, 70], list: `
CA|Canada|Kanada|Ottawa|Ottawa
US|United States|USA|Washington, D.C.|Washington, D.C.|United States of America;America;Vereinigte Staaten;Vereinigte Staaten von Amerika;US;Amerika|Washington
MX|Mexico|Mexiko|Mexico City|Mexiko-Stadt||Ciudad de México` },
  { id: 'na-central', view: 'namerica', en: 'Central America', de: 'Mittelamerika', frame: [-93, 6.6, -76.5, 19], list: `
GT|Guatemala|Guatemala|Guatemala City|Guatemala-Stadt||Guatemala
BZ|Belize|Belize|Belmopan|Belmopan
HN|Honduras|Honduras|Tegucigalpa|Tegucigalpa
SV|El Salvador|El Salvador|San Salvador|San Salvador
NI|Nicaragua|Nicaragua|Managua|Managua
CR|Costa Rica|Costa Rica|San José|San José
PA|Panama|Panama|Panama City|Panama-Stadt||Panama` },
  { id: 'na-antilles', view: 'namerica', en: 'Greater Antilles', de: 'Große Antillen', frame: [-85.5, 15.8, -67.5, 28], list: `
CU|Cuba|Kuba|Havana|Havanna
JM|Jamaica|Jamaika|Kingston|Kingston
HT|Haiti|Haiti|Port-au-Prince|Port-au-Prince
DO|Dominican Republic|Dominikanische Republik|Santo Domingo|Santo Domingo
BS|Bahamas|Bahamas|Nassau|Nassau|The Bahamas` },
  { id: 'na-lesser', view: 'namerica', en: 'Lesser Antilles', de: 'Kleine Antillen', frame: [-64.3, 9.7, -58.7, 18.4], list: `
KN|Saint Kitts and Nevis|St. Kitts und Nevis|Basseterre|Basseterre|Saint Kitts;St. Kitts
AG|Antigua and Barbuda|Antigua und Barbuda|St. John's|St. John's|Antigua
DM|Dominica|Dominica|Roseau|Roseau
LC|Saint Lucia|St. Lucia|Castries|Castries
BB|Barbados|Barbados|Bridgetown|Bridgetown
VC|Saint Vincent and the Grenadines|St. Vincent und die Grenadinen|Kingstown|Kingstown|Saint Vincent;St. Vincent
GD|Grenada|Grenada|St. George's|St. George's
TT|Trinidad and Tobago|Trinidad und Tobago|Port of Spain|Port of Spain|Trinidad` },

  { id: 'sa', view: 'samerica', en: 'South America', de: 'Südamerika', frame: [-82, -55.5, -34.5, 12.8], list: `
CO|Colombia|Kolumbien|Bogotá|Bogotá
VE|Venezuela|Venezuela|Caracas|Caracas
GY|Guyana|Guyana|Georgetown|Georgetown
SR|Suriname|Suriname|Paramaribo|Paramaribo|Surinam
BR|Brazil|Brasilien|Brasília|Brasília
EC|Ecuador|Ecuador|Quito|Quito
PE|Peru|Peru|Lima|Lima
BO|Bolivia|Bolivien|Sucre|Sucre||La Paz
PY|Paraguay|Paraguay|Asunción|Asunción
CL|Chile|Chile|Santiago|Santiago||Santiago de Chile
AR|Argentina|Argentinien|Buenos Aires|Buenos Aires
UY|Uruguay|Uruguay|Montevideo|Montevideo` },

  { id: 'oc-south', view: 'oceania', en: 'Australia and neighbours', de: 'Australien und Nachbarn', frame: [112, -47.5, 179, 0], list: `
AU|Australia|Australien|Canberra|Canberra
NZ|New Zealand|Neuseeland|Wellington|Wellington
PG|Papua New Guinea|Papua-Neuguinea|Port Moresby|Port Moresby` },
  { id: 'oc-pacific', view: 'oceania', en: 'Pacific islands', de: 'Pazifikinseln', frame: [131, -23, 189, 14], list: `
SB|Solomon Islands|Salomonen|Honiara|Honiara|Salomoninseln;Salomon-Inseln
VU|Vanuatu|Vanuatu|Port Vila|Port Vila
FJ|Fiji|Fidschi|Suva|Suva|Fidschi-Inseln
PW|Palau|Palau|Ngerulmud|Ngerulmud||Melekeok
FM|Micronesia|Mikronesien|Palikir|Palikir|Federated States of Micronesia;Föderierte Staaten von Mikronesien
MH|Marshall Islands|Marshallinseln|Majuro|Majuro
NR|Naoero (Nauru)|Naoero (Nauru)|Yaren|Yaren|Nauru;Naoero
KI|Kiribati|Kiribati|South Tarawa|South Tarawa||Tarawa;Süd-Tarawa;Bairiki
TV|Tuvalu|Tuvalu|Funafuti|Funafuti
WS|Samoa|Samoa|Apia|Apia
TO|Tonga|Tonga|Nuku'alofa|Nuku'alofa` },
];

// Shown after the answer, where the plain name would leave out something important.
export const CAPITAL_NOTES = {
  GQ: ['Capital since January 2026. Before that it was Malabo.', 'Hauptstadt seit Januar 2026. Davor war es Malabo.'],
  ZA: ['South Africa has three capitals: Pretoria (government), Cape Town (parliament) and Bloemfontein (courts).', 'Südafrika hat drei Hauptstädte: Pretoria (Regierung), Kapstadt (Parlament) und Bloemfontein (Justiz).'],
  BO: ['Sucre is the capital by constitution. The government sits in La Paz.', 'Sucre ist laut Verfassung die Hauptstadt. Die Regierung sitzt in La Paz.'],
  NL: ['Amsterdam is the capital, but the government sits in The Hague.', 'Amsterdam ist die Hauptstadt, die Regierung sitzt aber in Den Haag.'],
  LK: ['Parliament sits here, right next to Colombo, which also counts.', 'Hier sitzt das Parlament, direkt neben Colombo, das auch zählt.'],
  IL: ['Its status is disputed. Many countries keep their embassy in Tel Aviv.', 'Der Status ist umstritten. Viele Staaten haben ihre Botschaft in Tel Aviv.'],
  PS: ['Seat of government. East Jerusalem is claimed as the capital.', 'Regierungssitz. Als Hauptstadt wird Ostjerusalem beansprucht.'],
  CI: ['The largest city and seat of most ministries is Abidjan.', 'Größte Stadt und Sitz der meisten Ministerien ist Abidjan.'],
  BJ: ['The government sits in Cotonou.', 'Die Regierung sitzt in Cotonou.'],
  MY: ['The government offices are in Putrajaya.', 'Die Regierungsbehörden sitzen in Putrajaya.'],
  SZ: ['Parliament and king are in Lobamba.', 'Parlament und König sitzen in Lobamba.'],
  CH: ['Officially "federal city": Swiss law names no capital.', 'Offiziell "Bundesstadt": Das Gesetz nennt keine Hauptstadt.'],
  NR: ['There is no official capital. The government sits in Yaren.', 'Es gibt keine offizielle Hauptstadt. Die Regierung sitzt in Yaren.'],
  BI: ['Capital since 2019. Before that it was Bujumbura.', 'Hauptstadt seit 2019. Davor war es Bujumbura.'],
};

// Capitals that are missing or outdated in the map data: [longitude, latitude].
export const CAPITAL_COORDS = {
  AG: [-61.85, 17.12], GQ: [10.82, 1.59], PS: [35.2, 31.9], BI: [29.92, -3.43], LK: [79.9, 6.9], NR: [166.92, -0.55],
  PW: [134.62, 7.5], KI: [172.98, 1.33], VA: [12.453, 41.903], TZ: [35.74, -6.17], CI: [-5.28, 6.82],
};

export function parseCountries() {
  const out = [];
  for (const g of GROUPS) {
    for (const line of g.list.trim().split('\n')) {
      const [id, en, de, capEn, capDe, alt = '', capAlt = ''] = line.split('|').map((s) => s.trim());
      out.push({ id, en, de, capEn, capDe, alt: alt.split(';').filter(Boolean), capAlt: capAlt.split(';').filter(Boolean), group: g.id, view: g.view });
    }
  }
  return out;
}

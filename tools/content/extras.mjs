// The extra topics. One line per item:
//   English | Deutsch | other accepted names, separated by ";" | names in the map data, if they differ | west south east north, if there is another one elsewhere
// "land" and points stand for the pieces of land there, taken from the country borders,
// "poly" and a list of coordinates stands for a shape drawn by hand, where the data has none.
// Regions have the countries they consist of instead, and after "+" those that may count as well.

export const EXTRAS = [
  {
    id: 'ocean', kind: 'area', under: true, en: 'Oceans', de: 'Ozeane', one: ['Ocean', 'Ozean'], source: 'ne_10m_geography_marine_polys',
    groups: [['ocean', 'world', 'World', 'Welt', `
Pacific Ocean|Pazifischer Ozean|Pacific;Pazifik;Stiller Ozean
Atlantic Ocean|Atlantischer Ozean|Atlantic;Atlantik
Indian Ocean|Indischer Ozean|Indik
Southern Ocean|Südlicher Ozean|Antarctic Ocean;Südpolarmeer;Antarktischer Ozean;Südozean
Arctic Ocean|Arktischer Ozean|Nordpolarmeer;Arktisches Meer`]],
  },
  {
    id: 'sea', kind: 'area', under: true, en: 'Seas, gulfs and straits', de: 'Meere, Golfe und Meeresstraßen', one: ['Sea, gulf or strait', 'Meer, Golf oder Meeresstraße'], source: 'ne_10m_geography_marine_polys',
    groups: [
      ['sea-eu', 'europe', 'Around Europe', 'Um Europa', `
Mediterranean Sea|Mittelmeer|Mediterranean;Mittelländisches Meer|Mediterranean Sea,Adriatic Sea,Aegean Sea,Ionian Sea,Tyrrhenian Sea,Balearic Sea,Ligurian Sea,Alboran Sea,Gulf of Sidra,Gulf of Gabès,Gulf of Lion,Sea of Crete
North Sea|Nordsee
Baltic Sea|Ostsee|Baltisches Meer|Baltic Sea,Gulf of Bothnia,Gulf of Finland,Gulf of Riga
Black Sea|Schwarzes Meer
Norwegian Sea|Europäisches Nordmeer|Nordmeer;Norwegische See
Adriatic Sea|Adria|Adriatisches Meer;Adriatic
Aegean Sea|Ägäis|Ägäisches Meer;Aegean
Tyrrhenian Sea|Tyrrhenisches Meer
Bay of Biscay|Golf von Biskaya|Biskaya
English Channel|Ärmelkanal|The Channel;Channel
Irish Sea|Irische See
Strait of Gibraltar|Straße von Gibraltar`],
      ['sea-as', 'asia', 'Around Asia', 'Um Asien', `
South China Sea|Südchinesisches Meer||South China Sea,Gulf of Tonkin
Arabian Sea|Arabisches Meer||Arabian Sea,Laccadive Sea
Bay of Bengal|Golf von Bengalen|Bengalischer Golf
Sea of Japan|Japanisches Meer|East Sea;Ostmeer
Sea of Okhotsk|Ochotskisches Meer
East China Sea|Ostchinesisches Meer
Yellow Sea|Gelbes Meer||Yellow Sea,Bohai Sea
Red Sea|Rotes Meer||Red Sea,Gulf of Suez
Caspian Sea|Kaspisches Meer
Persian Gulf|Persischer Golf|Arabian Gulf;Arabischer Golf
Gulf of Aden|Golf von Aden
Gulf of Thailand|Golf von Thailand|Golf von Siam
Strait of Malacca|Straße von Malakka|Malakkastraße`],
      ['sea-am', 'namerica', 'Around North America', 'Um Nordamerika', `
Caribbean Sea|Karibisches Meer|Caribbean;Karibik
Gulf of Mexico|Golf von Mexiko|Gulf of America;Golf von Amerika|Gulf of Mexico,Bay of Campeche
Hudson Bay|Hudson Bay|Hudsonbai|Hudson Bay,James Bay
Baffin Bay|Baffin Bay|Baffinbai;Baffin-Bucht;Baffinmeer
Gulf of Alaska|Golf von Alaska
Gulf of California|Golf von Kalifornien|Sea of Cortez`],
      ['sea-w', 'world', 'All over the world', 'Weltweit verstreut', `
Coral Sea|Korallenmeer
Tasman Sea|Tasmansee|Tasmanische See
Bering Sea|Beringmeer||Bering Sea,Gulf of Anadyr
Barents Sea|Barentssee
Gulf of Guinea|Golf von Guinea
Mozambique Channel|Straße von Mosambik|Kanal von Mosambik
Drake Passage|Drakestraße|Drake-Passage|poly -68.5 -56.2 -64 -55.3 -57 -55.5 -54 -60.5 -61 -62.3 -66 -64.3 -73 -62.5 -72 -57.5`],
    ],
  },
  {
    id: 'reg', kind: 'set', en: 'World regions', de: 'Regionen der Welt', one: ['Region', 'Region'],
    groups: [
      ['reg-eu', 'europe', 'Europe', 'Europa', `
Scandinavia|Skandinavien||NO SE DK
Balkans|Balkan|Balkan Peninsula;Balkanhalbinsel|HR BA RS ME XK MK AL BG GR + SI RO TR
Iberian Peninsula|Iberische Halbinsel|Iberia;Iberien|ES PT AD + GI
Baltic states|Baltikum|Baltics;Baltische Staaten|EE LV LT
Benelux|Benelux|Low Countries;Benelux-Länder|BE NL LU`],
      ['reg-as', 'asia', 'Asia', 'Asien', `
East Asia|Ostasien||CN JP KR KP MN TW
Indian subcontinent|Indischer Subkontinent|South Asia;Südasien|IN PK BD NP BT LK + MV AF
Central Asia|Zentralasien|Mittelasien|KZ KG TJ TM UZ + AF
Arabian Peninsula|Arabische Halbinsel|Arabia;Arabien|SA YE OM AE QA BH KW + IQ JO
Indochina|Indochina|Mainland Southeast Asia;Hinterindien|VN LA KH TH MM + MY
Levant|Levante||SY LB JO IL PS + CY
Caucasus|Kaukasus|South Caucasus;Südkaukasus|GE AM AZ`],
      ['reg-af', 'africa', 'Africa', 'Afrika', `
Sahel|Sahelzone|Sahel zone;Sahel|SN MR ML BF NE TD SD + GM NG ER SS CM
Maghreb|Maghreb||MA DZ TN + LY MR EH
Horn of Africa|Horn von Afrika||SO ET ER DJ
East Africa|Ostafrika||KE TZ UG RW BI + SO ET ER DJ SS MW MZ
Southern Africa|Südliches Afrika||ZA NA BW LS SZ ZW + ZM MZ AO MW`],
      ['reg-na', 'namerica', 'Central America', 'Mittelamerika', `
Central America|Zentralamerika|Mittelamerika|GT BZ SV HN NI CR PA
Caribbean|Karibik|West Indies;Westindische Inseln|CU JM HT DO BS KN AG DM LC VC BB GD TT + PR GP MQ`],
      ['reg-sa', 'samerica', 'South America', 'Südamerika', `
Andean states|Andenstaaten|Andean countries;Andenländer|CO EC PE BO + VE CL
Southern Cone|Cono Sur|Südkegel|AR CL UY + PY
The Guianas|Guayanas|Guiana;Guayana|GY SR GF`],
      ['reg-oc', 'oceania', 'Pacific', 'Pazifik', `
Melanesia|Melanesien||PG SB VU FJ + NC
Micronesia|Mikronesien||PW FM MH NR KI + GU MP
Polynesia|Polynesien||WS TO TV + PF CK NU WF AS NZ PN`],
    ],
  },
  {
    id: 'city', kind: 'dots', en: 'Big cities that are not capitals', de: 'Große Städte ohne Hauptstadt-Titel', one: ['City', 'Stadt'], source: 'ne_10m_populated_places',
    groups: [ // the country code stands in the last field, to find the right one of several
      ['city-mid', 'europe', 'Central Europe', 'Mitteleuropa', `
Milan|Mailand|Milano|IT
Munich|München||DE
Hamburg|Hamburg||DE
Cologne|Köln||DE
Frankfurt|Frankfurt|Frankfurt am Main|DE
Venice|Venedig|Venezia|IT
Zurich|Zürich||CH
Geneva|Genf|Genève|CH
Lyon|Lyon||FR
Rotterdam|Rotterdam||NL
Kraków|Krakau|Cracow|PL`],
      ['city-eu', 'europe', 'The rest of Europe', 'Übriges Europa', `
Istanbul|Istanbul|Constantinople;Konstantinopel|TR
Saint Petersburg|Sankt Petersburg|Leningrad|RU
Barcelona|Barcelona||ES
Naples|Neapel|Napoli|IT
Marseille|Marseille||FR
Manchester|Manchester||GB
Edinburgh|Edinburgh|Edinburg|GB
Porto|Porto|Oporto|PT
Odesa|Odessa||UA`],
      ['city-as', 'asia', 'Asia', 'Asien', `
Shanghai|Shanghai|Schanghai|CN
Hong Kong|Hongkong||HK
Guangzhou|Guangzhou|Kanton;Canton|CN
Mumbai|Mumbai|Bombay|IN
Kolkata|Kalkutta|Calcutta|IN
Bengaluru|Bangalore||IN
Karachi|Karatschi||PK
Ho Chi Minh City|Ho-Chi-Minh-Stadt|Saigon|VN
Osaka|Osaka||JP
Busan|Busan|Pusan|KR
Dubai|Dubai||AE
Mecca|Mekka|Makkah|SA
Tel Aviv|Tel Aviv|Tel Aviv-Yafo;Tel Aviv-Jaffa|IL
Novosibirsk|Nowosibirsk||RU
Vladivostok|Wladiwostok||RU`],
      ['city-af', 'africa', 'Africa', 'Afrika', `
Lagos|Lagos||NG
Johannesburg|Johannesburg||ZA
Cape Town|Kapstadt||ZA
Alexandria|Alexandria||EG
Casablanca|Casablanca||MA
Marrakesh|Marrakesch|Marrakech|MA
Abidjan|Abidjan||CI
Dar es Salaam|Daressalam||TZ
Mombasa|Mombasa||KE
Timbuktu|Timbuktu|Tombouctou|ML`],
      ['city-na', 'namerica', 'North America', 'Nordamerika', `
New York|New York|New York City;NYC|US
Los Angeles|Los Angeles|LA|US
Chicago|Chicago||US
Houston|Houston||US
Miami|Miami||US
San Francisco|San Francisco||US
Seattle|Seattle||US
Las Vegas|Las Vegas||US
New Orleans|New Orleans||US
Toronto|Toronto||CA
Montreal|Montreal|Montréal|CA
Vancouver|Vancouver||CA`],
      ['city-sa', 'samerica', 'South America', 'Südamerika', `
São Paulo|São Paulo||BR
Rio de Janeiro|Rio de Janeiro|Rio|BR
Medellín|Medellín||CO
Guayaquil|Guayaquil||EC
Cusco|Cusco|Cuzco|PE`],
      ['city-oc', 'oceania', 'Oceania', 'Ozeanien', `
Sydney|Sydney||AU
Melbourne|Melbourne||AU
Brisbane|Brisbane||AU
Perth|Perth||AU
Auckland|Auckland||NZ`],
    ],
  },
  {
    id: 'range', kind: 'area', en: 'Mountains and deserts', de: 'Gebirge und Wüsten', one: ['Mountains or desert', 'Gebirge oder Wüste'], source: 'ne_50m_geography_regions_polys',
    groups: [
      ['range-eu', 'europe', 'Europe', 'Europa', `
Alps|Alpen|The Alps
Scandinavian Mountains|Skandinavisches Gebirge|Scandes;Skanden
Carpathians|Karpaten|Carpathian Mountains|Carpathian Mountains
Pyrenees|Pyrenäen
Apennines|Apennin|Apennine Mountains;Apenninen|Appennini
Caucasus Mountains|Kaukasus|Caucasus;Großer Kaukasus
Ural Mountains|Ural|Urals;Uralgebirge`],
      ['range-as', 'asia', 'Asia', 'Asien', `
Himalayas|Himalaya|Himalaya
Tibetan Plateau|Hochland von Tibet|Tibet;Tibetisches Hochland;Tibetisches Plateau
Gobi Desert|Gobi|Gobi;Wüste Gobi
Tian Shan|Tian Shan|Tien Shan;Tienschan
Altai Mountains|Altai|Altai;Altaigebirge
Hindu Kush|Hindukusch
Zagros Mountains|Zagrosgebirge|Zagros
Taklamakan Desert|Taklamakan|Taklamakan;Taklamakan-Wüste|Taklamakan
Thar Desert|Thar|Thar;Wüste Thar
Rub' al Khali|Rub al-Chali|Empty Quarter;Leeres Viertel;Rub al Chali`],
      ['range-af', 'africa', 'Africa', 'Afrika', `
Sahara|Sahara
Kalahari Desert|Kalahari|Kalahari
Atlas Mountains|Atlasgebirge|Atlas
Ethiopian Highlands|Hochland von Abessinien|Hochland von Äthiopien;Äthiopisches Hochland;Abyssinian Highlands
Namib Desert|Namib|Namib;Wüste Namib|Namib
Drakensberg|Drakensberge|Drakensberg;Drakensberg Mountains`],
      ['range-na', 'namerica', 'North America', 'Nordamerika', `
Rocky Mountains|Rocky Mountains|Rockies;Felsengebirge
Appalachian Mountains|Appalachen|Appalachians
Sierra Nevada|Sierra Nevada|||-122 35 -117 41
Great Plains|Great Plains|Große Ebenen;Prärie`],
      ['range-sa', 'samerica', 'South America', 'Südamerika', `
Andes|Anden|The Andes
Amazon Basin|Amazonasbecken|Amazonia;Amazonien;Amazonas-Tiefland|Amazon basin
Patagonia|Patagonien
Atacama Desert|Atacama|Atacama;Atacama-Wüste`],
      ['range-oc', 'oceania', 'Oceania', 'Ozeanien', `
Great Dividing Range|Great Dividing Range|Großes Scheidegebirge;Australische Kordillere
Great Victoria Desert|Große Victoria-Wüste|Victoria Desert;Victoriawüste
Southern Alps|Neuseeländische Alpen|Südalpen|Southern Alps/Kā Tiritiri o te Moana`],
    ],
  },
  {
    id: 'river', kind: 'line', lines: true, en: 'Rivers', de: 'Flüsse', one: ['River', 'Fluss'], source: 'ne_50m_rivers_lake_centerlines',
    groups: [
      ['river-eu', 'europe', 'Western and Central Europe', 'West- und Mitteleuropa', `
Danube|Donau||Danube,Donau
Rhine|Rhein||Rhine,Rhein,Rhin,Waal,Nederrijn,Lek
Elbe|Elbe|Labe
Oder|Oder|Odra
Vistula|Weichsel|Wisła
Rhône|Rhone
Loire|Loire
Seine|Seine
Thames|Themse
Tagus|Tajo|Tejo|Tajo,Tejo
Po|Po`],
      ['river-ee', 'europe', 'Eastern Europe', 'Osteuropa', `
Volga|Wolga
Dnieper|Dnepr|Dnipro;Dnjepr|Dnipro,Dnepre`],
      ['river-as', 'asia', 'Asia', 'Asien', `
Yangtze|Jangtsekiang|Jangtse;Yangtse;Chang Jiang;Yangtze River|Yangtze,Chang Jiang,Jinsha,Tongtian,Tuotuo
Yellow River|Gelber Fluss|Huang He;Hwangho;Huanghe|Huang
Mekong|Mekong||Mekong,Lancang,Za
Ganges|Ganges|Ganga
Indus|Indus||Indus,Shiquan
Brahmaputra|Brahmaputra||Brahmaputra,Yarlung,Dihang,Maquan
Euphrates|Euphrat||Euphrates,Al Furat,Firat
Tigris|Tigris||Tigris,Dicle
Ob|Ob
Yenisei|Jenissei|Yenisey|Yenisey,Verkhniy Yenisey
Lena|Lena
Amur|Amur|Heilong Jiang|Amur,Heilong Jiang`],
      ['river-af', 'africa', 'Africa', 'Afrika', `
Nile|Nil|White Nile;Weißer Nil|Nile,White Nile,Bahr el Jebel,El Bahr el Abyad,Blue Nile,El Bahr el Azraq,Abay,Albert Nile,Victoria Nile,Rosetta Branch,Damietta Branch
Congo|Kongo|Zaire|Congo,Lualaba
Niger|Niger
Zambezi|Sambesi`],
      ['river-na', 'namerica', 'North America', 'Nordamerika', `
Mississippi|Mississippi
Missouri|Missouri
Colorado|Colorado|Colorado River||-115.5 30 -104 41
Rio Grande|Rio Grande|Río Bravo||-108 25 -96 39
Mackenzie|Mackenzie|Mackenzie River
Yukon|Yukon|Yukon River
Saint Lawrence|Sankt-Lorenz-Strom|St. Lawrence River;Saint Lawrence River|St. Lawrence`],
      ['river-sa', 'samerica', 'South America', 'Südamerika', `
Amazon|Amazonas|Amazon River|Amazonas,Marañón
Paraná|Paraná
Orinoco|Orinoco|Orinoko`],
      ['river-oc', 'oceania', 'Australia', 'Australien', `
Murray|Murray|Murray River
Darling|Darling|Darling River|Darling,Barwon`],
    ],
  },
  {
    id: 'isl', kind: 'area', en: 'Islands and peninsulas', de: 'Inseln und Halbinseln', one: ['Island or peninsula', 'Insel oder Halbinsel'], source: 'ne_50m_geography_regions_polys',
    groups: [
      ['isl-eu', 'europe', 'Europe', 'Europa', `
Great Britain|Großbritannien
Sicily|Sizilien
Sardinia|Sardinien
Corsica|Korsika
Crete|Kreta||land 24.9 35.2
Balearic Islands|Balearen|Balearische Inseln;Balearics
Crimea|Krim|Crimean Peninsula;Halbinsel Krim|Crimean Peninsula
Jutland|Jütland
Kola Peninsula|Kola|Halbinsel Kola|Kola
Novaya Zemlya|Nowaja Semlja
Svalbard|Spitzbergen|Spitsbergen;Svalbard`],
      ['isl-as', 'asia', 'Asia', 'Asien', `
Sumatra|Sumatra
Borneo|Borneo|Kalimantan
Java|Java|Jawa
Sulawesi|Sulawesi|Celebes
Luzon|Luzon
Mindanao|Mindanao
Honshu|Honshū
Hokkaido|Hokkaidō||Hokkaidō
Hainan|Hainan||Hainan Island
Sakhalin|Sachalin
Anatolia|Anatolien|Asia Minor;Kleinasien
Korean Peninsula|Koreanische Halbinsel|Korea
Malay Peninsula|Malaiische Halbinsel|Malakka
Kamchatka|Kamtschatka|Kamchatka Peninsula|Kamchatka Peninsula`],
      ['isl-af', 'africa', 'Around Africa', 'Um Afrika', `
Canary Islands|Kanarische Inseln|Kanaren;Canaries
Madeira|Madeira||land -16.95 32.75
Zanzibar|Sansibar||land 39.35 -6.15
Sinai|Sinai|Sinai Peninsula;Sinai-Halbinsel|poly 32.55 29.95 32.35 30.5 32.3 31.25 33.2 31.1 34.2 31.3 34.9 29.5 34.45 28 34.25 27.75 33.2 28.55`],
      ['isl-na', 'namerica', 'North America', 'Nordamerika', `
Greenland|Grönland
Baffin Island|Baffininsel|Baffin-Insel;Baffinland
Ellesmere Island|Ellesmere-Insel|Ellesmere
Victoria Island|Victoria-Insel|Victoria
Newfoundland|Neufundland
Vancouver Island|Vancouver Island|Vancouver-Insel
Hispaniola|Hispaniola
Florida|Florida
Yucatán|Yucatán|Yucatan Peninsula;Halbinsel Yucatán|Yucatan Peninsula
Baja California|Niederkalifornien|Baja California Peninsula|Baja California Peninsula`],
      ['isl-sa', 'samerica', 'South America', 'Südamerika', `
Tierra del Fuego|Feuerland
Galápagos Islands|Galápagos-Inseln|Galapagos|land -91.1 -0.5 -90.35 -0.63 -90.75 -0.25 -91.5 -0.4 -89.45 -0.82
Falkland Islands|Falklandinseln|Malvinas;Malwinen;Falklands`],
      ['isl-oc', 'oceania', 'Oceania', 'Ozeanien', `
New Guinea|Neuguinea
Tasmania|Tasmanien||Mainland Tasmania
North Island|Nordinsel
South Island|Südinsel`],
    ],
  },
  {
    id: 'lake', kind: 'area', tone: 'water', en: 'Lakes', de: 'Seen', one: ['Lake', 'See'], source: 'ne_50m_lakes',
    groups: [
      ['lake-eu', 'europe', 'Europe', 'Europa', `
Lake Constance|Bodensee||Constance
Lake Geneva|Genfersee|Lac Léman;Genfer See|Geneva
Lake Balaton|Plattensee|Balaton|Balaton
Vänern|Vänern|Vänersee
Lake Peipus|Peipussee|Peipsi|Peipus,Pihkva
Lake Ladoga|Ladogasee||Ladoga
Lake Onega|Onegasee||Onega`],
      ['lake-as', 'asia', 'Asia', 'Asien', `
Lake Baikal|Baikalsee||Baikal
Aral Sea|Aralsee||North Aral Sea,South Aral Sea,Barsakelmes
Lake Balkhash|Balchaschsee|Balkaschsee;Balchasch|Balkhash
Issyk-Kul|Yssykköl|Issyk Kul;Issyk-Köl;Ysyk-Köl
Lake Van|Vansee||Van
Lake Urmia|Urmiasee||Urmia
Dead Sea|Totes Meer
Tonlé Sap|Tonle Sap
Qinghai Lake|Qinghai-See|Koko Nor|Qinghai`],
      ['lake-af', 'africa', 'Africa', 'Afrika', `
Lake Victoria|Victoriasee|Nyanza|Nyanza
Lake Tanganyika|Tanganjikasee||Tanganyika
Lake Malawi|Malawisee|Lake Nyasa;Njassasee|Malawi
Lake Chad|Tschadsee||Chad
Lake Turkana|Turkana-See|Lake Rudolf;Rudolfsee|Turkana
Lake Albert|Albertsee||Albert
Lake Tana|Tanasee||Tana
Lake Volta|Volta-Stausee|Voltasee|Volta
Lake Nasser|Nassersee||Nasser
Lake Kariba|Karibasee|Kariba-Stausee|Kariba`],
      ['lake-na', 'namerica', 'North America', 'Nordamerika', `
Lake Superior|Oberer See||Superior
Lake Michigan|Michigansee||Michigan
Lake Huron|Huronsee||Huron
Lake Erie|Eriesee||Erie
Lake Ontario|Ontariosee||Ontario
Great Bear Lake|Großer Bärensee||Great Bear
Great Slave Lake|Großer Sklavensee||Great Slave
Lake Winnipeg|Winnipegsee||Winnipeg
Great Salt Lake|Großer Salzsee||Great Salt
Lake Nicaragua|Nicaraguasee|Cocibolca|Nicaragua`],
      ['lake-sm', 'world', 'South America and Oceania', 'Südamerika und Ozeanien', `
Lake Titicaca|Titicacasee||Titicaca
Lake Eyre|Lake Eyre|Eyresee;Kati Thanda|Eyre North,Eyre South`],
    ],
  },
  { // the shapes of these are part of the maps; the code stands in the last field
    id: 'terr', kind: 'terr', en: 'Territories', de: 'Überseegebiete und Ähnliches', one: ['Territory', 'Gebiet'],
    groups: [
      ['terr-eu', 'europe', 'Europe', 'Europa', `
Faroe Islands|Färöer|Faroes;Färöer-Inseln|FO
Åland|Åland|Åland Islands;Ålandinseln|AX
Isle of Man|Isle of Man|Insel Man|IM
Guernsey|Guernsey||GG
Jersey|Jersey||JE
Gibraltar|Gibraltar||GI`],
      ['terr-na', 'namerica', 'North America', 'Nordamerika', `
Greenland|Grönland||GL
Bermuda|Bermuda|Bermudas;Bermuda-Inseln|BM
Puerto Rico|Puerto Rico||PR
Saint Pierre and Miquelon|Saint-Pierre und Miquelon|St. Pierre und Miquelon;Saint Pierre;St. Pierre|PM
Turks and Caicos Islands|Turks- und Caicosinseln|Turks and Caicos|TC
Cayman Islands|Cayman Islands|Kaimaninseln;Caymaninseln|KY`],
      ['terr-ca', 'namerica', 'The small Caribbean ones', 'Die kleinen in der Karibik', `
US Virgin Islands|Amerikanische Jungferninseln|United States Virgin Islands|VI
British Virgin Islands|Britische Jungferninseln||VG
Anguilla|Anguilla||AI
Sint Maarten|Sint Maarten||SX
Montserrat|Montserrat||MS
Guadeloupe|Guadeloupe||GP
Martinique|Martinique||MQ
Curaçao|Curaçao||CW
Aruba|Aruba||AW`],
      ['terr-sa', 'samerica', 'South America', 'Südamerika', `
French Guiana|Französisch-Guayana|French Guyana|GF
Falkland Islands|Falklandinseln|Malvinas;Malwinen;Falklands|FK
South Georgia|Südgeorgien|South Georgia and the South Sandwich Islands;Südgeorgien und die Südlichen Sandwichinseln|GS`],
      ['terr-af', 'africa', 'Africa', 'Afrika', `
Western Sahara|Westsahara||EH
Réunion|Réunion|La Réunion|RE
Mayotte|Mayotte||YT
Saint Helena|St. Helena||SH`],
      ['terr-as', 'asia', 'Asia', 'Asien', `
Hong Kong|Hongkong||HK
Macau|Macau|Macao|MO`],
      ['terr-oc', 'oceania', 'Pacific', 'Pazifik', `
New Caledonia|Neukaledonien||NC
French Polynesia|Französisch-Polynesien|Tahiti|PF
Guam|Guam||GU
Northern Mariana Islands|Nördliche Marianen|Northern Marianas|MP
American Samoa|Amerikanisch-Samoa||AS
Cook Islands|Cookinseln||CK
Niue|Niue||NU
Wallis and Futuna|Wallis und Futuna|Wallis|WF
Norfolk Island|Norfolkinsel||NF`],
    ],
  },
];

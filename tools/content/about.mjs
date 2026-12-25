// Languages, currencies and memberships of the 197 countries. Neighbours and population are worked out by
// build-about.mjs; check-about.mjs compares all of it with Wikidata.
//
// Country line:  code  languages  currencies
//   languages: official ones, or the usual one where no law names any. "*" = working language.
//   "+8" = that many more official languages that are not shown.
export const FACTS = `
AL sq ALL
AD ca EUR
AT de EUR
BY be,ru BYN
BE nl,fr,de EUR
BA bs,hr,sr BAM
BG bg EUR
HR hr EUR
CY el,tr EUR
CZ cs CZK
DK da DKK
EE et EUR
FI fi,sv EUR
FR fr EUR
DE de EUR
GR el EUR
HU hu HUF
IS is ISK
IE ga,en EUR
IT it EUR
XK sq,sr EUR
LV lv EUR
LI de CHF
LT lt EUR
LU lb,fr,de EUR
MT mt,en EUR
MD ro MDL
MC fr EUR
ME cnr EUR
NL nl EUR
MK mk,sq MKD
NO no NOK
PL pl PLN
PT pt EUR
RO ro RON
RU ru RUB
SM it EUR
RS sr RSD
SK sk EUR
SI sl EUR
ES es EUR
SE sv SEK
CH de,fr,it,rm CHF
UA uk UAH
GB en GBP
VA it,la EUR
TR tr TRY
AF ps,prs AFN
AM hy AMD
AZ az AZN
BH ar BHD
BD bn BDT
BT dz BTN
BN ms BND
KH km KHR
CN zh CNY
GE ka GEL
IN hi,en INR
ID id IDR
IR fa IRR
IQ ar,ku IQD
IL he ILS
JP ja JPY
JO ar JOD
KZ kk,ru KZT
KW ar KWD
KG ky,ru KGS
LA lo LAK
LB ar LBP
MY ms MYR
MV dv MVR
MN mn MNT
MM my MMK
NP ne NPR
KP ko KPW
OM ar OMR
PK ur,en PKR
PS ar ILS
PH fil,en PHP
QA ar QAR
SA ar SAR
SG en,ms,zh,ta SGD
KR ko KRW
LK si,ta LKR
SY ar SYP
TW zh TWD
TJ tg TJS
TH th THB
TL pt,tet USD
TM tk TMT
AE ar AED
UZ uz UZS
VN vi VND
YE ar YER
DZ ar,ber DZD
AO pt AOA
BJ fr XOF
BW en,tn BWP
BF mos,dyu,ff,bib,fr* XOF
BI rn,fr,en BIF
CM fr,en XAF
CV pt CVE
CF fr,sg XAF
TD fr,ar XAF
KM ar,fr,zdj KMF
CG fr XAF
CD fr CDF
CI fr XOF
DJ fr,ar DJF
EG ar EGP
GQ es,fr,pt XAF
ER ti,ar,en ERN
SZ en,ss SZL
ET am,om,ti,so,aa ETB
GA fr XAF
GM en GMD
GH en GHS
GN fr GNF
GW pt XOF
KE sw,en KES
LS st,en LSL
LR en LRD
LY ar LYD
MG mg,fr MGA
MW en,ny MWK
ML bm,ff,fr* XOF
MR ar MRU
MU en,fr MUR
MA ar,ber MAD
MZ pt MZN
NA en NAD
NE ha,fr*,en* XOF
NG en NGN
RW rw,en,fr,sw RWF
ST pt STN
SN fr XOF
SC crs,en,fr SCR
SL en SLE
SO so,ar SOS
ZA zu,xh,af,en,+8 ZAR
SS en SSP
SD ar,en SDG
TZ sw,en TZS
TG fr XOF
TN ar TND
UG en,sw UGX
ZM en ZMW
ZW en,sn,nd,+13 ZWG,USD
AG en XCD
BS en BSD
BB en BBD
BZ en BZD
CA en,fr CAD
CR es CRC
CU es CUP
DM en XCD
DO es DOP
SV es USD
GD en XCD
GT es GTQ
HT fr,ht HTG
HN es HNL
JM en JMD
MX es MXN
NI es NIO
PA es PAB,USD
KN en XCD
LC en XCD
VC en XCD
TT en TTD
US en USD
AR es ARS
BO es,qu,ay,gn,+33 BOB
BR pt BRL
CL es CLP
CO es COP
EC es USD
GY en GYD
PY es,gn PYG
PE es,qu,ay PEN
SR nl SRD
UY es UYU
VE es VES
AU en AUD
FJ en,fj,hif FJD
KI en,gil AUD
MH mh,en USD
FM en USD
NR en,na AUD
NZ en,mi NZD
PW en,pau USD
PG en,tpi,ho PGK
WS sm,en WST
SB en SBD
TO to,en TOP
TV tvl,en AUD
VU bi,en,fr VUV`;

// code | English | Deutsch | other accepted names
export const LANGUAGES = `
aa|Afar|Afar
af|Afrikaans|Afrikaans
am|Amharic|Amharisch
ar|Arabic|Arabisch
ay|Aymara|Aymara
az|Azerbaijani|Aserbaidschanisch|Azeri;Aseri
be|Belarusian|Belarussisch|Weißrussisch
ber|Tamazight|Tamazight|Berber;Berberisch;Amazigh
bg|Bulgarian|Bulgarisch
bi|Bislama|Bislama
bm|Bambara|Bambara
bib|Bissa|Bissa
bn|Bengali|Bengalisch|Bangla
bs|Bosnian|Bosnisch
ca|Catalan|Katalanisch
cnr|Montenegrin|Montenegrinisch|Serbian;Serbisch
crs|Seychellois Creole|Seychellenkreol|Creole;Kreolisch
cs|Czech|Tschechisch
da|Danish|Dänisch
de|German|Deutsch
dv|Dhivehi|Dhivehi|Maldivian;Maledivisch;Divehi
dyu|Dioula|Dioula|Jula;Dyula
dz|Dzongkha|Dzongkha|Bhutanese
el|Greek|Griechisch
en|English|Englisch
es|Spanish|Spanisch
et|Estonian|Estnisch
fa|Persian|Persisch|Farsi
ff|Fula|Fulfulde|Fulani;Ful
fi|Finnish|Finnisch
fil|Filipino|Filipino|Tagalog
fj|Fijian|Fidschi|Fidschianisch
fr|French|Französisch
ga|Irish|Irisch|Gaelic;Gälisch
gil|Gilbertese|Kiribatisch|Gilbertesisch
gn|Guaraní|Guaraní
ha|Hausa|Hausa
he|Hebrew|Hebräisch|Ivrit
hi|Hindi|Hindi
hif|Fiji Hindi|Fidschi-Hindi
ho|Hiri Motu|Hiri Motu
hr|Croatian|Kroatisch
ht|Haitian Creole|Haitianisch|Creole;Kreolisch;Haitianisches Kreol
hu|Hungarian|Ungarisch
hy|Armenian|Armenisch
id|Indonesian|Indonesisch|Bahasa Indonesia
is|Icelandic|Isländisch
it|Italian|Italienisch
ja|Japanese|Japanisch
ka|Georgian|Georgisch
kk|Kazakh|Kasachisch
km|Khmer|Khmer|Cambodian;Kambodschanisch
ko|Korean|Koreanisch
ku|Kurdish|Kurdisch
ky|Kyrgyz|Kirgisisch
la|Latin|Latein|Lateinisch
lb|Luxembourgish|Luxemburgisch
lo|Lao|Laotisch|Laotian
lt|Lithuanian|Litauisch
lv|Latvian|Lettisch
mg|Malagasy|Madagassisch|Malagasy
mh|Marshallese|Marshallesisch
mi|Māori|Maori
mk|Macedonian|Mazedonisch
mn|Mongolian|Mongolisch
mos|Mooré|Mooré|Mossi
ms|Malay|Malaiisch
mt|Maltese|Maltesisch
my|Burmese|Birmanisch|Burmesisch
na|Nauruan|Nauruisch
nd|Ndebele|Ndebele
ne|Nepali|Nepali|Nepalesisch;Nepalese
nl|Dutch|Niederländisch|Holländisch;Flemish;Flämisch
no|Norwegian|Norwegisch
ny|Chichewa|Chichewa|Nyanja
om|Oromo|Oromo
pau|Palauan|Palauisch
pl|Polish|Polnisch
prs|Dari|Dari|Persian;Persisch
ps|Pashto|Paschtu|Paschto
pt|Portuguese|Portugiesisch
qu|Quechua|Quechua
rm|Romansh|Rätoromanisch
rn|Kirundi|Kirundi
ro|Romanian|Rumänisch|Moldovan;Moldauisch
ru|Russian|Russisch
rw|Kinyarwanda|Kinyarwanda
sg|Sango|Sango
si|Sinhala|Singhalesisch|Sinhalese
sk|Slovak|Slowakisch
sl|Slovene|Slowenisch|Slovenian
sm|Samoan|Samoanisch
sn|Shona|Shona
so|Somali|Somali
sq|Albanian|Albanisch
sr|Serbian|Serbisch
ss|Swazi|Swazi|Siswati
st|Sesotho|Sesotho|Sotho
sv|Swedish|Schwedisch
sw|Swahili|Suaheli|Kiswahili
ta|Tamil|Tamil|Tamilisch
tet|Tetum|Tetum
tg|Tajik|Tadschikisch
th|Thai|Thai|Thailändisch
ti|Tigrinya|Tigrinya
tk|Turkmen|Turkmenisch
tn|Setswana|Setswana|Tswana
to|Tongan|Tongaisch
tpi|Tok Pisin|Tok Pisin
tr|Turkish|Türkisch
tvl|Tuvaluan|Tuvaluisch
uk|Ukrainian|Ukrainisch
ur|Urdu|Urdu
uz|Uzbek|Usbekisch
vi|Vietnamese|Vietnamesisch
xh|Xhosa|Xhosa
zdj|Comorian|Komorisch
zh|Chinese|Chinesisch|Mandarin
zu|Zulu|Zulu|isiZulu`;

// code | English | Deutsch | other accepted names. The last word alone is accepted as well ("dollar", "Krone").
export const CURRENCIES = `
AED|UAE dirham|VAE-Dirham|Dirham
AFN|Afghani|Afghani
ALL|Albanian lek|Albanischer Lek
AMD|Armenian dram|Armenischer Dram
AOA|Angolan kwanza|Angolanischer Kwanza
ARS|Argentine peso|Argentinischer Peso
AUD|Australian dollar|Australischer Dollar
AZN|Azerbaijani manat|Aserbaidschan-Manat|Manat
BAM|Convertible mark|Konvertible Mark
BBD|Barbados dollar|Barbados-Dollar|Dollar
BDT|Bangladeshi taka|Bangladeschischer Taka
BHD|Bahraini dinar|Bahrain-Dinar|Dinar
BIF|Burundian franc|Burundi-Franc|Franc;Franken
BND|Brunei dollar|Brunei-Dollar|Dollar
BOB|Boliviano|Boliviano
BRL|Brazilian real|Brasilianischer Real
BSD|Bahamian dollar|Bahama-Dollar|Dollar
BTN|Bhutanese ngultrum|Bhutanischer Ngultrum
BWP|Botswana pula|Botswanischer Pula
BYN|Belarusian rouble|Belarussischer Rubel|ruble
BZD|Belize dollar|Belize-Dollar|Dollar
CAD|Canadian dollar|Kanadischer Dollar
CDF|Congolese franc|Kongo-Franc|Franc;Franken
CHF|Swiss franc|Schweizer Franken
CLP|Chilean peso|Chilenischer Peso
CNY|Yuan (renminbi)|Yuan (Renminbi)|Yuan;Renminbi
COP|Colombian peso|Kolumbianischer Peso
CRC|Costa Rican colón|Costa-Rica-Colón|Colón
CUP|Cuban peso|Kubanischer Peso
CVE|Cape Verdean escudo|Kap-Verde-Escudo|Escudo
CZK|Czech koruna|Tschechische Krone|crown
DJF|Djiboutian franc|Dschibuti-Franc|Franc;Franken
DKK|Danish krone|Dänische Krone|crown
DOP|Dominican peso|Dominikanischer Peso
DZD|Algerian dinar|Algerischer Dinar
EGP|Egyptian pound|Ägyptisches Pfund
ERN|Eritrean nakfa|Eritreischer Nakfa
ETB|Ethiopian birr|Äthiopischer Birr
EUR|Euro|Euro
FJD|Fiji dollar|Fidschi-Dollar|Dollar
GBP|Pound sterling|Pfund Sterling|pound;Pfund;British pound
GEL|Georgian lari|Georgischer Lari
GHS|Ghanaian cedi|Ghanaischer Cedi
GMD|Gambian dalasi|Gambischer Dalasi
GNF|Guinean franc|Guinea-Franc|Franc;Franken
GTQ|Guatemalan quetzal|Guatemaltekischer Quetzal
GYD|Guyanese dollar|Guyana-Dollar|Dollar
HNL|Honduran lempira|Honduranische Lempira
HTG|Haitian gourde|Haitianische Gourde
HUF|Hungarian forint|Ungarischer Forint
IDR|Indonesian rupiah|Indonesische Rupiah
ILS|Israeli shekel|Israelischer Schekel|New shekel;Neuer Schekel
INR|Indian rupee|Indische Rupie
IQD|Iraqi dinar|Irakischer Dinar
IRR|Iranian rial|Iranischer Rial|Toman
ISK|Icelandic króna|Isländische Krone|crown
JMD|Jamaican dollar|Jamaika-Dollar|Dollar
JOD|Jordanian dinar|Jordanischer Dinar
JPY|Japanese yen|Japanischer Yen
KES|Kenyan shilling|Kenia-Schilling|Schilling
KGS|Kyrgyz som|Kirgisischer Som
KHR|Cambodian riel|Kambodschanischer Riel
KMF|Comorian franc|Komoren-Franc|Franc;Franken
KPW|North Korean won|Nordkoreanischer Won
KRW|South Korean won|Südkoreanischer Won
KWD|Kuwaiti dinar|Kuwait-Dinar|Dinar
KZT|Kazakh tenge|Kasachischer Tenge
LAK|Lao kip|Laotischer Kip
LBP|Lebanese pound|Libanesisches Pfund|Lira
LKR|Sri Lankan rupee|Sri-Lanka-Rupie|Rupie
LRD|Liberian dollar|Liberianischer Dollar
LSL|Lesotho loti|Lesothischer Loti|Maloti
LYD|Libyan dinar|Libyscher Dinar
MAD|Moroccan dirham|Marokkanischer Dirham
MDL|Moldovan leu|Moldauischer Leu
MGA|Malagasy ariary|Madagassischer Ariary
MKD|Macedonian denar|Mazedonischer Denar
MMK|Burmese kyat|Birmanischer Kyat
MNT|Mongolian tögrög|Mongolischer Tögrög|Tugrik
MRU|Mauritanian ouguiya|Mauretanischer Ouguiya
MUR|Mauritian rupee|Mauritius-Rupie|Rupie
MVR|Maldivian rufiyaa|Maledivische Rufiyaa
MWK|Malawian kwacha|Malawi-Kwacha|Kwacha
MXN|Mexican peso|Mexikanischer Peso
MYR|Malaysian ringgit|Malaysischer Ringgit
MZN|Mozambican metical|Mosambikanischer Metical
NAD|Namibian dollar|Namibia-Dollar|Dollar
NGN|Nigerian naira|Nigerianischer Naira
NIO|Nicaraguan córdoba|Nicaraguanischer Córdoba
NOK|Norwegian krone|Norwegische Krone|crown
NPR|Nepalese rupee|Nepalesische Rupie
NZD|New Zealand dollar|Neuseeland-Dollar|Dollar
OMR|Omani rial|Omanischer Rial
PAB|Panamanian balboa|Panamaischer Balboa
PEN|Peruvian sol|Peruanischer Sol
PGK|Papua New Guinean kina|Papua-neuguineischer Kina
PHP|Philippine peso|Philippinischer Peso
PKR|Pakistani rupee|Pakistanische Rupie
PLN|Polish zloty|Polnischer Zloty|Złoty
PYG|Paraguayan guaraní|Paraguayischer Guaraní
QAR|Qatari riyal|Katar-Riyal|Riyal;Rial
RON|Romanian leu|Rumänischer Leu
RSD|Serbian dinar|Serbischer Dinar
RUB|Russian rouble|Russischer Rubel|ruble
RWF|Rwandan franc|Ruanda-Franc|Franc;Franken
SAR|Saudi riyal|Saudi-Riyal|Riyal;Rial
SBD|Solomon Islands dollar|Salomonen-Dollar|Dollar
SCR|Seychellois rupee|Seychellen-Rupie|Rupie
SDG|Sudanese pound|Sudanesisches Pfund
SEK|Swedish krona|Schwedische Krone|crown
SGD|Singapore dollar|Singapur-Dollar|Dollar
SLE|Sierra Leonean leone|Sierra-leonischer Leone
SOS|Somali shilling|Somalia-Schilling|Schilling
SRD|Surinamese dollar|Suriname-Dollar|Dollar
SSP|South Sudanese pound|Südsudanesisches Pfund
STN|São Tomé dobra|São-toméischer Dobra
SYP|Syrian pound|Syrisches Pfund|Lira
SZL|Swazi lilangeni|Swasiländischer Lilangeni|Emalangeni
THB|Thai baht|Thailändischer Baht
TJS|Tajik somoni|Tadschikischer Somoni
TMT|Turkmen manat|Turkmenistan-Manat|Manat
TND|Tunisian dinar|Tunesischer Dinar
TOP|Tongan paʻanga|Tongaischer Paʻanga
TRY|Turkish lira|Türkische Lira
TTD|Trinidad and Tobago dollar|Trinidad-und-Tobago-Dollar|Dollar
TWD|New Taiwan dollar|Neuer Taiwan-Dollar|Dollar
TZS|Tanzanian shilling|Tansania-Schilling|Schilling
UAH|Ukrainian hryvnia|Ukrainische Hrywnja|Griwna;Hrywna
UGX|Ugandan shilling|Uganda-Schilling|Schilling
USD|US dollar|US-Dollar|Dollar
UYU|Uruguayan peso|Uruguayischer Peso
UZS|Uzbek sum|Usbekischer Soʻm|som;Sum
VES|Venezuelan bolívar|Venezolanischer Bolívar
VND|Vietnamese dong|Vietnamesischer Dong
VUV|Vanuatu vatu|Vanuatuischer Vatu
WST|Samoan tala|Samoanischer Tala
XAF|Central African CFA franc|Zentralafrikanischer CFA-Franc|CFA franc;CFA-Franc;Franc;Franken
XCD|East Caribbean dollar|Ostkaribischer Dollar
XOF|West African CFA franc|Westafrikanischer CFA-Franc|CFA franc;CFA-Franc;Franc;Franken
YER|Yemeni rial|Jemen-Rial|Rial
ZAR|South African rand|Südafrikanischer Rand
ZMW|Zambian kwacha|Sambischer Kwacha
ZWG|Zimbabwe Gold (ZiG)|Simbabwe-Gold (ZiG)|ZiG;Zimbabwe Gold;Simbabwe-Gold`;

export const EU = 'AT BE BG HR CY CZ DK EE FI FR DE GR HU IE IT LV LT LU MT NL PL PT RO SK SI ES SE'.split(' ');
export const NATO = 'AL BE BG CA HR CZ DK EE FI FR DE GR HU IS IT LV LT LU ME NL MK NO PL PT RO SK SI ES SE TR GB US'.split(' ');
export const EURO = 'AT BE BG HR CY EE FI FR DE GR IE IT LV LT LU MT NL PT SK SI ES'.split(' ');

// Borders that exist only through a far-off territory, only by one side's claim, or for a few metres: neither
// expected nor offered as an answer
export const UNCLEAR_BORDERS = 'ES-MA BR-FR FR-SR CA-DK FR-NL AF-IN MA-MR BW-ZM'.split(' ');
// Israel and Syria meet at the Golan Heights, which the map keeps apart from both
export const MORE_BORDERS = ['IL-SY'];

// Inhabitants in millions around 2025, after the United Nations' World Population Prospects 2024
export const POPULATION = `IN 1464 CN 1416 US 347 ID 286 PK 255 NG 238 BR 213 BD 176 RU 144 ET 135 MX 132 JP 123 EG 118 PH 117 CD 113 VN 102 IR 92 TR 88 DE 84
TH 72 TZ 71 GB 70 FR 67 ZA 65 IT 59 KE 58 MM 55 CO 53 KR 52 SD 52 UG 51 ES 48 DZ 47 IQ 47 AR 46 AF 44 YE 42 CA 40 AO 39 UA 39 MA 38 PL 38 UZ 37 MY 36 MZ 36 GH 35
PE 35 SA 35 MG 33 CI 33 CM 30 NP 30 VE 28 NE 28 AU 27 KP 27 SY 26 ML 25 BF 24 LK 23 TW 23 MW 22 ZM 22 TD 21 KZ 21 CL 20 SO 20 SN 19 RO 19 GT 19 NL 18 EC 18 KH 18
ZW 17 GN 15 BJ 15 RW 15 BI 14 BO 13 TN 12 SS 12 HT 12 BE 12 DO 11.5 JO 11.5 AE 11 HN 11 CU 11 TJ 11 PG 11 SE 11 CZ 11 PT 10 AZ 10 GR 10 TG 10 HU 10 IL 9.5 AT 9.1 BY 9
CH 9 SL 8.8 LA 7.9 TM 7.6 LY 7.5 KG 7.3 PY 7 NI 7 BG 6.7 RS 6.7 SV 6.4 CG 6.5 DK 6 SG 5.9 LB 5.8 LR 5.7 FI 5.6 NO 5.6 PS 5.6 CF 5.5 OM 5.5 SK 5.5 MR 5.3 IE 5.3 NZ 5.3
CR 5.2 KW 5 PA 4.6 HR 3.8 GE 3.8 ER 3.6 MN 3.5 UY 3.4 BA 3.1 QA 3.1 MD 3 NA 3.1 AM 3 LT 2.8 JM 2.8 GM 2.8 AL 2.8 GA 2.6 BW 2.6 LS 2.4 GW 2.2 SI 2.1 GQ 1.9 LV 1.9
MK 1.8 XK 1.6 BH 1.6 TL 1.4 TT 1.5 CY 1.4 EE 1.3 MU 1.3 SZ 1.3 DJ 1.2 FJ 0.93 KM 0.88 GY 0.84 SB 0.84 BT 0.8 LU 0.68 SR 0.64 ME 0.63 MT 0.55 MV 0.53 CV 0.53 BN 0.47
BZ 0.42 BS 0.4 IS 0.4 VU 0.34 BB 0.28 ST 0.24 WS 0.22 LC 0.18 KI 0.14 SC 0.13 GD 0.12 FM 0.11 TO 0.1 VC 0.1 AG 0.094 AD 0.083 DM 0.066 KN 0.047 LI 0.04 MC 0.038
MH 0.036 SM 0.034 PW 0.018 NR 0.012 TV 0.0095 VA 0.0009`;

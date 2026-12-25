// Memory hints for places, capitals and flags. build-hooks.mjs turns them into docs/data/hooks.json.
//
// Countries: a line with the code, then up to three lines "p" place, "c" capital, "f" flag, each "English | Deutsch".
// The two languages don't have to say the same: a play on words works in one of them only.
export const COUNTRIES = `
SE
p The middle one of Scandinavia, between Norway and Finland. | Die Mitte von Skandinavien, zwischen Norwegen und Finnland.
c Stockholm is spread over 14 islands. | Stockholm verteilt sich auf 14 Inseln.
f A yellow cross on blue, the colours of IKEA. | Gelbes Kreuz auf Blau, die Farben von IKEA.
DK
p The peninsula on top of Germany, plus the islands towards Sweden. | Die Halbinsel oben auf Deutschland und die Inseln Richtung Schweden.
c København means "merchants' harbour". It lies in the far east, across from Sweden. | København heißt „Hafen der Kaufleute“. Es liegt ganz im Osten, gegenüber von Schweden.
f A white cross on red: the model for all other Nordic flags. | Weißes Kreuz auf Rot: das Vorbild für alle anderen nordischen Flaggen.
FI
p Between Sweden and Russia, full of lakes. | Zwischen Schweden und Russland, voller Seen.
c On the south coast, right across the water from Tallinn. | An der Südküste, genau gegenüber von Tallinn.
f White like snow, with a cross as blue as the lakes. | Weiß wie Schnee, mit einem Kreuz so blau wie die Seen.
NO
p The long, jagged western side of Scandinavia. | Die lange, zerfranste Westseite von Skandinavien.
c Oslo lies in the far south, at the end of a long fjord. | Oslo liegt weit im Süden, am Ende eines langen Fjords.
f Denmark's flag with a blue cross inside the white one. | Die dänische Flagge mit einem blauen Kreuz im weißen.
LT
p The southernmost of the three Baltic states. | Der südlichste der drei baltischen Staaten.
c Vilnius lies inland, close to Belarus. | Vilnius liegt im Landesinneren, nahe an Belarus.
f Yellow, green, red: sun, forests and blood. | Gelb, Grün, Rot: Sonne, Wälder und Blut.
LV
p The middle one of the three Baltic states. | Der mittlere der drei baltischen Staaten.
c Riga lies on the Gulf of Riga. | Riga liegt an der Rigaer Bucht.
f A legend: a white sheet, stained dark red by a wounded chief. | Eine Legende: ein weißes Tuch, dunkelrot vom Blut eines verwundeten Anführers.
EE
p The northernmost of the three Baltic states, across from Finland. | Der nördlichste der drei baltischen Staaten, gegenüber von Finnland.
c Tallinn is usually explained as "Danish town". | Tallinn wird meist als „dänische Stadt“ erklärt.
f Blue, black, white: sky, earth and snow. | Blau, Schwarz, Weiß: Himmel, Erde und Schnee.
IS
p All alone in the far north-west, just below the Arctic Circle. | Ganz allein weit im Nordwesten, knapp unter dem Polarkreis.
c Reykjavík means "smoky bay", after the steam of its hot springs. | Reykjavík heißt „Rauchbucht“, nach dem Dampf der heißen Quellen.
f Norway's flag with red and blue swapped. | Die norwegische Flagge, nur Rot und Blau vertauscht.

DE
p In the middle of Europe, with nine neighbours. | Mitten in Europa, mit neun Nachbarn.
c Berlin lies in the north-east, not far from Poland. | Berlin liegt im Nordosten, nicht weit von Polen.
f Black, red, gold, lying on top of each other. In Belgium they stand. | Schwarz, Rot, Gold, liegend. In Belgien stehen die Streifen.
FR
p The French call their country "the hexagon": three sides on the sea, three on land. | Die Franzosen nennen ihr Land „das Sechseck“: drei Seiten am Meer, drei an Land.
c Paris lies on the Seine, in the north. | Paris liegt an der Seine, im Norden.
f Blue, white, red, standing. Blue comes first, at the pole. | Blau, Weiß, Rot, stehend. Blau kommt zuerst, am Mast.
GB
p The big island across the Channel, plus the north-east of Ireland. | Die große Insel auf der anderen Seite des Ärmelkanals und der Nordosten von Irland.
c London lies on the Thames, in the south-east. | London liegt an der Themse, im Südosten.
f Three crosses on top of each other: England, Scotland and Ireland. | Drei Kreuze übereinander: England, Schottland und Irland.
NL
p Flat, on the North Sea, above Belgium. | Flach, an der Nordsee, über Belgien.
c The dam on the river Amstel. | Der Damm am Fluss Amstel.
f Red, white, dark blue, lying. With light blue it is Luxembourg. | Rot, Weiß, Dunkelblau, liegend. Mit Hellblau ist es Luxemburg.
BE
p The small one between France and the Netherlands. | Das kleine Land zwischen Frankreich und den Niederlanden.
c Brussels is also where the EU has its main offices. | In Brüssel hat auch die EU ihre wichtigsten Büros.
f The German colours, but standing, and black, yellow, red in this order. | Die deutschen Farben, aber stehend, in der Reihenfolge Schwarz, Gelb, Rot.
AT
p Long and thin towards the west, below Germany and Czechia. | Nach Westen lang und dünn, unter Deutschland und Tschechien.
c Vienna lies in the far east, on the Danube. | Wien liegt weit im Osten, an der Donau.
f A legend: a white coat soaked in blood that stayed white under the belt. | Eine Legende: ein blutgetränkter weißer Mantel, der unter dem Gürtel weiß blieb.
CH
p In the Alps, between Germany, France, Italy and Austria. | In den Alpen, zwischen Deutschland, Frankreich, Italien und Österreich.
c Neither Zurich nor Geneva. Bern has a bear on its coat of arms. | Weder Zürich noch Genf. Bern hat einen Bären im Wappen.
f A white cross on a red square. Only Vatican City has a square flag too. | Weißes Kreuz auf rotem Quadrat. Nur die Vatikanstadt hat noch eine quadratische Flagge.
IE
p The island beside Great Britain, without its north-eastern corner. | Die Insel neben Großbritannien, ohne ihre nordöstliche Ecke.
c Dublin means "black pool" and lies on the east coast. | Dublin heißt „schwarzer Teich“ und liegt an der Ostküste.
f Green for the Catholics, orange for the Protestants, white for peace between them. | Grün für die Katholiken, Orange für die Protestanten, Weiß für den Frieden dazwischen.
LU
p Tiny, where Belgium, Germany and France meet. | Winzig, wo Belgien, Deutschland und Frankreich zusammentreffen.
c Country and capital have the same name. | Land und Hauptstadt heißen gleich.
f The Dutch flag with light blue. | Die niederländische Flagge mit Hellblau.
MC
p A dot on the Mediterranean, inside France, just before Italy. | Ein Punkt am Mittelmeer, in Frankreich, kurz vor Italien.
c The city is the country. | Die Stadt ist das Land.
f Red on top, white below, almost square. | Oben Rot, unten Weiß, fast quadratisch.
LI
p Tiny, squeezed in between Switzerland and Austria. | Winzig, eingeklemmt zwischen der Schweiz und Österreich.
c Vaduz lies on the Rhine, below the prince's castle. | Vaduz liegt am Rhein, unter dem Schloss des Fürsten.
f At the 1936 Olympics it looked just like Haiti's flag. That's why it has a crown. | Bei Olympia 1936 sah sie genauso aus wie die von Haiti. Deshalb hat sie eine Krone.

IT
p The boot. | Der Stiefel.
c Halfway down the boot, on the Tiber. | Auf halber Höhe des Stiefels, am Tiber.
f Green, white, red, standing. Ireland ends in orange. | Grün, Weiß, Rot, stehend. Irland endet mit Orange.
ES
p The big part of the Iberian Peninsula, almost touching Africa. | Der große Teil der Iberischen Halbinsel, fast an Afrika.
c Madrid lies almost exactly in the middle. | Madrid liegt fast genau in der Mitte.
f Red, yellow, red, and the yellow stripe is twice as wide. | Rot, Gelb, Rot, und der gelbe Streifen ist doppelt so breit.
GR
p The ragged southern tip of the Balkans, with hundreds of islands. | Die zerfranste Südspitze des Balkans, mit Hunderten Inseln.
c Athens shares its name with the goddess Athena. | Athen und die Göttin Athene teilen sich den Namen.
f Nine blue and white stripes, with a cross in the corner. | Neun Streifen in Blau und Weiß, in der Ecke ein Kreuz.
PT
p The western edge of the Iberian Peninsula. | Der Westrand der Iberischen Halbinsel.
c Where the river Tagus reaches the Atlantic. | Wo der Tejo in den Atlantik fließt.
f Green and red. The golden ring is an old instrument of the seafarers. | Grün und Rot. Der goldene Ring ist ein altes Gerät der Seefahrer.
CY
p The island in the far east of the Mediterranean, below Turkey. | Die Insel ganz im Osten des Mittelmeers, unter der Türkei.
c Nicosia lies inland, and the dividing line of the island runs right through it. | Nikosia liegt im Landesinneren, und die Teilungslinie der Insel läuft mitten hindurch.
f The island itself in orange, above two olive branches. | Die Insel selbst in Orange, darunter zwei Olivenzweige.
MT
p Small islands right below Sicily. | Kleine Inseln direkt unter Sizilien.
c Named after Grand Master La Valette, who founded the city. | Benannt nach dem Großmeister La Valette, der die Stadt gründete.
f White and red, with a small cross in the corner. | Weiß und Rot, in der Ecke ein kleines Kreuz.
AD
p A dot in the Pyrenees, between France and Spain. | Ein Punkt in den Pyrenäen, zwischen Frankreich und Spanien.
c The name of the country plus "la Vella". | Der Name des Landes plus „la Vella“.
f Blue, yellow, red: the colours of France and Spain together. | Blau, Gelb, Rot: die Farben von Frankreich und Spanien zusammen.
SM
p A dot in northern Italy, close to the Adriatic. | Ein Punkt in Norditalien, nahe der Adria.
c Country and capital have the same name. | Land und Hauptstadt heißen gleich.
f White and light blue, with three towers in the coat of arms. | Weiß und Hellblau, im Wappen drei Türme.
VA
p The smallest country in the world, in the middle of Rome. | Das kleinste Land der Welt, mitten in Rom.
c The city is the whole country. | Die Stadt ist das ganze Land.
f Yellow and white with the two keys of Saint Peter, on a square. | Gelb und Weiß mit den zwei Schlüsseln des Petrus, quadratisch.

RU
p The largest country of all, from the Baltic Sea to the Pacific. | Das größte Land überhaupt, von der Ostsee bis zum Pazifik.
c Moscow lies far in the west, in the European part. | Moskau liegt weit im Westen, im europäischen Teil.
f White, blue, red, lying. | Weiß, Blau, Rot, liegend.
UA
p Large, on the north side of the Black Sea, with the Crimea hanging into it. | Groß, an der Nordseite des Schwarzen Meers, in das die Krim hineinragt.
c Kyiv lies in the north, on the Dnieper. | Kiew liegt im Norden, am Dnepr.
f Blue sky over yellow wheat. | Blauer Himmel über gelbem Weizen.
PL
p East of Germany, on the Baltic Sea. | Östlich von Deutschland, an der Ostsee.
c Warsaw lies on the Vistula, a little east of the middle. | Warschau liegt an der Weichsel, etwas östlich der Mitte.
f White on top, red below. The other way round it is Monaco or Indonesia. | Oben Weiß, unten Rot. Andersherum ist es Monaco oder Indonesien.
RO
p On the Black Sea, above Bulgaria. The Danube is the border. | Am Schwarzen Meer, über Bulgarien. Die Donau ist die Grenze.
c BuchaRest with an R like Romania. BudaPest belongs to Hungary. | BukaRest mit R wie Rumänien. BudaPest gehört zu Ungarn.
f Blue, yellow, red, standing. Chad's blue is darker. | Blau, Gelb, Rot, stehend. Das Blau des Tschad ist dunkler.
CZ
p No sea. Its western half sticks into Germany like a wedge. | Kein Meer. Die Westhälfte steckt wie ein Keil in Deutschland.
c Prague lies on the Vltava, in the western half. | Prag liegt an der Moldau, in der Westhälfte.
f Poland's white and red, plus a blue triangle. | Das Weiß und Rot von Polen, dazu ein blaues Dreieck.
HU
p No sea, below Slovakia. The Danube runs right through it. | Kein Meer, unter der Slowakei. Die Donau fließt mitten hindurch.
c Buda and Pest: two towns on either side of the Danube. | Buda und Pest: zwei Städte links und rechts der Donau.
f Red, white, green, lying. Italy has these colours standing. | Rot, Weiß, Grün, liegend. In Italien stehen diese Farben.
BY
p No sea, between Poland and Russia, above Ukraine. | Kein Meer, zwischen Polen und Russland, über der Ukraine.
c Minsk lies right in the middle. | Minsk liegt genau in der Mitte.
f Red and green, with an embroidery pattern along the pole. | Rot und Grün, am Mast ein Stickmuster.
SK
p No sea, between Poland and Hungary, east of Czechia. | Kein Meer, zwischen Polen und Ungarn, östlich von Tschechien.
c Bratislava lies at the very edge, an hour from Vienna. | Bratislava liegt ganz am Rand, eine Stunde von Wien.
f White, blue, red, with a double cross on three hills. | Weiß, Blau, Rot, mit einem Doppelkreuz auf drei Hügeln.
MD
p Small, squeezed in between Romania and Ukraine. | Klein, eingeklemmt zwischen Rumänien und der Ukraine.
c Say "kishi-now". It lies in the middle of the country. | Gesprochen „Kischinau“. Es liegt mitten im Land.
f Romania's colours with an eagle in the middle. | Die Farben von Rumänien mit einem Adler in der Mitte.

BG
p On the Black Sea, between Romania and Greece. | Am Schwarzen Meer, zwischen Rumänien und Griechenland.
c Sofia lies in the far west, near Serbia. | Sofia liegt ganz im Westen, nahe Serbien.
f White, green, red, lying. | Weiß, Grün, Rot, liegend.
RS
p In the middle of the Balkans, without a sea, surrounded by eight neighbours. | Mitten auf dem Balkan, ohne Meer, umgeben von acht Nachbarn.
c Beograd means "white city". The Sava meets the Danube there. | Beograd heißt „weiße Stadt“. Dort fließt die Save in die Donau.
f Red, blue, white with an eagle: Russia's flag upside down. | Rot, Blau, Weiß mit Adler: die russische Flagge auf dem Kopf.
HR
p Shaped like a boomerang along the Adriatic. | Wie ein Bumerang an der Adria entlang.
c Zagreb lies in the north, not on the coast. | Zagreb liegt im Norden, nicht an der Küste.
f The red and white chessboard. | Das rot-weiße Schachbrett.
BA
p In the arms of Croatia, with only a few kilometres of coast. | In den Armen von Kroatien, mit nur ein paar Kilometern Küste.
c Sarajevo: the shots of 1914 that led to the First World War. | Sarajevo: die Schüsse von 1914, die zum Ersten Weltkrieg führten.
f A yellow triangle, roughly shaped like the country, beside a row of stars. | Ein gelbes Dreieck, ungefähr die Form des Landes, daneben eine Reihe Sterne.
AL
p On the Adriatic, across from the heel of the Italian boot. | An der Adria, gegenüber vom Absatz des italienischen Stiefels.
c Tirana lies in the middle, a little way from the coast. | Tirana liegt in der Mitte, ein Stück von der Küste weg.
f A black two-headed eagle on red. | Schwarzer Doppeladler auf Rot.
SI
p Small, between Austria, Italy and Croatia. | Klein, zwischen Österreich, Italien und Kroatien.
c Sounds like "ljubljena", Slovene for "beloved". | Klingt wie „ljubljena“, slowenisch für „Geliebte“.
f White, blue, red, with Mount Triglav on the small shield. | Weiß, Blau, Rot, auf dem kleinen Wappen der Berg Triglav.
MK
p No sea, directly above Greece. | Kein Meer, direkt über Griechenland.
c Skopje lies in the far north, near Kosovo. | Skopje liegt weit im Norden, nahe am Kosovo.
f A yellow sun on red, with rays that reach the edges. | Eine gelbe Sonne auf Rot, die Strahlen gehen bis zum Rand.
XK
p Small, without a sea, between Serbia and Albania. | Klein, ohne Meer, zwischen Serbien und Albanien.
c Pristina, like "pristine". | Pristina liegt im Nordosten des Landes.
f The golden outline of the country under six stars. | Der goldene Umriss des Landes unter sechs Sternen.
ME
p Small and mountainous, on the Adriatic between Bosnia and Albania. | Klein und bergig, an der Adria zwischen Bosnien und Albanien.
c Podgorica means "below the little hill". | Podgorica heißt „unter dem kleinen Berg“.
f Red with a golden border and a golden two-headed eagle. | Rot mit goldenem Rand und goldenem Doppeladler.

TR
p The bridge between Europe and Asia, south of the Black Sea. | Die Brücke zwischen Europa und Asien, südlich vom Schwarzen Meer.
c Not Istanbul: Ankara lies inland, in the middle of Anatolia. | Nicht Istanbul: Ankara liegt im Landesinneren, mitten in Anatolien.
f A white crescent and star on red. | Weißer Halbmond und Stern auf Rot.
IR
p The big one between the Caspian Sea and the Persian Gulf. | Das große Land zwischen Kaspischem Meer und Persischem Golf.
c Tehran lies in the north, at the foot of high mountains. | Teheran liegt im Norden, am Fuß hoher Berge.
f Green, white, red, with a red sign that stands for "Allah". | Grün, Weiß, Rot, mit einem roten Zeichen, das für „Allah“ steht.
IQ
p The land of Euphrates and Tigris, west of Iran. | Das Land von Euphrat und Tigris, westlich vom Iran.
c Baghdad lies on the Tigris: the city of the Arabian Nights. | Bagdad liegt am Tigris: die Stadt aus Tausendundeiner Nacht.
f Red, white, black with green writing: "God is great". | Rot, Weiß, Schwarz mit grüner Schrift: „Gott ist groß“.

SY
p Below Turkey, with a short piece of Mediterranean coast. | Unter der Türkei, mit einem kurzen Stück Mittelmeerküste.
c Damascus gave its name to damask and Damascus steel. | Von Damaskus haben Damast und Damaszener Stahl ihren Namen.
f Since the fall of Assad in December 2024: green on top, three red stars. | Seit dem Sturz von Assad im Dezember 2024: oben Grün, drei rote Sterne.
JO
p East of Israel, with a tiny tip at the Red Sea. | Östlich von Israel, mit einem winzigen Zipfel am Roten Meer.
c Amman is named after the Ammonites of the Bible. | Amman ist nach den Ammonitern aus der Bibel benannt.
f Black, white, green and a red triangle with a white star. | Schwarz, Weiß, Grün und ein rotes Dreieck mit weißem Stern.
IL
p The narrow strip between the Mediterranean and Jordan. | Der schmale Streifen zwischen Mittelmeer und Jordanien.
c Holy to Jews, Christians and Muslims. | Heilig für Juden, Christen und Muslime.
f The Star of David between two blue stripes, like on a prayer shawl. | Der Davidstern zwischen zwei blauen Streifen, wie auf einem Gebetsschal.
LB
p Tiny, on the Mediterranean, above Israel. | Winzig, am Mittelmeer, über Israel.
c Beirut lies in the middle of the coast. | Beirut liegt in der Mitte der Küste.
f A green cedar tree between two red stripes. | Eine grüne Zeder zwischen zwei roten Streifen.
PS
p Two parts: the West Bank on the Jordan and the Gaza Strip on the sea. | Zwei Teile: das Westjordanland am Jordan und der Gazastreifen am Meer.
c Ramallah lies in the West Bank, just north of Jerusalem. | Ramallah liegt im Westjordanland, gleich nördlich von Jerusalem.
f Like Jordan's flag, but without the star. | Wie die Flagge von Jordanien, aber ohne Stern.

SA
p Takes up most of the Arabian Peninsula. | Nimmt den größten Teil der Arabischen Halbinsel ein.
c Riyadh lies in the middle of the desert, but means "gardens". | Riad liegt mitten in der Wüste, heißt aber „Gärten“.
f Green, with the Muslim creed in white and a sword. | Grün, mit dem muslimischen Glaubensbekenntnis in Weiß und einem Schwert.
YE
p The south-western corner of the Arabian Peninsula. | Die Südwestecke der Arabischen Halbinsel.
c Sanaa lies in the mountains, more than 2,200 metres up. | Sanaa liegt in den Bergen, über 2200 Meter hoch.
f Red, white, black and nothing else. | Rot, Weiß, Schwarz und sonst nichts.
OM
p The eastern corner of the Arabian Peninsula. | Die Ostecke der Arabischen Halbinsel.
c Muscat lies on the coast, in the north-east. | Maskat liegt an der Küste, im Nordosten.
f In the red corner: a dagger with two crossed swords. | In der roten Ecke: ein Dolch mit zwei gekreuzten Schwertern.

AE
p On the southern shore of the Persian Gulf, just before the narrow exit. | Am Südufer des Persischen Golfs, kurz vor der engen Ausfahrt.
c Not Dubai: Abu Dhabi is the largest of the seven emirates. | Nicht Dubai: Abu Dhabi ist das größte der sieben Emirate.
f Green, white, black, with a red bar at the pole. | Grün, Weiß, Schwarz, am Mast ein roter Balken.
KW
p Tiny, in the corner between Iraq and Saudi Arabia. | Winzig, in der Ecke zwischen dem Irak und Saudi-Arabien.
c Country and capital have the same name. | Land und Hauptstadt heißen gleich.
f Green, white, red, with a black shape cut off at the pole. | Grün, Weiß, Rot, am Mast ein schwarzes Trapez.
QA
p The thumb that sticks out into the Persian Gulf. | Der Daumen, der in den Persischen Golf ragt.
c Doha lies on the east side of the thumb. | Doha liegt an der Ostseite des Daumens.
f Maroon, jagged, and the widest of all flags. | Weinrot, gezackt und die breiteste aller Flaggen.
BH
p A small group of islands between Qatar and Saudi Arabia. | Eine kleine Inselgruppe zwischen Katar und Saudi-Arabien.
c Manama lies at the northern end of the main island. | Manama liegt am Nordende der Hauptinsel.
f Red with five white points, for the five pillars of Islam. | Rot mit fünf weißen Zacken, für die fünf Säulen des Islam.

AZ
p On the Caspian Sea, with a separate piece beyond Armenia. | Am Kaspischen Meer, mit einem abgetrennten Stück hinter Armenien.
c Baku lies on a peninsula in the Caspian Sea, below sea level. | Baku liegt auf einer Halbinsel im Kaspischen Meer, unter dem Meeresspiegel.
f Light blue, red, green, with a crescent and a star with eight points. | Hellblau, Rot, Grün, mit Halbmond und achtzackigem Stern.
GE
p On the Black Sea, at the foot of the high Caucasus. | Am Schwarzen Meer, am Fuß des hohen Kaukasus.
c Tbilisi means "warm place", after its hot springs. | Tiflis heißt „warmer Ort“, nach den heißen Quellen.
f One big and four small red crosses on white. | Ein großes und vier kleine rote Kreuze auf Weiß.
AM
p No sea, between Turkey and Azerbaijan. | Kein Meer, zwischen der Türkei und Aserbaidschan.
c Yerevan looks at Mount Ararat, which lies in Turkey. | Von Jerewan sieht man den Ararat, der in der Türkei liegt.
f Red, blue, orange, lying. | Rot, Blau, Orange, liegend.

UZ
p In the middle of Central Asia: it borders all the other countries on -stan there, and Afghanistan. | Mitten in Zentralasien: grenzt dort an alle anderen Länder auf -stan und an Afghanistan.
c Tashkent means "stone city" and lies in the far north-east. | Taschkent heißt „steinerne Stadt“ und liegt ganz im Nordosten.
f Blue, white, green, with a crescent and twelve stars. | Blau, Weiß, Grün, mit Halbmond und zwölf Sternen.
KZ
p The giant of Central Asia, the largest country without an ocean. | Der Riese in Zentralasien, das größte Land ohne Ozean.
c Astana simply means "capital". | Astana heißt einfach „Hauptstadt“.
f Sky blue with a golden sun and a soaring eagle. | Himmelblau mit goldener Sonne und einem Adler darunter.
TJ
p The small, mountainous one above Afghanistan. | Das kleine, bergige Land über Afghanistan.
c Dushanbe means "Monday": the market was held on Mondays. | Duschanbe heißt „Montag“: Montags war dort Markt.
f Red, white, green, with a crown and seven stars. | Rot, Weiß, Grün, mit einer Krone und sieben Sternen.
KG
p In the Tian Shan mountains, right beside China. | Im Tian-Shan-Gebirge, direkt neben China.
c Bishkek lies in the north, at the border with Kazakhstan. | Bischkek liegt im Norden, an der Grenze zu Kasachstan.
f The sun, and in it the roof of a yurt seen from inside. | Die Sonne, darin das Dach einer Jurte von innen gesehen.
TM
p Desert between the Caspian Sea and Uzbekistan, above Iran. | Wüste zwischen dem Kaspischen Meer und Usbekistan, über dem Iran.
c Ashgabat lies in the south, close to the Iranian border. | Aschgabat liegt im Süden, nahe an der Grenze zum Iran.
f Green with a carpet pattern at the pole. | Grün, am Mast ein Teppichmuster.

IN
p The big triangle that points into the Indian Ocean. | Das große Dreieck, das in den Indischen Ozean zeigt.
c New Delhi lies in the north, not on the coast. | Neu-Delhi liegt im Norden, nicht an der Küste.
f Orange, white, green, with a blue wheel in the middle. | Orange, Weiß, Grün, in der Mitte ein blaues Rad.
PK
p West of India, along the river Indus. | Westlich von Indien, am Fluss Indus entlang.
c Not Karachi, the largest city: Islamabad was planned in the 1960s. | Nicht Karatschi, die größte Stadt: Islamabad wurde in den 1960ern geplant.
f Dark green with a crescent and star, and a white strip at the pole. | Dunkelgrün mit Halbmond und Stern, am Mast ein weißer Streifen.
BD
p In the delta of Ganges and Brahmaputra, almost surrounded by India. | Im Delta von Ganges und Brahmaputra, fast ganz von Indien umgeben.
c Dhaka lies right in the middle and is one of the largest cities in the world. | Dhaka liegt genau in der Mitte und ist eine der größten Städte der Welt.
f Like Japan's flag, but on green. | Wie die japanische Flagge, aber auf Grün.
AF
p Mountains without a sea, between Iran and Pakistan. | Berge ohne Meer, zwischen dem Iran und Pakistan.
c Kabul lies in the east, 1,800 metres up. | Kabul liegt im Osten, 1800 Meter hoch.
f Black, red, green, standing. The Taliban use a white flag instead. | Schwarz, Rot, Grün, stehend. Die Taliban zeigen stattdessen eine weiße Flagge.
NP
p A long strip in the Himalayas, between India and China. | Ein langer Streifen im Himalaya, zwischen Indien und China.
c Kathmandu lies in a wide valley in the middle of the country. | Kathmandu liegt in einem weiten Tal in der Mitte des Landes.
f The only national flag that is not a rectangle. | Die einzige Nationalflagge, die kein Rechteck ist.
LK
p The teardrop below India. | Der Tropfen unter Indien.
c Begins with "Sri" like the country. Kotte is enough as an answer. | Beginnt mit „Sri“ wie das Land. Als Antwort reicht Kotte.
f A lion with a sword. | Ein Löwe mit einem Schwert.
BT
p Small, in the Himalayas, east of Nepal. | Klein, im Himalaya, östlich von Nepal.
c Thimphu is known as the capital without traffic lights. | Thimphu ist als Hauptstadt ohne Ampeln bekannt.
f A white dragon on yellow and orange. | Ein weißer Drache auf Gelb und Orange.
MV
p A long chain of coral islands south-west of India. | Eine lange Kette aus Koralleninseln südwestlich von Indien.
c Malé fills its whole island with buildings. | Malé füllt seine ganze Insel mit Häusern.
f Red, with a white crescent in a green field. | Rot, im grünen Feld ein weißer Halbmond.

CN
p The big one in East Asia, from the Himalayas to the Pacific. | Das große Land in Ostasien, vom Himalaya bis zum Pazifik.
c Beijing means "northern capital". | Peking (Beijing) heißt „nördliche Hauptstadt“.
f Red with one big and four small yellow stars. | Rot mit einem großen und vier kleinen gelben Sternen.
JP
p The arc of islands off Korea and Russia. | Der Inselbogen vor Korea und Russland.
c Tokyo means "eastern capital". Before that it was Kyoto. | Tokio heißt „östliche Hauptstadt“. Davor war es Kyoto.
f The red sun on white. | Die rote Sonne auf Weiß.
KR
p The southern half of the Korean peninsula. | Die Südhälfte der koreanischen Halbinsel.
c Seoul simply means "capital". It lies close to the northern border. | Seoul heißt einfach „Hauptstadt“. Es liegt nahe an der Grenze zum Norden.
f Yin and yang in red and blue, with black bars in the corners. | Yin und Yang in Rot und Blau, in den Ecken schwarze Balken.
KP
p The northern half of the Korean peninsula, next to China. | Die Nordhälfte der koreanischen Halbinsel, neben China.
c Pyongyang lies in the west, not far from the sea. | Pjöngjang liegt im Westen, nicht weit vom Meer.
f Blue, red, blue, with a red star in a white disc. | Blau, Rot, Blau, mit rotem Stern in weißer Scheibe.
TW
p The island off the coast of China. | Die Insel vor der Küste von China.
c Taipei means "northern Taiwan" and lies at the northern tip. | Taipeh heißt „Nord-Taiwan“ und liegt an der Nordspitze.
f Red, with a white sun in the blue corner. | Rot, in der blauen Ecke eine weiße Sonne.
MN
p No sea, between Russia and China. | Kein Meer, zwischen Russland und China.
c Ulaanbaatar means "red hero". | Ulaanbaatar heißt „roter Held“.
f Red, blue, red, with a golden sign at the pole. | Rot, Blau, Rot, am Mast ein goldenes Zeichen.

ID
p Thousands of islands along the equator, from Sumatra to New Guinea. | Tausende Inseln am Äquator, von Sumatra bis Neuguinea.
c Jakarta lies on Java. A new capital, Nusantara, is being built on Borneo. | Jakarta liegt auf Java. Auf Borneo wird eine neue Hauptstadt gebaut: Nusantara.
f Red on top, white below. Poland is the other way round. | Oben Rot, unten Weiß. Polen ist andersherum.
PH
p The islands between Taiwan and Borneo. | Die Inseln zwischen Taiwan und Borneo.
c Manila lies on Luzon, the big island in the north. | Manila liegt auf Luzon, der großen Insel im Norden.
f Blue over red with a sun in a white triangle. In war it is turned upside down. | Blau über Rot, im weißen Dreieck eine Sonne. Im Krieg wird sie umgedreht.
VN
p The long S on the South China Sea. | Das lange S am Südchinesischen Meer.
c Hanoi lies in the north. Ho Chi Minh City is the big one in the south. | Hanoi liegt im Norden. Die große Stadt im Süden ist Ho-Chi-Minh-Stadt.
f A yellow star on red. | Ein gelber Stern auf Rot.
TH
p An elephant's head: the trunk hangs down to Malaysia. | Ein Elefantenkopf: Der Rüssel hängt bis Malaysia hinunter.
c Bangkok lies at the inner end of the Gulf of Thailand. | Bangkok liegt am inneren Ende des Golfs von Thailand.
f Red, white, blue, white, red: blue in the middle. | Rot, Weiß, Blau, Weiß, Rot: in der Mitte Blau.
MM
p West of Thailand, on the Bay of Bengal. | Westlich von Thailand, am Golf von Bengalen.
c Not Yangon: the government moved to newly built Naypyidaw in 2005. | Nicht Rangun: 2005 zog die Regierung ins neu gebaute Naypyidaw.
f Yellow, green, red, with a large white star. | Gelb, Grün, Rot, mit einem großen weißen Stern.
MY
p Two parts: the peninsula below Thailand and the north of Borneo. | Zwei Teile: die Halbinsel unter Thailand und der Norden von Borneo.
c Kuala Lumpur means "muddy confluence": two rivers meet there. | Kuala Lumpur heißt „schlammige Mündung“: Dort treffen sich zwei Flüsse.
f Stripes like the USA, with a crescent and star in the blue corner. | Streifen wie die USA, in der blauen Ecke Halbmond und Stern.
KH
p Between Thailand and Vietnam, on the gulf. | Zwischen Thailand und Vietnam, am Golf.
c "Penh's hill": legend says a woman called Penh built a temple there. | „Hügel der Penh“: Der Legende nach baute eine Frau namens Penh dort einen Tempel.
f The temple of Angkor Wat. | Der Tempel Angkor Wat.
LA
p The only country in Southeast Asia without a sea. | Das einzige Land in Südostasien ohne Meer.
c Vientiane lies on the Mekong, right at the border with Thailand. | Vientiane liegt am Mekong, direkt an der Grenze zu Thailand.
f The full moon over the Mekong: a white disc on blue, between red stripes. | Der Vollmond über dem Mekong: weiße Scheibe auf Blau, zwischen roten Streifen.
SG
p A dot at the tip of the Malay Peninsula. | Ein Punkt an der Spitze der Malaiischen Halbinsel.
c The city is the country. | Die Stadt ist das Land.
f Red over white, with a crescent and five stars. | Rot über Weiß, mit Halbmond und fünf Sternen.
TL
p The eastern half of the island of Timor, north of Australia. | Die Osthälfte der Insel Timor, nördlich von Australien.
c Dili lies on the north coast. | Dili liegt an der Nordküste.
f Red, with a yellow and a black triangle and a tilted white star. | Rot, mit einem gelben und einem schwarzen Dreieck und einem schiefen weißen Stern.
BN
p Two small pieces on the north coast of Borneo, inside Malaysia. | Zwei kleine Stücke an der Nordküste von Borneo, in Malaysia.
c Named after the title of a sultan: Seri Begawan. Bandar means "town". | Benannt nach dem Titel eines Sultans: Seri Begawan. Bandar heißt „Stadt“.
f Yellow with a white and a black slanted stripe. | Gelb mit einem weißen und einem schwarzen schrägen Streifen.

EG
p The north-eastern corner of Africa, plus the Sinai in Asia. | Die Nordostecke von Afrika, dazu der Sinai in Asien.
c Cairo lies where the Nile delta begins. | Kairo liegt dort, wo das Nildelta beginnt.
f Red, white, black with a golden eagle. | Rot, Weiß, Schwarz mit einem goldenen Adler.
DZ
p The largest country in Africa, on the Mediterranean. | Das größte Land Afrikas, am Mittelmeer.
c Algiers and Algeria: nearly the same name. | Algier und Algerien: fast derselbe Name.
f Half green, half white, with a red crescent and star. | Halb Grün, halb Weiß, mit rotem Halbmond und Stern.
SD
p Below Egypt, on the Red Sea. | Unter Ägypten, am Roten Meer.
c In Khartoum the White Nile and the Blue Nile meet. | In Khartum fließen Weißer und Blauer Nil zusammen.
f Red, white, black with a green triangle. | Rot, Weiß, Schwarz mit einem grünen Dreieck.
MA
p The north-western corner of Africa, across from Spain. | Die Nordwestecke von Afrika, gegenüber von Spanien.
c Neither Casablanca nor Marrakesh: Rabat, on the Atlantic. | Weder Casablanca noch Marrakesch: Rabat, am Atlantik.
f The green outline of a star on red. | Der grüne Umriss eines Sterns auf Rot.
NE
p Dry and without a sea, directly above Nigeria. | Trocken und ohne Meer, direkt über Nigeria.
c Niamey lies on the river Niger, in the far south-west. | Niamey liegt am Fluss Niger, weit im Südwesten.
f Orange, white, green, with an orange disc like the sun over the desert. | Orange, Weiß, Grün, mit einer orangen Scheibe wie die Sonne über der Wüste.
ML
p No sea, shaped like an hourglass. Timbuktu lies here. | Kein Meer, geformt wie eine Sanduhr. Hier liegt Timbuktu.
c Bamako lies on the river Niger, in the south-west. | Bamako liegt am Niger, im Südwesten.
f Green, yellow, red, standing. With a star it is Senegal. | Grün, Gelb, Rot, stehend. Mit Stern ist es der Senegal.
TN
p The small one between Algeria and Libya, close to Sicily. | Das kleine Land zwischen Algerien und Libyen, nahe an Sizilien.
c Tunis and Tunisia: nearly the same name. | Tunis und Tunesien: fast derselbe Name.
f Red with a white disc, and the crescent and star inside it. | Rot mit weißer Scheibe, darin Halbmond und Stern.
LY
p Between Algeria and Egypt, almost nothing but desert. | Zwischen Algerien und Ägypten, fast nur Wüste.
c Tripoli means "three cities" and lies in the north-west. | Tripolis heißt „drei Städte“ und liegt im Nordwesten.
f Red, black, green with a white crescent and star. | Rot, Schwarz, Grün mit weißem Halbmond und Stern.
MR
p Desert on the Atlantic, above Senegal. | Wüste am Atlantik, über dem Senegal.
c Nouakchott was built from scratch for independence in 1960. | Nouakchott wurde für die Unabhängigkeit 1960 neu gebaut.
f Green with a golden crescent lying on its back, red stripes at top and bottom. | Grün mit einem liegenden goldenen Halbmond, oben und unten ein roter Streifen.

SN
p The westernmost corner of the African mainland. | Die westlichste Ecke des afrikanischen Festlands.
c Dakar was the finish of the Dakar Rally for many years. | Dakar war viele Jahre das Ziel der Rallye Dakar.
f Green, yellow, red, standing, with a green star. | Grün, Gelb, Rot, stehend, mit grünem Stern.
GN
p A crescent that bends around Sierra Leone. | Eine Sichel, die sich um Sierra Leone legt.
c Conakry lies on a thin peninsula that sticks out into the Atlantic. | Conakry liegt auf einer schmalen Halbinsel, die in den Atlantik ragt.
f Red, yellow, green: Mali's flag the other way round. | Rot, Gelb, Grün: die Flagge von Mali andersherum.
SL
p Small and round, on the coast between Guinea and Liberia. | Klein und rund, an der Küste zwischen Guinea und Liberia.
c Freetown was founded for freed slaves. | Freetown („freie Stadt“) wurde für befreite Sklaven gegründet.
f Green, white, blue, lying: hills, justice and the sea. | Grün, Weiß, Blau, liegend: Hügel, Gerechtigkeit und Meer.
LR
p On the coast, between Sierra Leone and Ivory Coast. | An der Küste, zwischen Sierra Leone und der Elfenbeinküste.
c Monrovia is named after the US president James Monroe. | Monrovia ist nach dem US-Präsidenten James Monroe benannt.
f The US flag with a single star: freed slaves from America founded the country. | Die US-Flagge mit einem einzigen Stern: Freigelassene aus Amerika gründeten das Land.
GM
p A narrow strip along its river, inside Senegal. | Ein schmaler Streifen am Fluss entlang, mitten im Senegal.
c Banjul lies where the river meets the sea. | Banjul liegt dort, wo der Fluss ins Meer mündet.
f The blue stripe in the middle is the river. | Der blaue Streifen in der Mitte ist der Fluss.
GW
p Small, on the coast directly below Senegal. | Klein, an der Küste direkt unter dem Senegal.
c It is already in the name of the country: Bissau. | Sie steckt schon im Namen des Landes: Bissau.
f Red at the pole with a black star, beside it yellow over green. | Am Mast Rot mit schwarzem Stern, daneben Gelb über Grün.
CV
p A group of islands in the Atlantic, west of Senegal. | Eine Inselgruppe im Atlantik, westlich vom Senegal.
c Praia is Portuguese for "beach". | Praia ist portugiesisch für „Strand“.
f Dark blue with a ring of ten stars, one for each island. | Dunkelblau mit einem Ring aus zehn Sternen, einer für jede Insel.

NG
p In the bend of the coast. More people than any other country in Africa. | Im Knick der Küste. So viele Menschen wie in keinem anderen Land Afrikas.
c Not Lagos: Abuja lies in the middle and was built as the capital. | Nicht Lagos: Abuja liegt in der Mitte und wurde als Hauptstadt gebaut.
f Green, white, green. | Grün, Weiß, Grün.
GH
p On the coast, between Ivory Coast and Togo. | An der Küste, zwischen der Elfenbeinküste und Togo.
c Accra lies on the coast, in the south-east. | Accra liegt an der Küste, im Südosten.
f Red, yellow, green, lying, with a black star. | Rot, Gelb, Grün, liegend, mit schwarzem Stern.
CI
p On the coast, between Liberia and Ghana. | An der Küste, zwischen Liberia und Ghana.
c Yamoussoukro was the home village of the first president. | Yamoussoukro war das Heimatdorf des ersten Präsidenten.
f Orange, white, green: Ireland the other way round. | Orange, Weiß, Grün: Irland andersherum.
BF
p No sea, directly above Ghana. | Kein Meer, direkt über Ghana.
c Ouagadougou, "Ouaga" for short, lies right in the middle. | Ouagadougou, kurz „Ouaga“, liegt genau in der Mitte.
f Red over green with a yellow star. | Rot über Grün mit einem gelben Stern.
BJ
p The strip between Togo and Nigeria. | Der Streifen zwischen Togo und Nigeria.
c Porto-Novo is Portuguese for "new port". | Porto-Novo ist portugiesisch für „neuer Hafen“.
f Green at the pole, beside it yellow over red. | Am Mast Grün, daneben Gelb über Rot.
TG
p The narrow strip between Ghana and Benin. | Der schmale Streifen zwischen Ghana und Benin.
c Lomé lies in the bottom corner, right at the border with Ghana. | Lomé liegt unten in der Ecke, direkt an der Grenze zu Ghana.
f Green and yellow stripes, and a white star on red. | Grüne und gelbe Streifen und ein weißer Stern auf Rot.

CD
p The giant in the middle, with only a tiny bit of coast. | Der Riese in der Mitte, mit nur einem winzigen Stück Küste.
c Kinshasa and Brazzaville face each other across the river Congo. | Kinshasa und Brazzaville liegen sich am Kongo gegenüber.
f Light blue with a red diagonal and a yellow star. | Hellblau mit roter Diagonale und gelbem Stern.
AO
p On the Atlantic, below the DR Congo. | Am Atlantik, unter der DR Kongo.
c Luanda lies on the coast, in the north. | Luanda liegt an der Küste, im Norden.
f Red over black, with half a cogwheel and a machete. | Rot über Schwarz, mit halbem Zahnrad und Machete.
CM
p Where the coast bends south, next to Nigeria. | Wo die Küste nach Süden abknickt, neben Nigeria.
c Yaoundé lies inland. The big port is Douala. | Yaoundé liegt im Landesinneren. Die große Hafenstadt ist Douala.
f Green, red, yellow, standing, with a yellow star. | Grün, Rot, Gelb, stehend, mit gelbem Stern.
TD
p No sea, below Libya. Named after Lake Chad. | Kein Meer, unter Libyen. Benannt nach dem Tschadsee.
c N'Djamena lies in the west, right at the border with Cameroon. | N'Djamena liegt im Westen, direkt an der Grenze zu Kamerun.
f Blue, yellow, red, standing. Romania's blue is brighter. | Blau, Gelb, Rot, stehend. Das Blau von Rumänien ist heller.
CG
p The smaller Congo, on the western side of the river. | Der kleinere Kongo, auf der Westseite des Flusses.
c Brazzaville is named after the explorer de Brazza. | Brazzaville ist nach dem Entdecker de Brazza benannt.
f Green and red, divided by a yellow diagonal. | Grün und Rot, getrennt durch eine gelbe Diagonale.
CF
p The name says it: in the centre of Africa. | Der Name sagt es: mitten in Afrika.
c Bangui lies in the south, on the river at the border with the DR Congo. | Bangui liegt im Süden, am Grenzfluss zur DR Kongo.
f Four lying stripes, crossed by a red one. | Vier liegende Streifen, gekreuzt von einem roten.
GA
p On the coast, right on the equator. | An der Küste, genau am Äquator.
c Libreville is French for "free town", like Freetown. | Libreville ist französisch für „freie Stadt“, wie Freetown.
f Green, yellow, blue: forest, sun and sea. | Grün, Gelb, Blau: Wald, Sonne und Meer.
GQ
p Tiny, between Cameroon and Gabon, plus the island of Bioko. | Winzig, zwischen Kamerun und Gabun, dazu die Insel Bioko.
c Spanish for "city of peace". | Spanisch für „Stadt des Friedens“.
f Green, white, red, with a blue triangle and a tree. | Grün, Weiß, Rot, mit blauem Dreieck und einem Baum.
ST
p Two islands off Gabon, on the equator. | Zwei Inseln vor Gabun, am Äquator.
c The first half of the country's name. | Die erste Hälfte des Landesnamens.
f Green, yellow, green, with two black stars for the two islands. | Grün, Gelb, Grün, mit zwei schwarzen Sternen für die zwei Inseln.

ET
p The big one behind the Horn of Africa, without a sea. | Das große Land hinter dem Horn von Afrika, ohne Meer.
c Addis Ababa means "new flower". | Addis Abeba heißt „neue Blume“.
f Green, yellow, red, with a star in a blue disc. | Grün, Gelb, Rot, mit einem Stern in blauer Scheibe.
TZ
p On the Indian Ocean, below Kenya, with Kilimanjaro and Zanzibar. | Am Indischen Ozean, unter Kenia, mit Kilimandscharo und Sansibar.
c Not Dar es Salaam: Dodoma lies in the middle. | Nicht Daressalam: Dodoma liegt in der Mitte.
f Green and blue, divided by a black diagonal with yellow edges. | Grün und Blau, getrennt durch eine schwarze Diagonale mit gelben Rändern.
KE
p On the equator, between Tanzania and Ethiopia. | Am Äquator, zwischen Tansania und Äthiopien.
c Nairobi comes from the Maasai words for "cool water". | Nairobi kommt von den Massai-Wörtern für „kühles Wasser“.
f A Maasai shield with two spears. | Ein Massai-Schild mit zwei Speeren.
UG
p No sea, on Lake Victoria, west of Kenya. | Kein Meer, am Victoriasee, westlich von Kenia.
c Kampala: the hill of the impala. | Kampala: der Hügel der Impalas.
f Black, yellow and red stripes with a crane in the middle. | Schwarze, gelbe und rote Streifen, in der Mitte ein Kranich.
RW
p Tiny, above Burundi: the land of a thousand hills. | Winzig, über Burundi: das Land der tausend Hügel.
c Kigali lies right in the middle. | Kigali liegt genau in der Mitte.
f Light blue, yellow, green, with a small sun in the corner. | Hellblau, Gelb, Grün, in der Ecke eine kleine Sonne.
BI
p Tiny, below Rwanda, on Lake Tanganyika. | Winzig, unter Ruanda, am Tanganjikasee.
c Gitega lies in the middle, Bujumbura on the lake. | Gitega liegt in der Mitte, Bujumbura am See.
f A white diagonal cross with three red stars. | Ein weißes Diagonalkreuz mit drei roten Sternen.
SS
p No sea. The youngest country, independent since 2011. | Kein Meer. Das jüngste Land, unabhängig seit 2011.
c Juba lies in the far south, on the White Nile. | Juba liegt weit im Süden, am Weißen Nil.
f Kenya's stripes, plus a blue triangle with a yellow star. | Die Streifen von Kenia, dazu ein blaues Dreieck mit gelbem Stern.
SO
p The tip of the Horn of Africa, shaped like a 7. | Die Spitze des Horns von Afrika, geformt wie eine 7.
c Mogadishu lies on the Indian Ocean. | Mogadischu liegt am Indischen Ozean.
f A white star on light blue. | Ein weißer Stern auf Hellblau.
ER
p The strip along the Red Sea, above Ethiopia. | Der Streifen am Roten Meer, über Äthiopien.
c Asmara lies in the highlands, 2,300 metres up. | Asmara liegt im Hochland, 2300 Meter hoch.
f A red triangle between green and blue, with an olive wreath. | Ein rotes Dreieck zwischen Grün und Blau, mit einem Olivenkranz.
DJ
p Tiny, at the narrow southern end of the Red Sea. | Winzig, am engen Südende des Roten Meers.
c Country and capital have the same name. | Land und Hauptstadt heißen gleich.
f Light blue over green, with a red star in a white triangle. | Hellblau über Grün, im weißen Dreieck ein roter Stern.

ZA
p The southern tip, all the way around Lesotho. | Die Südspitze, rund um Lesotho herum.
c Pretoria is named after the Boer leader Pretorius. | Pretoria ist nach dem Burenführer Pretorius benannt.
f A green Y lying on its side, six colours in all. | Ein liegendes grünes Y, insgesamt sechs Farben.
MZ
p The long coast across from Madagascar. | Die lange Küste gegenüber von Madagaskar.
c Maputo lies at the very southern end. | Maputo liegt ganz am Südende.
f A rifle, a hoe and a book. | Ein Gewehr, eine Hacke und ein Buch.
MW
p The narrow strip along Lake Malawi. | Der schmale Streifen am Malawisee.
c Lilongwe lies in the middle of the country. | Lilongwe liegt in der Mitte des Landes.
f Black, red, green, with a rising sun at the top. | Schwarz, Rot, Grün, oben eine aufgehende Sonne.
ZM
p No sea, above the river Zambezi, which gave it its name. | Kein Meer, über dem Fluss Sambesi, der ihm den Namen gab.
c Lusaka lies in the south, towards Zimbabwe. | Lusaka liegt im Süden, Richtung Simbabwe.
f Green, with an orange eagle above three short stripes. | Grün, mit einem orangen Adler über drei kurzen Streifen.
ZW
p Below the Zambezi, with the Victoria Falls on the border. | Unter dem Sambesi, mit den Victoriafällen an der Grenze.
c Harare was called Salisbury until 1982. | Harare hieß bis 1982 Salisbury.
f Seven stripes and a bird carved in stone. | Sieben Streifen und ein Vogel aus Stein.
NA
p Desert on the Atlantic, above South Africa. | Wüste am Atlantik, über Südafrika.
c Windhoek is Afrikaans for "windy corner" and lies right in the middle. | Windhoek heißt auf Afrikaans „windige Ecke“ und liegt genau in der Mitte.
f Blue and green, divided by a red diagonal, with a yellow sun. | Blau und Grün, getrennt durch eine rote Diagonale, mit gelber Sonne.
BW
p No sea, above South Africa: the Kalahari desert. | Kein Meer, über Südafrika: die Kalahari-Wüste.
c Gaborone lies right at the border with South Africa. | Gaborone liegt direkt an der Grenze zu Südafrika.
f Light blue with a black and white stripe, like a zebra. | Hellblau mit einem schwarz-weißen Streifen, wie ein Zebra.
LS
p Completely surrounded by South Africa. | Ganz von Südafrika umgeben.
c Maseru lies in the west, right at the border. | Maseru liegt im Westen, direkt an der Grenze.
f Blue, white, green, with a black pointed hat. | Blau, Weiß, Grün, mit einem schwarzen spitzen Hut.
SZ
p Tiny, between South Africa and Mozambique. | Winzig, zwischen Südafrika und Mosambik.
c Mbabane lies in the west, up in the hills. | Mbabane liegt im Westen, oben in den Hügeln.
f A black and white shield with spears, lying on red. | Ein schwarz-weißer Schild mit Speeren, liegend auf Rot.

MG
p The huge island off the east coast of Africa. | Die riesige Insel vor der Ostküste Afrikas.
c "City of the thousand", "Tana" for short. | „Stadt der Tausend“, kurz „Tana“.
f White at the pole, beside it red over green. | Am Mast Weiß, daneben Rot über Grün.
MU
p A small island far to the east of Madagascar. | Eine kleine Insel weit östlich von Madagaskar.
c Port Louis is named after King Louis XV of France. | Port Louis ist nach dem französischen König Ludwig XV. benannt.
f Four stripes: red, blue, yellow, green. | Vier Streifen: Rot, Blau, Gelb, Grün.
KM
p Small islands between Madagascar and Mozambique. | Kleine Inseln zwischen Madagaskar und Mosambik.
c Moroni lies at the foot of a volcano. | Moroni liegt am Fuß eines Vulkans.
f Four stripes, and a crescent with four stars for four islands. | Vier Streifen und ein Halbmond mit vier Sternen für vier Inseln.
SC
p Small islands north-east of Madagascar. | Kleine Inseln nordöstlich von Madagaskar.
c Victoria is named after the British queen. | Victoria ist nach der britischen Königin benannt.
f Five rays that spread from the lower left corner. | Fünf Strahlen, die sich aus der Ecke unten links öffnen.

US
p Between Canada and Mexico, plus Alaska and Hawaii. | Zwischen Kanada und Mexiko, dazu Alaska und Hawaii.
c On the east coast. The state of Washington lies at the other end of the country. | An der Ostküste. Der Staat Washington liegt am anderen Ende des Landes.
f 50 stars for the states, 13 stripes for the first colonies. | 50 Sterne für die Staaten, 13 Streifen für die ersten Kolonien.
MX
p Below the USA, narrowing towards Guatemala. | Unter den USA, nach Guatemala hin immer schmaler.
c Built on the ruins of the Aztec capital Tenochtitlan. | Gebaut auf den Ruinen der Aztekenhauptstadt Tenochtitlan.
f Green, white, red, with an eagle that eats a snake. | Grün, Weiß, Rot, mit einem Adler, der eine Schlange frisst.
CA
p The huge one above the USA. | Das riesige Land über den USA.
c Neither Toronto nor Montreal: Ottawa lies between them. | Weder Toronto noch Montreal: Ottawa liegt dazwischen.
f The red maple leaf. | Das rote Ahornblatt.

GT
p Directly below Mexico. | Direkt unter Mexiko.
c The name of the country plus "City". | Der Name des Landes plus „Stadt“.
f Light blue, white, light blue, standing, with a green bird. | Hellblau, Weiß, Hellblau, stehend, mit einem grünen Vogel.
HN
p In the middle of Central America, with a long Caribbean coast. | In der Mitte Mittelamerikas, mit langer Karibikküste.
c The tongue-twister up in the mountains. | Der Zungenbrecher oben in den Bergen.
f Five blue stars for the five countries of the old Central American union. | Fünf blaue Sterne für die fünf Länder der alten Zentralamerikanischen Union.
NI
p The largest one in Central America, with a big lake. | Das größte Land in Mittelamerika, mit einem großen See.
c Managua lies on a lake with the same name. | Managua liegt an einem See mit demselben Namen.
f Blue, white, blue, with a triangle in a circle. | Blau, Weiß, Blau, mit einem Dreieck in einem Kreis.
SV
p The smallest one in Central America, and only on the Pacific. | Das kleinste Land in Mittelamerika, nur am Pazifik.
c The saviour twice: El Salvador, San Salvador. | Zweimal der Erlöser: El Salvador, San Salvador.
f Blue, white, blue, with a triangle in a green wreath. | Blau, Weiß, Blau, mit einem Dreieck in einem grünen Kranz.
CR
p Between Nicaragua and Panama. | Zwischen Nicaragua und Panama.
c San José lies in the highlands, in the middle. | San José liegt im Hochland, in der Mitte.
f Blue, white, red, white, blue: red in the middle. | Blau, Weiß, Rot, Weiß, Blau: in der Mitte Rot.
PA
p The narrowest place, with the canal. | Die schmalste Stelle, mit dem Kanal.
c At the Pacific end of the canal. | Am pazifischen Ende des Kanals.
f Four fields: two with a star, one red, one blue. | Vier Felder: zwei mit einem Stern, ein rotes, ein blaues.
BZ
p Small, on the Caribbean, below the Yucatán peninsula. | Klein, an der Karibik, unter der Halbinsel Yucatán.
c Belmopan is tiny and lies inland, safe from the hurricanes on the coast. | Belmopan ist winzig und liegt im Landesinneren, sicher vor den Hurrikans an der Küste.
f Two woodcutters under a mahogany tree. | Zwei Holzfäller unter einem Mahagonibaum.

CU
p The long island just below Florida. | Die lange Insel gleich unter Florida.
c Havana lies in the north-west, facing Florida. | Havanna liegt im Nordwesten, Florida gegenüber.
f Blue and white stripes, with a white star in a red triangle. | Blaue und weiße Streifen, im roten Dreieck ein weißer Stern.
HT
p The western third of an island. The Dominican Republic has the rest. | Das westliche Drittel einer Insel. Den Rest hat die Dominikanische Republik.
c French for "port of the prince". | Französisch für „Hafen des Prinzen“.
f Blue over red: France's flag without the white. | Blau über Rot: die französische Flagge ohne das Weiß.
DO
p The eastern two thirds of an island. Haiti has the rest. | Die östlichen zwei Drittel einer Insel. Den Rest hat Haiti.
c The oldest city that Europeans founded in the Americas and that still exists. | Die älteste noch bestehende Stadt, die Europäer in Amerika gegründet haben.
f A white cross, with blue and red changing sides. In the middle there is a Bible. | Ein weißes Kreuz, Blau und Rot tauschen die Seiten. In der Mitte liegt eine Bibel.
JM
p Directly below Cuba. | Direkt unter Kuba.
c Kingston without a w. Kingstown is on Saint Vincent. | Kingston ohne w. Kingstown liegt auf St. Vincent.
f A yellow diagonal cross. The only flag without red, white or blue. | Ein gelbes Diagonalkreuz. Die einzige Flagge ohne Rot, Weiß oder Blau.
BS
p Hundreds of islands off Florida, above Cuba. | Hunderte Inseln vor Florida, über Kuba.
c Nassau lies on a small island in the middle. | Nassau liegt auf einer kleinen Insel in der Mitte.
f Turquoise sea, yellow beach, turquoise sea, and a black triangle. | Türkises Meer, gelber Strand, türkises Meer und ein schwarzes Dreieck.

TT
p The southernmost ones, right off Venezuela. | Ganz im Süden, direkt vor Venezuela.
c "Port of Spain": the island was Spanish before it was British. | „Hafen von Spanien“: Die Insel war spanisch, bevor sie britisch wurde.
f Red with a black diagonal, edged in white. | Rot mit schwarzer Diagonale, weiß eingefasst.
BB
p The easternmost island, alone out in the Atlantic. | Die östlichste Insel, allein draußen im Atlantik.
c The town at the bridge, on the south-west coast. | Die Stadt an der Brücke, an der Südwestküste.
f A black trident on yellow. | Ein schwarzer Dreizack auf Gelb.
LC
p Between Martinique and Saint Vincent. | Zwischen Martinique und St. Vincent.
c Castries is named after a French minister. | Castries ist nach einem französischen Minister benannt.
f The triangles are the two pointed mountains of the island, the Pitons. | Die Dreiecke sind die zwei spitzen Berge der Insel, die Pitons.
GD
p Between Saint Vincent and Trinidad. | Zwischen St. Vincent und Trinidad.
c St. George's lies around a harbour in the south-west. | St. George's liegt um einen Hafen im Südwesten.
f A red border with six stars, and a nutmeg on the left. | Ein roter Rand mit sechs Sternen, links eine Muskatnuss.
VC
p One larger island, and a chain of tiny ones towards Grenada. | Eine größere Insel und eine Kette winziger in Richtung Grenada.
c Kingstown with a w. Kingston belongs to Jamaica. | Kingstown mit w. Kingston gehört zu Jamaika.
f Three green diamonds in the shape of a V, like Vincent. | Drei grüne Rauten, angeordnet als V wie Vincent.
AG
p Two islands far in the north, east of Saint Kitts. | Zwei Inseln weit im Norden, östlich von St. Kitts.
c St. John's with an s at the end, like St. George's on Grenada. | St. John's mit s am Ende, wie St. George's auf Grenada.
f A rising sun in a V, for victory. | Eine aufgehende Sonne in einem V, für Victory (Sieg).
DM
p Between Guadeloupe and Martinique. | Zwischen Guadeloupe und Martinique.
c Roseau is French for "reed". | Roseau ist französisch für „Schilf“.
f A green flag with a parrot in the red disc. | Grün, in der roten Scheibe ein Papagei.
KN
p Two small islands in the north-west, west of Antigua. | Zwei kleine Inseln im Nordwesten, westlich von Antigua.
c Basseterre is French for "low land". | Basseterre ist französisch für „niedriges Land“.
f Green and red, divided by a black diagonal with two white stars. | Grün und Rot, getrennt durch eine schwarze Diagonale mit zwei weißen Sternen.

BR
p Takes up almost half of South America. | Nimmt fast die Hälfte von Südamerika ein.
c Not Rio: Brasília was built in the 1950s, in the shape of an aeroplane. | Nicht Rio: Brasília wurde in den 1950ern gebaut, in der Form eines Flugzeugs.
f Green with a yellow diamond and the starry sky over Rio. | Grün mit gelber Raute und dem Sternenhimmel über Rio.
CO
p The north-western corner, with a coast on two oceans. | Die Nordwestecke, mit Küsten an zwei Ozeanen.
c Bogotá lies 2,600 metres up in the Andes. | Bogotá liegt 2600 Meter hoch in den Anden.
f Yellow, blue, red, and half of it is yellow. | Gelb, Blau, Rot, und die Hälfte ist gelb.
AR
p The long one in the south-east, beside Chile. | Das lange Land im Südosten, neben Chile.
c "Good airs", on the wide mouth of the Río de la Plata. | „Gute Lüfte“, an der breiten Mündung des Río de la Plata.
f Light blue, white, light blue, with a sun that has a face. | Hellblau, Weiß, Hellblau, mit einer Sonne, die ein Gesicht hat.
PE
p On the Pacific, below Ecuador. The land of the Incas. | Am Pazifik, unter Ecuador. Das Land der Inka.
c Lima lies on the coast. Cusco, up in the Andes, was the city of the Incas. | Lima liegt an der Küste. Cusco oben in den Anden war die Stadt der Inka.
f Red, white, red, standing. | Rot, Weiß, Rot, stehend.
VE
p In the north, on the Caribbean, beside Colombia. | Im Norden, an der Karibik, neben Kolumbien.
c Caracas lies in the north, just behind the coast. | Caracas liegt im Norden, kurz hinter der Küste.
f Yellow, blue, red, with an arc of eight stars. | Gelb, Blau, Rot, mit einem Bogen aus acht Sternen.
CL
p The long thin strip along the Pacific. | Der lange dünne Streifen am Pazifik.
c Santiago lies in the middle of the long strip. | Santiago liegt in der Mitte des langen Streifens.
f One white star on a blue square, almost like Texas. | Ein weißer Stern auf blauem Quadrat, fast wie Texas.
EC
p Small, on the Pacific. Its name is Spanish for "equator". | Klein, am Pazifik. Der Name ist spanisch für „Äquator“.
c Quito lies almost on the equator, 2,850 metres up. | Quito liegt fast genau am Äquator, 2850 Meter hoch.
f Colombia's flag with a coat of arms. | Die Flagge von Kolumbien mit einem Wappen.
BO
p No sea, high up in the middle of the continent. | Kein Meer, hoch oben in der Mitte des Kontinents.
c Named after the general who fought for independence. In French it means "sugar". | Benannt nach dem General Sucre, der für die Unabhängigkeit kämpfte. Auf Französisch heißt es „Zucker“.
f Red, yellow, green, lying, with a coat of arms. | Rot, Gelb, Grün, liegend, mit einem Wappen.
PY
p No sea, between Bolivia, Brazil and Argentina. | Kein Meer, zwischen Bolivien, Brasilien und Argentinien.
c Asunción lies on the river Paraguay, right at the border with Argentina. | Asunción liegt am Fluss Paraguay, direkt an der Grenze zu Argentinien.
f Red, white, blue, lying. The emblem on the back is a different one. | Rot, Weiß, Blau, liegend. Auf der Rückseite ist ein anderes Wappen.
UY
p Small, on the coast between Brazil and Argentina. | Klein, an der Küste zwischen Brasilien und Argentinien.
c Montevideo lies on the coast, in the far south. | Montevideo liegt an der Küste, ganz im Süden.
f White and blue stripes, with Argentina's sun in the corner. | Weiße und blaue Streifen, in der Ecke die Sonne von Argentinien.
GY
p Beside Venezuela: the first of the two small ones in the north. | Neben Venezuela: das erste der zwei kleinen Länder im Norden.
c An English name, because the country was British. | Ein englischer Name, denn das Land war britisch.
f A golden arrowhead on green. | Eine goldene Pfeilspitze auf Grün.
SR
p Between Guyana and French Guiana. Dutch is spoken here. | Zwischen Guyana und Französisch-Guayana. Hier spricht man Niederländisch.
c Paramaribo lies on the coast, with old Dutch wooden houses. | Paramaribo liegt an der Küste, mit alten niederländischen Holzhäusern.
f Green, white, red, white, green, with a yellow star. | Grün, Weiß, Rot, Weiß, Grün, mit gelbem Stern.

AU
p A whole continent as one country. | Ein ganzer Kontinent als ein Land.
c Canberra was the compromise between Sydney and Melbourne. | Canberra war der Kompromiss zwischen Sydney und Melbourne.
f The Union Jack, one big star below it, and the Southern Cross in white. | Der Union Jack, darunter ein großer Stern, daneben das Kreuz des Südens in Weiß.
PG
p The eastern half of the big island above Australia. | Die Osthälfte der großen Insel über Australien.
c Port Moresby lies on the south coast, facing Australia. | Port Moresby liegt an der Südküste, Australien gegenüber.
f A yellow bird of paradise on red, the Southern Cross on black. | Ein gelber Paradiesvogel auf Rot, das Kreuz des Südens auf Schwarz.
NZ
p Two big islands south-east of Australia. | Zwei große Inseln südöstlich von Australien.
c Not Auckland: Wellington lies at the southern tip of the North Island. | Nicht Auckland: Wellington liegt an der Südspitze der Nordinsel.
f Four red stars beside the Union Jack. | Vier rote Sterne neben dem Union Jack.

FJ
p North of New Zealand, between Vanuatu and Tonga. | Nördlich von Neuseeland, zwischen Vanuatu und Tonga.
c Suva lies on the largest island, Viti Levu. | Suva liegt auf der größten Insel, Viti Levu.
f Light blue, with the Union Jack and a shield. | Hellblau, mit dem Union Jack und einem Wappen.
SB
p Right to the east of Papua New Guinea. | Gleich östlich von Papua-Neuguinea.
c Honiara lies on Guadalcanal, known from the Second World War. | Honiara liegt auf Guadalcanal, bekannt aus dem Zweiten Weltkrieg.
f Blue and green with a yellow diagonal and five stars. | Blau und Grün mit gelber Diagonale und fünf Sternen.
VU
p South of the Solomon Islands, west of Fiji. | Südlich der Salomonen, westlich von Fidschi.
c "Vila" for short. | Kurz „Vila“.
f A yellow Y on its side, and the tusk of a boar. | Ein liegendes gelbes Y und der Zahn eines Ebers.
WS
p North-east of Fiji, above Tonga. | Nordöstlich von Fidschi, über Tonga.
c Robert Louis Stevenson, who wrote Treasure Island, spent his last years near Apia. | Robert Louis Stevenson, der Autor der Schatzinsel, lebte zuletzt bei Apia.
f Red, with the Southern Cross in the blue corner. | Rot, in der blauen Ecke das Kreuz des Südens.
KI
p Scattered along the equator, over thousands of kilometres. | Am Äquator verstreut, über Tausende Kilometer.
c Tarawa is an atoll. Its southern part is the capital. | Tarawa ist ein Atoll. Der südliche Teil ist die Hauptstadt.
f A bird above the rising sun and the waves. | Ein Vogel über der aufgehenden Sonne und den Wellen.
FM
p The long chain of islands north of New Guinea. | Die lange Inselkette nördlich von Neuguinea.
c Palikir lies on the island of Pohnpei. | Palikir liegt auf der Insel Pohnpei.
f Four white stars on light blue, one for each state. | Vier weiße Sterne auf Hellblau, einer für jeden Teilstaat.
TO
p South-east of Fiji. | Südöstlich von Fidschi.
c Nukuʻalofa means "place of love". | Nukuʻalofa heißt „Ort der Liebe“.
f Red, with a red cross in the white corner. | Rot, in der weißen Ecke ein rotes Kreuz.
MH
p East of Micronesia, north of Kiribati. | Östlich von Mikronesien, nördlich von Kiribati.
c Majuro is an atoll: a thin ring of land. | Majuro ist ein Atoll: ein dünner Ring aus Land.
f Blue, with an orange and a white ray that get wider to the right. | Blau, mit einem orangen und einem weißen Strahl, die nach rechts breiter werden.
PW
p The westernmost ones, towards the Philippines. | Ganz im Westen, Richtung Philippinen.
c Hardly anybody lives in Ngerulmud. The largest town is Koror. | In Ngerulmud wohnt fast niemand. Die größte Stadt ist Koror.
f A yellow full moon on light blue. | Ein gelber Vollmond auf Hellblau.
NR
p One tiny island all by itself, just below the equator. | Eine einzige winzige Insel, knapp unter dem Äquator.
c Yaren is only a district. The island has no towns. | Yaren ist nur ein Bezirk. Städte gibt es auf der Insel nicht.
f The yellow line is the equator, the star below it is the island. | Der gelbe Strich ist der Äquator, der Stern darunter die Insel.
TV
p Small islands between Kiribati and Fiji. | Kleine Inseln zwischen Kiribati und Fidschi.
c An atoll with "fun" in its name. | Ein Atoll. Über die Hälfte der Menschen im Land lebt dort.
f Light blue, with the Union Jack and nine yellow stars for nine islands. | Hellblau, mit dem Union Jack und neun gelben Sternen für neun Inseln.
`;

// code | place (en) | place (de) | capital (en) | capital (de)
export const STATES = `
US-WA | The north-western corner, on the Pacific. | Die Nordwestecke, am Pazifik. | Olympia, like the Olympic Mountains nearby. | Olympia, wie die Olympic Mountains in der Nähe.
US-OR | On the Pacific, between Washington and California. | Am Pazifik, zwischen Washington und Kalifornien. | Salem has the same name as the witch town, but that one is in Massachusetts. | Salem heißt wie die Hexenstadt, die liegt aber in Massachusetts.
US-CA | The long one on the Pacific, down to Mexico. | Der lange am Pazifik, bis nach Mexiko. | Neither Los Angeles nor San Francisco: Sacramento lies inland. | Weder Los Angeles noch San Francisco: Sacramento liegt im Landesinneren.
US-NV | Beside California, with Las Vegas in the southern tip. | Neben Kalifornien, mit Las Vegas in der Südspitze. | Not Las Vegas: Carson City, named after the scout Kit Carson. | Nicht Las Vegas: Carson City, benannt nach dem Kundschafter Kit Carson.
US-ID | The one with the narrow handle up to Canada. | Der mit dem schmalen Griff bis nach Kanada. | Boise comes from the French word for "wooded". | Boise kommt vom französischen Wort für „bewaldet“.
US-MT | The big one in the north-west, at the Canadian border. | Der große im Nordwesten, an der kanadischen Grenze. | Helena began as a gold rush town. | Helena begann als Goldgräberstadt.
US-WY | A rectangle above Colorado, with Yellowstone in the corner. | Ein Rechteck über Colorado, mit Yellowstone in der Ecke. | Named after the Cheyenne people. | Benannt nach dem Volk der Cheyenne.
US-UT | Beside Colorado, a rectangle with a notch in the corner. | Neben Colorado, ein Rechteck mit einer Kerbe in der Ecke. | The city on the Great Salt Lake. | Die Stadt am Großen Salzsee.
US-CO | A rectangle in the Rocky Mountains, below Wyoming. | Ein Rechteck in den Rocky Mountains, unter Wyoming. | Denver, the "mile-high city": one mile above the sea. | Denver, die „Mile High City“: genau eine Meile über dem Meer.
US-AZ | In the south-west, with the Grand Canyon. | Im Südwesten, mit dem Grand Canyon. | Phoenix, the bird that rises from the ashes. | Phoenix, der Vogel, der aus der Asche steigt.
US-NM | Between Arizona and Texas. | Zwischen Arizona und Texas. | Santa Fe is Spanish for "holy faith". | Santa Fe ist spanisch für „heiliger Glaube“.
US-ND | The northern one of the two Dakotas, at the Canadian border. | Der nördliche der beiden Dakotas, an der kanadischen Grenze. | Named after the German chancellor Bismarck. | Benannt nach dem Reichskanzler Bismarck.
US-SD | The southern one of the two Dakotas, with Mount Rushmore. | Der südliche der beiden Dakotas, mit dem Mount Rushmore. | Pierre lies on the Missouri, right in the middle. | Pierre liegt am Missouri, genau in der Mitte.
US-NE | Below South Dakota, above Kansas. | Unter South Dakota, über Kansas. | Named after President Lincoln. | Benannt nach Präsident Lincoln.
US-KS | A rectangle right in the middle of the country. | Ein Rechteck genau in der Mitte des Landes. | Not Kansas City, which lies mostly in Missouri. | Nicht Kansas City, das liegt größtenteils in Missouri.
US-OK | The pan with the long handle, above Texas. | Die Pfanne mit dem langen Stiel, über Texas. | The name of the state plus "City". | Der Name des Staates plus „City“.
US-TX | The huge one on the Mexican border. | Der riesige an der Grenze zu Mexiko. | Neither Houston nor Dallas: Austin lies in the middle. | Weder Houston noch Dallas: Austin liegt in der Mitte.
US-MN | At the Canadian border, west of Lake Superior. | An der kanadischen Grenze, westlich vom Oberen See. | Saint Paul is the twin city of Minneapolis. | Saint Paul ist die Zwillingsstadt von Minneapolis.
US-IA | Between Minnesota and Missouri. | Zwischen Minnesota und Missouri. | Des Moines is French for "of the monks". | Des Moines ist französisch für „der Mönche“.
US-MO | Between Iowa and Arkansas, with St. Louis on the Mississippi. | Zwischen Iowa und Arkansas, mit St. Louis am Mississippi. | Named after President Jefferson. | Benannt nach Präsident Jefferson.
US-AR | Between Missouri and Louisiana. | Zwischen Missouri und Louisiana. | The town at the "little rock" on the river. | Die Stadt am „kleinen Felsen“ am Fluss.
US-LA | The boot at the mouth of the Mississippi. | Der Stiefel an der Mündung des Mississippi. | Not New Orleans: Baton Rouge, French for "red stick". | Nicht New Orleans: Baton Rouge, französisch für „roter Stock“.
US-WI | Between Lake Superior and Lake Michigan. | Zwischen dem Oberen See und dem Michigansee. | Not Milwaukee: Madison, named after the president. | Nicht Milwaukee: Madison, benannt nach dem Präsidenten.
US-IL | From the Mississippi to Chicago on Lake Michigan. | Vom Mississippi bis Chicago am Michigansee. | Not Chicago: Springfield, where Lincoln lived. | Nicht Chicago: Springfield, wo Lincoln wohnte.
US-MI | The mitten between the Great Lakes. | Der Fäustling zwischen den Großen Seen. | Not Detroit: Lansing, in the palm of the mitten. | Nicht Detroit: Lansing, in der Handfläche des Fäustlings.
US-IN | Between Illinois and Ohio. | Zwischen Illinois und Ohio. | Indiana plus "polis", Greek for city. | Indiana plus „polis“, griechisch für Stadt.
US-OH | On Lake Erie, between Indiana and Pennsylvania. | Am Eriesee, zwischen Indiana und Pennsylvania. | Named after Christopher Columbus. | Benannt nach Christoph Kolumbus.
US-KY | Below Ohio and Indiana. The Ohio River is the border. | Unter Ohio und Indiana. Der Ohio ist die Grenze. | Frankfort with an o. | Frankfort mit o, anders als Frankfurt.
US-TN | The long flat strip below Kentucky. | Der lange flache Streifen unter Kentucky. | Nashville, the home of country music. | Nashville, die Heimat der Countrymusik.
US-MS | On the lower Mississippi, beside Alabama. | Am unteren Mississippi, neben Alabama. | Named after President Jackson. | Benannt nach Präsident Jackson.
US-AL | Between Mississippi and Georgia. | Zwischen Mississippi und Georgia. | Montgomery: Rosa Parks and the bus boycott. | Montgomery: Rosa Parks und der Busboykott.
US-WV | The ragged one between Ohio and Virginia. | Der zerfranste zwischen Ohio und Virginia. | Charleston, but not the famous port, which is in South Carolina. | Charleston, aber nicht die berühmte Hafenstadt, die liegt in South Carolina.
US-VA | On the Atlantic, right below Washington, D.C. | Am Atlantik, direkt unter Washington, D.C. | Richmond was the capital of the southern states in the Civil War. | Richmond war im Bürgerkrieg die Hauptstadt der Südstaaten.
US-NC | The upper one of the two Carolinas. | Der obere der beiden Carolinas. | Named after Sir Walter Raleigh. | Benannt nach Sir Walter Raleigh.
US-SC | The lower one of the two Carolinas, a triangle. | Der untere der beiden Carolinas, ein Dreieck. | Columbia with an a. Columbus belongs to Ohio. | Columbia mit a. Columbus gehört zu Ohio.
US-GA | Directly above Florida. | Direkt über Florida. | Atlanta: Coca-Cola and the 1996 Olympics. | Atlanta: Coca-Cola und Olympia 1996.
US-FL | The peninsula in the south-east. | Die Halbinsel im Südosten. | Not Miami: Tallahassee lies in the far north of the state. | Nicht Miami: Tallahassee liegt weit im Norden des Staates.
US-PA | The rectangle between New York and Maryland. | Das Rechteck zwischen New York und Maryland. | Neither Philadelphia nor Pittsburgh: Harrisburg lies between them. | Weder Philadelphia noch Pittsburgh: Harrisburg liegt dazwischen.
US-NY | From New York City up to the Great Lakes. | Von New York City bis hinauf zu den Großen Seen. | Not New York City: Albany lies up the Hudson. | Nicht New York City: Albany liegt den Hudson hinauf.
US-NJ | Between New York City and Philadelphia, on the Atlantic. | Zwischen New York City und Philadelphia, am Atlantik. | Trenton lies on the Delaware, which Washington crossed at Christmas 1776. | Trenton liegt am Delaware, den Washington Weihnachten 1776 überquerte.
US-DE | Tiny, on the peninsula beside Maryland. | Winzig, auf der Halbinsel neben Maryland. | Dover, like the English port with the white cliffs. | Dover, wie die englische Hafenstadt mit den weißen Klippen.
US-MD | Around Chesapeake Bay, and around Washington, D.C. | Rund um die Chesapeake Bay und um Washington, D.C. | Not Baltimore: Annapolis, with the Naval Academy. | Nicht Baltimore: Annapolis, mit der Marineakademie.
US-CT | Below Massachusetts, right beside New York. | Unter Massachusetts, direkt neben New York. | Hartford, the city of insurance companies. | Hartford, die Stadt der Versicherungen.
US-RI | The smallest state, below Massachusetts. | Der kleinste Staat, unter Massachusetts. | Providence, as in divine providence. | Providence heißt „Vorsehung“.
US-MA | The one with the hook in the sea, Cape Cod. | Der mit dem Haken im Meer, Cape Cod. | Boston, of the Boston Tea Party. | Boston, wie in der Boston Tea Party.
US-VT | Beside New York, wide at the top like a V. | Neben New York, oben breit wie ein V. | Montpelier has fewer people than any other state capital. | Montpelier hat weniger Einwohner als jede andere Staatshauptstadt.
US-NH | Between Vermont and Maine, wide at the bottom. | Zwischen Vermont und Maine, unten breit. | Concord means "harmony". | Concord heißt „Eintracht“.
US-ME | The north-eastern corner. | Die Nordostecke. | Not the Augusta of the golf Masters, which is in Georgia. | Nicht das Augusta des Golf-Masters, das liegt in Georgia.
US-AK | The far north-west, beyond Canada. | Ganz im Nordwesten, hinter Kanada. | No road leads to Juneau, only ships and planes. | Nach Juneau führt keine Straße, nur Schiffe und Flugzeuge.
US-HI | The islands in the middle of the Pacific. | Die Inseln mitten im Pazifik. | Honolulu lies on the island of Oahu, close to Pearl Harbor. | Honolulu liegt auf der Insel Oahu, nahe Pearl Harbor.

DE-SN | The eastern corner, beside Poland and Czechia. | Die Ostecke, neben Polen und Tschechien. | Dresden lies on the Elbe. The other big city is Leipzig. | Dresden liegt an der Elbe. Die andere große Stadt ist Leipzig.
DE-BY | The big one in the south-east, down to the Alps. | Das große im Südosten, bis zu den Alpen. | Munich, the city of the Oktoberfest. | München, die Stadt des Oktoberfests.
DE-RP | In the west, beside Luxembourg, along Rhine and Moselle. | Im Westen, neben Luxemburg, an Rhein und Mosel. | Mainz lies on the Rhine, right across from Wiesbaden. | Mainz liegt am Rhein, direkt gegenüber von Wiesbaden.
DE-SL | The small one at the French border. | Das kleine an der Grenze zu Frankreich. | The bridge over the river Saar. | Die Brücke über die Saar.
DE-SH | At the very top, between the North Sea and the Baltic. | Ganz oben, zwischen Nord- und Ostsee. | Kiel, with the Kiel Canal and the sailing week. | Kiel, mit dem Nord-Ostsee-Kanal und der Kieler Woche.
DE-NI | The large one in the north-west, around Bremen. | Das große im Nordwesten, rund um Bremen. | Hanover, the city of trade fairs. | Hannover, die Messestadt.
DE-NW | In the west, with the Ruhr area. More people than any other state. | Im Westen, mit dem Ruhrgebiet. So viele Menschen wie in keinem anderen Land. | Not Cologne, but its rival Düsseldorf. | Nicht Köln, sondern der Rivale Düsseldorf.
DE-BW | The south-western corner, beside France and Switzerland. | Die Südwestecke, neben Frankreich und der Schweiz. | Stuttgart: Mercedes and Porsche. | Stuttgart: Mercedes und Porsche.
DE-BB | All the way around Berlin. | Rund um Berlin herum. | Potsdam lies right next to Berlin, with Sanssouci Palace. | Potsdam liegt direkt neben Berlin, mit dem Schloss Sanssouci.
DE-MV | On the Baltic Sea, in the north-east, with the island of Rügen. | An der Ostsee, im Nordosten, mit der Insel Rügen. | Not Rostock: Schwerin, with the castle in the lake. | Nicht Rostock: Schwerin, mit dem Schloss im See.
DE-HB | Two small pieces inside Lower Saxony. | Zwei kleine Stücke in Niedersachsen. | A city state. | Ein Stadtstaat.
DE-HH | The city on the Elbe, below Schleswig-Holstein. | Die Stadt an der Elbe, unter Schleswig-Holstein. | A city state. | Ein Stadtstaat.
DE-HE | In the middle, with Frankfurt. | In der Mitte, mit Frankfurt. | Not Frankfurt: Wiesbaden, on the Rhine. | Nicht Frankfurt: Wiesbaden, am Rhein.
DE-TH | Right in the middle, between Hesse and Saxony. | Genau in der Mitte, zwischen Hessen und Sachsen. | Erfurt lies in the middle, next to Weimar. | Erfurt liegt in der Mitte, gleich neben Weimar.
DE-ST | Between Lower Saxony and Brandenburg. | Zwischen Niedersachsen und Brandenburg. | Magdeburg lies on the Elbe, downstream from Dresden. | Magdeburg liegt an der Elbe, flussabwärts von Dresden.
DE-BE | The city in the middle of Brandenburg. | Die Stadt mitten in Brandenburg. | A city state. | Ein Stadtstaat.

AT-1 | The narrow strip along the Hungarian border. | Der schmale Streifen an der ungarischen Grenze.
AT-2 | In the south, beside Italy and Slovenia, with the Wörthersee. | Im Süden, neben Italien und Slowenien, mit dem Wörthersee.
AT-3 | The largest one, all the way around Vienna. | Das größte, rund um Wien herum.
AT-4 | Between Salzburg and Lower Austria, with Linz. | Zwischen Salzburg und Niederösterreich, mit Linz.
AT-5 | In the middle, between Tyrol and Upper Austria. Mozart's home. | In der Mitte, zwischen Tirol und Oberösterreich. Mozarts Heimat.
AT-6 | The green one in the south-east, with Graz. | Das grüne im Südosten, mit Graz.
AT-7 | In the west, in two pieces: East Tyrol is cut off. | Im Westen, in zwei Stücken: Osttirol ist abgetrennt.
AT-8 | The westernmost tip, on Lake Constance. | Der westlichste Zipfel, am Bodensee.
AT-9 | The small one inside Lower Austria. | Das kleine mitten in Niederösterreich.

CH-VS | The long valley of the Rhône in the south, with the Matterhorn. | Das lange Rhonetal im Süden, mit dem Matterhorn.
CH-TI | The Italian-speaking tip in the south. | Der italienischsprachige Zipfel im Süden.
CH-GR | The whole eastern corner, the largest canton, with Davos. | Die ganze Ostecke, der größte Kanton, mit Davos.
CH-SH | The northernmost bit, across the Rhine, with the Rhine Falls. | Das nördlichste Stück, jenseits des Rheins, mit dem Rheinfall.
CH-TG | On Lake Constance, in the north-east. | Am Bodensee, im Nordosten.
CH-ZH | In the north, around Lake Zurich. | Im Norden, rund um den Zürichsee.
CH-AG | Between Zurich and Basel, named after the river Aare. | Zwischen Zürich und Basel, benannt nach der Aare.
CH-BS | The tiny city canton at the bend of the Rhine. | Der winzige Stadtkanton am Rheinknie.
CH-BL | The countryside south of the city of Basel. | Das Land südlich der Stadt Basel.
CH-SG | Wraps all the way around the two Appenzells. | Liegt rund um die beiden Appenzell herum.
CH-SO | The ragged one between Bern and Basel. | Der zerfranste zwischen Bern und Basel.
CH-JU | The north-western tip, the youngest canton (1979). | Der nordwestliche Zipfel, der jüngste Kanton (1979).
CH-GE | The western tip, at the end of the big lake. | Der westliche Zipfel, am Ende des großen Sees.
CH-VD | On the northern shore of Lake Geneva, with Lausanne. | Am Nordufer des Genfersees, mit Lausanne.
CH-NE | On its own lake, at the French border, known for watches. | Am eigenen See, an der französischen Grenze, bekannt für Uhren.
CH-BE | The large one in the west, with the Eiger. | Der große im Westen, mit dem Eiger.
CH-LU | In the middle, west of its lake. | In der Mitte, westlich vom Vierwaldstättersee.
CH-ZG | Tiny, between Zurich and Lucerne. | Winzig, zwischen Zürich und Luzern.
CH-UR | The valley up to the Gotthard, home of William Tell. | Das Tal hinauf zum Gotthard, die Heimat von Wilhelm Tell.
CH-SZ | Gave the whole country its name. Below Lake Zurich. | Gab dem ganzen Land den Namen. Unter dem Zürichsee.
CH-GL | One mountain valley, beside St. Gallen. | Ein einziges Bergtal, neben St. Gallen.
CH-NW | "Nid" means below: nearer to the lake than Obwalden. | „Nid“ heißt unterhalb: näher am See als Obwalden.
CH-OW | "Ob" means above: further up the valley than Nidwalden. | „Ob“ heißt oberhalb: weiter oben im Tal als Nidwalden.
CH-FR | Between Bern and Vaud, where German and French meet. | Zwischen Bern und Waadt, wo Deutsch und Französisch sich treffen.
CH-AR | The outer half of Appenzell, around the north. | Der äußere Teil von Appenzell, außen herum im Norden.
CH-AI | The inner half of Appenzell. No canton has fewer people. | Der innere Teil von Appenzell. Kein Kanton hat weniger Einwohner.

CA-BC | The Pacific coast, with Vancouver. | Die Pazifikküste, mit Vancouver.
CA-AB | Between the Rocky Mountains and Saskatchewan, with Calgary. | Zwischen den Rocky Mountains und Saskatchewan, mit Calgary.
CA-SK | In the middle of the prairies, with four almost straight sides. | Mitten in der Prärie, mit vier fast geraden Seiten.
CA-MB | In the middle, up to Hudson Bay, with Winnipeg. | In der Mitte, bis zur Hudson Bay, mit Winnipeg.
CA-ON | Above the Great Lakes, with Toronto and Ottawa. | Über den Großen Seen, mit Toronto und Ottawa.
CA-QC | The large French-speaking one in the east. | Die große französischsprachige im Osten.
CA-NB | Beside the US state of Maine. | Neben dem US-Staat Maine.
CA-YT | The north-western corner, beside Alaska: the gold rush. | Die Nordwestecke, neben Alaska: der Goldrausch.
CA-NU | The whole north-east with its islands, the newest one (1999). | Der ganze Nordosten mit seinen Inseln, das neueste (1999).
CA-NL | The easternmost one: an island and the coast beside Quebec. | Ganz im Osten: eine Insel und die Küste neben Quebec.
CA-NS | The peninsula in the Atlantic, with Halifax. | Die Halbinsel im Atlantik, mit Halifax.
CA-NT | In the north, between Yukon and Nunavut. | Im Norden, zwischen Yukon und Nunavut.
CA-PE | The tiny island above Nova Scotia. | Die winzige Insel über Nova Scotia.

MX-SON | In the north-west, below Arizona. | Im Nordwesten, unter Arizona.
MX-BCN | The northern half of the long peninsula, with Tijuana. | Die Nordhälfte der langen Halbinsel, mit Tijuana.
MX-BCS | The southern half of the long peninsula. | Die Südhälfte der langen Halbinsel.
MX-CHH | The largest one, in the north, beside Texas. | Der größte, im Norden, neben Texas.
MX-COA | In the north, between Chihuahua and Nuevo León. | Im Norden, zwischen Chihuahua und Nuevo León.
MX-TAM | The north-eastern corner, on the Gulf of Mexico. | Die Nordostecke, am Golf von Mexiko.
MX-NLE | In the north-east, with Monterrey. | Im Nordosten, mit Monterrey.
MX-ROO | The Caribbean coast, with Cancún. | Die Karibikküste, mit Cancún.
MX-CAM | The western side of the Yucatán peninsula. | Die Westseite der Halbinsel Yucatán.
MX-YUC | The northern tip of the peninsula, with Chichén Itzá. | Die Nordspitze der Halbinsel, mit Chichén Itzá.
MX-TAB | At the bend of the gulf, with the name of the hot sauce. | Im Knick des Golfs, mit dem Namen der scharfen Soße.
MX-CHP | The south-eastern corner, beside Guatemala. | Die Südostecke, neben Guatemala.
MX-COL | Tiny, on the Pacific, surrounded by Jalisco and Michoacán. | Winzig, am Pazifik, umgeben von Jalisco und Michoacán.
MX-NAY | On the Pacific, between Sinaloa and Jalisco. | Am Pazifik, zwischen Sinaloa und Jalisco.
MX-SIN | The long coastal strip below Sonora. | Der lange Küstenstreifen unter Sonora.
MX-VER | The long strip along the Gulf of Mexico. | Der lange Streifen am Golf von Mexiko.
MX-JAL | On the Pacific, with Guadalajara. Tequila comes from here. | Am Pazifik, mit Guadalajara. Von hier kommt der Tequila.
MX-MIC | On the Pacific, between Jalisco and Guerrero. | Am Pazifik, zwischen Jalisco und Guerrero.
MX-GRO | On the Pacific, with Acapulco. | Am Pazifik, mit Acapulco.
MX-OAX | On the Pacific, between Guerrero and Chiapas. | Am Pazifik, zwischen Guerrero und Chiapas.
MX-MEX | Wraps around Mexico City on three sides. | Liegt auf drei Seiten um Mexiko-Stadt herum.
MX-PUE | East of Mexico City, between it and Veracruz. | Östlich von Mexiko-Stadt, auf dem Weg nach Veracruz.
MX-MOR | Tiny, directly below Mexico City. | Winzig, direkt unter Mexiko-Stadt.
MX-QUE | Small, between Guanajuato and Hidalgo. | Klein, zwischen Guanajuato und Hidalgo.
MX-HID | North-east of Mexico City, above Puebla. | Nordöstlich von Mexiko-Stadt, über Puebla.
MX-GUA | In the middle of the country, east of Jalisco. | Mitten im Land, östlich von Jalisco.
MX-SLP | Inland, between Zacatecas and Veracruz. | Im Landesinneren, zwischen Zacatecas und Veracruz.
MX-ZAC | Inland, between Durango and San Luis Potosí. | Im Landesinneren, zwischen Durango und San Luis Potosí.
MX-AGU | Tiny, between Zacatecas and Jalisco. The name means "hot waters". | Winzig, zwischen Zacatecas und Jalisco. Der Name heißt „heiße Wasser“.
MX-DUR | Inland, directly below Chihuahua. | Im Landesinneren, direkt unter Chihuahua.
MX-TLA | The smallest state, almost surrounded by Puebla. | Der kleinste Staat, fast ganz von Puebla umgeben.
MX-DIF | The capital, a small unit of its own in the middle. | Die Hauptstadt, eine kleine eigene Einheit in der Mitte.

BR-RS | The southernmost tip, beside Uruguay. | Die Südspitze, neben Uruguay.
BR-RR | The northernmost tip, beside Venezuela. | Die Nordspitze, neben Venezuela.
BR-PA | The big one at the mouth of the Amazon, with Belém. | Der große an der Amazonasmündung, mit Belém.
BR-AC | The western tip, beside Peru. | Der westliche Zipfel, neben Peru.
BR-AP | On the coast beside French Guiana. | An der Küste neben Französisch-Guayana.
BR-MS | Below Mato Grosso, beside Paraguay. | Unter Mato Grosso, neben Paraguay.
BR-PR | Below São Paulo, with the Iguaçu Falls. | Unter São Paulo, mit den Iguaçu-Fällen.
BR-SC | The small one between Paraná and Rio Grande do Sul. | Der kleine zwischen Paraná und Rio Grande do Sul.
BR-AM | The largest state: rainforest around Manaus. | Der größte Staat: Regenwald rund um Manaus.
BR-RO | Beside Bolivia, between Amazonas and Mato Grosso. | Neben Bolivien, zwischen Amazonas und Mato Grosso.
BR-MT | The big one in the west. The name means "thick bush". | Der große im Westen. Der Name heißt „dichter Busch“.
BR-MA | On the north coast, the next one east of Pará. | An der Nordküste, der nächste östlich von Pará.
BR-PI | Long, with only a tiny bit of coast, between Maranhão and Ceará. | Lang, mit nur einem winzigen Stück Küste, zwischen Maranhão und Ceará.
BR-CE | On the north coast, with Fortaleza. | An der Nordküste, mit Fortaleza.
BR-RN | The north-eastern corner, with Natal. | Die Nordostecke, mit Natal.
BR-PB | A strip to the coast. The easternmost point of the American mainland lies here. | Ein Streifen bis zur Küste. Hier liegt der östlichste Punkt des amerikanischen Festlands.
BR-PE | The long thin one with Recife. | Der lange dünne mit Recife.
BR-AL | Small, on the coast below Pernambuco, named after its lagoons. | Klein, an der Küste unter Pernambuco, benannt nach seinen Lagunen.
BR-SE | The smallest state, between Alagoas and Bahia. | Der kleinste Staat, zwischen Alagoas und Bahia.
BR-BA | The large one on the east coast, with Salvador. | Der große an der Ostküste, mit Salvador.
BR-ES | The small one on the coast above Rio de Janeiro. | Der kleine an der Küste über Rio de Janeiro.
BR-RJ | The small one around the famous city. | Der kleine rund um die berühmte Stadt.
BR-SP | On the south-east coast, below Minas Gerais. Most people live here. | An der Südostküste, unter Minas Gerais. Hier leben die meisten Menschen.
BR-GO | In the middle, all around the Federal District. | In der Mitte, rund um den Bundesdistrikt.
BR-DF | The small rectangle with Brasília. | Das kleine Rechteck mit Brasília.
BR-MG | The large one inland, above Rio. The name means "general mines". | Der große im Landesinneren, über Rio. Der Name heißt „allgemeine Minen“.
BR-TO | In the middle, directly above Goiás. The youngest state (1988). | In der Mitte, direkt über Goiás. Der jüngste Staat (1988).

AU-WA | The whole western third, with Perth. | Das ganze westliche Drittel, mit Perth.
AU-NT | The middle at the top, with Darwin and Uluru. | Die Mitte oben, mit Darwin und dem Uluru.
AU-SA | The middle at the bottom, with Adelaide. | Die Mitte unten, mit Adelaide.
AU-QLD | The north-east with the spike, and the Great Barrier Reef. | Der Nordosten mit der Spitze und dem Great Barrier Reef.
AU-NSW | In the south-east, with Sydney. | Im Südosten, mit Sydney.
AU-VIC | The small one at the bottom right, with Melbourne. | Der kleine unten rechts, mit Melbourne.
AU-TAS | The island in the south. | Die Insel im Süden.
AU-ACT | The dot inside New South Wales: Canberra. | Der Punkt in New South Wales: Canberra.

IN-LA | The northernmost corner, high in the mountains. | Die nördlichste Ecke, hoch in den Bergen.
IN-AR | The north-eastern corner, beside China. | Die Nordostecke, neben China.
IN-SK | Tiny, between Nepal and Bhutan. | Winzig, zwischen Nepal und Bhutan.
IN-WB | From the Himalayas to the sea, beside Bangladesh, with Kolkata. | Vom Himalaya bis ans Meer, neben Bangladesch, mit Kalkutta.
IN-AS | The middle of the north-east, along the Brahmaputra. Tea grows here. | Die Mitte des Nordostens, am Brahmaputra. Hier wächst Tee.
IN-UT | In the Himalayas, beside the western end of Nepal. | Im Himalaya, neben dem Westende von Nepal.
IN-NL | In the north-east, beside Myanmar, above Manipur. | Im Nordosten, neben Myanmar, über Manipur.
IN-MN | In the north-east, between Nagaland and Mizoram. | Im Nordosten, zwischen Nagaland und Mizoram.
IN-MZ | The southern tip of the north-east. | Die Südspitze des Nordostens.
IN-TR | In the north-east, almost surrounded by Bangladesh. | Im Nordosten, fast ganz von Bangladesch umgeben.
IN-ML | Between Assam and Bangladesh: the "home of the clouds". | Zwischen Assam und Bangladesch: die „Heimat der Wolken“.
IN-PB | In the north-west, beside Pakistan. The name means "five rivers". | Im Nordwesten, neben Pakistan. Der Name heißt „fünf Flüsse“.
IN-RJ | The largest one, with the desert beside Pakistan. | Der größte, mit der Wüste neben Pakistan.
IN-GJ | The westernmost one, with the big peninsula. | Ganz im Westen, mit der großen Halbinsel.
IN-HP | In the Himalayas, between Punjab and China. | Im Himalaya, zwischen Punjab und China.
IN-JK | In the far north, beside Pakistan. | Weit im Norden, neben Pakistan.
IN-BR | Below the eastern half of Nepal, on the Ganges. | Unter der Osthälfte von Nepal, am Ganges.
IN-UP | On the Ganges, with the Taj Mahal. Most people live here. | Am Ganges, mit dem Taj Mahal. Hier leben die meisten Menschen.
IN-AP | On the east coast, above Tamil Nadu. | An der Ostküste, über Tamil Nadu.
IN-OR | On the east coast, below West Bengal. | An der Ostküste, unter Westbengalen.
IN-DH | Tiny pieces on the coast beside Gujarat. | Winzige Stücke an der Küste neben Gujarat.
IN-MH | On the west coast, with Mumbai. | An der Westküste, mit Mumbai.
IN-GA | The tiny one on the west coast, once Portuguese. | Der winzige an der Westküste, früher portugiesisch.
IN-KA | In the south-west, below Goa, with Bengaluru. | Im Südwesten, unter Goa, mit Bengaluru.
IN-KL | The narrow strip at the south-western tip. | Der schmale Streifen an der Südwestspitze.
IN-PY | A few small towns that were French, mostly inside Tamil Nadu. | Ein paar kleine Orte, die französisch waren, die meisten in Tamil Nadu.
IN-TN | The south-eastern tip, with Chennai. | Die Südostspitze, mit Chennai.
IN-LD | The islands in the west, off Kerala. | Die Inseln im Westen, vor Kerala.
IN-AN | The islands far in the east, towards Myanmar. | Die Inseln weit im Osten, Richtung Myanmar.
IN-JH | Directly below Bihar. The name means "land of forests". | Direkt unter Bihar. Der Name heißt „Waldland“.
IN-DL | The small one around the capital. | Das kleine rund um die Hauptstadt.
IN-CH | The dot between Punjab and Haryana, the capital of both. | Der Punkt zwischen Punjab und Haryana, die Hauptstadt von beiden.
IN-MP | In the middle. The name means "central province". | In der Mitte. Der Name heißt „mittlere Provinz“.
IN-CT | Between Madhya Pradesh and Odisha. | Zwischen Madhya Pradesh und Odisha.
IN-HR | Wraps around Delhi on three sides. | Liegt auf drei Seiten um Delhi herum.
IN-TG | Inland, with Hyderabad. Split off from Andhra Pradesh in 2014. | Im Landesinneren, mit Hyderabad. 2014 von Andhra Pradesh getrennt.
`;

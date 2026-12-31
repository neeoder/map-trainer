# Map Trainer

Learn to point out and name countries, capitals, flags and states on the map: <https://neeoder.github.io/map-trainer/>

- Continents, 197 countries, their capitals and flags, and the states of Germany, Austria, Switzerland, the USA, Canada, Mexico, Brazil, Australia and India
- A globe to turn or a flat map for everything except states: switch at any time, also in the middle of a question
- More topics to switch on: the flags of the German and US states, seas and oceans, regions, cities, mountains and deserts, rivers, islands, lakes, territories, neighbours, who is in the EU and NATO and pays in euros, languages, currencies, population, area and time zones
- Every name in English or German, switchable at any time; typed answers count in both languages
- **Learn** decides what to ask next: a new place needs three right answers with growing gaps, and comes back three times: after one to four hours, after four more, and on another day. Places you mix up are trained side by side. After a miss it shows how to tell the two apart and gives a memory hint. What is fully learned is refreshed after about two weeks, six weeks, four months and ten months.
- Statistics: how much of everything you know, minutes per day, how long the rest will take, and the places you miss or mix up most. What you know is shown in three colours or, if you like, in a smooth gradient
- Free practice, a final test and filling an empty map from memory. A pause button stops the clock.
- A map to look around: it shows what you know, or everything of a topic with borders and names. Its search finds any place in both languages, also with a small typo.
- The time zones as a map of the day: the land has the colour of its time, a slider moves the day around the world, and a tap shows everything with the same time
- The topics can be dragged into any order on the first page; Learn follows it
- Works on phones and offline. Your progress stays on your device. If you like, several devices keep each other up to date over a gist in your own GitHub account; it can also be moved once by QR code or link.

## How it is made

Plain HTML, CSS and JavaScript in `docs/`, without a framework or a server. The scripts in `tools/` prepare the maps.

```
cd tools
npm ci --ignore-scripts
node serve.mjs            # try the site on http://localhost:8796
node test-learn.mjs       # simulated learner
node test-refresh.mjs     # simulated year: what is still known with and without refreshing
node test-link.mjs        # progress to link and back
node test-sync.mjs        # several devices learn, are offline and upload at the same moment
node check-answers.mjs    # typed names in both languages
node check-hooks.mjs      # directions in the memory hints
node play-firefox.mjs     # answers every question, opens every page and searches every place in Firefox
node play-sync.mjs        # two browsers keep each other up to date over a stand-in for GitHub
node build-site.mjs       # after every change: offline list and version
```

`play-firefox.mjs` takes the path of the browser, a screen size, a language and one part of the test: `node play-firefox.mjs "<path>" 412 915 en pages`. The parts are `input`, `tools` and `new` (real mouse, touch and keys), `questions`, `globe`, `pages` and `search`; without the last word all of them run one after the other.

`play-test.js` is the robot behind that test. It also runs in the console of any browser: `const P = await import('/tools/play-test.js'); await P.everything('en')`.

To rebuild the maps, put the GeoJSON files named in `build-maps.mjs` from [natural-earth-vector](https://github.com/nvkelso/natural-earth-vector) into `tools/sources/<name>/<name>.geojson`. Then run `node build-maps.mjs <view> ...`, `node build-places.mjs` and `node check-names.mjs`. `node build-globe.mjs` makes the globe from the same files, `node build-extras.mjs` the seas, rivers, mountains and the like (`content/oceans.mjs` says which sea counts for which ocean). `node build-zones.mjs` makes the time zones from the states of the same source, `zone.tab` of the [IANA time zone database](https://www.iana.org/time-zones) and `content/zones.mjs` (which state has which time), `node build-about.mjs` the facts about the countries. `node check-area.mjs` compares the areas with the outlines.

The flags of the states come from Wikimedia Commons: `node get-state-flags.mjs` downloads them, `node build-state-flags.mjs <path to Firefox>` makes the files for the site.

## Thanks to

[Natural Earth](https://www.naturalearthdata.com) for borders and places (public domain), [flag-icons](https://github.com/lipis/flag-icons) for the flags of the countries (MIT), [Wikimedia Commons](https://commons.wikimedia.org) for the flags of the states, the [IANA time zone database](https://www.iana.org/time-zones) for the time zones (public domain) and [Geist](https://github.com/vercel/geist-font) for the font (OFL). The full notes are in `docs/licenses.txt`.

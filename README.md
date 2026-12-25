# Map Trainer

Learn to point out and name countries, capitals, flags and states on the map: <https://neeoder.github.io/map-trainer/>

- Continents, 197 countries, their capitals and flags, and the states of Germany, Austria, Switzerland, the USA, Canada, Mexico, Brazil, Australia and India
- A globe to turn or a flat map for continents, countries, oceans and seas: switch at any time, also in the middle of a question
- More topics to switch on: the flags of the German and US states, seas and oceans, regions, cities, mountains and deserts, rivers, islands, lakes, territories, neighbours, who is in the EU and NATO and pays in euros, languages, currencies and population
- Every name in English or German, switchable at any time; typed answers count in both languages
- **Learn** decides what to ask next: a new place needs three right answers with growing gaps, and comes back three times: after one to four hours, after four more, and on another day. Places you mix up are trained side by side. After a miss it shows how to tell the two apart and gives a memory hint.
- Statistics: how much of everything you know, minutes per day, how long the rest will take, and the places you miss or mix up most
- Free practice, a final test, filling an empty map from memory, and a map to look around that shows what you know, or simply everything of a topic with its borders
- The topics can be put in any order; Learn follows it
- Works on phones and offline. Your progress stays on your device and can be moved by QR code or link.

## How it is made

Plain HTML, CSS and JavaScript in `docs/`, without a framework or a server. The scripts in `tools/` prepare the maps.

```
cd tools
npm ci --ignore-scripts
node serve.mjs            # try the site on http://localhost:8796
node test-learn.mjs       # simulated learner
node test-link.mjs        # progress to link and back
node check-answers.mjs    # typed names in both languages
node check-hooks.mjs      # directions in the memory hints
node play-firefox.mjs     # answers every question and opens every page in Firefox
node build-site.mjs       # after every change: offline list and version
```

`play-test.js` is the robot behind the last test. It also runs in the console of any browser: `const P = await import('/tools/play-test.js'); await P.everything('en')`.

To rebuild the maps, put the GeoJSON files named in `build-maps.mjs` from [natural-earth-vector](https://github.com/nvkelso/natural-earth-vector) into `tools/sources/<name>/<name>.geojson`. Then run `node build-maps.mjs <view> ...`, `node build-places.mjs` and `node check-names.mjs`. `node build-globe.mjs` makes the globe from the same files, `node build-extras.mjs` the seas, rivers, mountains and the like (`content/oceans.mjs` says which sea counts for which ocean).

The flags of the states come from Wikimedia Commons: `node get-state-flags.mjs` downloads them, `node build-state-flags.mjs <path to Firefox>` makes the files for the site.

## Thanks to

[Natural Earth](https://www.naturalearthdata.com) for borders and places (public domain), [flag-icons](https://github.com/lipis/flag-icons) for the flags of the countries (MIT), [Wikimedia Commons](https://commons.wikimedia.org) for the flags of the states and [Geist](https://github.com/vercel/geist-font) for the font (OFL). The full notes are in `docs/licenses.txt`.

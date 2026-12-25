# Map Trainer

Learn to point out and name countries, capitals, flags and states on the map: <https://neeoder.github.io/map-trainer/>

- Continents, 197 countries, their capitals and flags, and the states of Germany, Austria, Switzerland, the USA, Canada, Mexico, Brazil, Australia and India
- Every name in English or German, switchable at any time; typed answers count in both languages
- **Learn** decides what to ask next: a new place needs three right answers with growing gaps, and is checked again in later sittings. Places you mix up are trained side by side.
- Free practice, a final test, and a map that shows what you know
- Works on phones and offline. Your progress stays on your device and can be moved by QR code or link.

## How it is made

Plain HTML, CSS and JavaScript in `docs/`, without a framework or a server. The scripts in `tools/` prepare the maps.

```
cd tools
npm ci --ignore-scripts
node serve.mjs            # try the site on http://localhost:8796
node test-learn.mjs       # simulated learner
node check-answers.mjs    # typed names in both languages
node build-site.mjs       # after every change: offline list and version
```

To rebuild the maps, put the GeoJSON files named in `build-maps.mjs` from [natural-earth-vector](https://github.com/nvkelso/natural-earth-vector) into `tools/sources/<name>/<name>.geojson`. Then run `node build-maps.mjs <view> ...`, `node build-places.mjs` and `node check-names.mjs`.

## Thanks to

[Natural Earth](https://www.naturalearthdata.com) for borders and places (public domain), [flag-icons](https://github.com/lipis/flag-icons) for the flags (MIT) and [Geist](https://github.com/vercel/geist-font) for the font (OFL). The full notes are in `docs/licenses.txt`.

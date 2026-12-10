# d0uble t1me

A binary clock and learning game for kids, built as an installable web app for tablets.
This is step 2 of the build plan: **clock mode**.

## What's here

| File | What it does |
| --- | --- |
| `index.html` | The page: top bar, the four light groups, and the bottom bar |
| `css/style.css` | All the looks. One variable, `--light`, sizes the whole clock |
| `js/time.js` | The binary logic (time to digits, digit to lights). No screen code, so it's easy to test |
| `js/app.js` | Clock mode: builds the lights, updates them, handles taps, keeps the screen awake |
| `js/bitsy.js` | Bitsy the firefly as SVG, plus what she says |
| `manifest.webmanifest` | Makes it installable (name, icon, full screen, landscape) |
| `sw.js` | The service worker. Saves the files so the app works offline |
| `fonts/` | Silkscreen and Nunito, saved locally for offline use (both SIL Open Font License) |
| `icons/` | App icons |

## Run it on your computer

Service workers and modules need a real web server, not a double-clicked file.

```
cd d0uble-t1me
python3 -m http.server 8000
```

Then open http://localhost:8000.

## Put it on a tablet

The tablet has to load it from an `https://` address. The easiest free option is GitHub Pages:
push this folder to a GitHub repository, turn on Pages in the repository settings, and open the link on the tablet.

- **iPad (Safari):** Share button, then **Add to Home Screen**.
- **Android (Chrome):** menu, then **Install app**.

After the first visit it works with no internet.

## Things to try changing (good for learning)

- Make the lights bigger or smaller: change `--light` in `css/style.css`.
- Change when Bitsy goes to sleep: `isNight()` in `js/time.js`.
- Give Bitsy new lines: `CLOCK_LINES` in `js/bitsy.js`.
- After changing any file, bump `VERSION` in `sw.js` so installed copies update.

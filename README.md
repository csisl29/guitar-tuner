# Ad-Free Tuner

A mobile-first tuner for guitar (acoustic, classical, and electric), ukulele, baritone ukulele, and guitalele, plus a chromatic tuner for any instrument. Zero ads, no sign-ups, just tune.

Open it in Chrome on an Android phone, choose an instrument, then play or sing a note. Instrument pages compare the pitch only against the selected string and show **Tighten ↑**, **Loosen ↓**, or **In tune ✓**. The chromatic tuner maps any note to the nearest pitch.

## Features

- Zero ads, no sign-ups, and no app needed
- Microphone pitch detection with the Web Audio API
- McLeod Pitch Method detection via `pitchy`
- One-tap flow on instrument pages: select a string to start listening, then Stop or wait for 60 seconds of silence
- Chromatic tuning for any instrument, winds, brass, and voice
- Simple dial display on the guitar, ukulele, baritone ukulele and guitalele pages; the Chromatic tuner also offers an optional resonance view
- Chord Checker for beginner guitar and ukulele chords
- Wide selected-string matching, even when a string is badly flat or sharp
- Fast pluck lock and a short hold after the note decays
- Screen wake lock while tuning
- Installable PWA for an Android home screen

## Scripts

```bash
npm install
npm test
npm run dev
npm run build
npm run preview
python3 scripts/generate-og-image.py
```

Microphone access requires HTTPS or localhost.

## GitHub Pages

The production site is [https://adfreetuner.com/](https://adfreetuner.com/). The `dev` branch preview is [https://adfreetuner.com/dev/](https://adfreetuner.com/dev/). Vite `base` reads `VITE_BASE_PATH` (default `/`) so assets, the PWA manifest, and the service worker stay under the matching path. Each scope uses its own service-worker cache.

Pushes to `main` or `dev` run `.github/workflows/deploy-pages.yml`, which builds `main` at `/` and `dev` at `/dev/`, writes `adfreetuner.com` into the Pages `CNAME` file, then deploys the combined site. In the repository settings, set **Pages** to **GitHub Actions** and set the custom domain to `adfreetuner.com`. Point the apex domain at GitHub Pages with the registrar DNS records GitHub documents for custom domains. GitHub Pages for a private repository requires GitHub Pro, Team, or Enterprise; a public repository can use Pages on GitHub Free.

The guitar tuner is at [https://adfreetuner.com/guitar/](https://adfreetuner.com/guitar/). Keep `acousticguitar/index.html` in place: it redirects the old `/acousticguitar/` address to the new one, preserving query strings and fragments. It loads neither the app nor analytics.

# Acoustic Guitar Tuner

A mobile-first acoustic guitar tuner for standard tuning: **E2 A2 D3 G3 B3 E4**.

Open it in Chrome on an Android phone, select a string below, then pluck it on your guitar. The tuner compares the pitch only against the selected string and shows **Tighten ↑**, **Loosen ↓**, or **In tune ✓**.

## Features

- Microphone pitch detection with the Web Audio API
- McLeod Pitch Method detection via `pitchy`, including low E down to about 65 Hz
- One-tap flow: select a string to start listening, then Stop or wait for 60 seconds of silence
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
```

Microphone access requires HTTPS or localhost.

## GitHub Pages

The production site is [https://csisl29.github.io/guitar-tuner/](https://csisl29.github.io/guitar-tuner/). The `dev` branch preview is [https://csisl29.github.io/guitar-tuner/dev/](https://csisl29.github.io/guitar-tuner/dev/). Vite `base` reads `VITE_BASE_PATH` (default `/guitar-tuner/`) so assets, the PWA manifest, and the service worker stay under the matching path. Each scope uses its own service-worker cache.

Pushes to `main` or `dev` run `.github/workflows/deploy-pages.yml`, which builds `main` at `/guitar-tuner/` and `dev` at `/guitar-tuner/dev/`, then deploys the combined site. In the repository settings, set **Pages** to **GitHub Actions**. GitHub Pages for a private repository requires GitHub Pro, Team, or Enterprise; a public repository can use Pages on GitHub Free.

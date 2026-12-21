# Guitar Tuner

A mobile-first acoustic guitar tuner for standard tuning: **E2 A2 D3 G3 B3 E4**.

Open it in Chrome on an Android phone, tap **Start**, pick the string you are tuning, and pluck that string. The tuner compares the pitch only against the selected string and shows **Too flat**, **Too sharp**, or **In tune**. Tap **Off** when you are done.

## Features

- Microphone pitch detection with the Web Audio API
- YIN fundamental-frequency estimation, including low E at 82.41 Hz
- Manual string-by-string flow: Start → pick a string → Off
- Wide selected-string matching, even when a string is badly flat or sharp
- Fast pluck lock and a short hold after the note decays
- Reference tones for the selected string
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

The production site is [https://csisl29.github.io/guitar-tuner/](https://csisl29.github.io/guitar-tuner/). Vite `base` is `/guitar-tuner/` so assets, the PWA manifest, and the service worker stay under that path.

Pushes to `main` run `.github/workflows/deploy-pages.yml`, which tests, builds, and deploys `dist/`. In the repository settings, set **Pages** to **GitHub Actions**. GitHub Pages for a private repository requires GitHub Pro, Team, or Enterprise; a public repository can use Pages on GitHub Free.

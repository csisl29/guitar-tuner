# Guitar Tuner

A mobile-first acoustic guitar tuner for standard tuning: **E2 A2 D3 G3 B3 E4**.

Open it in Chrome on an Android phone, tap **Start**, allow the microphone, and pluck a string. The tuner auto-detects the nearest open string. Tap a string to lock it, or play a reference tone for that string.

## Features

- Microphone pitch detection with the Web Audio API
- YIN fundamental-frequency estimation, including low E at 82.41 Hz
- Noise gate and needle damping for a calm readout
- Standard tuning only, with auto-detect and tap-to-lock
- Reference tones for each string
- A4 reference selector, default 440 Hz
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

# adfreetuner update 7: true resonance (spectrum) view

This update goes **on top of update 6** (`adfreetuner-seo-olive.zip`). Apply update 6 first if you haven't already.

It replaces the old bars display with a real spectrum view that analyses the microphone sound, adds the Chromatic card subtitle "Any note · Dial or resonance view", and fixes the guitar title overlapping the Acoustic/Electric switch on very narrow phones. The dial stays the default. See `SCOPE.md` for how it works and its limits.

## Files in this zip

Changed:
- `acousticguitar/index.html`, `ukulele/index.html`, `baritoneukulele/index.html`, `guitalele/index.html`, `chromatic/index.html` (new icon on the resonance switch)
- `index.html` (Chromatic card subtitle)
- `src/main.ts`, `src/chromatic.ts`
- `src/style.css`
- `src/ui/display-mode.ts` (comment only)
- `src/audio/engine.ts` (adds one read-only getter, `getSpectrumTap()`; nothing else changed)
- `tests/display-privacy.test.ts`

New:
- `src/ui/spectrum.ts`
- `tests/spectrum.test.ts`

Delete (no longer used):
- `src/ui/resonance.ts` (the old bars display)

Nothing new needs installing.

## Steps (Windows, Command Prompt)

1. Open Command Prompt and go to your repo folder. Change the path if yours is somewhere else:

```bat
cd C:\GitHub\guitar-tuner
```

2. Switch to the dev branch:

```bat
git checkout dev
```

3. Get the latest version:

```bat
git pull
```

4. Extract `adfreetuner-resonance.zip` into your `guitar-tuner` folder. In File Explorer, right-click the zip, choose **Extract All...**, set the destination to your `guitar-tuner` folder, and choose **Replace the files in the destination** when asked. The zip keeps the folder structure, so each file lands in the right place.

5. Delete the old bars display file:

```bat
del src\ui\resonance.ts
```

6. Check which files changed. You should see `src/ui/resonance.ts` marked as deleted:

```bat
git status
```

7. Run the tests:

```bat
npm test
```

You should see **17 passed** test files and **219 passed** tests.

8. Build the site:

```bat
npm run build
```

9. Stage all the changes, including the deleted file:

```bat
git add -A
```

10. Commit them:

```bat
git commit -m "Replace bars display with true resonance spectrum view"
```

11. Push to dev:

```bat
git push
```

12. Wait a minute or two for the deploy, then check https://adfreetuner.com/dev/acousticguitar/ on your phone. Tap the small wave icon next to the note name to switch to the resonance view, select a string and pluck it. If you still see the old look, close the tab and open it again, because the app keeps a saved copy of the page. When you're happy, merge dev into main to publish it on https://adfreetuner.com/.

## Notes

- `changes.diff` shows the exact differences against update 6. You don't need to do anything with this file.
- `screenshots/` shows the guitar page in resonance view (in tune and flat), chromatic in resonance view, the guitar dial view (unchanged apart from the new switch icon), the homepage, and the guitar header at 320 and 340 px wide.
- The screenshots use a synthetic plucked tone (110 Hz for the A string, and 107 Hz for the flat example) played into a fake microphone in desktop Chrome.

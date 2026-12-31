# Update 10: Chord Checker (Guitar & Ukulele)

Apply this zip **on top of Update 9** (`adfreetuner-share.zip`) on your `dev` branch.

- **No files need to be deleted or moved.** This complete zip replaces the earlier version of Update 10, so you can apply it directly on top of Update 9 or on top of the earlier Update 10.
- The guitar, ukulele, baritone ukulele and guitalele tuner pages now show only the simple dial. The Chromatic tuner keeps the Dial / Resonance switch.
- This update adds the new `/guitar/chords/` and `/ukulele/chords/` pages, the Chord Checker homepage card, subtle "Check your chords →" links on the Guitar and Ukulele tuner pages, the `src/chords/` analysis module, and unit tests.
- `src/audio/engine.ts` and all pitch-tuning files (`src/pitch/`) are untouched.

## Step-by-step (Windows Command Prompt)

1. Open Command Prompt and go to your repo folder:

```cmd
cd C:\GitHub\guitar-tuner
```

2. Make sure you are on the `dev` branch:

```cmd
git checkout dev
```

3. Extract `adfreetuner-chord-checker.zip` into `C:\GitHub\guitar-tuner` and choose **Replace all** when Windows asks about existing files.
   *(Tip: you can delete `INSTRUCTIONS.md`, `SCOPE.md`, `changes.diff`, and the `screenshots` folder from your repo folder after reading them so they aren't committed to git, or keep them somewhere outside the repo.)*

4. Run the test suite (should pass 21 test files / 274 tests):

```cmd
npm test
```

5. Run the production build to confirm TypeScript and Vite succeed:

```cmd
npm run build
```

6. (Optional) Preview the site locally in your browser:

```cmd
npm run preview
```

7. Check which files changed:

```cmd
git status
```

8. Stage the repo files (if you removed `INSTRUCTIONS.md`, `SCOPE.md`, `changes.diff`, and `screenshots` first, `git add -A` is clean):

```cmd
git add README.md index.html guitar ukulele baritoneukulele guitalele privacy public/sitemap.xml src vite.config.ts tests
```

9. Commit your changes:

```cmd
git commit -m "Add Guitar and Ukulele Chord Checker"
```

10. Push to your `dev` branch so the `/dev/` preview updates:

```cmd
git push origin dev
```

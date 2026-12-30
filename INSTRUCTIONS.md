# adfreetuner update 9: add a Share link

This update goes **on top of update 8** (`adfreetuner-guitar-url.zip`). Apply update 8 first if you haven't already.

All seven pages (homepage, guitar, ukulele, baritone ukulele, guitalele, chromatic and privacy) now end with a centred line, **Share · Donate · Privacy**, below the footer. The three links are emerald, slightly larger, medium weight and have small line icons. They still look like links, with no filled backgrounds or borders.

Share opens the device's share sheet with the public address of the current page on https://adfreetuner.com/, even when you're testing on `/dev/`. If the device can't share, it copies the link and shows **Link copied** for two seconds. If copying also fails, it shows the link in a selected text field so you can copy it yourself. Donate still opens Ko-fi. Tuning behaviour is unchanged.

The sharing code is in the new file `src/ui/share.ts`. The colours and spacing are under `.home-links` in `src/style.css`.

## Steps (Windows, Command Prompt)

1. Open Command Prompt and go to your repo folder. Change the path if yours is somewhere else:

```bat
cd C:\GitHub\guitar-tuner
```

2. Switch to the dev branch:

```bat
git checkout dev
```

3. If you have already committed and pushed update 8, get the latest version. If update 8 is applied but not committed yet, skip this step:

```bat
git pull
```

4. Extract `adfreetuner-share.zip` into your `guitar-tuner` folder. In File Explorer, right-click the zip, choose **Extract All...**, set the destination to your `guitar-tuner` folder, and choose **Replace the files in the destination** when asked.

You don't need to delete or rename any website files for this update.

5. Check which files changed:

```bat
git status
```

6. Run the tests:

```bat
npm test
```

You should see **19 passed** test files and **249 passed** tests.

7. Build the site:

```bat
npm run build
```

8. Stage only the website changes. This leaves out the instructions, diff and screenshots from the zip:

```bat
git add baritoneukulele/index.html chromatic/index.html guitalele/index.html guitar/index.html index.html privacy/index.html src/chromatic.ts src/home.ts src/main.ts src/privacy.ts src/style.css src/ui/share.ts tests/footer.test.ts tests/install-footer-headstock.test.ts tests/share.test.ts ukulele/index.html
```

9. Commit them:

```bat
git commit -m "Add Share link and make bottom links more noticeable"
```

10. Push to dev:

```bat
git push
```

11. Wait a minute or two for the deploy, then check https://adfreetuner.com/dev/ and https://adfreetuner.com/dev/guitar/ on your phone and computer. Tap Share at the bottom. The shared address should be the public https://adfreetuner.com/ one. When you're happy, merge dev into main to publish it on https://adfreetuner.com/.

## Optional cleanup

You can delete the helper files that came with this zip:

```bat
del INSTRUCTIONS.md changes.diff
```

```bat
del screenshots\guitar-bottom-320x844.png screenshots\guitar-bottom-390x844.png screenshots\guitar-link-copied-390x844.png screenshots\guitar-manual-copy-390x844.png screenshots\home-bottom-320x844.png screenshots\home-bottom-390x844.png
```

```bat
rmdir screenshots
```


## Files in this zip

- `baritoneukulele/index.html`
- `chromatic/index.html`
- `guitalele/index.html`
- `guitar/index.html`
- `index.html`
- `privacy/index.html`
- `src/chromatic.ts`
- `src/home.ts`
- `src/main.ts`
- `src/privacy.ts`
- `src/style.css`
- `src/ui/share.ts` (new)
- `tests/footer.test.ts`
- `tests/install-footer-headstock.test.ts`
- `tests/share.test.ts` (new)
- `ukulele/index.html`

Nothing new needs installing. This change doesn't need anything in Google Search Console or Bing Webmaster Tools.

## Notes

- `changes.diff` shows the exact differences against update 8. You don't need to do anything with this file.
- `screenshots/` shows the bottom of the homepage and guitar page at 390px and 320px wide, plus the copied-link confirmation and the manual copy fallback.

# adfreetuner update 8: move the guitar tuner to /guitar/

This update goes **on top of update 7** (`adfreetuner-resonance.zip`). Apply update 7 first if you haven't already.

The guitar tuner moves from `/acousticguitar/` to `/guitar/`. The old address stays as a small redirect page, so bookmarks, shared links, Google results and installed apps still reach the guitar tuner. The dev site redirects within `/dev/`. Tuning behaviour is unchanged.

Every page (homepage, guitar, ukulele, baritone ukulele, guitalele, chromatic and privacy) now ends with one centred line, **Donate · Privacy**, in the homepage's small grey underlined style. Donate opens your existing Ko-fi page. The ukulele, baritone ukulele and guitalele footers contained only these links and their support heading, so those footers were removed rather than leaving empty boxes. The guitar and chromatic tuning tips remain.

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

4. **Before extracting**, rename the old guitar folder to `guitar`. This keeps the file's history in Git:

```bat
git mv acousticguitar guitar
```

Don't delete the old folder instead. If this command reports an error, stop and check `git status`. If you already extracted the zip first and both `guitar` and `acousticguitar` exist, skip this rename and extract the zip again; the extracted files already put both pages in the right place.

5. Extract `adfreetuner-guitar-url.zip` into your `guitar-tuner` folder. In File Explorer, right-click the zip, choose **Extract All...**, set the destination to your `guitar-tuner` folder, and choose **Replace the files in the destination** when asked. This creates `guitar\index.html` and recreates `acousticguitar\index.html` as the new redirect page.

**Keep both folders.** Don't delete `acousticguitar` afterwards: it is the redirect that keeps old links working. This update doesn't require deleting any files.

6. Check which files changed:

```bat
git status
```

7. Run the tests:

```bat
npm test
```

You should see **18 passed** test files and **230 passed** tests.

8. Build the site:

```bat
npm run build
```

9. Stage only the website changes. This leaves out the instructions, diff and screenshots from the zip:

```bat
git add README.md acousticguitar/index.html baritoneukulele/index.html chromatic/index.html guitalele/index.html guitar/index.html index.html privacy/index.html public/sitemap.xml public/sw.js src/style.css tests/base-path.test.ts tests/display-privacy.test.ts tests/footer.test.ts tests/guitalele.test.ts tests/guitar-url.test.ts tests/install-footer-headstock.test.ts tests/seo.test.ts tests/specialty.test.ts tests/ukulele.test.ts ukulele/index.html vite.config.ts
```

10. Commit them:

```bat
git commit -m "Move guitar tuner to /guitar/ and unify donate and privacy links"
```

11. Push to dev:

```bat
git push
```

12. Wait a minute or two for the deploy, then check https://adfreetuner.com/dev/acousticguitar/ on your phone. It should open https://adfreetuner.com/dev/guitar/. When you're happy, merge dev into main to publish it on https://adfreetuner.com/.

## Optional cleanup

You can delete the helper files that came with this zip:

```bat
del INSTRUCTIONS.md changes.diff
```

```bat
del screenshots\guitar-bottom-390x844.png screenshots\home-bottom-390x844.png
```

```bat
rmdir screenshots
```


## After publishing to main

In Google Search Console, submit `https://adfreetuner.com/sitemap.xml` again, then use URL Inspection on `https://adfreetuner.com/guitar/` and click **Request indexing**. Optionally inspect the old `https://adfreetuner.com/acousticguitar/` URL later to confirm Google lists `/guitar/` as canonical. You don't need the Change of Address tool or a removal request. Leave the old redirect in place permanently. Bing Webmaster Tools is optional; you can resubmit the same sitemap there.

## Installed apps

The service worker cache changes from v2 to v3. Online visits already load the latest page from the network, so an old bookmark reaches the redirect even before the service worker updates. When the new service worker starts, it removes the old cached guitar page, keeps other saved pages for offline use, and sends offline visits to the old address on to `/guitar/`. Production and dev caches remain separate. The app manifest still opens the homepage.

## Files in this zip

- `README.md`
- `acousticguitar/index.html`
- `baritoneukulele/index.html`
- `chromatic/index.html`
- `guitalele/index.html`
- `guitar/index.html` (new)
- `index.html`
- `privacy/index.html`
- `public/sitemap.xml`
- `public/sw.js`
- `src/style.css`
- `tests/base-path.test.ts`
- `tests/display-privacy.test.ts`
- `tests/footer.test.ts`
- `tests/guitalele.test.ts`
- `tests/guitar-url.test.ts` (new)
- `tests/install-footer-headstock.test.ts`
- `tests/seo.test.ts`
- `tests/specialty.test.ts`
- `tests/ukulele.test.ts`
- `ukulele/index.html`
- `vite.config.ts`

Nothing new needs installing.

## Notes

- `changes.diff` shows the exact differences against update 7. You don't need to do anything with this file.
- `screenshots/` shows the bottom of the guitar page and the homepage at 390×844.

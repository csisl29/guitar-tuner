# adfreetuner.com update 6: SEO titles, olive logo, card icons, display switch and privacy page

Apply this **on top of** update 5 (`adfreetuner-no-glow.zip`). If you have already applied update 5, this is the only zip you need.

This zip contains the complete update 6, including the chosen logo and the updated privacy page. If you already applied the earlier version of update 6, extract this zip over it and replace the files.

## What changed

- **Search titles and descriptions:** every page now has a search-friendly title, such as "Free Online Guitar Tuner – No Ads | Ad-Free Tuner". The old "No Ads Forever" wording is gone. The share preview titles and descriptions match. `sitemap.xml` now includes the privacy page and a last-modified date of 2026-12-29.
- **Share image:** `og-image.png` uses the new light emerald look and the olive logo.
- **FAQ data:** the ukulele, baritone ukulele, guitalele and chromatic pages now include FAQ structured data that matches the questions shown on each page. The chromatic page has a short visible FAQ in its footer.
- **Privacy page:** there is a new page at `/privacy/`, linked from every page.
- **Logo:** the top-left logo on every page is now an olive branch used as the needle of a tuner dial. The browser tab icon and the installed app icons use the same logo.
- **Homepage card icons:** all five icons are the same size, and each instrument has its own shape.
- **Display switch:** each tuner page has a small switch beside the note name. It changes between the dial and a new resonance view, which shows bars that settle and turn green when the string is in tune. Your choice is remembered on your device.

Tuning behaviour is unchanged. No files need deleting, and nothing new needs installing.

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

4. Extract `adfreetuner-seo-olive.zip` into your `guitar-tuner` folder. In File Explorer, right-click the zip, choose **Extract All...**, set the destination to your `guitar-tuner` folder, and choose **Replace the files in the destination** when asked. The zip keeps the folder structure, so each file lands in the right place, including the new `privacy` folder.

5. Check which files changed:

```bat
git status
```

6. Run the tests:

```bat
npm test
```

You should see **16 passed** test files and **204 passed** tests.

7. Build the site:

```bat
npm run build
```

8. Stage all the changes:

```bat
git add -A
```

9. Commit them:

```bat
git commit -m "Update SEO titles, add olive logo, new card icons, display switch and privacy page"
```

10. Push to dev:

```bat
git push
```

11. Wait a minute or two for the deploy, then check https://adfreetuner.com/dev/ on your phone, including https://adfreetuner.com/dev/privacy/. If you still see the old look, close the tab and open it again, because the app keeps a saved copy of the page. When you're happy, merge dev into main to publish it on https://adfreetuner.com/. After publishing, resubmit the sitemap in Google Search Console.

## Notes

- `changes.diff` shows the exact differences against update 5. You don't need to do anything with this file.
- `screenshots/` shows the pages at phone size, both display modes, the logo variants and the new share image.
- `scripts/og-image.html` is the source of the share image. The old Python scripts now stop without changing anything, so they can't overwrite the new images with the old designs.

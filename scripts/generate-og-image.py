#!/usr/bin/env python3
"""Social preview image (public/og-image.png, 1200x630).

Since December 2026 the preview uses the light emerald look and the olive
branch logo. It is rendered from scripts/og-image.html in a browser, for
example with Playwright or by opening the file and taking a 1200x630
screenshot. This script no longer draws the old dark card, so it refuses to
write anything.

The card shows "Ad-Free", "Guitar & Ukulele Tuner" and
"Zero Ads · No Sign-Ups · Just Tune", with the Guitar, Ukulele,
Baritone Ukulele, Guitalele and Chromatic icons underneath.
"""

raise SystemExit(
    "public/og-image.png is rendered from scripts/og-image.html. "
    "Open that file in a browser at 1200x630 and save a screenshot instead."
)

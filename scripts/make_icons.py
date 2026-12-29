#!/usr/bin/env python3
"""App icons (icon-192.png, icon-512.png, apple-touch-icon.png).

Since December 2026 the app icons use the olive branch needle and tuner dial logo on
the deep emerald background, rendered from public/favicon.svg in a browser.
The 192 and 512 px icons are maskable, so the logo is kept inside the safe
zone. This script no longer draws the old gauge, so it refuses to write
anything.
"""

raise SystemExit(
    "The app icons are rendered from public/favicon.svg. "
    "Render that file at 180, 192 and 512 px instead."
)

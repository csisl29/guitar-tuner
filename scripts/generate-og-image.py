#!/usr/bin/env python3
"""Generate the 1200x630 Ad-Free Tuner social preview card."""

from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "public" / "og-image.png"
WIDTH, HEIGHT = 1200, 630

BG = (7, 9, 12)
PANEL = (12, 16, 22)
LINE = (36, 48, 64)
TEXT = (246, 241, 232)
MUTED = (154, 166, 181)
GOLD = (228, 177, 90)
GOLD_SOFT = (243, 208, 138)
GREEN = (62, 224, 138)


INTER_VARIABLE = "/usr/share/fonts/truetype/sand-box/google/Inter/Inter-VariableFont_opsz,wght.ttf"
WEIGHTS = {"Bold": "Bold", "Medium": "Medium", "SemiBold": "SemiBold", "Regular": "Regular"}


def font(name: str, size: int) -> ImageFont.FreeTypeFont:
    macos_path = f"/usr/share/fonts/truetype/macos/{name}"
    if Path(macos_path).exists():
        return ImageFont.truetype(macos_path, size)
    loaded = ImageFont.truetype(INTER_VARIABLE, size)
    weight = name.removeprefix("Inter-").removesuffix(".ttf")
    loaded.set_variation_by_name(WEIGHTS.get(weight, "Regular"))
    return loaded


def main() -> None:
    image = Image.new("RGB", (WIDTH, HEIGHT), BG)
    draw = ImageDraw.Draw(image)

    draw.rounded_rectangle((28, 28, WIDTH - 28, HEIGHT - 28), radius=28, outline=LINE, width=2)
    draw.rounded_rectangle((48, 48, WIDTH - 48, HEIGHT - 48), radius=22, fill=PANEL)

    # Centered tuner dial and needle mark
    dial_cx, dial_cy, dial_r = 117, 140, 30
    draw.arc((dial_cx - dial_r, dial_cy - dial_r, dial_cx + dial_r, dial_cy + dial_r), 180, 360, fill=GOLD, width=6)
    draw.line((dial_cx, dial_cy, dial_cx, dial_cy - dial_r + 2), fill=GREEN, width=4)
    draw.ellipse((dial_cx - 5, dial_cy - 5, dial_cx + 5, dial_cy + 5), fill=GOLD)

    title_font = font("Inter-Bold.ttf", 46)
    draw.text((156, 104), "Ad-Free", font=title_font, fill=TEXT)
    adfree_w = draw.textbbox((156, 104), "Ad-Free", font=title_font)[2]
    draw.text((adfree_w + 14, 104), "Guitar & Ukulele Tuner", font=title_font, fill=GOLD_SOFT)

    draw.text(
        (92, 196),
        "Zero Ads · No Sign-Ups · Just Tune",
        font=font("Inter-Medium.ttf", 28),
        fill=MUTED,
    )
    draw.rounded_rectangle((92, 250, 250, 258), radius=4, fill=GOLD)

    families = [
        "Guitar",
        "Ukulele",
        "Baritone Ukulele",
        "Guitalele",
        "Chromatic",
    ]
    x = 92
    y = 292
    chip_font = font("Inter-SemiBold.ttf", 22)
    for label in families:
        bbox = draw.textbbox((0, 0), label, font=chip_font)
        chip_w = bbox[2] - bbox[0] + 32
        draw.rounded_rectangle((x, y, x + chip_w, y + 46), radius=14, outline=LINE, width=2, fill=BG)
        draw.text((x + 16, y + 9), label, font=chip_font, fill=TEXT)
        x += chip_w + 10

    draw.text(
        (92, 372),
        "Guitar, ukulele, baritone ukulele, guitalele and chromatic.",
        font=font("Inter-Regular.ttf", 26),
        fill=MUTED,
    )
    draw.text((92, 520), "adfreetuner.com", font=font("Inter-SemiBold.ttf", 28), fill=GOLD)

    # Compact tuning gauge, kept clear of the family chips
    cx, cy, radius = 1010, 455, 92
    draw.arc((cx - radius, cy - radius, cx + radius, cy + radius), 200, 340, fill=LINE, width=14)
    draw.arc((cx - radius, cy - radius, cx + radius, cy + radius), 250, 290, fill=GREEN, width=14)
    draw.line((cx, cy, cx, cy - 66), fill=GOLD, width=5)
    draw.ellipse((cx - 8, cy - 8, cx + 8, cy + 8), fill=GOLD)

    image.save(OUT, format="PNG", optimize=True)
    print(f"wrote {OUT} ({WIDTH}x{HEIGHT})")


if __name__ == "__main__":
    main()

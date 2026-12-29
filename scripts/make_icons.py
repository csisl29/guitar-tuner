#!/usr/bin/env python3
"""Old gauge-style PNG app icons.

Since December 2026 the app icons (icon-192.png, icon-512.png, apple-touch-icon.png)
are the emerald guitar logo on a light background, rendered from public/favicon.svg in a browser. Running this
script would replace them with the old gauge, so it now refuses to write anything.
"""

from __future__ import annotations

import math
import struct
import zlib
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1] / "public"


def chunk(tag: bytes, data: bytes) -> bytes:
    return struct.pack(">I", len(data)) + tag + data + struct.pack(">I", zlib.crc32(tag + data) & 0xFFFFFFFF)


def write_png(path: Path, size: int, pixels: list[tuple[int, int, int, int]]) -> None:
    raw = bytearray()
    for y in range(size):
        raw.append(0)
        for x in range(size):
            raw.extend(pixels[y * size + x])
    ihdr = struct.pack(">IIBBBBB", size, size, 8, 6, 0, 0, 0)
    png = b"\x89PNG\r\n\x1a\n" + chunk(b"IHDR", ihdr) + chunk(b"IDAT", zlib.compress(bytes(raw), 9)) + chunk(b"IEND", b"")
    path.write_bytes(png)


def lerp(a: float, b: float, t: float) -> float:
    return a + (b - a) * t


def draw_icon(size: int) -> list[tuple[int, int, int, int]]:
    pixels: list[tuple[int, int, int, int]] = []
    cx = cy = (size - 1) / 2
    radius = size * 0.46
    arc_r = size * 0.30
    arc_cy = size * 0.60

    for y in range(size):
        for x in range(size):
            dx = x - cx
            dy = y - cy
            dist = math.hypot(dx, dy)
            corner = size * 0.18
            # Rounded-square mask
            ax = abs(dx) - (cx - corner)
            ay = abs(dy) - (cy - corner)
            outside = False
            if ax > 0 and ay > 0 and math.hypot(ax, ay) > corner:
                outside = True
            elif abs(dx) > cx or abs(dy) > cy:
                outside = True

            if outside:
                pixels.append((0, 0, 0, 0))
                continue

            r, g, b = 7, 9, 12

            adx = x - cx
            ady = y - arc_cy
            adist = math.hypot(adx, ady)
            angle = math.atan2(ady, adx)
            on_arc = abs(adist - arc_r) < size * 0.035 and -math.pi <= angle <= 0
            if on_arc:
                r, g, b = 228, 177, 90

            # Needle
            needle_top = size * 0.30
            if abs(x - cx) < size * 0.018 and needle_top <= y <= arc_cy:
                r, g, b = 62, 224, 138

            hub = math.hypot(x - cx, y - arc_cy)
            if hub < size * 0.045:
                r, g, b = 228, 177, 90

            pixels.append((r, g, b, 255))
    return pixels


def main() -> None:
    raise SystemExit(
        "Not written: the app icons are now the guitar logo from public/favicon.svg. "
        "Edit that file and re-export the PNGs instead of running this script."
    )
    ROOT.mkdir(parents=True, exist_ok=True)
    for size, name in ((192, "icon-192.png"), (512, "icon-512.png"), (180, "apple-touch-icon.png")):
        write_png(ROOT / name, size, draw_icon(size))


if __name__ == "__main__":
    main()

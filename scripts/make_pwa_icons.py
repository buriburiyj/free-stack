#!/usr/bin/env python3
"""Generate free-stack PWA icons (192, 512, maskable 512) matching public/icons/icon.svg."""
from pathlib import Path
from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "public" / "icons"
OUT.mkdir(parents=True, exist_ok=True)

BG = (23, 25, 30, 255)          # #17191e
BAR_LIGHT = (143, 180, 255, 255)  # #8fb4ff
BAR_MID = (76, 126, 232, 255)     # #4c7ee8
BAR_TOP = (233, 237, 245, 255)    # #e9edf5


def make_icon(size, maskable=False):
    S = 4
    big = size * S
    img = Image.new("RGBA", (big, big), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    if maskable:
        d.rectangle([0, 0, big, big], fill=BG)
        # Keep artwork inside the 80% safe zone.
        scale = 0.70
    else:
        radius = int(big * (14 / 64))
        d.rounded_rectangle([0, 0, big - 1, big - 1], radius=radius, fill=BG)
        scale = 1.0
    # Original 64-unit viewBox artwork: bars at x=14..50 (36 wide), y=19/29/39 h=7
    unit = big / 64.0 * scale
    ox = (big - 64.0 * unit) / 2.0
    oy = (big - 64.0 * unit) / 2.0

    def rect(x, y, w, h, fill, r=2):
        x0 = ox + x * unit
        y0 = oy + y * unit
        rad = max(1, int(r * unit))
        d.rounded_rectangle([x0, y0, x0 + w * unit, y0 + h * unit], radius=rad, fill=fill)

    rect(14, 39, 36, 7, BAR_LIGHT)
    rect(14, 29, 36, 7, BAR_MID)
    rect(14, 19, 22, 7, BAR_TOP)
    return img.resize((size, size), Image.LANCZOS)


def main():
    make_icon(192).save(OUT / "icon-192.png", optimize=True)
    make_icon(512).save(OUT / "icon-512.png", optimize=True)
    make_icon(512, maskable=True).save(OUT / "icon-maskable-512.png", optimize=True)
    print("icons written:", sorted(p.name for p in OUT.glob("icon-*.png")))


if __name__ == "__main__":
    main()

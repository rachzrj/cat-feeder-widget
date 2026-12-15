#!/usr/bin/env python3
"""Crops the two scene pictures (art/source/scene-before.png, scene-after.png) into the
background of each widget size. Writes art/bg/<size>-<state>.jpg at 3x.

  small   162 x 162   cats across the top, cushion below
  medium  342 x 162   cats on the left; the blue and the cushion carry on to the right
  large   342 x 358   a band of blue, the cats, a wide cushion
  xl      342 x 554   the whole picture

Usage: python3 art/make_backgrounds.py     (needs Pillow)
"""
import os
from PIL import Image, ImageOps

HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(HERE, "source")
OUT = os.path.join(HERE, "bg")
os.makedirs(OUT, exist_ok=True)
K = 3  # pixels per point

# Where each crop starts (y, in source pixels), per state: tuned so the cats clear the title and the buttons.
TOP = {"small": {"before": 775, "after": 722}, "medium": {"before": 775, "after": 722}, "large": {"before": 730, "after": 660}, "xl": {"before": 300, "after": 300}}

def tall(img, h):
    """Make the picture at least h tall: more cushion at the bottom, from its clean last rows."""
    if img.height >= h:
        return img
    out = Image.new("RGB", (img.width, h))
    out.paste(img, (0, 0))
    out.paste(tile(img.crop((0, img.height - 260, img.width, img.height)), img.width, h - img.height, True), (0, img.height))
    return out

def crop(img, x0, y0, w, h, out_w, out_h):
    return tall(img, y0 + h).crop((x0, y0, x0 + w, y0 + h)).resize((out_w, out_h), Image.LANCZOS)

def edge_y(img):
    """Where the cushion starts at the right edge of the picture."""
    x = img.width - 8
    for y in range(600, 1700):
        r, g, b = img.getpixel((x, y))
        if r > 230 and g > 215 and 170 < b < 225:
            return y
    return 1180

def tile(patch, w, h, flip_first=False):
    """Fill w x h with a patch, mirrored each time so no seam shows."""
    out = Image.new("RGB", (w, h))
    row, y, flip_y = patch, 0, flip_first
    while y < h:
        x, flip_x = 0, False
        band = ImageOps.flip(row) if flip_y else row
        while x < w:
            out.paste(ImageOps.mirror(band) if flip_x else band, (x, y))
            x, flip_x = x + band.width, not flip_x
        y, flip_y = y + band.height, not flip_y
    return out

def wide(img, square, top, total_w):
    """Carry the blue and the cushion on to the right of a square crop, from clean parts of the picture."""
    scale = square.width / img.width
    line = round((edge_y(img) - top) * scale)
    blue = img.crop((0, 0, img.width, 500)).resize((square.width, round(500 * scale)), Image.LANCZOS)
    cream = img.crop((0, 1720, img.width, 2000)).resize((square.width, round(280 * scale)), Image.LANCZOS)
    extra = total_w - square.width
    right = Image.new("RGB", (extra, square.height))
    right.paste(tile(blue, extra, line), (0, 0))
    right.paste(tile(cream, extra, square.height - line), (0, line))
    out = Image.new("RGB", (total_w, square.height))
    out.paste(square, (0, 0))
    out.paste(right, (square.width, 0))
    return out

for state in ("before", "after"):
    img = Image.open(os.path.join(SRC, f"scene-{state}.png")).convert("RGB")
    W = img.width  # 1333
    small = crop(img, 0, TOP["small"][state], W, W, 162 * K, 162 * K)
    left = crop(img, 0, TOP["medium"][state], W, W, 162 * K, 162 * K)
    medium = wide(img, left, TOP["medium"][state], 342 * K)
    lw = 1300
    large = crop(img, 16, TOP["large"][state], lw, round(lw * 358 / 342), 342 * K, 358 * K)
    xl = crop(img, 0, TOP["xl"][state], W, round(W * 554 / 342), 342 * K, 554 * K)
    for name, im in (("small", small), ("medium", medium), ("large", large), ("xl", xl)):
        im.save(os.path.join(OUT, f"{name}-{state}.jpg"), quality=86)
print("wrote", sorted(os.listdir(OUT)))

#!/usr/bin/env python3
"""Builds the pictures the widget loads, from the four drawings in art/source/:

  before.png, after.png   both cats side by side, cut out from their paper (transparent around them)
  grain.png               a see-through paper grain that the widget lays over its background color

Usage: python3 art/make_hero.py
"""
import os
from PIL import Image, ImageFilter, ImageChops, ImageDraw

HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(HERE, "source")
PAPER = (228, 210, 184)

def cutout(img, thresh=26):
    """Remove the paper around the drawing: flood from the borders over paper-colored pixels."""
    soft = img.filter(ImageFilter.GaussianBlur(3)).convert("RGB")
    w, h = soft.size
    key = (255, 0, 255)
    seeds = [(x, y) for x in range(0, w, 40) for y in (0, h - 1)] + [(x, y) for y in range(0, h, 40) for x in (0, w - 1)]
    for s in seeds:
        if soft.getpixel(s) != key:
            ImageDraw.floodfill(soft, s, key, thresh=thresh)
    mask = Image.new("L", (w, h), 255)
    mask.putdata([0 if p == key else 255 for p in soft.getdata()])
    mask = mask.filter(ImageFilter.MinFilter(9)).filter(ImageFilter.MaxFilter(5)).filter(ImageFilter.GaussianBlur(1.2))
    out = img.convert("RGBA")
    out.putalpha(mask)
    return out

def hero(state):
    a = cutout(Image.open(os.path.join(SRC, f"orange-{state}.png"))).crop((150, 110, 1420, 1400))
    b = cutout(Image.open(os.path.join(SRC, f"tortie-{state}.png"))).crop((130, 230, 1430, 1290))
    h = 620
    a = a.resize((round(a.width * h / a.height), h), Image.LANCZOS)
    bh = 510
    b = b.resize((round(b.width * bh / b.height), bh), Image.LANCZOS)
    out = Image.new("RGBA", (a.width + b.width - 10, h), (0, 0, 0, 0))
    out.alpha_composite(a, (0, 0))
    out.alpha_composite(b, (a.width - 10, h - bh))
    return out

def grain(size=400):
    fine = Image.effect_noise((size, size), 30)
    soft = Image.effect_noise((size // 5, size // 5), 26).resize((size, size), Image.BICUBIC)
    n = ImageChops.add(fine, soft, 2, 0)
    dark = n.point(lambda v: min(34, max(0, (128 - v) * 2)))
    light = n.point(lambda v: min(34, max(0, (v - 128) * 2)))
    out = Image.new("RGBA", (size, size), (60, 40, 20, 0))
    out.putalpha(dark)
    white = Image.new("RGBA", (size, size), (255, 250, 240, 0))
    white.putalpha(light)
    return Image.alpha_composite(out, white)

def on_paper(img, color):
    bg = Image.new("RGBA", (img.width + 120, img.height + 120), color + (255,))
    g = grain()
    for x in range(0, bg.width, g.width):
        for y in range(0, bg.height, g.height):
            bg.alpha_composite(g, (x, y))
    bg.alpha_composite(img, (60, 60))
    return bg.convert("RGB")

grain().save(os.path.join(HERE, "grain.png"), optimize=True)
for state in ("before", "after"):
    cats = hero(state)
    small = cats.resize((720, round(cats.height * 720 / cats.width)), Image.LANCZOS)
    small.save(os.path.join(HERE, state + ".png"), optimize=True)
    on_paper(cats, PAPER).save(os.path.join(HERE, f"preview-{state}.jpg"), quality=85)
    print(state, small.size)
on_paper(hero("after"), (42, 32, 25)).save(os.path.join(HERE, "preview-after-dark.jpg"), quality=85)
print("wrote grain.png, before.png, after.png and previews")

#!/usr/bin/env python3
"""Builds the widget pictures: paper.png (beige rough paper) and the two cats side by side,
before.png and after.png, with soft edges so they sit on the paper without a seam.

Usage: python3 art/make_hero.py   (reads art/source/*-before.png and *-after.png)
"""
import os
from PIL import Image, ImageFilter, ImageChops, ImageDraw

HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(HERE, "source")
PAPER = (228, 210, 184)

def paper(w, h):
    base = Image.new("RGB", (w, h), PAPER)
    fine = Image.effect_noise((w, h), 14)
    soft = Image.effect_noise((w // 6, h // 6), 22).resize((w, h), Image.BICUBIC)
    tex = ImageChops.add(fine, soft, 2, 0).convert("RGB")
    return ImageChops.overlay(base, Image.blend(Image.new("RGB", (w, h), (128, 128, 128)), tex, 0.5))

def feathered(img, edge=26):
    mask = Image.new("L", img.size, 0)
    ImageDraw.Draw(mask).rectangle((edge, edge, img.width - edge, img.height - edge), fill=255)
    out = img.convert("RGBA")
    out.putalpha(mask.filter(ImageFilter.GaussianBlur(edge / 2.2)))
    return out

def hero(state):
    a = Image.open(os.path.join(SRC, f"orange-{state}.png")).crop((110, 60, 1450, 1460))
    b = Image.open(os.path.join(SRC, f"tortie-{state}.png")).crop((100, 180, 1460, 1340))
    h = 620
    a = feathered(a.resize((round(a.width * h / a.height), h), Image.LANCZOS))
    bh = 520
    b = feathered(b.resize((round(b.width * bh / b.height), bh), Image.LANCZOS))
    out = Image.new("RGBA", (a.width + b.width - 30, h), (0, 0, 0, 0))
    out.alpha_composite(a, (0, 0))
    out.alpha_composite(b, (a.width - 30, h - bh))
    return out

# Files the widget loads: small, so they download fast.
paper(640, 640).save(os.path.join(HERE, "paper.jpg"), quality=82)
for state in ("before", "after"):
    cats = hero(state)
    small = cats.resize((900, round(cats.height * 900 / cats.width)), Image.LANCZOS)
    small.quantize(255, method=Image.FASTOCTREE, dither=Image.FLOYDSTEINBERG).save(os.path.join(HERE, state + ".png"), optimize=True)
    bg = paper(cats.width + 120, cats.height + 120).convert("RGBA")
    bg.alpha_composite(cats, (60, 60))
    bg.convert("RGB").save(os.path.join(HERE, f"preview-{state}.jpg"), quality=85)
    print(state, small.size)
print("wrote paper.jpg, before.png, after.png and previews")

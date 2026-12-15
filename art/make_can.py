#!/usr/bin/env python3
"""Makes the two can pictures the widget counts with, from art/source/can.png (a can on white or see-through):
art/can.png (cut out) and art/can-empty.png (its pale shadow, for "no can yet").
Usage: python3 art/make_can.py     (needs Pillow)
"""
import os
from PIL import Image, ImageDraw, ImageFilter

HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(HERE, "source", "can.png")
SIZE = 96  # 3x of the largest size the widget draws it at
SHADOW = (228, 214, 187)

def stand_in():
    """A plain pink can, until source/can.png is there."""
    im = Image.new("RGBA", (400, 400), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    d.ellipse((40, 250, 360, 370), fill=(240, 138, 150)); d.rectangle((40, 190, 360, 310), fill=(249, 159, 169))
    d.rectangle((40, 262, 360, 310), fill=(240, 138, 150)); d.ellipse((40, 250, 360, 370), fill=(240, 138, 150))
    d.ellipse((40, 130, 360, 250), fill=(252, 190, 196)); d.ellipse((60, 145, 340, 238), fill=(196, 122, 104))
    d.ellipse((170, 40, 340, 230), fill=(214, 203, 186)); d.ellipse((255, 20, 330, 80), outline=(226, 214, 190), width=14)
    d.ellipse((150, 262, 215, 296), fill=(255, 243, 220)); d.polygon([(210, 279), (240, 262), (240, 296)], fill=(255, 243, 220))
    return im

def cut_out(im):
    """White paper to see-through, by flood from the corners."""
    im = im.convert("RGBA")
    if im.getextrema()[3][0] < 250:
        return im
    rgb = im.convert("RGB")
    for corner in ((0, 0), (rgb.width - 1, 0), (0, rgb.height - 1), (rgb.width - 1, rgb.height - 1)):
        ImageDraw.floodfill(rgb, corner, (255, 0, 255), thresh=18)
    mask = Image.new("L", rgb.size, 255)
    mask.putdata([0 if p == (255, 0, 255) else 255 for p in rgb.getdata()])
    im.putalpha(mask.filter(ImageFilter.GaussianBlur(1)))
    return im

im = cut_out(Image.open(SRC)) if os.path.exists(SRC) else stand_in()
im = im.crop(im.getchannel("A").getbbox())
side = max(im.size); sq = Image.new("RGBA", (side, side), (0, 0, 0, 0)); sq.paste(im, ((side - im.width) // 2, (side - im.height) // 2))
can = sq.resize((SIZE, SIZE), Image.LANCZOS); can.save(os.path.join(HERE, "can.png"))
empty = Image.new("RGBA", can.size, SHADOW + (0,)); empty.putalpha(can.getchannel("A")); empty.save(os.path.join(HERE, "can-empty.png"))
print("wrote can.png, can-empty.png", "(from source/can.png)" if os.path.exists(SRC) else "(stand-in: put your picture at art/source/can.png)")

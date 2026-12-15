#!/usr/bin/env python3
"""Builds a preview picture of the widget: the layout pictures the widget checker writes (widget-next/*.svg, or
widget/*.svg) with the real background and can pictures put in. Needs Google Chrome.
Usage: python3 art/make_preview.py [svg folder] [output png]
"""
import base64, os, re, subprocess, sys, tempfile

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SVGS = sys.argv[1] if len(sys.argv) > 1 else os.path.join(ROOT, "widget")
OUT = sys.argv[2] if len(sys.argv) > 2 else os.path.join(ROOT, "docs", "preview.png")
CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"

def uri(f, mime):
    return f"data:image/{mime};base64," + base64.b64encode(open(os.path.join(ROOT, "art", f), "rb").read()).decode()

def card(name, family, fed):
    s = open(os.path.join(SVGS, name + ".svg")).read()
    W, H = re.search(r'viewBox="0 0 ([\d.]+) ([\d.]+)"', s).groups()
    bg = uri(f'bg/{family}-{"after" if fed else "before"}.jpg', "jpeg")
    can = uri("can.png" if fed else "can-empty.png", "png")
    def swap(m):
        x, y, w, h = m.groups()
        if w == W and h == H:
            return f'<image x="0" y="0" width="{W}" height="{H}" preserveAspectRatio="xMidYMid slice" href="{bg}"/>'
        return f'<image x="{x}" y="{y}" width="{w}" height="{h}" href="{can}"/>'
    s = re.sub(r'<rect x="([\d.]+)" y="([\d.]+)" width="([\d.]+)" height="([\d.]+)" fill="rgb\([\d,]+\)" fill-opacity="0.18"/>', swap, s)
    s = s.replace("font-family='Nunito, Inter, Arial, sans-serif'", "font-family='SF Pro Rounded'")
    s = re.sub(r' textLength="[\d.]+" lengthAdjust="spacingAndGlyphs"', "", s)
    src = "data:image/svg+xml;base64," + base64.b64encode(s.encode()).decode()
    return f'<img src="{src}" width="{W}" height="{H}" style="border-radius:26px;box-shadow:0 6px 18px #0003">'

html = '<meta charset="utf-8"><body style="margin:0;padding:28px;background:#f2f0ec;font:600 15px \'SF Pro Rounded\',system-ui;color:#555;width:1100px">'
for title, suffix, fed in (("Before eating", "", 0), ("After feeding 6 cans (at most 3 can pictures)", "-later", 1)):
    html += (f'<div style="margin:6px 0 12px">{title}</div><div style="display:flex;gap:22px;align-items:flex-start;margin-bottom:26px">'
             f'<div style="display:flex;flex-direction:column;gap:22px">{card("small" + suffix, "small", fed)}{card("medium" + suffix, "medium", fed)}</div>'
             f'{card("large" + suffix, "large", fed)}{card("extraLarge" + suffix, "xl", fed)}</div>')
page = os.path.join(tempfile.mkdtemp(), "preview.html")
open(page, "w").write(html + "</body>")
subprocess.run([CHROME, "--headless=new", "--disable-gpu", "--hide-scrollbars", "--force-device-scale-factor=2", "--window-size=1156,1290", "--screenshot=" + OUT, "file://" + page], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
print("wrote", OUT)

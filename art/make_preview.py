#!/usr/bin/env python3
"""Builds docs/preview.png: the widget checker's layout pictures (widget/*.svg) with the real
cat pictures and paper grain put in place of the gray placeholders. Needs Google Chrome on macOS.

Usage: python3 art/make_preview.py   (after the widget checker has written widget/*.svg)
"""
import base64, os, re, subprocess, tempfile

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
uri = lambda f: "data:image/png;base64," + base64.b64encode(open(os.path.join(ROOT, "art", f), "rb").read()).decode()
G, B, A = uri("grain.png"), uri("before.png"), uri("after.png")

def fix(name, fed):
    s = open(os.path.join(ROOT, "widget", name + ".svg")).read()
    W, H = re.search(r'viewBox="0 0 (\d+) (\d+)"', s).groups()
    def swap(m):
        x, y, w, h = m.groups()
        if w == W and h == H:
            return f'<image x="0" y="0" width="{w}" height="{h}" preserveAspectRatio="xMidYMid slice" href="{G}"/>'
        return f'<image x="{x}" y="{y}" width="{w}" height="{h}" href="{A if fed else B}"/>'
    s = re.sub(r'<rect x="([-\d.]+)" y="([-\d.]+)" width="([\d.]+)" height="([\d.]+)" fill="rgb\([\d,]+\)" fill-opacity="0.18"/>', swap, s)
    src = "data:image/svg+xml;base64," + base64.b64encode(s.encode()).decode()
    return f'<img src="{src}" width="{W}" height="{H}" style="border-radius:26px;box-shadow:0 6px 18px #0003">'

rows = [("Before eating", [("small", 0), ("medium", 0), ("large", 0)]),
        ("After tapping Fed", [("small-later", 1), ("medium-later", 1), ("large-later", 1)]),
        ("Dark mode", [("small-dark", 0), ("large-dark", 0)])]
html = '<body style="margin:0;padding:28px;background:#f2f0ec;font:600 15px -apple-system,Helvetica;color:#555;width:920px">'
for title, items in rows:
    html += f'<div style="margin:6px 0 12px">{title}</div><div style="display:flex;gap:22px;align-items:flex-start;margin-bottom:26px">' + "".join(fix(n, f) for n, f in items) + "</div>"
with tempfile.NamedTemporaryFile("w", suffix=".html", delete=False) as f:
    f.write(html + "</body>")
os.makedirs(os.path.join(ROOT, "docs"), exist_ok=True)
subprocess.run(["/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", "--headless=new", "--disable-gpu", "--hide-scrollbars",
                "--force-device-scale-factor=2", "--window-size=976,1300", "--screenshot=" + os.path.join(ROOT, "docs", "preview.png"), "file://" + f.name],
               stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
os.unlink(f.name)
print("wrote docs/preview.png")

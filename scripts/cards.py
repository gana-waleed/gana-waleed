#!/usr/bin/env python3
"""
Project cards for the README's `ls ~/projects` section: each is the project's own screen on her portfolio
(a 1600 x 900 capture, photo/shots/<slug>.png) in a browser window in her navy, the address of that
screen in the title bar, so the profile and the site read as one thing.

The JPEG is embedded, because GitHub serves README SVGs as images and an image cannot load anything else.
The captures come from the site itself:
    node ../gana-portfolio/tools/cdp/shot.mjs "http://localhost:8860/?nolenis" 1600 900 "#tinytee" photo/shots/tinytee.png --wait 3800

    python scripts/cards.py
"""
import base64
import io
import os

from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SHOTS = os.path.join(ROOT, "photo", "shots")
OUT = os.path.join(ROOT, "assets", "projects")
SITE = os.environ.get("SITE", "gana-waleed.vercel.app")

# slug: (capture, the screen's anchor on her site)
CARDS = {
    "trojanscope": ("projects.png", "#projects"),
    "tinytee": ("tinytee.png", "#tinytee"),
    "firmseal": ("firmseal.png", "#firmseal"),
    "certwatch": ("certwatch.png", "#certwatch"),
    "canshield": ("canshield.png", "#canshield"),
}

W, BAR, R = 840, 34, 12
EDGE, BAR_BG, FIELD, MUTED = "#1f4282", "#0a2a5e", "#071c47", "#9fb4ef"


def card(shot, address):
    shot = shot.resize((W, round(W * shot.height / shot.width)), Image.LANCZOS)
    buf = io.BytesIO()
    shot.save(buf, "JPEG", quality=84, optimize=True, progressive=True)
    data = base64.b64encode(buf.getvalue()).decode()
    h = BAR + shot.height
    return (
        f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{h}" viewBox="0 0 {W} {h}" '
        'font-family="ui-monospace,SFMono-Regular,Menlo,Consolas,monospace">'
        f'<defs><clipPath id="w"><rect width="{W}" height="{h}" rx="{R}"/></clipPath></defs>'
        f'<g clip-path="url(#w)">'
        f'<rect width="{W}" height="{BAR}" fill="{BAR_BG}"/>'
        f'<image href="data:image/jpeg;base64,{data}" x="0" y="{BAR}" width="{W}" height="{shot.height}"/>'
        f'</g>'
        f'<line x1="0" y1="{BAR}" x2="{W}" y2="{BAR}" stroke="{EDGE}"/>'
        '<circle cx="20" cy="17" r="5.5" fill="#ff5f56"/><circle cx="38" cy="17" r="5.5" fill="#ffbd2e"/>'
        '<circle cx="56" cy="17" r="5.5" fill="#27c93f"/>'
        f'<rect x="{W / 2 - 160}" y="7" width="320" height="20" rx="6" fill="{FIELD}" stroke="{EDGE}"/>'
        f'<text x="{W / 2}" y="21.5" fill="{MUTED}" font-size="12.5" text-anchor="middle">{address}</text>'
        f'<rect x=".5" y=".5" width="{W - 1}" height="{h - 1}" rx="{R}" fill="none" stroke="{EDGE}"/>'
        "</svg>"
    )


if __name__ == "__main__":
    os.makedirs(OUT, exist_ok=True)
    for slug, (shot, anchor) in CARDS.items():
        svg = card(Image.open(os.path.join(SHOTS, shot)).convert("RGB"), SITE + "/" + anchor)
        path = os.path.join(OUT, f"{slug}.svg")
        with open(path, "w", encoding="utf-8") as f:
            f.write(svg)
        print(f"wrote {path} ({len(svg) // 1024} KB)")

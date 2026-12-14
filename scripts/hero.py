#!/usr/bin/env python3
"""
The header: her portfolio's first screen (gana-portfolio/site, the hero) redrawn as one SVG, so the profile
opens the way her site does. Royal-blue sky, the page's hairlines and grain, her name in Instrument Serif with
its grainy glow, her portrait in front of it (she blinks now and then), the low-poly leaves swaying in from
the bottom corners, the mono blurbs and sparkles. The site's strip of tags becomes a line that types itself.

GitHub shows README SVGs through <img>: CSS animation runs, scripts and outside files do not, so the
pictures and the two fonts (subset to the letters used) are embedded.

    python scripts/hero.py [site dir] [out.svg]
"""
import base64
import io
import os
import sys
from html import escape

from fontTools import subset
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SITE = sys.argv[1] if len(sys.argv) > 1 else os.path.join(ROOT, "..", "gana-portfolio", "site")
OUT = sys.argv[2] if len(sys.argv) > 2 else os.path.join(ROOT, "hero.svg")

W, H = 1600, 900                      # the site at 1600 x 900: 1vw = 16 px, its --h = 900
VW, HH = W / 100, H
BLURBS = [  # (x, y, lines): the site's .b1 .. .b4
    (14.25 * VW, .174 * HH, ["I engineer secure embedded", "systems — precise like", "machines, careful like", "guardians."]),
    (4.06 * VW, .4 * HH, ["No random bits. Clear", "architecture. Every bit", "has a purpose."]),
    (85.94 * VW, .131 * HH, ["Software", "Engineering", "ECU · 2027"]),
    (75.62 * VW, .388 * HH, ["Secure, tested software", "at the intersection of", "hardware, cryptography,", "and C++."]),
]
SPARKS = [(14.16, .133, 0), (85.84, .268, 1.4), (14.16, .498, 2.3), (75.66, .703, .7)]
GUIDES = [3.9, 14.16, 34.66, 65.34, 75.66, 85.84, 96.1]
NAV, PILL = "HOME · PROJECTS · JOURNEY · CONTACT", "GET IN TOUCH"
TYPED = ["Embedded systems · Hardware security · Cryptography",
         "C / C++ · RISC-V · Tested & documented",
         "Open to embedded & security internships"]
# leaves (the site's .l1 .. .l3, left cluster; the right one mirrored): file, height, stem x, turn, narrowing, period, phase
LEAVES = {
    "left": [("banana", .76, -.05, 21, .58, 6.2, 0), ("banana", .74, .07, 37, .58, 5.4, -1.6), ("broad", .47, .29, 50, 1, 7, -3)],
    "right": [("banana", .68, -.05, 21, .58, 6.2, -2.2), ("banana", .7, .045, 40, .58, 5.4, -4), ("broad", .34, .33, 46, 1, 7, 0)],
}
EYES = (470, 320, 885, 510)           # where the blink frame differs from the open one (full-size pixels)


def data_uri(img, fmt="WEBP", **kw):
    buf = io.BytesIO()
    img.save(buf, fmt, **kw)
    mime = {"WEBP": "image/webp", "PNG": "image/png"}[fmt]
    return f"data:{mime};base64,{base64.b64encode(buf.getvalue()).decode()}"


def font_uri(path, text):
    opts = subset.Options()
    opts.flavor = "woff2"
    opts.layout_features = ["kern"]
    font = subset.load_font(path, opts)
    sub = subset.Subsetter(opts)
    sub.populate(text=text)
    sub.subset(font)
    buf = io.BytesIO()
    subset.save_font(font, buf, opts)
    return f"data:font/woff2;base64,{base64.b64encode(buf.getvalue()).decode()}"


def main():
    img = lambda name: Image.open(os.path.join(SITE, "img", name))
    # her portrait, as tall as the site draws it (.96 of the screen), at 1.4x for sharp retina
    ph = .96 * HH
    pw = ph * 1187 / 2000
    px, py = .494 * W - pw / 2, HH + .016 * HH - ph
    scale = 1.4 * ph / 2000
    face = img("gana.webp").convert("RGBA")
    face_uri = data_uri(face.resize((round(1187 * scale), round(2000 * scale)), Image.LANCZOS), quality=86)
    shut = img("gana-blink.webp").convert("RGBA").crop(EYES)
    shut_uri = data_uri(shut.resize((round(shut.width * scale), round(shut.height * scale)), Image.LANCZOS), quality=90)
    k = ph / 2000
    ex, ey, ew, eh = px + EYES[0] * k, py + EYES[1] * k, (EYES[2] - EYES[0]) * k, (EYES[3] - EYES[1]) * k

    leaf_src = {"banana": img("leaf-banana-soft.webp").convert("RGBA"), "broad": img("leaf-broad-soft.webp").convert("RGBA")}
    leaf_uri = {n: data_uri(im.resize((im.width // 2, im.height // 2), Image.LANCZOS), quality=80) for n, im in leaf_src.items()}
    grain_uri = data_uri(img("grain.png"), "PNG")
    mask_uri = data_uri(img("glow-mask.png"), "PNG")

    mono_text = "".join(sum((b[2] for b in BLURBS), [])).upper() + "".join(TYPED).upper() + "> ▌" + NAV + PILL
    serif = font_uri(os.path.join(SITE, "fonts", "instrument-serif.woff2"), "GanaWled")
    mono = font_uri(os.path.join(SITE, "fonts", "jetbrains-mono.woff2"), mono_text)

    # the typed line: each phrase types in at a steady pace, holds, wipes; one loop for all three
    CW = 20 * 0.6                                       # JetBrains Mono at 20 px: 12 px a character
    STEP, HOLD, GAP = 0.055, 2.6, 0.5
    slots, t = [], 0.6
    for p in TYPED:
        n = len(p) + 2
        slots.append((t, n))
        t += n * STEP + HOLD + GAP
    LOOP = t
    pct = lambda s: f"{s / LOOP * 100:.3f}%"
    tx = W / 2 - max(len(p) + 2 for p in TYPED) * CW / 2   # left edge of the longest, centred
    ty = HH - .031 * HH - 6
    type_css, type_svg = [], []
    for i, (p, (t0, n)) in enumerate(zip(TYPED, slots)):
        t1 = t0 + n * STEP
        kf = [f"0%,{pct(t0)}{{transform:scaleX(0)}}"]
        for c in range(1, n + 1):
            kf.append(f"{pct(t0 + c * STEP)}{{transform:scaleX({c / n:.4f})}}")
        kf.append(f"{pct(t1 + HOLD)}{{transform:scaleX(1)}}{pct(t1 + HOLD + .01)},100%{{transform:scaleX(0)}}")
        type_css.append(f"@keyframes ty{i}{{{''.join(kf)}}}.ty{i}{{animation:ty{i} {LOOP:.2f}s steps(1,end) infinite}}")
        cur = [f"0%,{pct(t0 - .01)}{{opacity:0;transform:translateX(0)}}"]
        for c in range(0, n + 1):
            cur.append(f"{pct(t0 + c * STEP)}{{opacity:1;transform:translateX({c * CW:.1f}px)}}")
        cur.append(f"{pct(t1 + HOLD)}{{opacity:1;transform:translateX({n * CW:.1f}px)}}{pct(t1 + HOLD + .01)},100%{{opacity:0}}")
        type_css.append(f"@keyframes cu{i}{{{''.join(cur)}}}.cu{i}{{animation:cu{i} {LOOP:.2f}s steps(1,end) infinite}}")
        type_svg.append(
            f'<clipPath id="tc{i}" class="clip"><rect class="ty{i}" x="{tx:.1f}" y="{ty - 20:.1f}" width="{n * CW:.1f}" height="30"/></clipPath>'
            f'<text class="mono typed" x="{tx:.1f}" y="{ty:.1f}" clip-path="url(#tc{i})">&gt; {escape(p.upper())}</text>'
            f'<g class="cu{i}"><rect class="blinkc" x="{tx:.1f}" y="{ty - 17:.1f}" width="12" height="21" fill="#fff"/></g>')

    # the blink: shut for a beat every 5.2 s, a double blink every third time (one 15.6 s loop)
    B = 15.6
    bl = lambda a: f"{a / B * 100:.2f}%"
    blink_kf = (f"0%,{bl(3.6)}{{opacity:0}}{bl(3.62)},{bl(3.74)}{{opacity:1}}{bl(3.78)},{bl(8.8)}{{opacity:0}}"
                f"{bl(8.82)},{bl(8.94)}{{opacity:1}}{bl(8.98)},{bl(14.0)}{{opacity:0}}{bl(14.02)},{bl(14.12)}{{opacity:1}}"
                f"{bl(14.16)},{bl(14.4)}{{opacity:0}}{bl(14.42)},{bl(14.52)}{{opacity:1}}{bl(14.56)},100%{{opacity:0}}")

    name_size = .295 * HH
    lh = .77 * name_size
    base1 = .112 * HH + lh * .5 + name_size * .33        # the serif's baseline in a .77em line box
    name_t = f'transform="translate({W / 2} 0) scale(.92 1) translate({-W / 2} 0)"'
    name_txt = lambda cls: (f'<text class="{cls}" x="{W / 2}" y="{base1:.1f}">Gana</text>'
                            f'<text class="{cls}" x="{W / 2}" y="{base1 + lh:.1f}">Waleed</text>')

    def leaves(side):
        out = []
        for i, (f, hgt, bx, r, sx, per, ph_) in enumerate(LEAVES[side]):
            src = leaf_src[f]
            lh_ = hgt * HH
            lw = lh_ * src.width / src.height
            out.append(f'<g transform="translate({bx * HH:.1f} {HH + .06 * HH:.1f})"><g class="sway" style="--r:{r}deg;'
                       f'animation-duration:{per}s;animation-delay:{ph_}s"><image href="{leaf_uri[f]}" x="{-lw * sx / 2:.1f}" y="{-lh_:.1f}" '
                       f'width="{lw * sx:.1f}" height="{lh_:.1f}" preserveAspectRatio="none"/></g></g>')
        g = "".join(out)
        return g if side == "left" else f'<g transform="translate({W} 0) scale(-1 1)">{g}</g>'

    sparks = "".join(
        f'<g transform="translate({x * VW:.1f} {y * HH:.1f})"><path class="spark" style="animation-delay:{d}s" '
        f'd="M0 -7 L1 -1 L7 0 L1 1 L0 7 L-1 1 L-7 0 L-1 -1Z"/></g>' for x, y, d in SPARKS)
    blurbs = "".join(
        f'<text class="mono blurb" x="{x:.1f}" y="{y + 16:.1f}">' + "".join(
            f'<tspan x="{x:.1f}" dy="{0 if j == 0 else 21}">{escape(l.upper())}</tspan>' for j, l in enumerate(lines)) + "</text>"
        for x, y, lines in BLURBS)
    pw_ = 1.15 * 15 + len(PILL) * 9 + 9 + 17 + 1.05 * 15
    pill_x = W - 5.1 * VW - pw_
    nav = (f'<text class="logo" x="{6.06 * VW:.1f}" y="{.036 * HH + 21:.1f}">Waleed</text>'
           f'<text class="mono navl" x="{12.56 * VW:.1f}" y="{.044 * HH + 12:.1f}">{escape(NAV)}</text>'
           f'<rect x="{pill_x:.1f}" y="{.031 * HH:.1f}" width="{pw_:.1f}" height="37.8" rx="18.9" fill="#fff"/>'
           f'<text class="mono pillt" x="{pill_x + 1.15 * 15:.1f}" y="{.031 * HH + 24:.1f}">{PILL}</text>'
           f'<g transform="translate({pill_x + pw_ - 1.05 * 15 - 17:.1f} {.031 * HH + 10.4:.1f}) scale(1.0625)" fill="none" stroke="#10152e" '
           f'stroke-width="1.3" stroke-linecap="round"><path d="M3 9.5V8a5 5 0 0 1 10 0v1.5M3 9.5h1.6v3.5H3.6a.6.6 0 0 1-.6-.6zM13 9.5h-1.6v3.5h1a.6.6 0 0 0 .6-.6z"/></g>')
    guides = "".join(f'<rect x="{g * VW:.1f}" y="0" width="1" height="{H}" fill="rgba(150,185,255,.14)"/>' for g in GUIDES)

    svg = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{W}" height="{H}" role="img" aria-label="Gana Waleed: Software Engineering, ECU, class of 2027. Embedded systems and cybersecurity.">
<title>Gana Waleed</title>
<style>
@font-face{{font-family:"IS";src:url({serif}) format("woff2")}}
@font-face{{font-family:"JM";src:url({mono}) format("woff2")}}
.name{{font:400 {name_size:.1f}px "IS",serif;letter-spacing:-.012em;text-anchor:middle}}
.ink{{fill:#eef2ff}}
.glow{{fill:rgba(238,242,255,.8);filter:url(#gl);animation:shimmer 5s ease-in-out infinite}}
.mono{{font-family:"JM",ui-monospace,monospace;text-transform:uppercase}}
.blurb{{font-size:16px;letter-spacing:.16px;fill:#f3f5ff}}
.logo{{font:400 26px "IS",serif;letter-spacing:-.26px;fill:#eef2ff}}
.navl{{font-size:15px;letter-spacing:.3px;fill:#eef2ff;white-space:pre}}
.pillt{{font-size:15px;letter-spacing:.3px;fill:#10152e}}
.typed{{font-size:20px;fill:#fff;paint-order:stroke;stroke:rgba(10,16,50,.35);stroke-width:3px}}
.blinkc{{animation:caret 1s steps(1,end) infinite}}
.clip rect{{transform-box:fill-box;transform-origin:0 50%}}
.spark{{fill:#fff;transform-box:fill-box;transform-origin:center;animation:twinkle 4.2s ease-in-out infinite}}
.sway{{transform-origin:0 0;animation:sway 6s ease-in-out infinite alternate}}
.shut{{opacity:0;animation:blink {B}s linear infinite}}
@keyframes shimmer{{0%,100%{{opacity:.75}}50%{{opacity:.55}}}}
@keyframes twinkle{{0%,100%{{transform:scale(.85);opacity:.8}}50%{{transform:scale(1.1);opacity:1}}}}
@keyframes sway{{from{{transform:rotate(calc(var(--r) - 1.6deg)) skewX(.5deg)}}to{{transform:rotate(calc(var(--r) + 1.4deg)) skewX(-.5deg)}}}}
@keyframes caret{{0%{{opacity:1}}50%{{opacity:0}}}}
@keyframes blink{{{blink_kf}}}
{"".join(type_css)}
@media (prefers-reduced-motion:reduce){{.glow,.spark,.sway,.shut,.blinkc{{animation:none}}}}
</style>
<defs>
<radialGradient id="sky" cx="50%" cy="45%" r="80%" gradientTransform="translate(.5 .45) scale(1 {W / H * .9 / .8:.3f}) translate(-.5 -.45)">
<stop offset="0" stop-color="#0c4486"/><stop offset=".5" stop-color="#063a78"/><stop offset="1" stop-color="#04305f"/></radialGradient>
<pattern id="grain" width="160" height="160" patternUnits="userSpaceOnUse"><image href="{grain_uri}" width="160" height="160"/></pattern>
<pattern id="gm" width="128" height="128" patternUnits="userSpaceOnUse"><image href="{mask_uri}" width="128" height="128"/></pattern>
<mask id="gmask" maskContentUnits="userSpaceOnUse"><rect width="{W}" height="{H}" fill="url(#gm)"/></mask>
<filter id="gl" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="5"/></filter>
<clipPath id="frame"><rect width="{W}" height="{H}" rx="18"/></clipPath>
</defs>
<g clip-path="url(#frame)">
<rect width="{W}" height="{H}" fill="url(#sky)"/>
{guides}
<g {name_t}><g mask="url(#gmask)" opacity=".75">{name_txt("name glow")}</g>{name_txt("name ink")}</g>
<image href="{face_uri}" x="{px:.1f}" y="{py:.1f}" width="{pw:.1f}" height="{ph:.1f}"/>
<image class="shut" href="{shut_uri}" x="{ex:.1f}" y="{ey:.1f}" width="{ew:.1f}" height="{eh:.1f}"/>
{nav}
{blurbs}
{sparks}
{leaves("left")}{leaves("right")}
{"".join(type_svg)}
<rect width="{W}" height="{H}" fill="url(#grain)" style="mix-blend-mode:soft-light" opacity=".42"/>
</g>
</svg>'''
    with open(OUT, "w", encoding="utf-8") as f:
        f.write(svg)
    print(f"wrote {OUT} ({len(svg) // 1024} KB)")


if __name__ == "__main__":
    main()

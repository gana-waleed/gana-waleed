#!/usr/bin/env python3
"""
Her CV (Gana_Waleed_CV2.pdf, made in LibreOffice: Liberation Sans, which Arial matches glyph for glyph in width)
still points at the old GitHub path. Rewrite its contact line in place, centred as before, with her own account
and her portfolio, and make each part a link (phone, email, GitHub, site). Nothing else on the page moves.

    python scripts/cv_links.py <in.pdf> <out.pdf>
"""
import sys

import fitz

SRC, OUT = sys.argv[1], sys.argv[2]
INK, SEP = (0x12 / 255,) * 3, (0x87 / 255,) * 3
PARTS = [("Cairo, Egypt", None), ("+20 105 512 3866", "tel:+201055123866"),
         ("janajanawaleed668@gmail.com", "mailto:janajanawaleed668@gmail.com"),
         ("github.com/gana-waleed", "https://github.com/gana-waleed"),
         ("gana-waleed.vercel.app", "https://gana-waleed.vercel.app")]
BAR = "  |  "

doc = fitz.open(SRC)
page = doc[0]
line = next(l for b in page.get_text("dict")["blocks"] for l in b.get("lines", [])
            if any("github.com/" in s["text"] for s in l["spans"]))
x0, y0, x1, y1 = line["bbox"]
base = line["spans"][0]["origin"][1]
centre = (x0 + x1) / 2

font = fitz.Font(fontfile="C:/Windows/Fonts/arial.ttf")
size = 10.0
width = lambda: sum(font.text_length(t, size) for t, _ in PARTS) + font.text_length(BAR, size) * (len(PARTS) - 1)
while width() > page.rect.width - 2 * 50:            # keep inside the page's margins
    size -= 0.25

page.add_redact_annot(fitz.Rect(40, y0 - 0.5, page.rect.width - 40, y1 + 0.5))
page.apply_redactions(images=fitz.PDF_REDACT_IMAGE_NONE)

tw = fitz.TextWriter(page.rect)
x = centre - width() / 2
spans = []
for i, (text, uri) in enumerate(PARTS):
    if i:
        tw.append((x, base), BAR, font=font, fontsize=size)
        spans.append((x, BAR, None, SEP))
        x += font.text_length(BAR, size)
    w = font.text_length(text, size)
    spans.append((x, text, uri, INK))
    x += w
# one writer per colour (a TextWriter has one colour when written)
for colour in (INK, SEP):
    tw = fitz.TextWriter(page.rect)
    for sx, text, _, c in spans:
        if c == colour:
            tw.append((sx, base), text, font=font, fontsize=size)
    tw.write_text(page, color=colour)
for sx, text, uri, _ in spans:
    if uri:
        page.insert_link({"kind": fitz.LINK_URI, "uri": uri,
                          "from": fitz.Rect(sx, y0, sx + font.text_length(text, size), y1)})
doc.set_metadata({**doc.metadata, "title": "Gana Waleed - CV", "author": "Gana Waleed"})
doc.save(OUT, garbage=3, deflate=True)
print(f"wrote {OUT}: contact line at {size} pt, {width():.0f} pt wide")

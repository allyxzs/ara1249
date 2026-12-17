#!/usr/bin/env python3
"""Generate assets/print.png and assets/demo.gif for ARA 1249.

Draws the dark-amber contract desk with PIL: wax seal header, scenario
clause sliders and contract-sheet supplier cards with wax-seal scores.
Numbers mirror the deterministic demo (fictional suppliers).
"""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent.parent
ASSETS = ROOT / "assets"

BG = (20, 13, 3)
PANEL = (46, 32, 10)
PANEL2 = (64, 44, 14)
LINE = (92, 66, 24)
AMBER = (245, 158, 11)
AMBER2 = (251, 191, 36)
TEXT = (255, 243, 214)
MUTED = (200, 168, 106)
WAX = (124, 45, 18)

SERIF = "/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf"
SANS = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"
SANS_B = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"


def font(path, size):
    return ImageFont.truetype(path, size)


# (name, period total, effective unit, score) — deterministic demo output
SUPPLIERS = [
    ("SwiftBox Logistics", "189,189.20", "15.35", 87),
    ("Northgate Industrial", "184,248.18", "14.95", 85),
    ("Amber Parts Co.", "173,045.49", "14.04", 80),
    ("Copperfield Trading", "167,893.64", "13.62", 77),
    ("OldMill Components", "234,034.55", "13.06", 67),
    ("BudgetLine Supply", "321,599.12", "13.70", 50),
]

CLAUSES = [
    ("Clause 1 · Months", "12", 0.31),
    ("Clause 2 · Price shock (%)", "+5%", 0.36),
    ("Clause 3 · Volume multiplier", "×1.00", 0.27),
    ("Clause 4 · Inflation (%/year)", "6%", 0.20),
]


def seal(d, cx, cy, r, top, bottom, top_size, bottom_size):
    d.ellipse([cx - r, cy - r, cx + r, cy + r], fill=WAX, outline=AMBER2, width=3)
    d.ellipse([cx - r + 7, cy - r + 7, cx + r - 7, cy + r - 7],
              outline=(180, 83, 9), width=2)
    f1, f2 = font(SERIF, top_size), font(SERIF, bottom_size)
    d.text((cx, cy - bottom_size // 2 - 2), top, font=f1, fill=(255, 247, 224),
           anchor="mm")
    d.text((cx, cy + top_size // 2 + 4), bottom, font=f2, fill=(255, 247, 224),
           anchor="mm")


def draw(w, h, slider_shift=0.0, highlight=3):
    img = Image.new("RGB", (w, h), BG)
    d = ImageDraw.Draw(img)
    s = w / 1200.0

    def F(path, size):
        return font(path, max(9, int(size * s)))

    # header: wax seal + title + language pills
    seal(d, int(78 * s), int(72 * s), int(44 * s), "ARA", "1249",
         int(13 * s), int(22 * s))
    d.text((140 * s, 38 * s), "ARA 1249 · Supplier Simulator",
           font=F(SERIF, 38), fill=TEXT)
    d.text((142 * s, 88 * s),
           "Contract sheets: effective cost, period totals, weighted score",
           font=F(SANS, 17), fill=MUTED)
    for i, lang in enumerate(["EN", "PT", "ES"]):
        x = w - (250 - i * 78) * s
        fill = AMBER if i == 0 else PANEL
        d.rounded_rectangle([x, 40 * s, x + 64 * s, 78 * s], radius=int(19 * s),
                            fill=fill, outline=LINE, width=2)
        d.text((x + 32 * s, 59 * s), lang, font=F(SANS_B, 17),
               fill=(42, 26, 2) if i == 0 else MUTED, anchor="mm")

    # stats row
    stats = [("Copperfield Trading", "Cheapest"),
             ("SwiftBox Logistics", "Best score"),
             ("153,705.48 (47.79%)", "Savings vs most expensive"),
             ("12", "Period (months)")]
    sw = (w - 5 * 18 * s) / 4
    for i, (v, k) in enumerate(stats):
        x = 18 * s + i * (sw + 18 * s)
        d.rounded_rectangle([x, 140 * s, x + sw, 222 * s], radius=int(16 * s),
                            fill=PANEL, outline=LINE, width=2)
        d.text((x + 16 * s, 156 * s), v, font=F(SANS_B, 21), fill=AMBER2)
        d.text((x + 16 * s, 192 * s), k, font=F(SANS, 14), fill=MUTED)

    # clause sliders
    d.text((18 * s, 242 * s), "Scenario clauses — drag to re-simulate",
           font=F(SERIF, 22), fill=TEXT)
    d.rounded_rectangle([18 * s, 282 * s, w - 18 * s, 282 * s + 4 * 44 * s],
                        radius=int(16 * s), fill=PANEL, outline=LINE, width=2)
    for i, (label, value, frac) in enumerate(CLAUSES):
        y = (282 + i * 44 + 22) * s
        d.text((40 * s, y), label, font=F(SANS, 16), fill=TEXT, anchor="lm")
        x0, x1 = 470 * s, w - 170 * s
        d.line([x0, y, x1, y], fill=LINE, width=max(2, int(5 * s)))
        pos = min(0.97, max(0.03, frac + slider_shift * (0.10 if i == 1 else 0.05)))
        kx = x0 + pos * (x1 - x0)
        d.line([x0, y, kx, y], fill=AMBER, width=max(2, int(5 * s)))
        d.ellipse([kx - 11 * s, y - 11 * s, kx + 11 * s, y + 11 * s],
                  fill=AMBER2, outline=(42, 26, 2), width=2)
        shown = "+17%" if (i == 1 and slider_shift > 0.5) else value
        d.text((w - 40 * s, y), shown, font=F(SANS_B, 19), fill=AMBER2,
               anchor="rm")
        if i < 3:
            d.line([40 * s, y + 22 * s, w - 40 * s, y + 22 * s],
                   fill=(70, 50, 18), width=1)

    # contract cards (3 x 2)
    top = 492 * s
    cw = (w - 4 * 18 * s) / 3
    ch = (h - top - 24 * s) / 2
    for i, (name, total, eff, score) in enumerate(SUPPLIERS):
        x = 18 * s + (i % 3) * (cw + 18 * s)
        y = top + (i // 3) * (ch + 14 * s)
        border = AMBER2 if i == highlight else LINE
        d.rounded_rectangle([x, y, x + cw, y + ch], radius=int(14 * s),
                            fill=PANEL2 if i == highlight else PANEL,
                            outline=border, width=3 if i == highlight else 2)
        d.rounded_rectangle([x + 7 * s, y + 7 * s, x + cw - 7 * s, y + ch - 7 * s],
                            radius=int(10 * s), outline=(120, 88, 30), width=1)
        d.text((x + 18 * s, y + 14 * s), f"§ {i + 1}", font=F(SANS_B, 13),
               fill=AMBER2)
        seal(d, int(x + cw - 42 * s), int(y + 42 * s), int(27 * s),
             str(score), "score", int(17 * s), int(10 * s))
        d.text((x + 18 * s, y + 36 * s), name, font=F(SERIF, 19), fill=TEXT)
        d.text((x + 18 * s, y + 66 * s), total, font=F(SANS_B, 27), fill=AMBER2)
        d.text((x + 18 * s, y + 102 * s), "Period total", font=F(SANS, 13),
               fill=MUTED)
        d.text((x + 18 * s, y + ch - 30 * s),
               f"Effective / good unit  {eff}", font=F(SANS, 14), fill=MUTED)
    return img


def main():
    ASSETS.mkdir(exist_ok=True)
    draw(1200, 880).save(ASSETS / "print.png")
    frames = []
    for step in range(10):
        shift = step / 9.0
        highlight = 3 if step < 6 else 0
        frames.append(draw(960, 704, slider_shift=shift, highlight=highlight))
    frames[0].save(ASSETS / "demo.gif", save_all=True,
                   append_images=frames[1:], duration=420, loop=0)
    print("wrote assets/print.png and assets/demo.gif")


if __name__ == "__main__":
    main()

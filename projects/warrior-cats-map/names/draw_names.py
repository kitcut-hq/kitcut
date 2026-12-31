"""Set the names from names.json on a map as real type.

Usage: draw_names.py <map.png> <out.png> [classic|paper|hand]
"""

import json
import pathlib
import random
import sys
from PIL import Image, ImageChops, ImageDraw, ImageFilter, ImageFont

H = pathlib.Path(__file__).resolve().parent
F = H.parents[2] / "fonts"
d = json.loads((H / "names.json").read_text())
style = sys.argv[3] if len(sys.argv) > 3 else "classic"
im = Image.open(sys.argv[1]).convert("RGB")
assert im.size == tuple(d["map_size"]), im.size
BOLD, REG, ITAL = "OldStandard-Bold.ttf", "OldStandard-Regular.ttf", "OldStandard-Italic.ttf"
FONT = {
    "land": BOLD,
    "camp": BOLD,
    "place": BOLD if style == "paper" else REG,
    "road": ITAL,
    "water": ITAL,
}
INK = {
    "land": "#fff3cf",
    "camp": "#ffd98a",
    "place": "#fff3cf",
    "road": "#fff3cf",
    "water": "#d8f3f2",
}
rnd = random.Random(7)


def torn(size, step):
    """A strip of paper with uneven edges."""
    w, h = size
    m = Image.new("L", size, 0)
    e = step * 0.28
    j = lambda: rnd.uniform(0, e)
    xs = range(0, w + 1, max(6, int(step / 3)))
    pts = [(x, j()) for x in xs] + [(w - 1 - j(), y) for y in range(0, h, 8)]
    pts += [(x, h - 1 - j()) for x in reversed(xs)] + [(j(), y) for y in range(h, 0, -8)]
    ImageDraw.Draw(m).polygon(pts, fill=255)
    return m.filter(ImageFilter.GaussianBlur(0.8))


for n in d["names"]:
    p, free = n["size"], n["kind"] in ("road", "water")
    if style == "hand":
        font = ImageFont.truetype(str(F / "Caveat-Cyrillic-VF.ttf"), round(p * 1.45))
        font.set_variation_by_name("Bold")
    else:
        font = ImageFont.truetype(str(F / FONT[n["kind"]]), p)
    w = int(font.getlength(n["name"]))
    size = (w + 2 * p, 3 * p)
    mid = (p + w / 2, 1.5 * p)

    def text(stroke=0):
        m = Image.new("L", size, 0)
        ImageDraw.Draw(m).text(
            mid, n["name"], font=font, fill=255, anchor="mm", stroke_width=stroke
        )
        return m

    rot = lambda a: a.rotate(-n["angle"], Image.BICUBIC, expand=True) if n["angle"] else a
    if style == "paper" and not free:
        strip = Image.new("L", size, 0)
        strip.paste(torn((w + int(p * 0.9), int(p * 1.45)), p), (int(p * 0.55), int(p * 0.8)))
        grain = Image.effect_noise(size, 26).filter(ImageFilter.GaussianBlur(1.2))
        base = Image.new("RGB", size, "#e6d3a4" if n["kind"] != "camp" else "#e9c77c")
        paper = ImageChops.multiply(
            base, Image.merge("RGB", [grain.point(lambda v: min(255, 150 + v // 1 * 5 // 6))] * 3)
        )
        at = (n["x"] - size[0] // 2, n["y"] - size[1] // 2)
        shade = strip.filter(ImageFilter.GaussianBlur(p / 7)).point(lambda v: int(v * 0.75))
        im.paste("#080c14", (at[0] + 4, at[1] + 7), shade)
        im.paste(paper, at, strip)
        im.paste("#2c1c10", at, text())
        continue
    m, s = rot(text()), rot(text(max(3, p // 9)))
    glow = s.filter(ImageFilter.GaussianBlur(p / 5)).point(lambda v: int(min(255, v * 1.25) * 0.8))
    at = (n["x"] - m.width // 2, n["y"] - m.height // 2)
    im.paste("#0d1420", at, glow)
    im.paste("#0d1420", at, s)
    im.paste(INK[n["kind"]], at, m)
im.save(sys.argv[2])

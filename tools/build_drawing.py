"""Turn the pencil drawing of the angel into a texture for the scene and a small mark.

Usage: python3 tools/build_drawing.py   (needs Pillow, numpy and potrace)
drawing.webp: red holds the strokes, green the iris and blue the body of the wings.
mark.svg: the silhouette of the same drawing with the eye cut out, for small sizes.
"""

import re
import subprocess
import sys
import tempfile

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

SRC = "assets/drawing/angel.png"
WORK = (2800, 1980)
BOX = (130, 390, 2660, 1600)
LIDS = [(1281, 1030), (1360, 968), (1470, 929), (1540, 927), (1603, 934), (1520, 1000), (1450, 1030), (1375, 1047)]


def blur(a, r):
    return np.asarray(Image.fromarray((np.clip(a, 0, 1) * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(r)), np.float32) / 255


def spread(mask, px):
    """Grow a mask by px (shrink it when negative)."""
    return blur(mask.astype(np.float32), abs(px)) > (0.06 if px > 0 else 0.94)


gray = Image.open(SRC).convert("L").resize(WORK, Image.LANCZOS)
strokes = 1 - np.asarray(gray, np.float32) / 255

lids = Image.new("L", WORK)
ImageDraw.Draw(lids).polygon(LIDS, fill=255)
lids = spread(np.asarray(lids) > 0, 6)
iris = (blur(strokes, 7) > 0.72) & lids
iris = spread(spread(iris, 9), -9)

# Body: whatever the outside cannot reach once the gaps between strokes are closed.
closed = spread(strokes > 0.35, 13)
page = Image.fromarray((closed * 255).astype(np.uint8)).copy()
ImageDraw.floodfill(page, (2, 2), 128)
body = spread(np.asarray(page) != 128, -13)

soft_iris = blur(iris, 2)
lines = np.clip(strokes * 1.25, 0, 1) * (1 - soft_iris)
sheet = np.stack([lines, soft_iris, blur(body, 5)], -1)
sheet = Image.fromarray((np.clip(sheet, 0, 1) * 255).astype(np.uint8)).crop(BOX)
sheet.resize((2048, round(2048 * sheet.height / sheet.width)), Image.LANCZOS).save("public/liquid/drawing.webp", quality=88, method=6)
ys, xs = np.nonzero(iris)
w, h = BOX[2] - BOX[0], BOX[3] - BOX[1]
print(f"aspect {w / h:.4f}  iris centre {(xs.mean() - BOX[0]) / w:.4f} {(ys.mean() - BOX[1]) / h:.4f}  size {(xs.max() - xs.min()) / w:.4f} {(ys.max() - ys.min()) / h:.4f}")

# The mark: the outline of the drawing, solid, with the eye open in the middle.
size = (1265, 605)


def trace(mask, smooth):
    small = Image.fromarray((mask * 255).astype(np.uint8)).crop(BOX).filter(ImageFilter.GaussianBlur(3)).resize(size)
    with tempfile.TemporaryDirectory() as folder:
        small.point(lambda v: 0 if v > 127 else 255).convert("1").save(f"{folder}/in.pbm")
        subprocess.run(["potrace", "-s", "-t", "40", "-a", "1.2", "-O", str(smooth), "-u", "1", "-o", f"{folder}/out.svg", f"{folder}/in.pbm"], check=True)
        svg = open(f"{folder}/out.svg").read()
    return " ".join(re.sub(r"\s+", " ", d) for d in re.findall(r' d="([^"]+)"', svg))


DARK, LIGHT, RED = "#0A0610", "#F5F0FF", "#C0003C"
shapes = {"wings": trace(body, 1.2), "lids": trace(spread(lids, 7), 1.0), "iris": trace(iris, 1.0)}
cx, cy = (xs.mean() - BOX[0]) / w * size[0], (ys.mean() - BOX[1]) / h * size[1]


def mark(view, eye, ground):
    # potrace draws upwards from the bottom, hence the flip.
    return f"""<svg xmlns="http://www.w3.org/2000/svg" viewBox="{view}">{ground}
  <g transform="matrix(1 0 0 -1 0 {size[1]})">
    <path fill="{LIGHT}" d="{shapes["wings"]}"/>
    <g transform="translate({cx:.1f} {size[1] - cy:.1f}) scale({eye}) translate({-cx:.1f} {cy - size[1]:.1f})">
      <path fill="{DARK}" d="{shapes["lids"]}"/>
      <path fill="{RED}" d="{shapes["iris"]}"/>
      <circle cx="{cx:.1f}" cy="{size[1] - cy:.1f}" r="11" fill="{DARK}"/>
    </g>
  </g>
</svg>
"""


open("public/liquid/mark.svg", "w").write(mark(f"0 0 {size[0]} {size[1]}", 1.45, ""))
# Browser tab: only the middle of it, with a larger eye.
side = 600
left, top = cx - side / 2, 5
ground = f'<rect x="{left:.0f}" y="{top}" width="{side}" height="{side}" rx="110" fill="{DARK}"/><clipPath id="c"><rect x="{left:.0f}" y="{top}" width="{side}" height="{side}" rx="110"/></clipPath>'
icon = mark(f"{left:.0f} {top} {side} {side}", 2.5, ground).replace('  <g transform="matrix', '  <g clip-path="url(#c)"><g transform="matrix').replace("  </g>\n</svg>", "  </g></g>\n</svg>")
open("public/liquid/icon.svg", "w").write(icon)

if len(sys.argv) > 1:
    for name, a in (("body", body), ("iris", iris)):
        Image.fromarray((a * 255).astype(np.uint8)).crop(BOX).resize((1265, 605)).save(f"{sys.argv[1]}/{name}.png")

"""Pack the rendered angel loop into one video, plus the iris and the path of the eye.

Usage: python3 tools/pack_film.py <frames dir> public/liquid [frames]
Each frame is 1680x960: colour on the left, closeness (top right) and the opening of the eye (bottom right).
"""

import json
import subprocess
import sys

import numpy as np
from PIL import Image, ImageFilter

SRC, OUT = sys.argv[1:3]
COUNT = int(sys.argv[3]) if len(sys.argv) > 3 else 192


def frames():  # read lazily: the whole loop does not fit comfortably in memory
    for i in range(COUNT):
        color = Image.open(f"{SRC}/color_{i:03d}.png").convert("RGB")
        near, eye = (Image.open(f"{SRC}/data_{i:03d}.png").convert("RGB").split()[k].resize((560, 480), Image.LANCZOS) for k in (1, 0))
        sheet = Image.new("RGB", (1680, 960))
        sheet.paste(color, (0, 0))
        sheet.paste(Image.merge("RGB", [near.filter(ImageFilter.GaussianBlur(2))] * 3), (1120, 0))
        sheet.paste(Image.merge("RGB", [eye] * 3), (1120, 480))
        yield sheet.tobytes()


COMMON = ["ffmpeg", "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", "1680x960", "-r", "24", "-i", "-", "-an", "-vf", "scale=out_color_matrix=bt709:out_range=tv", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-pix_fmt", "yuv420p"]
jobs = [
    subprocess.Popen([*COMMON, "-c:v", "libx264", "-crf", "20", "-preset", "slow", "-movflags", "+faststart", f"{OUT}/angel.mp4"], stdin=subprocess.PIPE),
    subprocess.Popen([*COMMON, "-c:v", "libvpx-vp9", "-crf", "30", "-b:v", "0", "-row-mt", "1", "-cpu-used", "3", f"{OUT}/angel.webm"], stdin=subprocess.PIPE),
]
for data in frames():
    for job in jobs:
        job.stdin.write(data)
for job in jobs:
    job.stdin.close()
    if job.wait():
        raise SystemExit("ffmpeg failed")

track = json.load(open(f"{SRC}/track.json"))[:COUNT]
json.dump([[x, y] for _, x, y in track], open(f"{OUT}/track.json", "w"), separators=(",", ":"))

# Iris unrolled: angle to the right, pupil at the top, rim at the bottom.
W, H = 1024, 128
rng = np.random.default_rng(5)
fibres = np.zeros((H, W), np.float32)
for cells, amp in ((36, 0.3), (110, 0.4), (260, 0.4)):
    rows = rng.random((3, cells)).astype(np.float32)
    rows = np.concatenate([rows, rows[:, :4]], 1)
    big = Image.fromarray(rows).resize((int(W * (cells + 4) / cells), H), Image.BICUBIC)
    fibres += amp * np.asarray(big)[:, :W]
fibres = np.clip((fibres - 0.25) / 0.75, 0, 1)
r = np.linspace(0, 1, H)[:, None]
ring = np.exp(-(((r - 0.2) / 0.13) ** 2)) * 0.22
value = np.clip(fibres * 0.9 + ring, 0, 1.2)
dark, mid, hot = (np.array(c, np.float32) for c in ((52, 0, 18), (178, 0, 42), (255, 58, 70)))
t = value[..., None]
color = np.where(t < 0.55, dark + (mid - dark) * (t / 0.55), mid + (hot - mid) * np.clip((t - 0.55) / 0.6, 0, 1))
color *= (1 - 0.85 * np.clip((r - 0.62) / 0.38, 0, 1) ** 1.5)[..., None]
Image.fromarray(np.clip(color, 0, 255).astype(np.uint8)).save(f"{OUT}/iris.webp", quality=92)

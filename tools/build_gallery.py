"""Pack the project pictures into one sheet for the liquid scene: 2 columns, 4 rows, 1024x576 each.

Usage: python3 tools/build_gallery.py   (order must match src/data/projects.ts)
"""

from PIL import Image, ImageEnhance, ImageFilter, ImageOps

ORDER = ["edu-activa", "paia", "angel-game", "thincrs", "sql-agent", "serenity", "vrm-avatar"]
W, H = 1024, 576

sheet = Image.new("RGB", (W * 2, H * 4))
for i, name in enumerate(ORDER):
    picture = Image.open(f"public/images/projects/{name}/1.webp").convert("RGB")
    tile = ImageOps.fit(picture, (W, H), Image.LANCZOS)
    if picture.height > picture.width:
        # Phone screens stand on a blurred copy of themselves.
        tile = ImageEnhance.Brightness(tile.filter(ImageFilter.GaussianBlur(40))).enhance(0.45)
        phone = ImageOps.contain(picture, (W, H - 24), Image.LANCZOS)
        tile.paste(phone, ((W - phone.width) // 2, 12))
    sheet.paste(tile, (i % 2 * W, i // 2 * H))
sheet.save("public/liquid/gallery.webp", quality=82, method=6)

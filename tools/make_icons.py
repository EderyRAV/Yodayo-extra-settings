"""Genera los iconos de la extensión (16/48/128 px). Uso: python tools/make_icons.py"""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

OUT = Path(__file__).resolve().parent.parent / "extension" / "icons"
OUT.mkdir(parents=True, exist_ok=True)

def make(size: int) -> Image.Image:
    s = size * 4  # supermuestreo para bordes suaves
    img = Image.new("RGBA", (s, s), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    # fondo: degradado vertical violeta -> rosa
    grad = Image.new("RGBA", (s, s))
    gd = ImageDraw.Draw(grad)
    top, bot = (86, 52, 140), (245, 151, 232)
    for y in range(s):
        t = y / (s - 1)
        gd.line([(0, y), (s, y)], fill=tuple(int(top[i] + (bot[i] - top[i]) * t) for i in range(3)) + (255,))
    mask = Image.new("L", (s, s), 0)
    ImageDraw.Draw(mask).rounded_rectangle([0, 0, s - 1, s - 1], radius=int(s * 0.22), fill=255)
    img.paste(grad, (0, 0), mask)
    # letra "Y"
    try:
        font = ImageFont.truetype("arialbd.ttf", int(s * 0.66))
    except OSError:
        font = ImageFont.load_default()
    d.text((s / 2, s / 2 + s * 0.02), "Y", font=font, fill=(255, 255, 255, 255), anchor="mm")
    return img.resize((size, size), Image.LANCZOS)

for n in (16, 48, 128):
    make(n).save(OUT / f"icon{n}.png")
    print("ok", n)

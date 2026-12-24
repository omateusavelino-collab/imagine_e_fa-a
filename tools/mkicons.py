"""Gera os ícones do app em android/icons. Precisa do Pillow e do arquivo da fonte (src/fonts/Boldonse-Regular.ttf, opcional).
Uso: python tools/mkicons.py caminho/para/Boldonse-Regular.ttf"""
import os, sys
from PIL import Image, ImageDraw, ImageFont
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'android', 'icons')
FONT = sys.argv[1] if len(sys.argv) > 1 else os.path.join(ROOT, 'src', 'fonts', 'Boldonse-Regular.ttf')
RED = (235, 75, 52, 255); PAPER = (244, 238, 223, 255); INK = (23, 22, 27, 255)

def glyph_layer(size, k=1.0):
    S = size * 4
    im = Image.new('RGBA', (S, S), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    f0 = ImageFont.truetype(FONT, 200)
    bb0 = d.textbbox((0, 0), '&', font=f0)
    target = S * 0.40 * k                     # altura do &
    f = ImageFont.truetype(FONT, max(8, int(200 * target / (bb0[3] - bb0[1]))))
    bb = d.textbbox((0, 0), '&', font=f)
    w, h = bb[2] - bb[0], bb[3] - bb[1]
    bar_h = S * 0.045 * k; gap = S * 0.035 * k
    total = h + gap + bar_h
    x = (S - w) / 2 - bb[0]; y = (S - total) / 2 - bb[1]
    d.text((x, y), '&', font=f, fill=PAPER)
    y2 = (S - total) / 2 + h + gap
    d.rounded_rectangle([(S - w) / 2, y2, (S + w) / 2, y2 + bar_h], radius=bar_h / 2, fill=INK)
    return im.resize((size, size), Image.LANCZOS)

def legacy(size, round_=False):
    S = size * 4
    base = Image.new('RGBA', (S, S), (0, 0, 0, 0)); d = ImageDraw.Draw(base)
    if round_: d.ellipse([0, 0, S - 1, S - 1], fill=RED)
    else: d.rounded_rectangle([0, 0, S - 1, S - 1], radius=int(S * 0.22), fill=RED)
    base.alpha_composite(glyph_layer(S, 1.45))
    return base.resize((size, size), Image.LANCZOS)

if __name__ == '__main__':
    for d, adp, leg in (('mdpi', 108, 48), ('hdpi', 162, 72), ('xhdpi', 216, 96), ('xxhdpi', 324, 144), ('xxxhdpi', 432, 192)):
        o = os.path.join(OUT, 'mipmap-%s-v4' % d); os.makedirs(o, exist_ok=True)
        Image.new('RGB', (adp, adp), RED[:3]).save(o + '/ic_bg.png')
        glyph_layer(adp).save(o + '/ic_fg.png')
        legacy(leg).save(o + '/ic_launcher.png'); legacy(leg, True).save(o + '/ic_launcher_round.png')
    print('ícones gerados em', OUT)

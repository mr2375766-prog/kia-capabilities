"""REDRAWN Red Ink thumbnail, step 2: 1280x720 from the map plate (mk_thumb.py) + pinned Stalin photo + year tags + headline.
usage: python3 thumb_compose.py PLATE.jpg PHOTO.jpg FONT.ttf OUT.jpg [dark|light]"""
import sys, math
from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageEnhance
plate, photo, fontp, out = sys.argv[1:5]
VAR = sys.argv[5] if len(sys.argv) > 5 else 'dark'
W, H = 1280, 720
RED = (226, 32, 52) if VAR == 'dark' else (193, 18, 31)


def font(size, wt='ExtraBold'):
    f = ImageFont.truetype(fontp, size)
    try:
        f.set_variation_by_name(wt)
    except Exception:
        pass
    return f


im = Image.open(plate).convert('RGB')
k = 1.12
im = im.resize((int(W * k), int(H * k)), Image.LANCZOS)
ox, oy = int(W * (k - 1) * .5), int(H * (k - 1) * .82)
im = im.crop((ox, oy, ox + W, oy + H))
im = ImageEnhance.Contrast(im).enhance(1.08)
# darken the top-left corner a little so the headline reads
g = Image.new('L', (W, H), 0)
gd = ImageDraw.Draw(g)
for i in range(40):
    gd.ellipse((-700 + i * 8, -420 + i * 5, 760 - i * 8, 330 - i * 5), fill=int(i * (120 if VAR == 'dark' else 70) / 40))
g = g.filter(ImageFilter.GaussianBlur(40))
im = Image.composite(Image.new('RGB', (W, H), (8, 9, 12) if VAR == 'dark' else (40, 34, 28)), im, g)
im = im.convert('RGBA')


def shadow_paste(base, layer, xy, blur=14, off=(8, 12), alpha=170):
    a = layer.split()[3].point(lambda v: v * alpha // 255)
    sh = Image.new('RGBA', layer.size, (0, 0, 0, 0))
    sh.putalpha(a)
    pad = blur * 3
    big = Image.new('RGBA', (layer.width + pad * 2, layer.height + pad * 2), (0, 0, 0, 0))
    big.paste(sh, (pad, pad))
    big = big.filter(ImageFilter.GaussianBlur(blur))
    base.alpha_composite(big, (xy[0] - pad + off[0], xy[1] - pad + off[1]))
    base.alpha_composite(layer, xy)


# --- pinned archive photo: Stalin at Yalta, Feb 1945 (faces left, toward the map)
ph = Image.open(photo).convert('RGB').crop((848, 296, 1112, 612))
ph = ImageEnhance.Brightness(ph).enhance(1.22)
ph = ImageEnhance.Contrast(ph).enhance(1.12)
ph = ph.resize((300, 360), Image.LANCZOS).filter(ImageFilter.UnsharpMask(2, 80, 2))
card = Image.new('RGBA', (300 + 28, 360 + 74), (240, 235, 224, 255))
card.paste(ph, (14, 14))
cd = ImageDraw.Draw(card)
cf = font(30, 'Bold')
cap = 'YALTA, 1945'
cd.text(((card.width - cf.getlength(cap)) / 2, 360 + 24), cap, font=cf, fill=(40, 38, 36))
card = card.rotate(3.2, resample=Image.BICUBIC, expand=True)
cx, cy = 918, 34
shadow_paste(im, card, (cx, cy))
# red pushpin
d = ImageDraw.Draw(im)
px, py = cx + card.width // 2 + 6, cy + 18
d.ellipse((px - 6 + 5, py + 6, px + 6 + 5, py + 18), fill=(0, 0, 0, 90))
d.ellipse((px - 15, py - 15, px + 15, py + 15), fill=RED + (255,))
d.ellipse((px - 8, py - 10, px + 1, py - 2), fill=(255, 150, 160, 255))

# --- year tags (light box, dark bold text, thin dark ring) + one white curved arrow, old -> new
tf = font(46)


def tag(x, y, t):
    w = int(tf.getlength(t)) + 34
    hgt = 64
    lay = Image.new('RGBA', (w + 8, hgt + 8), (0, 0, 0, 0))
    ld = ImageDraw.Draw(lay)
    ld.rounded_rectangle((4, 4, w + 4, hgt + 4), 10, fill=(244, 240, 232, 255), outline=(25, 25, 28, 255), width=3)
    ld.text((4 + 17, 4 + 4), t, font=tf, fill=(22, 22, 26))
    shadow_paste(im, lay, (x - lay.width // 2, y - lay.height // 2), blur=8, off=(4, 6), alpha=150)
    return w


A, B = (812, 478), (472, 452)          # 1938 east, 1945 west
# arrow: quadratic curve bulging up, drawn thick white with a dark edge
c = ((A[0] + B[0]) / 2, min(A[1], B[1]) - 150)
pts = [((1 - u) ** 2 * A[0] + 2 * (1 - u) * u * c[0] + u * u * B[0], (1 - u) ** 2 * A[1] + 2 * (1 - u) * u * c[1] + u * u * B[1])
       for u in [i / 60 for i in range(61)]]
pts = pts[9:-11]
d = ImageDraw.Draw(im)
for wdt, col in ((17, (20, 20, 24, 200)), (11, (255, 255, 255, 255))):
    d.line(pts, fill=col, width=wdt, joint='curve')
(x1, y1), (x0, y0) = pts[-1], pts[-4]
ang = math.atan2(y1 - y0, x1 - x0)
tip = (x1 + 26 * math.cos(ang), y1 + 26 * math.sin(ang))
l = (x1 + 22 * math.cos(ang + 2.2), y1 + 22 * math.sin(ang + 2.2))
r = (x1 + 22 * math.cos(ang - 2.2), y1 + 22 * math.sin(ang - 2.2))
d.polygon([(tip[0] + 2, tip[1] + 2), (l[0] + 2, l[1] + 2), (r[0] + 2, r[1] + 2)], fill=(20, 20, 24, 200))
d.polygon([tip, l, r], fill=(255, 255, 255, 255))
tag(A[0], A[1], '1938')
tag(B[0], B[1], '1945')

# --- headline top-left: white line + red ink highlight line
hf = font(92)
l1, l2 = 'THEY MOVED', 'A COUNTRY'
x, y = 40, 26
sh = Image.new('RGBA', (W, H), (0, 0, 0, 0))
ImageDraw.Draw(sh).text((x + 4, y + 8), l1, font=hf, fill=(0, 0, 0, 220))
im.alpha_composite(sh.filter(ImageFilter.GaussianBlur(5)))
d = ImageDraw.Draw(im)
d.text((x, y), l1, font=hf, fill=(255, 255, 255, 255))
y2 = y + 104
w2 = hf.getlength(l2)
bar = Image.new('RGBA', (int(w2) + 40, 112), (0, 0, 0, 0))
bd = ImageDraw.Draw(bar)
bd.polygon([(8, 4), (bar.width, 0), (bar.width - 8, 108), (0, 112)], fill=RED + (255,))
bd.text((20, 2), l2, font=hf, fill=(255, 255, 255, 255))
bar = bar.rotate(-1.5, resample=Image.BICUBIC, expand=True)
shadow_paste(im, bar, (x - 14, y2), blur=8, off=(5, 8), alpha=170)

im.convert('RGB').save(out, quality=94)
im.convert('RGB').resize((320, 180), Image.LANCZOS).save(out.replace('.jpg', '_phone.jpg'), quality=92)
print('wrote', out)

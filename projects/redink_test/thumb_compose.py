"""REDRAWN Red Ink thumbnail, step 2: 1280x720 from the map plate (mk_thumb.py) + pinned Stalin photo + year tags + headline.
usage: python3 thumb_compose.py PLATE.jpg PHOTO.jpg FONT.ttf OUT.jpg [dark|light] [ink|stamp|scar]"""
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
cf = ImageFont.truetype(__import__('os').path.join(__import__('os').path.dirname(__import__('os').path.abspath(__file__)), 'fonts', 'oswald.ttf'), 34)
try:
    cf.set_variation_by_name('Bold')
except Exception:
    pass
cap = 'YALTA, 1945'
cd.text(((card.width - cf.getlength(cap)) / 2, 360 + 14), cap, font=cf, fill=(40, 38, 36))
card = card.rotate(3.2, resample=Image.BICUBIC, expand=True)
cx, cy = 918, 34
shadow_paste(im, card, (cx, cy))
# red pushpin
d = ImageDraw.Draw(im)
px, py = cx + card.width // 2 + 6, cy + 18
d.ellipse((px - 6 + 5, py + 6, px + 6 + 5, py + 18), fill=(0, 0, 0, 90))
d.ellipse((px - 15, py - 15, px + 15, py + 15), fill=RED + (255,))
d.ellipse((px - 8, py - 10, px + 1, py - 2), fill=(255, 150, 160, 255))

# ---------------- text: REDRAWN thumbnail type (condensed Anton headline, Oswald map tags, red-ink marks) -------------
import random
FD = __import__('os').path.join(__import__('os').path.dirname(__import__('os').path.abspath(__file__)), 'fonts')
STYLE = sys.argv[6] if len(sys.argv) > 6 else 'ink'
AN = lambda s: ImageFont.truetype(FD + '/anton.ttf', s)
OS = lambda s: ImageFont.truetype(FD + '/oswald.ttf', s)


def osw(s, wt='Bold'):
    f = OS(s)
    try:
        f.set_variation_by_name(wt)
    except Exception:
        pass
    return f


def text_layer(txt, f, fill, stroke=0, sfill=(0, 0, 0)):
    b = f.getbbox(txt, stroke_width=stroke)
    lay = Image.new('RGBA', (b[2] - b[0] + 8, b[3] - b[1] + 8), (0, 0, 0, 0))
    ImageDraw.Draw(lay).text((4 - b[0], 4 - b[1]), txt, font=f, fill=fill, stroke_width=stroke, stroke_fill=sfill)
    return lay


def ink_stroke(d, pts, w, col, seed=3):
    """hand-drawn pen stroke: wobbling polyline, thick in the middle, thin at both ends"""
    rnd = random.Random(seed)
    n = len(pts) - 1
    for i in range(n):
        u = i / n
        ww = max(2, int(w * (0.35 + 0.65 * math.sin(math.pi * min(1, u * 1.1)))))
        (x0, y0), (x1, y1) = pts[i], pts[i + 1]
        d.line((x0, y0 + rnd.uniform(-.6, .6), x1, y1 + rnd.uniform(-.6, .6)), fill=col, width=ww)
        d.ellipse((x1 - ww / 2, y1 - ww / 2, x1 + ww / 2, y1 + ww / 2), fill=col)


def stamp_texture(lay, seed=7, holes=420):
    rnd = random.Random(seed)
    a = lay.split()[3]
    dd = ImageDraw.Draw(a)
    for _ in range(holes):
        x, y, r = rnd.randrange(lay.width), rnd.randrange(lay.height), rnd.uniform(.5, 1.6)
        dd.ellipse((x - r, y - r, x + r, y + r), fill=rnd.randrange(40, 170))
    lay.putalpha(a)
    return lay


# --- year tags: off-white map labels, Oswald, thin dark ring, red index tick
def tag(x, y, t):
    f = osw(50)
    w = int(f.getlength(t)) + 36
    hgt = 70
    lay = Image.new('RGBA', (w + 8, hgt + 8), (0, 0, 0, 0))
    ld = ImageDraw.Draw(lay)
    ld.rectangle((4, 4, w + 4, hgt + 4), fill=(243, 238, 228, 255), outline=(22, 22, 26, 255), width=3)
    ld.rectangle((4, 4, 12, hgt + 4), fill=RED + (255,))
    ld.text((4 + 22, 4 + hgt / 2), t, font=f, fill=(20, 20, 24), anchor='lm')
    shadow_paste(im, lay, (x - lay.width // 2, y - lay.height // 2), blur=8, off=(4, 6), alpha=150)


A, B = (812, 478), (472, 452)          # 1938 east, 1945 west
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

# --- headline top-left
WHITE = (250, 248, 243, 255)
x0, y0 = 38, 22
if STYLE == 'ink':          # tall condensed white + red-ink line 2 with a pen underline
    l1 = text_layer('THEY MOVED', AN(122), WHITE)
    l2 = text_layer('A COUNTRY', AN(122), RED + (255,), stroke=3, sfill=(255, 255, 255))
    shadow_paste(im, l1, (x0, y0), blur=6, off=(4, 7), alpha=210)
    shadow_paste(im, l2, (x0, y0 + l1.height + 6), blur=6, off=(4, 7), alpha=210)
    yy = y0 + l1.height + 6 + l2.height + 10
    ul = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    ink_stroke(ImageDraw.Draw(ul), [(x0 + 4 + i * (l2.width - 4) / 40, yy + 5 * math.sin(i / 40 * 3.1) - i * .12) for i in range(41)], 17, RED + (255,))
    im.alpha_composite(ul)
elif STYLE == 'stamp':      # white condensed line + a red rubber stamp "A COUNTRY"
    l1 = text_layer('THEY MOVED', AN(126), WHITE)
    shadow_paste(im, l1, (x0, y0), blur=6, off=(4, 7), alpha=210)
    f = AN(96)
    tw = int(f.getlength('A COUNTRY'))
    st = Image.new('RGBA', (tw + 56, 138), (0, 0, 0, 0))
    sd = ImageDraw.Draw(st)
    sd.rectangle((5, 5, st.width - 6, st.height - 6), outline=RED + (255,), width=8)
    sd.rectangle((15, 15, st.width - 16, st.height - 16), outline=RED + (255,), width=3)
    sd.text((st.width / 2, st.height / 2 + 2), 'A COUNTRY', font=f, fill=RED + (255,), anchor='mm')
    st = stamp_texture(st).rotate(-4, resample=Image.BICUBIC, expand=True)
    bg = Image.new('RGBA', st.size, (0, 0, 0, 0))
    m = st.split()[3].filter(ImageFilter.MaxFilter(9)).point(lambda v: 150 if v > 20 else 0).filter(ImageFilter.GaussianBlur(8))
    im.alpha_composite(Image.merge('RGBA', (*Image.new('RGB', st.size, (10, 10, 12)).split(), m)), (x0 + 2, y0 + l1.height + 2))
    im.alpha_composite(st, (x0 + 2, y0 + l1.height + 2))
elif STYLE == 'scar':       # "POLAND" with its old position struck through in red ink, new word written after
    f = AN(128)
    l1 = text_layer('THEY MOVED', AN(78), WHITE)
    shadow_paste(im, l1, (x0, y0), blur=5, off=(3, 6), alpha=210)
    l2 = text_layer('POLAND', f, WHITE)
    py = y0 + l1.height + 4
    shadow_paste(im, l2, (x0, py), blur=6, off=(4, 7), alpha=210)
    l3 = text_layer('200 KM WEST', AN(70), RED + (255,), stroke=3, sfill=(255, 255, 255))
    shadow_paste(im, l3, (x0 + 4, py + l2.height + 8), blur=5, off=(3, 6), alpha=210)

im.convert('RGB').save(out, quality=94)
im.convert('RGB').resize((320, 180), Image.LANCZOS).save(out.replace('.jpg', '_phone.jpg'), quality=92)
print('wrote', out)

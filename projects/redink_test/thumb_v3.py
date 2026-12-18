"""REDRAWN thumbnail v3 (after research on breakout map-history thumbnails, 18 Dec 2026):
huge bright subject, big face cut out and facing the map, 3 words of huge condensed text, one red hand-drawn mark.
usage: python3 thumb_v3.py PLATE.jpg CUTOUT.png OUT.jpg [variant]   variant: c (smaller THEY MOVED / POLAND + head-and-shoulders close-up) | a (THEY MOVED / POLAND) | b (POLAND / MOVED WEST)"""
import sys, math, random, os
from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageEnhance

plate, cut, out = sys.argv[1:4]
V = sys.argv[4] if len(sys.argv) > 4 else 'a'
W, H = 1280, 720
FD = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'fonts')
AN = lambda s: ImageFont.truetype(FD + '/anton.ttf', s)
RED = (235, 30, 50)

# --- map: brighter and punchier than the video (a thumbnail is seen small)
im = Image.open(plate).convert('RGB').resize((W, H), Image.LANCZOS)
im = ImageEnhance.Brightness(im).enhance(1.18)
im = ImageEnhance.Contrast(im).enhance(1.22)
im = ImageEnhance.Color(im).enhance(1.35)
im = im.convert('RGBA')

# --- hand-drawn red-ink arrow: from the old (east) land to the new Poland, the channel's pen mark
def ink(d, pts, w, col, seed=5):
    rnd = random.Random(seed)
    n = len(pts) - 1
    for i in range(n):
        u = i / n
        ww = max(3, int(w * (0.45 + 0.55 * math.sin(math.pi * min(1, .15 + u * .95)))))
        (x0, y0), (x1, y1) = pts[i], pts[i + 1]
        d.line((x0, y0, x1, y1 + rnd.uniform(-.5, .5)), fill=col, width=ww)
        d.ellipse((x1 - ww / 2, y1 - ww / 2, x1 + ww / 2, y1 + ww / 2), fill=col)


DX = -190 if V in ('c', 'd') else 0   # variant c: the plate is rendered with Poland shifted left (mk_thumb.py dark 27.9)
A, B = (768 + DX, 470), (520 + DX, 445)
c = ((A[0] + B[0]) / 2, A[1] - 120)
pts = [((1 - u) ** 2 * A[0] + 2 * (1 - u) * u * c[0] + u * u * B[0], (1 - u) ** 2 * A[1] + 2 * (1 - u) * u * c[1] + u * u * B[1]) for u in [i / 50 for i in range(51)]]
lay = Image.new('RGBA', (W, H), (0, 0, 0, 0))
d = ImageDraw.Draw(lay)
ink(d, pts, 16, (255, 255, 255, 255))
(x1, y1), (x0, y0) = pts[-1], pts[-5]
ang = math.atan2(y1 - y0, x1 - x0)
for s, col in ((1.0, (255, 255, 255, 255)),):
    tip = (x1 + 30 * math.cos(ang), y1 + 30 * math.sin(ang))
    for side in (2.45, -2.45):
        e = (tip[0] + 44 * math.cos(ang + side), tip[1] + 44 * math.sin(ang + side))
        ink(d, [e, tip], 15, col, seed=9)
shadow = lay.split()[3].filter(ImageFilter.GaussianBlur(6)).point(lambda v: v * .8)
im.alpha_composite(Image.merge('RGBA', (*Image.new('RGB', (W, H), (0, 0, 0)).split(), shadow)), (3, 6))
im.alpha_composite(lay)

# --- small year tags on the two shapes
def tag(x, y, t, fill, txt):
    f = AN(46)
    w = int(f.getlength(t)) + 30
    g = Image.new('RGBA', (w + 10, 72), (0, 0, 0, 0))
    gd = ImageDraw.Draw(g)
    gd.rectangle((5, 5, w + 5, 67), fill=fill, outline=(15, 15, 18, 255), width=3)
    gd.text((5 + w / 2, 37), t, font=f, fill=txt, anchor='mm')
    sh = g.split()[3].filter(ImageFilter.GaussianBlur(5))
    im.alpha_composite(Image.merge('RGBA', (*Image.new('RGB', g.size, (0, 0, 0)).split(), sh)), (x - g.width // 2 + 3, y - 36 + 5))
    im.alpha_composite(g, (x - g.width // 2, y - 36))


tag(*((600, 262) if V in ('c', 'd') else (748, 300) if V == 'e' else (738, 600)), '1938', (232, 232, 236, 255), (20, 20, 24))
tag(470 + DX, 540, '1945', RED + (255,), (255, 255, 255))

# --- the man who moved it: big, bright, facing the map, rim light
p = Image.open(cut).convert('RGBA')
if V == 'e':   # Potsdam 1945, face to camera: head and chest, mirrored to look at the map, modest size like variant a
    p = p.crop((0, 0, 800, p.height)).transpose(Image.FLIP_LEFT_RIGHT)
    p = p.crop(p.getbbox())
    fade = Image.linear_gradient('L').rotate(90, expand=True).resize((140, p.height))   # soft left edge where the arm is cut
    a = p.getchannel('A'); a.paste(Image.composite(a.crop((0, 0, 140, p.height)), Image.new('L', (140, p.height), 0), fade), (0, 0)); p.putalpha(a)
    k = 450 / p.height
elif V == 'd':   # sharper 1939 Kremlin photo: head and shoulders, mirrored to look at the map, a bit smaller than c
    p = p.crop((0, 0, p.width, 900)).transpose(Image.FLIP_LEFT_RIGHT)
    p = p.crop(p.getbbox())
    k = 600 / p.height
elif V == 'c':   # close-up: head and shoulders, mirrored so he looks at the map, filling the frame height
    p = p.crop((60, 0, 1160, 700)).transpose(Image.FLIP_LEFT_RIGHT)
    p = p.crop(p.getbbox())
    k = 700 / p.height
else:
    k = 690 / p.height
p = p.resize((int(p.width * k), int(p.height * k)), Image.LANCZOS)
rgb = p.convert('RGB')
if V == 'd':   # clean the old print: soften film grain, then sharpen, brighter and punchier black and white
    rgb = rgb.filter(ImageFilter.MedianFilter(3)).filter(ImageFilter.UnsharpMask(2.2, 90, 2))
    rgb = ImageEnhance.Contrast(rgb).enhance(1.1)
if V == 'e':
    rgb = rgb.filter(ImageFilter.MedianFilter(3)).filter(ImageFilter.UnsharpMask(1.2, 45, 3))
    rgb = ImageEnhance.Contrast(rgb).enhance(.95)
rgb = ImageEnhance.Brightness(rgb).enhance(1.12 if V == 'd' else .97 if V == 'e' else 1.25)
rgb = ImageEnhance.Contrast(rgb).enhance(1.12)
rgb = ImageEnhance.Color(rgb).enhance(1.15)
p = Image.merge('RGBA', (*rgb.split(), p.split()[3]))
px, py = (W - p.width + 40, H - p.height + 2) if V == 'e' else (W - p.width + 10, H - p.height + 4) if V == 'd' else (W - p.width + 30, H - p.height + 8) if V == 'c' else (W - p.width + 70, H - p.height + 40)
al = p.split()[3]
glow = al.filter(ImageFilter.MaxFilter(9)).filter(ImageFilter.GaussianBlur(10))
im.alpha_composite(Image.merge('RGBA', (*Image.new('RGB', p.size, (255, 70, 80)).split(), glow.point(lambda v: v * .55))), (px - 6, py))
dsh = al.filter(ImageFilter.GaussianBlur(18)).point(lambda v: v * (.4 if V == 'e' else .75))
im.alpha_composite(Image.merge('RGBA', (*Image.new('RGB', p.size, (0, 0, 0)).split(), dsh)), (px - (8 if V == 'e' else 26), py + 10))
im.alpha_composite(p, (px, py))

# --- headline: 3 words, huge, condensed
def big(text, size, fill, x, y, stroke=0, sfill=(0, 0, 0)):
    f = AN(size)
    b = f.getbbox(text, stroke_width=stroke)
    g = Image.new('RGBA', (b[2] - b[0] + 30, b[3] - b[1] + 30), (0, 0, 0, 0))
    ImageDraw.Draw(g).text((15 - b[0], 15 - b[1]), text, font=f, fill=fill, stroke_width=stroke, stroke_fill=sfill)
    sh = g.split()[3].filter(ImageFilter.GaussianBlur(7))
    im.alpha_composite(Image.merge('RGBA', (*Image.new('RGB', g.size, (0, 0, 0)).split(), sh)), (x + 5, y + 9))
    im.alpha_composite(g, (x, y))
    return g.height


if V in ('c', 'd', 'e'):
    h1 = big('THEY MOVED', 84, (255, 255, 255, 255), 30, 14, stroke=3)
    big('POLAND', 132, RED + (255,), 26, 14 + h1 - 14, stroke=6, sfill=(255, 255, 255))
elif V == 'a':
    h1 = big('THEY MOVED', 112, (255, 255, 255, 255), 26, 6, stroke=4)
    big('POLAND', 176, RED + (255,), 22, 6 + h1 - 16, stroke=7, sfill=(255, 255, 255))
else:
    h1 = big('POLAND', 150, RED + (255,), 26, 6, stroke=6, sfill=(255, 255, 255))
    big('MOVED WEST', 104, (255, 255, 255, 255), 30, 6 + h1 - 14, stroke=4)

im = im.convert('RGB')
im.save(out, quality=95)
im.resize((320, 180), Image.LANCZOS).save(out.replace('.jpg', '_phone.jpg'), quality=92)
print('wrote', out)

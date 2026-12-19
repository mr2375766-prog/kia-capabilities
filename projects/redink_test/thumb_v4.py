"""REDRAWN thumbnail v4 (19 Dec 2026, after the user called v3's portrait blurry and unprofessional):
crisp vector map drawn here (no video plate), 1945 Poland in its flag as a lifted paper cut-out,
1938 Poland as a dashed ghost, one bold red arrow, sharp colour Yalta portrait facing the map, no glow.
usage: python3 thumb_v4.py OUT.jpg"""
import sys, json, os, math
from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageEnhance, ImageChops

out = sys.argv[1]
HERE = os.path.dirname(os.path.abspath(__file__))
SS = 2                       # supersample
W, H = 1280 * SS, 720 * SS
FD = HERE + '/fonts'
AN = lambda s: ImageFont.truetype(FD + '/anton.ttf', s * SS)
RED = (220, 20, 45)
D = json.load(open(HERE + '/../poland_10min/build/data.json'))
NE = '/root/mapsrc/ne/geojson/ne_10m_admin_0_countries.geojson'

LON0, LAT0, S = 12.5, 58.7, 61.0
K = math.cos(math.radians(52))
def P(lon, lat):
    return ((lon - LON0) * K * S * SS, (LAT0 - lat) * S * SS)

# ---------- background: sea + every country its own dark shade
im = Image.new("RGBA", (W, H), (11, 19, 31, 255))
g = json.load(open(NE))
shades = [(40, 43, 50), (50, 52, 59), (35, 38, 45), (56, 58, 65), (45, 48, 56)]
land = Image.new('RGBA', (W, H), (0, 0, 0, 0)); ld = ImageDraw.Draw(land)
borders = []
i = 0
for f in g['features']:
    geom = f['geometry']
    polys = geom['coordinates'] if geom['type'] == 'MultiPolygon' else [geom['coordinates']]
    hit = False
    for poly in polys:
        ring = poly[0]
        xs = [p[0] for p in ring]; ys = [p[1] for p in ring]
        if max(xs) < -2 or min(xs) > 45 or max(ys) < 40 or min(ys) > 66:
            continue
        hit = True
        pts = [P(*p) for p in ring]
        ld.polygon(pts, fill=shades[i % len(shades)] + (255,))
        borders.append(pts)
    if hit:
        i += 1
im.alpha_composite(land)
bd = ImageDraw.Draw(im)
for pts in borders:
    bd.line(pts + [pts[0]], fill=(70, 74, 84, 255), width=int(1.5 * SS), joint='curve')

# soft vignette, darker to the right behind the portrait
vg = Image.new('L', (W, H), 0); vd = ImageDraw.Draw(vg)
for k in range(60):
    a = int(255 * (k / 60) ** 2 * .55)
    vd.rectangle((W * .55 + k * W * .0075, 0, W, H), fill=a)
im.alpha_composite(Image.merge('RGBA', (*Image.new('RGB', (W, H), (5, 6, 9)).split(), vg.filter(ImageFilter.GaussianBlur(40 * SS)))))

def rings(name):
    return [[P(*p) for p in r] for r in D['zones'][name]]

# ---------- 1938 ghost: faint fill, fine hatch, dashed white edge
m38 = Image.new('L', (W, H), 0); ImageDraw.Draw(m38).polygon(rings('pl38')[0], fill=255)
hatch = Image.new('L', (W, H), 0); hd = ImageDraw.Draw(hatch)
for x in range(-H, W, 13 * SS):
    hd.line((x, H, x + H, 0), fill=255, width=2 * SS)
ghost = Image.new('RGBA', (W, H), (235, 238, 244, 0))
ghost.putalpha(ImageChops.multiply(m38, Image.eval(hatch, lambda v: v * .30 + 26)))
im.alpha_composite(ghost)
gd = ImageDraw.Draw(im)
r38 = rings('pl38')[0]
def dashed(d, pts, w, col, on=16, off=11):
    acc, draw = 0.0, True
    L = on * SS
    for a, b in zip(pts, pts[1:] + pts[:1]):
        seg = math.dist(a, b)
        t = 0.0
        while t < seg:
            step = min(L - acc, seg - t)
            p0 = (a[0] + (b[0] - a[0]) * t / seg, a[1] + (b[1] - a[1]) * t / seg)
            p1 = (a[0] + (b[0] - a[0]) * (t + step) / seg, a[1] + (b[1] - a[1]) * (t + step) / seg)
            if draw:
                d.line((p0, p1), fill=col, width=w)
            t += step; acc += step
            if acc >= L - 1e-6:
                acc, draw = 0.0, not draw
                L = (on if draw else off) * SS
dashed(gd, r38, 4 * SS, (240, 242, 246, 235))

# ---------- 1945 Poland: flag paper cut-out, lifted with a shadow
m45 = Image.new('L', (W, H), 0); md = ImageDraw.Draw(m45)
for r in rings('pl45'):
    md.polygon(r, fill=255)
ys = [p[1] for r in rings('pl45') for p in r]
mid = (min(ys) + max(ys)) / 2
sh = m45.filter(ImageFilter.GaussianBlur(14 * SS)).point(lambda v: v * .85)
im.alpha_composite(Image.merge('RGBA', (*Image.new('RGB', (W, H), (0, 0, 0)).split(), sh)), (6 * SS, 14 * SS))
flag = Image.new('RGBA', (W, H), RED + (255,))
ImageDraw.Draw(flag).rectangle((0, 0, W, mid), fill=(246, 246, 248, 255))
# gentle paper light: brighter top-left, a touch darker bottom-right
lg = Image.linear_gradient('L').resize((W, H)).rotate(0)
shade = Image.merge('RGBA', (*Image.new('RGB', (W, H), (0, 0, 0)).split(), lg.point(lambda v: v * .16)))
flag.alpha_composite(shade)
flag.putalpha(m45)
im.alpha_composite(flag)
ed = ImageDraw.Draw(im)
for r in rings('pl45'):
    ed.line(r + [r[0]], fill=(20, 20, 24, 255), width=7 * SS, joint='curve')
    ed.line(r + [r[0]], fill=(255, 255, 255, 255), width=3 * SS, joint='curve')

# ---------- one bold red arrow: from the lost east to the new land
def bez(a, c, b, n=80):
    return [((1 - u) ** 2 * a[0] + 2 * (1 - u) * u * c[0] + u * u * b[0], (1 - u) ** 2 * a[1] + 2 * (1 - u) * u * c[1] + u * u * b[1]) for u in [i / n for i in range(n + 1)]]
A, B = P(27.9, 52.6), P(19.9, 53.35)
C = ((A[0] + B[0]) / 2, min(A[1], B[1]) - 95 * SS)
pts = bez(A, C, B)
ang = math.atan2(pts[-1][1] - pts[-6][1], pts[-1][0] - pts[-6][0])
tip = (pts[-1][0] + 34 * SS * math.cos(ang), pts[-1][1] + 34 * SS * math.sin(ang))
head = [tip, (pts[-1][0] + 30 * SS * math.cos(ang + 1.75), pts[-1][1] + 30 * SS * math.sin(ang + 1.75)),
        (pts[-1][0] + 30 * SS * math.cos(ang - 1.75), pts[-1][1] + 30 * SS * math.sin(ang - 1.75))]
arr = Image.new('RGBA', (W, H), (0, 0, 0, 0)); ad = ImageDraw.Draw(arr)
for wd, col in ((24, (15, 15, 18, 255)), (15, (255, 42, 58, 255))):
    ad.line(pts, fill=col, width=wd * SS, joint='curve')
    ad.ellipse((A[0] - wd * SS / 2, A[1] - wd * SS / 2, A[0] + wd * SS / 2, A[1] + wd * SS / 2), fill=col)
    grow = (wd - 15) * SS * .55
    hh = [(tip[0] + grow * math.cos(ang), tip[1] + grow * math.sin(ang))] + [(p[0] + grow * math.cos(a), p[1] + grow * math.sin(a)) for p, a in zip(head[1:], (ang + 1.75, ang - 1.75))]
    ad.polygon(hh, fill=col)
ash = arr.split()[3].filter(ImageFilter.GaussianBlur(8 * SS)).point(lambda v: v * .7)
im.alpha_composite(Image.merge('RGBA', (*Image.new('RGB', (W, H), (0, 0, 0)).split(), ash)), (4 * SS, 8 * SS))
im.alpha_composite(arr)

# ---------- small boxed year tags
def tag(cx, cy, t, fill, txt, ring=(15, 15, 18, 255)):
    f = AN(40)
    w = int(f.getlength(t)) + 26 * SS
    h = 60 * SS
    gg = Image.new('RGBA', (w + 12 * SS, h + 12 * SS), (0, 0, 0, 0))
    dd = ImageDraw.Draw(gg)
    dd.rounded_rectangle((6 * SS, 6 * SS, w + 6 * SS, h + 6 * SS), radius=6 * SS, fill=fill, outline=ring, width=3 * SS)
    dd.text((6 * SS + w / 2, 6 * SS + h / 2 + 1 * SS), t, font=f, fill=txt, anchor='mm')
    s = gg.split()[3].filter(ImageFilter.GaussianBlur(5 * SS))
    x, y = int(cx - gg.width / 2), int(cy - gg.height / 2)
    im.alpha_composite(Image.merge('RGBA', (*Image.new('RGB', gg.size, (0, 0, 0)).split(), s)), (x + 3 * SS, y + 6 * SS))
    im.alpha_composite(gg, (x, y))

tag(*P(27.6, 51.0), '1938', (236, 237, 241, 255), (18, 18, 22))
tag(*P(16.9, 50.95), '1945', (18, 18, 22, 255), (255, 255, 255), ring=(255, 255, 255, 255))

# ---------- portrait: sharp colour Yalta photo, head and shoulders, facing the map
PORT = os.environ.get('PORT', 'ai')
if PORT == 'ai':   # AI-made colour portrait (vidIQ, from the Yalta 1945 photo), mirrored to look at the map
    p = Image.open(HERE + '/thumb_assets/stalin_ai_portrait.png').convert('RGBA').transpose(Image.FLIP_LEFT_RIGHT)
    k = (H * float(os.environ.get('PK', '1.0'))) / p.height
    p = p.resize((int(p.width * k), int(p.height * k)), Image.LANCZOS)
    px, py = W - p.width + int(float(os.environ.get('PX', '70')) * SS), H - p.height
else:
    p = Image.open(HERE + '/thumb_assets/stalin_yalta_cut.png').convert('RGBA').transpose(Image.FLIP_LEFT_RIGHT)
    p = p.crop((150, 22, 1130, 860))
    k = (H * .93) / p.height
    p = p.resize((int(p.width * k), int(p.height * k)), Image.LANCZOS)
    rgb = p.convert('RGB').filter(ImageFilter.UnsharpMask(2 * SS, 60, 2))
    rgb = ImageEnhance.Contrast(rgb).enhance(1.08)
    rgb = ImageEnhance.Brightness(rgb).enhance(1.06)
    p = Image.merge('RGBA', (*rgb.split(), p.split()[3]))
    px, py = W - p.width + 150 * SS, H - p.height + 10 * SS
al = p.split()[3]
ds = al.filter(ImageFilter.GaussianBlur(22 * SS)).point(lambda v: v * .8)
im.alpha_composite(Image.merge('RGBA', (*Image.new('RGB', p.size, (0, 0, 0)).split(), ds)), (px - 22 * SS, py + 8 * SS))
im.alpha_composite(p, (px, py))

# ---------- headline: small, two lines, white + red
def big(text, size, fill, x, y, stroke=0, sfill=(0, 0, 0)):
    f = AN(size)
    b = f.getbbox(text, stroke_width=stroke * SS)
    gg = Image.new('RGBA', (b[2] - b[0] + 30 * SS, b[3] - b[1] + 30 * SS), (0, 0, 0, 0))
    ImageDraw.Draw(gg).text((15 * SS - b[0], 15 * SS - b[1]), text, font=f, fill=fill, stroke_width=stroke * SS, stroke_fill=sfill)
    s = gg.split()[3].filter(ImageFilter.GaussianBlur(7 * SS))
    im.alpha_composite(Image.merge('RGBA', (*Image.new('RGB', gg.size, (0, 0, 0)).split(), s)), (x * SS + 4 * SS, y * SS + 8 * SS))
    im.alpha_composite(gg, (x * SS, y * SS))
    return gg.height // SS

h1 = big('THEY MOVED', 80, (255, 255, 255, 255), 28, 14, stroke=3, sfill=(10, 10, 12))
big('POLAND', 126, RED + (255,), 24, 14 + h1 - 16, stroke=5, sfill=(255, 255, 255))

out_im = im.convert('RGB').resize((1280, 720), Image.LANCZOS)
out_im.save(out, quality=95)
out_im.resize((320, 180), Image.LANCZOS).save(out.replace('.jpg', '_phone.jpg'), quality=92)
print('wrote', out)

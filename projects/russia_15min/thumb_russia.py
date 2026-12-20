"""REDRAWN thumbnail, Russia (20 Dec 2026): same look as the approved Poland v9 / America v2 thumbnails -
bright map on real shaded relief, today's Russia in its flag with a white edge, Moscow in 1300 as a small glowing red spot
with a '1300' tag, white arrows sweeping east from Moscow, an optional painted figure (user-made) on the right, and a
two-line headline at the bottom-left (white + yellow).
usage: python3 thumb_russia.py OUT.jpg     (env: T1, T2, FS, CUT, PK, PX, PY to tune)"""
import sys, json, os, math
from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageChops
Image.MAX_IMAGE_PIXELS = None

out = sys.argv[1]
HERE = os.path.dirname(os.path.abspath(__file__))
SS = 2
W, H = 1280 * SS, 720 * SS
E = os.environ.get
D = json.load(open(HERE + '/build/data.json'))
NE = '/root/mapsrc/ne/geojson/ne_10m_admin_0_countries.geojson'
SR = '/root/mapsrc/ner/10m_rasters/SR_HR/SR_HR.tif'

def MS(size, weight=b'Black'):
    f = ImageFont.truetype(HERE + '/../redink_test/fonts/montserrat.ttf', int(size * SS))
    f.set_variation_by_name(weight)
    return f

LON0, LAT0, S = float(E('LON0', 14)), float(E('LAT0', 80.5)), float(E('S', 15.0))
K = math.cos(math.radians(float(E('KLAT', 58))))
def P(lon, lat):
    return ((lon - LON0) * K * S * SS, (LAT0 - lat) * S * SS)
LON1, LAT1 = LON0 + W / (K * S * SS), LAT0 - H / (S * SS)
LON1 = min(LON1, 179.99)

R = Image.open(SR)
px = lambda lon: (lon + 180) * R.width / 360
py = lambda lat: (90 - lat) * R.height / 180
VW = W / (K * S * SS)
rel = R.crop((int(px(LON0)), int(py(LAT0)), int(px(LON0 + VW)) if LON0 + VW < 180 else R.width, int(py(LAT1))))
rel = rel.resize((int(W * (min(LON0 + VW, 180) - LON0) / VW), H), Image.BICUBIC)
_r = Image.new('L', (W, H), 205); _r.paste(rel, (0, 0)); rel = _r.filter(ImageFilter.GaussianBlur(1.0 * SS))
def relief_mul(img, strength=1.0, flat=205):
    f = rel.point(lambda v: max(0, min(255, int(255 * (1 + strength * (v / flat - 1))))))
    lit = ImageChops.multiply(img.convert('RGB'), Image.merge('RGB', (f, f, f)))
    hi = rel.point(lambda v: max(0, int((v - flat) * 2.2 * strength)))
    return ImageChops.add(lit, Image.merge('RGB', (hi, hi, hi)))
def real(x): return x + 360 if x < -180 else (x + 360 if x < -150 else x)   # data.json stores Eurasia shifted by -360
SEA = (36, 108, 186)
LAND = (226, 206, 160)
im = Image.new('RGB', (W, H), SEA)
sea_shade = Image.linear_gradient('L').resize((W, H)).point(lambda v: int(v * .25))
im = Image.composite(Image.new('RGB', (W, H), (20, 70, 140)), im, sea_shade)

g = json.load(open(NE))
landm = Image.new('L', (W, H), 0); lm = ImageDraw.Draw(landm)
borders = []
for f in g['features']:
    geom = f['geometry']
    if geom['type'] not in ('Polygon', 'MultiPolygon'): continue
    polys = geom['coordinates'] if geom['type'] == 'MultiPolygon' else [geom['coordinates']]
    for poly in polys:
        ring = poly[0]
        xs = [p[0] for p in ring]; ys = [p[1] for p in ring]
        if max(xs) < LON0 - 3 or min(xs) > LON0 + VW + 3 or max(ys) < LAT1 - 3 or min(ys) > LAT0 + 3:
            continue
        pts = [P(*p) for p in ring]
        lm.polygon(pts, fill=255)
        borders.append(pts)

def rings(name):
    return [[P(real(p[0]), p[1]) for p in r] for r in D['zones'][name]]
def mask(name):
    m = Image.new('L', (W, H), 0); d = ImageDraw.Draw(m)
    for r in rings(name):
        d.polygon(r, fill=255)
    return m

land = Image.new('RGB', (W, H), LAND)
mru = ImageChops.multiply(mask('russia'), landm)
bx = [p[0] for r in rings('russia') for p in r if 0 <= p[0] <= W]; by = [p[1] for r in rings('russia') for p in r]
y0, y1 = max(0, min(by)), min(H, max(by))
flag = Image.new('RGB', (W, H), (250, 250, 250)); fd = ImageDraw.Draw(flag)
th = (y1 - y0) / 3
fd.rectangle((0, y0 + th, W, y0 + 2 * th), fill=(0, 57, 166)); fd.rectangle((0, y0 + 2 * th, W, H), fill=(213, 43, 30))
land.paste(flag, (0, 0), mru)
land = relief_mul(land, 1.15)
sea = relief_mul(im, .35)
im = Image.composite(land, sea, landm).convert('RGBA')
bd = ImageDraw.Draw(im)
for pts in borders:
    bd.line(pts + [pts[0]], fill=(80, 62, 40, 150), width=int(1.6 * SS), joint='curve')
edge = Image.new('RGBA', (W, H), (0, 0, 0, 0)); ed = ImageDraw.Draw(edge)
for r in rings('russia'):
    if len(r) < 30: continue
    ed.line(r + [r[0]], fill=(25, 20, 20, 255), width=7 * SS, joint='curve')
    ed.line(r + [r[0]], fill=(255, 255, 255, 255), width=3 * SS, joint='curve')
im.alpha_composite(edge)
# ---------- Moscow, 1300: a small glowing red spot, and white arrows sweeping east from it
def bez(a, c, b, n=60):
    return [((1 - u) ** 2 * a[0] + 2 * (1 - u) * u * c[0] + u * u * b[0], (1 - u) ** 2 * a[1] + 2 * (1 - u) * u * c[1] + u * u * b[1]) for u in [i / n for i in range(n + 1)]]
MX, MY = P(37.6, 55.75)
arr = Image.new('RGBA', (W, H), (0, 0, 0, 0)); ad = ImageDraw.Draw(arr)
for (lo1, la1, bend) in ((75, 66.5, -60), (95, 60.5, -40), (90, 55.2, 25)):
    A, B = (MX + 30 * SS, MY - 8 * SS), P(lo1, la1)
    C = ((A[0] + B[0]) / 2, (A[1] + B[1]) / 2 + bend * SS)
    pts = bez(A, C, B)
    ang = math.atan2(pts[-1][1] - pts[-5][1], pts[-1][0] - pts[-5][0])
    for wd, col in ((19, (20, 20, 24, 255)), (11, (255, 255, 255, 255))):
        ad.line(pts, fill=col, width=wd * SS, joint='curve')
        ext = (wd - 11) * SS * .6
        tip = (pts[-1][0] + (30 * SS + ext) * math.cos(ang), pts[-1][1] + (30 * SS + ext) * math.sin(ang))
        side = [(pts[-1][0] + (24 * SS + ext) * math.cos(ang + s), pts[-1][1] + (24 * SS + ext) * math.sin(ang + s)) for s in (1.85, -1.85)]
        ad.polygon([tip] + side, fill=col)
ash = arr.split()[3].filter(ImageFilter.GaussianBlur(6 * SS)).point(lambda v: v * .55)
im.alpha_composite(Image.merge('RGBA', (*Image.new('RGB', (W, H), (0, 0, 0)).split(), ash)), (3 * SS, 7 * SS))
im.alpha_composite(arr)
gl = Image.new('L', (W, H), 0); gd = ImageDraw.Draw(gl)
for i in range(40, 0, -1):
    r = 46 * SS * i / 40
    gd.ellipse((MX - r, MY - r, MX + r, MY + r), fill=int(230 * (1 - i / 40) ** .8))
im.alpha_composite(Image.merge('RGBA', (*Image.new('RGB', (W, H), (255, 40, 30)).split(), gl.filter(ImageFilter.GaussianBlur(4 * SS)))))
dd = ImageDraw.Draw(im); r = 11 * SS
dd.ellipse((MX - r, MY - r, MX + r, MY + r), fill=(230, 20, 30), outline=(255, 255, 255), width=4 * SS)
def tag(text, x, y, size=34):
    f = MS(size); b = f.getbbox(text); pw, ph = b[2] - b[0] + 26 * SS, b[3] - b[1] + 20 * SS
    t = Image.new('RGBA', (pw + 12 * SS, ph + 12 * SS), (0, 0, 0, 0)); td = ImageDraw.Draw(t)
    td.rounded_rectangle((6 * SS, 6 * SS, 6 * SS + pw, 6 * SS + ph), 8 * SS, fill=(250, 248, 240), outline=(20, 20, 24), width=3 * SS)
    td.text((6 * SS + 13 * SS - b[0], 6 * SS + 10 * SS - b[1]), text, font=f, fill=(20, 20, 24))
    im.alpha_composite(t, (int(x - t.width / 2), int(y)))
tag(E('TAG', '1300'), MX - 6 * SS, MY + 22 * SS)

# ---------- optional painted figure on the right (user-made in a free app, cut out with rembg)
CUTF = E('CUT', '')
if CUTF:
    cut = Image.open(CUTF).convert('RGBA')
    k = float(E('PK', .47)) * SS
    cut = cut.resize((int(cut.width * k), int(cut.height * k)), Image.LANCZOS)
    cut = Image.merge('RGBA', (*cut.convert('RGB').filter(ImageFilter.UnsharpMask(radius=2 * SS, percent=70, threshold=2)).split(), cut.split()[3]))
    pxx = int(float(E('PX', 860)) * SS); pyy = int(float(E('PY', -60)) * SS)
    fig = Image.new('RGBA', (W, H), (0, 0, 0, 0)); fig.paste(cut, (pxx, pyy))
    shd = fig.split()[3].filter(ImageFilter.GaussianBlur(16 * SS)).point(lambda v: v * .65)
    im.alpha_composite(Image.merge('RGBA', (*Image.new('RGB', (W, H), (0, 0, 0)).split(), shd)), (-12 * SS, 6 * SS))
    im.alpha_composite(fig)

# ---------- headline: clean, bottom-left, white + yellow
bot = Image.new('L', (W, H), 0); bd2 = ImageDraw.Draw(bot)
for i in range(60):
    bd2.rectangle((0, H - 300 * SS + i * 5 * SS, W, H), fill=int(140 * (i / 60) ** 1.6))
im.alpha_composite(Image.merge('RGBA', (*Image.new('RGB', (W, H), (5, 8, 14)).split(), bot.filter(ImageFilter.GaussianBlur(20 * SS)))))

def line(text, size, fill, x, y):
    f = MS(size)
    st = int(size * .085 * SS)
    b = f.getbbox(text, stroke_width=st)
    gg = Image.new('RGBA', (b[2] - b[0] + 40 * SS, b[3] - b[1] + 40 * SS), (0, 0, 0, 0))
    ImageDraw.Draw(gg).text((20 * SS - b[0], 20 * SS - b[1]), text, font=f, fill=fill, stroke_width=st, stroke_fill=(12, 12, 16))
    s = gg.split()[3].filter(ImageFilter.GaussianBlur(6 * SS)).point(lambda v: v * .9)
    im.alpha_composite(Image.merge('RGBA', (*Image.new('RGB', gg.size, (0, 0, 0)).split(), s)), (int(x * SS) + 4 * SS, int(y * SS) + 7 * SS))
    im.alpha_composite(gg, (int(x * SS), int(y * SS)))

T1, T2 = E('T1', 'ONE WOODEN TOWN'), E('T2', 'TO 11 TIME ZONES')
FS = float(E('FS', 78))
line(T1, FS, (255, 255, 255, 255), 22, 720 - 2 * FS * 1.12 - 34)
line(T2, FS, (255, 210, 30, 255), 22, 720 - FS * 1.12 - 34)

o = im.convert('RGB').resize((1280, 720), Image.LANCZOS)
o.save(out, quality=95)
o.resize((320, 180), Image.LANCZOS).save(out.replace('.jpg', '_phone.jpg'), quality=92)
print('wrote', out)

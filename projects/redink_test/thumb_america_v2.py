"""REDRAWN thumbnail, America v2 (20 Dec 2026): same look as the approved Poland v9 thumbnail -
bright map on real shaded relief, the 1783 United States in its flag, the land added later in hatched orange
with a dashed white edge, white arrows sweeping west, Jefferson (painted figure the user made) cut out on the right, a clean two-line
headline at the bottom-left (white + yellow).
usage: python3 thumb_america_v2.py OUT.jpg     (env: T1, T2, FS, PK, PX, PY to tune)"""
import sys, json, os, math
from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageChops
Image.MAX_IMAGE_PIXELS = None

out = sys.argv[1]
HERE = os.path.dirname(os.path.abspath(__file__))
SS = 2
W, H = 1280 * SS, 720 * SS
E = os.environ.get
D = json.load(open(HERE + '/../redink_america/build/data.json'))
NE = '/root/mapsrc/ne/geojson/ne_10m_admin_0_countries.geojson'
SR = '/root/mapsrc/ner/10m_rasters/SR_HR/SR_HR.tif'

def MS(size, weight=b'Black'):
    f = ImageFont.truetype(HERE + '/fonts/montserrat.ttf', int(size * SS))
    f.set_variation_by_name(weight)
    return f

LON0, LAT0, S = float(E('LON0', -127.5)), float(E('LAT0', 54.5)), float(E('S', 18.6))
K = math.cos(math.radians(38))
def P(lon, lat):
    return ((lon - LON0) * K * S * SS, (LAT0 - lat) * S * SS)
LON1, LAT1 = LON0 + W / (K * S * SS), LAT0 - H / (S * SS)

# ---------- relief: Natural Earth SR_HR (60 px per degree), crop to this view
R = Image.open(SR)
px = lambda lon: (lon + 180) * R.width / 360
py = lambda lat: (90 - lat) * R.height / 180
rel = R.crop((int(px(LON0)), int(py(LAT0)), int(px(LON1)), int(py(LAT1)))).resize((W, H), Image.BICUBIC)
rel = rel.filter(ImageFilter.GaussianBlur(1.0 * SS))
def relief_mul(img, strength=1.0, flat=205):
    f = rel.point(lambda v: max(0, min(255, int(255 * (1 + strength * (v / flat - 1))))))
    lit = ImageChops.multiply(img.convert('RGB'), Image.merge('RGB', (f, f, f)))
    hi = rel.point(lambda v: max(0, int((v - flat) * 2.2 * strength)))
    return ImageChops.add(lit, Image.merge('RGB', (hi, hi, hi)))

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
    polys = geom['coordinates'] if geom['type'] == 'MultiPolygon' else [geom['coordinates']]
    for poly in polys:
        ring = poly[0]
        xs = [p[0] for p in ring]; ys = [p[1] for p in ring]
        if max(xs) < LON0 - 3 or min(xs) > LON1 + 3 or max(ys) < LAT1 - 3 or min(ys) > LAT0 + 3:
            continue
        pts = [P(*p) for p in ring]
        lm.polygon(pts, fill=255)
        borders.append(pts)

def rings(name):
    return [[P(*p) for p in r] for r in D['zones'][name]]
def mask(name):
    m = Image.new('L', (W, H), 0); d = ImageDraw.Draw(m)
    for r in rings(name):
        d.polygon(r, fill=255)
    return m

land = Image.new('RGB', (W, H), LAND)
m83, m48 = mask('us1783'), mask('us48')
m83 = ImageChops.multiply(m83, landm)          # keep the flag off the sea and the lakes
added = ImageChops.multiply(ImageChops.subtract(m48, m83), landm)
land.paste(Image.new('RGB', (W, H), (238, 128, 36)), (0, 0), added)

# 1783 United States in the flag: 13 stripes, blue canton with white stars, over the shape's box
bx = [p[0] for r in rings('us1783') for p in r]; by = [p[1] for r in rings('us1783') for p in r]
x0, x1, y0, y1 = min(bx), max(bx), min(by), max(by)
flag = Image.new('RGB', (W, H), (250, 250, 250)); fd = ImageDraw.Draw(flag)
sh_ = (y1 - y0) / 13
for i in range(13):
    if i % 2 == 0:
        fd.rectangle((0, y0 + i * sh_, W, y0 + (i + 1) * sh_), fill=(196, 22, 46))
cw, ch = (x1 - x0) * .42, sh_ * 7
fd.rectangle((0, 0, x0 + cw, y0 + ch), fill=(30, 46, 110))
sr = sh_ * .17
for j in range(5):
    for i in range(7):
        cx = x0 + cw * (i + .5 + (.5 if j % 2 else 0)) / 7.5
        cy = y0 + ch * (j + .6) / 5.4
        fd.ellipse((cx - sr, cy - sr, cx + sr, cy + sr), fill=(250, 250, 250))
land.paste(flag, (0, 0), m83)

land = relief_mul(land, 1.15)
sea = relief_mul(im, .35)
im = Image.composite(land, sea, landm).convert('RGBA')

bd = ImageDraw.Draw(im)
for pts in borders:
    bd.line(pts + [pts[0]], fill=(80, 62, 40, 150), width=int(1.6 * SS), joint='curve')

# added land: light hatch + dashed white edge of today's lower 48
hatch = Image.new('L', (W, H), 0); hd = ImageDraw.Draw(hatch)
for x in range(-H, W, 16 * SS):
    hd.line((x, H, x + H, 0), fill=110, width=3 * SS)
im.alpha_composite(Image.merge('RGBA', (*Image.new('RGB', (W, H), (255, 236, 205)).split(), ImageChops.multiply(hatch, added))))

def dashed(d, pts, w, col, on=18, off=12):
    acc, draw, L = 0.0, True, on * SS
    for a, b in zip(pts, pts[1:] + pts[:1]):
        seg = math.dist(a, b); t = 0.0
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
ov = Image.new('RGBA', (W, H), (0, 0, 0, 0)); od = ImageDraw.Draw(ov)
dashed(od, rings('us48')[0], 5 * SS, (255, 255, 255, 255))
ov.putalpha(ImageChops.multiply(ov.split()[3], ImageChops.invert(m83.filter(ImageFilter.MaxFilter(5)))))
im.alpha_composite(ov)

# 1783 United States: crisp white edge over a dark line
edge = Image.new('RGBA', (W, H), (0, 0, 0, 0)); ed = ImageDraw.Draw(edge)
for r in rings('us1783'):
    ed.line(r + [r[0]], fill=(25, 20, 20, 255), width=8 * SS, joint='curve')
    ed.line(r + [r[0]], fill=(255, 255, 255, 255), width=4 * SS, joint='curve')
im.alpha_composite(edge)

# ---------- white arrows: the country pushed west
def bez(a, c, b, n=60):
    return [((1 - u) ** 2 * a[0] + 2 * (1 - u) * u * c[0] + u * u * b[0], (1 - u) ** 2 * a[1] + 2 * (1 - u) * u * c[1] + u * u * b[1]) for u in [i / n for i in range(n + 1)]]
arr = Image.new('RGBA', (W, H), (0, 0, 0, 0)); ad = ImageDraw.Draw(arr)
for (lo0, la0, lo1, la1, bend) in ((-92.5, 44.2, -111.5, 44.6, -40), (-93.0, 38.6, -114.5, 38.4, -34), (-93.5, 33.0, -108.0, 32.6, -28)):
    A, B = P(lo0, la0), P(lo1, la1)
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

# ---------- Jefferson (Rembrandt Peale, 1800, public domain), cut out, on the right with a warm glow
cut = Image.open(HERE + '/thumb_assets/' + E('CUT', 'jefferson_ai_cut.png')).convert('RGBA')   # user-made painted figure (20 Dec 2026)
k = float(E('PK', .47)) * SS
cut = cut.resize((int(cut.width * k), int(cut.height * k)), Image.LANCZOS)
cut = Image.merge('RGBA', (*cut.convert('RGB').filter(ImageFilter.UnsharpMask(radius=2 * SS, percent=int(E('SHARP', 70)), threshold=2)).split(), cut.split()[3]))   # crisper face on a phone
pxx = int(float(E('PX', 725)) * SS); pyy = int(float(E('PY', -85)) * SS)
hx, hy = pxx + int(cut.width * float(E('HX', .48))), pyy + int(cut.height * float(E('HY', .27)))
gw = Image.new('L', (W, H), 0); gd = ImageDraw.Draw(gw)
R0 = int(float(E('GR', 330)) * SS)
for i in range(60, 0, -1):
    r = R0 * i / 60
    gd.ellipse((hx - r * 1.1, hy - r, hx + r * 1.1, hy + r), fill=int(float(E('GA', 150)) * (1 - i / 60) ** 1.1))
gw = gw.filter(ImageFilter.GaussianBlur(30 * SS))
im.alpha_composite(Image.merge('RGBA', (*Image.new('RGB', (W, H), (235, 110, 40)).split(), gw)))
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

T1, T2 = E('T1', 'BOUGHT, WON'), E('T2', 'OR TAKEN?')
FS = float(E('FS', 78))
line(T1, FS, (255, 255, 255, 255), 22, 720 - 2 * FS * 1.12 - 34)
line(T2, FS, (255, 210, 30, 255), 22, 720 - FS * 1.12 - 34)

o = im.convert('RGB').resize((1280, 720), Image.LANCZOS)
o.save(out, quality=95)
o.resize((320, 180), Image.LANCZOS).save(out.replace('.jpg', '_phone.jpg'), quality=92)
print('wrote', out)

"""REDRAWN thumbnail v3, Russia (20 Dec 2026). User feedback on v2: the figure did not sit right, and our video is about
HOW Russia got so big, not its whole history. So: a zoomed illustrated map (paper-textured red Russia, warm sand land,
blue sea) with the tiny Moscow of 1300 in yellow and a white arrow sweeping east; a big wavy torn red panel top-left with
"RUSSIA" + "TINY -> GIANT"; the user's painted Ivan IV large on the right, bottom-cropped, with a dark ink outline.
usage: python3 thumb_russia_v3.py OUT.jpg   (env: T1, T2, PK, PX, PY, PPD, MOSX, MOSY to tune)"""
import sys, json, os, math, random
from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageChops
from pyproj import Transformer

out = sys.argv[1]
HERE = os.path.dirname(os.path.abspath(__file__))
E = os.environ.get
SS = 2
W, H = 1280 * SS, 720 * SS
NE = '/root/mapsrc/ne/geojson/ne_10m_admin_0_countries.geojson'
D = json.load(open(HERE + '/build/data.json'))
def MS(size, weight=b'Black'):
    f = ImageFont.truetype(HERE + '/../redink_test/fonts/montserrat.ttf', int(size * SS)); f.set_variation_by_name(weight); return f

SEA = (40, 108, 178)
LAND = (238, 198, 142)
RED = (226, 40, 38)
GOLD = (255, 205, 40)

tr = Transformer.from_crs('EPSG:4326', '+proj=mill +lon_0=37.6 +datum=WGS84', always_xy=True)
_, YM = tr.transform(37.6, 55.75)
SC = float(E('PPD', 10)) / 111320 * SS
MX, MY = float(E('MOSX', 250)) * SS, float(E('MOSY', 540)) * SS      # where Moscow lands
def P(lon, lat):
    if lon < -150: lon += 360
    x, y = tr.transform(lon, lat)
    return (MX + x * SC, MY - (y - YM) * SC)
def PU(lon, lat):
    x, y = tr.transform(lon, lat)
    if lon > 217.6: x += 2 * 20037508.34       # pyproj wraps beyond lon_0+180
    return (MX + x * SC, MY - (y - YM) * SC)
def real(x): return x + 360 if x < -150 else x     # data.json stores Eurasia shifted by -360

# ---------- base map
im = Image.new('RGB', (W, H), SEA)
sea_g = Image.radial_gradient('L').resize((W * 2, H * 2)).crop((W // 2, H // 2, W * 3 // 2, H * 3 // 2)).point(lambda v: int(v * .45))
im = Image.composite(Image.new('RGB', (W, H), (22, 70, 130)), im, sea_g)
d = ImageDraw.Draw(im)
g = json.load(open(NE))
polys = []
for f in g['features']:
    geom = f['geometry']; name = f['properties'].get('ADMIN')
    if not geom or geom['type'] not in ('Polygon', 'MultiPolygon') or name == 'Baykonur Cosmodrome': continue
    for poly in (geom['coordinates'] if geom['type'] == 'MultiPolygon' else [geom['coordinates']]):
        ring = poly[0]
        if max(p[1] for p in ring) < 0 or min(p[1] for p in ring) > 88: continue
        if max(p[0] for p in ring) < -30 and min(p[0] for p in ring) > -150: continue
        uw = [list(ring[0])]
        for q in ring[1:]:            # unwrap so no edge jumps 360 degrees (Alaska, Chukotka)
            lo = q[0]
            while lo - uw[-1][0] > 180: lo -= 360
            while lo - uw[-1][0] < -180: lo += 360
            uw.append([lo, q[1]])
        if sum(q[0] for q in uw) / len(uw) < -100: uw = [[q[0] + 360, q[1]] for q in uw]
        pts = [PU(*q) for q in uw]
        xs = [p[0] for p in pts]; ys = [p[1] for p in pts]
        if max(xs) < -50 or min(xs) > W + 50 or max(ys) < -50 or min(ys) > H + 50 or max(xs) - min(xs) > W * 4: continue
        polys.append((name, pts))
sh = Image.new('L', (W, H), 0); sd = ImageDraw.Draw(sh)
for n, pts in polys: sd.polygon(pts, fill=255)
im.paste(Image.new('RGB', (W, H), (15, 55, 105)), (5 * SS, 7 * SS), sh.filter(ImageFilter.GaussianBlur(9 * SS)).point(lambda v: int(v * .4)))
rus = Image.new('L', (W, H), 0); rd = ImageDraw.Draw(rus)
for n, pts in polys:
    d.polygon(pts, fill=LAND)
    if n == 'Russia': rd.polygon(pts, fill=255)
# red with a soft light-to-dark gradient, like a painted fill
redl = Image.new('RGB', (W, H), RED)
redd = Image.new('RGB', (W, H), (178, 22, 26))
im.paste(Image.composite(redd, redl, Image.linear_gradient('L').rotate(-60, expand=False).resize((W, H)).point(lambda v: int(v * .7))), (0, 0), rus)
for n, pts in polys:
    d.line(pts + [pts[0]], fill=(90, 12, 16) if n == 'Russia' else (82, 62, 44), width=int((2.4 if n == 'Russia' else 1.6) * SS), joint='curve')
# Moscow, 1300: the tiny start, in gold
mos = Image.new('L', (W, H), 0); md = ImageDraw.Draw(mos)
for r in D['zones']['mos1300']:
    md.polygon([P(real(p[0]), p[1]) for p in r], fill=255)
glow = mos.filter(ImageFilter.MaxFilter(int(E('GLOWR', 45)))).filter(ImageFilter.GaussianBlur(12 * SS))
im.paste(Image.new('RGB', (W, H), (255, 236, 150)), (0, 0), glow.point(lambda v: int(min(235, v * 3.5))))
mos = mos.filter(ImageFilter.MaxFilter(int(E('MOSR', 19))))   # thicken a little so the tiny start reads on a phone
mos_edge = mos.filter(ImageFilter.MaxFilter(9)); im.paste((40, 10, 10), (0, 0), mos_edge); im.paste(GOLD, (0, 0), mos)
# paper grain over everything
grain = Image.effect_noise((W // 3, H // 3), 28).resize((W, H), Image.BICUBIC).filter(ImageFilter.GaussianBlur(1))
im = ImageChops.multiply(im, Image.merge('RGB', [grain.point(lambda v: int(205 + v * .2))] * 3))
im = Image.eval(im, lambda v: min(255, int(v * 1.1)))
im = im.convert('RGBA')

# ---------- white arrow sweeping east from Moscow (drawn before the panel and figure)
def bez(a, c, b, n=80):
    return [((1 - u) ** 2 * a[0] + 2 * (1 - u) * u * c[0] + u * u * b[0], (1 - u) ** 2 * a[1] + 2 * (1 - u) * u * c[1] + u * u * b[1]) for u in [i / n for i in range(n + 1)]]
ar = Image.new('RGBA', (W, H), (0, 0, 0, 0)); ad = ImageDraw.Draw(ar)
A = (MX + 34 * SS, MY - 14 * SS); B = (float(E('AX', 520)) * SS, float(E('AY', 300)) * SS)
C = ((A[0] + B[0]) / 2 - 10 * SS, min(A[1], B[1]) + 40 * SS)
pts = bez(A, C, B)
ang = math.atan2(pts[-1][1] - pts[-6][1], pts[-1][0] - pts[-6][0])
for wd, col in ((26, (25, 18, 18, 255)), (16, (255, 255, 255, 255))):
    ad.line(pts[:-4], fill=col, width=wd * SS, joint='curve')
    ext = (wd - 16) * SS * .7
    tip = (pts[-1][0] + (26 * SS + ext) * math.cos(ang), pts[-1][1] + (26 * SS + ext) * math.sin(ang))
    side = [(pts[-6][0] + (30 * SS + ext) * math.cos(ang + s), pts[-6][1] + (30 * SS + ext) * math.sin(ang + s)) for s in (1.75, -1.75)]
    ad.polygon([tip] + side, fill=col)
ash = ar.split()[3].filter(ImageFilter.GaussianBlur(6 * SS)).point(lambda v: int(v * .5))
im.alpha_composite(Image.merge('RGBA', (*Image.new('RGB', (W, H), (0, 0, 0)).split(), ash)), (4 * SS, 7 * SS))
im.alpha_composite(ar)
# year tag under Moscow
def tag(text, x, y, size=34):
    f = MS(size); b = f.getbbox(text); pw, ph = b[2] - b[0] + 24 * SS, b[3] - b[1] + 18 * SS
    t = Image.new('RGBA', (pw + 12 * SS, ph + 12 * SS), (0, 0, 0, 0)); td = ImageDraw.Draw(t)
    td.rounded_rectangle((6 * SS, 6 * SS, 6 * SS + pw, 6 * SS + ph), 8 * SS, fill=GOLD + (255,), outline=(25, 18, 18), width=4 * SS)
    td.text((6 * SS + 12 * SS - b[0], 6 * SS + 9 * SS - b[1]), text, font=f, fill=(25, 18, 18))
    im.alpha_composite(t, (int(x - t.width / 2), int(y)))
tag('1300', MX - 4 * SS, MY + 30 * SS, float(E('TAGS', 36)))

# ---------- big wavy torn panel, top-left
random.seed(int(E('SEED', 3)))
def wavy(a, b, step, amp, wave):
    L = math.hypot(b[0] - a[0], b[1] - a[1]); n = max(2, int(L / step))
    nx, ny = -(b[1] - a[1]) / L, (b[0] - a[0]) / L
    out = []; off = 0
    for i in range(n + 1):
        u = i / n
        off = off * .5 + random.uniform(-amp, amp)
        w = wave * math.sin(u * math.pi * 2.2) * math.sin(u * math.pi)
        out.append((a[0] + (b[0] - a[0]) * u + nx * (off + w), a[1] + (b[1] - a[1]) * u + ny * (off + w)))
    return out
PA, PB = (float(E('PAX', 760)) * SS, -20 * SS), (-20 * SS, float(E('PBY', 430)) * SS)
torn = wavy(PA, PB, 8 * SS, 6 * SS, 34 * SS)
random.seed(int(E('SEED', 3)) + 1)
white = [(x + 14 * SS, y + 14 * SS) for x, y in wavy(PA, PB, 6 * SS, 9 * SS, 34 * SS)]
pan = Image.new('RGBA', (W, H), (0, 0, 0, 0)); pd = ImageDraw.Draw(pan)
pd.polygon([(-20 * SS, -20 * SS)] + white, fill=(252, 250, 245, 255))
redm = Image.new('L', (W, H), 0); ImageDraw.Draw(redm).polygon([(-20 * SS, -20 * SS)] + torn, fill=255)
pg = Image.composite(Image.new('RGB', (W, H), (150, 10, 16)), Image.new('RGB', (W, H), (222, 26, 30)),
                     Image.linear_gradient('L').resize((W, H)).point(lambda v: int(v * .9)))
pan.paste(pg, (0, 0), redm)
psh = pan.split()[3].filter(ImageFilter.GaussianBlur(14 * SS)).point(lambda v: int(v * .6))
im.alpha_composite(Image.merge('RGBA', (*Image.new('RGB', (W, H), (0, 0, 0)).split(), psh)), (8 * SS, 12 * SS))
im.alpha_composite(pan)

def text(s, size, x, y, fill=(255, 255, 255)):
    f = MS(size)
    layer = Image.new('RGBA', (W, H), (0, 0, 0, 0)); ImageDraw.Draw(layer).text((x * SS, y * SS), s, font=f, fill=fill)
    s2 = layer.split()[3].filter(ImageFilter.GaussianBlur(5 * SS)).point(lambda v: int(v * .75))
    im.alpha_composite(Image.merge('RGBA', (*Image.new('RGB', (W, H), (40, 0, 0)).split(), s2)), (4 * SS, 7 * SS))
    im.alpha_composite(layer)
text(E('T1', 'RUSSIA'), float(E('F1', 138)), 34, 18)
text(E('T2', 'TINY → GIANT'), float(E('F2', 60)), 40, 196, fill=GOLD)

# ---------- painted figure, right, bottom-cropped, with a dark ink outline so it sits on the flat art
cut = Image.open(HERE + '/thumb_assets/ivan_cut.png').convert('RGBA')
k = float(E('PK', .52)) * SS
cut = cut.resize((int(cut.width * k), int(cut.height * k)), Image.LANCZOS)
rgb = cut.convert('RGB').filter(ImageFilter.UnsharpMask(radius=2 * SS, percent=60, threshold=2))
a = cut.split()[3]
ol = a.filter(ImageFilter.MaxFilter(int(5 * SS) | 1))
fig = Image.new('RGBA', cut.size, (0, 0, 0, 0))
fig.paste((22, 16, 16, 255), (0, 0), ol)
fig.paste(rgb, (0, 0), a)
px, py = int(float(E('PX', 575)) * SS), int(float(E('PY', 2)) * SS)
lay = Image.new('RGBA', (W, H), (0, 0, 0, 0)); lay.paste(fig, (px, py))
fsh = lay.split()[3].filter(ImageFilter.GaussianBlur(16 * SS)).point(lambda v: int(v * .6))
im.alpha_composite(Image.merge('RGBA', (*Image.new('RGB', (W, H), (0, 0, 0)).split(), fsh)), (-16 * SS, 8 * SS))
im.alpha_composite(lay)

o = im.convert('RGB').resize((1280, 720), Image.LANCZOS)
o.save(out, quality=95)
o.resize((320, 180), Image.LANCZOS).save(out.replace('.jpg', '_phone.jpg'), quality=92)
print('wrote', out)

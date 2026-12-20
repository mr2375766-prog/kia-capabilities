"""REDRAWN thumbnail v2, Russia (20 Dec 2026), in the flat "history-map channel" look the user asked for:
flat illustrated map (flat blue sea, light sand land, thin dark borders, Russia in one strong red),
a dark-red torn-paper panel top-left with a ragged white edge holding a huge white title and a date line,
and the user's painted Ivan IV figure (cut out with rembg) large at the bottom-right, facing the map.
usage: python3 thumb_russia_v2.py OUT.jpg   (env: T1, T2, CUT, PK, PX, PY, MS (map scale), MX0, MY0 to tune)"""
import sys, json, os, math, random
from PIL import Image, ImageDraw, ImageFont, ImageFilter
from pyproj import Transformer

out = sys.argv[1]
HERE = os.path.dirname(os.path.abspath(__file__))
E = os.environ.get
SS = 2
W, H = 1280 * SS, 720 * SS
NE = '/root/mapsrc/ne/geojson/ne_10m_admin_0_countries.geojson'
FONT = HERE + '/../redink_test/fonts/anton.ttf'

SEA = (58, 128, 205)
LAND = (236, 222, 190)
RED = (214, 34, 38)
BORDER = (60, 50, 42)

# Miller cylindrical centred on Russia: the familiar world-map shape (a cone rotated the Far East too much)
tr = Transformer.from_crs('EPSG:4326', E('PROJ', '+proj=mill +lon_0=100 +datum=WGS84'), always_xy=True)
SC = float(E('MS', .31)) * 0.000205 * SS        # px per metre
X0, Y0 = float(E('MX0', 610)) * SS, float(E('MY0', 880)) * SS   # where lon 100 / the equator land
def P(lon, lat):
    if lon < -150: lon += 360
    x, y = tr.transform(lon, lat)
    return (X0 + x * SC, Y0 - y * SC)

im = Image.new('RGB', (W, H), SEA)
d = ImageDraw.Draw(im)
g = json.load(open(NE))
polys = []
for f in g['features']:
    geom = f['geometry']
    if not geom or geom['type'] not in ('Polygon', 'MultiPolygon'): continue
    name = f['properties'].get('ADMIN')
    if name in ('Baykonur Cosmodrome',): continue   # tiny leased enclave: reads as a stray dot
    for poly in (geom['coordinates'] if geom['type'] == 'MultiPolygon' else [geom['coordinates']]):
        ring = poly[0]
        lo = [p[0] for p in ring]; la = [p[1] for p in ring]
        if max(la) < 5 or min(lo) > -150 and max(lo) < -20 and name != 'Russia': continue   # skip the Americas except Alaska area
        if min(la) > 89.9 or max(la) < -60: continue
        pts = [P(*p) for p in ring]
        xs = [p[0] for p in pts]; ys = [p[1] for p in pts]
        if max(xs) < -50 or min(xs) > W + 50 or max(ys) < -50 or min(ys) > H + 50: continue
        if max(xs) - min(xs) > W * 3: continue
        polys.append((name, pts))
# soft shadow of all land on the sea, then the land, then Russia
sh = Image.new('L', (W, H), 0); sd = ImageDraw.Draw(sh)
for n, pts in polys: sd.polygon(pts, fill=255)
sh = sh.filter(ImageFilter.GaussianBlur(10 * SS)).point(lambda v: int(v * .35))
im.paste(Image.new('RGB', (W, H), (25, 70, 130)), (4 * SS, 6 * SS), sh)
for n, pts in polys:
    d.polygon(pts, fill=RED if n == 'Russia' else LAND)
for n, pts in polys:
    if n != 'Russia': d.line(pts + [pts[0]], fill=BORDER, width=int(1.5 * SS), joint='curve')
for n, pts in polys:
    if n == 'Russia' and len(pts) > 8: d.line(pts + [pts[0]], fill=(95, 10, 14), width=int(2.6 * SS), joint='curve')
# Moscow: small white star dot
mx, my = P(37.6, 55.75)
r = 9 * SS
d.ellipse((mx - r, my - r, mx + r, my + r), fill=(255, 255, 255), outline=(60, 0, 0), width=3 * SS)

im = im.convert('RGBA')

# ---------- torn-paper panel, top-left
random.seed(int(E('SEED', 7)))
def ragged(a, b, step, amp):
    """points from a to b with a torn, jittery edge"""
    L = math.hypot(b[0] - a[0], b[1] - a[1]); n = max(2, int(L / step))
    nx, ny = -(b[1] - a[1]) / L, (b[0] - a[0]) / L
    pts = []; off = 0
    for i in range(n + 1):
        u = i / n
        off = off * .55 + random.uniform(-amp, amp)
        if i in (0, n): off = 0
        pts.append((a[0] + (b[0] - a[0]) * u + nx * off, a[1] + (b[1] - a[1]) * u + ny * off))
    return pts
PW, PH = float(E('PW', 640)) * SS, float(E('PH', 330)) * SS
edge_a, edge_m, edge_b = (PW, -20 * SS), (PW * .80, PH * .80), (-20 * SS, PH * 1.08)
torn = ragged(edge_a, edge_m, 9 * SS, 7 * SS) + ragged(edge_m, edge_b, 9 * SS, 7 * SS)[1:]
white = [(x + 13 * SS, y + 13 * SS) for x, y in ragged(edge_a, edge_m, 7 * SS, 9 * SS) + ragged(edge_m, edge_b, 7 * SS, 9 * SS)[1:]]
pan = Image.new('RGBA', (W, H), (0, 0, 0, 0)); pd = ImageDraw.Draw(pan)
pd.polygon([(-20 * SS, -20 * SS)] + white, fill=(250, 247, 240, 255))
pd.polygon([(-20 * SS, -20 * SS)] + torn, fill=(128, 18, 22, 255))
# faint paper grain on the red
grain = Image.effect_noise((W // 4, H // 4), 40).resize((W, H)).point(lambda v: int(abs(v - 128) * .5))
red_only = Image.new('L', (W, H), 0); ImageDraw.Draw(red_only).polygon([(-20 * SS, -20 * SS)] + torn, fill=255)
psh = pan.split()[3].filter(ImageFilter.GaussianBlur(12 * SS)).point(lambda v: int(v * .55))
im.alpha_composite(Image.merge('RGBA', (*Image.new('RGB', (W, H), (0, 0, 0)).split(), psh)), (8 * SS, 10 * SS))
im.alpha_composite(pan)
dark = Image.new('RGBA', (W, H), (70, 5, 8, 255)); dark.putalpha(Image.composite(grain, Image.new('L', (W, H), 0), red_only))
im.alpha_composite(dark)

def text(s, size, x, y, fill=(255, 255, 255), track=0):
    f = ImageFont.truetype(FONT, int(size * SS))
    layer = Image.new('RGBA', (W, H), (0, 0, 0, 0)); ld = ImageDraw.Draw(layer)
    cx = x * SS
    for ch in s:
        ld.text((cx, y * SS), ch, font=f, fill=fill)
        cx += f.getlength(ch) + track * SS
    s2 = layer.split()[3].filter(ImageFilter.GaussianBlur(5 * SS)).point(lambda v: int(v * .7))
    im.alpha_composite(Image.merge('RGBA', (*Image.new('RGB', (W, H), (30, 0, 0)).split(), s2)), (3 * SS, 6 * SS))
    im.alpha_composite(layer)
text(E('T1', 'RUSSIA'), float(E('F1', 150)), 34, 6, track=3)
text(E('T2', '1300 - TODAY'), float(E('F2', 62)), 40, 196, fill=(255, 236, 200), track=2)

# ---------- painted figure, bottom-right
CUTF = E('CUT', HERE + '/thumb_assets/ivan_cut.png')
cut = Image.open(CUTF).convert('RGBA')
k = float(E('PK', .40)) * SS
cut = cut.resize((int(cut.width * k), int(cut.height * k)), Image.LANCZOS)
cut = Image.merge('RGBA', (*cut.convert('RGB').filter(ImageFilter.UnsharpMask(radius=2 * SS, percent=60, threshold=2)).split(), cut.split()[3]))
px, py = int(float(E('PX', 700)) * SS), int(float(E('PY', 40)) * SS)
fig = Image.new('RGBA', (W, H), (0, 0, 0, 0)); fig.paste(cut, (px, py))
fsh = fig.split()[3].filter(ImageFilter.GaussianBlur(14 * SS)).point(lambda v: int(v * .6))
im.alpha_composite(Image.merge('RGBA', (*Image.new('RGB', (W, H), (0, 0, 0)).split(), fsh)), (-14 * SS, 8 * SS))
im.alpha_composite(fig)

o = im.convert('RGB').resize((1280, 720), Image.LANCZOS)
o.save(out, quality=95)
o.resize((320, 180), Image.LANCZOS).save(out.replace('.jpg', '_phone.jpg'), quality=92)
print('wrote', out)

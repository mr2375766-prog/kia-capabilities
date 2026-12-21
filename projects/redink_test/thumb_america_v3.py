"""REDRAWN thumbnail, America v3 (21 Dec 2026): the Russia v12 look, as the user asked - dark relief map, today's U.S. bright red with a white rim, the 1783 U.S. dark maroon, the 13 colonies gold, big years on the land, thick white arrows west, Jefferson on the right, headline WHY IS AMERICA / SO HUGE?.
usage: python3 thumb_america_v3.py OUT.jpg"""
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
landm = landm.filter(ImageFilter.MaxFilter(3)).filter(ImageFilter.MinFilter(3))
us = ImageChops.multiply(mask('us48'), landm)
m83 = ImageChops.multiply(mask('us1783'), us)
m13 = Image.new('L', (W, H), 0)
for k_ in [k for k in D['zones'] if k.startswith('s13_')]:
    m13 = ImageChops.lighter(m13, mask(k_))
m13 = ImageChops.multiply(m13, landm)

def shade(rgb, k):
    f = rel.point(lambda v: max(0, min(255, int(255 * (1 + k * (v / 200 - 1))))))
    return ImageChops.multiply(Image.new('RGB', (W, H), rgb), Image.merge('RGB', (f, f, f)))
im = shade((38, 62, 92), .35)                                   # dark sea
im = Image.composite(shade((118, 124, 122), 1.1), im, landm)    # muted dark land
im = Image.composite(shade((238, 40, 40), .55), im, us)         # USA today
im = Image.composite(shade((128, 18, 34), .5), im, m83)         # USA 1783
im = im.convert('RGBA')
bd = ImageDraw.Draw(im)
for pts in borders:
    bd.line(pts + [pts[0]], fill=(30, 34, 40, 110), width=int(1.2 * SS))
def rim(mask_, col, wpx, blur):
    e = ImageChops.subtract(mask_.filter(ImageFilter.MaxFilter(wpx)), mask_.filter(ImageFilter.MinFilter(3)))
    e = e.filter(ImageFilter.GaussianBlur(blur))
    im.alpha_composite(Image.merge('RGBA', (*Image.new('RGB', (W, H), col).split(), e)))
rim(us, (255, 255, 255), int(5 * SS) | 1, .6 * SS)
rim(m83, (255, 190, 190), int(3 * SS) | 1, .5 * SS)
# 13 colonies: gold with a glow
glow = m13.filter(ImageFilter.MaxFilter(21)).filter(ImageFilter.GaussianBlur(10 * SS)).point(lambda v: int(min(200, v * 2)))
im.alpha_composite(Image.merge('RGBA', (*Image.new('RGB', (W, H), (255, 230, 120)).split(), glow)))
im.alpha_composite(Image.merge('RGBA', (*Image.new('RGB', (W, H), (40, 10, 10)).split(), m13.filter(ImageFilter.MaxFilter(5)))))
im.alpha_composite(Image.merge('RGBA', (*Image.new('RGB', (W, H), (255, 205, 40)).split(), m13)))

def year(s, lon, lat, size, col, rot=0):
    f = MS(size); b = f.getbbox(s)
    t = Image.new('RGBA', (b[2] - b[0] + 20 * SS, b[3] - b[1] + 20 * SS), (0, 0, 0, 0))
    ImageDraw.Draw(t).text((10 * SS - b[0], 10 * SS - b[1]), s, font=f, fill=col)
    t = t.rotate(rot, expand=True, resample=Image.BICUBIC)
    x, y = P(lon, lat)
    im.alpha_composite(t, (int(x - t.width / 2), int(y - t.height / 2)))
year(E('Y1', '1783'), float(E("Y1LON", -89)), float(E('Y1LAT', 38.5)), float(E('Y1S', 50)), (70, 6, 16, 235), 4)
year(E('Y2', 'TODAY'), float(E('Y2LON', -110)), float(E('Y2LAT', 41.5)), float(E('Y2S', 84)), (120, 12, 22, 225), 4)

def bez(a, c, b, n=60):
    return [((1 - u) ** 2 * a[0] + 2 * (1 - u) * u * c[0] + u * u * b[0], (1 - u) ** 2 * a[1] + 2 * (1 - u) * u * c[1] + u * u * b[1]) for u in [i / n for i in range(n + 1)]]
ar = Image.new('RGBA', (W, H), (0, 0, 0, 0)); ad = ImageDraw.Draw(ar)
for (a, c, b) in (((-92, 45.5), (-103, 49), (-117, 46.5)), ((-93, 34), (-104, 31.5), (-114.5, 34.5))):
    pts = bez(P(*a), P(*c), P(*b))
    ang = math.atan2(pts[-1][1] - pts[-5][1], pts[-1][0] - pts[-5][0])
    for wd, col in ((22, (34, 26, 28, 255)), (14, (255, 255, 255, 255))):
        ad.line(pts[:-3], fill=col, width=wd * SS, joint='curve')
        ext = (wd - 14) * SS * .7
        tip = (pts[-1][0] + (24 * SS + ext) * math.cos(ang), pts[-1][1] + (24 * SS + ext) * math.sin(ang))
        side = [(pts[-4][0] + (26 * SS + ext) * math.cos(ang + s), pts[-4][1] + (26 * SS + ext) * math.sin(ang + s)) for s in (1.8, -1.8)]
        ad.polygon([tip] + side, fill=col)
im.alpha_composite(Image.merge('RGBA', (*Image.new('RGB', (W, H), (0, 0, 0)).split(), ar.split()[3].filter(ImageFilter.GaussianBlur(5 * SS)).point(lambda v: int(v * .45)))), (3 * SS, 6 * SS))
im.alpha_composite(ar)
# small gold '1776' tag by the 13 colonies
mx, my_ = P(float(E('TLON', -77.5)), float(E('TLAT', 33.0)))
f = MS(26); s = E('TAG', '1776'); b = f.getbbox(s); pw, ph = b[2] - b[0] + 18 * SS, b[3] - b[1] + 14 * SS
t = Image.new('RGBA', (pw + 8 * SS, ph + 8 * SS), (0, 0, 0, 0)); td = ImageDraw.Draw(t)
td.rounded_rectangle((4 * SS, 4 * SS, 4 * SS + pw, 4 * SS + ph), 7 * SS, fill=(255, 205, 40), outline=(25, 18, 18), width=3 * SS)
td.text((4 * SS + 9 * SS - b[0], 4 * SS + 7 * SS - b[1]), s, font=f, fill=(25, 18, 18))
im.alpha_composite(t, (int(mx - t.width / 2), int(my_)))

cut = Image.open(HERE + '/thumb_assets/' + E('CUT', 'jefferson_ai_cut.png')).convert('RGBA')
k = float(E('PK', .47)) * SS
cut = cut.resize((int(cut.width * k), int(cut.height * k)), Image.LANCZOS)
cut = Image.merge('RGBA', (*cut.convert('RGB').filter(ImageFilter.UnsharpMask(radius=2 * SS, percent=70, threshold=2)).split(), cut.split()[3]))
lay = Image.new('RGBA', (W, H), (0, 0, 0, 0)); lay.paste(cut, (int(float(E('PX', 725)) * SS), int(float(E('PY', -85)) * SS)))
fsh = lay.split()[3].filter(ImageFilter.GaussianBlur(18 * SS)).point(lambda v: int(v * .7))
im.alpha_composite(Image.merge('RGBA', (*Image.new('RGB', (W, H), (0, 0, 0)).split(), fsh)), (-18 * SS, 6 * SS))
im.alpha_composite(lay)
# ---------- headline bottom-left: white line, then white + yellow
bot = Image.linear_gradient('L').resize((W, H)).point(lambda v: int(max(0, v - 140) * 1.6))
_hx = Image.linear_gradient('L').rotate(90).resize((W, H)).point(lambda v: int(min(255, max(0, (v - 70) * 2.2))))   # fade out to the right
bot = ImageChops.multiply(bot, _hx)   # keep the dark band under the headline only, not over the portrait
im.alpha_composite(Image.merge('RGBA', (*Image.new('RGB', (W, H), (6, 8, 14)).split(), bot)))
FS = float(E('FS', 70))
TR = float(E('TR', -1.5))                 # letter spacing, px (tight, like big-channel headlines)
def grad(top, bot, FS=FS):
    g_ = Image.linear_gradient('L').resize((W, int(FS * 1.3 * SS)))
    return Image.composite(Image.new('RGB', g_.size, bot), Image.new('RGB', g_.size, top), g_)
def line(parts, x, y, FS=FS):
    """heavy headline: Montserrat Black, gradient fill, thick dark outline, hard 3D drop shadow + soft shadow"""
    f = MS(FS, b'Black'); st = int(FS * .085 * SS)
    fill = Image.new('RGBA', (W, H), (0, 0, 0, 0)); outl = Image.new('L', (W, H), 0)
    od = ImageDraw.Draw(outl); cx = x * SS; y0 = int(y * SS)
    for s_, (top, bot) in parts:
        m = Image.new('L', (W, H), 0); md = ImageDraw.Draw(m); c0 = cx
        for ch in s_:
            md.text((cx, y0), ch, font=f, fill=255)
            od.text((cx, y0), ch, font=f, fill=255, stroke_width=st, stroke_fill=255)
            cx += f.getlength(ch) + TR * SS
        gl = Image.new('RGB', (W, H)); gl.paste(grad(top, bot, FS), (0, y0 - int(FS * .1 * SS)))
        fill.paste(gl, (0, 0), m)
        fill.putalpha(ImageChops.lighter(fill.split()[3], m))
    hard = Image.merge('RGBA', (*Image.new('RGB', (W, H), (12, 10, 14)).split(), outl))
    soft = outl.filter(ImageFilter.GaussianBlur(8 * SS)).point(lambda v: int(v * .8))
    im.alpha_composite(Image.merge('RGBA', (*Image.new('RGB', (W, H), (0, 0, 0)).split(), soft)), (6 * SS, 10 * SS))
    for k_ in range(1, 6):            # stacked offsets = solid 3D shadow
        im.alpha_composite(hard, (k_ * SS, k_ * SS))
    im.alpha_composite(hard)
    im.alpha_composite(fill)
WH = ((255, 255, 255), (222, 226, 232))
YE = ((255, 222, 60), (255, 168, 0))
T2, T2Y = E('T2', ''), E('T2Y', 'SO HUGE?')
FS2 = FS * float(E('K2', 1.18))       # the yellow punch line a little bigger
Y2 = 720 - FS2 * 1.12 - 24
line([(E('T1', 'WHY IS AMERICA'), WH)], 30, Y2 - FS * float(E('LH', .88)))   # LH: line spacing, as a share of the font size
line([(T2, WH), (T2Y, YE)] if T2 else [(T2Y, YE)], 28, Y2, FS2)

o = im.convert('RGB').resize((1280, 720), Image.LANCZOS)
o.save(out, quality=95)
o.resize((320, 180), Image.LANCZOS).save(out.replace('.jpg', '_phone.jpg'), quality=92)
print('wrote', out)

"""Map Terrain thumbnail, America (22 Dec 2026), adapted from the Germany one.
REDRAWN thumbnail, Germany (20 Dec 2026): the same pattern as the approved Russia thumbnail (v12), for
"how did 300 states become one": a dark shaded-relief map (Mercator), the German Empire of 1871 bright red with a
white rim, Prussia of 1815 dark maroon, Berlin glowing gold, big years printed on the land, thick white arrows
pushing out of Prussia, the user's painted Bismarck large on the right and a two-line headline bottom-left.
Borders: historical-basemaps (world_1815 Prussia, world_1880 Germany = the 1871 empire).
usage: python3 thumb_germany.py OUT.jpg   (env: T1, T2, T2Y, FS, PK, PX, PY, PPD, X0, Y0)
v3 (sent 20 Dec 2026): PPD=33 X0=420 Y0=320 Y2LON=10.2 Y2LAT=48.1 Y1LON=18.8 Y1LAT=53.4 TGX=-118 TGY=-34 PK=.38 PX=712 PY=-34 (portrait down to the bottom edge)"""
import sys, json, os, math
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageChops
Image.MAX_IMAGE_PIXELS = None

out = sys.argv[1]
HERE = os.path.dirname(os.path.abspath(__file__))
E = os.environ.get
SS = 2
W, H = 1280 * SS, 720 * SS
HB = '/root/mapsrc/hb/geojson/world_%s.geojson'
NE = '/root/mapsrc/ne/geojson/ne_10m_admin_0_countries.geojson'
SR = '/root/mapsrc/ner/10m_rasters/SR_HR/SR_HR.tif'
def MS(size, weight=b'Black'):
    f = ImageFont.truetype(HERE + '/../redink_test/fonts/montserrat.ttf', int(size * SS)); f.set_variation_by_name(weight); return f

# ---------- Mercator, placed so lon -98 / lat 39 sits at (X0, Y0)
PPD = float(E('PPD', 30)) * SS                       # px per degree of longitude
def my(lat): return math.degrees(math.log(math.tan(math.pi / 4 + math.radians(lat) / 2)))
X0, Y0 = float(E('X0', 400)) * SS, float(E('Y0', 290)) * SS
def P(lon, lat):
    return (X0 + (lon + 98) * PPD, Y0 + (my(39) - my(lat)) * PPD)
def inv(x, y):
    lon = -98 + (x - X0) / PPD
    m = my(39) - (y - Y0) / PPD
    return lon, math.degrees(2 * math.atan(math.exp(math.radians(m))) - math.pi / 2)

# ---------- shaded relief resampled into the Mercator frame
R = np.asarray(Image.open(SR))
xs = np.arange(W); ys = np.arange(H)
lons = np.array([inv(x, 0)[0] for x in xs]); lats = np.array([inv(0, y)[1] for y in ys])
ci = (((lons + 180) % 360) / 360 * R.shape[1]).astype(int).clip(0, R.shape[1] - 1)
ri = ((90 - lats) / 180 * R.shape[0]).astype(int).clip(0, R.shape[0] - 1)
rel = Image.fromarray(R[ri][:, ci]).filter(ImageFilter.GaussianBlur(.8 * SS))
del R

def unwrap(ring):
    uw = [list(ring[0])]
    for q in ring[1:]:
        lo = q[0]
        while lo - uw[-1][0] > 180: lo -= 360
        while lo - uw[-1][0] < -180: lo += 360
        uw.append([lo, q[1]])
    if sum(q[0] for q in uw) / len(uw) < -100: uw = [[q[0] + 360, q[1]] for q in uw]
    return uw
g = json.load(open(NE))
landm = Image.new('L', (W, H), 0); lmd = ImageDraw.Draw(landm); borders = []
for f in g['features']:
    geom = f['geometry']; name = f['properties'].get('ADMIN')
    if not geom or geom['type'] not in ('Polygon', 'MultiPolygon') or name == 'Baykonur Cosmodrome': continue
    for poly in (geom['coordinates'] if geom['type'] == 'MultiPolygon' else [geom['coordinates']]):
        ring = poly[0]
        if max(p[1] for p in ring) < 0 or min(p[1] for p in ring) > 86: continue
        uw = unwrap(ring)
        pts = [P(*q) for q in uw]
        on180 = [abs(abs(q[0]) - 180) < 1e-3 for q in uw]
        px_ = [p[0] for p in pts]; py_ = [p[1] for p in pts]
        if max(px_) < -50 or min(px_) > W + 50 or max(py_) < -50 or min(py_) > H + 50: continue
        lmd.polygon(pts, fill=255); borders.append((pts, on180))

def hmask(year, name):
    m = Image.new('L', (W, H), 0); d = ImageDraw.Draw(m)
    for f in json.load(open(HB % year))['features']:
        if f['properties'].get('NAME') != name: continue
        g_ = f['geometry']
        for poly in (g_['coordinates'] if g_['type'] == 'MultiPolygon' else [g_['coordinates']]):
            d.polygon([P(*q[:2]) for q in poly[0]], fill=255)
            for hole in poly[1:]: d.polygon([P(*q[:2]) for q in hole], fill=0)
    return m
landm = landm.filter(ImageFilter.MaxFilter(3)).filter(ImageFilter.MinFilter(3))
ru = Image.new('L', (W, H), 0); _rd = ImageDraw.Draw(ru)
for f in g['features']:
    if f['properties'].get('ADMIN') != 'United States of America': continue
    for poly in f['geometry']['coordinates']:
        _rd.polygon([P(*q) for q in poly[0]], fill=255)
ru = ImageChops.multiply(ru, landm)                                   # the United States today
m16 = ImageChops.multiply(ImageChops.multiply(hmask('1783', 'United States of America'), landm), ru)   # the 13 states' land, 1783
m13 = Image.new('L', (W, H), 0); _bx, _by = P(-77.04, 38.9)       # Washington
ImageDraw.Draw(m13).ellipse((_bx - 9 * SS, _by - 9 * SS, _bx + 9 * SS, _by + 9 * SS), fill=255)

def shade(rgb, k):
    f = rel.point(lambda v: max(0, min(255, int(255 * (1 + k * (v / 200 - 1))))))
    return ImageChops.multiply(Image.new('RGB', (W, H), rgb), Image.merge('RGB', (f, f, f)))
im = shade((38, 62, 92), .35)                                   # dark sea
im = Image.composite(shade((118, 124, 122), 1.1), im, landm)    # muted dark land
im = Image.composite(shade((238, 40, 40), .55), im, ru)         # German Empire 1871
im = Image.composite(shade((128, 18, 34), .5), im, m16)         # Prussia 1815
im = im.convert('RGBA')
bd = ImageDraw.Draw(im)
for pts, on in borders:          # skip the cut along 180 degrees: it is not a real border
    for i in range(len(pts) - 1):
        if not (on[i] and on[i + 1]):
            bd.line([pts[i], pts[i + 1]], fill=(30, 34, 40, 110), width=int(1.2 * SS))
# white rim around the 1871 empire and a thin pink line round Prussia 1815
def rim(mask, col, wpx, blur):
    e = ImageChops.subtract(mask.filter(ImageFilter.MaxFilter(wpx)), mask.filter(ImageFilter.MinFilter(3)))
    e = e.filter(ImageFilter.GaussianBlur(blur))
    im.alpha_composite(Image.merge('RGBA', (*Image.new('RGB', (W, H), col).split(), e)))
rim(ru, (255, 255, 255), int(5 * SS) | 1, .6 * SS)
rim(m16, (255, 190, 190), int(3 * SS) | 1, .5 * SS)
# Berlin: a gold dot with a glow
glow = m13.filter(ImageFilter.MaxFilter(31)).filter(ImageFilter.GaussianBlur(10 * SS)).point(lambda v: int(min(230, v * 3)))
im.alpha_composite(Image.merge('RGBA', (*Image.new('RGB', (W, H), (255, 230, 120)).split(), glow)))
im.alpha_composite(Image.merge('RGBA', (*Image.new('RGB', (W, H), (40, 10, 10)).split(), m13.filter(ImageFilter.MaxFilter(7)))))
im.alpha_composite(Image.merge('RGBA', (*Image.new('RGB', (W, H), (255, 205, 40)).split(), m13)))

# ---------- big years printed on the land
def year(s, lon, lat, size, col, rot=0):
    f = MS(size); b = f.getbbox(s)
    t = Image.new('RGBA', (b[2] - b[0] + 20 * SS, b[3] - b[1] + 20 * SS), (0, 0, 0, 0))
    ImageDraw.Draw(t).text((10 * SS - b[0], 10 * SS - b[1]), s, font=f, fill=col)
    t = t.rotate(rot, expand=True, resample=Image.BICUBIC)
    x, y = P(lon, lat)
    im.alpha_composite(t, (int(x - t.width / 2), int(y - t.height / 2)))
year(E('Y1', '1815'), float(E('Y1LON', 18.5)), float(E('Y1LAT', 53.3)), float(E('Y1S', 50)), (255, 205, 205, 235), 4)
year(E('Y2', '1871'), float(E('Y2LON', 10.6)), float(E('Y2LAT', 48.7)), float(E('Y2S', 64)), (120, 12, 22, 225), 4)

# ---------- thick white arrows pushing out of Prussia: west to Hanover, south-west to Wuerttemberg, south to Bavaria
def bez(a, c, b, n=60):
    return [((1 - u) ** 2 * a[0] + 2 * (1 - u) * u * c[0] + u * u * b[0], (1 - u) ** 2 * a[1] + 2 * (1 - u) * u * c[1] + u * u * b[1]) for u in [i / n for i in range(n + 1)]]
ar = Image.new('RGBA', (W, H), (0, 0, 0, 0)); ad = ImageDraw.Draw(ar)
for (a, c, b) in (((-88, 44.5), (-97, 47.5), (-108, 45.5)), ((-89, 38.5), (-99, 40.5), (-111, 38.5)), ((-87, 33), (-97, 33.5), (-107, 31.5))):
    pts = bez(P(*a), P(*c), P(*b))
    ang = math.atan2(pts[-1][1] - pts[-5][1], pts[-1][0] - pts[-5][0])
    for wd, col in ((22, (34, 26, 28, 255)), (14, (255, 255, 255, 255))):   # opaque outline: no tick marks at the joints
        ad.line(pts[:-3], fill=col, width=wd * SS, joint='curve')
        ext = (wd - 14) * SS * .7
        tip = (pts[-1][0] + (24 * SS + ext) * math.cos(ang), pts[-1][1] + (24 * SS + ext) * math.sin(ang))
        side = [(pts[-4][0] + (26 * SS + ext) * math.cos(ang + s), pts[-4][1] + (26 * SS + ext) * math.sin(ang + s)) for s in (1.8, -1.8)]
        ad.polygon([tip] + side, fill=col)
im.alpha_composite(Image.merge('RGBA', (*Image.new('RGB', (W, H), (0, 0, 0)).split(), ar.split()[3].filter(ImageFilter.GaussianBlur(5 * SS)).point(lambda v: int(v * .45)))), (3 * SS, 6 * SS))
im.alpha_composite(ar)
# small gold 'BERLIN' tag
mx, my_ = P(-77.04, 38.9)
f = MS(20); s = E('TAG', 'WASHINGTON'); b = f.getbbox(s); pw, ph = b[2] - b[0] + 18 * SS, b[3] - b[1] + 14 * SS
t = Image.new('RGBA', (pw + 8 * SS, ph + 8 * SS), (0, 0, 0, 0)); td = ImageDraw.Draw(t)
td.rounded_rectangle((4 * SS, 4 * SS, 4 * SS + pw, 4 * SS + ph), 7 * SS, fill=(255, 205, 40), outline=(25, 18, 18), width=3 * SS)
td.text((4 * SS + 9 * SS - b[0], 4 * SS + 7 * SS - b[1]), s, font=f, fill=(25, 18, 18))
im.alpha_composite(t, (int(mx - t.width - float(E('TGX', 16)) * SS), int(my_ + float(E('TGY', 4)) * SS)))

# ---------- painted figure, big, right
cut = Image.open(HERE + '/thumb_assets/' + E('FIG', 'bismarck_cut.png')).convert('RGBA')   # the user's painted Bismarck
CROP = E('CROP', '')                  # e.g. '320,0,1500,1350' for ivan_cut.png: drops the staff   # head and shoulders only: drops the staff (columns < 300) so the face comes forward
if CROP: cut = cut.crop(tuple(int(v) for v in CROP.split(',')))
k = float(E('PK', .36)) * SS
cut = cut.resize((int(cut.width * k), int(cut.height * k)), Image.LANCZOS)
from PIL import ImageEnhance
_rgb = ImageEnhance.Brightness(cut.convert('RGB')).enhance(float(E('PB', 1.04)))      # a little brighter, like a lit portrait
_rgb = ImageEnhance.Contrast(_rgb).enhance(1.05)
cut = Image.merge('RGBA', (*_rgb.filter(ImageFilter.UnsharpMask(radius=2 * SS, percent=60, threshold=2)).split(), cut.split()[3]))
lay = Image.new('RGBA', (W, H), (0, 0, 0, 0)); lay.paste(cut, (int(float(E('PX', 700)) * SS), int(float(E('PY', -40)) * SS)))
fsh = lay.split()[3].filter(ImageFilter.GaussianBlur(18 * SS)).point(lambda v: int(v * .7))
im.alpha_composite(Image.merge('RGBA', (*Image.new('RGB', (W, H), (0, 0, 0)).split(), fsh)), (-18 * SS, 6 * SS))
im.alpha_composite(lay)

# ---------- headline bottom-left: white line, then white + yellow
bot = Image.linear_gradient('L').resize((W, H)).point(lambda v: int(max(0, v - 140) * 1.6))
_hx = Image.linear_gradient('L').rotate(90).resize((W, H)).point(lambda v: int(min(255, max(0, (v - 70) * 2.2))))   # fade out to the right
bot = ImageChops.multiply(bot, _hx)   # keep the dark band under the headline only, not over the portrait
im.alpha_composite(Image.merge('RGBA', (*Image.new('RGB', (W, H), (6, 8, 14)).split(), bot)))
FS = float(E('FS', 60))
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
T2, T2Y = E('T2', 'BECOME '), E('T2Y', 'ONE?')
FS2 = FS * float(E('K2', 1.18))       # the yellow punch line a little bigger
Y2 = 720 - FS2 * 1.12 - 24
line([(E('T1', 'HOW DID 300 STATES'), WH)], 30, Y2 - FS * float(E('LH', .88)))   # LH: line spacing, as a share of the font size
line([(T2, WH), (T2Y, YE)] if T2 else [(T2Y, YE)], 28, Y2, FS2)

o = im.convert('RGB').resize((1280, 720), Image.LANCZOS)
o.save(out, quality=95)
o.resize((320, 180), Image.LANCZOS).save(out.replace('.jpg', '_phone.jpg'), quality=92)
print('wrote', out)

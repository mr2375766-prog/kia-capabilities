"""REDRAWN thumbnail, Kaliningrad (21 Dec 2026). Dark shaded-relief map of the south Baltic (Mercator), Kaliningrad bright
red with a white rim and glow, Russia proper dark red on the right edge, Poland and Lithuania grey-blue (the EU around it),
a thick white arrow from Russia that stops at the border, and a two-line headline.
usage: python3 thumb_kaliningrad.py OUT.jpg"""
import sys, json, os, math
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageChops
Image.MAX_IMAGE_PIXELS = None

out = sys.argv[1]
HERE = os.path.dirname(os.path.abspath(__file__))
SS = 2
W, H = 1280 * SS, 720 * SS
D = json.load(open(HERE + '/build/data.json'))
SR = '/root/mapsrc/ner/10m_rasters/SR_HR/SR_HR.tif'
def MS(size, weight=b'Black'):
    f = ImageFont.truetype(HERE + '/../redink_test/fonts/montserrat.ttf', int(size * SS)); f.set_variation_by_name(weight); return f

LON0, LAT0, PPD = 12.6, 57.4, 92 * SS          # top-left corner and px per degree of longitude
def my(lat): return math.degrees(math.log(math.tan(math.pi / 4 + math.radians(lat) / 2)))
def P(lon, lat): return ((lon - LON0) * PPD, (my(LAT0) - my(lat)) * PPD)
def inv(x, y):
    m = my(LAT0) - y / PPD
    return LON0 + x / PPD, math.degrees(2 * math.atan(math.exp(math.radians(m))) - math.pi / 2)

R = np.asarray(Image.open(SR))
lons = np.array([inv(x, 0)[0] for x in range(W)]); lats = np.array([inv(0, y)[1] for y in range(H)])
ci = (((lons + 180) % 360) / 360 * R.shape[1]).astype(int).clip(0, R.shape[1] - 1)
ri = ((90 - lats) / 180 * R.shape[0]).astype(int).clip(0, R.shape[0] - 1)
rel = Image.fromarray(R[ri][:, ci]).filter(ImageFilter.GaussianBlur(.8 * SS)); del R

def zmask(name):
    m = Image.new('L', (W, H), 0); d = ImageDraw.Draw(m)
    for r in D['zones'][name]: d.polygon([P(*p[:2]) for p in r], fill=255)
    return m
def shade(rgb, k):
    f = rel.point(lambda v: max(0, min(255, int(255 * (1 + k * (v / 200 - 1))))))
    return ImageChops.multiply(Image.new('RGB', (W, H), rgb), Image.merge('RGB', (f, f, f)))

land = Image.new('L', (W, H), 0)
for z in D['zones']:
    if z in ('poland', 'lithuania', 'latvia', 'estonia', 'belarus', 'germany', 'russia_main', 'russia_eu', 'kaliningrad',
             'sweden', 'finland', 'denmark', 'czechia', 'ukraine'):
        land = ImageChops.lighter(land, zmask(z))
im = shade((30, 52, 82), .3)
im.paste(shade((80, 88, 74), 1.0), (0, 0), land)
eu = Image.new('L', (W, H), 0)
for z in ('poland', 'lithuania', 'latvia', 'germany', 'sweden', 'finland', 'denmark', 'estonia', 'czechia'):
    if z in D['zones']: eu = ImageChops.lighter(eu, zmask(z))
im.paste(shade((112, 128, 150), .9), (0, 0), eu)
ru = zmask(next(z for z in ('russia_main', 'russia_eu') if z in D['zones']))
for z in ('russia_eu', 'belarus'):
    if z in D['zones']: im.paste(shade((60, 46, 50), .5), (0, 0), zmask(z))
im.paste(shade((150, 28, 34), .55), (0, 0), ru)
k = zmask('kaliningrad')
glow = k.filter(ImageFilter.MaxFilter(21)).filter(ImageFilter.GaussianBlur(26))
im = Image.composite(Image.new('RGB', (W, H), (255, 60, 50)), im, glow.point(lambda v: int(v * .75)))
rim = k.filter(ImageFilter.MaxFilter(11))
im.paste((255, 255, 255), (0, 0), rim)
im.paste(shade((235, 36, 40), .35), (0, 0), k)

d = ImageDraw.Draw(im)
# arrow from Russia towards Kaliningrad, blocked
a, b = P(27.5, 55.9), P(23.75, 55.0)
d.line([a, b], fill=(255, 255, 255), width=22 * SS)
d.polygon([(b[0] - 10 * SS, b[1] - 44 * SS), (b[0] - 10 * SS, b[1] + 44 * SS), (b[0] - 64 * SS, b[1])], fill=(255, 255, 255))
x0, y0 = P(22.95, 55.0)
d.line([(x0, y0 - 70 * SS), (x0, y0 + 70 * SS)], fill=(255, 40, 40), width=16 * SS)

def text(xy, s, size, fill, stroke=10):
    d.text(xy, s, font=MS(size), fill=fill, stroke_width=stroke * SS, stroke_fill=(10, 10, 14))
text((44 * SS, 30 * SS), "RUSSIA'S", 112, (255, 255, 255))
text((44 * SS, 154 * SS), "EU ISLAND", 118, (255, 214, 40))
im = im.resize((1280, 720), Image.LANCZOS)
im.save(out, quality=90)
print(out, os.path.getsize(out))

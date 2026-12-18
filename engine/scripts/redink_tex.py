"""REDRAWN "Red Ink" base map: a graphite-on-paper texture for the terrain (replaces real.jpg / dark.jpg).

- paper ground, land shaded in pencil graphite from Natural Earth shaded relief (SR_HR, 60 px/deg)
- light pencil hatching in the darker relief
- sea a cooler paper grey with engraved "water lines" running parallel to the coast (old engraved-map technique)
- crisp ink coastline and thin graphite rivers from Natural Earth vectors
- NO country borders: only the borders the story draws appear (in red ink, on the overlay)

usage: python3 redink_tex.py BUILD_DIR [--ppd 120]
reads BUILD_DIR/project.json (region.lon / region.lat), writes BUILD_DIR/real.jpg and BUILD_DIR/dark.jpg
"""
import argparse, json, os
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from scipy import ndimage

Image.MAX_IMAGE_PIXELS = None
SRC = '/root/mapsrc'
ap = argparse.ArgumentParser()
ap.add_argument('build')
ap.add_argument('--ppd', type=int, default=120)
a = ap.parse_args()
P = json.load(open(os.path.join(a.build, 'project.json')))
(L0, L1), (B0, B1) = P['region']['lon'], P['region']['lat']
ppd = a.ppd
W, H = int((L1 - L0) * ppd), int((B1 - B0) * ppd)
px = lambda lon, lat: ((lon - L0) * ppd, (B1 - lat) * ppd)
print('texture', W, H)

# ---- relief (graphite tone) ----
sr = Image.open(f'{SRC}/ner/10m_rasters/SR_HR/SR_HR.tif')
x0, x1 = int((L0 + 180) * 60), int((L1 + 180) * 60)
y0, y1 = int((90 - B1) * 60), int((90 - B0) * 60)
sr = sr.crop((x0, y0, x1, y1)).resize((W, H), Image.BICUBIC)
r = np.asarray(sr, np.float32) / 255.0
del sr

# ---- land mask from Natural Earth countries ----
gj = json.load(open(f'{SRC}/ne/geojson/ne_10m_admin_0_countries.geojson'))
lm = Image.new('L', (W, H), 0)
d = ImageDraw.Draw(lm)
for f in gj['features']:
    g = f['geometry']
    polys = g['coordinates'] if g['type'] == 'MultiPolygon' else [g['coordinates']]
    for poly in polys:
        for k, ring in enumerate(poly):
            pts = [px(x, y) for x, y in ring]
            if len(pts) > 2:
                d.polygon(pts, fill=255 if k == 0 else 0)
land = np.asarray(lm, np.float32) / 255.0
lm_soft = lm.filter(ImageFilter.GaussianBlur(.8))
land_s = np.asarray(lm_soft, np.float32) / 255.0

# relief normalised on land: flat land ~ light graphite, shaded slopes darker
lv = r[land > .5]
lo, hi = np.percentile(lv, 2), np.percentile(lv, 98)
sh = np.clip((r - lo) / (hi - lo + 1e-6), 0, 1)
del r

rng = np.random.default_rng(7)
yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)

paper = np.array([238, 235, 228], np.float32)
sea_c = np.array([214, 219, 221], np.float32)

# graphite on land: tone 0.60 .. 1.0 of paper, a touch cooler in the shadows
tone = .60 + .40 * sh
land_rgb = paper[None, None, :] * tone[..., None]
land_rgb[..., 2] += (1 - sh) * 6
# hatching: fine diagonal pencil strokes where the relief is dark
wob = ndimage.gaussian_filter(rng.standard_normal((H // 8, W // 8)).astype(np.float32), 2)
wob = np.asarray(Image.fromarray(wob).resize((W, H), Image.BILINEAR))
ph = ((xx * .72 + yy * .69) / 5.0 + wob * 1.6) % 1.0
dark = np.clip((.62 - sh) / .62, 0, 1)
stroke = (ph < .32 * dark).astype(np.float32)
stroke = ndimage.gaussian_filter(stroke, .55)
land_rgb *= (1 - .10 * stroke)[..., None]
del ph, stroke, wob, tone

# ---- sea with engraved water lines parallel to the coast ----
dist = ndimage.distance_transform_edt(land < .5).astype(np.float32)   # px from the coast, in the sea
sp = ppd * .055                                                         # line spacing ~ 0.055 deg
k = dist / sp
frac = np.abs((k % 1.0) - .5) * 2                                       # 1 at a line centre
lw = .30                                                                # line width (fraction of spacing)
line = np.clip((frac - (1 - lw)) / lw, 0, 1)
fade = np.clip(1 - (k - 1) / 9.0, 0, 1) * (k > .6)
line *= fade
line = ndimage.gaussian_filter(line, .5)
sea_rgb = sea_c[None, None, :] * (1 - .16 * line)[..., None]
sea_rgb -= (np.clip(1 - dist / (ppd * 1.2), 0, 1) * 0)[..., None]
del dist, k, frac, line, fade

img = land_rgb * land_s[..., None] + sea_rgb * (1 - land_s[..., None])
del land_rgb, sea_rgb

# ---- ink coastline ----
edge = ndimage.binary_dilation(land > .5, iterations=1) ^ ndimage.binary_erosion(land > .5, iterations=1)
edge = ndimage.gaussian_filter(edge.astype(np.float32), .6)
ink = np.array([52, 54, 58], np.float32)
img = img * (1 - .85 * edge[..., None]) + ink * (.85 * edge[..., None])
del edge

# ---- rivers (thin graphite) ----
im = Image.fromarray(np.clip(img, 0, 255).astype(np.uint8))
del img
dr = ImageDraw.Draw(im)
rv = json.load(open(f'{SRC}/ne/geojson/ne_10m_rivers_europe.geojson'))
rv2 = json.load(open(f'{SRC}/ne/geojson/ne_10m_rivers_lake_centerlines.geojson'))
for f in rv['features'] + rv2['features']:
    g = f['geometry']
    if not g:
        continue
    lines = g['coordinates'] if g['type'] == 'MultiLineString' else [g['coordinates']]
    sr_ = (f['properties'].get('scalerank') or 8)
    if sr_ > 6:                       # main rivers only: the story lines must stay the strongest marks
        continue
    for ln in lines:
        pts = [px(x, y) for x, y in ln]
        if len(pts) > 1:
            dr.line(pts, fill=(150, 160, 168) if sr_ > 4 else (128, 140, 150), width=2 if sr_ <= 4 else 1)

# ---- paper grain ----
a_ = np.asarray(im, np.float32)
grain = rng.standard_normal((H, W)).astype(np.float32) * 3.2
fib = ndimage.gaussian_filter(rng.standard_normal((H, W)).astype(np.float32), (.6, 3.0)) * 6
a_ += (grain + fib)[..., None]
out = Image.fromarray(np.clip(a_, 0, 255).astype(np.uint8))
out.save(os.path.join(a.build, 'real.jpg'), quality=92)
out.save(os.path.join(a.build, 'dark.jpg'), quality=92)
print('written', out.size)

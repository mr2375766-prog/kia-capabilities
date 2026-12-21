"""REDRAWN "colour" base map (20 Dec 2026, from the user's reference video): a natural-colour,
satellite-like terrain texture in place of the graphite one.

- land: Natural Earth NE1_HR_LC_SR_W (natural colour land cover + shaded relief, 60 px/deg), gently graded
- sea: deep cobalt, lighter near the coast (no flat pale-blue NE ocean)
- coast: thin dark line; country borders: thin white, semi-transparent (story borders stay on the overlay)
- main rivers: bright blue
- soft vignette is left to the overlay/camera

usage: python3 sat_tex.py BUILD_DIR [--ppd 54] [--out sat.jpg] [--borders .35] [--sat 1.08]
reads BUILD_DIR/project.json (region.lon / region.lat)
"""
import argparse, json, os
import numpy as np
from PIL import Image, ImageDraw, ImageEnhance
from scipy import ndimage

Image.MAX_IMAGE_PIXELS = None
SRC = '/root/mapsrc'
NE1 = f'{SRC}/ner/dl_ne1/NE1_HR_LC_SR_W.tif'
ap = argparse.ArgumentParser()
ap.add_argument('build')
ap.add_argument('--ppd', type=int, default=54)
ap.add_argument('--out', default='sat.jpg')
ap.add_argument('--borders', type=float, default=.35, help='opacity of the white country borders (0 = none)')
ap.add_argument('--sat', type=float, default=1.08, help='land colour saturation (keep near 1: no oversaturation)')
ap.add_argument('--gamma', type=float, default=1.6, help='>1 deepens the pale NE1 colours')
ap.add_argument('--chroma', type=float, default=.82, help='colour kept after the gamma (1 = all; lower = greyer land)')
ap.add_argument('--sea', default='15,46,93', help='deep-sea RGB')
ap.add_argument('--bm', default='', help='whole-world equirectangular satellite image with bathymetry (e.g. NASA Blue Marble topo+bathy): used for land AND sea instead of NE1 + the synthetic sea')
ap.add_argument('--relief', type=float, default=.55, help='strength of the SR_HR hill shading on land')
a = ap.parse_args()
P = json.load(open(os.path.join(a.build, 'project.json')))
(L0, L1), (B0, B1) = P['region']['lon'], P['region']['lat']
ppd = a.ppd
W, H = int((L1 - L0) * ppd), int((B1 - B0) * ppd)
px = lambda lon, lat: ((lon - L0) * ppd, (B1 - lat) * ppd)
print('texture', W, H)
# the region may start west of -180 (e.g. lon [-345, -118] for Russia + Alaska): that strip comes from the source's east edge
SH = [0, -360] if L0 < -180 else [0]          # draw vector data at these lon shifts
def wcrop(im, k):
    """crop the region from a whole-world equirectangular image with k px/deg"""
    yy0, yy1 = int((90 - B1) * k), int((90 - B0) * k)
    if L0 >= -180:
        return im.crop((int((L0 + 180) * k), yy0, int((L1 + 180) * k), yy1))
    a_ = im.crop((int((L0 + 540) * k), yy0, int(360 * k), yy1)); b_ = im.crop((0, yy0, int((L1 + 180) * k), yy1))
    out = Image.new(a_.mode, (a_.width + b_.width, a_.height)); out.paste(a_, (0, 0)); out.paste(b_, (a_.width, 0)); return out

# ---- land colour ----
if a.bm:
    src = Image.open(a.bm)
    if ppd <= 30: src.draft('RGB', (src.width // 2, src.height // 2))      # 21600 px source = 60 px/deg; half is enough for ppd <= 30
else:
    src = Image.open(NE1)
sx = src.width / 360
col = wcrop(src, sx).convert('RGB').resize((W, H), Image.LANCZOS if a.bm else Image.BICUBIC)
del src
col = ImageEnhance.Color(col).enhance(a.sat)
col = ImageEnhance.Contrast(col).enhance(1.06)
land_rgb = np.asarray(col, np.float32)
del col
bm_sea = land_rgb.copy() if a.bm else None
# NE1 is pale (made for print): deepen it toward satellite tones - gamma on the light values,
# a touch more green in vegetation, and extra relief from SR_HR so ridges read in 3D
land_rgb = 255 * (land_rgb / 255) ** a.gamma
lum = land_rgb.mean(axis=2, keepdims=True)
land_rgb = lum + (land_rgb - lum) * a.chroma
# the pale NE1 plains turn lime under the gamma: pull yellows toward satellite tan/olive
yel = 0 if a.bm else np.clip((np.minimum(land_rgb[..., 0], land_rgb[..., 1]) - land_rgb[..., 2]) / 90, 0, 1)
land_rgb[..., 1] -= 14 * yel
land_rgb[..., 0] -= 4 * yel
land_rgb[..., 2] += 6 * yel
sr = Image.open(f'{SRC}/ner/10m_rasters/SR_HR/SR_HR.tif')
sr = wcrop(sr, 60).resize((W, H), Image.BICUBIC)
rel = np.asarray(sr, np.float32) / 205.0
del sr
land_rgb *= np.clip(1 + a.relief * (rel - 1), .55, 1.25)[..., None]
del rel

# ---- land mask (Natural Earth countries) + country id raster for borders ----
gj = json.load(open(f'{SRC}/ne/geojson/ne_10m_admin_0_countries.geojson'))
lm = Image.new('L', (W, H), 0); d = ImageDraw.Draw(lm)
lab_im = Image.new('I', (W, H), 0); dl = ImageDraw.Draw(lab_im)
for i, f in enumerate(gj['features']):
    g = f['geometry']
    for poly in (g['coordinates'] if g['type'] == 'MultiPolygon' else [g['coordinates']]):
        for sh in SH:
          for k, ring in enumerate(poly):
            pts = [px(x + sh, y) for x, y in ring]
            if len(pts) > 2:
                d.polygon(pts, fill=255 if k == 0 else 0)
                if k == 0:
                    dl.polygon(pts, fill=i + 1)
land = np.asarray(lm, np.float32) / 255.0
lab = np.asarray(lab_im, np.int32)
del lab_im
land_s = ndimage.gaussian_filter(land, .8)

# ---- sea: deep cobalt offshore, lighter shelf near the coast ----
dist = ndimage.distance_transform_edt(land < .5).astype(np.float32) / ppd      # degrees from the coast
shelf = (.75 * np.exp(-dist / .35))[..., None]
deep = np.array([float(v) for v in a.sea.split(',')], np.float32)        # default #0f2e5d
near = np.array([33, 92, 150], np.float32)
sea_rgb = deep * (1 - shelf) + near * shelf
rng = np.random.default_rng(11)
ripple = ndimage.gaussian_filter(rng.standard_normal((H // 6, W // 6)).astype(np.float32), 3)
ripple = np.asarray(Image.fromarray(ripple).resize((W, H), Image.BILINEAR))
sea_rgb *= (1 + .05 * ripple)[..., None]
del dist, shelf, ripple

if a.bm:     # real bathymetry from the satellite image, slightly deepened
    sea_rgb = 255 * (bm_sea / 255) ** a.gamma
    del bm_sea
img = land_rgb * land_s[..., None] + sea_rgb * (1 - land_s[..., None])
del land_rgb, sea_rgb

# ---- coast: thin dark line, then a faint light rim on the sea side ----
lb = land > .5
edge = ndimage.binary_dilation(lb, iterations=1) ^ ndimage.binary_erosion(lb, iterations=1)
edge = ndimage.gaussian_filter(edge.astype(np.float32), .6)
img = img * (1 - .45 * edge[..., None]) + np.array([20, 26, 30], np.float32) * (.45 * edge[..., None])
del edge

# ---- country borders: thin white ----
if a.borders > 0:
    bmask = np.zeros((H, W), bool)
    bmask[:, 1:] |= (lab[:, 1:] != lab[:, :-1]) & (lab[:, 1:] > 0) & (lab[:, :-1] > 0)
    bmask[1:, :] |= (lab[1:, :] != lab[:-1, :]) & (lab[1:, :] > 0) & (lab[:-1, :] > 0)
    bmask = ndimage.binary_dilation(bmask, iterations=1)
    bm = ndimage.gaussian_filter(bmask.astype(np.float32), .7) * a.borders
    img = img * (1 - bm[..., None]) + 255 * bm[..., None]
    del bmask, bm

# ---- rivers: bright blue, main ones only ----
im = Image.fromarray(np.clip(img, 0, 255).astype(np.uint8))
del img
dr = ImageDraw.Draw(im)
for fn in ('ne_10m_rivers_lake_centerlines.geojson', 'ne_10m_rivers_europe.geojson'):
    p = f'{SRC}/ne/geojson/{fn}'
    if not os.path.exists(p):
        continue
    for f in json.load(open(p))['features']:
        g = f['geometry']
        sr_ = f['properties'].get('scalerank') or 8
        if not g or sr_ > 6:
            continue
        for ln in (g['coordinates'] if g['type'] == 'MultiLineString' else [g['coordinates']]):
          for sh in SH:
            pts = [px(x + sh, y) for x, y in ln]
            if len(pts) > 1:
                dr.line(pts, fill=(70, 160, 235) if sr_ <= 4 else (88, 160, 215), width=2 if sr_ <= 4 else 1)

im.save(os.path.join(a.build, a.out), quality=93)
print('written', im.size, os.path.join(a.build, a.out))

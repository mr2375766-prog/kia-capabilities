"""Turn project.json + map sources into a ready-to-render build folder.
usage: python3 build.py PROJECT_DIR SOURCES_DIR [--rasters OUT_DIR]
PROJECT_DIR holds project.json and assets/ (vo.mp3, person.png, m.ttf). Output: PROJECT_DIR/build/
--rasters OUT_DIR: only (re)write the map rasters (real/dark/mask/height/sea/clouds) into OUT_DIR.
The region may start west of -180 (e.g. lon [-200, -30]); rasters and outlines wrap across the antimeridian."""
import sys, os, json, shutil, base64
import numpy as np, cv2
from PIL import Image
Image.MAX_IMAGE_PIXELS = None
proj, src = map(os.path.abspath, sys.argv[1:3])
RASTERS_ONLY = '--rasters' in sys.argv
here = os.path.dirname(os.path.abspath(__file__))
out = os.path.abspath(sys.argv[sys.argv.index('--rasters') + 1]) if RASTERS_ONLY else os.path.join(proj, 'build'); os.makedirs(out + '/flags', exist_ok=True)
P = json.load(open(proj + '/project.json'))
(L0, L1), (B0, B1) = P['region']['lon'], P['region']['lat']; S = P['region'].get('px_per_deg', 60); W, H = (L1-L0)*S, (B1-B0)*S
GJ = src + '/ne/geojson/'; T = src + '/three/'
feats = lambda n: json.load(open(GJ + n + '.geojson'))['features']
countries = feats('ne_10m_admin_0_countries')
def rings(g):
    return [p[0] for p in (g['coordinates'] if g['type'] == 'MultiPolygon' else [g['coordinates']])]
def wrap_rings(g):
    """rings plus copies shifted by -360 deg for the part of the region west of -180"""
    rs = rings(g)
    return rs + [[[c[0]-360, c[1]] for c in r] for r in rs if L0 < -180 and max(c[0] for c in r) > L0+360]
def find(name):
    for f in countries:
        q = f['properties']
        if name in (q.get('ADMIN'), q.get('ADM0_A3'), q.get('NAME')): return f
    sys.exit(f'country not found in Natural Earth: {name}')
def crop(path, mode, channel=None):
    im = Image.open(path)
    if channel is not None: im = im.split()[channel]
    k = im.width/360; l = im.height/180; im = im.convert(mode)
    if L0 >= -180:
        return np.array(im.resize((W, H), Image.BICUBIC, box=((L0+180)*k, (90-B1)*l, (L1+180)*k, (90-B0)*l)))
    wl = int(round((-180-L0)*S))   # strip west of the antimeridian comes from the source's east edge
    a = np.array(im.resize((wl, H), Image.BICUBIC, box=((L0+540)*k, (90-B1)*l, 360*k, (90-B0)*l)))
    b = np.array(im.resize((W-wl, H), Image.BICUBIC, box=(0, (90-B1)*l, (L1+180)*k, (90-B0)*l)))
    return np.concatenate([a, b], axis=1)
px = lambda c: (int((c[0]-L0)*S), int((B1-c[1])*S))
def open_border(r, a):
    """closed ring -> open polylines, minus the artificial cut edges on the antimeridian"""
    am = [abs(abs(c[0]) - 180) < 1e-6 for c in r]
    if not any(am): return [np.vstack([a, a[:1]])]
    out, cur = [], [a[0]]
    for i in range(1, len(r)):
        if am[i] and am[i-1]:
            if len(cur) > 1: out.append(np.array(cur, np.int32))
            cur = [a[i]]
        else: cur.append(a[i])
    if len(cur) > 1: out.append(np.array(cur, np.int32))
    return out
def inside(a): return not (a[:,0].max() < 0 or a[:,0].min() > W or a[:,1].max() < 0 or a[:,1].min() > H)

print('rasters...')
day = crop(T + 'examples/textures/planets/earth_day_4096.jpg', 'RGB').astype(np.float32)
sr = crop(src + '/ner/10m_rasters/SR_HR/SR_HR.tif', 'L').astype(np.float32)
dem = crop(src + '/globe/example/img/earth-topology.png', 'L').astype(np.float32)
land = np.zeros((H, W), np.uint8); borders = []
for f in countries:
    for r in wrap_rings(f['geometry']):
        a = np.array([px(c) for c in r], np.int32)
        if inside(a): cv2.fillPoly(land, [a], 255, cv2.LINE_AA); borders.extend(open_border(r, a))
m = land.astype(np.float32)[..., None]/255; isl = land > 127
dist = cv2.distanceTransform((~isl).astype(np.uint8), cv2.DIST_L2, 5)

# 1) realistic satellite colour + hill shading
hp = sr - cv2.GaussianBlur(sr, (0,0), 14); hp2 = sr - cv2.GaussianBlur(sr, (0,0), 3)
gy, gx = np.gradient(cv2.GaussianBlur(dem, (0,0), 6))
shade = np.clip(1 + hp/150 + hp2/220 + np.clip((-gx-gy)*.14, -.25, .25), .55, 1.45)[..., None]
rng = np.random.default_rng(2)
grain = sum(cv2.resize(rng.random((H//s, W//s)).astype(np.float32), (W, H), interpolation=cv2.INTER_CUBIC)*a for s, a in ((3,.05),(9,.06),(28,.07))) - .09
LOOK = P.get('look', {})        # per-project colour grade (style guide v2: calmer sea, less saturated land); defaults = America look
shp = LOOK.get('sharpen', .45)   # unsharp amount on the 4096 px colour photo; 0 = smooth colour, the relief layer gives the detail
d2 = cv2.addWeighted(day, 1+shp, cv2.GaussianBlur(day, (0,0), 9), -shp, 0) if shp else cv2.GaussianBlur(day, (0,0), LOOK.get('soften', S/30))
lc = np.clip(d2*shade*(1 + grain[..., None]*LOOK.get('grain', 1)), 0, 255); lc = np.clip((lc-110)*1.12 + 114, 0, 255)
if 'land_sat' in LOOK:
    g = lc.mean(axis=2, keepdims=True); lc = np.clip(g + (lc-g)*LOOK['land_sat'], 0, 255)
sea = np.array(LOOK.get('sea', [8,30,56]), np.float32) + np.array(LOOK.get('shelf', [20,86,104]), np.float32)*np.exp(-dist/(LOOK['shelf_km']*S/111 if 'shelf_km' in LOOK else 55))[..., None] + np.clip(hp,-30,30)[..., None]*.12
col = np.clip(lc*m + sea*(1-m), 0, 255).astype(np.uint8)
ba = LOOK.get('border_alpha', .45); ov = col.copy(); cv2.polylines(ov, borders, False, (255,250,235), 2, cv2.LINE_AA); col = cv2.addWeighted(ov, ba, col, 1-ba, 0)
Image.fromarray(col).save(out + '/real.jpg', quality=94)
Image.fromarray(cv2.resize(255-land, (W//4, H//4), interpolation=cv2.INTER_AREA)).save(out + '/sea.png')
# 2) elevation for the 3D mesh
h = np.where(isl, dem + np.clip(sr - cv2.GaussianBlur(sr,(0,0),18), -40, 40)*.18 + 4, 0)
h = cv2.GaussianBlur(np.clip(h,0,255).astype(np.float32), (0,0), 2.5)
h8 = cv2.resize(h, (W//4, H//4), interpolation=cv2.INTER_AREA).astype(np.uint8); Image.fromarray(h8).save(out + '/height.png')
# 3) dark grey relief used when the map dims
hp16 = sr - cv2.GaussianBlur(sr, (0,0), 16); hgt = cv2.resize(h8, (W, H), interpolation=cv2.INTER_CUBIC).astype(np.float32)
g = np.clip(78 + hp16*1.9 + (sr - np.median(sr))*.25 + (hgt-40)*.25, 18, 225)
dk = cv2.cvtColor(np.where(isl, g, 14 + 62*np.exp(-dist/38)).astype(np.uint8), cv2.COLOR_GRAY2RGB)
cv2.polylines(dk, borders, False, (150,150,155), 2, cv2.LINE_AA); Image.fromarray(dk).save(out + '/dark.jpg', quality=92)
# 4) hero country mask (red channel)
hero = P['hero']['name']; mask = np.zeros((H, W), np.uint8)
hero_px = [np.array([px(c) for c in r], np.int32) for r in wrap_rings(find(hero)['geometry'])]
cv2.fillPoly(mask, hero_px, 255, cv2.LINE_AA)
rgb = np.zeros((H//2, W//2, 3), np.uint8); rgb[..., 2] = cv2.resize(mask, (W//2, H//2), interpolation=cv2.INTER_NEAREST); cv2.imwrite(out + '/mask.png', rgb)
cl = crop(T + 'examples/textures/planets/earth_bump_roughness_clouds_4096.jpg', 'L', 2)
Image.fromarray(cv2.GaussianBlur(cl, (0,0), 4)).resize((W//3, H//3)).save(out + '/clouds.png')
if RASTERS_ONLY:
    print('rasters ready:', out); sys.exit(0)

print('vectors...')
rnd = lambda a: [[round(float(x),3), round(float(y),3)] for x, y in (c[:2] for c in a)]
def simplify(r):
    a = np.array(r, np.float32); s = cv2.approxPolyDP(a, .04, True)[:,0,:]
    return rnd(s if len(s) > 3 else a)
D = {'countries': {hero: [simplify(r) for r in rings(find(hero)['geometry']) if len(r) > 3]},
     'compare': {n: rnd(max(rings(find(n)['geometry']), key=len)[::6]) for n in P.get('data',{}).get('compare',[])}, 'rivers': {}}
want = P.get('data',{}).get('rivers',{})
if want:
    for f in feats('ne_10m_rivers_lake_centerlines'):
        n = f['properties'].get('name')
        for key, names in want.items():
            if n in names:
                gm = f['geometry']; ls = gm['coordinates'] if gm['type'] == 'MultiLineString' else [gm['coordinates']]
                D['rivers'].setdefault(key, []).extend(rnd(l) for l in ls)
    for k in want:
        if k not in D['rivers']: print('WARNING: river not found:', k)
json.dump(D, open(out + '/data.json','w'))
world = [c for s in P['scenes'] if s['type'] == 'world_flags' for c in s['countries']]
if world:
    def thin(r, step):
        o = [r[0]]
        for p in r[1:]:
            if abs(p[0]-o[-1][0]) + abs(p[1]-o[-1][1]) > step: o.append(p)
        return rnd(o)
    wc = {c['a3']: [t for t in (thin(r,.02) for r in rings(find(c['a3'])['geometry'])) if len(t) > 2] for c in world}
    wb = [t for f in countries for t in (thin(r,.35) for r in rings(f['geometry'])) if len(t) > 5]
    json.dump({'countries': wc, 'borders': wb}, open(out + '/world.json','w'))

print('files...')
for f in ('build/three.module.js','build/three.core.js','examples/textures/planets/earth_day_4096.jpg'): shutil.copy(T+f, out)
for f in ('scene.js','index.html','render.js'): shutil.copy(os.path.join(here,'..','engine',f), out)
shutil.copy(proj + '/project.json', out)
for f in os.listdir(proj + '/assets'): shutil.copy(f'{proj}/assets/{f}', out)
isos = {P['hero']['iso']} | {s['iso'] for s in P['scenes'] if s['type']=='compare'} | {c['iso'] for c in world}
try:
    from playwright.sync_api import sync_playwright
except ImportError:
    sys.exit('build ready (no flag PNGs: Python Playwright is not installed; render them with Node, e.g. projects/poland_10min/prep_build.sh): ' + out)
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(viewport={'width':1200,'height':900})
    for c in isos:
        svg = base64.b64encode(open(f'{src}/flags/flags/4x3/{c}.svg','rb').read()).decode()
        pg.set_content(f'<style>body{{margin:0}}img{{width:1200px;height:900px;display:block}}</style><img src="data:image/svg+xml;base64,{svg}">')
        pg.wait_for_function('document.images[0].complete'); pg.screenshot(path=f'{out}/flags/{c}.png')
    b.close()
print('build ready:', out)

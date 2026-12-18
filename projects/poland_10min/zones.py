"""Poland border zones for the hook -> build/data.json "zones" (+ zones_report.txt with areas).
Sources: CShapes 2.0 (interwar Poland 18 Mar 1921 - 27 Sep 1939; GPL via the cshapes R package) and
Natural Earth (today's Poland = the post-war border; the 1951 Polish-Soviet swap of ~480 km2 is too small to see).
Partition, so shared borders never show two lines:  kept + lost = Poland 1938,  kept + gained = Poland today."""
import json, sys, os, numpy as np, cv2
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../engine/scripts'))
import cshapes
from pyproj import Geod
here = os.path.dirname(os.path.abspath(__file__)); B = here + '/build'
NE = '/root/mapsrc/ne/geojson/'
L0, L1, B0, B1, S = 12.0, 34.0, 47.0, 57.5, 120          # raster for the boolean ops: 120 px/deg (~0.6-0.9 km/px)
W, H = int((L1-L0)*S), int((B1-B0)*S)
px = lambda pts: np.array([[(x-L0)*S, (B1-y)*S] for x, y, *_ in pts], np.int32)
rings = lambda g: [r for p in (g['coordinates'] if g['type'] == 'MultiPolygon' else [g['coordinates']]) for r in p]
def mask(g):
    m = np.zeros((H, W), np.uint8)
    polys = g['coordinates'] if g['type'] == 'MultiPolygon' else [g['coordinates']]
    for p in polys:
        cv2.fillPoly(m, [px(p[0])], 255, cv2.LINE_8)
        for hole in p[1:]: cv2.fillPoly(m, [px(hole)], 0, cv2.LINE_8)
    return m
A0 = {f['properties']['ADMIN']: f for f in json.load(open(NE + 'ne_10m_admin_0_countries.geojson'))['features']}
land = np.zeros((H, W), np.uint8)
for f in A0.values(): land |= mask(f['geometry'])
pl_now = mask(A0['Poland']['geometry'])
pl38 = cv2.bitwise_and(mask(cshapes.get('Poland', '1938-06-01')), land)    # CShapes coast differs slightly: clip to the basemap land
def clean(m, km=3.0, min_km2=150):
    """remove slivers narrower than ~km (from the two sources' different line work) and tiny islands"""
    k = max(3, int(km/111*S) | 1); m = cv2.morphologyEx(m, cv2.MORPH_OPEN, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (k, k)))
    n, lab, st, _ = cv2.connectedComponentsWithStats(m, 8); out = np.zeros_like(m)
    for i in range(1, n):
        if st[i, cv2.CC_STAT_AREA] * (111/S)**2 * .62 >= min_km2: out[lab == i] = 255
    return out
gained = clean(cv2.bitwise_and(pl_now, 255-pl38))
lost = clean(cv2.bitwise_and(pl38, 255-pl_now))
kept = cv2.bitwise_and(pl_now, 255-gained)
p38 = cv2.bitwise_or(kept, lost)
def polys(m, eps=.5, min_px=40):
    cs, hier = cv2.findContours(m, cv2.RETR_CCOMP, cv2.CHAIN_APPROX_NONE); out = []
    for c in cs:
        if cv2.contourArea(c) < min_px: continue
        a = cv2.approxPolyDP(c, eps, True)[:, 0, :]
        out.append([[round(x/S+L0, 4), round(B1-y/S, 4)] for x, y in a])
    return out
G = Geod(ellps='WGS84')
def km2(m):   # geodesic area of a raster mask (pixel rows have different areas)
    lat = B1 - (np.arange(H)+.5)/S; row = (111.32/S)*(110.57/S)*np.cos(np.radians(lat))
    return float(((m > 0).sum(1) * row).sum())
def centroid(m):
    ys, xs = np.nonzero(m); lat = B1-(ys+.5)/S; w = np.cos(np.radians(lat))
    return float((xs/S+L0).dot(w)/w.sum()), float(lat.dot(w)/w.sum())
D = json.load(open(B + '/data.json')); Z = D.setdefault('zones', {})
Z['pl38'] = polys(p38); Z['pl45'] = polys(pl_now); Z['pl_kept'] = polys(kept); Z['pl_lost'] = polys(lost); Z['pl_gained'] = polys(gained)
# today's eastern border along the Bug (Niemirow 52.3 N - Krylow 50.65 N): here the Curzon Line, the Bug and the new border are the same line
east = [p for r in rings(A0['Poland']['geometry']) for p in r]
bug = max((r for r in rings(A0['Poland']['geometry'])), key=len)
seg = [[round(x, 4), round(y, 4)] for x, y in bug if 22.9 < x < 24.3 and 50.65 <= y <= 52.33]
# keep the longest run of consecutive points (the ring may start inside the stretch)
idx = [i for i, (x, y) in enumerate(bug) if 22.9 < x < 24.3 and 50.65 <= y <= 52.33]
runs, cur = [], [idx[0]]
for i in idx[1:]:
    if i == cur[-1]+1: cur.append(i)
    else: runs.append(cur); cur = [i]
runs.append(cur); run = max(runs, key=len)
D['lines'] = D.get('lines', {}); D['lines']['curzon_bug'] = [[round(bug[i][0], 4), round(bug[i][1], 4)] for i in run]
# the new eastern border (shared edge of kept and lost), north -> south: drawn as the "cut" line
near = cv2.dilate(lost, np.ones((5, 5), np.uint8)); kc = max(cv2.findContours(kept, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)[0], key=cv2.contourArea)[:, 0, :]
on = [i for i, (x, y) in enumerate(kc) if near[y, x]]
runs, cur = [], [on[0]]
for i in on[1:]:
    if i - cur[-1] <= 3: cur.append(i)
    else: runs.append(cur); cur = [i]
runs.append(cur)
if len(runs) > 1 and runs[0][0] == 0 and runs[-1][-1] >= len(kc) - 4: runs[0] = runs.pop() + runs[0]   # contour wraps around
run = max(runs, key=len); cut = cv2.approxPolyDP(kc[run].reshape(-1, 1, 2).astype(np.int32), .5, False)[:, 0, :]
cut = [[round(x/S+L0, 4), round(B1-y/S, 4)] for x, y in cut]
if cut[0][1] < cut[-1][1]: cut = cut[::-1]
D['lines']['cut_east'] = cut
json.dump(D, open(B + '/data.json', 'w'))
c38, c45 = centroid(p38), centroid(pl_now); az, _, dist = G.inv(*c38, *c45)
rep = [f"area 1938 (kept+lost) {km2(p38):,.0f} km2 | today {km2(pl_now):,.0f} | lost {km2(lost):,.0f} ({km2(lost)/km2(p38):.0%} of 1938) | gained {km2(gained):,.0f} | kept {km2(kept):,.0f}",
       f"centre 1938 {c38[0]:.2f}E {c38[1]:.2f}N -> today {c45[0]:.2f}E {c45[1]:.2f}N : {dist/1000:.0f} km, azimuth {az:.0f} deg",
       f"cut line: {len(cut)} points, {cut[0]} -> {cut[-1]}",
       f"curzon/bug stretch: {len(D['lines']['curzon_bug'])} points, lat {D['lines']['curzon_bug'][0][1]} -> {D['lines']['curzon_bug'][-1][1]}",
       'zones: ' + ', '.join(f'{k}:{len(v)} rings/{sum(len(r) for r in v)} pts' for k, v in Z.items())]
open(here + '/zones_report.txt', 'w').write('\n'.join(rep) + '\n'); print('\n'.join(rep))

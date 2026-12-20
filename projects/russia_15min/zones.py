"""Map data for "How Russia Became So Big" -> build/data.json "zones", "lines", "cities" (+ zones_report.txt with areas).
Historical shapes: historical-basemaps (aourednik, GPL-3.0) for 1300-1914; CShapes 2.0 (GPL >= 2) for the USSR;
Natural Earth for today's countries, Alaska, urban areas and rivers (public domain).  Only borders from these sources are drawn.
The map region starts west of -180 (lon [-368, -66]): everything east of about 30 W is shifted by -360 deg,
so Moscow (37.6 E) sits at -322.4.  E(lon) in the timeline does the same shift for single points."""
import json, sys, os
from shapely.geometry import shape, box, Polygon, LineString
from shapely.ops import unary_union, linemerge
from shapely import affinity
from pyproj import Geod
here = os.path.dirname(os.path.abspath(__file__)); B = here + '/build'
sys.path.insert(0, here + '/../../engine/scripts'); import cshapes
HB = '/root/mapsrc/hb/geojson/'; HB2 = '/root/mapsrc/hb2/'; NE = '/root/mapsrc/ne/geojson/'
URB = '/root/mapsrc/ne_urban/ne_10m_urban_areas_landscan.geojson'
G = Geod(ellps='WGS84')
EUR = box(-14, 18, 180, 82); AMR = box(-180, 18, -116, 82)
def hb(year, name, src=None):
    p = (src or (HB2 if year in (1279, 1300, 1400, 1492, 1500, 1530) else HB)) + f'world_{year}.geojson'
    fs = [shape(f['geometry']).buffer(0) for f in json.load(open(p))['features'] if f['properties'].get('NAME') == name]
    if not fs: raise KeyError(f'{name} not in {year}')
    return unary_union(fs)
A0 = {f['properties']['ADMIN']: shape(f['geometry']).buffer(0) for f in json.load(open(NE + 'ne_10m_admin_0_countries.geojson'))['features']}
A1 = {(f['properties'].get('admin'), f['properties'].get('name')): shape(f['geometry']).buffer(0)
      for f in json.load(open(NE + 'ne_10m_admin_1_states_provinces.geojson'))['features'] if f['properties'].get('admin') in ('United States of America',)}
LAND = unary_union([g.intersection(EUR.union(AMR)) for g in A0.values() if g.intersects(EUR) or g.intersects(AMR)])
def land(g): return g.intersection(LAND)
def area(g): return abs(G.geometry_area_perimeter(g)[0]) / 1e6
def parts(g): return [p for p in (g.geoms if hasattr(g, 'geoms') else [g]) if isinstance(p, Polygon) and not p.is_empty]
def clean(g, km2min=80):
    g = g.buffer(0.004).buffer(-0.004)
    ps = [p for p in parts(g) if area(p) >= km2min]
    return unary_union(ps) if ps else Polygon()
def shift(p): return affinity.translate(p, -360, 0) if p.centroid.x > -30 else p
def rings(g, tol):
    g = g.simplify(tol, preserve_topology=True); out = []
    for p in parts(g):
        p = shift(p)
        for r in [p.exterior, *p.interiors]: out.append([[round(x, 3), round(y, 3)] for x, y in r.coords])
    return out
Z = {}; R = []
def put(k, g, tol=.02, note=''):
    Z[k] = rings(g, tol); R.append(f'{k:14s} {area(g):>12,.0f} km2  {note}')
    return g
cs = lambda n, d: shape(cshapes.get(n, d)).buffer(0)
# ---------- hook / today ----------
russia = put('russia', A0['Russia'], .03, 'NE Russia today (ref. 17,098,246 km2)')
put('canada', A0['Canada'], .04, 'NE Canada (ref. 9,984,670)')
put('alaska', A1[('United States of America', 'Alaska')], .03, 'NE Alaska (ref. 1,717,856 = 586,412 sq mi incl. water)')
for st in ('Texas', 'California', 'Montana'):
    put('us_' + st.lower(), A1[('United States of America', st)], .02)
# side-by-side size comparison next to Alaska: each state moved to a spot south of Alaska and stretched east-west by
# cos(own latitude)/cos(63 N), so on this flat map its drawn area keeps its true ratio to Alaska (drawn at about 63 N)
import math
for st, (cx, cy) in (('Texas', (-161, 50.8)), ('California', (-144, 51.0)), ('Montana', (-126.5, 55.8))):
    g = A1[('United States of America', st)]; c = g.centroid
    k = math.cos(math.radians(c.y)) / math.cos(math.radians(63))
    put('cmp_' + st.lower(), affinity.translate(affinity.scale(g, k, 1, origin=c), cx - c.x, cy - c.y), .02, f'{st} moved beside Alaska, x-stretch {k:.2f}')
put('usa48', unary_union([g for (a, n), g in A1.items() if n not in ('Alaska', 'Hawaii')]), .04)
# ---------- ch 1: Moscow, the Mongols ----------
put('mos1300', land(hb(1300, 'Grand Duchy of Moscow').buffer(.18, join_style=1).buffer(-.18, join_style=1).buffer(-.12, join_style=1).buffer(.12, join_style=1)), .005, 'hb 1300 Grand Duchy of Moscow, corners rounded (ref. about 20,000 km2)')
put('nov1300', land(hb(1300, 'Novgorod')), .02, 'hb 1300 Novgorod')
put('horde1300', land(hb(1300, 'Khanate of the Golden Horde')), .03, 'hb 1300 Golden Horde')
put('mos1492', land(hb(1492, 'Grand Duchy of Moscow')), .02, 'hb 1492 Moscow after Novgorod (1478)')
mus1530 = put('mus1530', land(hb(1530, 'Tsardom of Muscovy')), .02, 'hb 1530 (ref. about 2.8 million km2 in the 1530s, one estimate)')
# ---------- ch 2: Volga, Siberia ----------
# the historical-basemaps shapes for these two are crude (Astrakhan sits on the Caucasus): approximate outlines from period atlases instead
KAZ = Polygon([(45.0, 55.0), (46.5, 56.5), (48.5, 57.8), (51.5, 58.6), (54.5, 58.0), (56.0, 56.5), (55.0, 55.0), (52.5, 54.0), (49.5, 53.8), (47.0, 54.2)])
AST = Polygon([(44.0, 48.8), (45.5, 50.0), (47.0, 49.8), (48.5, 48.8), (49.5, 47.5), (49.0, 46.3), (47.5, 45.6), (46.5, 45.0), (45.2, 45.8), (44.3, 47.2)])
put('kazan', land(KAZ), .02, 'approx. outline, middle Volga + lower Kama (taken 1552)')
put('astrakhan', land(AST), .02, 'approx. outline, lower Volga (taken 1556)')
put('sibir', land(hb(1530, 'Khanate of Sibir')), .02, 'hb 1530 Khanate of Sibir (Qashliq 1582)')
put('mus1600', land(hb(1600, 'Tsardom of Muscovy')), .03, 'hb 1600')
put('mus1650', land(hb(1650, 'Tsardom of Muscovy')), .03, 'hb 1650 (Pacific reached 1639)')
# ---------- ch 3: Peter, Catherine, Poland ----------
ru1715 = put('ru1715', land(hb(1715, 'Tsardom of Muscovy')).intersection(EUR), .03, 'hb 1715')
put('sweden1700', land(hb(1700, 'Sweden')).intersection(box(10, 54, 40, 70)), .02, 'hb 1700 Swedish realm incl. Baltic provinces')
put('cw1715', land(hb(1715, 'Polish–Lithuanian Commonwealth')), .02, 'hb 1715 Commonwealth (gone by 1795)')
put('crimea1715', land(hb(1600, 'Crimean Khanate')).intersection(box(30, 43, 40, 48)), .01, 'hb 1600 Crimean Khanate, peninsula part (taken 1783)')
ru1800 = put('ru1800', land(hb(1800, 'Russian Empire')).intersection(EUR), .03, 'hb 1800 Eurasian part')
# ---------- ch 4: America ----------
put('ru_america', A1[('United States of America', 'Alaska')], .03, 'Russian America drawn as today\'s Alaska (the claim on the coast; same land sold in 1867)')
# ---------- ch 5: Amur, Central Asia, British India ----------
ru1815 = land(hb(1815, 'Russian Empire')).intersection(EUR)
ru1880 = land(hb(1880, 'Russian Empire')).intersection(EUR)
ru1914 = put('ru1914', land(cs('Russia (Soviet Union)', '1914-06-01')).intersection(EUR.union(box(-180, 50, -168, 72))), .03, 'CShapes Russian Empire 1914 (ref. 22.8M km2 incl. Finland/Poland about 1895)')
put('amur', clean(ru1914.intersection(box(119, 42, 141.5, 55.3)), 3000), .02, 'Outer Manchuria: Russian land south of the Stanovoy range (1689 Nerchinsk line), taken 1858/1860 (ref. about 1,000,000 km2)')
put('centasia', clean(ru1914.difference(ru1815.buffer(.05)).intersection(box(46, 34, 90, 50)), 3000), .03, 'Central Asia gained after 1815 (CShapes 1914 minus hb 1815)')
put('afghanistan', A0['Afghanistan'], .02)
put('brit_india', land(hb(1880, 'British Raj')), .03, 'hb 1880 British Raj')
# ---------- ch 6: USSR, 1991 ----------
ussr = put('ussr', land(cs('Russia (Soviet Union)', '1989-06-01')), .03, 'CShapes USSR 1989 (ref. 22.4M km2)')
SOV = ['Ukraine', 'Belarus', 'Moldova', 'Lithuania', 'Latvia', 'Estonia', 'Georgia', 'Armenia', 'Azerbaijan',
       'Kazakhstan', 'Uzbekistan', 'Turkmenistan', 'Kyrgyzstan', 'Tajikistan']
for n in SOV: put('sov_' + n.lower(), A0[n], .02)
# ---------- city areas (Natural Earth urban areas) ----------
CITY = {'moscow': (37.62, 55.75), 'kiev': (30.52, 50.45), 'novgorod': (31.27, 58.52), 'kazan': (49.11, 55.79), 'astrakhan': (48.03, 46.35),
        'stpete': (30.31, 59.94), 'arkhangelsk': (40.54, 64.54), 'vladivostok': (131.89, 43.12), 'tashkent': (69.24, 41.30),
        'samarkand': (66.96, 39.65), 'khiva': (60.36, 41.38), 'merv': (61.84, 37.60), 'okhotsk': (143.24, 59.36),
        'tobolsk': (68.25, 58.20), 'sitka': (-135.33, 57.05), 'fortross': (-123.24, 38.51), 'sanfrancisco': (-122.42, 37.77),
        'kamchatka': (158.65, 53.02), 'sevastopol': (33.52, 44.62), 'kabul': (69.17, 34.53), 'delhi': (77.21, 28.61)}
U = [shape(f['geometry']).buffer(0) for f in json.load(open(URB))['features']]
from shapely.geometry import Point
CC = {}
for k, (x, y) in CITY.items():
    pt = Point(x, y); hit = [g for g in U if g.distance(pt) < .08]
    if hit and k not in ('fortross', 'merv', 'khiva', 'okhotsk', 'delhi'):
        g = max(hit, key=lambda g: g.area); put('city_' + k, g, .002, 'urban area')
    CC[k] = [round(x - 360 if x > -30 else x, 3), round(y, 3)]
# ---------- rivers (Natural Earth) ----------
def river(name, bb=None):
    gs = []
    for fn in ('ne_10m_rivers_lake_centerlines.geojson', 'ne_10m_rivers_europe.geojson'):
        for f in json.load(open(NE + fn))['features']:
            if f['properties'].get('name') == name and f['geometry']:
                g = shape(f['geometry'])
                if bb: g = g.intersection(box(*bb))
                if not g.is_empty: gs.append(g)
    if not gs: print('WARNING: river not found', name); return []
    g = unary_union(gs)
    if g.geom_type == 'MultiLineString': g = linemerge(g)
    ls = sorted(list(g.geoms) if hasattr(g, 'geoms') else [g], key=lambda l: -l.length)
    return [[round(x - 360, 3), round(y, 3)] for x, y in ls[0].simplify(.01).coords]
LN = {}
for k, n in (('volga', 'Volga'), ('ob', 'Ob'), ('irtysh', 'Irtysh'), ('yenisei', 'Yenisey'), ('lena', 'Lena'), ('amur', 'Amur'),
             ('ugra', 'Ugra'), ('moskva', 'Moskva'), ('aldan', 'Aldan'), ('tobol', 'Tobol')):
    LN['r_' + k] = river(n); R.append(f'r_{k:12s} {len(LN["r_" + k])} pts')
D0 = json.load(open(B + '/data.json')); D0.setdefault('zones', {}).update(Z); D0['cities'] = CC; D0.setdefault('lines', {}).update(LN)
json.dump(D0, open(B + '/data.json', 'w'))
open(here + '/zones_report.txt', 'w').write('\n'.join(R) + '\n'); print('\n'.join(R))
print('points', sum(len(r) for v in Z.values() for r in v), 'data.json', os.path.getsize(B + '/data.json'))

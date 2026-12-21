"""Map data for "Why Does Russia Own a Piece of the EU?" -> build/data.json "zones", "lines", "cities" (+ zones_report.txt).
Historical shapes: historical-basemaps (aourednik, GPL-3.0); Natural Earth for today's countries, urban areas and rivers
(public domain). Only borders from these sources are drawn; the few approximations are marked in the report."""
import json, os
from shapely.geometry import shape, box, Polygon, Point, LineString
from shapely.ops import unary_union, linemerge
from pyproj import Geod
here = os.path.dirname(os.path.abspath(__file__)); B = here + '/build'
HB = '/root/mapsrc/hb/geojson/'; NE = '/root/mapsrc/ne/geojson/'
URB = NE + 'ne_10m_urban_areas_landscan.geojson'
G = Geod(ellps='WGS84')
REG = box(-6, 40, 42, 64)
A0 = {f['properties']['ADMIN']: shape(f['geometry']).buffer(0) for f in json.load(open(NE + 'ne_10m_admin_0_countries.geojson'))['features']}
LAND = unary_union([g.intersection(REG) for g in A0.values() if g.intersects(REG)])
def land(g): return g.intersection(LAND)
def area(g): return abs(G.geometry_area_perimeter(g)[0]) / 1e6
def parts(g): return [p for p in (g.geoms if hasattr(g, 'geoms') else [g]) if isinstance(p, Polygon) and not p.is_empty]
def clean(g, km2min=40):
    g = g.buffer(0.004).buffer(-0.004)
    ps = [p for p in parts(g) if area(p) >= km2min]
    return unary_union(ps) if ps else Polygon()
def rings(g, tol):
    g = g.simplify(tol, preserve_topology=True); out = []
    for p in parts(g):
        for r in [p.exterior, *p.interiors]: out.append([[round(x, 3), round(y, 3)] for x, y in r.coords])
    return out
def hb(year, name):
    fs = [shape(f['geometry']).buffer(0) for f in json.load(open(HB + f'world_{year}.geojson'))['features']
          if f['properties'].get('NAME') == name and f['geometry']]
    if not fs: raise KeyError(f'{name} not in {year}')
    return unary_union(fs)
Z = {}; R = []
def put(k, g, tol=.01, note=''):
    g = g.intersection(REG)
    Z[k] = rings(g, tol); R.append(f'{k:16s} {area(g):>12,.0f} km2  {note}')
    return g
# ---------- today ----------
kal = put('kaliningrad', A0['Russia'].intersection(box(19, 54, 23.2, 55.6)), .004, 'NE Kaliningrad Oblast (ref. 15,125 km2)')
put('russia_eu', A0['Russia'].intersection(box(19, 40, 42, 64)), .02, 'NE Russia, European part in frame')
put('russia_main', A0['Russia'].intersection(box(26, 40, 42, 64)), .02, 'NE Russia without the exclave')
for n, k in (('Poland', 'poland'), ('Lithuania', 'lithuania'), ('Latvia', 'latvia'), ('Estonia', 'estonia'), ('Belarus', 'belarus'),
             ('Germany', 'germany'), ('Ukraine', 'ukraine'), ('Czechia', 'czechia'), ('France', 'france'), ('Sweden', 'sweden'),
             ('Finland', 'finland'), ('Denmark', 'denmark')):
    put(k, A0[n], .008)
EU = ['Austria', 'Belgium', 'Bulgaria', 'Croatia', 'Cyprus', 'Czechia', 'Denmark', 'Estonia', 'Finland', 'France', 'Germany', 'Greece',
      'Hungary', 'Ireland', 'Italy', 'Latvia', 'Lithuania', 'Luxembourg', 'Malta', 'Netherlands', 'Poland', 'Portugal', 'Romania',
      'Slovakia', 'Slovenia', 'Spain', 'Sweden']
put('eu', unary_union([A0[n] for n in EU]), .02, 'EU 27 (2026)')
put('baltics', unary_union([A0[n] for n in ('Lithuania', 'Latvia', 'Estonia')]), .01, 'Baltic states')
SOV = ['Russia', 'Belarus', 'Ukraine', 'Lithuania', 'Latvia', 'Estonia', 'Moldova']
put('ussr_west', unary_union([A0[n] for n in SOV]), .02, 'western Soviet republics (today\'s borders)')
# ---------- ch 1-2: knights, duchy, Brandenburg ----------
put('teutonic1300', land(hb(1300, 'Teutonic Knights')).intersection(box(14, 52.5, 24, 56)), .01, 'hb 1300 Teutonic Knights, Prussian part')
put('prussians', land(hb(1300, 'Teutonic Knights')).intersection(box(18.9, 53.0, 22.9, 55.3)), .01, 'APPROX: Old Prussian lands = hb 1300 Order land east of the Vistula')
put('teutonic1400', land(hb(1400, 'Teutonic Knights')).intersection(box(14, 52.5, 27, 60)), .01, 'hb 1400 Teutonic Knights (peak)')
put('polilith1500', land(hb(1500, 'Poland-Lithuania')), .02, 'hb 1500 Poland-Lithuania')
put('duchy1530', land(hb(1530, 'Prussia')), .01, 'hb 1530 Duchy of Prussia')
put('brand1715', land(hb(1715, 'Brandenburg')), .01, 'hb 1715 Brandenburg')
put('prussia1715', land(hb(1715, 'Prussia')), .01, 'hb 1715 Prussia (ducal Prussia part)')
put('plc1715', land(hb(1715, 'Polish–Lithuanian Commonwealth')), .02, 'hb 1715 Commonwealth')
put('ruemp1783', land(hb(1783, 'Russian Empire')), .02, 'hb 1783 Russian Empire, in frame')
put('prussia1783', land(hb(1783, 'Prussia')), .01, 'hb 1783 Kingdom of Prussia')
# ---------- ch 3: 1871-1939 ----------
put('germany1914', land(hb(1914, 'German Empire')), .015, 'hb 1914 German Empire')
ep30 = put('eprussia1930', land(hb(1930, 'East Prussia')), .006, 'hb 1930 East Prussia')
put('germany1930', land(hb(1930, 'Germany')), .015, 'hb 1930 Germany (without East Prussia)')
put('poland1930', land(hb(1930, 'Poland')), .015, 'hb 1930 Poland')
put('corridor', land(hb(1930, 'Poland')).intersection(box(16.6, 52.9, 19.6, 54.9)), .006, 'APPROX: Polish Corridor = hb 1930 Poland north of 52.9 N between the two German parts')
put('danzig', land(hb(1930, 'Danzig')), .004, 'hb 1930 Free City of Danzig')
memel = land(hb(1914, 'German Empire')).intersection(box(20.4, 55.05, 22.6, 56.0)).difference(ep30.buffer(.01))
put('memel', clean(memel), .004, 'Memel territory = German Empire 1914 north of East Prussia 1930')
put('lithuania1930', land(hb(1930, 'Lithuania')), .01, 'hb 1930 Lithuania')
# ---------- ch 4: 1945 split ----------
put('ep_south', clean(ep30.difference(kal.buffer(.01))), .006, 'East Prussia 1930 minus today\'s Kaliningrad Oblast (to Poland 1945)')
put('ep_north', clean(ep30.intersection(kal.buffer(.03))), .006, 'northern East Prussia (to the USSR 1945)')
put('ussr1945', land(hb(1945, 'USSR')), .02, 'hb 1945 USSR in frame')
# ---------- city areas (Natural Earth urban areas) ----------
CITY = {'kaliningrad': (20.51, 54.71), 'baltiysk': (19.91, 54.65), 'moscow': (37.62, 55.75), 'berlin': (13.40, 52.52),
        'warsaw': (21.01, 52.23), 'vilnius': (25.28, 54.69), 'prague': (14.42, 50.09), 'krakow': (19.94, 50.06),
        'malbork': (19.03, 54.04), 'gdansk': (18.65, 54.35), 'klaipeda': (21.13, 55.71), 'suwalki': (22.93, 54.10),
        'potsdam': (13.06, 52.40), 'versailles': (2.13, 48.80), 'stpete': (30.31, 59.94), 'minsk': (27.56, 53.90),
        'riga': (24.11, 56.95), 'paris': (2.35, 48.86), 'kalinin': (35.91, 56.86)}
U = [shape(f['geometry']).buffer(0) for f in json.load(open(URB))['features']]
CC = {}
for k, (x, y) in CITY.items():
    pt = Point(x, y); hit = [g for g in U if g.distance(pt) < .06]
    if hit and k not in ('malbork', 'versailles', 'potsdam'):
        g = max(hit, key=lambda g: g.area); put('city_' + k, g, .002, 'urban area')
    CC[k] = [x, y]
# ---------- rivers, lines ----------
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
    return [[round(x, 3), round(y, 3)] for x, y in ls[0].simplify(.005).coords]
LN = {}
for k, n, bb in (('vistula', 'Vistula', None), ('pregel', None, (19.5, 54.3, 22.5, 55)), ('neman', 'Neman', None)):   # the Pregel has no name in NE rivers_europe
    LN['r_' + k] = river(n, bb); R.append(f'r_{k:14s} {len(LN["r_" + k])} pts')
# Suwalki Gap: the Poland-Lithuania border between the Kaliningrad and Belarus tripoints
gap = A0['Poland'].boundary.intersection(A0['Lithuania'].buffer(.002))
gl = linemerge(gap) if gap.geom_type == 'MultiLineString' else gap
gl = max(gl.geoms, key=lambda l: l.length) if hasattr(gl, 'geoms') else gl
LN['suwalki'] = [[round(x, 3), round(y, 3)] for x, y in gl.simplify(.002).coords]
km = G.line_length(*zip(*gl.coords)) / 1000
a, b = gl.coords[0], gl.coords[-1]; straight = G.inv(a[0], a[1], b[0], b[1])[2] / 1000
R.append(f'suwalki border line {km:.0f} km along the border, {straight:.0f} km straight between ends {a} {b}')
D0 = json.load(open(B + '/data.json')); D0.setdefault('zones', {}).update(Z); D0['cities'] = CC; D0.setdefault('lines', {}).update(LN)
json.dump(D0, open(B + '/data.json', 'w'))
open(here + '/zones_report.txt', 'w').write('\n'.join(R) + '\n'); print('\n'.join(R))
print('points', sum(len(r) for v in Z.values() for r in v), 'data.json', os.path.getsize(B + '/data.json'))

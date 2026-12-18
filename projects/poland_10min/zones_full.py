"""Map data for the full video (chapters 1-7) -> build/data.json "zones" (+ zones_full_report.txt with areas).
Historical shapes: historical-basemaps (aourednik, GPL-3.0) for 1600-1914; CShapes 2.0 (GPL >= 2) for 1919-1990;
Natural Earth for today's countries, US states and urban areas (public domain).  Rule: only borders from these sources are drawn."""
import json, sys, os
from shapely.geometry import shape, mapping, box, Polygon, MultiPolygon
from shapely.ops import unary_union
from pyproj import Geod
here = os.path.dirname(os.path.abspath(__file__)); B = here + '/build'
sys.path.insert(0, here + '/../../engine/scripts'); import cshapes
HB = '/root/mapsrc/hb/geojson/'; NE = '/root/mapsrc/ne/geojson/'; URB = '/root/mapsrc/ne_urban/ne_10m_urban_areas_landscan.geojson'
REG = box(-12, 36, 48, 66); G = Geod(ellps='WGS84')
def hb(year, name):
    fs = [shape(f['geometry']).buffer(0) for f in json.load(open(f'{HB}world_{year}.geojson'))['features'] if f['properties'].get('NAME') == name]
    if not fs: raise KeyError(f'{name} not in {year}')
    return unary_union(fs).intersection(REG)
A0 = {f['properties']['ADMIN']: shape(f['geometry']).buffer(0) for f in json.load(open(NE + 'ne_10m_admin_0_countries.geojson'))['features']}
LAND = unary_union([g for g in A0.values() if g.intersects(REG)]).intersection(REG)
cs = lambda n, d: shape(cshapes.get(n, d)).buffer(0).intersection(LAND)
def land(g): return g.intersection(LAND)
def clean(g, km2min=60):
    g = g.buffer(0.004).buffer(-0.004)            # close tiny gaps from different line work
    parts = list(g.geoms) if hasattr(g, 'geoms') else [g]
    parts = [p for p in parts if isinstance(p, Polygon) and area(p) >= km2min]
    return unary_union(parts) if parts else Polygon()
def area(g): return abs(G.geometry_area_perimeter(g)[0]) / 1e6
def rings(g, tol=0.012):
    g = g.simplify(tol, preserve_topology=True); out = []
    for p in (g.geoms if hasattr(g, 'geoms') else [g]):
        if not isinstance(p, Polygon) or p.is_empty: continue
        for r in [p.exterior, *p.interiors]: out.append([[round(x, 4), round(y, 4)] for x, y in r.coords])
    return out
Z = {}; R = []
def put(k, g, tol=0.012, note=''):
    Z[k] = rings(g, tol); R.append(f'{k:16s} {area(g):>11,.0f} km2  {note}')
    return g
# ---------- chapter 1: the Commonwealth, the neighbours ----------
cw1600 = put('cw1600', land(hb(1600, 'Poland-Lithuania')), note='hb 1600 Poland-Lithuania (peak about 1,000,000 km2; label "about 1600")')
put('muscovy1600', land(hb(1600, 'Tsardom of Muscovy')).intersection(box(20, 44, 48, 64)), .02)
cw1715 = land(hb(1715, 'Polish–Lithuanian Commonwealth'))
put('cw1715', cw1715, note='hb 1715 Commonwealth = state before the first partition (ref. about 733,000 km2 in 1771)')
ru1715 = land(hb(1715, 'Russian Empire') if 'Russian Empire' in [f['properties'].get('NAME') for f in json.load(open(HB + 'world_1715.geojson'))['features']] else hb(1715, 'Tsardom of Muscovy'))
put('ru1715', ru1715.intersection(box(20, 44, 48, 64)), .02)
put('pr1715', clean(land(unary_union([hb(1715, 'Brandenburg'), hb(1715, 'Prussia')]))), note='Brandenburg-Prussia 1715')
put('at1715', clean(land(hb(1715, 'Austrian Empire'))).intersection(box(8, 42, 30, 52)), .015)
# ---------- chapter 2: partitions ----------
p1783 = land(hb(1783, 'Poland'))
put('p1783', p1783, note='hb 1783 Poland after the 1st partition (ref. about 522,300 km2)')
lost72 = cw1715.difference(p1783)
for k, n in (('ru', 'Russian Empire'), ('pr', 'Prussia'), ('at', 'Austrian Empire')):
    put(f'p72_{k}', clean(lost72.intersection(hb(1783, n).buffer(.02))), note=f'1772 share {n} (ref ru 92k, pr 36k, at 83k)')
# 1793/1795: historical-basemaps 1800 puts Lublin in Prussia and Bialystok in Russia (both wrong for 1795-1807), so no 1795 split is drawn.
# ---------- chapter 3: 1815 ----------
old = cw1715.union(p1783)
for k, n in (('ru', 'Russian Empire'), ('pr', 'Prussia'), ('at', 'Austrian Empire'), ('kr', 'Republic of Kraków')):
    put(f's1815_{k}', clean(old.intersection(hb(1815, n).buffer(.02)), 300), note=f'old Commonwealth land held by {n} after 1815 (hb 1815: Warsaw, Lublin, Bialystok Russian; Krakow a republic)')
# ---------- chapter 4: three empires, rebirth ----------
de14 = put('de1914', clean(cs('Germany (Prussia)', '1914-06-01')).intersection(box(4, 45, 25, 56)), .015, note='CShapes German Empire 1914')
ah14 = put('ah1914', clean(cs('Austria-Hungary', '1914-06-01')), .015, note='CShapes Austria-Hungary 1914')
ru14 = put('ru1914', cs('Russia (Soviet Union)', '1914-06-01').intersection(box(17, 44, 48, 64)), .02, note='CShapes Russian Empire 1914')
pl1920 = put('pl1920', clean(cs('Poland', '1920-01-01')), note='CShapes Poland 1919-09-10..1920-10-06 (Versailles west border; east still open)')
# the 1920 state as a patchwork of the three empires it was stitched from (the seams are the 1914 borders)
for k, g in (('de', de14), ('ah', ah14), ('ru', ru14)):
    put(f'pl20_{k}', clean(pl1920.intersection(g.buffer(.03)), 300), note=f'Poland 1920 land that was {k} in 1914')
put('danzig', clean(cs('Danzig', '1925-01-01'), 50), .004, note='CShapes Free City of Danzig')
pl38 = cs('Poland', '1938-06-01')
de38 = cs('Germany (Prussia)', '1938-06-01')
ep = clean(de38.intersection(box(19.2, 53.0, 23.5, 55.5)), 500)
put('eprussia', ep, note='East Prussia 1938 (German land east of the corridor)')
# ---------- chapter 5: 1939 division ----------
# The Pisa is not in Natural Earth (its 'Pissa' is a river in today's Kaliningrad oblast), so it gets a label only.
# CShapes keeps Poland's 1938 shape through the war (occupied states continue), so no 1939 zones: the line is shown by its four rivers
put('de39', clean(cs('Germany (Prussia)', '1939-08-31')).intersection(box(4, 45, 24, 56)), .015, note='Germany on 31 Aug 1939')
put('su39', cs('Russia (Soviet Union)', '1939-08-31').intersection(box(20, 44, 48, 64)), .02)
# ---------- chapter 6: 1945 ----------
put('de38', de38.intersection(box(4, 45, 24, 56)), .015)
put('ep_south', clean(ep.intersection(A0['Poland'].buffer(.02))), note='East Prussia: south part to Poland')
put('ep_north', clean(ep.intersection(A0['Russia'].buffer(.02))), note='East Prussia: north part (Kaliningrad oblast) to the USSR')
put('su_today_w', A0['Russia'].intersection(box(19, 53.5, 23.5, 56)), .006)
# ---------- chapter 7 ----------
ddr = put('ddr', clean(cs('German Democratic Republic', '1960-01-01')), .012); frg = put('frg', clean(cs('German Federal Republic', '1960-01-01')), .012)
put('de_today', A0['Germany'].intersection(LAND), .012)
for n in ['Ukraine', 'Belarus', 'Lithuania', 'Russia', 'Czechia', 'Slovakia', 'Germany', 'Latvia']:
    if n in A0: put('c_' + n.lower()[:7], A0[n].intersection(box(10, 44, 34, 58)), .015)
# size comparisons (moved with the "ghost"/compare types)
uk = [g for g in (A0['United Kingdom'].geoms if hasattr(A0['United Kingdom'], 'geoms') else [A0['United Kingdom']])]
put('uk', unary_union([p for p in uk if area(p) > 2000]), .02, note='UK (main islands)')
A1 = {f['properties']['name']: shape(f['geometry']).buffer(0) for f in json.load(open(NE + 'ne_10m_admin_1_states_provinces.geojson'))['features'] if f['properties'].get('admin') == 'United States of America'}
nm = A1['New Mexico']; D0 = json.load(open(B + '/data.json'))
D0.setdefault('compare', {})
from shapely.geometry import Polygon
_pg = unary_union([Polygon(r) for r in D0['zones']['pl_gained'] if len(r) > 3]).buffer(0)
put('pl_gw', clean(_pg.difference(ep.buffer(.03)), 200), .006, note='land gained in 1945 except southern East Prussia (Potsdam beat; East Prussia gets its own beat)')

D0['compare']['nm'] = [[round(x, 4), round(y, 4)] for x, y in nm.exterior.coords]
D0['compare']['uk'] = [[round(x, 4), round(y, 4)] for x, y in max(uk, key=area).simplify(.02).exterior.coords]
R.append(f'new mexico        {area(nm):>11,.0f} km2  (ref 314,917)')
import numpy as np
from shapely.ops import transform as _tf
def shift_to(g, c):
    '''move a shape so its centroid sits at c (lon, lat), keeping each vertex's east-west km (true size)'''
    m = g.centroid
    def f(x, y, z=None):
        x, y = np.asarray(x), np.asarray(y); y2 = y - m.y + c[1]
        return c[0] + (x - m.x) * np.cos(np.radians(y)) / np.cos(np.radians(y2)), y2
    return _tf(f, g)
Z['uk_cw'] = rings(shift_to(unary_union([p for p in uk if area(p) > 2000]), (25.6, 53.4)), .01); R.append('uk_cw            United Kingdom (main islands) at true size, centred in the Commonwealth (25.6, 53.4)')
Z['nm_pl'] = rings(shift_to(nm, (19.40, 52.08)), .006); R.append(f'nm_pl            {area(shift_to(nm, (19.40, 52.08))):>11,.0f} km2  New Mexico at true size, centred on Poland 1945 (19.40, 52.08)')

# ---------- city areas (Natural Earth urban areas, LandScan) ----------
U = {f['properties']['name_conve']: shape(f['geometry']).buffer(0) for f in json.load(open(URB))['features']}
CITY = {'warsaw': 'Warsaw', 'krakow': 'Krakow', 'lublin': 'Lublin', 'moscow': 'Moscow', 'paris': 'Paris', 'vienna': 'Vienna', 'gdansk': 'Gdansk',
        'szczecin': 'Szczecin', 'wroclaw': 'Wroclaw', 'lviv': 'Lvov', 'kaliningrad': 'Kaliningrad', 'riga': 'Riga', 'yalta': 'Yalta', 'potsdam': 'Potsdam',
        'vilnius': 'Vilnius', 'berlin': 'Berlin'}
CC = {}
for k, n in CITY.items():
    g = U[n]; g = max(g.geoms, key=lambda p: p.area) if hasattr(g, 'geoms') else g
    put('city_' + k, g, .0015, note=f'urban area {n}'); c = g.centroid; CC[k] = [round(c.x, 3), round(c.y, 3)]
# ---------- rivers (Natural Earth 10m Europe rivers + main rivers), stretches where they were borders ----------
from shapely.geometry import LineString, MultiLineString
from shapely.ops import linemerge
def river(src, name, clipbox=None):
    fs = [shape(f['geometry']) for f in json.load(open(NE + src))['features'] if f['geometry'] and f['properties'].get('name') == name]
    g = linemerge(unary_union(fs)) if len(fs) > 1 else fs[0]
    if clipbox: g = g.intersection(box(*clipbox))
    g = linemerge(g) if g.geom_type == 'MultiLineString' else g
    parts = [list(p.coords) for p in (g.geoms if hasattr(g, 'geoms') else [g])]
    joined = True                                   # chain pieces whose ends nearly touch (gaps in the source line work)
    while joined and len(parts) > 1:
        joined = False
        for i in range(len(parts)):
            for j in range(len(parts)):
                if i != j and LineString([parts[i][-1], parts[j][0]]).length < .02:
                    parts[i] = parts[i] + parts[j][1:]; parts.pop(j); joined = True; break
            if joined: break
    parts = sorted([LineString(p) for p in parts], key=lambda p: -p.length)
    if len(parts) > 1 and parts[1].length > .1: print('  note:', name, 'has', len(parts), 'pieces; using the longest', round(parts[0].length, 2), 'deg, next', round(parts[1].length, 2))
    return [[round(x, 4), round(y, 4)] for x, y in parts[0].simplify(.004).coords]
LN = D0.setdefault('lines', {})
EU, MAIN = 'ne_10m_rivers_europe.geojson', 'ne_10m_rivers_lake_centerlines.geojson'
LN['r_narew39'] = river(EU, 'Narew', (21.55, 53.0, 21.95, 53.4))
LN['r_bug39'] = river(MAIN, 'Bug', (21.9, 50.45, 24.4, 52.75)); LN['r_san39'] = river(EU, 'San', (21.9, 48.9, 23.2, 50.1))
LN['r_oder'] = river(MAIN, 'Oder'); LN['r_neisse'] = river(EU, 'Luzicka Nisa'); LN['r_vistula'] = river(MAIN, 'Vistula')
LN['r_wieprz'] = river(EU, 'Wieprz')
for k in ['r_narew39', 'r_bug39', 'r_san39', 'r_oder', 'r_neisse', 'r_vistula', 'r_wieprz']:
    R.append(f'{k:16s} {len(LN[k])} pts  {LN[k][0]} -> {LN[k][-1]}')
D0['zones'].update(Z); D0['cities'] = CC
json.dump(D0, open(B + '/data.json', 'w'))
open(here + '/zones_full_report.txt', 'w').write('\n'.join(R) + '\n'); print('\n'.join(R))
print('points', sum(len(r) for v in Z.values() for r in v), 'data.json', os.path.getsize(B + '/data.json'))

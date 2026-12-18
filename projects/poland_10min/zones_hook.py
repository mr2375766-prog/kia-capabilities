"""Hook v3 extra zones -> build/data.json: the old Commonwealth (hb 1715, the state before the partitions)
split by the 1914 empire borders (CShapes 2.0), i.e. who ruled the old Polish land at the end of the 123 years.
Replaces the old p95_* zones, which came from historical-basemaps 1800 and put Lublin and Bialystok on the wrong side."""
import json, os
from shapely.geometry import Polygon, MultiPolygon
from shapely.ops import unary_union
B = os.path.dirname(os.path.abspath(__file__)) + '/build'
D = json.load(open(B + '/data.json'))
Z = D['zones']
def geo(k): return unary_union([Polygon(r).buffer(0) for r in Z[k]])
def rings(g, tol=.012, minA=.02):
    g = g.simplify(tol)
    ps = [g] if isinstance(g, Polygon) else list(getattr(g, 'geoms', []))
    return [[[round(x, 4), round(y, 4)] for x, y in p.exterior.coords] for p in ps if isinstance(p, Polygon) and p.area > minA]
cw = geo('cw1715')
for k, e in (('ru', 'ru1914'), ('de', 'de1914'), ('at', 'ah1914')):
    g = cw.intersection(geo(e).buffer(.03))
    Z['p14_' + k] = rings(g)
    print('p14_' + k, round(g.area, 2), 'sq deg', len(Z['p14_' + k]), 'rings')
for k in ('p95_ru', 'p95_pr', 'p95_at'): Z.pop(k, None)
json.dump(D, open(B + '/data.json', 'w'))

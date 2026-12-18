"""Read CShapes 2.0 (country borders 1886-2019; Schvitz et al. 2022, J. Conflict Resolution) from the cshapes R package's
TopoJSON (GPL >= 2; credit it in the video description).  get('Poland', '1938-06-01') -> GeoJSON geometry valid on that date."""
import json, os
SRC = os.environ.get('CSHAPES', '/root/mapsrc/cshapes/cshapes_2_cow.topojson')
_T = None
def _topo():
    global _T
    if _T is None: _T = json.load(open(SRC))
    return _T
def _arc(i):
    a = _topo()['arcs'][i if i >= 0 else ~i]
    return a if i >= 0 else a[::-1]
def _ring(idx):
    pts = []
    for k, i in enumerate(idx):
        a = _arc(i); pts += a if k == 0 else a[1:]
    return pts
def _geom(g):
    if g['type'] == 'Polygon': return {'type': 'Polygon', 'coordinates': [_ring(r) for r in g['arcs']]}
    return {'type': 'MultiPolygon', 'coordinates': [[_ring(r) for r in p] for p in g['arcs']]}
def entries(name):
    return [g for g in _topo()['objects']['cshapes_2_cow']['geometries'] if g['properties']['country_name'] == name]
def get(name, date):
    for g in entries(name):
        p = g['properties']
        if p['start'] <= date <= p['end']: return _geom(g)
    raise KeyError(f'{name} not in CShapes on {date}')
if __name__ == '__main__':
    import sys
    for g in entries(sys.argv[1]): print(g['properties'])

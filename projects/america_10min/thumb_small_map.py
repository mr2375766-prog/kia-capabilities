# Map still for the "AMERICA WAS THIS SMALL?!" thumbnail: today's US lit with a white edge, the 13 states merged into one flag shape with a gold edge.
# usage: python3 thumb_small_map.py [camera JSON]   then: cd $THUMB_OUT/small && node render.js test 3   (needs shapely)
import json, os, sys
from shapely.geometry import Polygon
from shapely.ops import unary_union
TS = os.environ.get('THUMB_TS', 'build/america_full/ts'); d = os.environ.get('THUMB_OUT', 'build/thumb') + '/small'
os.makedirs(d, exist_ok=True)
for f in os.listdir(TS):
    if f.startswith('test_') or f in ('project.json', 'render_err.log', 'data.json'): continue
    if not os.path.lexists(f'{d}/{f}'): os.symlink(os.path.realpath(f'{TS}/{f}'), f'{d}/{f}')
D = json.load(open(f'{TS}/data.json')); Z = D['zones']
S13 = ['s13_' + s for s in 'NH MA RI CT NY NJ PA DE MD VA NC SC GA'.split()]
# one outline for the 13 states, so no state borders run through the flag
u = unary_union([Polygon(r).buffer(0).buffer(.03) for n in S13 for r in Z[n] if len(r) > 3]).buffer(-.03).simplify(.01)
Z['s13_all'] = [[[round(x, 3), round(y, 3)] for x, y in g.exterior.coords] for g in sorted(getattr(u, 'geoms', [u]), key=lambda g: -g.area) if g.area > .02]
lon, lat, dist, pitch, head = json.loads(sys.argv[1]) if len(sys.argv) > 1 else [-84, 39.8, 73, 74, 0]
P = json.load(open(f'{TS}/project.json')); P['duration'] = 30; P['grade'] = dict(P['grade'], cloud=0.0)
P['cam2'] = dict(start=dict(lon=lon, lat=lat, dist=dist, pitch=pitch, head=head), t0=0, drift0=[0, 0, 0, 0, 0], moves=[], punch=[], shake=[], follow=[])
P['scenes'] = [dict(type='spot', names=['us48'], t=[0, 30], dark=.74, color='#fff'),
               dict(type='zone2', names=['us48'], t=[0, 30], color='#ffffff', alpha=.13, flash=0, edge='rgba(255,255,255,.9)', width=3),
               dict(type='zflag', names=['s13_all'], flag='us', t=[0, 30], alpha=1.0),
               dict(type='zone2', names=['s13_all'], t=[0, 30], color='#ffd21e', alpha=0, flash=0, edge='#ffd21e', width=4)]
json.dump(D, open(f'{d}/data.json', 'w')); json.dump(P, open(f'{d}/project.json', 'w')); print('ok', d)

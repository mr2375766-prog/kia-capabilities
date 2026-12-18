# Thumbnail map stills: writes one render dir per variant (render with: node render.js test 3). usage: python3 thumb_maps.py [camera JSON]
import json, os, sys
TS = os.environ.get('THUMB_TS', 'build/america_full/ts'); OUT = os.environ.get('THUMB_OUT', 'build/thumb')  # still-render dirs, one per variant
base = json.load(open(f'{TS}/project.json'))
def zf(n, f, al=.95): return dict(type='zflag', names=n if isinstance(n, list) else [n], flag=f, t=[0, 30], alpha=al)
def cam(lon, lat, dist, pitch, head=0): return dict(start=dict(lon=lon, lat=lat, dist=dist, pitch=pitch, head=head), t0=0, drift0=[0, 0, 0, 0, 0], moves=[], punch=[], shake=[], follow=[])
PIECES = ['us1783', 'louisiana', 'florida', 'texas', 'oregon', 'cession', 'gadsden', 'texas_claim', 'wflorida', 'gila']
V = {}
c = json.loads(sys.argv[1]) if len(sys.argv) > 1 else {}
# 1: Napoleon + Louisiana in the French flag
V['v1'] = (cam(*c.get('v1', [-104, 38.5, 46, 66, 0])), [dict(type='spot', names=['louisiana'], t=[0, 30], dark=.5, color='#fff'),
           dict(type='zone2', names=['us48'], t=[0, 30], color='#ffffff', alpha=.05, flash=0, edge='#ffffff', width=2),
           zf('louisiana', 'fr')])
# 2: the jigsaw: every piece in the flag of whoever had it before
V['v2'] = (cam(*c.get('v2', [-108, 38, 62, 64, 0])), [dict(type='spot', names=PIECES, t=[0, 30], dark=.6, color='#fff'),
           zf('us1783', 'us'), zf('louisiana', 'fr'), zf(['florida', 'wflorida'], 'es'), zf(['texas', 'texas_claim'], 'tx'), zf('oregon', 'gb'), zf('cession', 'mx'), zf(['gadsden', 'gila'], 'mx')])
# 3: tiny 1783 strip vs the giant it became
V['v3'] = (cam(*c.get('v3', [-106, 38, 64, 62, 0])), [dict(type='spot', names=['us1783'], t=[0, 30], dark=.55, color='#fff'),
           dict(type='zone2', names=['louisiana', 'florida', 'texas', 'oregon', 'cession', 'gadsden', 'texas_claim', 'wflorida', 'gila'], t=[0, 30], color='#ffd21e', alpha=.10, flash=0, edge='#ffe27a', width=2.5),
           zf('us1783', 'us', 1.0),
           dict(type='carrow', **{'from': [-84, 37.5]}, to=[-117, 41.5], t=[0, 30], draw=.5, bend=.18, width=17)])
# pieces the 1803-1853 zones leave uncovered (Texas claim strip, West Florida, a Gila sliver): added so the jigsaw has no holes (needs shapely)
from shapely.geometry import Polygon
from shapely.ops import unary_union
D = json.load(open(f'{TS}/data.json')); Z = D['zones']; Pg = lambda n: Polygon(Z[n][0]).buffer(0)
US = Pg('us48'); gaps = US.difference(unary_union([Pg(n) for n in ['us1783', 'louisiana', 'florida', 'texas', 'oregon', 'cession', 'gadsden']]).buffer(0.05))
gs = sorted(getattr(gaps, 'geoms', [gaps]), key=lambda g: -g.area)
def ring(g):
    g = g.buffer(0.09).intersection(US.buffer(0.01)).simplify(0.02); g = max(getattr(g, 'geoms', [g]), key=lambda x: x.area)
    return [[round(x, 3), round(y, 3)] for x, y in g.exterior.coords]
Z.update({'texas_claim': [ring(gs[0])], 'wflorida': [ring(gs[1]), ring(gs[2])], 'gila': [ring(gs[3])]})
for k, (cm, sc) in V.items():
    d = f'{OUT}/{k}'; os.makedirs(d, exist_ok=True)
    for f in os.listdir(TS):
        if f.startswith('test_') or f in ('project.json', 'render_err.log', 'data.json'): continue
        if not os.path.lexists(f'{d}/{f}'): os.symlink(f'{TS}/{f}', f'{d}/{f}')
    P = dict(base); P['cam2'] = cm; P['scenes'] = sc; P['duration'] = 30
    P['grade'] = dict(base['grade'], cloud=0.0)
    json.dump(P, open(f'{d}/project.json', 'w')); json.dump(D, open(f'{d}/data.json', 'w'))
print('ok')

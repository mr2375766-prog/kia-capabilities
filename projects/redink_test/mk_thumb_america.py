"""REDRAWN America thumbnail, step 1: the map plate (no text).
Usage: python3 mk_thumb_america.py [LON] [DIST]  -> projects/redink_thumb_america/project.json
then:  python3 ../../engine/scripts/make.py redink_thumb_america clean 1.80
Scene: today's U.S. as a pale graphite hatch with a light edge, the 1783 strip as a red paper cut-out with a red-ink edge."""
import json, os, sys
here0 = os.path.dirname(os.path.abspath(__file__))
out = os.path.join(here0, '..', 'redink_thumb_america')
P = json.load(open(os.path.join(here0, '..', 'redink_america', 'project.json')))
LON = float(sys.argv[1]) if len(sys.argv) > 1 else -86.0
DIST = float(sys.argv[2]) if len(sys.argv) > 2 else 52.0
P['duration'] = 2.0
P['audio'] = {'vo': 'vo.wav', 'vo_start': 0, 'vo_gaps': [], 'auto_sfx': False, 'events': []}
P['mblur'] = False
LAT = float(sys.argv[3]) if len(sys.argv) > 3 else 41.5
P['cam2'] = {'start': {'lon': LON, 'lat': LAT, 'dist': DIST, 'pitch': 84, 'head': 0}, 'moves': []}
P['scenes'] = [
    {'type': 'paperfx', 't': [0, 3]},
    {'type': 'inkhatch', 't': [0, 3], 'names': ['us48'], 'dur': .1, 'alpha': .4, 'keep': True, 'color': '#c9ced6', 'ang': 38, 'sp': 13},
    {'type': 'inkline', 't': [0, 3], 'names': ['us48'], 'draw': .2, 'w': 3.2, 'nib': False, 'color': '#e8ebf0'},
    {'type': 'zone2', 't': [-1, 3], 'names': ['us1783'], 'color': '#ff3347', 'alpha': .5},
    {'type': 'inkhatch', 't': [0, 3], 'names': ['us1783'], 'dur': .1, 'alpha': .5, 'keep': True, 'sp': 11},
    {'type': 'inkline', 't': [0, 3], 'names': ['us1783'], 'draw': .2, 'w': 5.2, 'nib': False},
]
open(out + '/project.json', 'w').write(json.dumps(P))
print('wrote', out + '/project.json')

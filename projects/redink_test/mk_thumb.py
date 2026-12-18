"""REDRAWN Red Ink thumbnail, step 1: the map plate (no text). Usage: python3 mk_thumb.py light|dark
Writes projects/redink_thumb_<v>/project.json; then: python3 ../../engine/scripts/make.py redink_thumb_<v> clean 1.80
Scene: 1938 Poland left as a faint red scar, 1945 Poland as a paper cut-out with a red-ink edge, the pen finishing it."""
import json, os, sys
VAR = sys.argv[1] if len(sys.argv) > 1 else 'dark'
here0 = os.path.dirname(os.path.abspath(__file__))
srcv = here0 if VAR == 'light' else os.path.join(here0, '..', 'redink_' + VAR)
out = os.path.join(here0, '..', 'redink_thumb_' + ('test' if VAR == 'light' else VAR))
P = json.load(open(srcv + '/project.json'))
C45 = [19.40, 52.08]
D = json.load(open(os.path.join(here0, '..', 'poland_10min', 'build', 'data.json')))
PEN = max(D['zones']['pl45'], key=len)[300:400]
P['duration'] = 2.0
P['audio'] = {'vo': 'vo.wav', 'vo_start': 0, 'vo_gaps': [], 'auto_sfx': False, 'events': []}
P['mblur'] = False
LON = float(sys.argv[2]) if len(sys.argv) > 2 else 23.5
P['cam2'] = {'start': {'lon': LON, 'lat': 53.55, 'dist': 17.2, 'pitch': 84, 'head': 0}, 'moves': []}
S = [
    {'type': 'paperfx', 't': [0, 3]},
    {'type': 'inkhatch', 't': [0, 3], 'names': ['pl38'], 'dur': .1, 'alpha': .45, 'keep': True, 'color': '#c9ced6', 'ang': 38, 'sp': 11},
    {'type': 'paper', 't': [0, 3], 'names': ['pl45'], 'at': C45, 'off': [0, 0], 'mt': -10, 'fin': .01, 'fout': .1},
    {'type': 'inkline', 't': [0, 3], 'names': ['pl45'], 'draw': .2, 'w': 5.2, 'nib': False},
    # the pen finishing the new southern border (open path along the 1945 ring), nib lands near the Beskids
    {'type': 'inkline', 't': [0, 3], 'names': ['pl45'], 'draw': .2, 'w': 2.2, 'nib': False, 'color': '#ffffff'},
    # the old border on top of everything as a dashed scar
    {'type': 'inkline', 't': [0, 3], 'names': ['pl38'], 'draw': .2, 'start': .12, 'ghostAt': -5, 'w': 4.0, 'nib': False, 'color': '#e8ebf0'},
]
P['scenes'] = S
open(out + '/project.json', 'w').write(json.dumps(P))
print('wrote', out + '/project.json')

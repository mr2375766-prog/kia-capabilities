"""REDRAWN channel banner, step 1: a wide graphite map plate of Europe with Poland in red ink (no text).
Usage: python3 mk_banner.py LON LAT DIST ; then python3 ../../engine/scripts/make.py ../redink_banner clean 1.80"""
import json, os, sys
here0 = os.path.dirname(os.path.abspath(__file__))
P = json.load(open(os.path.join(here0, '..', 'redink_thumb_dark', 'project.json')))
lon, lat, dist = (float(x) for x in (sys.argv[1:4] if len(sys.argv) > 3 else (3.8, 52.0, 60)))
P['cam2'] = {'start': {'lon': lon, 'lat': lat, 'dist': dist, 'pitch': 84, 'head': 0}, 'moves': []}
P['scenes'] = [
    {'type': 'paperfx', 't': [0, 3]},
    {'type': 'inkhatch', 't': [0, 3], 'names': ['pl45'], 'dur': .1, 'alpha': .35, 'keep': True, 'ang': 38, 'sp': 7},
    {'type': 'inkline', 't': [0, 3], 'names': ['pl45'], 'draw': .2, 'w': 3.4, 'nib': False},
    {'type': 'inkline', 't': [0, 3], 'names': ['pl38'], 'draw': .2, 'start': .12, 'ghostAt': -5, 'w': 2.6, 'nib': False, 'color': '#e8ebf0'},
]
out = os.path.join(here0, '..', 'redink_banner', 'project.json')
open(out, 'w').write(json.dumps(P)); print('wrote', out)

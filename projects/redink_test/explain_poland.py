"""Poland Red Ink - "explain more than the map" pass (user review, 19 Dec 2026, v2 -> v3).
People panels (folk): who lived in the Commonwealth, the 1931 languages, the war dead (1 figure = 1 million);
archival photos for the Soviet invasion and the 1945 expulsions. Runs fix_poland.py first.
Facts: 1931 census mother tongue - Polish 68.9 %, Ukrainian+Ruthenian 13.9 %, Yiddish+Hebrew 8.7 %, Belarusian 3.1 %, German 2.3 %
(of 30 figures: 21 / 4 / 3 / 1 / 1); Poland 1939 about 35 million people; 5-6 million citizens killed, about 3 million of them Jews."""
import json, os, subprocess
HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.abspath(HERE + '/../redink_full')
subprocess.run(['python3', HERE + '/fix_poland.py'], check=True, stdout=subprocess.DEVNULL)
P = json.load(open(OUT + '/project.json'))
INK, PAPER, STEEL, SEPIA, LAV, SAGE = '#ff3347', '#e6e1d6', '#8fa3c2', '#c4ad86', '#b3aec2', '#9fb7a0'


def tt(s): return s['t'] if isinstance(s['t'], list) else [s['t'], s['t']]


def clear(a, b, types):                        # drop centre text that would sit under a panel
    P['scenes'] = [s for s in P['scenes'] if not (s['type'] in types and tt(s)[0] < b and tt(s)[1] > a)]


clear(434.0, 443.5, {'title'})
add = [
    {'type': 'folk', 't': [75.3, 85.3], 'title': 'ABOUT 12 MILLION PEOPLE', 'fsize': 120, 'gy': 40, 'h': 560,
     'groups': [{'n': 3, 'label': 'POLES', 'say': 'Dzień dobry!', 'color': INK, 't': 78.1},
                {'n': 3, 'label': 'LITHUANIANS', 'lsize': 32, 'say': 'Laba diena!', 'color': STEEL, 't': 78.8},
                {'n': 3, 'label': 'RUTHENIANS', 'lsize': 32, 'say': 'Dobryi den!', 'color': SAGE, 't': 79.9},
                {'n': 3, 'label': 'JEWS', 'say': 'Gut morgn!', 'color': PAPER, 't': 80.9},
                {'n': 3, 'label': 'GERMANS', 'say': 'Guten Tag!', 'color': SEPIA, 't': 81.5}],
     'notes': [{'t': 82.6, 'text': 'ONE COUNTRY · MANY LANGUAGES', 'size': 34, 'color': '#9aa0a8'}]},
    {'type': 'folk', 't': [357.8, 365.3], 'title': 'POLAND, 1931: LANGUAGE AT HOME', 'fsize': 78, 'tsize': 50, 'gy': 30, 'h': 640,
     'groups': [{'n': 21, 'cols': 6, 'fs': 58, 'label': 'POLISH', 'say': 'Dzień dobry!', 'color': INK, 't': 358.1, 'step': .03},
                {'n': 4, 'cols': 4, 'label': 'UKRAINIAN', 'say': 'Dobryi den!', 'color': SAGE, 't': 361.4},
                {'n': 3, 'cols': 3, 'label': 'YIDDISH', 'say': 'Gut morgn!', 'color': PAPER, 't': 362.3},
                {'n': 1, 'label': 'BELARUSIAN', 'say': 'Dobry dzień!', 'color': STEEL, 't': 362.9},
                {'n': 1, 'label': 'GERMAN', 'say': 'Guten Tag!', 'color': SEPIA, 't': 363.9}],
     'notes': [{'t': 359.0, 'text': '1931 CENSUS · 1 FIGURE ≈ 1 IN 30 PEOPLE', 'size': 30, 'color': '#9aa0a8'}]},
    {'type': 'folk', 't': [434.3, 443.3], 'title': 'POLAND IN 1939: ABOUT 35 MILLION PEOPLE', 'fsize': 96, 'tsize': 50, 'gy': -30, 'h': 680,
     'groups': [{'n': 35, 'cols': 12, 'color': PAPER, 't': 434.5, 'step': .025, 'glyphs': ['person', 'woman', 'man', 'elderly_woman', 'boy', 'person', 'girl']}],
     'ev': [{'t': 437.8, 'g': 0, 'i0': 29, 'i1': 34, 'style': 'hollow', 'color': '#8a8f98'},
            {'t': 440.7, 'g': 0, 'i0': 29, 'i1': 31, 'style': 'hollow', 'color': INK}],
     'notes': [{'t': 437.8, 'text': '5–6 MILLION KILLED IN THE WAR', 'size': 40, 'color': '#ffffff'},
               {'t': 440.7, 'text': 'ABOUT HALF: JEWS, MURDERED IN THE HOLOCAUST', 'size': 40, 'color': INK},
               {'t': 434.8, 'text': '1 FIGURE = 1 MILLION PEOPLE', 'size': 28, 'color': '#9aa0a8'}]},
    {'type': 'kb', 't': [386.8, 389.9], 'img': 'archive/soviet1939.jpg', 'r0': [0, .02, 1.0], 'r1': [.1, .1, .82],
     'caption': 'SOVIET SOLDIERS IN EASTERN POLAND, 1939', 'credit': 'IMPERIAL WAR MUSEUM HU 106238 · PUBLIC DOMAIN', 'fout': .3, 'flash': False},
    {'type': 'photo', 't': [525.7, 529.5], 'img': 'archive/refugees1945.jpg', 'crop': [0, 0, 1, 1], 'xy': [1450, 330], 'w': 520, 'rot': 3,
     'caption': 'GERMAN REFUGEES, 1945', 'csize': 32, 'pin': True, 'from': 170},
]
P['scenes'] += add
# appended last: the panels sit above the map, vignette and counter
json.dump(P, open(OUT + '/project.json', 'w'))
print('explain scenes added', len(add))

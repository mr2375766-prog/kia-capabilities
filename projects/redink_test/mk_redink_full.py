"""REDRAWN "The Country That Moved" - full video in the channel's own dark Red Ink look (chosen by the user, 18 Dec 2026).

0-52 s: the Red Ink hook (mk_redink.py dark). 52 s-end: the approved Poland v2 story timeline (poland_10min/mk_full.py),
re-inked: Poland is the only strong colour (red ink), the other powers are muted graphite / steel / sepia, the pen
draws Poland's borders as they appear and each old border is left behind as a faint scar, gold accents become red
ink, the REDRAWN counter ticks at every redraw, paper sheet overlay over everything.
usage: python3 mk_redink_full.py     -> projects/redink_full/{project.json, music.json}, build/ prepared"""
import json, os, re, shutil, subprocess, glob

HERE = os.path.dirname(os.path.abspath(__file__))
PRJ = os.path.abspath(os.path.join(HERE, '..'))
POL = PRJ + '/poland_10min'
OUT = PRJ + '/redink_full'
B = OUT + '/build'
subprocess.run(['python3', POL + '/mk_full.py'], check=True, stdout=subprocess.DEVNULL)
subprocess.run(['python3', HERE + '/mk_redink.py', 'dark'], check=True, stdout=subprocess.DEVNULL)
F = json.load(open(POL + '/project.json'))
FM = json.load(open(POL + '/music_full.json'))
R = json.load(open(PRJ + '/redink_dark/project.json'))
RM = json.load(open(PRJ + '/redink_dark/music.json'))
WF = json.load(open(POL + '/words_full.json'))
DUR = WF['duration']
CUT = 51.2                                  # hook / body boundary (the title starts at 51.45)
INK, GR = '#ff3347', '#d5d9df'
RGL = 'rgba(255,51,71,.6)'

# ---------------- palette: one strong colour (Poland = red ink), everything else muted --------------------------
PAL = {'#c4283b': INK, '#c8102e': INK, '#dc143c': INK,
       '#2f6db5': '#7f93b2',      # Russia: cold steel
       '#8a6bd1': '#a7a3b4', '#5b6573': '#9aa0a8',  # Prussia / Germany: graphite
       '#d9a21b': '#b9a27c',      # Austria: sepia
       '#7d2621': '#5d6169',      # Soviet Union: dark graphite (red is kept for Poland)
       '#d4af37': INK, '#ffd21e': INK, '#ffe600': INK, 'gold': INK}
POLAND = re.compile(r'^(pl|cw|p1783|p72_|pl_|duchy|kp|nm_pl|city_)')


def recolor(o):
    if isinstance(o, dict):
        return {k: recolor(v) for k, v in o.items()}
    if isinstance(o, list):
        return [recolor(v) for v in o]
    if isinstance(o, str) and o.lower() in PAL:
        return PAL[o.lower()]
    return o


def tt(s): return s['t'] if isinstance(s['t'], list) else [s['t'], s['t']]


# ---------------- text diet (user, 18 Dec 2026): text only on the main points; flags, icons, stamps and photos carry the rest
def label(s):
    for k in ('text', 'label', 'tag', 'part'):
        if s.get(k): return str(s[k])
    if s.get('lines'): return s['lines'][0][0]
    if s.get('rows'): return str(s['rows'][0][0])
    return ''


ROLL_KEEP = {'UNION OF LUBLIN', 'FIRST PARTITION', 'SECOND PARTITION', 'THIRD PARTITION', 'CONGRESS OF VIENNA', '11 NOVEMBER',
             '1 SEPTEMBER', '17 SEPTEMBER', 'YALTA', 'BORDER TREATY'}
DROP = {'maptext': {'PISA', 'NAREW', 'BUG', 'SAN', 'UKRAINIANS', 'JEWS', 'BELARUSIANS', 'GERMANS', 'EAST PRUSSIA', 'GERMANY'},
        'leader': {'MOSCOW', 'DUCHY OF WARSAW', 'CONGRESS OF VIENNA', 'PEACE OF RIGA', 'YALTA', 'POTSDAM', 'EAST PRUSSIA'},
        'ntext': {'VISTULA', 'SECOND IN THE WORLD, AFTER THE USA', 'POLAND', 'AN INSULT', 'AN EXCUSE FOR WAR'},
        'count': {'POLAND AGAIN', 'POLAND TODAY'},
        'title': {'12 MILLION', 'LESS THAN'},
        'rtag': {'SPOKE ANOTHER LANGUAGE', 'MUCH LESS'},
        'stamp': {'PROVISIONAL'},
        'scrawl': {'one bribe, one noble… no law', 'Rejtan'},
        'xcard': {'VETO', 'PASSPORT'},
        'donut': {'RUSSIA', 'PRUSSIA', 'AUSTRIA'},
        'pills': None}


def keep_text(s):
    t, l = s['type'], label(s)
    if t == 'roll': return l in ROLL_KEEP
    if t in DROP: return DROP[t] is not None and l not in DROP[t]
    return True


body, extra = [], []
inked = {}                                   # zone -> end time of the pen line already on it
for s in F['scenes']:
    a, b = tt(s)
    if a < CUT or s['type'] == 'grade' or not keep_text(s):
        continue
    if s['type'] in ('fchip', 'icon'):            # flags and icons stay as stickers, without their caption
        for k in ('text', 'sub', 'label'): s.pop(k, None)
    if s['type'] == 'stamp':                      # REDRAWN rubber stamp
        s = {'type': 'inkstamp', 't': s['t'], 'text': s['text'], 'xy': s.get('xy', [1310, 620]), 'size': s.get('size', 110), 'rot': -7}
    names = [n for n in (s.get('names') or []) if isinstance(n, str)]
    pol = bool(names) and all(POLAND.match(n) for n in names) and not any(n.startswith('city_') for n in names)
    city = any(n.startswith('city_') for n in names)
    if s['type'] in ('zfill', 'gfill'):
        if (s.get('alpha') == 0 or s.get('alpha') == 0.0) and s['type'] == 'zfill':
            # outline-only: the pen draws it (Poland in ink, others in graphite)
            col = INK if pol else GR
            extra.append({'type': 'inkline', 't': [a, b], 'names': names, 'all': True, 'draw': min(1.1, max(.5, (b - a) * .4)),
                          'w': 4.2 if pol else 2.6, 'color': col, 'nib': pol and b - a > 2.2, 'nsize': 60, 'fout': s.get('fout', .4)})
            continue
        s = recolor(s)
        if city:                               # a named city: pale paper fill, red-ink outline
            s.update(color='#f2efe8', alpha=.42, edge=INK, ew=2.6, glow=3)
            extra.append({'type': 'inkcircle', 't': [a, b], 'lonlat': None, 'zone': names[0]})
        elif pol:
            s['alpha'] = round(min(s.get('alpha', .55) or .55, .4), 2)
            s['edge'] = INK; s['glow'] = 3
            if b - a > 2.5:
                extra.append({'type': 'inkhatch', 't': [a, b], 'names': names, 'dur': .8, 'sp': 13, 'alpha': .35, 'wash': .04,
                              'fout': s.get('fout', .4)})
        else:
            s['alpha'] = round(min(s.get('alpha', .5) or .5, .5), 2)
            if s.get('edge') == '#ffffff': s['edge'] = GR
            s['glow'] = min(s.get('glow', 0) or 0, 3)
        if pol and b - a > 2.5:
            for n in names:
                if inked.get(n, -1) < a:
                    extra.append({'type': 'inkline', 't': [a, min(DUR, b + 6)], 'names': [n], 'draw': 1.2, 'w': 4.2, 'nsize': 64,
                                  'nib': b - a > 4, 'ghostAt': b - .2, 'fout': .6})
                    inked[n] = b + 6
        body.append(s)
        continue
    if s['type'] == 'zflag2':
        s = recolor(s)
        s['alpha'] = round((s.get('alpha') or .74) * (.5 if pol else .62), 2)
        if pol and b - a > 2.5:
            for n in names:
                if inked.get(n, -1) < a:
                    extra.append({'type': 'inkline', 't': [a, min(DUR, b + 6)], 'names': [n], 'draw': 1.2, 'w': 4.2, 'nsize': 64,
                                  'nib': b - a > 4, 'ghostAt': b - .2, 'fout': .6})
                    inked[n] = b + 6
        body.append(s)
        continue
    s = recolor(s)
    if s['type'] == 'ntext':
        s.setdefault('glow', INK)
        if s.get('glow') == INK and s.get('subColor') is None: s['subColor'] = '#ffffff'
    if s['type'] == 'title':
        for l in s['lines']:
            if len(l) > 2 and l[2] == INK:
                while len(l) < 4: l.append(900)
                if len(l) < 5: l.append(RGL)
    if s['type'] in ('roll', 'rtag', 'ccard', 'leader', 'count', 'donut', 'citybadge', 'xcard', 'pills', 'title'):
        if 'accent' not in s and s['type'] in ('roll', 'ccard'): s['accent'] = INK
        if 'bar' in s and s['bar'] in (INK, None): s['bar'] = INK
    body.append(s)

# city circles: the pen loops round every highlighted city (zone centre from data.json)
D = json.load(open(POL + '/build/data.json'))


def zc(n):
    pts = [p for r in D['zones'][n] for p in r]
    xs, ys = [p[0] for p in pts], [p[1] for p in pts]
    return [round((min(xs) + max(xs)) / 2, 3), round((min(ys) + max(ys)) / 2, 3)]


for i, e in enumerate(extra):
    if e['type'] == 'inkcircle':
        e['lonlat'] = zc(e.pop('zone'))
        e.update(r=46, draw=.45, seed=i % 7, lw=4)

# REDRAWN counter for the story: ticks at every redraw of Poland's map
YRS = ['1569', '1772', '1793', '1795', '1807', '1815', '1918', '1939', '1945']
W = WF['words']
keys, n = [[55.0, 0]], 0
seen = set()
for w in W:
    y = re.sub(r'\D', '', w['w'])
    if w['t'] > 55 and y in YRS and y not in seen and not (y == '1945' and w['t'] < 450) and not (y == '1918' and w['t'] < 300):
        seen.add(y); n += 1; keys.append([round(w['t'] + .3, 2), n])
extra.append({'type': 'rcount', 't': [55.0, DUR - 6.0], 'keys': keys})
extra.append({'type': 'paperfx', 't': [CUT - .5, DUR + 1]})

# ---------------- hook: Red Ink scenes, closed before the title -------------------------------------------------
hook = []
for s in R['scenes']:
    a, b = tt(s)
    if s['type'] == 'paperfx':
        s['t'] = [0, CUT - .3]
    elif isinstance(s['t'], list) and b >= 51.99:
        s['t'][1] = 51.85
    hook.append(s)

LAYER = {'zflag2': 0, 'zfill': 0, 'gfill': 0, 'ghost': 0, 'inkhatch': .5, 'spot': 1, 'pline': 1, 'route2': 1, 'flow': 1, 'crowd': 1,
         'shift': 1, 'maptext': 1, 'swords': 1, 'crack': 1, 'silo': 1, 'inkline': 1.2, 'inkcircle': 1.5, 'paper': 2, 'xmark': 2.2,
         'carrow': 2, 'leader': 2, 'icon': 2, 'citybadge': 2, 'fchip': 2, 'rename': 2, 'mapswap': 2, 'ruler': 2.5, 'bartext': 2.5,
         'kb': 2.9, 'bigyear': 3, 'title': 3, 'nslam': 3, 'count': 3, 'pills': 3, 'stamp': 3, 'inkstamp': 3, 'rtag': 3, 'xcard': 3,
         'ptile': 3, 'ntext': 3, 'roll': 3, 'plate': 3, 'donut': 3, 'paperfx': 3.5, 'photo': 4, 'flapcard': 4, 'portrait': 4,
         'scrawl': 4, 'ccard': 4.5, 'rcount': 5, 'vignette': 5, 'flash': 5, 'endcard': 6}
scenes = hook + body + extra
scenes.sort(key=lambda s: LAYER.get(s['type'], 2))

P = R
P['scenes'] = scenes
P['duration'] = DUR
P['title'] = 'The Country That Moved'
P['look'] = dict(P['look'], acc2='#e6e1d6')
Fc, Rc = F['cam2'], R['cam2']
P['cam2'] = {'start': Rc['start'],
             'moves': [m for m in Rc['moves'] if m['t'] < CUT] + [m for m in Fc['moves'] if m['t'] >= CUT],
             'punch': [p for p in Rc['punch'] if p[0] < CUT] + [p for p in Fc['punch'] if p[0] >= CUT],
             'shake': [p for p in Rc['shake'] if p[0] < CUT] + [p for p in Fc['shake'] if p[0] >= CUT and p[1] <= .012],
             'follow': [f for f in Rc['follow'] if f['a'] < CUT] + [f for f in Fc['follow'] if f['a'] >= CUT]}
# no stretch over ~5 s without a camera move (the body already has auto pushes; the hook keeps its own)
P['flagImages'] = sorted(set(F.get('flagImages', []) + R.get('flagImages', [])))
inked_ev = [{'sfx': 'quill', 't': round(e['t'][0] + .05, 3), 'gain': -10, 'align': 'start'} for e in extra if e['type'] == 'inkline' and e.get('nib')]
tick_ev = [{'sfx': 'stamp', 't': round(k[0] - .02, 3), 'gain': -12, 'align': 'start'} for k in keys[1:]]
P['audio'] = {'vo': 'vo_full.wav', 'vo_start': 0.0, 'vo_gaps': [], 'auto_sfx': False,
              'events': [e for e in R['audio']['events'] if e['t'] < CUT] + [e for e in F['audio']['events'] if e['t'] >= CUT] + inked_ev + tick_ev,
              'vofx': [v for v in R['audio'].get('vofx', []) if v['t'] < CUT] + [v for v in F['audio'].get('vofx', []) if v['t'] >= CUT]}
os.makedirs(B, exist_ok=True)
json.dump(P, open(OUT + '/project.json', 'w'))
hs = RM['sections']
hs[-1]['b'] = 56.0; hs[-1]['xf'] = 2.0
music = dict(FM, sections=hs + [x for x in FM['sections'] if x['a'] >= 54.0])
json.dump(music, open(OUT + '/music.json', 'w'), indent=1)

# ---------------- build folder: Red Ink textures + everything the story loads ------------------------------------
TEX = {'real.jpg', 'dark.jpg', 'mask.png', 'height.png', 'sea.png', 'clouds.png', 'earth_day_4096.jpg'}
if not os.path.exists(B + '/real.jpg'):
    for f in glob.glob(PRJ + '/redink_dark/build/*'):
        n = os.path.basename(f)
        if n.startswith(('seg_', 'test_', 'clean_')) or n.endswith(('.log', '.mp4')): continue
        (shutil.copytree(f, B + '/' + n, dirs_exist_ok=True) if os.path.isdir(f) else shutil.copy(f, B))
for f in glob.glob(POL + '/build/*'):
    n = os.path.basename(f)
    if n in TEX or n.startswith(('seg_', 'test_', 'clean_')) or n.endswith(('.log', '.mp4', '.json', '.html', '.js')): continue
    if os.path.isdir(f): shutil.copytree(f, B + '/' + n, dirs_exist_ok=True)
    elif not os.path.exists(B + '/' + n) or n.endswith(('.wav', '.jpg', '.png')): shutil.copy(f, B)
shutil.copy(POL + '/build/data.json', B)
if not os.path.exists(OUT + '/sfx'): os.symlink('../poland_10min/sfx', OUT + '/sfx')
print('scenes', len(scenes), '(hook', len(hook), 'body', len(body), 'ink', len(extra), ') counter', keys, 'duration', DUR)

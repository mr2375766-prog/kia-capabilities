"""America Red Ink - the same review fixes as Poland (user, 19 Dec 2026), applied on top of mk_redink_america.py:
0. the opening globe is in natural colour (done in mk_redink_america.py) and the map is the per-country dark texture
   (engine/scripts/redink_tex.py --countries, built once into build/real.jpg);
1. chapter cards: PART ONE full card, later parts as the lower-left panel;
2. people and wars explained with archival pictures and our own animation (people panel, moving crowds);
3. a named country gets its flag (period-correct territory) at every mention, a named city its ink circle;
4. no long voice silence at the chapter markers (pause shortened; picture, sound, music and camera follow);
5. the camera never holds still: a gentle move wherever nothing moves for more than ~3.6 s;
6. centre text never overlaps other centre text; panels never sit on top of other text.
Facts (checked): Texas 1834 - about 30,000 Anglo-American settlers vs about 7,800 Mexican-born Tejanos (Texas Revolution,
Wikipedia, citing Manchaca / Edmondson); 1830s Indian removal - about 60,000 people of the Cherokee, Muscogee (Creek),
Seminole, Chickasaw and Choctaw nations forced west to Indian Territory (Trail of Tears); Chief Joseph led the Nez Perce,
forced from their homeland in 1877; the Alaska check: U.S. Treasury warrant for $7,200,000, 1 August 1868.
usage: python3 fix_america.py   (runs mk_redink_america.py first; writes redink_america/project.json, music.json, build/vo_tight.wav)"""
import json, os, re, subprocess
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
PRJ = os.path.abspath(os.path.join(HERE, '..'))
AM, OUT = PRJ + '/america_10min', PRJ + '/redink_america'
B = OUT + '/build'
subprocess.run(['python3', HERE + '/mk_redink_america.py'], check=True, stdout=subprocess.DEVNULL)
P = json.load(open(OUT + '/project.json'))
M = json.load(open(OUT + '/music.json'))
EV = json.load(open(B + '/sfx_events.json'))
RAW = json.load(open(AM + '/words.json'))
CHAP = [w['t'] for w in RAW if w['w'] == '#SEC']
WORDS = [dict(w) for w in RAW if w['w'] != '#SEC' and not w['w'].endswith(']')]
DUR0 = P['duration']
INK, PAPER, STEEL, SEPIA, SAGE = '#ff3347', '#e6e1d6', '#8fa3c2', '#c4ad86', '#9fb7a0'
SR = 44100
HOOK = 47.0


def tt(s): return s['t'] if isinstance(s['t'], list) else [s['t'], s['t']]


def key(w): return re.sub(r"[^\w']", '', w['w'].lower())


def wt(word, near, after=True):                    # time of a spoken word near a given time
    c = [w for w in WORDS if key(w) == word and abs(w['t'] - near) < 4]
    return min(c, key=lambda w: abs(w['t'] - near))['t'] if c else near


def drop(a, b, pred):
    P['scenes'] = [s for s in P['scenes'] if not (pred(s) and tt(s)[0] < b and tt(s)[1] > a)]


def trim(a, b, pred, end):
    for s in P['scenes']:
        if pred(s) and tt(s)[0] < b and tt(s)[1] > a and isinstance(s['t'], list): s['t'] = [tt(s)[0], max(tt(s)[0] + .5, end)]


# ---------------- 1. chapter cards --------------------------------------------------------------------------------
PARTS = [('THE STARTING LINE', '1783'), ('THE LOUISIANA PURCHASE', '1800 – 1803'), ('FLORIDA', '1810 – 1819'),
         ('TEXAS', '1821 – 1845'), ('MANIFEST DESTINY', '1840s'), ('OREGON', '1846'), ('WAR WITH MEXICO', '1846 – 1848'),
         ('THE LAST STRIP', '1853'), ('FILLING THE MAP', '1850s – 1890s'), ('ALASKA', '1867'), ('HAWAII', '1893 – 1959'),
         ('THE WHOLE MAP', '1783 – 1959')]
NUM = ['ONE', 'TWO', 'THREE', 'FOUR', 'FIVE', 'SIX', 'SEVEN', 'EIGHT', 'NINE', 'TEN', 'ELEVEN', 'TWELVE']
cards = []
for i, ((name, yrs), c) in enumerate(zip(PARTS, CHAP[1:])):
    if i == 0:
        cards.append({'type': 'ccard', 't': [c - .55, c + 3.1], 'part': 'PART ONE', 'text': name, 'sub': yrs, 'accent': INK})
    else:
        cards.append({'type': 'ccard', 't': [c - .3, c + 3.7], 'part': 'PART ' + NUM[i], 'text': name, 'sub': yrs, 'corner': True,
                      'fin': .5, 'fout': .6, 'accent': INK})
# the full card covers the screen: the first date tag of part one waits for it
for s in P['scenes']:
    if s['type'] == 'rtag' and 47 < tt(s)[0] < 48.5: s['t'] = [cards[0]['t'][1] - .1, tt(s)[1] + 1.6]
# lower-left panel: no lower-third may sit under it
for c in cards[1:]:
    drop(c['t'][0], c['t'][1], lambda s: s['type'] == 'lower3')
P['scenes'] += cards

# ---------------- 2. explain: archival pictures, people panel, crowds -----------------------------------------------
t_haiti = wt('haiti', 116.6)
trim(t_haiti - .4, 121, lambda s: s['type'] == 'portrait' and s.get('name') == 'NAPOLEON', t_haiti - .4)
drop(t_haiti, 120.7, lambda s: s['type'] == 'icon')
trim(216, 222.4, lambda s: s['type'] == 'maptext' and s.get('text') == 'TEXAS', 217.0)
drop(217.0, 224.6, lambda s: s['type'] == 'icon' and s.get('xy'))
drop(232.5, 236.2, lambda s: s['type'] == 'leader' and s.get('text') == 'THE ALAMO')
t_alamo, t_jac = wt('alamo', 233.1), wt('jacinto', 234.8)
EX = [
    # Haiti: the revolt that broke Napoleon's army
    {'type': 'kb', 't': [t_haiti - .4, 120.6], 'img': 'archive/haiti1802.jpg', 'r0': [0, .04, 1.0], 'r1': [.12, .1, .84],
     'caption': 'HAITI, 1802: THE REVOLT THAT BROKE NAPOLEON\'S ARMY', 'credit': 'JANUARY SUCHODOLSKI, 1845 · PUBLIC DOMAIN', 'fout': .35, 'flash': False},
    # Texas 1834: people panel (1 figure = 1,000 people)
    {'type': 'folk', 't': [217.0, 224.7], 'title': 'TEXAS, 1834', 'fsize': 64, 'tsize': 60, 'gy': 30, 'h': 600,
     'groups': [{'n': 30, 'cols': 10, 'fs': 64, 'label': 'AMERICAN SETTLERS', 'lsize': 34, 'say': 'Howdy!', 'color': INK, 't': 217.3, 'step': .03},
                {'n': 8, 'cols': 4, 'label': 'TEJANOS', 'lsize': 34, 'say': '¡Buenos días!', 'color': SAGE, 't': 219.6}],
     'notes': [{'t': 217.6, 'text': '1 FIGURE ≈ 1,000 PEOPLE', 'size': 28, 'color': '#9aa0a8'},
               {'t': 221.4, 'text': 'ABOUT 4 AMERICANS FOR EVERY MEXICAN', 'size': 40, 'color': '#ffffff'}]},
    # the Alamo
    {'type': 'kb', 't': [t_alamo - .5, t_jac + .5], 'img': 'archive/alamo.jpg', 'r0': [0, .05, 1.0], 'r1': [.18, .2, .8],
     'caption': 'THE FALL OF THE ALAMO, 1836', 'credit': 'ROBERT J. ONDERDONK, 1903 · PUBLIC DOMAIN', 'fout': .3, 'flash': False},
    # San Jacinto: swords on the battlefield
    {'type': 'inkcircle', 't': [t_jac + .5, 238.4], 'lonlat': [-95.09, 29.75], 'r': 54, 'draw': .45, 'seed': 5},
    # the war reaches Mexico City
    {'type': 'photo', 't': [wt('mexico', 343.7) - .4, 346.0], 'img': 'archive/chapultepec.jpg', 'crop': [0, 0, 1, 1], 'xy': [1440, 400],
     'w': 540, 'rot': 3, 'caption': 'CHAPULTEPEC, 1847', 'csize': 32, 'pin': True, 'from': 170},
    # gold
    {'type': 'photo', 't': [wt('california', 378.8) - 1.6, 380.5], 'img': 'archive/sutters_mill.jpg', 'crop': [.08, .07, .92, .86],
     'xy': [520, 430], 'w': 470, 'rot': -3, 'caption': "SUTTER'S MILL, 1850", 'csize': 32, 'pin': True, 'from': -170},
    # settlers and the Gold Rush: our own animation, people walking west
    {'type': 'crowd', 't': [wt('california', 420.8) - 3.6, 421.7], 'size': 40, 'gap': .14, 'speed': .5,
     'groups': [{'color': PAPER, 'label': {'text': 'ABOUT 300,000 PEOPLE', 'll': [-113.5, 43.2]},
                 'paths': [[[-90.2, 38.6], [-121.5, 38.6], .1], [[-94.6, 39.1], [-122.4, 37.8], -.08], [[-87.6, 41.9], [-120.9, 39.4], .12]]}]},
    # the last spike, 1869
    {'type': 'kb', 't': [439.9, 443.3], 'img': 'archive/last_spike.jpg', 'r0': [.02, .06, .96], 'r1': [.12, .14, .8],
     'caption': 'THE LAST SPIKE, PROMONTORY, UTAH, 1869', 'credit': 'ANDREW J. RUSSELL · PUBLIC DOMAIN', 'fout': .3, 'flash': False},
    # forced removals: our own animation of the 1830s removals to Indian Territory
    {'type': 'crowd', 't': [454.7, 458.1], 'size': 38, 'gap': .12, 'speed': .55,
     'groups': [{'color': SEPIA, 'label': {'text': 'FORCED WEST: ~60,000 PEOPLE, 1830s', 'll': [-90, 39.4]},
                 'paths': [[[-84.4, 34.6], [-95.4, 35.9], .14], [[-86.3, 32.4], [-96.0, 35.2], -.1], [[-89.4, 33.0], [-96.6, 34.4], .08],
                           [[-82.3, 28.6], [-95.0, 35.0], -.16]]}]},
    {'type': 'photo', 't': [462.6, 466.4], 'img': 'archive/chief_joseph.jpg', 'crop': [.04, .02, .96, .64], 'xy': [1500, 610], 'w': 430,
     'rot': 3, 'caption': 'CHIEF JOSEPH, NEZ PERCE', 'csize': 25, 'pin': True, 'from': 170},
    # the Alaska check
    {'type': 'photo', 't': [496.0, 500.4], 'img': 'archive/alaska_check.jpg', 'crop': [0, 0, 1, 1], 'xy': [560, 470], 'w': 560,
     'rot': -2.5, 'caption': 'THE ALASKA CHECK, 1868', 'csize': 32, 'pin': True, 'from': -170},
]
drop(454.7, 458.1, lambda s: s['type'] == 'carrow' and s.get('screen'))
drop(439.9, 443.3, lambda s: s['type'] == 'leader')
P['scenes'] += EX

# ---------------- 3. flags at every country mention, circles at every city mention ---------------------------------
def active(t, pred): return [s for s in P['scenes'] if tt(s)[0] - .05 <= t <= tt(s)[1] and pred(s)]


COUNTRY = {    # word -> (flag, [(zone, from, to)])  (original timeline)
    'britain': ('gb', [('canada', 47, 472.6), ('canada', 472.6, 520)]),
    'spain': ('es', [('florida', 47, 205), ('mexico1821', 205, 212)]),
    'france': ('fr', [('louisiana', 96, 140)]),
    'mexico': ('mx', [('mexico1821', 205, 352.8), ('mexico', 352.8, 553)]),
    'russia': ('ru', [('alaska', 470, 500)]),
    'canada': ('gb', [('canada', 47, 520)]),
}
ALIAS = {'british': 'britain', 'spanish': 'spain', 'french': 'france', 'mexican': 'mexico', 'mexicans': 'mexico', "mexico's": 'mexico',
         "britain's": 'britain', "russia's": 'russia', 'russian': 'russia'}
CITY = {'orleans': [-90.07, 29.95], 'washington': [-77.04, 38.9], 'jacinto': None, 'alamo': None}
add, log = [], []
for w in WORDS:
    if w['t'] < HOOK or w['t'] > 553: continue
    k = ALIAS.get(key(w), key(w)); t = w['t']
    if k in COUNTRY:
        fl, zs = COUNTRY[k]
        if k == 'canada' and t > 300: fl = 'ca' if t < 330 else 'gb'
        if k == 'spain' and t >= 205: fl = 'es'
        z = [z for z, a, b in zs if a <= t < b]
        if not z: log.append(('no zone', k, round(t, 1))); continue
        if active(t, lambda s: s['type'] in ('zflag', 'zflag2') and s.get('flag') == fl and z[0] in s.get('names', [])) or \
           active(t, lambda s: s['type'] == 'zflag' and isinstance(s.get('to'), dict) and s['to'].get('flag') == fl and z[0] in s['names']) or \
           any(x.get('flag') == fl and x['t'][0] - .05 <= t <= x['t'][1] for x in add):
            continue
        if active(t, lambda s: s['type'] in ('kb', 'folk')): continue           # a full-screen picture is up: the map is hidden
        add.append({'type': 'zflag2', 't': [round(t - .15, 2), round(t + 3.2, 2)], 'names': [z[0]], 'flag': fl, 'reveal': 'circle', 'dur': .7,
                    'alpha': .48, 'fout': .5, 'z': .1})
        log.append((k, fl, z[0], round(t, 1)))
    elif k in CITY and CITY[k]:
        ll = CITY[k]
        if active(t, lambda s: s.get('lonlat') == ll and s['type'] in ('leader', 'inkcircle', 'icon')) or active(t, lambda s: s['type'] in ('kb', 'folk')):
            continue
        add.append({'type': 'inkcircle', 't': [round(t - .1, 2), round(t + 3.0, 2)], 'lonlat': ll, 'r': 46, 'draw': .45, 'seed': len(add)})
        log.append(('city', k, round(t, 1)))
P['scenes'] += add
print('flags/circles added', len(add)); [print('  ', x) for x in log]

# ---------------- 4. chapter pauses -> short (time warp) ---------------------------------------------------------
vo = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', B + '/vo.wav', '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'],
                                  capture_output=True, check=True).stdout, np.float32)
env = np.sqrt(np.convolve(vo ** 2, np.ones(441) / 441, 'same'))
WIN = []
quiet = env < .012                                  # about -38 dB
for c in CHAP[2:]:                                   # the hook -> part one pause stays (the full chapter card plays there)
    i0, i1 = int((c - 2.4) * SR), int((c + .8) * SR)
    q = quiet[i0:i1].astype(np.int8)
    d = np.diff(np.concatenate([[0], q, [0]]))
    runs = list(zip(np.where(d == 1)[0], np.where(d == -1)[0]))
    if not runs: continue
    a_, b_ = max(runs, key=lambda r: r[1] - r[0])
    s0, s1 = (i0 + a_) / SR, (i0 + b_) / SR
    L = round((s1 - s0) - .75, 3)
    if L < .3: continue
    WIN.append((round(s0 + .05, 3), round(s1 - .05, 3), L, s0 + (s1 - s0 - L) / 2))
print('chapter pauses cut:', [(round(w[0], 1), w[2]) for w in WIN], 'total', round(sum(w[2] for w in WIN), 2), 's')


def f(t):
    sh = 0.0
    for w0, w1, L, _ in WIN:
        if t <= w0: break
        if t < w1: return t - sh - (t - w0) * L / (w1 - w0)
        sh += L
    return t - sh


def F(t): return round(f(t), 3)


TIMEFIELDS = {'ghostAt', 'subAt', 'strike', 'tn', 'out', 'erase', 'xat', 'holdAt'}


def warp_scene(s):
    a, b = tt(s)
    if b < HOOK - .5: return s
    if isinstance(s['t'], list):
        a2, b2 = F(a), F(b)
        if b - a >= .8 and (b2 - a2) < min(b - a, 1.8): b2 = round(a2 + min(b - a, 1.8), 3)
        if s['type'] == 'ccard' and s.get('corner'): a2 = round(F(a + .3) - .2, 3); b2 = round(a2 + (b - a), 3)
        s['t'] = [a2, b2]
    else:
        s['t'] = F(s['t'])
    for k in TIMEFIELDS:
        if isinstance(s.get(k), (int, float)) and not isinstance(s.get(k), bool): s[k] = F(s[k])
    if s['type'] in ('rcount', 'roll') and s.get('keys'): s['keys'] = [[F(x[0])] + list(x[1:]) for x in s['keys']]
    for k in ('to', 'count', 'toMap', 'shrink'):
        if isinstance(s.get(k), dict) and 't' in s[k]: s[k]['t'] = F(s[k]['t'])
    if s.get('alphaAt'): s['alphaAt'] = [[F(x[0])] + list(x[1:]) for x in s['alphaAt']]
    if s['type'] == 'folk':
        for g in s.get('groups', []) + s.get('ev', []) + s.get('notes', []):
            if 't' in g: g['t'] = F(g['t'])
    return s


P['scenes'] = [warp_scene(s) for s in P['scenes']]
C = P['cam2']
for m in C['moves']:
    if m['t'] >= HOOK - 1:
        t0, t1 = F(m['t']), F(m['t'] + m['d']); m['t'], m['d'] = t0, round(max(.6, t1 - t0), 3)
C['punch'] = [[F(p[0])] + list(p[1:]) for p in C['punch']]
C['shake'] = [[F(p[0])] + list(p[1:]) for p in C['shake']]
for fo in C['follow']:
    for k in ('a', 'b', 't0'): fo[k] = F(fo[k])
for e in EV: e['t'] = F(e['t'])
for x in M['sections']: x['a'], x['b'] = F(x['a']), F(x['b'])
for w in WORDS: w['t'], w['e'] = F(w['t']), F(w['e'])
DUR = F(DUR0)
P['duration'] = DUR
if P.get('camera'): P['camera'][-1][0] = DUR
parts, pos = [], 0
for _, _, L, ac in WIN:
    j = int(ac * SR); parts.append(vo[pos:j].copy()); pos = j + int(L * SR)
parts.append(vo[pos:].copy())
fd = int(.015 * SR)
for i, p in enumerate(parts):
    if i > 0: p[:fd] *= np.linspace(0, 1, fd)
    if i < len(parts) - 1: p[-fd:] *= np.linspace(1, 0, fd)
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-i', '-', '-c:a', 'pcm_s16le', B + '/vo_tight.wav'],
               input=np.concatenate(parts).tobytes(), check=True)
P['audio']['vo'] = 'vo_tight.wav'
json.dump({'words': WORDS, 'duration': DUR}, open(OUT + '/words_tight.json', 'w'))
CH = [F(c) for c in CHAP]

# ---------------- 5. camera: always moving -------------------------------------------------------------------------
mv = sorted(C['moves'], key=lambda m: m['t'])
for m in mv:
    if m['t'] >= HOOK and 'drift' not in m:
        m.setdefault('pd', .03); m.setdefault('zd', .065); m.setdefault('hd', .45)
st = dict(lon=C['start']['lon'], lat=C['start']['lat'], dist=C['start']['dist'], pitch=C['start'].get('pitch', 70), head=C['start'].get('head', 0))
added, flip = [], 1
for i, m in enumerate(mv):
    st.update({k: m[k] for k in ('lon', 'lat', 'dist', 'pitch', 'head') if k in m})
    end = m['t'] + m['d']; nxt = mv[i + 1]['t'] if i + 1 < len(mv) else DUR - 1
    t0 = end
    while m['t'] >= HOOK and nxt - t0 > 3.6:
        flip = -flip
        x = dict(t=round(t0 + 1.4, 2), d=1.6, dist=round(st['dist'] * (.88 if flip < 0 else 1.1), 2), head=round(st['head'] + 6 * flip, 1),
                 pitch=round(min(84, max(44, st['pitch'] + 6 * flip)), 1), pd=.03, zd=.065, hd=.45)
        added.append(x); st.update(dist=x['dist'], head=x['head'], pitch=x['pitch']); t0 = x['t'] + x['d']
mv += added
mv.sort(key=lambda m: m['t'])
for a, b in zip(mv, mv[1:]):
    if a['t'] + a['d'] > b['t'] - .05: a['d'] = round(max(.5, b['t'] - .05 - a['t']), 3)
C['moves'] = mv
print('camera: auto moves added', len(added))

# ---------------- 6. text never overlaps --------------------------------------------------------------------------
CEN = {'title', 'count', 'nslam', 'hero'}
def cxy(s): return s.get('xy') or [960, 500]
cen = sorted([s for s in P['scenes'] if s['type'] in CEN or (s['type'] == 'ccard' and not s.get('corner')) or s['type'] in ('kb', 'folk')],
             key=lambda s: tt(s)[0])
fix = 0
for i, a in enumerate(cen):
    for b in cen[i + 1:]:
        if tt(b)[0] > tt(a)[1] + .2: break
        big = {'kb', 'folk', 'ccard', 'hero'}
        near = a['type'] in big or b['type'] in big or (abs(cxy(a)[0] - cxy(b)[0]) < 700 and abs(cxy(a)[1] - cxy(b)[1]) < 330)
        if near and tt(a)[1] > tt(b)[0] - .1:
            if a['type'] in big and b['type'] not in big:          # the panel wins: the small text moves after it
                b['t'] = [round(tt(a)[1] + .1, 3), max(tt(b)[1], round(tt(a)[1] + 1.4, 3))]
            else:
                a['t'] = [tt(a)[0], round(max(tt(a)[0] + .8, tt(b)[0] - .12), 3)]
            fix += 1
# photos and portraits: one picture at a time on each side
pics = sorted([s for s in P['scenes'] if s['type'] in ('photo', 'portrait')], key=lambda s: tt(s)[0])
for a, b in zip(pics, pics[1:]):
    if tt(a)[1] > tt(b)[0] and abs(cxy(a)[0] - cxy(b)[0]) < 500: a['t'] = [tt(a)[0], round(tt(b)[0] - .05, 3)]; fix += 1
print('text overlaps fixed', fix)

# ---------------- end: counter span, paper, music --------------------------------------------------------------------
for s in P['scenes']:
    if s['type'] == 'paperfx': s['t'] = [0, DUR + 1]
    if s['type'] == 'rcount': s['t'] = [tt(s)[0], round(DUR - 6, 2)]
M['sections'][-1]['b'] = DUR
LAYER = {'zflag': 0, 'zflag2': .1, 'zone2': 0, 'hatch': 0, 'ghost': 0, 'inkhatch': .5, 'spot': 1, 'route2': 1, 'network': 1, 'measure': 1,
         'crowd': 1, 'maptext': 1, 'xmark': 1, 'inkline': 1.2, 'inkcircle': 1.5, 'leader': 2, 'icon': 2, 'carrow': 2, 'bubble': 2,
         'kb': 2.9, 'rtag': 3, 'title': 3, 'nslam': 3, 'count': 3, 'pills': 3, 'lower3': 3, 'stamp': 3, 'inkstamp': 3, 'paperfx': 3.5,
         'photo': 4, 'portrait': 4, 'hero': 4, 'ccard': 4.5, 'folk': 4.6, 'rcount': 5, 'vignette': 5, 'flash': 5, 'globe': 5, 'endcard': 6}
P['scenes'].sort(key=lambda s: s.get('z', LAYER.get(s['type'], 2)))
json.dump(P, open(OUT + '/project.json', 'w'), ensure_ascii=False)
json.dump(M, open(OUT + '/music.json', 'w'), indent=1)
json.dump(EV, open(B + '/sfx_events.json', 'w'))
print('duration', DUR0, '->', DUR, 'frames', int(round(DUR * 30)), 'chapters', [round(c, 2) for c in CH])

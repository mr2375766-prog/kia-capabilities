"""Poland Red Ink - fixes from the user's review (19 Dec 2026), applied on top of mk_redink_full.py:
1. no long voice silence at the chapter markers: each chapter pause is shortened (picture, sound, music and camera
   are all moved onto the shorter timeline; the narration itself is untouched, only silence is cut);
2. the Curzon line has its own colour (cool blue, dashed) so it never reads as a border;
3. a named country is filled with its flag (no plain colour fills for countries), at every mention;
4. the camera never holds still: stronger drift and a gentle move at least every ~3 s;
5. centre text never overlaps other centre text.
usage: python3 fix_poland.py      (runs mk_redink_full.py first; writes redink_full/project.json, music.json, build/vo_tight.wav)"""
import json, os, re, subprocess, copy
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
PRJ = os.path.abspath(os.path.join(HERE, '..'))
POL, OUT = PRJ + '/poland_10min', PRJ + '/redink_full'
B = OUT + '/build'
subprocess.run(['python3', HERE + '/mk_redink_full.py'], check=True, stdout=subprocess.DEVNULL)
P = json.load(open(OUT + '/project.json'))
M = json.load(open(OUT + '/music.json'))
WF = json.load(open(POL + '/words_full.json'))
WORDS = WF['words']
CUT = 51.2
CURZON = '#5cc8ff'
SR = 44100


def tt(s): return s['t'] if isinstance(s['t'], list) else [s['t'], s['t']]


# ---------------- 1. chapter pauses -> short (time warp) ---------------------------------------------------------
vo = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', POL + '/assets/vo_full.wav', '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'],
                                  capture_output=True, check=True).stdout, np.float32)
env = np.sqrt(np.convolve(vo ** 2, np.ones(441) / 441, 'same'))
WIN = []                                   # (w0, w1, L): picture window [w0,w1] squeezed by L s; audio: L s of silence cut
for c, keep in [(51.0, 2.3)] + [(c, .9) for c in WF['chapters'][1:]]:
    prev = [w for w in WORDS if w['e'] <= c + .6][-1]; nxt = [w for w in WORDS if w['t'] > c - .3][0]
    e0, s1 = prev['e'], nxt['t']
    L = round((s1 - e0) - keep, 3)
    if L < .3: continue
    w0, w1 = e0 + .2, s1 - .15
    # the audio cut: the quietest stretch of length L inside [w0, w1]
    i0, i1, n = int(w0 * SR), int(w1 * SR), int(L * SR)
    cs = np.concatenate([[0], np.cumsum(env[i0:i1])])
    k = int(np.argmin(cs[n:] - cs[:-n]))
    WIN.append((round(w0, 3), round(w1, 3), L, (i0 + k) / SR))
print('chapter pauses cut:', [(round(w[0], 1), w[2]) for w in WIN], 'total', round(sum(w[2] for w in WIN), 2), 's')


def f(t):
    sh = 0.0
    for w0, w1, L, _ in WIN:
        if t <= w0: break
        if t < w1: return t - sh - (t - w0) * L / (w1 - w0)
        sh += L
    return t - sh


def F(t): return round(f(t), 3)


TIMEFIELDS = {'ghostAt', 'subAt', 'strike', 'tn', 'out', 'erase'}


def warp_scene(s):
    a, b = tt(s)
    if b < CUT - .5 and a < CUT: return s
    if isinstance(s['t'], list):
        a2, b2 = F(a), F(b)
        if b - a >= .8 and (b2 - a2) < min(b - a, 1.8):         # a short item inside a squeezed pause keeps its length
            b2 = round(a2 + min(b - a, 1.8), 3)
        if s['type'] == 'ccard' and s.get('corner'):            # lower-left chapter panel: full length, starts with the voice
            a2 = round(F(a) - .2, 3); b2 = round(a2 + (b - a), 3)
        s['t'] = [a2, b2]
    else:
        s['t'] = F(s['t'])
    for k in TIMEFIELDS:
        if isinstance(s.get(k), (int, float)) and not isinstance(s.get(k), bool): s[k] = F(s[k])
    if s['type'] in ('rcount', 'roll') and s.get('keys'): s['keys'] = [[F(x[0])] + list(x[1:]) for x in s['keys']]
    if s['type'] == 'citybadge':
        s['names'] = [[F(x[0])] + list(x[1:]) for x in s['names']]
        for q in s.get('states', []): q['t'] = F(q['t'])
    for k in ('to', 'count', 'toMap'):
        if isinstance(s.get(k), dict) and 't' in s[k]: s[k]['t'] = F(s[k]['t'])
    if s.get('alphaAt'): s['alphaAt'] = [[F(x[0])] + list(x[1:]) for x in s['alphaAt']]
    if s['type'] == 'gfill' and s.get('pulse'): s['pulse'] = [F(x) for x in s['pulse']]
    if s['type'] == 'mapswap' and isinstance(s.get('tn'), list): s['tn'] = [F(x) for x in s['tn']]
    return s


P['scenes'] = [warp_scene(s) for s in P['scenes']]
C = P['cam2']
for m in C['moves']:
    if m['t'] >= CUT - 1:
        t0, t1 = F(m['t']), F(m['t'] + m['d']); m['t'], m['d'] = t0, round(max(.6, t1 - t0), 3)
C['punch'] = [[F(p[0])] + list(p[1:]) for p in C['punch']]
C['shake'] = [[F(p[0])] + list(p[1:]) for p in C['shake']]
for fo in C['follow']:
    if fo['a'] >= CUT - 1:
        for k in ('a', 'b', 't0'): fo[k] = F(fo[k])
for e in P['audio']['events']: e['t'] = F(e['t'])
for v in P['audio'].get('vofx', []): v['t'] = F(v['t'])
for x in M['sections']:
    x['a'], x['b'] = F(x['a']), F(x['b'])
for w in WORDS:
    w['t'], w['e'] = F(w['t']), F(w['e'])
DUR = F(WF['duration'])
P['duration'] = DUR
# narration with the silences cut (only silence is removed; 15 ms fades at each cut)
parts, pos = [], 0
for _, _, L, ac in WIN:
    j = int(ac * SR); parts.append(vo[pos:j].copy()); pos = j + int(L * SR)
parts.append(vo[pos:].copy())
fd = int(.015 * SR)
for i, p in enumerate(parts):
    if i > 0: p[:fd] *= np.linspace(0, 1, fd)
    if i < len(parts) - 1: p[-fd:] *= np.linspace(1, 0, fd)
x = np.concatenate(parts)
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-i', '-', '-c:a', 'pcm_s16le', B + '/vo_tight.wav'],
               input=x.tobytes(), check=True)
P['audio']['vo'] = 'vo_tight.wav'
json.dump({'words': WORDS, 'duration': DUR}, open(OUT + '/words_tight.json', 'w'))

# ---------------- 2. Curzon line: its own colour, dashed ---------------------------------------------------------
for s in P['scenes']:
    lab = str(s.get('text', ''))
    if s['type'] == 'leader' and 'CURZON' in lab.upper():
        s['bar'] = CURZON
    if s['type'] == 'inkline' and s.get('path') and 38 < tt(s)[0] < 40:      # the hook's Curzon line
        s.update(color=CURZON, w=5.6, nib=True, z=2.4)
    if s['type'] == 'pline' and 'curzon' in str(s.get('line', s.get('name', ''))).lower() + str(s.get('names', '')).lower():
        s.update(color=CURZON, width=7, z=2.4)
n_cz = sum(1 for s in P['scenes'] if s.get('color') == CURZON)

# ---------------- 3. countries: flag fills instead of plain colours, at every mention ---------------------------
FLAGOF = {'ru1715': 'ru', 'ru1800': 'ru', 'ru1914': 'ru', 's1815_ru': 'ru', 'pl20_ru': 'ru',
          'pr1715': 'prussia', 'pr1800': 'prussia', 's1815_pr': 'prussia',
          'at1715': 'habsburg', 'at1800': 'habsburg', 's1815_at': 'habsburg', 'ah1914': 'habsburg', 'pl20_ah': 'habsburg',
          'de1914': 'de_emp', 'pl20_de': 'de_emp', 'eprussia': 'de'}   # su39 stays graphite: the Soviet red would read as Poland's ink
conv = 0
for s in P['scenes']:
    if s['type'] in ('zfill', 'gfill') and len(s.get('names') or []) == 1 and s['names'][0] in FLAGOF and tt(s)[0] > CUT:
        fl = FLAGOF[s['names'][0]]
        keep = {k: s[k] for k in ('t', 'names', 'fout', 'alphaAt') if k in s}
        s.clear(); s.update(keep, type='zflag2', flag=fl, reveal='circle', dur=.8, alpha=.5); conv += 1


def active(t, pred):
    return [s for s in P['scenes'] if tt(s)[0] - .05 <= t <= tt(s)[1] and pred(s)]


# country -> (flag, [(zone, from, to)]) in warped time; zones are period-correct for each stretch of the story
CH = [F(c) for c in WF['chapters']]
COUNTRY = {
    'russia': ('ru', [('ru1715', CUT, CH[2]), ('ru1800', CH[2], CH[3]), ('ru1914', CH[3], CH[3] + 20)]),
    'prussia': ('prussia', [('pr1715', CUT, CH[2]), ('pr1800', CH[2], CH[3])]),
    'austria': ('habsburg', [('at1715', CUT, CH[2]), ('at1800', CH[2], CH[3])]),
    'germany': ('de_emp', [('de1914', CH[3], CH[3] + 20)]),
}
ALIAS = {'russian': 'russia', 'russians': 'russia', 'prussian': 'prussia', 'austrian': 'austria', 'soviets': 'soviet', 'germans': 'germany',
         'german': 'germany', "russia's": 'russia', "germany's": 'germany', "prussia's": 'prussia', "austria's": 'austria'}
POLZ = re.compile(r'^(pl|cw|p1783|pl_|duchy|kp)')
add, log = [], []
for w in WORDS:
    if w['t'] < CUT + 3: continue
    k = re.sub(r"[^\w']", '', w['w'].lower()); k = ALIAS.get(k, k)
    t = w['t']
    if k in COUNTRY:
        fl, zs = COUNTRY[k]
        flags = {'ru': ('ru',), 'prussia': ('prussia',), 'habsburg': ('habsburg',), 'de_emp': ('de_emp', 'de', 'nazi'), 'su': ('su',)}[fl]
        if active(t, lambda s: s['type'] == 'zflag2' and s.get('flag') in flags) or any(x['flag'] in flags and x['t'][0] - .05 <= t <= x['t'][1] for x in add):
            continue
        z = [z for z, a, b in zs if a <= t < b]
        if not z: log.append(('no zone', k, round(t, 1))); continue
        add.append({'type': 'zflag2', 't': [round(t - .15, 2), round(t + 3.4, 2)], 'names': [z[0]], 'flag': fl, 'reveal': 'circle', 'dur': .7,
                    'alpha': .5, 'fout': .5})
        log.append((k, z[0], round(t, 1)))
    elif k in ('poland', "poland's", 'polish'):
        if active(t, lambda s: s['type'] == 'zflag2' and s.get('flag') == 'pl') or any(x['flag'] == 'pl' and x['t'][0] - .05 <= t <= x['t'][1] for x in add):
            continue
        isz = lambda s: s['type'] in ('zfill', 'gfill') and s.get('names') and all(POLZ.match(n) for n in s['names']) and s.get('color') == '#ff3347'
        zz = active(t, isz) or active(t + 1.2, isz) or active(t + 2.4, isz)
        if not zz: log.append(('no poland zone', round(t, 1))); continue
        add.append({'type': 'zflag2', 't': [round(t - .1, 2), round(t + 3.0, 2)], 'names': zz[0]['names'], 'flag': 'pl', 'reveal': 'circle', 'dur': .7,
                    'alpha': .42, 'fout': .5})
        log.append(('poland', zz[0]['names'][0], round(t, 1)))
TOFLAG = {'#7f93b2': 'ru', '#b9a27c': 'habsburg', '#a7a3b4': 'prussia'}
for s in list(P['scenes']):
    to = s.get('to') if isinstance(s.get('to'), dict) else None
    if s['type'] in ('zfill', 'gfill') and to and to.get('color') in TOFLAG and tt(s)[0] > CUT:
        add.append({'type': 'zflag2', 't': [round(to['t'] + .2, 2), tt(s)[1]], 'names': s['names'], 'flag': TOFLAG[to['color']], 'reveal': 'circle',
                    'dur': .9, 'alpha': .55, 'fout': s.get('fout', .5)})
        log.append(('taken by', TOFLAG[to['color']], s['names'][0], round(to['t'], 1)))
for x in add:
    if x['flag'] == 'su': x['alpha'] = .3
# hook (approved, kept): Ukraine (today) gets its flag over Lviv; the Soviet Union keeps its star badge (its red flag would read as Poland's ink)
add += [{'type': 'zflag2', 't': [30.65, 32.6], 'names': ['c_ukraine'], 'flag': 'ua', 'reveal': 'circle', 'dur': .6, 'alpha': .45, 'fout': .4, 'z': 2.1}]
P['scenes'] += add
silo = sorted([s for s in P['scenes'] if s['type'] == 'silo'], key=lambda s: tt(s)[0])
for x, y in zip(silo, silo[1:]):
    if tt(x)[1] > tt(y)[0] + .4: x['t'] = [tt(x)[0], round(tt(y)[0] + .4, 3)]
for s in P['scenes']:
    if s['type'] == 'ntext' and s.get('lonlat'):
        for x in silo:
            if x.get('at') == s['lonlat'] and tt(x)[0] - 1 < tt(s)[0] < tt(x)[1]: s['t'] = [tt(s)[0], round(tt(x)[1] - .05, 3)]
print('flag fills: converted', conv, 'added', len(add)); [print('  ', x) for x in log]

# ---------------- 4. camera: always moving -------------------------------------------------------------------------
mv = sorted(C['moves'], key=lambda m: m['t'])
for m in mv:
    if m['t'] >= CUT and 'drift' not in m:
        m.setdefault('pd', .03); m.setdefault('zd', .065); m.setdefault('hd', .45)
st = dict(lon=C['start']['lon'], lat=C['start']['lat'], dist=C['start']['dist'], pitch=C['start'].get('pitch', 70), head=C['start'].get('head', 0))
added, flip = [], 1
for i, m in enumerate(mv):
    st.update({k: m[k] for k in ('lon', 'lat', 'dist', 'pitch', 'head') if k in m})
    end = m['t'] + m['d']; nxt = mv[i + 1]['t'] if i + 1 < len(mv) else DUR - 1
    t0 = end
    while m['t'] >= CUT and nxt - t0 > 3.6:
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

# ---------------- 5. centre text never overlaps -------------------------------------------------------------------
CEN = {'title', 'ntext', 'count', 'rtag', 'nslam', 'xcard', 'bigyear'}
cen = sorted([s for s in P['scenes'] if (s['type'] in CEN and not s.get('lonlat')) or (s['type'] == 'ccard' and not s.get('corner'))],
             key=lambda s: tt(s)[0])
fix = 0
for a, b in zip(cen, cen[1:]):
    if tt(a)[1] > tt(b)[0] - .1 and tt(a)[0] > CUT - 1:
        a['t'] = [tt(a)[0], round(max(tt(a)[0] + .8, tt(b)[0] - .12), 3)]; fix += 1
        if tt(a)[1] > tt(b)[0] - .1: b['t'] = [round(tt(a)[1] + .12, 3), max(tt(b)[1], round(tt(a)[1] + 1.2, 3))]
print('centre-text overlaps fixed', fix)

# ---------------- end: rcount span, end card, music fade --------------------------------------------------------
for s in P['scenes']:
    if s['type'] == 'paperfx' and tt(s)[1] > DUR - 5: s['t'] = [tt(s)[0], DUR + 1]
    if s['type'] == 'rcount' and tt(s)[0] > CUT: s['t'] = [tt(s)[0], round(DUR - 6, 2)]
M['sections'][-1]['b'] = DUR
LAYER = {'zflag2': 0, 'zfill': 0, 'gfill': 0, 'ghost': 0, 'inkhatch': .5, 'spot': 1, 'pline': 1, 'route2': 1, 'flow': 1, 'crowd': 1,
         'shift': 1, 'maptext': 1, 'swords': 1, 'crack': 1, 'silo': 1, 'inkline': 1.2, 'inkcircle': 1.5, 'paper': 2, 'xmark': 2.2,
         'carrow': 2, 'leader': 2, 'icon': 2, 'citybadge': 2, 'fchip': 2, 'rename': 2, 'mapswap': 2, 'ruler': 2.5, 'bartext': 2.5,
         'kb': 2.9, 'bigyear': 3, 'title': 3, 'nslam': 3, 'count': 3, 'pills': 3, 'stamp': 3, 'inkstamp': 3, 'rtag': 3, 'xcard': 3,
         'ptile': 3, 'ntext': 3, 'roll': 3, 'plate': 3, 'donut': 3, 'paperfx': 3.5, 'photo': 4, 'flapcard': 4, 'portrait': 4,
         'scrawl': 4, 'ccard': 4.5, 'rcount': 5, 'vignette': 5, 'flash': 5, 'endcard': 6}
P['scenes'].sort(key=lambda s: s.get('z', LAYER.get(s['type'], 2)))
json.dump(P, open(OUT + '/project.json', 'w'))
json.dump(M, open(OUT + '/music.json', 'w'), indent=1)
print('curzon items', n_cz, 'duration', DUR, 'frames', int(round(DUR * 30)), 'chapters', [round(c, 2) for c in CH])

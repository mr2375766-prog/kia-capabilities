"""REDRAWN "How America Became So Big" - rebuilt in the channel's dark Red Ink look (user's order, 18 Dec 2026).

Takes the approved America timeline (america_10min/mk2.py, same voice-over and word timings) and re-inks it the way
the Poland video was done: graphite paper map, the United States is the one strong colour (red ink), everything else
muted steel / graphite / sepia, the pen draws each new piece of the U.S. and leaves the old line behind as a faint
scar, gold accents become red ink, text only on the main points (flags, icons, stamps and photos carry the rest),
the REDRAWN counter ticks at every time the map is redrawn, paper sheet over everything.
usage: python3 mk_redink_america.py   -> projects/redink_america/{project.json, music.json, sfx/}, build/ prepared"""
import json, os, re, shutil, subprocess, glob

HERE = os.path.dirname(os.path.abspath(__file__))
PRJ = os.path.abspath(os.path.join(HERE, '..'))
AM = PRJ + '/america_10min'
OUT = PRJ + '/redink_america'
B = OUT + '/build'
ENG = os.path.abspath(PRJ + '/../engine/engine')
TMP = OUT + '/.mk2'
os.makedirs(TMP, exist_ok=True)
subprocess.run(['python3', AM + '/mk2.py', TMP], check=True, stdout=subprocess.DEVNULL)
F = json.load(open(TMP + '/project.json'))
EV = json.load(open(TMP + '/sfx_events.json'))
WORDS = [w for w in json.load(open(AM + '/words.json')) if w['w'] != '#SEC' and not w['w'].endswith(']')]
DUR = F['duration']
INK, GR, STEEL = '#ff3347', '#d5d9df', '#7f93b2'
RGL = 'rgba(255,51,71,.6)'

# ---------------- palette: one strong colour (the U.S. in red ink), everything else muted ------------------------
PAL = {'#ffd21e': INK, '#ffb000': INK, '#ff2a3c': INK, '#c8102e': INK, '#b3121f': INK, '#ff1a2e': INK, '#bf0a30': INK,
       '#ff4555': INK, '#ff4a4a': INK, '#ff3a4a': INK, '#ff4a5a': INK, '#ff7b1a': INK, '#c77700': '#b9a27c', 'gold': INK,
       '#2fa8ff': INK, '#2f8cff': INK, '#2f6bff': STEEL, '#38d9ff': '#9fb4c8', '#bff4ff': '#dfe3e8', '#7dff6a': GR,
       '#18a34a': '#8fae96', '#1f7a2e': '#6f8a74', '#1a8a3a': '#7f9c86', '#3d7a00': '#7c8a5e', '#7a3cff': '#a7a3b4',
       '#1b3a7a': '#3a4560', '#0b4f8a': '#3d5670', '#002868': '#34405a', '#0a3161': '#34405a', '#8a6d00': '#8a7a55',
       'rgba(47,168,255,.7)': RGL, 'rgba(255,30,50,.6)': RGL, 'rgba(255,42,60,.6)': RGL, 'rgba(255,20,40,.7)': RGL,
       'rgba(31,168,74,.6)': 'rgba(143,174,150,.5)'}
US = re.compile(r'^(us|s13_|st_|louisiana|florida|texas|oregon$|cession|gadsden|alaska|hawaii|nueces)')


def recolor(o):
    if isinstance(o, dict):
        return {k: recolor(v) for k, v in o.items()}
    if isinstance(o, list):
        return [recolor(v) for v in o]
    if isinstance(o, str) and o.lower() in PAL:
        return PAL[o.lower()]
    return o


def tt(s): return s['t'] if isinstance(s['t'], list) else [s['t'], s['t']]


# ---------------- text diet (user, 18 Dec 2026): text only on the main points ------------------------------------
def label(s):
    if s['type'] in ('icon', 'count'): return str(s.get('label') or '')
    if s.get('text'): return str(s['text'])
    if s.get('lines'): return s['lines'][0][0]
    return ''


DROP = {'maptext': {'HAITI', 'ATLANTIC', 'PACIFIC', '49°N', 'NEVADA', 'UTAH', 'ARIZONA', 'NEW MEXICO', 'COLORADO', 'WYOMING',
                    'OREGON TRAIL'},
        'leader': {'NOT JUST THE CITY…', 'PACIFIC', 'SAN JACINTO'},
        'count': {'OF U.S. TRADE', 'FUTURE STATES', 'IN CLAIMS', 'PEOPLE', 'ACRES'},
        'title': {'THE WHOLE', "HERE'S THE", 'THE LARGEST'},
        'nslam': {'LOUISIANA', 'FRANCE', 'ENORMOUS', 'FATE', 'THREAT'},
        'stamp': {'ON PAPER', 'ALMOST FREE'},
        'pills': None}
ICON_KEEP = {'BOUGHT', 'WON', 'TAKEN', 'BROKEN TREATIES', 'FORCED REMOVALS', 'WARS', '50TH STAR'}
RTAG_DROP = {'GOAL', 'WAR', 'CRIMEAN', '70 YEARS'}


def keep_text(s):
    t, l = s['type'], label(s)
    a = tt(s)[0]
    if t == 'maptext' and (l == 'CALIFORNIA' and a > 350 or 556 < a < 570): return False   # 2nd California, recap names
    if t == 'count' and (l == 'PER ACRE' and a > 130 or l == 'THE PRICE' and 390 < a < 395 or l == 'STATES' and a > 569):
        return False
    if t == 'rtag' and str(s.get('tag', '')) in RTAG_DROP: return False
    if t in DROP: return DROP[t] is not None and l not in DROP[t]
    return True


body, extra = [], []
inked = {}                                        # zone -> end of the pen line already on it


def pen(names, a, b):
    for n in names:
        if inked.get(n, -1) < a:
            extra.append({'type': 'inkline', 't': [a, min(DUR, b + 6)], 'names': [n], 'draw': 1.2, 'w': 4.2, 'nsize': 64,
                          'nib': b - a > 4, 'ghostAt': b - .2, 'fout': .6})
            inked[n] = b + 6


for s in F['scenes']:
    a, b = tt(s)
    if not keep_text(s):
        continue
    if s['type'] == 'icon':                       # icons stay as stickers; only the key words keep their caption
        if label(s) not in ICON_KEEP and not (label(s) == 'GOLD!' and a < 400):
            for k in ('label', 'sub'): s.pop(k, None)
    if s['type'] == 'stamp':                      # REDRAWN rubber stamp
        s = {'type': 'inkstamp', 't': s['t'], 'text': s['text'], 'xy': s.get('xy', [1310, 620]), 'size': s.get('size', 110), 'rot': -7}
        body.append(s)
        continue
    names = [n for n in (s.get('names') or []) if isinstance(n, str)]
    us = bool(names) and all(US.match(n) for n in names)
    if s['type'] == 'zflag':
        s['alpha'] = round((s.get('alpha') or .9) * (.5 if us else .48), 2)
        if us and b - a > 2.5 and not any(n in ('us48', 'us1783') for n in names) or names == ['us1783'] and b - a > 2.5:
            pen(names, a, b)
        body.append(s)
        continue
    if s['type'] == 'zone2':
        s = recolor(s)
        if us:
            s['color'] = INK
            s['alpha'] = round(min(s.get('alpha', .4) or .4, .34), 2)
            if b - a > 2.5:
                extra.append({'type': 'inkhatch', 't': [a, b], 'names': names, 'dur': .8, 'sp': 13, 'alpha': .3, 'wash': .04,
                              'fout': .4})
                pen(names, a, b)
        else:
            s['color'] = STEEL
            s['alpha'] = round(min(s.get('alpha', .4) or .4, .4), 2)
        body.append(s)
        continue
    s = recolor(s)
    if s['type'] == 'nslam' and s.get('glow') in (None, '#fff'): s['glow'] = INK
    if s['type'] == 'title':
        for l in s['lines']:
            if len(l) > 2 and l[2] == INK:
                while len(l) < 4: l.append(900)
                if len(l) < 5: l.append(RGL)
    if s['type'] == 'flash':                      # paper flashes, not white-outs
        s['alpha'] = round(min(s.get('alpha', .5), .45), 2)
    body.append(s)

# REDRAWN counter: ticks every time the U.S. map is redrawn (first time each year is spoken after the hook)
YRS = ['1803', '1819', '1845', '1846', '1848', '1853', '1867', '1898']
keys, n, seen = [[47.5, 0]], 0, set()
for w in WORDS:
    y = re.sub(r'\D', '', w['w'])
    if w['t'] > 47 and y in YRS and y not in seen and w['t'] < 550:
        seen.add(y); n += 1; keys.append([round(w['t'] + .3, 2), n])
dbl = [w['t'] for w in WORDS if w['w'].lower().startswith('doubled') and 140 < w['t'] < 146]
if '1803' not in seen and dbl:                    # 1803 is never spoken: tick when the Louisiana deal doubles the U.S.
    keys = [keys[0], [round(dbl[0] + .1, 2), 1]] + [[k, i + 1] for k, i in keys[1:]]
extra.append({'type': 'rcount', 't': [47.5, DUR - 6.0], 'keys': keys})
extra.append({'type': 'paperfx', 't': [0, DUR + 1]})

LAYER = {'zflag': 0, 'zone2': 0, 'hatch': 0, 'ghost': 0, 'inkhatch': .5, 'spot': 1, 'route2': 1, 'network': 1, 'measure': 1,
         'maptext': 1, 'xmark': 1, 'inkline': 1.2, 'inkcircle': 1.5, 'leader': 2, 'icon': 2, 'carrow': 2, 'bubble': 2, 'rtag': 3,
         'title': 3, 'nslam': 3, 'count': 3, 'pills': 3, 'lower3': 3, 'stamp': 3, 'inkstamp': 3, 'paperfx': 3.5, 'portrait': 4,
         'hero': 4, 'rcount': 5, 'vignette': 5, 'flash': 5, 'globe': 5, 'endcard': 6}
scenes = body + extra
scenes.sort(key=lambda s: LAYER.get(s['type'], 2))

R = json.load(open(PRJ + '/redink_full/project.json'))
P = F
P['scenes'] = scenes
# the map textures (height, mask, sea, graphite real/dark) were built for this window; mk2 writes a wider one
P['region'] = dict(P['region'], lon=[-180, -30], lat=[8, 76])
P['look'] = dict(R['look'], acc2='#e6e1d6')
P['sea'] = R.get('sea', '#0e1116')
P['grade'] = {'dim': 0, 'grey': 0, 'cloud': 0}
P['mblur'] = True
P['hero'] = dict(P['hero'], fill=INK)
P['cam2']['shake'] = [[t, min(v, .012)] for t, v in P['cam2']['shake']]
P['audio'] = {'vo': 'vo.wav', 'vo_start': 0.0, 'vo_gaps': [], 'events': []}
os.makedirs(B, exist_ok=True)
json.dump(P, open(OUT + '/project.json', 'w'), ensure_ascii=False)
shutil.copy(AM + '/music.json', OUT + '/music.json')

# sfx: America's events + a quill for every pen stroke and a stamp for every counter tick (auto_sfx adds the camera sounds)
ev = EV + [{'sfx': 'quill', 't': round(e['t'][0] + .05, 3), 'gain': -10, 'align': 'start'} for e in extra if e['type'] == 'inkline' and e.get('nib')]
q, last = [], -99                                  # one quill at most every 8 s, so the pen sound never becomes a tic
for e in sorted([e for e in ev if e['sfx'] == 'quill'], key=lambda e: e['t']):
    if e['t'] - last >= 8: q.append(e); last = e['t']
ev = [e for e in ev if e['sfx'] != 'quill'] + q
ev += [{'sfx': 'stamp', 't': round(k[0] - .02, 3), 'gain': -12, 'align': 'start'} for k in keys[1:]]
json.dump(ev, open(B + '/sfx_events.json', 'w'))
SFX = OUT + '/sfx'
os.makedirs(SFX, exist_ok=True)
for f in glob.glob(AM + '/sfx/*.mp3') + [PRJ + '/poland_10min/sfx/quill.mp3']:
    if not os.path.exists(SFX + '/' + os.path.basename(f)): os.symlink(os.path.relpath(f, SFX), SFX + '/' + os.path.basename(f))

# ---------------- build folder: fonts, portraits, colour globe ---------------------------------------------------
for f in ('anton.woff2', 'icons.woff2', 'caveat.ttf'): shutil.copy(ENG + '/' + f, B)
for d in ('portraits', 'cutouts'): shutil.copytree(AM + '/' + d, B + '/' + d, dirs_exist_ok=True)
for f in glob.glob(AM + '/assets/flags/*.png'): shutil.copy(f, B + '/flags/')
if not os.path.exists(B + '/earth_color.jpg'):
    shutil.copy(B + '/earth_day_4096.jpg', B + '/earth_color.jpg')
# opening globe in natural colour (user, 19 Dec 2026: "earth ko colourful"), gently graded - no oversaturation
from PIL import Image, ImageEnhance
g = Image.open(B + '/earth_color.jpg').convert('RGB')
g = ImageEnhance.Brightness(ImageEnhance.Contrast(g).enhance(1.06)).enhance(.96)
g.save(B + '/earth_day_4096.jpg', quality=92)
shutil.rmtree(TMP)
print('scenes', len(scenes), 'body', len(body), 'ink', len(extra), 'counter', keys, 'duration', DUR)

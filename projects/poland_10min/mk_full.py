"""Full timeline for "The Country That Moved" (REDRAWN, 16:9, 9:25).

0:00-0:52 is the approved hook, built by mk_hook.py and kept unchanged; this script adds the title and chapters 1-7.
Every time comes from words_full.json (the voice), so picture and narration stay locked.
Rules applied (memory / style guide v2):
- a named city gets its own area highlighted (colour + border); a named country gets its flag on its territory;
- America-video moves: one region at a time with its own push-in, heading tilting the other way each step,
  flag swaps to the new owner on the spoken word, big round icon + one-word label, punch on the key word;
- text only on key points; portraits for named people; period flags (no swastika: Nazi Germany is plain grey);
- borders only where a source exists (facts.md, zones_full_report.txt): no 1795 / 1939 / Duchy of Warsaw borders.
usage: python3 mk_full.py      (writes project.json + music_full.json, copies portraits into build/)"""
import json, os, re, math, shutil, subprocess

HERE = os.path.dirname(os.path.abspath(__file__))
B = HERE + '/build'
subprocess.run(['python3', HERE + '/mk_hook.py'], check=True)          # hook scenes, camera, cue sheet (0-52 s)
P = json.load(open(HERE + '/project.json'))
HM = json.load(open(HERE + '/music.json'))
D = json.load(open(B + '/data.json'))
# The timeline is written against the v1 narration timings (words_full_v1.json); the v2 narration adds seven
# deeper-explanation lines (voice/inserts.mp3). Every time is moved onto the v2 narration at the end (remap),
# except items made with NEW() for the inserted lines, which are written in v2 time (wn()).
WF = json.load(open(HERE + '/words_full_v1.json'))
WF2 = json.load(open(HERE + '/words_full.json'))
WORDS, DUR = WF['words'], WF2['duration']
WORDS2 = WF2['words']
_o = WF['words']; _n = [x for x in WORDS2 if 'ins' not in x]
SHIFTS = []                                  # (old time of the first word after an inserted line, shift in s)
for i in range(1, len(_o)):
    d0, d1 = _n[i - 1]['t'] - _o[i - 1]['t'], _n[i]['t'] - _o[i]['t']
    if d1 - d0 > .5: SHIFTS.append((_o[i]['t'] - .55, round(d1, 3), round(d1 - d0, 3)))


def N(z):
    return re.sub(r"[^\w'\-]", '', z.lower()).strip("'-")


def w(word, after, end=False):
    """start (or end) of the first word equal to `word` at or after `after`; a trailing * matches a prefix"""
    k, pre = N(word.rstrip('*')), word.endswith('*')
    for x in WORDS:
        if x['t'] >= after - .01 and (N(x['w']).startswith(k) if pre else N(x['w']) == k):
            return x['e'] if end else x['t']
    raise SystemExit(f'word not found: {word} after {after}')


def wn(word, after, end=False, ins=None):
    """like w() but in the v2 narration (with the inserted lines); ins= limits the search to one inserted line"""
    k, pre = N(word.rstrip('*')), word.endswith('*')
    for x in WORDS2:
        if ins is not None and x.get('ins') != ins: continue
        if x['t'] >= after - .01 and (N(x['w']).startswith(k) if pre else N(x['w']) == k):
            return x['e'] if end else x['t']
    raise SystemExit(f'word not found (v2): {word} after {after}')


def INS(n):
    """start and end (v2 time) of inserted line n"""
    ws = [x for x in WORDS2 if x.get('ins') == n]
    return ws[0]['t'], ws[-1]['e']


sc, MV, PU, SHK, FOL, EV = [], [], [], [], [], []
NEWMARK = []                                  # ids of items already in v2 time
R2 = lambda v: round(v, 2)


def S(type, a, b, **k):
    k.update(type=type, t=R2(a) if b is None else [R2(a), R2(b)])
    sc.append(k)
    return k


def M(t, lon=None, lat=None, dist=None, pitch=None, head=None, d=1.3, **k):
    m = dict(t=R2(t), d=d)
    for n, v in (('lon', lon), ('lat', lat), ('dist', dist), ('pitch', pitch), ('head', head)):
        if v is not None:
            m[n] = v
    m.update(k)
    MV.append(m)


def punch(t, amt=.16, att=.22, rel=2.0): PU.append([R2(t), amt, att, rel])
def shake(t, amp=.015): SHK.append([R2(t), amp])
def E(name, t, gain=-6): EV.append((name, R2(t), gain))


FA = .74                                   # flag opacity: terrain stays visible
GOLD, LGOLD, RED, GREEN, GREY = '#d4af37', '#ffd21e', '#c8102e', '#1f7a2e', '#3a3d42'
C = {k: v for k, v in D['cities'].items()}
WARSAW, KRAKOW, MOSCOW, PARIS, VIENNA = [21.01, 52.23], [19.94, 50.06], [37.62, 55.75], [2.35, 48.86], [16.37, 48.21]
GDANSK, SZCZECIN, WROCLAW, LWOW, KALI = [18.65, 54.35], [14.55, 53.43], [17.03, 51.11], [24.03, 49.84], [20.51, 54.71]
RIGA, YALTA, POTSDAM = [24.11, 56.95], [34.16, 44.50], [13.06, 52.39]
C38, C45 = [22.72, 51.81], [19.40, 52.08]
BOX = [14.0, 48.9, 28.7, 56.2]             # Poland (1918-today) flag box, as in the hook: stripes line up across pieces


def bbox(names):
    xs = [p[0] for n in names for r in D['zones'][n] for p in r]; ys = [p[1] for n in names for r in D['zones'][n] for p in r]
    return [round(min(xs), 2), round(min(ys), 2), round(max(xs), 2), round(max(ys), 2)]


BOXCW = bbox(['cw1715'])                   # old Commonwealth pieces (1715 state, 1772 shares, 1783 rump) share one flag box


def zf(names, flag, a, b, **k):
    k.setdefault('alpha', FA)
    return S('zflag2', a, b, names=names if isinstance(names, list) else [names], flag=flag, **k)


def zfill(names, a, b, **k):
    return S('zfill', a, b, names=names if isinstance(names, list) else [names], **k)


# Big historical states are drawn in one solid colour (a whole flag stretched over half of Europe hid the shapes),
# and each state's flag is shown as a round badge pinned on its land when it is named.
COL = {'pl': '#c4283b', 'ru': '#2f6db5', 'prussia': '#5b6573', 'habsburg': '#d9a21b', 'de_emp': '#5b6573', 'su': '#7d2621'}


def own(names, key, a, b, alpha=.58, **k):
    k.setdefault('edge', '#ffffff'); k.setdefault('ew', 2); k.setdefault('glow', 4); k.setdefault('fin', .6)
    return zfill(names, a, b, color=COL.get(key, key), alpha=alpha, **k)


def chip(flag, ll, a, b, text=None, sub=None, **k):
    k.setdefault('r', 38); k.setdefault('off', [0, -95]); k.setdefault('size', 50); k.setdefault('ssize', 38)
    if text: k['text'] = text
    if sub: k['sub'] = sub
    return fchip(flag, a, b, lonlat=ll, **k)


def city(key, a, b, color=LGOLD, **k):
    """MAP rule: a named city gets its own urban area filled and outlined"""
    k.setdefault('alpha', .55); k.setdefault('edge', '#ffffff'); k.setdefault('ew', 2.2); k.setdefault('glow', 6); k.setdefault('fin', .35)
    return zfill('city_' + key, a, b, color=color, **k)


def leader(ll, text, a, b, **k): return S('leader', a, b, lonlat=ll, text=text, **k)
def maptext(text, ll, a, b, size=.4, **k): return S('maptext', a, b, text=text, lonlat=ll, size=size, **k)
def bigyear(text, a, b, xy=(960, 330), size=170): return S('bigyear', a, b, text=str(text), xy=list(xy), size=size)
def count(to, a, b, xy=(1430, 300), frm=0, t=None, dur=1.2, **k):
    return S('count', a, b, xy=list(xy), count={'from': frm, 'to': to, 't': R2(t if t is not None else a + .15), 'dur': dur}, **k)
def fchip(flag, a, b, **k): return S('fchip', a, b, flag=flag, **k)
def icon(glyph, a, b, ll, **k): return S('icon', a, b, glyph=glyph, lonlat=ll, **k)
def route(path, a, b, draw=1.6, **k): return S('route2', a, b, path=path, draw=draw, **k)
def pline(line, a, b, **k):
    k.setdefault('width', 4); k.setdefault('color', '#ffffff'); k.setdefault('glow', 8); k.setdefault('casing', .6); k.setdefault('cw', 4)
    return S('pline', a, b, line=line, **k)


def portrait(img, a, b, xy, name, role=None, crop=(.5, .3, .6), size=150, nsize=66, **k):
    s = S('portrait', a, b, img=img, xy=list(xy), name=name, crop=list(crop), size=size, nsize=nsize, **k)
    if role:
        s['role'] = role
    return s


PORT = {'catherine': [.49, .30, .52], 'frederick': [.42, .30, .58], 'maria_theresa': [.53, .28, .30], 'napoleon': [.49, .17, .27],
        'curie': [.48, .40, .55], 'kosciuszko': [.56, .31, .40], 'pilsudski': [.45, .33, .60]}
YALTA_FACE = {'churchill': [.285, .405, .13], 'roosevelt': [.505, .395, .13], 'stalin': [.755, .395, .13]}

# =====================================================================================
# hook (0-52 s) adjustments for the full video: its last overlays leave for the title
# =====================================================================================
for s in P['scenes']:
    if s['type'] == 'grade':
        s['t'][1] = 53.0                                     # period grade fades out under the title
    elif isinstance(s['t'], list) and s['t'][1] >= 51.99:
        s['t'][1] = 51.85
hook_scenes = P['scenes']

# =====================================================================================
# TITLE (51.1-54.9)
# =====================================================================================
S('title', 51.45, 54.65, lines=[['THE COUNTRY', 100, '#ffffff'], ['THAT MOVED', 128, 'gold']], xy=[960, 500], **{'from': .7}, stagger=.22, bar=GOLD)
M(51.2, 23.5, 52.6, 16.5, 66, -10, d=3.2)
E('whoosh_big', 51.6, -5); E('hit', 51.75, -6)

def gfill(names, a, b, color, **k): return S('gfill', a, b, names=names if isinstance(names, list) else [names], color=color, **k)
def crack(path, a, b, **k): return S('crack', a, b, path=path, **k)
def ntext(text, a, b, **k): return S('ntext', a, b, text=text, **k)
def roll(keys, a, b, **k): return S('roll', a, b, keys=[[R2(t_), v] for t_, v in keys], **k)
def donut(pct, a, b, **k): return S('donut', a, b, pct=pct, **k)
def kb(img, a, b, r0, r1, **k): return S('kb', a, b, img=img, r0=r0, r1=r1, **k)
def silo(names, img, a, b, **k): return S('silo', a, b, names=names if isinstance(names, list) else [names], img=img, **k)
def scrawl(text, a, b, xy, **k): return S('scrawl', a, b, text=text, xy=list(xy), **k)


COL['prussia'] = '#8a6bd1'                    # look 3 only: chapter 1 is already built with the grey
DATE = dict(xy=[60, 150], left=True, size=96, panel=True)    # one date corner for the whole video (user: upper left, never the top centre)

# =====================================================================================
# CHAPTER 1 - THE GIANT (54.8-115.6)
# =====================================================================================
t = 54.95
S('ccard', 55.0, 58.9, part='PART ONE', text='THE GIANT', sub='1569 – 1772')
E('swipe', 55.1, -8)
zfill('pl45', 55.3, w('disappeared', t) + .5, alpha=0, edge='#ffffff', ew=2.5, glow=5, dash=[12, 9], fin=.6, fout=.7)
M(55.0, 21.0, 52.1, 13.0, 78, -2, d=2.6)
# 1569: Poland and Lithuania join -> the Commonwealth fills with the Polish white and red
t = 60.82
y = w('1569', t)
roll([[y - .05, 1500], [y - .05 + .8, 1569]], y - .05, w('poland', t) + .35, **DATE, rd=.75, label='UNION OF LUBLIN')
E('hit', y, -7)
M(y - .3, 25.0, 52.2, 20.0, 74, -8, d=1.6)
maptext('POLAND', [19.6, 51.4], w('poland', t) - .05, 69.0, size=.55, step=.04, grp='pl-lt')
maptext('LITHUANIA', [26.4, 55.2], w('lithuania', t) - .05, 69.0, size=.55, step=.04, grp='pl-lt')
E('pop', w('poland', t), -10); E('pop', w('lithuania', t), -10)
j = w('joined', t)
own('cw1600', 'pl', j - .05, 104.4, wipe={'from': 'west', 'dur': 1.6}, fout=.8, alphaAt=[[73.0, 80.4, .7]])
chip('pl', [22.0, 52.6], j + .6, 69.0, text='POLAND–LITHUANIA', r=42)
E('revswell', j - .2, -7)
punch(w('enormous', t), .14)
S('title', w('polish-lithuanian', t) - .1, 68.95, lines=[['POLISH–LITHUANIAN', 62, '#ffffff'], ['COMMONWEALTH', 96, 'gold']], xy=[960, 190], stagger=.16)
E('slam', w('polish-lithuanian', t), -9)
# about a million km2
t = 69.20
count(1000000, w('peak', t) - .1, 73.0, xy=(960, 860), t=w('million', t) - .25, dur=1.1, size=118, label='SQUARE KILOMETRES', lsize=44, prefix='~')
E('tick', w('million', t) - .2, -6); E('tick', w('million', t) + .2, -6); E('tick', w('million', t) + .6, -6)
M(69.0, 25.4, 52.0, 19.0, 66, 6, d=1.4)
# four times today's UK: the UK, at true size and in its own flag, drops into the Commonwealth
t = 73.08
M(72.8, 25.4, 52.6, 20.0, 80, -4, d=1.6)
count(4, w('four', t) - .05, 77.2, xy=(1500, 250), frm=1, t=w('four', t), dur=.6, prefix='×', size=150, raw=True, label="TODAY'S UK", lsize=44, color='#ffffff', glow='rgba(120,170,255,.45)')
uk0 = w('united', t)
zf('uk_cw', 'gb', uk0 - .1, 80.2, reveal='circle', dur=.8, alpha=.82, fout=.6)
chip('gb', [25.6, 53.4], uk0 + .1, 80.0, off=[0, -60], r=34)
E('flag', uk0, -8); punch(uk0 + .2, .1)
# twelve million people
t = 76.92
M(76.7, 25.0, 52.4, 18.5, 66, -8, d=1.6)
S('title', w('twelve', t) - .1, w('poles', t) - .25, lines=[['12 MILLION', 104, 'gold'], ['PEOPLE', 54, '#ffffff', 800]], xy=[1430, 280], stagger=.15)
p0, p1 = w('poles', t), w('germans', t)
S('pills', p0 - .35, 84.1, xy=[1290, 250], w=520, size=46, step=round((p1 - p0) / 4, 3),
  rows=[['POLES', ''], ['LITHUANIANS', ''], ['RUTHENIANS', ''], ['JEWS', ''], ['GERMANS', '']])
# one of the largest countries in Europe: whip out to the continent, everything else dimmed
t = 84.26
M(84.0, 21.5, 51.8, 22.0, 82, 0, d=2.0)
S('spot', 84.4, 87.4, names=['cw1600'], dark=.42, color='#ffffff')
E('whoosh_soft', 84.3, -5)
# 1610 Moscow
t = 87.19
y = w('1610', t)
roll([[y - .05, 1569], [y - .05 + .8, 1610]], y - .05, w('army', t) + .3, **DATE, rd=.75, label='POLES IN MOSCOW', accent='#ff5a5a', enter='drop')
M(y - .3, 31.0, 54.6, 12.0, 58, 22, d=1.6)                      # orbit-like swing east
m0 = w('marched', t)
route([[21.0, 52.23], [26.5, 53.9], [32.05, 54.78], [37.62, 55.75]], m0 - .1, 93.6, draw=1.8, color=LGOLD, width=7, nodes=[[37.62, 55.75]])
E('taiko', m0, -6)
mo = w('moscow', t)
M(mo - .35, 36.6, 55.55, 6.0, 52, 26, d=1.4)
city('moscow', mo - .05, 93.7, color=LGOLD)
leader(MOSCOW, 'MOSCOW', mo, 93.6, sub='THE KREMLIN', subAt=w('kremlin', t), size=58, ssize=40, h=150)
E('marker', mo, -6); E('hit', w('kremlin', t), -9)
# fatal weakness
t = 93.94
M(93.6, 25.0, 52.4, 18.0, 74, -6, d=1.6)
S('rtag', w('fatal', t) - .05, 99.2, tag='FATAL', text='WEAKNESS', xy=[150, 150], size=62)
E('slam', w('fatal', t), -9)
t = 96.58
el = w('elected', t)
M(el - .4, 21.1, 52.3, 8.5, 60, 8, d=1.3)
icon('how_to_vote', el, 99.25, ll=[20.95, 52.25], big=True, color='#7d2621', label='KINGS ELECTED', size=70, lsize=44)
punch(el + .05, .12)
E('whoosh_in', el - .1, -8)
t = 99.38
bl = w('block', t)
M(99.1, 21.4, 52.2, 7.5, 54, -4, d=1.2)
S('stamp', bl - .05, 103.6, text='VETO', xy=[1310, 620], size=120, plate='#f2ead9')
punch(bl, .18); shake(bl + .1, .012)
E('stamp', bl, -4)
# the neighbours grow strong: one at a time, each with its own push-in and flag (America BOUGHT/WON move)
t = 103.84
M(103.6, 23.0, 51.8, 19.5, 76, 0, d=1.8)
own('cw1715', 'pl', 103.9, 118.9, fin=.8, fout=.6)   # chapter 2 (look 3) takes over under the cartoon
ru0, pr0, at0 = w('russia', 107.9), w('prussia', 109.6), w('austria', 111.4)
for zone, key, tt, cam, nm, ll in (('ru1715', 'ru', ru0, (30.5, 54.0, 15.5, 66, 6), 'RUSSIA', [32.5, 55.2]),
                                    ('pr1715', 'prussia', pr0, (16.4, 52.8, 14.5, 66, -6), 'PRUSSIA', [14.0, 52.6]),
                                    ('at1715', 'habsburg', at0, (19.0, 48.8, 14.5, 64, 6), 'AUSTRIA', [16.4, 48.0])):
    M(tt - .35, *cam, d=1.1)
    own(zone, key, tt - .05, 119.2, alpha=.6, wipe={'from': {'ru': 'east', 'prussia': 'west', 'habsburg': 'south'}[key], 'dur': .9}, fout=.8, alphaAt=[[tt + 2.2, 119.2, .75]])
    zfill(zone, tt - .05, tt + 1.4, alpha=0, edge='#ffffff', ew=3, glow=14, fin=.15, fout=.6)
    chip(key, ll, tt + .05, 117.4 if key != 'habsburg' else 115.7, text=nm, grp='neighbours')
    punch(tt + .05, .1)
    E('whoosh_fast', tt - .15, -8); E('flag', tt + .05, -9)
# all three were watching
# all three were watching
t = 113.38
M(113.1, 23.0, 51.8, 20.5, 82, 0, d=2.2)
S('vignette', 113.4, 118.2, strength=.6)
E('heartbeat', w('watching', t) - .1, -8)

# =====================================================================================
# CHAPTER 2 - EATEN ALIVE (115.6-198)   look 3 (after the user's review: cinematic, not word-by-word)
# grey base map with Poland in colour; set pieces: the Cake of Kings print, the rulers rising inside their shares
# along electric cracks, organic takeovers in the owners' colours, four paintings at the human moments.
# Text styles are spread out on purpose: neon title from big, odometer years, neon names along the cracks,
# donut charts, handwritten note, plus REDRAWN's own flags, stamps, portrait card and city badge.
# =====================================================================================
def _segd(p, a, b):
    dx, dy = b[0] - a[0], b[1] - a[1]; L = dx * dx + dy * dy or 1e-12
    t_ = max(0, min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / L))
    return math.hypot(a[0] + t_ * dx - p[0], a[1] + t_ * dy - p[1])


def border_runs(za, zb, tol=.03):
    """the stretches of zone za's outline that lie on zone zb's outline (sourced shared borders), longest first"""
    out = []
    for R in D['zones'][za]:
        segs = [(r[i], r[(i + 1) % len(r)]) for r in D['zones'][zb] for i in range(len(r))]
        on = [min(_segd(p, *sg) for sg in segs) < tol for p in R]
        st = next((i for i in range(len(R)) if not on[i]), None)
        if st is None:
            out.append(R); continue
        cur = []
        for j in range(len(R)):
            i = (st + 1 + j) % len(R)
            if on[i]: cur.append(R[i])
            elif cur: out.append(cur); cur = []
        if cur: out.append(cur)
    return sorted([r for r in out if len(r) > 2], key=len, reverse=True)


S('grade', 116.0, 198.4, sat=.3, sepia=.12, bright=.84, fade=1.2)           # grey base: only Poland and its eaters carry colour
END2 = 198.6
# title: neon from big (Telangana clip) instead of the lower third used for every other part
S('ccard', 115.55, 118.5, part='PART TWO', text='THE PARTITIONS', sub='1772 – 1795', corner=True, fin=.5, fout=.6)
E('whoosh_soft', 115.6, -9); E('drone', 115.7, -12)

# 1772, "their first bite": the Cake of Kings print, with the year rolling on top of it
t = 118.19
kb('archive/cake_bnf.jpg', 118.1, 121.75, [0, .40, 1.0], [.12, .45, .88], caption='THE CAKE OF KINGS', credit='SATIRICAL PRINT, 1770s · BnF', fout=.5)
roll([[118.1, 1715], [w('1772', t) + .5, 1772]], 118.15, 121.5, **DATE, rd=1.1, label='FIRST PARTITION')
E('slide', 118.1, -8); E('paper', 118.3, -10); E('tick', w('1772', t) + .5, -8)
bi = w('bite', t)
E('rip', bi, -3); punch(bi, .12)

# Poland in colour under the print (glossy fill); the 1772 shares are still Polish until each ruler tears theirs off
M(121.0, 23.4, 52.4, 17.5, 74, 0, d=.9)
gfill('p1783', 117.9, END2, COL['pl'], reveal='fade', dur=.6, to={'t': 185.0, 'color': '#24262b', 'dur': 1.9, 'seed': WARSAW}, fout=1.0)
SEED = {'ru': [31.5, 55.0], 'habsburg': [24.5, 48.6], 'prussia': [16.0, 53.6]}
OWN = {}
for zone, key, at_ in (('p72_ru', 'ru', w('russia', 129.0)), ('p72_at', 'habsburg', w('austria', 131.3)), ('p72_pr', 'prussia', w("prussia's", 133.2))):
    OWN[key] = gfill(zone, 117.9, END2, COL['pl'], reveal='fade', dur=.6, fout=1.0, edge=None,
                     to={'t': R2(at_ - .05), 'color': COL[key], 'dur': 1.2, 'seed': SEED[key]})

# three rulers, each rising inside the share they took, the share cut out by an electric crack with the name written along it
t = 121.91
ca, fr, ma, tore = w('catherine', t), w('frederick', t), w('maria', t), w('tore', t)
RUL = (('ru1715', 'catherine', ca, [33.0, 55.2], 600, 'CATHERINE THE GREAT', 'RUSSIA', (31.0, 54.6, 15.0, 60, 6)),
       ('pr1715', 'frederick', fr, [13.6, 52.9], 330, 'FREDERICK THE GREAT', 'PRUSSIA', (14.6, 52.9, 8.8, 56, -6)),
       ('at1715', 'maria_theresa', ma, [16.6, 48.7], 470, 'MARIA THERESA', 'AUSTRIA', (17.8, 49.2, 12.5, 60, 5)))
# Modi-clip move: each ruler rises inside the land they ruled, the name pops in neon under the face
for zone, img, tt, at_, sz, nm, cn, cam in RUL:
    silo(zone, f'portraits/{img}.jpg', tt - .05, tore + .2, crop=PORT[img], size=sz, at=at_, color='#1b1d22', fout=.45, disc=150 if img == 'frederick' else 0)
    ntext(nm, tt + .2, tore + .15, lonlat=at_, off=[0, 150], size=46, glow='#ffe600', sub=cn, ssize=34, stagger=.03, fout=.35)
    M(tt - .3, *cam, d=1.0)
    E('whoosh_soft', tt - .2, -10); E('shutter', tt + .05, -14)
# "each tore off a piece": the three 1772 shares split from Poland along electric cracks (sourced borders only)
for zone in ('p72_ru', 'p72_pr', 'p72_at'):
    for r in border_runs(zone, 'p1783')[:2]:
        crack(r, tore - .05, 133.9, draw=.7, seed=len(r), fout=.8)
E('crack', tore - .05, -7)
M(tore - .35, 23.2, 52.3, 17.0, 72, 0, d=1.0)
E('tear', tore, -3); shake(tore + .15, .014); punch(tore + .05, .12)
for g in OWN.values():
    g['pulse'] = [R2(tore + .05)]

# each piece goes over to its new owner: organic takeover in the owner's colour, flag badge on the land (America BOUGHT/WON move)
for key, tt, cam, ll in (('ru', w('russia', 129.0), (27.4, 54.2, 13.0, 62, 6), [28.3, 55.2]),
                         ('habsburg', w('austria', 131.3), (22.6, 50.0, 13.0, 62, -6), [22.5, 49.6]),
                         ('prussia', w("prussia's", 133.2), (19.0, 53.6, 11.5, 58, 8), [18.4, 53.7])):
    chip(key, ll, tt + .15, tt + 4.4, off=[0, -80], r=36)
    M(tt - .35, *cam, d=1.1)
    punch(tt + .05, .1)
    E('whoosh_fast', tt - .1, -9); E('flag', tt + .15, -9)
t = 133.24
co = w('coast', t)
OWN['prussia']['pulse'] = OWN['prussia']['pulse'] + [R2(co - .1)]
E('waves', co - .2, -10)
vi = w('vistula', t)
pline('r_vistula', vi - .4, 140.6, draw=1.6, color='#8fd3ff', glow=10, width=5, fout=.8)
ntext('VISTULA', vi - .1, 140.5, line=[[18.75, 53.25], [18.95, 54.25]], f=.45, off=-42, size=50, fill='#e9f7ff', glow='#36b4ff',
      sub="POLAND'S TRADE", ssize=34, subColor='#ffffff', stagger=.06)
M(vi - .5, 19.4, 53.3, 9.5, 66, -2, d=1.6)

# almost a third of the land (donut), millions of people (Rejtan: the protest against the partition)
t = 140.74
M(140.5, 23.0, 52.0, 18.5, 80, 0, d=1.5)
th = w('third', t)
donut(30, th - .35, 145.1, xy=[1480, 300], r=92, color='#ff4d4d', label='OF ITS LAND LOST', lsize=36, dur=.9)
E('thud', th, -8)
t = 145.0
kb('archive/rejtan.jpg', 145.0, 147.2, [0, 0, .98], [.22, .19, .99], caption='REJTAN, OR THE FALL OF POLAND', credit='JAN MATEJKO, 1866', fout=.35)
E('slide', 145.0, -9); E('heartbeat', 146.0, -12)

# 1791: the Constitution of 3 May, the veto struck out; "too late" cuts back to a darker map
t = 149.50
kb('archive/constitution.jpg', 149.4, 155.28, [0, 0, .99], [.25, .1, .8], caption='THE CONSTITUTION OF 3 MAY 1791', credit='JAN MATEJKO, 1891', fout=.12, flash=False)
E('quill', w('wrote', t) - .1, -6); E('cheer', w('constitution', t) - .2, -6)
ve = w('veto', t)
S('xcard', ve - .45, 155.2, icon='block', text='VETO', xy=[1520, 880], size=60, strike=R2(ve + .25))
E('swipe', ve + .25, -6)
t = 154.89
tl = w('too', t)
S('grade', tl - .1, 157.6, sat=1, sepia=0, bright=.72, fade=.25)
M(155.2, 23.0, 52.0, 19.5, 80, 6, d=2.0)
E('thud', tl, -2); E('subdrop', tl + .05, -5)

# 1793: Russia and Prussia take more (no 1793 line exists in the sources: arrows only)
t = 156.44
y = w('1793', t)
roll([[y - .05, 1791], [y + .6, 1793]], y - .1, w('more', t) + .6, **DATE, rd=.6, label='SECOND PARTITION', accent='#ff5a5a', enter='drop')
M(y - .3, 23.0, 52.4, 17.5, 68, -6, d=1.3)
S('carrow', w('russia', t) - .05, 160.5, **{'from': [31.0, 53.6]}, to=[26.3, 52.9], draw=.7, bend=.18, width=12)
S('carrow', w('prussia', t) - .05, 160.5, **{'from': [15.0, 52.7]}, to=[18.9, 52.3], draw=.7, bend=-.18, width=12)
E('rumble', w('russia', t), -8); E('whoosh_fast', w('russia', t) + .2, -9); E('whoosh_fast', w('prussia', t) + .2, -9)
punch(w('more', t), .14)

# 1794: the uprising (Raclawice painting), then Kosciuszko's card with a handwritten note
t = 160.60
kb('archive/raclawice.jpg', 161.45, 165.4, [0, 0, .89], [.28, .14, .83], caption='BATTLE OF RACŁAWICE, 1794', credit='JAN MATEJKO, 1888', fout=.4)
E('drums', 161.5, -4); E('battle', w('rose', t), -8)
M(164.8, 20.4, 50.5, 8.5, 52, 12, d=1.0)
t = 165.4
portrait('portraits/kosciuszko.jpg', 165.25, 171.4, (560, 420), 'TADEUSZ KOŚCIUSZKO', None, PORT['kosciuszko'], size=150, nsize=60)
E('shutter', 165.25, -10)
scrawl('hero of the American Revolution!', w('hero', t) - .05, 171.3, xy=[780, 800], size=62, rot=-4, to=[640, 600], bend=-70, write=.8)
E('quill', w('hero', t), -10)
fchip('us13', w('west', t) - .1, 169.4, xy=[1440, 190], r=40, text='WEST POINT', sub='HE FORTIFIED IT', size=50, ssize=38)
E('pop', w('west', t), -10)
t = 169.50
cr = w('crushed', t)
S('stamp', cr - .05, 171.55, text='CRUSHED', xy=[1400, 420], size=110, plate='#f2ead9')
shake(cr + .05, .02); punch(cr, .14); E('stamp', cr, -5); E('subdrop', cr, -8)
t = 171.69
kb('archive/maciejowice.jpg', 171.55, 174.7, [0, 0, 1.0], [.2, .2, .75], caption='MACIEJOWICE, 1794: KOŚCIUSZKO CAPTURED', credit='JAN BOGUMIŁ PLERSCH', fout=.35)
E('slide', 171.55, -9); E('chains', w('taken', t) - .1, -4)

# 1795: the rest is split three ways, Warsaw becomes Prussian, Poland vanishes
t = 174.66
y = w('1795', t)
M(174.5, 23.0, 52.2, 18.5, 80, 0, d=1.5)
roll([[y - .05, 1793], [y + .6, 1795]], y - .1, w('ways', t) + .5, **DATE, rd=.6, label='THIRD PARTITION', accent='#7cc8ff', skew=-.12, lpos='bottom')
E('hit', y + .15, -5)
po = w('powers', t)
for g in OWN.values():
    g['pulse'] = g['pulse'] + [R2(po)]
E('rumble', po, -6)
t = 179.38
sp = w('split', t)
crack(D['zones']['p1783'][0] + [D['zones']['p1783'][0][0]], sp - .15, 186.0, draw=1.0, amp=5, color='#ffb3b3', fout=.8)
for fr_, to_, bd in (([31.2, 53.4], [23.4, 52.4], .15), ([15.0, 52.6], [20.0, 52.3], -.15), ([18.5, 48.6], [21.6, 51.2], .18)):
    S('carrow', sp - .1, 182.1, **{'from': fr_}, to=to_, draw=.6, bend=bd, width=11)
E('rip', sp, -3); E('crack', sp + .1, -8); shake(sp + .5, .012)
t = 182.12
wa = w('warsaw', t)
M(wa - .4, 21.0, 52.24, 5.5, 50, -14, d=1.3)
city('warsaw', wa - .05, 185.2, color='#f2f2ee', alpha=.55)
S('citybadge', wa - .05, 185.3, lonlat=WARSAW, off=[0, -150], r=46, size=60, ssize=38, names=[[R2(wa - .05), 'WARSAW']],
  states=[{'t': R2(wa - .05), 'flag': 'pl', 'sub': 'POLAND'}, {'t': R2(w('prussian', t)), 'flag': 'prussia', 'sub': 'PRUSSIA'}])
E('marker', wa, -9); E('flag', w('prussian', t) + .1, -9)
t = 184.92
va = w('vanished', t)
M(184.6, 22.0, 52.1, 15.5, 82, 0, d=2.4)
ntext('POLAND', 184.85, va + .2, lonlat=[20.6, 52.3], size=74, glow='#ff3b3b', stagger=.04, fout=1.3)
zfill('p1783', va + .2, 262.2, alpha=0, edge=GOLD, ew=2.5, glow=4, dash=[13, 9], fin=1.0, fout=1.0)    # the ghost border of the lost state
E('dust', 185.0, -6); E('bell', va, -3); E('wind', va + .4, -14)

# shares of the old Commonwealth: three donuts in the owners' colours
t = 187.59
bg = w('share', t)
M(187.3, 25.0, 52.4, 19.5, 72, 6, d=1.6)
donut(62, bg - .3, 192.9, xy=[1500, 330], r=96, color=COL['ru'], label='RUSSIA', lsize=36, dur=1.2)
donut(20, w('percent', t) - .2, 192.9, xy=[430, 330], r=74, color=COL['prussia'], label='PRUSSIA', lsize=34, dur=.8)
donut(18, w('percent', t) + .15, 192.9, xy=[960, 840], r=72, color=COL['habsburg'], label='AUSTRIA', lsize=34, dur=.8)
E('thud', bg - .2, -10); E('pop', w('percent', t) - .1, -12); E('pop', w('percent', t) + .25, -12)

# 123 years without an independent Poland: the odometer rolls 1795 -> 1918
t = 193.06
M(192.8, 22.0, 52.0, 16.0, 84, 0, d=2.4)
roll([[193.2, 1795], [197.3, 1918]], 193.15, 198.4, **DATE, rd=3.6, label='NO INDEPENDENT POLAND', accent='#ffffff', tick=7, plate='rgba(40,8,12,.78)')
E('drone', 193.1, -8); E('thud', 197.3, -8)

# =====================================================================================
# CHAPTER 3 - THE GHOST STATE (198-259.6)
# =====================================================================================
S('ccard', 198.00, 202.00, part='PART THREE', text='THE GHOST STATE', sub='1795 – 1918', corner=True, fin=.5, fout=.6)
E('swipe', 198.4, -8)
t = 200.54
M(200.3, 20.5, 52.3, 12.0, 74, -10, d=2.0)
maptext('POLAND', [19.6, 52.0], w('idea', t) - .1, 204.2, size=.9, color=LGOLD, step=.08)
E('sparkle', w('idea', t), -12)
# 1807 Duchy of Warsaw (no border drawn: label + city)
t = 204.04
y = w('1807', t)
roll([[y - .05, 1795], [y - .05 + .8, 1807]], y - .05, w('napoleon', t) + .2, **DATE, rd=.75, label='DUCHY OF WARSAW', accent='#7cc8ff', skew=-.12, lpos='bottom')
na, du = w('napoleon', t), w('duchy', t)
portrait('portraits/napoleon.jpg', na - .1, 212.2, (1480, 390), 'NAPOLEON', 'EMPEROR OF THE FRENCH', PORT['napoleon'], toMap={'t': R2(du - .3), 'lonlat': [20.0, 52.7], 'scale': .34})
E('shutter', na - .05, -8)
M(na - .3, 20.4, 52.2, 10.5, 66, 10, d=1.6)
M(du - .4, 20.9, 52.3, 7.5, 58, -4, d=1.3)
city('warsaw', du - .05, 211.5)
leader(WARSAW, 'DUCHY OF WARSAW', du, 211.5, size=58, h=150, dx=60)
E('marker', du, -8)
# 1815: the Congress of Vienna gives most of it to Russia
t = 211.62
vn = w('vienna', t)
M(211.4, 18.4, 50.1, 10.5, 64, 18, d=1.5)                        # swing towards Vienna
city('vienna', vn - .05, 216.0)
leader(VIENNA, 'CONGRESS OF VIENNA', vn, 216.0, size=54, h=140, dx=-40)
E('marker', vn, -8)
r15 = w('russia', t)
own('s1815_ru', 'ru', r15 - .05, 262.0, wipe={'from': 'east', 'dur': 1.2}, fout=.9)
own('s1815_pr', 'prussia', r15 + .4, 262.0, alpha=.45, fout=.9)
own('s1815_at', 'habsburg', r15 + .4, 262.0, alpha=.45, fout=.9)
zfill('s1815_kr', r15 + .4, 262.0, color='#e8e3d6', alpha=.35, edge='#ffffff', ew=1.5, glow=3, fout=.9)
chip('ru', [26.5, 53.2], r15 + .1, 215.9, text='RUSSIA')
M(r15 - .4, 23.5, 52.4, 16.0, 70, 6, d=1.3)
punch(r15 + .1, .12); E('flag', r15, -7)
t = 216.09
y = w('1815', t)
roll([[y - .05, 1807], [y - .05 + .8, 1815]], y - .05, w('it', t) + .3, **DATE, rd=.75, label='CONGRESS OF VIENNA', accent='#e8dcc0', plate='rgba(34,24,10,.80)')
M(y - .3, 21.0, 52.2, 9.0, 60, -6, d=1.4)
S('citybadge', w('kingdom', t) - .05, 221.8, lonlat=WARSAW, off=[0, -150], r=46, size=56, ssize=38, names=[[R2(w('kingdom', t) - .05), 'KINGDOM OF POLAND']],
  states=[{'t': R2(w('kingdom', t) - .05), 'flag': 'ru', 'sub': 'IN NAME ONLY'}, {'t': R2(w('tsar', t)), 'flag': 'ru', 'sub': 'KING: THE RUSSIAN TSAR'}])
E('pop', w('kingdom', t), -9)
# 1830 / 1863 uprisings, crushed
t = 221.97
roll([[w('1830', t) - .05, 1815], [w('1830', t) + .6, 1830], [w('1863', t) + .2, 1863]], w('1830', t) - .1, 227.8, **DATE, rd=.7, label='UPRISINGS', accent='#ff7a59', skew=-.08)
M(221.7, 21.6, 51.9, 11.0, 66, 20, d=1.5)
S('swords', w('rose', t) - .1, 229.6, points=[WARSAW, [22.6, 51.25], [20.0, 50.9], [22.2, 53.1]], step=.18, size=36)
E('swords', w('rose', t), -7)
t = 227.94
cr = w('crushed', t)
S('xmark', cr - .05, 230.2, lonlat=WARSAW, size=56)
shake(cr + .05, .02); E('slam', cr, -5)
# the name fades: Kingdom of Poland -> Vistula Land
t = 230.46
M(230.2, 20.7, 52.1, 7.5, 56, -8, d=1.4)
vl = w('vistula', 234.79)
S('rename', w('name', t) - .1, 238.0, lonlat=WARSAW, off=[70, -170], old='KINGDOM OF POLAND', osize=50, strike=R2(w('fade', t) + .1), text='VISTULA LAND', tn=R2(vl), size=74)
pline('r_vistula', vl - .2, 238.0, draw=1.4, color='#8fd3ff', glow=6, width=3.5, fout=.8)
E('swipe', w('fade', t) + .1, -8); E('typing', vl, -10)
# Maria Sklodowska -> Marie Curie
t = 238.09
y = w('1867', t)
roll([[y - .05, 1863], [y - .05 + .8, 1867]], y - .05, w('under', t) + .5, **DATE, rd=.75, label='BORN IN WARSAW', accent='#8fe3a8', enter='drop', lpos='bottom')
M(y - .3, 21.0, 52.24, 5.5, 50, 14, d=1.5)
gi, wa, mv, pa = w('girl', t), w('warsaw', t), w('moved', 244.39), w('paris', 244.39)
portrait('portraits/curie.jpg', gi - .1, 247.3, (1480, 390), 'MARIA SKŁODOWSKA', 'BORN IN WARSAW, 1867', PORT['curie'], toMap={'t': R2(pa + .3), 'lonlat': PARIS, 'scale': .34})
city('warsaw', wa - .05, 246.5)
E('shutter', gi, -8); E('marker', wa, -9)
route([WARSAW, [13.4, 52.52], [6.9, 50.9], PARIS], mv - .1, 251.8, draw=2.0, color=LGOLD, width=6, nodes=[PARIS])
M(mv - .3, 11.8, 51.0, 13.0, 70, 0, d=1.9)
city('paris', pa - .05, 258.8)
S('rename', w('became', 244.39) - .1, 251.6, lonlat=PARIS, off=[80, -160], old='MARIA SKŁODOWSKA', osize=46, text='MARIE CURIE', tn=R2(w('marie', 244.39)), size=74)
E('whoosh_soft', mv, -7); E('marker', pa, -8)
t = 247.61
y = w('1898', t)
roll([[y - .05, 1867], [y - .05 + .8, 1898]], y - .05, w('she', t) + .4, **DATE, rd=.75, label='A NEW ELEMENT', accent='#ffb347', skew=-.1)
M(y - .3, 2.8, 49.0, 6.5, 58, 10, d=1.6)
el = w('element', t)
punch(el, .12); E('sparkle', el, -10)
t = 251.93
po = w('polonium', t)
S('ptile', po - .1, 258.8, xy=[1400, 440], size=320, num=84, sym='Po', name='POLONIUM', sub='NAMED AFTER POLAND', ssize=42)
E('pop', po, -6)
t = 255.16
M(255.0, 13.0, 51.4, 14.5, 80, 0, d=2.4)
zfill('p1783', w('periodic', t) - .1, 259.6, alpha=0, edge=LGOLD, ew=3, glow=10, fin=.3, fout=.6)
E('ding', w('table', t), -10)

# =====================================================================================
# CHAPTER 4 - REBORN (259.6-333)
# =====================================================================================
S('ccard', 259.60, 263.60, part='PART FOUR', text='REBORN', sub='1918 – 1939', corner=True, fin=.5, fout=.6)
E('swipe', 260.0, -8)
t = 262.06
y = w('1918', t)
roll([[y - .05, 1898], [y - .05 + .8, 1918]], y - .05, w('something', t) + .4, **DATE, rd=.75, label='THE EMPIRES FALL', accent='#c9a7ff', tick=8)
M(y - .3, 21.0, 51.8, 19.0, 78, -6, d=1.6)
t = 266.58
co = w('collapsed', t)
for zone, key, nm, cam, ll in (('ru1914', 'ru', 'russia', (27.4, 53.6, 14.0, 64, 6), [28.5, 54.4]), ('de1914', 'de_emp', 'germany', (14.8, 52.2, 14.0, 64, -6), [12.0, 51.8]),
                                ('ah1914', 'habsburg', 'austria-hungary', (18.8, 48.4, 14.0, 64, 6), [19.5, 47.6])):
    tt = w(nm, co)
    own(zone, key, 260.2, tt + 1.7, alpha=.55, fin=1.0, fout=.9, to={'t': R2(tt + .1), 'color': GREY, 'dur': .5, 'alpha': .45})
    chip(key, ll, 262.4, tt + .25, text={'ru': 'RUSSIA', 'de_emp': 'GERMANY', 'habsburg': 'AUSTRIA-HUNGARY'}[key], grp='empires14')
    S('xmark', tt + .05, tt + 1.6, lonlat=ll, size=50)
    M(tt - .35, *cam, d=.9)
    punch(tt + .1, .1); shake(tt + .15, .012)
    E('whoosh_fast', tt - .15, -8); E('hit', tt + .1, -7)
M(co - .3, 21.0, 51.6, 19.5, 80, 0, d=1.1)
# 11 November 1918: Poland is back
t = 274.95
roll([[w('eleventh', t) - .05, 1918]], w('eleventh', t) - .1, 279.5, **DATE, label='11 NOVEMBER', accent='#ffffff', plate='rgba(120,14,28,.82)', enter='drop')
E('typing', w('eleventh', t) + .3, -10)
bk = w('back', t)
M(bk - .5, 20.0, 52.0, 12.5, 72, 0, d=1.5)
zf('pl1920', 'pl', bk - .05, 316.6, reveal='circle', dur=1.1, box=BOX, fout=.6, alphaAt=[[w('stitch', 282.2), 287.6, .35]])
S('flash', bk, None, alpha=.45)
punch(bk + .05, .22); E('boom', bk, -4); E('revswell', bk - .9, -8)
# Pilsudski
t = 279.71
pi = w('pilsudski', t)
portrait('portraits/pilsudski.jpg', pi - .5, 283.2, (1480, 390), 'JÓZEF PIŁSUDSKI', 'CHIEF OF STATE', PORT['pilsudski'])
E('shutter', pi - .4, -8)
M(pi - .5, 20.8, 52.0, 11.0, 64, -10, d=1.6)
# stitched from three empires: the 1920 land as a patchwork of its 1914 owners, seams stitched in white
t = 282.26
st = w('stitch', t)
M(st - .3, 20.4, 51.6, 11.0, 86, 0, d=1.4)
for i, (zone, key, ll) in enumerate((('pl20_de', 'de_emp', [17.0, 52.6]), ('pl20_ru', 'ru', [22.0, 52.4]), ('pl20_ah', 'habsburg', [21.0, 49.9]))):
    own(zone, key, w('three', t) - .1 + i * .3, 287.8, alpha=.62, fin=.4, ew=2.5, dash=[7, 7], fout=.8)
    chip(key, ll, w('three', t) + i * .3, 287.6, off=[0, -70], r=32, grp='patch')
    E('pop', w('three', t) + i * .3, -10)
S('pills', w('laws', t) - .3, 287.7, xy=[1300, 640], w=520, size=50, step=round(w('money', t) - w('laws', t), 2), rows=[['3', 'LEGAL SYSTEMS'], ['3', 'CURRENCIES']])
# the corridor, East Prussia cut off, Danzig a free city
t = 287.90
co = w('corridor', t)
M(287.6, 19.2, 53.6, 10.5, 60, -10, d=1.5)
zf('eprussia', 'de', co - .1, 333.4, reveal='circle', dur=.8, alpha=.62, fout=.8)
leader([18.0, 53.55], 'CORRIDOR', co, 292.2, sub='TO THE SEA', size=56, ssize=40, h=150, dx=-80, grp='corridor')
leader([21.0, 54.1], 'EAST PRUSSIA', co + .5, 292.2, sub='GERMANY', size=50, ssize=38, h=120, dx=80, grp='corridor')
E('whoosh_soft', co - .2, -8)
t = 292.33
dz = w('danzig', t)
M(dz - .4, 18.7, 54.25, 5.0, 50, 14, d=1.3)
zf('danzig', 'danzig', dz - .05, 333.4, reveal='circle', dur=.6, alpha=.82, fout=.8, alphaAt=[[296.5, 333.4, .75]])
fchip('danzig', dz + .1, 296.2, lonlat=GDANSK, off=[0, -130], r=44, text='DANZIG', sub='FREE CITY', subAt=R2(w('free', t)), size=56, ssize=40)
E('flag', dz, -7); punch(w('free', t), .1)
# the east: war with Soviet Russia
t = 296.38
M(296.1, 24.2, 52.2, 12.5, 68, 10, d=1.6)
S('swords', w('fight', t) - .1, 300.0, points=[[25.6, 53.4], [26.0, 51.6], [25.0, 50.0]], step=.15, size=34)
E('swords', w('fight', t), -8)
t = 300.21
y = w('1920', t)
roll([[y - .05, 1918], [y - .05 + .8, 1920]], y - .05, w('red', t) + .3, **DATE, rd=.75, label='WAR WITH THE SOVIETS')
M(y - .3, 23.2, 52.7, 11.0, 62, 22, d=1.4)
ma = w('marched', t)
for i, pth in enumerate([[[28.0, 54.6], [24.5, 53.6], [21.4, 52.6]], [[28.2, 53.0], [24.8, 52.4], [21.6, 52.2]], [[27.6, 51.2], [24.6, 51.6], [21.9, 51.9]]]):
    route(pth, ma - .1 + i * .2, 304.8, draw=1.6, color=RED, width=7, solid=True)
city('warsaw', w('warsaw', t) - .05, 311.5, color=LGOLD)
E('taiko', ma, -5); E('whoosh_fast', ma + .4, -8)
# 16 August: Pilsudski strikes back from the Wieprz
t = 303.82
roll([[w('sixteenth', t) - .05, 1920]], w('sixteenth', t) - .1, 308.7, **DATE, label='16 AUGUST', accent='#8fd0ff', lpos='bottom')
sb = w('struck', t)
M(sb - .4, 22.4, 52.1, 8.5, 56, -6, d=1.2)
pline('r_wieprz', sb - .4, 308.7, draw=.8, color=LGOLD, glow=8, width=4)
for i, pth in enumerate([[[22.3, 51.4], [22.8, 52.1], [23.6, 52.9]], [[22.0, 51.5], [22.3, 52.5], [22.9, 53.3]]]):
    route(pth, sb + i * .2, 308.7, draw=1.3, color='#ffffff', width=7, solid=True)
punch(sb + .1, .18); shake(sb + .2, .015); E('cannon', sb, -7); E('whoosh_big', sb + .3, -8)
t = 308.81
mi = w('miracle', t)
S('nslam', mi - .05, 312.0, text='MIRACLE ON THE VISTULA', size=96, xy=[960, 870], glow='rgba(255,200,60,.35)', **{'from': 3})
pline('r_vistula', mi - .2, 312.0, draw=1.2, color=LGOLD, glow=10, width=4)
E('slam', mi, -6)
M(mi - .3, 20.4, 52.4, 11.0, 74, 4, d=1.4)
# 1921 Peace of Riga, Poland big again
t = 312.16
y = w('1921', t)
roll([[y - .05, 1920], [y - .05 + .8, 1921]], y - .05, w('peace', t) + .3, **DATE, rd=.75, label='PEACE OF RIGA', accent='#ff5a5a', enter='drop')
ri = w('riga', t)
M(312.0, 23.6, 54.6, 11.0, 66, 14, d=1.5)
city('riga', ri - .05, 316.3)
leader(RIGA, 'PEACE OF RIGA', ri, 316.2, size=56, h=140, dx=-60)
E('marker', ri, -8)
zf('pl38', 'pl', w('fixed', t) - .05, 363.0, reveal='wipe', **{'from': 'west'}, dur=1.3, box=BOX, fout=1.2,
   alphaAt=[[w('divided', 352.29), 362.0, .55]])
t = 316.30
M(316.0, 21.6, 52.0, 13.5, 80, 0, d=1.5)
count(389000, w('big', t) - .1, 321.4, xy=(1430, 300), t=w('three', t), dur=1.6, suffix=' KM²', size=110, label='POLAND AGAIN', lsize=44)
E('tick', w('three', t), -6); E('tick', w('three', t) + .5, -6); E('ding', w('kilometres', t), -10)
t = 321.66
S('rtag', w('third', t) - .3, 328.9, tag='31%', text='SPOKE ANOTHER LANGUAGE', xy=[150, 150], size=62)
for nm, ll in (('UKRAINIANS', [24.6, 49.4]), ('JEWS', [21.3, 51.5]), ('BELARUSIANS', [25.6, 53.1]), ('GERMANS', [17.2, 52.5])):
    maptext(nm, ll, w(nm.lower(), t) - .05, 328.9, size=.36, step=.03, grp='minorities')
M(321.4, 21.4, 51.8, 12.5, 70, -8, d=1.6)
t = 329.22
M(329.0, 21.4, 52.0, 11.5, 86, 0, d=1.6)
zfill('pl38', w('remember', t), 333.2, alpha=0, edge=LGOLD, ew=3.5, glow=12, fin=.3, fout=.6)
E('ding', w('shape', t), -9)
S('title', w('last', 330.57) - .1, 333.2, lines=[['LESS THAN', 60, '#ffffff'], ['20 YEARS', 110, 'gold']], xy=[960, 200], stagger=.14)

# =====================================================================================
# CHAPTER 5 - ERASED AGAIN (333-396)
# =====================================================================================
S('ccard', 333.00, 337.00, part='PART FIVE', text='ERASED AGAIN', sub='1939 – 1945', corner=True, fin=.5, fout=.6)
E('swipe', 333.4, -8)
t = 335.48
y = w('1939', t)
roll([[y - .05, 1921], [y - .05 + .8, 1939]], y - .05, w('nazi', t) + .2, **DATE, rd=.75, label='THE SECRET PACT', accent='#7cc8ff', skew=-.12, lpos='bottom')
nz, so, pa = w('nazi', t), w('soviet', t), w('pact', t)
M(335.2, 21.5, 52.2, 15.5, 76, 0, d=1.6)
M(nz - .35, 15.6, 52.0, 12.0, 64, -8, d=1.0)
zf('de39', 'nazi', nz - .05, 363.0, reveal='circle', dur=.9, alpha=.6, fout=1.0)
M(so - .35, 27.8, 53.2, 12.0, 64, 8, d=1.0)
zf('su39', 'su', so - .05, 363.0, reveal='circle', dur=.9, alpha=.55, fout=1.0)
kb('archive/pact1939.jpg', pa - .2, 344.8, [0, .04, 1.0], [.06, .14, .9], caption='MOSCOW, 23 AUGUST 1939: STALIN AND RIBBENTROP', credit='BUNDESARCHIV BILD 183-H27337 · CC BY-SA 3.0 DE', fout=.4)
E('shutter', pa - .2, -8)
M(pa - .3, 21.2, 52.2, 14.5, 78, 0, d=1.1)
E('whoosh_fast', nz - .15, -8); E('flag', nz, -9); E('whoosh_fast', so - .15, -8); E('flag', so, -9); E('hit', pa, -6)
t = 340.72
se = w('secret', t)
S('stamp', se - .05, 344.8, text='SECRET', xy=[1320, 620], size=120, plate='#f2ead9')
punch(se, .14); E('stamp', se, -5)
# 1 and 17 September
t = 345.02
roll([[w('first', t) - .05, 1939]], w('first', t) - .1, 348.4, **DATE, label='1 SEPTEMBER', accent='#9aa3ad', skew=-.1)
inv = w('invaded', t)
kb('archive/border1939.jpg', w('first', t) - .25, w('west', t) + .25, [0, .04, 1.0], [.08, .12, .9], caption='GERMAN SOLDIERS REMOVE A POLISH BORDER BARRIER', credit='BUNDESARCHIV BILD 146-1979-056-18A · CC BY-SA 3.0 DE', fout=.3, flash=False)
E('slide', w('first', t) - .25, -10)
M(344.8, 19.4, 52.3, 12.0, 66, -14, d=1.3)
for i, pth in enumerate([[[14.6, 52.5], [17.2, 52.4], [19.6, 52.2]], [[16.6, 54.1], [18.2, 53.4], [19.6, 52.8]], [[18.5, 50.2], [19.5, 50.8], [20.4, 51.3]],
                         [[20.8, 53.9], [20.9, 53.2], [21.0, 52.6]]]):
    route(pth, w('west', t) + .05 + i * .15, 348.5, draw=1.0, color='#f1f3f5', width=8, solid=True)
shake(inv + .2, .02); E('cannon', inv, -6); E('whoosh_big', inv + .3, -8)
t = 348.57
roll([[w('seventeenth', t) - .05, 1939]], w('seventeenth', t) - .1, 352.1, **DATE, label='17 SEPTEMBER', accent='#e0353f', enter='drop')
iv2 = w('invaded', t)
M(348.3, 25.0, 52.2, 12.0, 66, 10, d=1.3)
for i, pth in enumerate([[[28.4, 53.6], [26.2, 53.3], [24.0, 53.0]], [[28.6, 51.6], [26.5, 51.5], [24.4, 51.4]], [[27.6, 49.8], [26.0, 49.9], [24.4, 49.9]]]):
    route(pth, iv2 - .2 + i * .15, 352.1, draw=1.2, color='#ffd21e', width=8, solid=True)
shake(iv2 + .2, .02); E('cannon', iv2, -6); E('whoosh_big', iv2 + .3, -8)
# divided along four rivers (the 28 Sept line): Pisa (label only), Narew, Bug, San
t = 352.29
M(352.0, 22.4, 52.2, 10.0, 78, 0, d=1.5)
E('hit', w('divided', t), -7)
pi_, na_, bu_, sa_ = w('pisa', t), w('ˈnɑ*', t), w('buːɡ*', t), w('san', t)
maptext('PISA', [21.25, 53.45], pi_ - .05, 360.0, size=.24, step=.04, color='#ffffff', grp='rivers')
pline('r_narew39', na_ - .1, 360.0, draw=.6, color=LGOLD, glow=10, width=6)
maptext('NAREW', [21.75, 53.25], na_ - .05, 360.0, size=.24, step=.04, grp='rivers')
pline('r_bug39', bu_ - .1, 360.0, draw=1.0, rev=True, color=LGOLD, glow=10, width=6)
maptext('BUG', [23.4, 51.7], bu_ - .05, 360.0, size=.28, step=.04, grp='rivers')
pline('r_san39', sa_ - .1, 360.0, draw=.6, color=LGOLD, glow=10, width=6)
maptext('SAN', [22.7, 49.7], sa_ - .05, 360.0, size=.28, step=.04, grp='rivers')
for tt in (pi_, na_, bu_, sa_):
    E('marker', tt, -10)
FOL.append(dict(a=R2(na_ - .2), b=R2(sa_ + 1.2), t0=R2(na_ - .2), dur=R2(sa_ - na_ + .8), lead=.02,
                path=[[21.85, 53.3], [22.4, 52.8], [23.3, 52.2], [23.8, 51.4], [23.2, 50.6], [22.6, 49.8]]))
t = 360.12
S('pills', w('waited', t) - .3, 366.8, xy=[1260, 260], w=560, size=56, step=round(w('lasted', t) - w('waited', t), 2), rows=[['123', 'YEARS WAITED'], ['20', 'YEARS LASTED']])
M(359.9, 21.4, 52.0, 13.5, 82, 0, d=2.2)
E('heartbeat', w('lasted', t), -9)
# Warsaw 1944: the uprising, 63 days, the city burned
t = 367.12
y = w('1944', t)
roll([[y - .05, 1939], [y - .05 + .8, 1944]], y - .05, w('warsaw', t) + .3, **DATE, rd=.75, label='WARSAW RISES', accent='#e8dcc0', plate='rgba(34,24,10,.80)')
M(y - .3, 21.0, 52.25, 5.0, 46, -18, d=1.8)
wa = w('warsaw', t)
city('warsaw', wa - .05, 383.6, color=LGOLD, alpha=.55, to={'t': R2(w('burned', 370.89)), 'color': '#c2410c', 'alpha': .7, 'dur': 1.4}, fout=1.2)
city('warsaw', w('block', 370.89), 383.6, color='#4b4d52', alpha=.78, edge=None, fin=2.2, fout=1.2)
leader(WARSAW, 'WARSAW UPRISING', wa, 370.7, size=58, h=150, dx=-50)
E('marker', wa, -8)
t = 370.89
count(63, w('sixty-three', t) - .3, 376.4, xy=(1420, 300), t=w('sixty-three', t) - .15, dur=1.0, raw=True, size=170, label='DAYS', lsize=56, color='#ffffff', glow='rgba(255,90,40,.35)')
M(370.6, head=10, d=3.0, pd=.004)
E('tick', w('days', t), -7); E('cannon', w('crushed', t), -10); E('wind', w('burned', t), -10)
t = 378.27
M(378.0, 21.0, 52.25, 7.0, 62, 2, d=3.0)
kb('archive/warsaw1945.jpg', w('january', t) - .15, 383.95, [0, .08, 1.0], [.14, .26, .86], caption='WARSAW, JANUARY 1945', credit='PUBLIC DOMAIN', fout=.6)
E('wind', w('january', t), -9)
# the darkest chapter: everything quiet, no sound effects, plain text
t = 383.96
S('grade', 383.8, 397.2, sat=.45, sepia=.15, bright=.72, fade=1.2)
S('vignette', 384.0, 397.0, strength=.7)
M(383.7, 20.0, 52.0, 13.5, 84, 0, d=4.0)
S('title', w('five', 387.37) - .05, 392.3, lines=[['5–6 MILLION', 108, '#ffffff'], ['POLISH CITIZENS KILLED', 54, '#e8e3d6', 800]], xy=[960, 480], stagger=.2, **{'from': .25}, fly=.6, grp='dark')
S('title', w('half', 392.51) - .3, 397.0, lines=[['ABOUT HALF', 92, '#ffffff'], ['WERE JEWS', 92, '#ffffff']], xy=[960, 480], stagger=.25, **{'from': .25}, fly=.6, grp='dark')

# =====================================================================================
# CHAPTER 6 - THE MOVE (396-489.2)
# =====================================================================================
S('ccard', 396.80, 400.80, part='PART SIX', text='THE MOVE', sub='1945', corner=True, fin=.5, fout=.6)
E('swipe', 397.2, -8)
t = 398.48
y = w('1945', t)
roll([[y - .05, 1944], [y - .05 + .8, 1945]], y - .05, w('as', t) + .4, **DATE, rd=.75, label='YALTA', accent='#8fe3a8', enter='drop', lpos='bottom')
M(398.2, 28.5, 49.0, 13.0, 66, 8, d=2.0)
ya = w('yalta', t)
M(ya - .5, 33.6, 45.6, 7.0, 54, 20, d=1.5)
city('yalta', ya - .05, 408.0)
leader(YALTA, 'YALTA', ya, 407.8, sub='CRIMEA', size=58, ssize=40, h=140, dx=-60)
E('whoosh_big', ya - .5, -7); E('marker', ya, -8)
for i, (nm, fl, cnt) in enumerate((('roosevelt', 'us', 'USA'), ('churchill', 'gb', 'UK'), ('stalin', 'su', 'USSR'))):
    tt = w(nm, t)
    x = 560 + i * 400
    portrait('yalta_big3.jpg', tt - .1, 407.9, (x, 330), nm.upper(), None, YALTA_FACE[nm], size=125, nsize=52, shape='circle', fromxy=[0, 260])
    fchip(fl, tt + .2, 407.9, xy=[x + 100, 232], r=34, grp='yalta')
    E('shutter', tt - .05, -9)
# Stalin keeps the east: the lost east turns Soviet
t = 408.07
M(407.8, 23.4, 52.0, 12.0, 70, -8, d=1.8)
zf('pl_kept', 'pl', 407.9, 489.6, reveal='fade', dur=.6, box=BOX, edge=None, fout=.01)
ke = w('keep', t)
zf('pl_lost', 'pl', 407.9, 490.4, reveal='fade', dur=.6, box=BOX, edge='#ffffff', ew=2, fout=1.0, to={'t': R2(ke), 'color': COL['su'], 'dur': .9, 'alpha': .8},
   alphaAt=[[452.0, 460.0, 1.0]])
chip('su', [26.6, 51.6], ke + .1, 420.0, text='SOVIET UNION')
punch(ke + .1, .14); E('flag', ke, -7)
# the Curzon Line (labelled only along the Bug stretch: facts.md G)
t = 412.74
bo = w('border', t)
M(bo - .4, 23.6, 51.8, 9.5, 72, 6, d=1.4)
pline('cut_east', bo - .1, 489.6, draw=1.6, width=4, color='#ffffff', glow=8, fout=.8)
cz = w('curzon', t)
pline('curzon_bug', cz - .1, 420.0, draw=1.6, width=6, color=LGOLD, glow=10)
leader([23.62, 51.55], 'CURZON LINE', cz, 419.8, size=60, h=150, dx=-60)
fchip('gb', w('british', t) - .05, 419.8, xy=[1420, 200], r=42, text='BRITISH', sub='DRAWN IN 1919', subAt=R2(w('1919', t)), size=54, ssize=40)
E('marker', cz, -7); E('pop', w('british', t), -9)
FOL.append(dict(a=R2(cz - .1), b=R2(cz + 2.6), t0=R2(cz - .1), dur=2.0, lead=.02, path=D['lines']['curzon_bug'][::4]))
# paid in the west, with German land
t = 420.04
pw = w('paid', t)
M(pw - .4, 16.6, 52.6, 11.0, 64, -12, d=1.3)
zf('pl_gw', 'de', w('germany', t) - .05, 489.6, reveal='circle', dur=.9, box=BOX, alpha=.7, fout=.01, to={'t': R2(w('control', 425.34)), 'flag': 'pl', 'dur': .9, 'alpha': FA})
zf('eprussia', 'de', w('germany', t) - .05, 444.7, reveal='circle', dur=.9, alpha=.7, fout=.5)
punch(pw, .14); E('cash', pw, -6); E('flag', w('germany', t), -8)
# Potsdam: the Oder and the Neisse
t = 425.34
po = w('potsdam', t)
M(po - .45, 13.7, 52.35, 6.0, 52, -16, d=1.4)
city('potsdam', po - .05, 430.0)
leader(POTSDAM, 'POTSDAM', po, 429.8, sub='SUMMER 1945', size=58, ssize=40, h=140, dx=-60)
E('marker', po, -8)
kb('archive/potsdam.jpg', w('summer', t) - .25, w('two', t) - .1, [0, .12, 1.0], [.12, .22, .9], caption='POTSDAM, JULY 1945', credit='U.S. NATIONAL ARCHIVES', fout=.3)
E('shutter', w('summer', t) - .25, -10)
od, ne_ = w('oder', t), w('ˈnaɪ*', t)
M(od - .4, 15.1, 52.2, 9.0, 74, 0, d=1.2)
pline('r_oder', od - .1, 507.0, draw=1.2, color='#8fd3ff', glow=8, width=4, fout=.8)
pline('r_neisse', ne_ - .1, 507.0, draw=1.0, color='#8fd3ff', glow=8, width=4, fout=.8)
maptext('ODER', [15.0, 53.0], od - .05, 436.5, size=.3, step=.04, grp='on')
maptext('NEISSE', [14.55, 51.5], ne_ - .05, 436.5, size=.3, step=.04, grp='on')
ct = w('control', t)
punch(ct + .1, .18); E('flag', ct, -6); E('hit', ct + .1, -8)
M(ct - .4, 16.8, 52.5, 11.5, 70, 8, d=1.2)
t = 433.56
S('stamp', w('officially', t) - .05, 436.8, text='PROVISIONAL', xy=[1330, 640], size=96, color='#b86e00', plate='#f2ead9')
E('stamp', w('officially', t), -6)
# Szczecin, west of the Oder
t = 436.98
sz = w('ˈʃt*', t)
M(sz - .45, 14.9, 53.3, 7.0, 56, 14, d=1.4)
city('szczecin', sz - .05, 441.3)
S('citybadge', sz - .05, 441.3, lonlat=SZCZECIN, off=[0, -140], r=44, size=58, ssize=38, names=[[R2(sz - .05), 'SZCZECIN']],
  states=[{'t': R2(sz - .05), 'flag': 'de', 'sub': 'WEST OF THE ODER'}, {'t': R2(w('poland', t)), 'flag': 'pl', 'sub': 'TO POLAND'}])
E('marker', sz, -8); E('flag', w('poland', t), -8)
# East Prussia split in two
t = 441.53
M(441.2, 20.9, 54.0, 8.5, 66, -10, d=1.4)
maptext('EAST PRUSSIA', [20.6, 54.05], w("germany's", t), 447.0, size=.3, step=.04)
zfill(['ep_south', 'ep_north'], w('split', t) - .05, 452.6, alpha=0, edge='#ffffff', ew=3, glow=10, fin=.2, fout=.6)
E('paper', w('split', t), -6); shake(w('split', t) + .1, .012)
t = 444.70
M(444.5, 20.7, 53.8, 8.0, 62, 6, d=1.0)
zf('ep_south', 'de', 444.4, 489.6, reveal='cut', alpha=.7, box=BOX, edge=None, fout=.01, to={'t': R2(w('poland', t)), 'flag': 'pl', 'dur': .8, 'alpha': FA})
E('flag', w('poland', t), -8); punch(w('poland', t), .1)
t = 447.00
kg = w('koenigsberg', t)
M(446.8, 20.6, 54.75, 5.5, 50, -14, d=1.3)
zf('ep_north', 'de', 444.4, 490.4, reveal='cut', alpha=.7, edge=None, fout=1.0, to={'t': R2(w('soviet', t)), 'color': COL['su'], 'dur': .8, 'alpha': .8})
city('kaliningrad', kg - .05, 452.6)
S('citybadge', kg - .05, 452.7, lonlat=KALI, off=[0, -140], r=44, size=58, ssize=38, names=[[R2(kg - .05), 'KÖNIGSBERG'], [R2(w('kaliningrad', t)), 'KALININGRAD']],
  states=[{'t': R2(kg - .05), 'flag': 'de', 'sub': 'GERMANY'}, {'t': R2(w('soviet', t)), 'flag': 'su', 'sub': 'SOVIET UNION'}])
E('marker', kg, -8); E('flag', w('soviet', t), -8); E('typing', w('kaliningrad', t), -10)
# lost in the east, gained in the west (America BOUGHT / WON move)
t = 452.84
lo = w('lost', t)
M(lo - .4, 26.0, 51.6, 11.0, 62, 8, d=1.1)
zfill('pl_lost', lo - .05, lo + 1.6, alpha=0, edge='#ffffff', ew=3, glow=14, fin=.15, fout=.6)
icon('remove_circle', lo, 460.6, ll=[26.0, 51.6], big=True, color='#b3121f', label='LOST', size=74, lsize=46)
count(46, w('half', t) - .2, 457.2, xy=(1450, 300), t=w('half', t) - .1, dur=.8, raw=True, suffix='%', size=140, label='OF PRE-WAR LAND', lsize=44, color='#ffffff', glow='rgba(255,60,60,.35)')
punch(lo + .05, .16); E('whoosh_in', lo - .1, -7); E('hit', lo, -6)
t = 457.31
we = w('west', t)
M(we - .4, 16.4, 52.8, 11.0, 62, -8, d=1.1)
zfill(['pl_gw', 'ep_south'], we - .05, we + 1.6, alpha=0, edge='#ffffff', ew=3, glow=14, fin=.15, fout=.6)
icon('add_circle', we, 460.6, ll=[16.4, 52.6], big=True, color=GREEN, label='GAINED', size=64, lsize=46)
S('rtag', w('less', t) - .05, 460.6, tag='MUCH LESS', xy=[150, 150], size=60)
punch(we + .05, .12); E('whoosh_in', we - .1, -7); E('hit', we, -7)
# whole cities changed countries: three renames, a push-in each, heading flipping
t = 460.82
M(460.6, 19.2, 52.4, 13.0, 78, 0, d=1.4)
for key, ll, old, new, sent, hd in (('szczecin', SZCZECIN, 'STETTIN', 'SZCZECIN', 463.45, -10), ('gdansk', GDANSK, 'DANZIG', 'GDAŃSK', 465.78, 10),
                                     ('wroclaw', WROCLAW, 'BRESLAU', 'WROCŁAW', 467.88, -10)):
    a = w('stettin' if key == 'szczecin' else 'danzig' if key == 'gdansk' else 'breslau', sent)
    bc = w('became', sent)
    M(a - .4, ll[0] + .3, ll[1] - .1, 7.5, 58, hd, d=.9)
    city(key, a - .05, 470.2, color=LGOLD, alpha=.5)
    S('mapswap', a - .05, 470.2, lonlat=ll, old=old, text=new, tn=R2(bc + .25), size=.34, grp='renames')
    E('whoosh_fast', a - .3, -9); E('typing', bc + .25, -11)
# people moved with the borders
t = 470.31
M(470.1, 20.4, 52.1, 14.5, 74, 0, d=1.6)
t = 472.65
S('flow', w('two', t) - .2, 480.1, color=LGOLD, width=4, step=.2, draw=1.3, paths=[[LWOW, WROCLAW, .15], [[25.3, 54.7], [18.6, 54.2], -.12], [[23.8, 53.7], [15.4, 53.4], -.1], [[25.9, 51.0], [16.2, 51.9], .1]],
  label={'text': '~2 MILLION POLES', 'll': [25.6, 50.5], 'size': 48}, grp='flows')
E('whoosh_soft', w('two', t), -9)
t = 476.28
S('flow', w('millions', t) - .2, 480.1, color='#eef1f5', width=4, step=.2, draw=1.3, paths=[[[17.4, 50.8], [13.4, 51.1], -.15], [[16.6, 54.1], [12.8, 53.7], .15], [[20.5, 53.9], [13.9, 52.8], .12]],
  label={'text': 'MILLIONS OF GERMANS', 'll': [12.6, 52.1], 'size': 48}, grp='flows')
E('whoosh_soft', w('millions', t), -9)
# Lwow's library and professors move to Wroclaw; one city moves into another
t = 480.17
lv = w('lvoof', t)
M(lv - .4, 20.6, 50.6, 9.5, 60, 12, d=1.5)
city('lviv', lv - .05, 489.0, color=LGOLD)
leader(LWOW, 'LWÓW', lv, 486.0, size=56, h=120, dx=40, grp='lviv')
icon('menu_book', w('library', t), 486.0, ll=[24.1, 50.25], color='#7a4a12', label='LIBRARY', size=40, lsize=40)
route([LWOW, [20.5, 50.6], WROCLAW], w('library', t) + .4, 488.8, draw=2.2, color=LGOLD, width=6, nodes=[WROCLAW])
city('wroclaw', w('vrotswaf', t) - .05, 489.0, color=LGOLD)
leader(WROCLAW, 'WROCŁAW', w('vrotswaf', t), 489.0, size=56, h=120, dx=-40, grp='lviv')
E('marker', lv, -9); E('paper', w('library', t), -9); E('marker', w('vrotswaf', t), -9)
t = 486.13
S('ghost', w('one', t) - .1, 489.4, names=['city_lviv'], to=WROCLAW, color=LGOLD, alpha=.7, delay=.1, move=1.6)
M(486.0, 18.6, 50.9, 7.0, 56, -4, d=1.8)
E('whoosh_soft', w('one', t) + .4, -8)

# =====================================================================================
# CHAPTER 7 - FINAL (489.2-564.5)
# =====================================================================================
S('ccard', 489.20, 493.20, part='PART SEVEN', text='THE NEW MAP', sub='1945 – TODAY', corner=True, fin=.5, fout=.6)
E('swipe', 489.6, -8)
zf('pl45', 'pl', 489.5, 563.0, reveal='cut', box=BOX, fout=1.5, alphaAt=[[542.6, 546.3, .55]])
t = 491.75
M(491.5, 14.9, 52.2, 9.5, 68, -10, d=1.6)
pline('r_oder', w('border', t) - .2, 507.0, draw=.01, color=LGOLD, glow=10, width=5, dash=[16, 10], flowSpeed=30, fout=.8)
pline('r_neisse', w('border', t) - .2, 507.0, draw=.01, color=LGOLD, glow=10, width=5, dash=[16, 10], flowSpeed=30, fout=.8)
E('marker', w('border', t), -9)
t = 496.00
ea = w('east', t)
M(ea - .4, 12.6, 52.2, 10.0, 62, -6, d=1.1)
zf('ddr', 'ddr', ea - .05, 502.6, reveal='circle', dur=.8, fout=.8)
fchip('ddr', ea + .1, 501.6, lonlat=[12.4, 52.4], off=[0, -120], r=40, text='EAST GERMANY', grp='germanys', sub='ACCEPTED 1950', subAt=R2(w('1950', t)), size=50, ssize=38)
E('flag', ea, -8)
t = 499.01
we = w('west', t)
M(we - .4, 9.8, 51.2, 11.0, 62, 6, d=1.1)
zf('frg', 'de', we - .05, 502.6, reveal='circle', dur=.8, fout=.8)
fchip('de', we + .1, 501.6, lonlat=[9.0, 50.6], off=[0, -120], r=40, text='WEST GERMANY', grp='germanys', sub='1970', subAt=R2(w('1970', t)), size=50, ssize=38)
E('flag', we, -8)
t = 501.68
y = w('1990', t)
roll([[y - .05, 1970], [y - .05 + .8, 1990]], y - .05, w('did', t) + .3, **DATE, rd=.75, label='BORDER TREATY', accent='#ffb347', skew=-.1)
un = w('united', t)
M(un - .4, 14.2, 52.0, 12.0, 70, 0, d=1.3)
zf('de_today', 'de', un - .05, 522.0, reveal='fade', dur=.7, fout=.8, alphaAt=[[507.0, 522.0, .7]])
fi = w('final', t)
S('stamp', fi - .05, 506.8, text='FINAL', xy=[1320, 640], size=120, color='#1a8a40', plate='#f2ead9')
S('flash', fi, None, alpha=.35)
punch(fi, .18); shake(fi + .05, .012); E('stamp', fi, -4); E('boom', fi, -8)
# 2004 EU, 2007 Schengen
t = 507.10
y = w('2004', t)
roll([[y - .05, 1990], [y - .05 + .8, 2004]], y - .05, w('poland', t) + .3, **DATE, rd=.75, label='EUROPEAN UNION', accent='#c9a7ff', tick=8)
M(y - .3, 19.8, 52.1, 12.0, 72, -8, d=1.5)
fchip('eu', w('european', t) - .1, 512.0, lonlat=WARSAW, off=[0, -130], r=46, text='EUROPEAN UNION', sub='MEMBER SINCE 2004', size=54, ssize=38)
E('flag', w('european', t), -7); E('sparkle', w('union', t), -12)
t = 510.82
dr = w('drive', t)
M(510.6, 14.7, 52.4, 5.0, 48, 16, d=1.6)
route([[15.6, 52.32], [14.55, 52.34], [13.7, 52.45]], dr - .1, 517.4, draw=2.2, color=LGOLD, width=6, nodes=[[14.55, 52.34]])
S('xcard', w('without', t) - .4, 517.4, icon='id_card', text='PASSPORT', xy=[960, 870], size=60, strike=R2(w('passport', t) + .2))
E('whoosh_soft', dr, -8); E('swipe', w('passport', t) + .2, -6)
# Poland today: 312,000 km2, the size of New Mexico, a fifth smaller than before the war
t = 517.71
M(517.4, 19.4, 52.0, 12.5, 80, 0, d=1.5)
count(312000, w('covers', t) - .1, 522.5, xy=(1430, 300), t=w('three', t), dur=1.6, suffix=' KM²', size=110, label='POLAND TODAY', lsize=44)
E('tick', w('three', t), -6); E('tick', w('three', t) + .5, -6)
t = 522.72
nmx = w('new', t)
zf('nm_pl', 'nm', nmx - .05, 527.5, reveal='circle', dur=.9, alpha=.62, edge='#ffffff', ew=2.5, fout=.7)
fchip('nm', nmx + .1, 527.4, xy=[1440, 240], r=42, text='NEW MEXICO', sub='USA', size=54, ssize=38)
zfill('pl38', w('fifth', t) - .1, 528.0, alpha=0, edge=LGOLD, ew=2.5, glow=5, dash=[13, 9], fin=.5, fout=.6)
E('flag', nmx, -8); E('pop', w('fifth', t), -10)
M(nmx - .3, 20.2, 52.0, 12.5, 76, 6, d=1.4)
t = 527.68
donut(69, w('third', t) - .4, 537.2, xy=[1250, 330], r=92, color='#e9e4d8', label='1931 · POLISH MOTHER TONGUE', lsize=34, dur=.9)
donut(97, w('ninety-seven', 532.69) - .3, 537.2, xy=[1250, 700], r=92, color='#ff4d5e', label='2021 · CALL THEMSELVES POLISH', lsize=34, dur=1.0)
M(527.4, 19.6, 51.4, 11.5, 62, -10, d=1.8)
E('pop', w('third', t), -9); E('pop', w('ninety-seven', 532.69), -8)
# the whole country slid west (callback to the hook)
t = 537.41
M(537.2, 20.8, 52.1, 11.5, 84, 0, d=1.3)
zfill('pl38', w('map', t) - .1, 542.6, alpha=0, edge=LGOLD, ew=2.5, glow=5, dash=[13, 9], fin=.5, fout=.6)
S('shift', w('whole', t) - .1, 542.6, **{'from': C38}, to=C45, move=1.6, mdelay=.3, label='{n}+ KM', countMove=200, size=72, lift=80)
E('tick', w('two', t), -7); E('tick', w('two', t) + .5, -7); E('tick', w('two', t) + 1.0, -7)
# redrawn again and again: every outline of the story in turn
t = 542.79
M(542.5, 23.0, 52.6, 16.0, 80, 0, d=2.2)
ag = w('again', t)
# closing montage: the story's archive pictures flash past while every outline is redrawn underneath
rd_ = w('redrawn', t)
for i, (img, r0, r1) in enumerate((('archive/cake_bnf.jpg', [.1, .2, .9], [.15, .25, .85]), ('archive/rejtan.jpg', [.4, .3, .95], [.45, .33, .93]),
                                   ('archive/warsaw1945.jpg', [.1, .2, .9], [.16, .26, .86]), ('archive/potsdam.jpg', [.05, .15, .95], [.1, .2, .9]))):
    kb(img, rd_ - .15 + i * .62, rd_ - .15 + (i + 1) * .62 + .08, r0, r1, fin=.08, fout=.1, flash=False, filter='grayscale(.6) contrast(1.1) brightness(.9)')
    E('shutter', rd_ - .15 + i * .62, -12)
for i, z in enumerate(['cw1600', 'p1783', 'pl1920', 'pl38', 'pl45']):
    zfill(z, ag - .4 + i * .55, (ag + 2.6) if z != 'pl45' else 549.4, alpha=0, edge=LGOLD if z != 'pl45' else '#ffffff', ew=3, glow=8, fin=.2, fout=.5)
    E('pop', ag - .4 + i * .55, -11)
t = 546.43
y = w('1945', t)
roll([[y - .05, 1944], [y - .05 + .8, 1945]], y - .05, w('moved', t) + .5, **DATE, rd=.75, label='A COUNTRY MOVED', accent='#ffd21e')
M(y - .3, 19.4, 52.0, 12.0, 74, -6, d=2.0)
S('flash', y, None, alpha=.3)
E('boom', y, -5)
ntext('THE COUNTRY THAT MOVED', w('moved', t) - .5, 553.0, xy=[960, 880], size=66, glow='#ffd21e', stagger=.03, fout=.8)
E('riser', w('moved', t) - .6, -12)
t = 549.73
M(549.5, 19.8, 52.4, 26.0, 86, 0, d=3.4)
zfill('pl45', 549.4, 553.2, alpha=.0, edge='#ffffff', ew=3.5, glow=14, fin=.01, fout=.8)
zfill('pl38', 549.6, 553.2, alpha=0, edge=LGOLD, ew=2.5, glow=5, dash=[13, 9], fin=.6, fout=.8)
# subscribe
t = 553.30
S('endcard', w('subscribe', t) - .6, None)
E('ding', w('redrawn', t), -8)

# =====================================================================================
# move the v1-timed timeline onto the v2 narration (seven inserted lines)
# =====================================================================================
def _sh(t):
    v = 0.0
    for thr, d, _ in SHIFTS:
        if t >= thr: v = d
    return v


def f2(t): return R2(t + _sh(t))


SPANS = []


def _span(a, b, what):
    """a span that crosses an inserted line: short overlays end where they did (before the line), long ones carry on"""
    sa, sb = _sh(a), _sh(b)
    if sa == sb: return f2(a), f2(b)
    thr = max(x[0] for x in SHIFTS if a < x[0] <= b)
    keep = (b - thr) < 1.5
    SPANS.append((what, a, b, 'ends before the line' if keep else 'runs through the line'))
    return f2(a), (R2(b + sa) if keep else f2(b))


def _inner(o, top=False):
    if isinstance(o, dict):
        for k, v in list(o.items()):
            if top and k == 't': continue
            if k in ('t', 'tn', 'strike', 'subAt', 'holdAt') and isinstance(v, (int, float)): o[k] = f2(v)
            elif k in ('to', 'count', 'toMap') and isinstance(v, dict): _inner(v)
            elif k in ('to', 'states') and isinstance(v, list) and v and isinstance(v[0], dict):
                for x in v: _inner(x)
            elif k in ('names', 'keys') and isinstance(v, list) and v and isinstance(v[0], list) and isinstance(v[0][0], (int, float)):
                for x in v: x[0] = f2(x[0])
            elif k == 'alphaAt':
                for x in v: x[0], x[1] = f2(x[0]), f2(x[1])


for s_ in sc:
    if isinstance(s_['t'], list): s_['t'] = list(_span(s_['t'][0], s_['t'][1], (s_['type'] + ' ' + str(s_.get('text', s_.get('names', s_.get('img', '')))))[:60]))
    else: s_['t'] = f2(s_['t'])
    _inner(s_, top=True)
for m in MV: m['t'] = f2(m['t'])
for p in PU: p[0] = f2(p[0])
for p in SHK: p[0] = f2(p[0])
for fo in FOL:
    a0, b0 = fo['a'], fo['b']; fo['a'], fo['b'] = _span(a0, b0, 'follow'); fo['t0'] = f2(fo['t0'])
EV[:] = [(n, f2(t_), g) for n, t_, g in EV]
for x in SPANS: print('span', *x)

# ---------------- v2-time additions: the seven inserted lines (written with wn() / INS()) ----------------
exec(open(HERE + '/mk_inserts.py').read())

# =====================================================================================
# assemble
# =====================================================================================
# camera: hook moves first (kept), then this script's moves; holds longer than ~4.6 s get a gentle push / pull
H = P['cam2']
MV.sort(key=lambda m: m['t'])
keyt = sorted({s['t'][0] for s in sc if isinstance(s['t'], list) and s['type'] in
               ('icon', 'leader', 'maptext', 'count', 'title', 'nslam', 'rtag', 'stamp', 'portrait', 'route2', 'zflag2', 'pills', 'fchip', 'citybadge', 'rename', 'flow', 'ptile', 'kb', 'silo', 'donut', 'roll', 'ntext')})
added, stt = [], dict(lon=20.6, lat=52.3, dist=17, pitch=80, head=-4)
for i, m in enumerate(MV):
    stt.update({k: m[k] for k in ('lon', 'lat', 'dist', 'pitch', 'head') if k in m})
    t0, nxt = m['t'] + m['d'], (MV[i + 1]['t'] if i + 1 < len(MV) else DUR - 2)
    flip = 1 if (m['t'] * 7.13) % 1 < .5 else -1
    while nxt - t0 > 4.6:
        cand = [x for x in keyt if t0 + 1.6 <= x <= min(t0 + 4.2, nxt - 1.8)]
        ts = min(cand, key=lambda c: abs(c - (t0 + 2.8))) if cand else t0 + min(3.6, (nxt - t0) / 2)
        flip = -flip
        x = dict(t=R2(ts - .35), d=1.5, dist=round(stt['dist'] * (.86 if flip < 0 else 1.12), 2), head=round(stt['head'] + 5 * flip, 1),
                 pitch=round(min(86, max(42, stt['pitch'] + 7 * flip)), 1))
        added.append(x); stt.update({k: x[k] for k in ('dist', 'head', 'pitch')})
        t0 = x['t'] + x['d']
MV += added
MV.sort(key=lambda m: m['t'])
for a, b in zip(MV, MV[1:]):
    if a['t'] + a['d'] > b['t'] - .05:
        a['d'] = R2(max(.6, b['t'] - .05 - a['t']))
moves = H['moves'] + MV
H.update(moves=moves, punch=H.get('punch', []) + PU, shake=H.get('shake', []) + SHK, follow=H.get('follow', []) + FOL)

LAYER = {'grade': 0, 'zflag2': 0, 'zfill': 0, 'ghost': 0, 'spot': 1, 'pline': 1, 'route2': 1, 'flow': 1, 'crowd': 1, 'shift': 1, 'maptext': 1, 'swords': 1, 'xmark': 2.2, 'clouds': 5.5,
         'carrow': 2, 'leader': 2, 'icon': 2, 'citybadge': 2, 'fchip': 2, 'rename': 2, 'mapswap': 2,
         'bigyear': 3, 'title': 3, 'nslam': 3, 'count': 3, 'pills': 3, 'lower3': 3, 'ccard': 4.5, 'stamp': 3, 'rtag': 3, 'ytag': 3, 'xcard': 3, 'ptile': 3,
         'gfill': 0, 'crack': 1, 'silo': 1, 'kb': 2.9, 'ntext': 3, 'roll': 3, 'plate': 3, 'bartext': 2.5, 'donut': 3,
         'photo': 4, 'flapcard': 4, 'portrait': 4, 'scrawl': 4, 'vignette': 5, 'flash': 5, 'endcard': 6}
allsc = hook_scenes + sc
allsc.sort(key=lambda s: LAYER.get(s['type'], 2))
P['scenes'] = allsc
P['duration'] = DUR
P['audio'] = {'vo': 'vo_full.wav', 'vo_start': 0.0, 'vo_gaps': [], 'auto_sfx': False, 'vofx': P['audio'].get('vofx', []),
              'events': P['audio']['events'] + [{'sfx': n, 't': t_, 'gain': g, 'align': 'peak' if n.startswith('whoosh') or n in ('riser', 'revswell') else 'start'} for n, t_, g in EV]}
P['flagImages'] = ['pl', 'de', 'ua', 'by', 'lt', 'eu']
json.dump(P, open(HERE + '/project.json', 'w'), indent=0, ensure_ascii=False)

CH2 = WF2['chapters']
TOOLATE = wn('too', 180.0)
# music: the hook's two sections (epic extended under the title), then one plan per chapter
hs = HM['sections']
hs[-1]['b'] = 56.0; hs[-1]['xf'] = 2.0
music = {'music_db': HM['music_db'], 'duck_db': HM['duck_db'], 'sfx_db': 0, 'fade_out': 5.0, 'sections': hs + [
    # v2: a score made for every chapter (sfx/README.md), placed in v2 time on the chapter starts and story beats
    {'track': 'music_ch1', 'a': 54.6, 'b': CH2[1] + .6, 'offset': 0, 'fade_in': 1.5, 'xf': 1.2},
    {'track': 'music_ch2', 'a': CH2[1] - .2, 'b': 158.0, 'offset': 0, 'fade_in': .2, 'xf': .3},
    {'track': 'music_ch2', 'a': 157.8, 'b': TOOLATE + .05, 'offset': R2(48.45 - (TOOLATE + .05 - 157.8)), 'fade_in': 1.5, 'xf': .3},
    {'track': 'music_ch2', 'a': TOOLATE + 1.4, 'b': R2(TOOLATE + 15.9), 'offset': 50.4, 'fade_in': .3, 'xf': .4},
    {'track': 'music_ch2', 'a': R2(TOOLATE + 15.75), 'b': CH2[2] + .6, 'offset': 76.9, 'fade_in': .4, 'xf': 1.5},
    {'track': 'music_ch3', 'a': CH2[2] - .2, 'b': CH2[3] + .5, 'offset': 0, 'fade_in': .8, 'xf': 1.2},
    {'track': 'music_ch4', 'a': CH2[3] - .2, 'b': CH2[4] + .5, 'offset': 0, 'fade_in': .8, 'xf': 1.2},
    {'track': 'music_ch5', 'a': CH2[4] - .2, 'b': INS(4)[0] + .2, 'offset': 0, 'fade_in': .5, 'xf': 1.2},
    {'track': 'music_ch2', 'a': INS(4)[0] - .6, 'b': INS(4)[1] + 1.0, 'offset': 77.5, 'fade_in': 1.5, 'xf': 1.2, 'gain': -2},
    {'track': 'music_ch5', 'a': INS(4)[1] + .7, 'b': CH2[5] + .6, 'offset': 45.0, 'fade_in': .6, 'xf': 1.2},
    {'track': 'music_ch6', 'a': CH2[5] - .2, 'b': CH2[6] + .5, 'offset': 0, 'fade_in': .8, 'xf': 1.2},
    {'track': 'music_ch3', 'a': CH2[6] - .2, 'b': 579.4, 'offset': 38.0, 'fade_in': 1.0, 'xf': 1.2},
    {'track': 'music_finale', 'a': 579.0, 'b': DUR, 'offset': 0, 'fade_in': .5, 'xf': .5}]}
json.dump(music, open(HERE + '/music_full.json', 'w'), indent=1)

# portraits into the build folder (the renderer loads images relative to build/)
os.makedirs(B + '/portraits', exist_ok=True)
for f in os.listdir(HERE + '/portraits'):
    shutil.copy(HERE + '/portraits/' + f, B + '/portraits/' + f)
os.makedirs(B + '/archive', exist_ok=True)
for f in os.listdir(HERE + '/archive'):
    shutil.copy(HERE + '/archive/' + f, B + '/archive/' + f)
print('scenes', len(allsc), 'moves', len(moves), f'(+{len(added)} auto)', 'sounds', len(P['audio']['events']), 'duration', DUR)

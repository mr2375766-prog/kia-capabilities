"""Timeline v2 for "How America Became So Big" (REDRAWN, 16:9, ~10 min).

Every beat follows references/STYLE_ANALYSIS.md:
- camera (cam2) moves every 3-5 s, drifts in between, punches in on reveals;
- the face of every named person (portrait card or full cutout);
- text only on key points (names, numbers, dates), no running subtitles;
- flags fill each territory when it is named.

Usage: python3 mk2.py OUT_DIR   (writes OUT_DIR/project.json and OUT_DIR/sfx_events.json)
"""
import json, re, os, sys, math

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = sys.argv[1] if len(sys.argv) > 1 else HERE
WORDS = [w for w in json.load(open(f'{HERE}/words.json')) if w['w'] != '#SEC' and not w['w'].endswith(']')]
DUR = 613.5
CUR = 0.0


def N(z):
    return re.sub(r"[^\w.$¢'-]", '', z.lower()).rstrip('.')


def w(word, after=None):
    """time of the first word starting with `word` at or after `after` (default: section start)"""
    after = CUR if after is None else max(after, CUR)
    k = N(word)
    for x in WORDS:
        if x['t'] >= after - .01 and N(x['w']).startswith(k):
            return x['t']
    raise SystemExit(f'word not found: {word} after {after}')


sc, MV, PU, SHK, FOL, EV = [], [], [], [], [], []


def S(**k):
    sc.append(k)
    return k


# ---------------- camera ----------------
def M(t, lon=None, lat=None, dist=None, pitch=None, head=None, d=1.3, **k):
    m = dict(t=round(t, 2), d=d)
    for n, v in (('lon', lon), ('lat', lat), ('dist', dist), ('pitch', pitch), ('head', head)):
        if v is not None:
            m[n] = v
    m.update(k)
    MV.append(m)


def punch(t, amt=.18, att=.22, rel=2.0):
    PU.append([round(t, 2), amt, att, rel])


def shake(t, amp=.02):
    SHK.append([round(t, 2), amp])


def follow(path, a, b, t0=None, dur=None, lead=.02):
    FOL.append(dict(a=round(a, 2), b=round(b, 2), t0=round(t0 if t0 is not None else a, 2), dur=dur or (b - a), path=path, lead=lead))


def E(t, name, **k):
    """explicit sound event (the mixer adds the automatic ones)"""
    EV.append(dict(t=round(t, 2), sfx=name, **k))


# ---------------- scene helpers ----------------
def zf(names, flag, a, b, **k):
    # a named flag is bold first, then settles (semi-transparent) so the terrain shows through
    if k.get('alpha', .9) >= .8 and b - a > 4 and 'hold' not in k:
        k['hold'] = .5
    if k.get('alpha', .9) < .7:            # background layer: soft fade-in, no wipe or flash
        k.setdefault('cont', True)
    return S(type='zflag', names=names if isinstance(names, list) else [names], flag=flag, t=[round(a, 2), round(b, 2)], **k)


def title(lines, a, b, xy=(960, 210), **k):
    return S(type='title', lines=lines, t=[round(a, 2), round(b, 2)], xy=list(xy), **k)


def nslam(text, a, b, xy=(960, 520), size=170, glow='#2f8cff', **k):
    return S(type='nslam', text=text, t=[round(a, 2), round(b, 2)], xy=list(xy), size=size, glow=glow, **k)


def rtag(tag, text, a, b, xy=(140, 150), size=58, **k):
    return S(type='rtag', tag=tag, text=text, t=[round(a, 2), round(b, 2)], xy=list(xy), size=size, **k)


def count(to, a, b, xy=(1460, 820), frm=0, t=None, dur=1.3, **k):
    return S(type='count', t=[round(a, 2), round(b, 2)], xy=list(xy), count={'from': frm, 'to': to, 't': round(t if t is not None else a + .15, 2), 'dur': dur}, **k)


def pills(head, rows, a, b, xy=(1240, 300), **k):
    return S(type='pills', head=head, rows=rows, t=[round(a, 2), round(b, 2)], xy=list(xy), **k)


def leader(ll, text, a, b, **k):
    return S(type='leader', lonlat=ll, text=text, t=[round(a, 2), round(b, 2)], **k)


def lower3(text, sub, a, b, **k):
    return S(type='lower3', text=text, sub=sub, t=[round(a, 2), round(b, 2)], **k)


def maptext(text, ll, a, b, size=1.5, **k):
    return S(type='maptext', text=text, lonlat=ll, size=size, t=[round(a, 2), round(b, 2)], **k)


def stamp(text, a, b, xy=(1300, 640), size=110, **k):
    return S(type='stamp', text=text, t=[round(a, 2), round(b, 2)], xy=list(xy), size=size, **k)


def portrait(img, a, b, xy, name, role=None, crop=(.5, .3, .6), **k):
    s = S(type='portrait', img=f'portraits/{img}.jpg', t=[round(a, 2), round(b, 2)], xy=list(xy), name=name, crop=list(crop), **k)
    if role:
        s['role'] = role
    return s


def hero(img, a, b, name, side='right', **k):
    return S(type='hero', img=f'cutouts/{img}.png', t=[round(a, 2), round(b, 2)], side=side, name=name, **k)


def icon(glyph, a, b, ll=None, xy=None, **k):
    s = S(type='icon', glyph=glyph, t=[round(a, 2), round(b, 2)], **k)
    if ll:
        s['lonlat'] = ll
    else:
        s['xy'] = list(xy)
    return s


def route(path, a, b, draw=2.0, **k):
    return S(type='route2', path=path, t=[round(a, 2), round(b, 2)], draw=draw, **k)


def hatch(names, a, b, color='#ff2a3c', **k):
    return S(type='hatch', names=names if isinstance(names, list) else [names], t=[round(a, 2), round(b, 2)], color=color, **k)


def spot(names, a, b, **k):
    return S(type='spot', names=names if isinstance(names, list) else [names], t=[round(a, 2), round(b, 2)], **k)


def measure(frm, to, a, b, **k):
    return S(type='measure', **{'from': frm}, to=to, t=[round(a, 2), round(b, 2)], **k)


def carrow(frm, to, a, b, **k):
    return S(type='carrow', **{'from': frm}, to=to, t=[round(a, 2), round(b, 2)], **k)


def flash(t, al=.5, dur=None):
    s = S(type='flash', t=round(t, 2), alpha=al)
    if dur:
        s['dur'] = dur
    return s


def xmark(ll, a, b, size=48):
    return S(type='xmark', t=[round(a, 2), round(b, 2)], lonlat=ll, size=size)


def bubble(text, ll, a, b, offset=(300, 40), size=42):
    return S(type='bubble', text=text, t=[round(a, 2), round(b, 2)], lonlat=ll, offset=list(offset), size=size)


def network(points, a, b, step=.1, **k):
    k.setdefault('lines', False)
    k.setdefault('r', 10)
    return S(type='network', points=points, hub=0, t=[round(a, 2), round(b, 2)], step=step, **k)


def glow(names, a, b, color='#ffd21e', alpha=.25, **k):
    return S(type='zone2', names=names if isinstance(names, list) else [names], t=[round(a, 2), round(b, 2)], color=color, alpha=alpha, **k)


def vignette(a, b, strength=.6):
    return S(type='vignette', t=[round(a, 2), round(b, 2)], strength=strength)


def gold(ll, a, b, label='GOLD!', **k):
    return icon('diamond', a, b, ll=ll, bg='#ffd21e', color='#7a4400', rim='#fff', label=label, **k)


# ---------------- places ----------------
B = '#2fa8ff'; GOLD = '#ffd21e'; RED = '#ff2a3c'; GREEN = '#18a34a'
NOLA = [-90.07, 29.95]; DC = [-77.04, 38.9]; STL = [-90.2, 38.63]
MISS = [[-95.2, 47.6], [-93.2, 45], [-91.2, 43], [-91, 40], [-90.2, 38.6], [-89.2, 37], [-90, 35], [-91.1, 33], [-91.4, 31], [-90.1, 30], [-89.4, 29.2]]
s13 = ['s13_' + c for c in ['NH', 'MA', 'RI', 'CT', 'NY', 'NJ', 'PA', 'DE', 'MD', 'VA', 'NC', 'SC', 'GA']]
US_ALL = ['us48', 'alaska', 'hawaii']
LC = [[-90.2, 38.6], [-92.5, 38.8], [-94.6, 39.1], [-96, 41.3], [-97.4, 42.8], [-100.8, 46.8], [-104, 48], [-108, 47.7], [-110.7, 47.5], [-111.5, 45.9],
      [-113, 45.2], [-114.6, 46.6], [-116, 46.4], [-117, 46.4], [-119, 46.2], [-121, 45.6], [-123.9, 46.2]]
OT = [[-94.4, 39.1], [-96.7, 40.8], [-99, 40.7], [-102, 41.1], [-104.5, 41.9], [-107.5, 42.4], [-110, 42.3], [-112.4, 43], [-116.2, 43.6], [-119, 45.7], [-122.6, 45.5]]
RAIL = [[-95.9, 41.3], [-98.3, 40.9], [-101, 41.1], [-104.8, 41.1], [-108, 41.6], [-111.9, 41.6], [-112.5, 41.6], [-114.5, 41.2], [-117.7, 40.9], [-119.8, 39.5], [-121.5, 38.6]]
SUTTER = [-120.89, 38.8]

# =====================================================================
# HOOK 0 - 47  (globe -> thin strip -> whole continent -> bought / won / taken -> 3 cents -> folly -> HOW? -> countdown)
# =====================================================================
S(type='globe', t=[0, 3.0], **{'from': {'lon': -25, 'lat': 18, 'dist': 46}}, to={'lon': -80, 'lat': 37, 'dist': 17}, roll=.16)
rtag('1783', 'THE UNITED STATES', w('1783') - .1, 4.0, xy=(140, 150))
flash(2.95, .9, .45); E(2.6, 'whoosh_big')
CAM0 = dict(lon=-76.5, lat=39.2, dist=23, pitch=68, head=-10)
M(3.0, -77.5, 38.4, 27, 70, -6, d=4.2, drift=[0, 0, -.02, 0, .3])       # slow settle over the coast
zf(s13, 'us', w('thin'), 7.4, alpha=.95)
title([['A THIN STRIP', 64, '#fff'], ['13 STATES', 120, 'gold']], w('thin') + .1, 7.3, xy=(1450, 780), bar=GOLD)
punch(w('thin'), .16)
M(w('today') - .1, -100, 41, 66, 80, 0, d=1.6)                         # whip out to the whole continent
zf(US_ALL, 'us', w('stretches'), 17.4, alpha=.9, sep=True)
flash(w('stretches'), .35)
M(w('reaches') - .2, -122, 38, 98, 76, -6, d=1.5)                      # out over the Pacific
carrow([-121.5, 37], [-156.5, 21.5], w('reaches'), 14.4, draw=.9, bend=-.12)
leader([-157.4, 20.9], 'HAWAII', w('reaches') + .85, 14.4, h=130, sub='MIDDLE OF THE PACIFIC')   # name at the arrow's tip
punch(w('reaches') + .9, .12)
M(w('grew') - .1, -104, 41, 74, 74, 4, d=1.3)
count(4, w('four') - .2, 17.5, xy=(1480, 330), frm=1, t=w('four'), dur=.8, prefix='×', size=200, color='#fff', glow='rgba(47,168,255,.7)', label='BIGGER')
punch(w('four'), .2)
# bought / won / taken: one at a time, each with its own push-in and its own region
M(w('some') - .2, -101, 39.5, 58, 62, 8, d=1.4)
zf('us48', 'us', 17.4, 25.2, alpha=.55)
M(w('bought') - .35, -96, 41.5, 48, 64, 4, d=1.1)
glow('louisiana', w('bought') - .05, w('some', 19.5) + .1, color=GOLD, alpha=.34, flash=.4)
icon('paid', w('bought'), w('some', 19.5) + .15, ll=[-98, 42], big=True, color=GREEN, label='BOUGHT', size=80, lsize=46)
punch(w('bought'), .16)
M(w('won', 19) - .35, -113, 37.5, 48, 64, -4, d=1.1)
glow('cession', w('won', 19) - .05, w('and', 21.5) + .1, color='#ff2a3c', alpha=.3, flash=.4)
icon('swords', w('won', 19), w('and', 21.5) + .15, ll=[-114, 37], big=True, color='#b3121f', label='WON', size=80, lsize=46)
punch(w('won', 19), .16); shake(w('war', 20), .012)
M(w('simply') - .2, -102, 42.5, 52, 64, 6, d=1.3)
zf('west_native', 'native', w('taken') - .1, 25.2, alpha=.6)
icon('pan_tool', w('taken'), 25.2, ll=[-104, 45.5], big=True, color='#b3121f', label='TAKEN', size=80, lsize=46)
punch(w('taken'), .2); shake(w('taken'), .02)
# one deal doubled the country
M(w('one', 25) - .2, -96, 40, 54, 76, -4, d=1.3)
zf('us1783', 'us', w('one', 25), 30.3, alpha=.55)
zf('louisiana', 'fr', w('one', 25), 26.0, alpha=.85)
zf('louisiana', 'us', w('doubled'), 30.3, alpha=.95)
flash(w('doubled'), .45); punch(w('doubled'), .22); shake(w('doubled'), .015)
count(3, w('three', 27) - .2, 30.2, xy=(1480, 330), frm=0, t=w('three', 27), dur=.6, suffix='¢', size=190, label='PER ACRE')
# Alaska mocked, then gold
M(w('another') - .2, -150, 63, 40, 70, -10, d=1.5)
# Russian flag while the camera flies in and lands; it turns American on "purchase" (it was 0.6 s, mid-flight, and blinked)
zf('alaska', 'ru', w('another'), w('purchase', 32) - .05, alpha=.9)
zf('alaska', 'us', w('purchase', 32) - .05, 36.5, alpha=.9)
stamp('FOLLY', w('dumbest'), 34.0, xy=(1300, 790), size=130, rot=-11)
E(w('mocked') + .2, 'laugh', gain=-12)
M(w('until') - .1, -158, 64.5, 26, 62, 6, d=1.2)
gold([-165.4, 64.5], w('gold', 34), 36.5, size=58, lsize=40)
punch(w('gold', 34), .22)
# so how did 13 colonies become ...
M(w('so', 36) - .2, -97, 39, 66, 80, 0, d=1.5)
zf(s13, 'us', w('thirteen', 36), 42.2, alpha=.95)
glow(US_ALL, w('biggest'), 42.2, color=B, alpha=.28)
nslam('HOW?', w('become', 36), 42.0, xy=(960, 520), size=240, glow='#2f8cff')
punch(w('become', 36), .18)
# back to the beginning: countdown + zoom in
vignette(42.2, 47.4, .85)
M(w('back', 42) - .3, -77, 39, 30, 62, -12, d=2.6)
count(1783, w('back', 42), 47.0, xy=(960, 520), frm=2026, t=w('back', 42) + .2, dur=2.2, raw=True, size=230, color='#fff', glow='rgba(255,42,60,.6)')
E(w('back', 42) - .4, 'revswell')
flash(47.05, .6)

# =====================================================================
# 1. THE STARTING LINE 1783   47 - 96.5
# =====================================================================
CUR = 47.0
M(47.1, -81, 38.5, 42, 72, 4, d=1.4)
rtag('1783', 'TREATY OF PARIS', w('1783', 47), 52.4)
icon('history_edu', w('treaty', 50), 52.4, ll=[-76.5, 41.5], color='#1b3a7a', label='PEACE WITH BRITAIN', size=46)
M(w('new', 52) - .1, -84, 38, 54, 74, -4, d=1.4)
zf('us1783', 'us', w('everything'), 96.6, alpha=.85)
flash(w('everything'), .35); punch(w('everything'), .14)
route(MISS, w('mississippi', 55), 96.6, draw=1.6, color='#38d9ff', solid=True, width=8)
maptext('MISSISSIPPI', [-92.3, 35.6], w('mississippi', 55) + .4, 59.6, size=1.05, rot=-80, color='#bff4ff')
M(w('on', 57) - .1, -84, 38, 48, 66, 6, d=1.5)
# people on the coast
M(w('but', 60) - .1, -76.8, 39.6, 26, 60, -12, d=1.4)
network([[-75.16, 39.95], [-71.06, 42.36], [-74.0, 40.71], [-76.61, 39.29], [-77.44, 37.54], [-79.93, 32.78], [-81.09, 32.08], [-73.75, 42.65]],
        w('lived'), 63.9, step=.12)
icon('groups', w('narrow'), 63.9, ll=[-74.5, 38.2], color='#1b3a7a', size=44)
# British Canada (north), Spanish Florida (south)
M(w('north') - .2, -79, 47.5, 46, 70, 6, d=1.3)
zf('canada', 'gb', w('british'), 96.6, alpha=.8)
maptext('BRITISH CANADA', [-80, 51.5], w('british') + .1, 66.3, size=2.0)
M(w('south') - .3, -83, 31, 34, 68, -6, d=1.3)
zf('florida', 'es', w('spanish', 66), 96.6, alpha=.85)
maptext('SPANISH FLORIDA', [-82.4, 28.4], w('spanish', 66) + .1, 68.6, size=1.15)
# Louisiana reveal
M(w('west', 68) - .2, -96, 40.5, 64, 74, 6, d=1.6)
zf('louisiana', 'es', w('huge'), 99.0, alpha=.85)
nslam('LOUISIANA', w('louisiana', 72) - .1, 75.0, xy=(960, 230), size=150, glow='#ffb000')
punch(w('louisiana', 72), .2)
# New Orleans
M(w('controlled', 74) - .1, -91, 34, 40, 66, -8, d=1.4)
M(w('port') - .4, -90.1, 30.1, 15, 60, -14, d=1.5)
leader(NOLA, 'NEW ORLEANS', w('port'), 84.0, h=150, sub='THE PORT')
punch(w('orleans', 77), .16)
# farmers ship their crops down the river (camera follows the boat)
M(w('and', 79) - .1, -87.5, 37, 34, 62, 8, d=1.3)
network([[-84.5, 39.1], [-86.8, 36.2], [-85.7, 38.3], [-88, 40.5], [-83, 40], [-87.6, 41.9], [-89.6, 39.8]], w('farmer'), 89.8, step=.1, color='#7dff6a')
icon('agriculture', w('farmer'), 84.0, ll=[-85.5, 40.6], color='#1f7a2e', size=44)
DOWN = [[-84.5, 39.1], [-86, 38], [-88.2, 37.1], [-89.2, 37], [-90, 35], [-91.1, 33], [-91.4, 31], [-90.4, 30.2]]
route(DOWN, w('shipped'), 89.8, draw=2.4, head=True)
follow(DOWN, w('shipped'), w('shipped') + 2.7, dur=2.4)
icon('directions_boat', w('crops') + .4, 84.0, ll=[-90.2, 31.8], color='#0b4f8a', size=40)
# a foreign power closes New Orleans
M(w('if', 84) - .1, -90.1, 30.2, 20, 68, 10, d=1.2)
xmark(NOLA, w('closed'), 89.8, size=56)
shake(w('closed'), .025)
count(50, w('half', 86) - .1, 89.8, xy=(1480, 770), t=w('half', 86), dur=1.0, suffix='%', size=170, color='#ff4555', glow='rgba(255,30,50,.6)', label='OF U.S. TRADE')
# stay small or grow
M(w('so', 89) - .1, -92, 38, 62, 80, 0, d=1.6)
spot('us1783', w('stay'), 94.6, dark=.6)
title([['STAY SMALL…', 80, '#fff'], ['OR GROW?', 140, 'gold']], w('stay'), 96.4, xy=(1380, 300), stagger=w('or', 94) - w('stay'))
carrow([1320, 640], [520, 600], w('grow') - .1, 96.4, screen=True, draw=.5, bend=.15, width=14)
punch(w('grow'), .22)
flash(96.55, .5)

# =====================================================================
# 2. LOUISIANA PURCHASE 1803   96.5 - 173.7
# =====================================================================
CUR = 96.4
M(96.5, -97, 39, 58, 70, -6, d=1.3)
zf('us1783', 'us', 96.6, 173.6, alpha=.5)
zf('florida', 'es', 96.6, 173.6, alpha=.45)
zf('canada', 'gb', 96.6, 125.6, alpha=.4)
zf('louisiana', 'es', 96.6, 130.6, alpha=.88, to={'t': w('handed', 98), 'flag': 'fr'})
rtag('1800', 'A SECRET DEAL', w('1800'), 101.5)
icon('handshake', w('secretly'), 101.5, ll=[-97, 37], color='#333', size=44)
nslam('FRANCE', w('france', 99) - .05, 101.8, xy=(960, 250), size=140, glow='#2f6bff')
punch(w('france', 99), .16)
# Napoleon (full figure, Germany-preview style)
M(w('now', 101) - .2, -95, 38, 70, 74, 6, d=1.4)
hero('napoleon', w('napoleon'), 106.4, [['NAPOLEON', 120, 'gold'], ['BONAPARTE', 70, '#fff'], ['RULER OF FRANCE', 40, '#fff', 700]], side='right', crop=[.07, .62], h=1040, nxy=[640, 430])
# Jefferson
M(w('president', 106) - .2, -82, 38.5, 40, 70, 8, d=1.4)
portrait('jefferson', w('jefferson', 106) - .3, 112.0, (380, 430), 'THOMAS JEFFERSON', 'U.S. PRESIDENT', crop=(.5, .32, .62), toMap={'t': 109.2, 'lonlat': DC, 'scale': .34})
# diplomats to Paris
PARIS_RT = [DC, [-70, 39.5], [-58, 41.5], [-45, 43.5], [-33, 45.5]]
M(w('sent', 108) - .1, -66, 40, 50, 66, 10, d=1.6)
route(PARIS_RT, w('diplomats'), 112.0, draw=1.8, head=True)
icon('sailing', w('diplomats') + 1.5, 112.0, ll=[-38, 44.6], color='#0b4f8a', label='TO PARIS', size=42)
rtag('GOAL', 'BUY NEW ORLEANS', w('goal') - .1, 113.3, xy=(140, 150))
M(w('buy', 111) - .3, -90.1, 30.2, 22, 66, -6, d=1.2)
icon('paid', w('orleans', 112), 113.3, ll=NOLA, color=GREEN, size=44)
# Napoleon's problems: Haiti
M(w('but', 113) - .1, -72.6, 19.2, 16, 62, 8, d=1.6)
portrait('napoleon', w('napoleon', 113) - .1, 120.6, (1560, 420), 'NAPOLEON', None, crop=(.555, .145, .2), shape='circle', size=140)
maptext('HAITI', [-73.6, 20.6], w('haiti') - .1, 120.6, size=.9)
icon('swords', w('revolt'), 120.6, ll=[-72.3, 19.5], color='#b3121f', label='REVOLT', size=42)
icon('sick', w('disease'), 120.6, ll=[-72.9, 17.2], color='#3d7a00', label='DISEASE', size=42)
shake(w('destroyed'), .02); E(w('destroyed'), 'cannon', gain=-8)
# war with Britain coming + money
M(w('and', 120) - .1, -78, 30, 46, 74, -4, d=1.3)
rtag('WAR', 'WITH BRITAIN', w('war', 121) - .1, 125.6)
icon('paid', w('money', 123), 125.6, xy=(1500, 600), big=True, color=GREEN, label='MONEY, FAST', size=70)
punch(w('money', 123), .16)
# the offer: not just the city... the whole territory
M(w('so', 125) - .1, -90.1, 30.1, 17, 64, 10, d=1.3)
leader(NOLA, 'NOT JUST THE CITY…', w('not', 128), 130.6, h=150)
E(w('not', 128) - 1.6, 'riser')
M(w('whole', 130) - .3, -98, 41, 70, 80, 0, d=1.3)
zf('louisiana', 'us', w('whole', 130), 173.6, alpha=.93)
flash(w('whole', 130), .6); shake(w('whole', 130) + .5, .025); punch(w('whole', 130) + .9, .15)
title([['THE WHOLE', 70, '#fff'], ['TERRITORY', 130, 'gold']], w('whole', 130) + .1, 132.2, xy=(960, 210))
count(828000, w('828000') - .2, 135.4, xy=(1440, 820), t=w('828000'), dur=1.3, label='SQUARE MILES', size=130)
count(15000000, w('15', 135) - .15, 138.2, xy=(1440, 820), t=w('15', 135), dur=1.2, prefix='$', label='THE PRICE', size=120)
punch(w('15', 135), .12)
count(3, w('three', 137) - .1, 140.2, xy=(1440, 800), t=w('three', 137), dur=.5, suffix='¢', label='PER ACRE', size=170)
# doubled in size
M(w('with', 140) - .1, -90, 40, 72, 76, 6, d=1.4)
icon('history_edu', w('signature') - .2, 142.6, xy=(1480, 380), big=True, color='#1b3a7a', size=84, label='ONE SIGNATURE', lsize=40)
glow(['us1783', 'louisiana'], w('doubled', 140), 144.4, color=B, alpha=.3)
count(2, w('doubled', 140) - .1, 144.4, xy=(1480, 330), frm=1, t=w('doubled', 140), dur=.5, prefix='×', size=220, color='#fff', glow='rgba(47,168,255,.7)', label='IN SIZE')
punch(w('doubled', 140), .2); shake(w('doubled', 140), .015)
# fifteen future states
LP_ST = ['MO', 'AR', 'IA', 'MN', 'ND', 'SD', 'NE', 'KS', 'OK', 'MT', 'WY', 'CO', 'LA', 'TX', 'NM']
M(w('fifteen') - .2, -99, 41, 52, 62, -8, d=1.4)
glow(['st_' + c for c in LP_ST], w('fifteen'), 149.8, color=GOLD, alpha=.2, step=.1, flash=.3)
count(15, w('fifteen') - .1, 149.8, xy=(1500, 300), t=w('fifteen'), dur=1.5, label='FUTURE STATES', size=170)
# nobody knew what they had bought
M(w('there', 149) - .1, -103, 44, 46, 72, 4, d=1.4)
for i, ll in enumerate([[-104, 46.5], [-97, 38.5], [-109, 42.5], [-99.5, 48.3], [-106, 39.5]]):
    icon('question_mark', w('nobody', 150) + .1 + i * .16, 155.5, ll=ll, color='#7a3cff', size=42)
# Jefferson and the Constitution
M(w('jefferson', 155) - .2, -79.5, 39, 34, 70, -6, d=1.4)
portrait('jefferson', w('jefferson', 155) - .1, 161.6, (1540, 420), 'JEFFERSON', None, crop=(.5, .32, .62), size=150, shape='circle')
icon('gavel', w('constitution') - .1, 161.6, ll=[-77.5, 37.6], color='#5a3a10', label='CONSTITUTION?', size=46)
stamp('DONE ANYWAY', w('anyway') - .2, 161.6, xy=(1320, 820), size=80, rot=-9)
# Lewis and Clark
M(w('lewis') - .4, -90.4, 38.8, 24, 62, -10, d=1.4)
portrait('lewis', w('lewis') - .05, 165.4, (380, 420), 'MERIWETHER LEWIS', None, crop=(.5, .36, .7), size=150, shape='circle', toMap={'t': 164.5, 'lonlat': STL, 'scale': .3})
portrait('clark', w('clark'), 165.4, (1540, 420), 'WILLIAM CLARK', None, crop=(.47, .38, .62), size=150, shape='circle', toMap={'t': 164.7, 'lonlat': [-89.6, 38.5], 'scale': .3})
M(w('trip') - .3, -95, 41, 36, 60, -10, d=1.2, drift=[0, 0, .05, 0, -.4])
route(LC, w('trip'), 173.6, draw=6.0, nodes=[[-97.4, 42.8], [-100.8, 46.8], [-111.5, 45.9], [-123.9, 46.2]], head=True)
follow(LC, w('trip') + .1, w('enormous') - .2, t0=w('trip'), dur=6.0)
lower3('LEWIS & CLARK', '1804 – 1806  ·  2+ YEARS', w('trip') + .2, 170.4)
leader([-123.9, 46.2], 'PACIFIC', w('two', 166) + 3.4, 173.4, h=110)
M(w('enormous') - .3, -100, 42, 78, 80, 0, d=1.5)
nslam('ENORMOUS', w('enormous'), 173.6, xy=(960, 520), size=180, glow='#ffb000')
punch(w('enormous') + .3, .14)

# =====================================================================
# 3. FLORIDA 1819   173.7 - 205.2
# =====================================================================
CUR = 173.6
M(173.7, -83, 29.8, 30, 66, 8, d=1.6)
zf(['us1783', 'louisiana'], 'us', 173.8, 205.2, alpha=.5)
zf('florida', 'es', w('spanish', 175), 188.0, alpha=.9)
icon('shield', w('weak'), 179.9, ll=[-82, 28.3], color='#8a6d00', size=48, slash=w('defend', 178))
M(w('after', 180) - .1, -83.6, 30.6, 20, 58, -8, d=1.3)
carrow([-84, 32.9], [-82.8, 29.9], w('troops', 180) - .1, 184.4, draw=.6, bend=.25)
icon('swords', w('crossed'), 184.4, ll=[-82.7, 30.6], color='#b3121f', size=44)
shake(w('crossed'), .015)
M(w('in', 185) - .1, -83, 30, 34, 74, 4, d=1.3)
rtag('1819', 'ADAMS–ONÍS TREATY', w('1819'), 189.9)
zf('florida', 'us', w('handed', 186), 205.2, alpha=.92)
flash(w('handed', 186), .45); punch(w('handed', 186) + .2, .16)
count(5000000, w('five', 191) - .2, 196.4, xy=(1440, 820), t=w('five', 191), dur=1.2, prefix='$', label='IN CLAIMS', size=120)
M(w('and', 196) - .2, -101, 36, 62, 72, -6, d=1.5)
route([[-93.8, 29.7], [-94, 33.5], [-100, 34.6], [-100, 37.7], [-106, 38.5], [-106, 42], [-124.2, 42]], w('border', 196), 205.2, draw=2.0, color=RED, solid=True, width=7)
zf('mexico1821', 'es', w('spanish', 197), 205.2, alpha=.6)
maptext('SPANISH MEXICO', [-104, 28.5], w('spanish', 197) + .2, 199.7, size=2.0)
M(w('now', 199) - .1, -76, 36, 52, 62, -12, d=1.5)
glow(['us1783', 'florida'], w('whole', 199), 205.2, color=B, alpha=.22, pulse=True)
measure([-68.6, 46.6], [-81.6, 24.9], w('maine') - .2, 205.2, label='MAINE TO THE KEYS', draw=1.1, size=46, off=-56)
punch(w('american', 202), .14)

# =====================================================================
# 4. TEXAS   205.2 - 263.5
# =====================================================================
CUR = 205.1
M(205.2, -101, 28, 58, 72, 4, d=1.5)
zf(['us1783', 'louisiana', 'florida'], 'us', 205.3, 263.0, alpha=.5)
zf('mexico1821', 'es', 205.3, 228.6, alpha=.85, to={'t': w('independence'), 'flag': 'mx'})
zf('mexico1821', 'mx', 228.5, 249.6, alpha=.28)
maptext('MEXICO', [-102.5, 24.5], w('mexico', 206) - .1, 211.6, size=3.2)
rtag('1821', 'INDEPENDENCE FROM SPAIN', w('1821') - .2, 211.6)
flash(w('independence'), .3)
M(w('mexico', 211) - .2, -98, 31, 30, 62, -8, d=1.4)
carrow([-91.5, 32.6], [-96.4, 31.3], w('settlers', 212) - .1, 222.3, draw=.6)
glow('texas', w('texas', 214), 222.3, color='#fff', alpha=.16)
maptext('TEXAS', [-99, 31.6], w('texas', 214), 219.5, size=2.0)
network([[-96.8, 29.5], [-95.4, 29.8], [-97.7, 30.3], [-96.3, 30.6], [-94.9, 31.3], [-96.1, 32.4], [-97.3, 31.5], [-95.6, 28.9], [-98.5, 29.4], [-94.4, 32.5], [-97, 32.8]],
        w('came', 216), 227.4, step=.1)
icon('groups', w('thousands', 217), 222.3, xy=(1480, 360), big=True, color='#1b3a7a', size=60, label='AMERICAN SETTLERS')
punch(w('thousands', 217), .14)
M(w('soon') - .2, -97, 30.5, 24, 60, 8, d=1.5)
icon('gavel', w('mexico', 224) - .1, 228.4, ll=[-99.5, 29.4], color='#5a3a10', label="MEXICO'S LAWS", size=44)
lower3('MEXICO HAD BANNED SLAVERY', '1829', w('ban'), 228.4)
# revolution
M(w('in', 228) - .1, -97, 30, 24, 60, -6, d=1.2)
rtag('1836', 'REVOLUTION', w('1836') - .1, 232.2)
icon('swords', w('revolted') - .1, 232.2, xy=(1480, 400), big=True, color='#b3121f', size=64)
shake(w('revolted'), .02); E(w('revolted'), 'cannon', gain=-6)
M(w('after', 232) - .2, -98.3, 29.6, 12, 58, -8, d=1.2)
leader([-98.49, 29.42], 'THE ALAMO', w('alamo') - .2, 236.0, h=130, color='#ff4a4a', sub='FELL')
M(w('won', 234) - .25, -95.9, 29.7, 13, 58, 6, d=1.0)
leader([-95.09, 29.75], 'SAN JACINTO', w('san') - .1, 236.4, h=130, sub='VICTORY')
E(w('san'), 'cannon', gain=-8)
M(w('became', 236) - .2, -99, 31, 34, 70, 0, d=1.3)
zf('texas', 'tx', w('independent', 236) - .1, 249.6, alpha=.95)
flash(w('independent', 236), .5); punch(w('independent', 236) + .1, .18)
title([['REPUBLIC OF', 70, '#fff'], ['TEXAS', 150, 'gold']], w('independent', 236), 240.8, xy=(1430, 330))
M(w('for', 238) - .1, -98.5, 31, 28, 64, -6, d=1.3)
portrait('houston', w('president', 241) - .3, 247.2, (390, 430), 'SAM HOUSTON', 'PRESIDENT OF TEXAS', crop=(.5, .3, .62))
icon('shield', w('army', 242) - .1, 245.2, ll=[-97.2, 29.7], color='#002868', size=42)
icon('flag', w('flag', 243) - .1, 245.2, ll=[-96.2, 32.4], color='#bf0a30', size=42)
M(w('but', 245) - .1, -94, 35, 52, 74, 4, d=1.4)
carrow([-98.5, 31.5], [-88, 35.5], w('join') - .2, 248.2, draw=.7, bend=-.2)
rtag('1845', 'ANNEXED', w('1845') - .1, 251.6)
zf('texas', 'us', w('finally', 249), 263.0, alpha=.93)
flash(w('finally', 249), .5); punch(w('finally', 249), .2); shake(w('finally', 249), .015)
stamp('NEVER ACCEPTED', w('never', 251), 253.8, xy=(760, 760), size=70, rot=-8)
# disputed border
M(w('and', 253) - .1, -98.6, 27.6, 17, 60, -8, d=1.4)
hatch('nueces', w('disputed') - .1, 263.0)
route([[-97.4, 27.85], [-98.2, 28.5], [-99.2, 28.9], [-100.3, 29.4]], w('nueces') - .1, 263.0, draw=1.0, color='#38d9ff', solid=True, width=8)
maptext('NUECES', [-98.6, 29.15], w('nueces'), 263.0, size=.55, rot=-22)
route([[-97.15, 25.95], [-98.3, 26.2], [-99.5, 27.5], [-100.5, 28.7], [-101.4, 29.8]], w('rio', 257) - .1, 263.0, draw=1.0, color='#38d9ff', solid=True, width=8)
maptext('RIO GRANDE', [-99.0, 26.45], w('rio', 257), 263.0, size=.55, rot=-35)
icon('question_mark', w('grande', 257), 263.0, ll=[-98.7, 27.6], color='#7a3cff', size=40)
icon('swords', w('war', 260) - .2, 263.3, xy=(960, 520), big=True, color='#b3121f', size=80)
punch(w('war', 260), .2); shake(w('war', 260) + .2, .025)
vignette(259.5, 263.6, .7)
flash(263.45, .5)

# =====================================================================
# 4b. MANIFEST DESTINY   263.5 - 291.7
# =====================================================================
CUR = 263.4
M(263.4, -100, 40, 70, 78, 0, d=1.6)
zf(['us1783', 'louisiana', 'florida', 'texas'], 'us', 263.6, 291.5, alpha=.5)
rtag('1840s', '', w('1840s') - .1, 268.3)
title([['MANIFEST', 120, 'gold'], ['DESTINY', 120, 'gold']], w('manifest'), 270.4, xy=(960, 480), stagger=.25, bar=GOLD)
punch(w('manifest'), .18)
M(w('the', 270) - .1, -77, 38, 46, 62, 8, d=1.4)
M(w('spread') - .2, -117, 40, 52, 62, -8, d=3.2)
carrow([1580, 600], [360, 600], w('spread') - .1, 277.2, screen=True, draw=1.4, bend=.16, width=16)
maptext('ATLANTIC', [-67, 34], w('atlantic', 274) - .1, 277.2, size=2.0, color='#bff4ff')
maptext('PACIFIC', [-130, 38], w('pacific', 275) - .1, 277.2, size=2.0, color='#bff4ff')
M(w('to', 277) - .1, -100, 40, 68, 76, 0, d=1.4)
nslam('FATE', w('fate'), 280.3, xy=(960, 500), size=200, glow='#ffb000')
punch(w('fate'), .15)
zf('mexico1821', 'mx', w('mexico', 280), 291.5, alpha=.82)
zf('canada', 'gb', w('britain', 281), 291.5, alpha=.82)
zf('west_native', 'native', w('native', 282), 291.5, alpha=.6)
nslam('THREAT', w('threat'), 285.3, xy=(960, 500), size=200, glow='#ff1a2e')
shake(w('threat'), .02); punch(w('threat'), .16)
M(w('and', 285) - .1, -108, 41, 48, 60, -8, d=3.0)
vignette(285, 291.7, .6)
E(w('redraw') - 1.2, 'riser')
flash(291.6, .45)

# =====================================================================
# 5. OREGON   291.7 - 319.2
# =====================================================================
CUR = 291.6
M(291.6, -120, 47, 40, 66, -8, d=1.5)
icon('warning', w('trouble'), 295.2, ll=[-120.5, 45.5], color='#c77700', size=46)
zf(['oregon', 'bc_oregon'], 'us', w('oregon'), 311.4, alpha=.62)
hatch(['oregon', 'bc_oregon'], w('shared'), 311.4, color='#c8102e', alpha=.12)
maptext('OREGON COUNTRY', [-120, 47.4], w('oregon') + .1, 299.2, size=1.4)
M(w('some', 299) - .1, -127, 52, 46, 66, 6, d=1.4)
route([[-133.5, 54.67], [-120, 54.67]], w('alaska', 301) - .3, 311.3, draw=.8, color=RED, solid=True, width=7)
bubble('54°40′ OR FIGHT!', [-128.5, 55.5], w('fifty-four') - .2, 308.2, offset=(240, -30), size=44)
M(w('but', 306) - .1, -122, 49, 44, 70, -4, d=1.3)
icon('swords', w('war', 307) - .2, 309.2, xy=(1440, 470), big=True, color='#b3121f', size=70, slash=w('britain', 308))
M(w('in', 309) - .1, -115, 48.5, 36, 72, 0, d=1.3)
rtag('1846', 'OREGON TREATY', w('1846', 309) - .1, 313.6)
route([[-123.3, 49], [-110, 49], [-95.2, 49]], w('split'), 319.0, draw=1.6, color='#fff', solid=True, width=7)
zf('oregon', 'us', w('split'), 319.0, alpha=.88); zf('bc_oregon', 'gb', w('split'), 314.2, alpha=.88)
maptext('49°N', [-114.5, 50.25], w('49th') - .1, 319.0, size=1.5, glow='#2f8cff')
punch(w('49th'), .16)
M(w('that', 314) - .2, -104, 49.5, 40, 58, -10, d=1.8)
zf('canada', 'ca', w('canada', 316) - .3, 319.0, alpha=.82)
zf('us48', 'us', w('us', 316) - .2, 319.0, alpha=.5)

# =====================================================================
# 6. MEXICAN-AMERICAN WAR   319.2 - 380.6
# =====================================================================
CUR = 319.1
M(319.2, -105, 33, 56, 72, 0, d=1.4)
zf(['us1783', 'louisiana', 'florida', 'texas', 'oregon'], 'us', 319.3, 352.9, alpha=.55)
zf('mexico1821', 'mx', 319.3, 352.9, alpha=.82, hold=.3)
hero('polk', w('james') - .6, 323.2, [['PRESIDENT', 60, '#fff'], ['JAMES K. POLK', 100, 'gold'], ['WANTED MORE', 46, '#fff', 800]], side='right', crop=[.05, .72], h=1040, nxy=[640, 430])
M(w('california', 323) - .5, -120, 36, 30, 62, -8, d=1.4)
glow('st_CA', w('california', 323), 330.4, color=GOLD, alpha=.25)
maptext('CALIFORNIA', [-119.6, 37.4], w('california', 323), 330.4, size=1.25, rot=-40)
icon('anchor', w('pacific', 324) - .1, 330.4, ll=[-122.4, 37.8], color='#0b4f8a', label='SAN FRANCISCO', lsize=26, size=36)
icon('anchor', w('harbours') - .1, 330.4, ll=[-117.2, 32.7], color='#0b4f8a', label='SAN DIEGO', lsize=26, size=36)
icon('paid', w('buy', 326) - .1, 330.4, xy=(1460, 470), big=True, color=GREEN, size=66, slash=w('refused'))
shake(w('refused'), .015)
# 1846: troops to the Rio Grande, shots fired, war
M(w('in', 330) - .1, -98, 27, 20, 60, 6, d=1.5)
rtag('1846', '', w('1846', 330) - .1, 335.6)
hatch('nueces', w('land', 333) - .1, 340.2)
carrow([-97.4, 28.3], [-97.6, 26.2], w('troops', 331) - .1, 340.2, draw=.6, bend=.2)
icon('swords', w('shots') - .1, 340.2, ll=[-97.5, 26.0], color='#b3121f', size=46)
flash(w('shots'), .5); shake(w('shots'), .03); E(w('shots'), 'cannon')
title([['MEXICAN–AMERICAN', 66, '#fff'], ['WAR', 190, '#ff3a4a', 900, 'rgba(255,20,40,.7)']], w('declared') - .1, 340.3, xy=(960, 470))
punch(w('war', 338), .22); E(w('war', 338) - .05, 'taiko')
# armies march
M(w('american', 340) - .2, -105, 31, 58, 64, -4, d=1.5)
route([[-94.9, 39.2], [-98, 38], [-103, 37.2], [-105.9, 35.7], [-109, 34.5], [-113, 33.6], [-117.2, 33.0]], w('armies'), 352.2, draw=1.8, color=RED, head=True)
route([[-100, 37.5], [-103, 36.4], [-105.9, 35.7]], w('new', 342) - .1, 352.2, draw=.9, color=RED, head=True)
M(w('finally', 344) - .3, -98.4, 20.5, 22, 58, 8, d=1.4)
route([[-96.13, 19.2], [-97.0, 19.4], [-97.8, 19.2], [-98.6, 19.3], [-99.13, 19.43]], w('finally', 344), 352.2, draw=1.2, color=RED, head=True)
icon('flag', w('city', 346) - .2, 352.2, ll=[-99.13, 19.43], color='#002868', size=42)
leader([-99.13, 19.43], 'MEXICO CITY', w('city', 346) - .1, 349.4, h=140)
# treaty
M(w('in', 347) - .1, -106, 33, 58, 76, 0, d=1.4)
rtag('1848', 'TREATY OF GUADALUPE HIDALGO', w('1848') - .1, 352.2, size=50)
icon('history_edu', w('treaty', 349), 352.2, xy=(1500, 600), big=True, color='#1b3a7a', size=60)
zf(['us1783', 'louisiana', 'florida', 'texas', 'oregon'], 'us', 352.9, 380.5, alpha=.55)
zf('mexico', 'mx', 352.9, 380.5, alpha=.5, cont=True, hold=.3)
zf('cession', 'us', w('gave') - .1, 380.5, alpha=.93)
flash(w('gave'), .55); punch(w('gave') + .15, .2); shake(w('gave'), .018)
count(525000, w('half', 353) - .2, 356.0, xy=(1460, 820), t=w('half', 353), dur=1.3, label='SQUARE MILES', size=130)
# the states it became
M(w('today', 356) - .2, -112, 38, 36, 60, -6, d=1.4)
for nm, ll, word, after, rot in [('CALIFORNIA', [-120.1, 36.7], 'california', 356, -48), ('NEVADA', [-116.9, 39.3], 'nevada', 356, 0), ('UTAH', [-111.6, 39.4], 'utah', 356, 0),
                                 ('ARIZONA', [-111.9, 34.6], 'arizona', 359, 0), ('NEW MEXICO', [-106.0, 33.9], 'new', 361, 0), ('COLORADO', [-105.6, 39.0], 'colorado', 361, 0),
                                 ('WYOMING', [-107.5, 42.6], 'wyoming', 362, 0)]:
    maptext(nm, ll, w(word, after) - .1, 364.2, size=.62, rot=rot)
M(w('counting') - .2, -104, 30, 62, 76, 4, d=1.4)
hatch(['texas', 'cession'], w('counting'), 369.3)
count(55, w('lost', 365) - .2, 369.3, xy=(1480, 800), t=w('lost', 365), dur=1.0, prefix='−', suffix='%', size=170, color='#ff4555', glow='rgba(255,30,50,.6)', label='OF MEXICO')
shake(w('entire'), .015)
count(15000000, w('15', 369) - .2, 372.8, xy=(1460, 820), t=w('15', 369), dur=1.1, prefix='$', label='PAID BY THE U.S.', size=110)
# twist: gold
M(w('and', 372) - .2, -121, 38.8, 20, 60, -6, d=1.5)
title([["HERE'S THE", 56, '#fff'], ['TWIST', 130, 'gold']], w('twist') - .1, 376.2, xy=(1430, 300))
E(w('twist') + .6, 'heartbeat', gain=-6)
E(w('gold', 376) - 1.5, 'riser')
M(w('gold', 376) - .45, -120.9, 38.8, 9, 56, -12, d=1.1)
gold(SUTTER, w('gold', 376), 380.4, big=True, size=60)
leader(SUTTER, "SUTTER'S MILL", w('gold', 376) + .5, 380.4, h=150, sub='JANUARY 1848', dx=160)
flash(w('gold', 376), .5); punch(w('gold', 376) + .1, .2)

# =====================================================================
# 7. GADSDEN 1853   380.6 - 406.7
# =====================================================================
CUR = 380.5
M(380.5, -110, 32.5, 26, 66, 6, d=1.5)
zf(['us1783', 'louisiana', 'florida', 'texas', 'oregon', 'cession'], 'us', 380.6, 395.9, alpha=.5)
zf('mexico', 'mx', 380.6, 406.6, alpha=.4, cont=True)
hatch('gadsden', w('gap') - .1, 389.9)
RR = [[-106.5, 31.8], [-108.2, 32.2], [-110.9, 32.2], [-112.4, 32.6], [-114.6, 32.7], [-117.2, 32.7]]
route(RR, w('railroad') - .2, 395.9, draw=1.8, color='#fff', width=7, head=True)
icon('train', w('railroad') - .2, 388.0, ll=[-106.4, 33.0], color='#333', size=42)
E(w('railroad'), 'train', gain=-10)
M(w('in', 388) - .1, -110.5, 32.6, 22, 70, -4, d=1.2)
rtag('1853', 'GADSDEN PURCHASE', w('1853') - .1, 395.0)
portrait('gadsden', w('bought', 389) - .3, 395.0, (1540, 430), 'JAMES GADSDEN', 'U.S. MINISTER TO MEXICO', crop=(.5, .3, .6))
zf('gadsden', 'us', w('bought', 389), 395.9, alpha=.94)
flash(w('bought', 389), .5); punch(w('bought', 389) + .1, .18)
count(10000000, w('10', 392) - .2, 395.0, xy=(560, 830), t=w('10', 392), dur=1.1, prefix='$', label='THE PRICE', size=110)
# the 48 are complete
M(w('with', 395) - .1, -97, 39, 66, 80, 0, d=1.6)
zf('us48', 'us', w('map', 395), 406.6, alpha=.9)
flash(w('map', 395), .45)
count(48, w('forty-eight') - .2, 399.7, xy=(1480, 320), t=w('forty-eight'), dur=1.0, label='STATES', size=180)
punch(w('complete') + .1, .18); shake(w('complete'), .012)
M(w('seventy') - .2, -98, 37.5, 60, 62, -6, d=1.6)
measure([-124.6, 39.6], [-75.5, 36.8], w('ocean', 403) - .3, 406.6, label='OCEAN TO OCEAN', draw=1.2, size=56, off=-60)
rtag('70 YEARS', 'AFTER 1783', w('seventy') - .1, 403.2)

# =====================================================================
# 8. FILLING THE MAP   406.7 - 472.7
# =====================================================================
CUR = 406.6
M(406.6, -101, 41, 54, 66, 6, d=1.4)
zf('us48', 'us', 406.7, 462.2, alpha=.3)
stamp('ON PAPER', w('paper') - .1, 410.0, xy=(960, 520), size=110, rot=-7)
M(w('hundreds') - .3, -97, 40, 44, 58, -8, d=1.3, drift=[0, 0, .03, 0, .3])
route(OT, w('hundreds'), 421.5, draw=3.0, head=True, nodes=[[-104.5, 41.9], [-112.4, 43]])
follow(OT, w('hundreds') + .1, w('hundreds') + 3.1, dur=3.0)
M(w('wagon') - .5, -108, 42.2, 52, 60, -6, d=1.2)
route([[-112.4, 43], [-114, 41.5], [-117.7, 40.9], [-119.8, 39.5], [-121.5, 38.6]], w('wagon') + .4, 421.5, draw=1.8)
route([[-102, 41.1], [-106, 41.3], [-109.5, 41.1], [-111.9, 40.8]], w('trails') + .2, 421.5, draw=1.4)
maptext('OREGON TRAIL', [-105.5, 43.6], w('wagon') - .1, 417.1, size=1.25, rot=-3)
E(w('settlers', 412), 'wagon', gain=-8)
# gold rush
M(w('gold', 416) - .3, -120.6, 38.4, 26, 62, -8, d=1.3)
gold(SUTTER, w('gold', 416), 421.5, label='GOLD RUSH')
count(300000, w('three', 417) - .2, 421.5, xy=(1460, 330), t=w('three', 417), dur=1.2, label='PEOPLE', size=140)
icon('groups', w('people', 418) - .2, 421.5, ll=[-122.0, 37.0], color='#1b3a7a', size=38)
# homestead act
M(w('in', 421) - .1, -98.5, 40, 32, 58, 6, d=1.5)
rtag('1862', 'HOMESTEAD ACT', w('1862') - .1, 426.0)
farm = [[-100.5 + i % 6 * 1.6, 37.2 + i // 6 * 1.4] for i in range(24)]
network([[-97, 40]] + farm, w('live') - .1, 438.6, step=.06, color='#7dff6a')
icon('cottage', w('piece') - .1, 433.6, ll=[-96.0, 42.4], color='#7a4a1a', size=42)
icon('agriculture', w('farm', 428) - .1, 433.6, ll=[-101.6, 42.4], color='#1f7a2e', size=42)
count(160, w('160') - .2, 433.6, xy=(1460, 330), t=w('160'), dur=.9, label='ACRES', size=180, color='#7dff6a', glow='rgba(31,168,74,.6)')
punch(w('160'), .15)
stamp('ALMOST FREE', w('free', 432) - .2, 433.6, xy=(700, 760), size=74, rot=-8, color='#1a8a3a')
M(w('millions') - .2, -80, 42, 62, 66, 8, d=1.6)
carrow([-36, 47], [-74, 41.2], w('immigrants') - .2, 439.2, draw=.8, bend=-.15, label={'text': 'FROM [EUROPE]', 'xy': [1420, 330], 'size': 70})
# railroad 1869
M(w('in', 439) - .1, -105, 41, 44, 60, -6, d=1.4)
rtag('1869', 'TRANSCONTINENTAL RAILROAD', w('1869') - .1, 443.4, size=52)
route(RAIL, w('transcontinental'), 448.0, draw=2.4, color='#ff7b1a', solid=True, width=9, head=True)
follow(RAIL, w('transcontinental') + .1, w('transcontinental') + 3.0, dur=2.4)
icon('train', w('transcontinental') + 2.4, 448.0, ll=[-121.5, 38.6], color='#333', size=40)
E(w('transcontinental'), 'train', gain=-6)
leader([-112.55, 41.62], 'PROMONTORY', w('finished') - .1, 447.0, h=120, sub='GOLDEN SPIKE')
pills('COAST TO COAST', [['MONTHS', 'BY WAGON'], ['1 WEEK', 'BY TRAIN']], w('trip', 444) - .1, 448.0, xy=(1250, 560), step=w('week') - w('months') + .05, w=560)
# not empty
M(w('but', 448) - .1, -100, 40, 58, 72, 0, d=1.4)
nslam('NOT EMPTY', w('empty'), 452.2, xy=(960, 480), size=170, glow='#ff1a2e')
punch(w('empty'), .15)
zf('west_native', 'native', w('native', 450), 466.3, alpha=.78, shrink={'t': w('shrank'), 'to': .9, 'dur': 1.4})
maptext('NATIVE NATIONS', [-103, 41.5], w('native', 450) + .2, 454.6, size=1.8)
M(w('as', 454) - .1, -102, 40, 46, 62, 6, d=1.4)
carrow([1500, 640], [620, 600], w('moved') - .1, 458.0, screen=True, draw=.7, bend=.12, width=12)
icon('history_edu', w('broken') - .1, 461.6, ll=[-96.5, 36.2], color='#1b3a7a', label='BROKEN TREATIES', lsize=26, size=40, slash=w('treaties', 458))
icon('directions_walk', w('removals') - .2, 461.6, ll=[-106.5, 43.2], color='#5a3a10', label='FORCED REMOVALS', lsize=26, size=40)
icon('swords', w('wars', 460) - .1, 461.6, ll=[-101, 46.6], color='#b3121f', label='WARS', lsize=26, size=40)
shake(w('wars', 460), .015)
M(w('the', 461) - .1, -100, 40, 66, 78, 0, d=2.4)
zf('us48', 'us', w('grew') - .3, 471.5, alpha=.85)
title([['THE U.S. GREW.', 70, '#fff'], ['THEIR MAP SHRANK.', 90, '#ff4a5a']], w('grew') - .2, 466.3, xy=(960, 200), stagger=w('shrank') - w('grew') + .1)
WEST = ['WA', 'OR', 'CA', 'NV', 'ID', 'MT', 'WY', 'UT', 'CO', 'AZ', 'NM', 'ND', 'SD', 'NE', 'KS', 'OK']
glow(['st_' + c for c in WEST], w('divided'), 472.6, color=GOLD, alpha=.18, step=.07, flash=.35)
M(w('divided') - .2, -105, 41, 56, 70, 6, d=1.4)
flash(472.55, .45)

# =====================================================================
# 9. ALASKA 1867   472.7 - 516.8
# =====================================================================
CUR = 472.6
M(472.6, -146, 60, 56, 70, -8, d=1.8)
zf('us48', 'us', 472.8, 476.2, alpha=.5)
E(472.9, 'wind', gain=-12)
M(w('russia', 476) - .2, -151, 62.5, 40, 70, -4, d=1.3)
zf('alaska', 'ru', w('owned', 476) - .2, 494.0, alpha=.92)
maptext('RUSSIAN ALASKA', [-152.5, 64.5], w('owned', 476), w('far', 478) - .1, size=2.2)
carrow([-156, 67.2], [-172.5, 66.2], w('far', 478) - .2, 481.9, draw=.6, bend=.18, label={'text': 'TO [RUSSIA]', 'll': [-166, 69.6], 'size': 64})
icon('shield', w('hard', 479) - .1, 481.9, ll=[-147, 61.0], color='#8a6d00', size=42, slash=w('defend', 479) + .2)
icon('trending_down', w('losing'), 481.9, ll=[-156, 60.8], color='#c8102e', size=42)
rtag('CRIMEAN WAR', 'RUSSIA LOST', w('crimean') - .2, 488.3)
M(w('feared') - .2, -136, 58.5, 52, 64, 8, d=1.4)
zf('canada', 'gb', w('britain', 484) - .1, 491.6, alpha=.82)
carrow([-124, 57], [-146, 62.5], w('take', 485) - .1, 491.6, draw=.8, bend=.2)
M(w('better') - .2, -148, 61.5, 44, 72, -6, d=1.3)
icon('handshake', w('friend') - .2, 491.6, xy=(700, 520), big=True, color='#1f7a2e', label='SELL TO A FRIEND', size=60)
icon('swords', w('enemy') - .2, 491.6, xy=(1220, 520), big=True, color='#b3121f', label='…NOT AN ENEMY', size=60)
# sold
M(w('in', 492) - .1, -150.5, 62, 38, 70, 4, d=1.3)
rtag('1867', 'ALASKA PURCHASE', w('1867') - .1, 497.0)
zf('alaska', 'us', w('sold', 492) - .1, 516.7, alpha=.93)
flash(w('sold', 492), .5); punch(w('sold', 492) + .1, .2)
stamp('SOLD', w('sold', 492), 497.5, xy=(1420, 560), size=130, rot=-12)
count(7200000, w('7.2') - .2, 498.2, xy=(1440, 860), t=w('7.2'), dur=1.2, prefix='$', label='THE PRICE', size=120)
count(2, w('two', 498) - .2, 500.3, xy=(1440, 330), t=w('two', 498), dur=.5, suffix='¢', label='PER ACRE', size=190)
M(w('many', 500) - .2, -149, 63, 34, 62, -8, d=1.4)
icon('sentiment_very_dissatisfied', w('joke') - .3, 505.0, xy=(1440, 420), big=True, color='#c77700', size=60)
E(w('joke') - .1, 'laugh', gain=-8)
bubble("SEWARD'S FOLLY", [-150, 64], w('seward') - .2, 505.1, offset=(-340, -60), size=46)
# gold, oil
M(w('but', 505) - .1, -153, 66, 30, 60, 6, d=1.4)
gold([-165.4, 64.5], w('gold', 505) - .1, 509.4)
icon('oil_barrel', w('oil') - .2, 509.4, ll=[-148.3, 70.2], color='#222', label='OIL', size=46)
punch(w('oil'), .14)
# twice the size of Texas
M(w('alaska', 509) - .2, -138, 56, 58, 74, 0, d=1.5)
S(type='ghost', names=['texas'], flag='tx', to=[-152, 64], t=[w('twice') - .2, 513.2], label='TEXAS')
nslam('2× TEXAS', w('twice'), 513.1, xy=(1440, 330), size=120, glow='#ffb000')
title([['THE LARGEST', 64, '#fff'], ['STATE', 140, 'gold']], w('largest') - .1, 516.6, xy=(1430, 330))
icon('crown', w('largest') - .1, 516.6, ll=[-152, 65.5], bg='#ffd21e', color='#7a4400', size=48)
punch(w('largest'), .18)

# =====================================================================
# 10. HAWAII + 50 STARS   516.8 - 553.7
# =====================================================================
CUR = 516.7
M(516.8, -143, 33, 68, 72, 4, d=2.0)
E(517.4, 'waves', gain=-12)
M(w('hawaii', 520) - .4, -157.4, 20.6, 9, 64, -8, d=1.6)
zf('hawaii', 'hi', w('hawaii', 520) + .1, 531.3, alpha=.95, full=True)
title([['KINGDOM OF', 62, '#fff'], ['HAWAII', 140, 'gold']], w('kingdom'), 524.4, xy=(1420, 300))
icon('crown', w('kingdom') + .2, 528.4, ll=[-157.86, 21.3], bg='#ffd21e', color='#7a4400', size=44, slash=w('overthrew') + .2)
M(w('in', 524) - .1, -157.6, 20.9, 7, 60, 6, d=1.3)
rtag('1893', 'OVERTHROWN', w('1893') - .1, 527.2)
hero('liliuokalani', w('overthrew') - .3, 530.0, [['QUEEN', 64, '#fff'], ['LILIUOKALANI', 96, 'gold'], ['LAST MONARCH OF HAWAII', 40, '#fff', 700]], side='left', crop=[0, .66], h=1040, nxy=[1260, 430])
rtag('1898', 'ANNEXED', w('1898') + .5, 533.0)
zf('hawaii', 'us', w('annexed') - .1, 545.0, alpha=.95, full=True)
flash(w('annexed'), .45); punch(w('annexed') + .1, .18)
# a stop in the middle of the ocean
M(w('for', 533) - .1, -147, 30.5, 62, 70, 6, d=1.6)
PAC = [[-122.4, 37.8], [-135, 31], [-157.86, 21.3], [-168, 22], [-178.5, 24]]
route(PAC, w('stop') - .3, 545.0, draw=2.2, head=True, nodes=[[-157.86, 21.3]])
icon('eco', w('sugar') - .1, 541.0, ll=[-155.5, 19.6], color='#1f7a2e', label='SUGAR', lsize=26, size=38)
icon('directions_boat', w('trade', 538) - .1, 541.0, ll=[-172, 23], color='#0b4f8a', label='ASIA TRADE', lsize=26, size=38)
M(w('deep') - .4, -157.97, 21.37, 8, 60, -10, d=1.6)
icon('anchor', w('harbour') - .1, 545.0, ll=[-157.97, 21.36], color='#0b4f8a', size=40)
leader([-157.97, 21.36], 'PEARL HARBOR', w('pearl') - .2, 545.0, h=130)
punch(w('pearl'), .15)
# 1959
M(w('then', 544) - .3, -119, 44, 90, 78, 0, d=2.0)
rtag('1959', 'STATEHOOD', w('1959') - .1, 549.8, xy=(120, 520))
zf('us48', 'us', 545.4, 553.6, alpha=.88)
M(w('alaska', 547) - .4, -133, 45.5, 100, 78, -3, d=1.4, drift=[0, 0, -.03, 0, .25])   # pull west: Alaska + Hawaii + the 48 in one frame
zf('alaska', 'us', w('alaska', 547) - .1, 553.6, alpha=.93); flash(w('alaska', 547), .35)
zf('hawaii', 'us', w('hawaii', 547) - .1, 553.6, alpha=.95, full=True)
count(50, w('became', 548) - .1, 553.6, xy=(1480, 320), frm=48, t=w('states', 548), dur=.8, label='STATES', size=190)
icon('star', w('fiftieth') - .3, 553.6, xy=(960, 560), big=True, bg='#0a3161', color='#fff', size=80, label='50TH STAR')
M(w('fiftieth') - .4, -113, 44, 74, 80, 2, d=1.4)
punch(w('fiftieth'), .18)

# =====================================================================
# 11. REPLAY + OUTRO   553.7 - 613.5
# =====================================================================
CUR = 553.6
M(553.7, -112, 45, 86, 80, 0, d=1.5)
E(w('watch') - .1, 'glitch'); E(w('watch'), 'revswell', gain=-6)
order = [('THE ORIGINAL 13', 'original', s13, [-76.5, 40], 'gb', 1783), ('LOUISIANA', 'louisiana', ['louisiana'], [-99, 42], 'fr', 1803), ('FLORIDA', 'florida', ['florida'], [-82, 28.5], 'es', 1819),
         ('TEXAS', 'texas', ['texas'], [-99, 31.5], 'tx', 1845), ('OREGON', 'oregon', ['oregon'], [-119, 45], 'gb', 1846), ('MEXICAN CESSION', 'mexican', ['cession'], [-115, 37.5], 'mx', 1848),
         ('GADSDEN', 'gadsden', ['gadsden'], [-110, 31.7], 'mx', 1853), ('ALASKA', 'alaska', ['alaska'], [-152, 64], 'ru', 1867), ('HAWAII', 'hawaii', ['hawaii'], [-157, 22.4], 'hi', 1898)]
prev = None
for i, (label, word, names, ll, old, yr) in enumerate(order):
    t0 = w(word, 555)
    nxt = w(order[i + 1][1], 555) if i + 1 < len(order) else 570.0
    zf(names, old, t0 - .15, t0 + .55, alpha=.92, full=(word == 'hawaii'))
    zf(names, 'us', t0 + .45, 579.2, alpha=.88, full=(word == 'hawaii'))
    maptext(label, [ll[0], ll[1] + (1.6 if word not in ('hawaii', 'gadsden') else 1.2)], t0, nxt + .2, size=1.6 if word != 'original' else 1.3)
    rtag(str(yr), '', t0 - .1, nxt - .05, xy=(140, 150), size=64)
    # small push toward each piece (camera keeps moving through the replay)
    cx = -112 + (ll[0] + 112) * .3
    cy = 45 + (ll[1] - 45) * .3
    M(t0 - .25, round(cx, 2), round(cy, 2), 80 if i % 2 else 74, 78, (-3 if i % 2 else 3), d=.8)
count(50, w('from', 570) - .1, 576.8, xy=(1480, 320), frm=13, t=w('fifty', 572), dur=1.0, label='STATES', size=190)
M(w('from', 570) - .2, -112, 44, 92, 80, 0, d=1.5)
count(3700000, w('3.7') - .2, 579.9, xy=(1460, 820), t=w('3.7'), dur=1.3, label='SQUARE MILES', size=120)
punch(w('3.7') + .4, .14)
# bought / won / taken (mirror of the hook)
M(w('some', 580) - .2, -101, 40, 62, 64, 6, d=1.4)
zf('us48', 'us', 579.3, 592.3, alpha=.35)
icon('paid', w('bought', 580), 587.0, ll=[-98, 42], big=True, color=GREEN, label='BOUGHT', size=68, lsize=40)
icon('swords', w('won', 581), 587.0, ll=[-114, 37], big=True, color='#b3121f', label='WON', size=68, lsize=40)
icon('pan_tool', w('taken', 583), 587.0, ll=[-104, 45.5], big=True, color='#b3121f', label='TAKEN', size=68, lsize=40)
punch(w('taken', 583), .15)
# America redrew its map
M(w('in', 587) - .1, -100, 40, 74, 80, 0, d=3.0)
title([['IN LESS THAN', 50, '#fff'], ['200 YEARS', 116, 'gold']], w('less', 587) - .1, 590.7, xy=(1420, 250))
OUTLINE = [[-124, 48], [-117, 49], [-95, 49], [-83, 46], [-69, 47], [-67, 45], [-75, 38], [-80, 32], [-81, 25], [-83, 29], [-90, 30], [-97, 26], [-106.5, 31.8], [-111, 31.3], [-117.1, 32.5], [-124.4, 40], [-124, 48]]
route(OUTLINE, w('redrew') - .3, 592.3, draw=1.8, color=RED, solid=True, width=9, head=True)
E(w('redrew') - .3, 'marker')
punch(w('map', 590), .15)
vignette(586, 599, .6)
M(w('and', 592) - .1, -98, 40, 60, 66, -6, d=2.5)
nslam('REDRAWN', w('redrawn', 596) - .05, 598.8, xy=(960, 520), size=230, glow='#ff1a2e')
punch(w('redrawn', 596), .2); E(w('redrawn', 596) - .05, 'hit')
S(type='endcard', t=598.7)
E(598.6, 'paper')

# ---------------------------------------------------------------------
# assemble
# ---------------------------------------------------------------------
MV.sort(key=lambda m: m['t'])


def state_after(m, prev):
    st = dict(prev)
    st.update({k: m[k] for k in ('lon', 'lat', 'dist', 'pitch', 'head') if k in m})
    return st


# The camera reacts to each animation: wherever it would hold for more than ~4.5 s, add a gentle
# zoom in / out (and a small pan toward the new element) timed to an animation that starts there.
KEY = {'icon', 'leader', 'maptext', 'count', 'title', 'nslam', 'rtag', 'stamp', 'portrait', 'route2', 'zflag', 'hatch', 'measure', 'bubble', 'carrow', 'pills', 'network', 'zone2', 'spot'}
starts = sorted({(round(s['t'][0] if isinstance(s['t'], list) else s['t'], 2), json.dumps(s.get('lonlat'))) for s in sc if s['type'] in KEY})
heroes = [tuple(s['t']) for s in sc if s['type'] == 'hero']
stt = dict(lon=-77.5, lat=38.4, dist=27, pitch=70, head=-6)
added = []
for i, m in enumerate(MV):
    stt = state_after(m, stt)
    end = m['t'] + m['d']
    nxt = MV[i + 1]['t'] if i + 1 < len(MV) else DUR - 1
    t = end
    flip = 1 if math.sin(m['t'] * 12.9898) * 43758.5453 % 1 < .5 else -1   # fixed per gap, so one edit never shifts the camera elsewhere
    while nxt - t > 4.6:
        cand = [(ts, ll) for ts, ll in starts if t + 1.6 <= ts <= min(t + 4.2, nxt - 1.8)]
        if cand:
            ts, ll = min(cand, key=lambda c: abs(c[0] - (t + 2.8)))
        else:
            ts, ll = t + min(3.6, (nxt - t) / 2), 'null'
        ll = json.loads(ll)
        flip = -flip
        k = .80 if flip < 0 or stt['dist'] > 50 else 1.2     # wide shots only push in (pulling out further would show the map's edge)
        x = dict(t=round(ts - .35, 2), d=1.4, dist=round(stt['dist'] * k, 1), head=round(stt['head'] + 4 * flip, 1))
        if ll and not any(a <= ts <= b for a, b in heroes):
            x['lon'] = round(stt['lon'] + (ll[0] - stt['lon']) * .3, 2)
            x['lat'] = round(stt['lat'] + (ll[1] - stt['lat']) * .3, 2)
        added.append(x)
        stt = state_after(x, stt)
        t = x['t'] + x['d']
MV += added
MV.sort(key=lambda m: m['t'])
print('auto moves added:', len(added))
for a, b in zip(MV, MV[1:]):          # a move must finish before the next starts
    if a['t'] + a['d'] > b['t'] - .05:
        a['d'] = round(max(.6, b['t'] - .05 - a['t']), 2)
# flag handoffs: the outgoing flag stays until the incoming one on the same region has fully come in
# (a .35 s fade-out meeting a .4-.7 s fade-in left the region empty for a moment: the flag blinked)
ZFL = [s for s in sc if s['type'] == 'zflag']
for A_ in ZFL:
    for B_ in ZFL:
        c_ = B_['t'][0]
        if B_ is not A_ and set(A_['names']) & set(B_['names']) and c_ > A_['t'][0] and A_['t'][1] - .6 < c_ <= A_['t'][1] + .3:
            A_['t'][1] = round(max(A_['t'][1], c_ + (.4 if B_.get('cont') else .7)), 2)
LAYER = {'zflag': 0, 'zone2': 0, 'hatch': 0, 'ghost': 0, 'spot': 1, 'route2': 1, 'network': 1, 'measure': 1, 'maptext': 1, 'xmark': 1, 'leader': 2, 'icon': 2,
         'carrow': 2, 'bubble': 2, 'rtag': 3, 'title': 3, 'nslam': 3, 'count': 3, 'pills': 3, 'lower3': 3, 'stamp': 3, 'portrait': 4, 'hero': 4,
         'vignette': 5, 'flash': 5, 'globe': 5, 'endcard': 6}
sc.sort(key=lambda s: LAYER.get(s['type'], 2))

P = {"title": "How America Became So Big", "fps": 30, "duration": DUR,
     "region": {"lon": [-212, -8], "lat": [0, 90], "centre": [-100, 42], "height_scale": 0.8, "px_per_deg": 40},
     "hero": {"name": "United States of America", "iso": "us", "centre": [-98, 39], "fill": "#2fa8ff"},
     "grade": {"dim": 0.0, "grey": 0.0, "cloud": 0.06}, "sea": "#081e39",
     "camera": [[0, -100, 40, 80, 80, 0], [DUR, -100, 40, 80, 80, 0]],
     "cam2": {"start": {"lon": CAM0['lon'], "lat": CAM0['lat'], "dist": CAM0['dist'], "pitch": CAM0['pitch'], "head": CAM0['head']}, "t0": 3.0,
              "drift0": [0, 0, -.05, 0, .3], "moves": MV, "punch": PU, "shake": SHK, "follow": FOL},
     "data": {"compare": [], "rivers": {}}, "scenes": sc, "flagImages": ['ca', 'es', 'fr', 'gb', 'mx', 'ru', 'us'],
     "audio": {"vo": "vo.wav", "vo_start": 0.0, "vo_gaps": [], "events": []}}
os.makedirs(OUT, exist_ok=True)
json.dump(P, open(f'{OUT}/project.json', 'w'), indent=0, ensure_ascii=False)
json.dump(EV, open(f'{OUT}/sfx_events.json', 'w'), indent=0)

# sanity checks
icons = set(open(f'{HERE}/../../engine/engine/icons_list.txt').read().split())
bad = sorted({s['glyph'] for s in sc if s['type'] == 'icon' and s['glyph'] not in icons})
assert not bad, f'unknown icon glyphs: {bad}'
gaps = [round(b['t'] - (a['t'] + a['d']), 1) for a, b in zip(MV, MV[1:])]
print('scenes', len(sc), 'moves', len(MV), 'punch', len(PU), 'events', len(EV), 'max gap between moves', max(gaps), 'mean', round(sum(gaps) / len(gaps), 2))
long = [(a['t'], round(b['t'] - a['t'] - a['d'], 1)) for a, b in zip(MV, MV[1:]) if b['t'] - a['t'] - a['d'] > 5.5]
print('holds > 5.5 s:', long)

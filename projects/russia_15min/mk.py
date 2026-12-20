import os
"""Timeline for "How Russia Became So Big" (REDRAWN, 16:9, colour map, about 14 min).
Every time comes from voice/words.json and voice/segments.json (the narration), so picture and voice stay locked.
Rules (memory): text readable on mobile, camera always moving and varied, a named city gets its area marked,
a named country gets its flag, dates in the upper-left panel, full chapter card only for Part One (later chapters:
lower-left panel), portraits/archive images for named people and key moments (Wikimedia Commons, credited),
RED the mascot reacts in every chapter, skits use the fixed CAST.
The map region starts west of -180: E(lon) shifts Eurasian longitudes by -360 (Moscow 37.6 E -> -322.4).
usage: python3 mk.py   (writes project.json, music.json, build/sfx_events.json)"""
import json, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__)); B = HERE + '/build'
P = json.load(open(HERE + '/project.json'))
WORDS = json.load(open(HERE + '/voice/words.json'))
SEGS = json.load(open(HERE + '/voice/segments.json'))
LIP = json.load(open(HERE + '/voice/lip.json'))
D = json.load(open(B + '/data.json'))
DUR = round(max(s['t1'] for s in SEGS if not s.get('card')) + 7.0, 2)
R2 = lambda v: round(v, 2)
E = lambda lon: lon - 360 if lon > -30 else lon
LL = lambda lon, lat: [round(E(lon), 3), lat]


def N(z): return re.sub(r"[^\w'\-]", '', z.lower()).strip("'-")


def w(word, after, end=False):
    """start (or end) of the first word equal to `word` at or after `after`; a trailing * matches a prefix"""
    k, pre = N(word.rstrip('*')), word.endswith('*')
    for x in WORDS:
        if x['t'] >= after - .01 and (N(x['w']).startswith(k) if pre else N(x['w']) == k):
            return x['e'] if end else x['t']
    raise SystemExit(f'word not found: {word} after {after}')


def seg(i): return SEGS[i]


def segs(skit): return [s for s in SEGS if s.get('skit') == skit]


sc, MV, EV = [], [], []


def S(type, a, b=None, **k):
    k.update(type=type, t=R2(a) if b is None else [R2(a), R2(b)])
    sc.append(k); return k


def M(t, lon=None, lat=None, dist=None, pitch=None, head=None, d=1.4, **k):
    m = dict(t=R2(t), d=d)
    if lon is not None: m['lon'] = round(E(lon), 3)
    for n, v in (('lat', lat), ('dist', dist), ('pitch', pitch), ('head', head)):
        if v is not None: m[n] = v
    m.update(k)
    for k_, v_ in (('pd', .008), ('zd', .02), ('hd', .15)): m.setdefault(k_, v_)   # gentle drift: long holds here run 15-25 s
    MV.append(m)


def X(name, t, gain=None):
    e = {'t': R2(t), 'sfx': name}
    if gain is not None: e['gain'] = gain
    EV.append(e)


RED, GOLD, ORANGE, BLUE, GREEN, PURPLE, GREY = '#e0322b', '#f2b134', '#e8892b', '#2f80ea', '#3aa36a', '#8e5bd0', '#8a8f98'
C = D['cities']


def city(k, a, b, label=None, pin=True, col=None):
    """mark a named city: its urban area (if any) and a teardrop pin with the name"""
    if 'city_' + k in D['zones']:
        S('zone2', a, b, names=['city_' + k], color=col or '#ffd21e', alpha=.75, flash=.5, width=2)
    if pin:
        S('tpin', a, b, lonlat=C[k], label=label or k.upper())
    X('pop', a)


def date(a, b, tag, text):
    S('rtag', a, b, tag=tag, text=text, xy=[110, 130], size=72, hand=True)   # hand-written date, no red box (user, 20 Dec 2026)


def mascot(a, b, text=None, mood='happy', pose='wave', corner='left', speak=None):
    s = S('mascot', a, b, corner=corner, mood=mood, pose=pose)
    if text: s['text'] = text
    if speak: s['speak'] = speak
    X('pop', a + .1)


def ytitle(a, b, top, big, xy=(1430, 300), col=RED):
    S('title', a, b, lines=[[top, 62, '#fff'], [big, 132, col, 900, 'rgba(0,0,0,.45)']], xy=list(xy))
    X('slam', a)


def card(i, part, text, sub, full=False):
    a = [s for s in SEGS if s.get('card') and s['ch'] == i][0]['t0']
    if full:
        S('ccard', a - 2.3, a + 1.9, part=part, text=text, sub=sub, accent=RED)
    else:
        S('ccard', a - 2.2, a + 2.2, part=part, text=text, sub=sub, corner=True, fin=.5, fout=.6, accent=RED)
    X('whoosh_big', a - 2.3)


def skit(key, bg, caption, chars, extra=0.0):
    L = segs(key)
    a, b = L[0]['t0'] - .45, L[-1]['t1'] + .5 + extra
    lines = []
    for s in L:
        ws = [x for x in WORDS if x['seg'] == s['i']]
        lines.append({'who': s['spk'], 't0': R2(ws[0]['t'] if ws else s['t0']), 't1': R2(ws[-1]['e'] if ws else s['t1']), 'text': s['text']})
    S('skit', a, b, bg=bg, caption=caption, chars=chars, lines=lines)
    X('swipe', a); X('swipe', b - .35, -8)
    return a, b, lines


# =====================================================================================  HOOK  0 - 68
s1 = seg(1)['t0']
M(0, 37.6, 55.4, 9, 58, -8, d=.01)
M(.6, 37.7, 55.7, 13, 62, -4, d=3.5, drift=[0, 0, -.02, 0, .3])
t = w('1300', 0); date(t, w('else', 0, True) + .4, '1300', 'MOSCOW')
S('zone2', w('Moscow', 0), w('else', 0, True) + .3, names=['mos1300'], color=RED, alpha=.5, flash=.6, width=3)
city('moscow', w('Moscow', 0), w('river', 0, True) + .2, 'MOSCOW')
S('maptext', w('wooden', 0), w('else', 0, True), text='A WOODEN TOWN', lonlat=LL(37.6, 56.9), size=.7, color='#ffffff')
t = w('taxes', 0)
M(t - .6, 44, 52, 22, 66, 4, d=1.6)
S('zone2', t, w('Today', 10) - .2, names=['horde1300'], color=GOLD, alpha=.45, flash=.6, width=3)
S('maptext', t + .3, w('Today', 10) - .2, text='GOLDEN HORDE', lonlat=LL(54, 49), size=1.2, color='#fff3c4')
S('carrow', t + .2, w('Today', 10) - .2, **{'from': LL(37.8, 55.4), 'to': LL(45.4, 48.6)}, draw=.9, bend=-.25)
S('icon', w('somebody', t), w('Today', 10) - .2, glyph='paid', big=True, color=GOLD, label='TRIBUTE', size=70, lsize=40, lonlat=LL(41.5, 52.8))
X('cash', w('somebody', t))
# Today: the whole country
t = w('Today', 10)
M(t - .3, 100, 59, 66, 82, 0, d=2.2)
X('whoosh_big', t - .3)
date(t, w('kilometres', t, True) + .5, 'TODAY', 'RUSSIA')
S('zflag2', w('Russia', t), w('Look', t) - .3, names=['russia'], flag='ru', reveal='circle', dur=1.0, alpha=.55, fout=.5)
X('flag', w('Russia', t))
tb = w('biggest', t)
ytitle(tb, tb + 2.6, 'THE', 'BIGGEST', xy=(1500, 830))
t2 = w('Seventeen', t)
S('count', t2, t2 + 3.2, xy=[1480, 300], count={'from': 0, 'to': 17, 't': t2 + .1, 'dur': 1.3}, suffix='M', size=170, color='#fff', glow='rgba(0,0,0,.8)', label='KM\u00b2')
X('tick', t2)
t3 = w('Eleven', t)
S('count', t3, t3 + 2.4, xy=[1480, 300], count={'from': 1, 'to': 11, 't': t3 + .1, 'dur': 1.0}, size=170, color='#fff', glow='rgba(0,0,0,.8)', label='TIME ZONES')
t4 = w('breakfast', t)
M(w("When", t3) - .2, 99, 57, 88, 76, 3, d=1.6)   # wide enough that Moscow and Kamchatka labels both fit
S('leader', w('Moscow', t3), w('Look', t4) - .3, lonlat=LL(37.6, 55.75), text='8:00 AM', sub='MOSCOW \u00b7 BREAKFAST', h=150, color='#ffd21e', scolor='#ffffff', ssize=34)   # yellow time, bigger outlined place (user: white was lost on the flag)
city('moscow', w('Moscow', t3), w('Look', t4) - .3, pin=False)
tk = w('Kamchatka', t4)
S('leader', tk, w('Look', t4) - .3, lonlat=LL(158.65, 53.02), text='5:00 PM', sub='KAMCHATKA \u00b7 HOME TIME', h=150, color='#ffd21e', scolor='#ffffff', ssize=34)   # yellow time, bigger outlined place (user: white was lost on the flag)
city('kamchatka', tk, w('Look', t4) - .3, pin=False)
S('measure', w('Moscow', t3) + .6, w('Look', t4) - .3, **{'from': LL(37.6, 55.75), 'to': LL(158.65, 53.02)}, label='9 HOURS APART', draw=1.4, size=44, off=-60)
# Look at this map: Baltic to Pacific
t = seg(3)['t0']
M(t - .2, 101, 59, 68, 82, -2, d=1.4)
S('zone2', t, w('country', t, True) + .6, names=['russia'], color=RED, alpha=.4, flash=.7, width=4)
tb = w('Baltic', t)
S('measure', tb, w('one', tb) - .1, **{'from': LL(21.0, 55.0), 'to': LL(180.0, 66.0)}, label='BALTIC \u2192 PACIFIC', draw=2.2, size=48, off=-70)
S('maptext', tb, tb + 3.5, text='BALTIC SEA', lonlat=LL(19.5, 58.2), size=.9, color='#cfe6ff')
S('maptext', w('Pacific', tb), w('one', tb) + 1, text='PACIFIC', lonlat=LL(165, 47), size=2.0, color='#cfe6ff')
X('whoosh_soft', tb)
to = w('one', tb)
ytitle(to, to + 2.4, "THAT'S", 'ONE COUNTRY', xy=(960, 860))
tp = w('Pluto', to)
S('photo', tp - .9, seg(3)['t1'] + .4, img='archive/pluto.jpg', xy=[1500, 380], w=420, rot=3, caption='PLUTO: 16.6M KM\u00b2', csize=34, pin=True, **{'from': 170})
S('title', tp - .2, seg(3)['t1'] + .4, lines=[['RUSSIA: 17.1M KM\u00b2', 54, '#fff']], xy=[1500, 700])
# RED appears
r = seg(4)
mascot(r['t0'] - .35, r['t1'] + .3, "Wait. That's ONE country?", mood='shock', pose='shock', speak=[r['t0'], r['t1']])
n = seg(5)
mascot(n['t0'] - .05, n['t1'] + .2, mood='happy', pose='marker', corner='left')
S('lower3', w('Red', n['t0']), n['t1'], text='RED', sub='REDRAWS MAPS FOR A LIVING', x=520, y=880)
tr = w('ink', n['t0'])
S('inkline', tr - .6, w('So', n['t1']) - .1, names=['russia'], draw=1.8, w=5, nib=False, fout=.5)
X('marker', tr - .6)
# how did one wooden town...
q = seg(6)
M(q["t0"] - .3, 45, 56, 22, 64, 6, d=1.6)
city('moscow', q['t0'], w('eighth', q['t0']) - .2, 'MOSCOW')
te = w('eighth', q['t0'])
M(te - .4, 100, 58, 64, 80, -2, d=1.6)
S('zone2', te, w('answer', te) - .2, names=['russia'], color=RED, alpha=.55, flash=.6, width=3)
S('count', te, w('answer', te) - .1, xy=[1480, 300], count={'from': 1, 'to': 8, 't': te + .1, 'dur': .8}, prefix='1/', size=170, color='#fff', glow='rgba(224,50,43,.6)', label='OF ALL INHABITED LAND')
tw_ = w('walls', te)
M(w("problem", te) - .5, 34, 54, 26, 70, 2, d=2.4)
S('nslam', tw_ - .2, q['t1'] + 1.0, text='NO WALLS', xy=[960, 520], size=200, glow=RED)
X('slam', tw_ - .2)
card(1, 'PART ONE', 'THE TOWN WITH NO WALLS', '1237 \u2013 1530s', full=True)

def has(img): return os.path.exists(f'{B}/{img}')


def photo(img, a, b, xy=(1460, 390), wd=460, rot=3, caption='', **k):
    if not has(img): print('  (no image yet)', img); return
    S('photo', a, b, img=img, xy=list(xy), w=wd, rot=rot, caption=caption, csize=30, pin=True, **{'from': 170}, **k)
    X('shutter', a)


def painting(img, a, b, caption, credit, r0=(0, .02, 1.0), r1=(.08, .06, .86)):
    if not has(img): print('  (no image yet)', img); return
    S('kb', a, b, img=img, r0=list(r0), r1=list(r1), caption=caption, credit=credit, fout=.4, flash=False)
    X('whoosh_soft', a)


def person(img, a, b, name, role, xy=(380, 430), lonlat=None):
    if not has(img): print('  (no portrait yet)', img); return
    s = S('portrait', a, b, img=img, xy=list(xy), name=name, role=role)
    if lonlat: s['toMap'] = {'t': R2(min(b - .6, a + 2.4)), 'lonlat': lonlat, 'scale': .34}
    X('pop', a)


def arrow(a, b, f, t_, bend=-.2, draw=.9):
    S('carrow', a, b, **{'from': LL(*f), 'to': LL(*t_)}, draw=draw, bend=bend); X('whoosh_fast', a, -6)


def label(text, lon, lat, a, b, size=1.0, color='#ffffff', rot=None):
    s = S('maptext', a, b, text=text, lonlat=LL(lon, lat), size=size, color=color)
    if rot is not None: s['rot'] = rot


def river(key, a, b, draw=2.0, color='#5ab4ff', width=7):
    S('route2', a, b, path=D['lines']['r_' + key], draw=draw, color=color, solid=True, width=width); X('whoosh_soft', a, -8)


def pin(lonlat, label_, a, b):
    S('tpin', a, b, lonlat=LL(*lonlat), label=label_); X('pop', a)


def nxt(i): return SEGS[i + 1]['t0']


# =====================================================================================  CH 1  the town with no walls
s = seg(8); a0 = s['t0']
M(a0 - .4, 30, 52, 58, 76, -3, d=2.0)
label('ALPS', 10, 46.4, w('Alps', a0), w('China', a0), size=1.3)
S('icon', w('Alps', a0), w('China', a0), glyph='landscape', big=True, color='#d8e2ea', label='MOUNTAINS', size=64, lsize=34, lonlat=LL(10, 48.6))
label('BRITAIN', -2.5, 53.6, w('Britain', a0), w('China', a0), size=1.1)
S('icon', w('sea', a0), w('China', a0), glyph='waves', big=True, color='#9fd3ff', label='SEA', size=64, lsize=34, lonlat=LL(-6.5, 56.5))
tc = w('China', a0)
M(tc - .3, 92, 42, 50, 72, 4, d=1.4)
label('DESERTS', 103, 42.5, tc + .2, w('But', tc) - .1, size=1.6, color='#ffe7b0')
label('HIMALAYAS', 86, 29.5, tc + .5, w('But', tc) - .1, size=1.5)
tf = w('flat', tc)
M(w('But', tc) - .2, 40, 54, 44, 70, -4, d=1.6)
S('title', tf, tf + 2.4, lines=[['THIS PART IS', 58, '#fff'], ['FLAT', 150, RED, 900, 'rgba(0,0,0,.45)']], xy=[1480, 300]); X('slam', tf)
tp = w('Poland', tf)
S('measure', tp - .3, w('horse', tp) - .2, **{'from': LL(19, 52.2)}, to=LL(59.5, 56.5), label='ONE ENORMOUS PLAIN', draw=1.6, size=46, off=-60)
label('URAL MTS', 61, 60.5, w('Ural', tp), s['t1'] + .3, size=1.0, rot=-80)
th = w('horse', tp)
for f in ((70, 48), (62, 46), (55, 45.5)):
    arrow(th - .4, s['t1'] + .4, f, (40, 53.5), bend=-.15, draw=.8)
s = seg(9); a0 = s['t0']
date(w('1237', a0), w('1240', a0) - .15, '1237', 'THE MONGOL INVASION')
M(a0, 45, 51, 34, 70, 6, d=1.6)
tm = w('Mongols', a0)
S('zone2', tm, nxt(10) - .1, names=['horde1300'], color=GOLD, alpha=.45, flash=.6, width=3)
label('MONGOLS', 56, 49.5, tm, nxt(9) - .2, size=1.5, color='#fff3c4')
X('taiko', tm)
tb = w('burned', tm)
for k_, (lo, la) in enumerate(((39.7, 54.6), (40.4, 56.1), (37.6, 55.75), (31.3, 58.5), (30.5, 50.45))):
    S('icon', tb + k_ * .35, w('Kiev', tb) - .1 if k_ < 4 else nxt(9) - .2, glyph='local_fire_department', color='#ff6a2b', size=40, lonlat=LL(lo, la))
X('boom', tb)
tk = w('Kiev', tb)
M(tk - .4, 31, 50.6, 16, 62, -6, d=1.4)
city('kiev', tk, nxt(9) - .2, 'KIEV')
date(w('1240', tk), nxt(9) - .2, '1240', 'KIEV FALLS')
photo('archive/kiev1240.jpg', w('1240', tk) - .2, nxt(9) + .2, xy=(1480, 520), wd=340, rot=2, caption='KIEV, 1240 \u00b7 16TH-C. CHRONICLE')
s = seg(10); a0 = s['t0']
M(a0 - .2, 42, 52, 30, 68, -4, d=1.5)
S('count', a0 + .2, w('bow', a0) + .6, xy=[1480, 300], count={'from': 0, 'to': 240, 't': a0 + .3, 'dur': 1.4}, size=170, color='#fff', glow='rgba(0,0,0,.8)', label='YEARS')
arrow(w('pay', a0), nxt(10) - .1, (37.8, 55.4), (45.4, 48.6), bend=-.25)
S('icon', w('pay', a0), nxt(10) - .1, glyph='paid', big=True, color=GOLD, label='EVERY YEAR', size=64, lsize=36, lonlat=LL(41.5, 52.8)); X('cash', w('pay', a0))
s = seg(11); a0 = s['t0']
M(a0 - .2, 38.5, 55.6, 14, 62, 6, d=1.6)
S('zone2', w('Moscow', a0), nxt(16) + 4, names=['mos1300'], color=RED, alpha=.55, flash=.6, width=3)
city('moscow', w('Moscow', a0), w('Its', a0) + .3, 'MOSCOW')
tt = w('tribute', a0)
for (lo, la, nm) in ((35.9, 56.86, 'TVER'), (40.4, 56.13, 'VLADIMIR'), (39.7, 54.63, 'RYAZAN'), (39.9, 57.63, 'YAROSLAVL')):
    pin((lo, la), nm, tt - .6, w('Kalita', tt) - .1)
    S('carrow', tt, w('Kalita', tt) - .1, **{'from': LL(lo, la)}, to=LL(37.6, 55.75), draw=.7, bend=.15)
S('icon', w('never', tt), w('Kalita', tt) - .1, glyph='savings', big=True, color=GOLD, label='STAYS IN MOSCOW', size=60, lsize=32, lonlat=LL(37.6, 54.9)); X('cash', w('never', tt))
tk = w('Kalita', tt)
person('portraits/kalita.jpg', w('nickname', tt) - .3, nxt(11) + .1, 'IVAN I \u201cKALITA\u201d', 'PRINCE OF MOSCOW')
S('title', tk, nxt(11) + .2, lines=[['IVAN KALITA', 70, '#fff'], ['THE MONEY BAG', 104, GOLD, 900, 'rgba(0,0,0,.5)']], xy=[1360, 820]); X('slam', tk)
a, b, L1 = skit('moneybag', 'kremlin', 'MOSCOW, 1330s', [
    {'id': 'BOYAR', 'x': 560, 'y': 930, 'k': 1.05, 'mood': 'angry', 'pose': 'arms', 'enter': 'left', 'at': seg(12)['t0'] - .3, 'poses': [{'t': seg(14)['t0'], 'pose': 'point'}]},
    {'id': 'IVAN', 'x': 1330, 'y': 930, 'k': 1.1, 'flip': True, 'mood': 'smug', 'pose': 'hold', 'enter': 'right', 'at': seg(12)['t0'] - .15,
     'poses': [{'t': seg(13)['t0'] + .4, 'pose': 'shrug'}, {'t': seg(13)['t1'] + .3, 'pose': 'hold'}, {'t': seg(15)['t0'] + .5, 'pose': 'shrug'}]}])
X('laugh', seg(15)['t1'] - .2, -14)
s = seg(16); a0 = s['t0']
M(a0 - .3, 40, 58, 40, 70, -6, d=1.8)
ts_ = w('swallowed', a0)
S('zone2', ts_ - .2, nxt(17) + 1, names=['mos1492'], color=RED, alpha=.45, flash=.7, width=3); X('flag', ts_ - .2)
tn = w('1478', a0)
date(tn, nxt(16) - .1, '1478', 'NOVGOROD')
person('portraits/ivan3.jpg', w('Ivan', tn) - .1, w('bell', tn) - .2, 'IVAN III', 'GRAND PRINCE OF MOSCOW', xy=(380, 430))
pin((31.27, 58.52), 'NOVGOROD', w('Novgorod', tn) - .3, nxt(16) - .1)
S('icon', w('bell', tn), nxt(16) - .1, glyph='notifications', big=True, color=GOLD, label='THE BELL', size=60, lsize=32, lonlat=LL(31.3, 59.6)); X('ding', w('bell', tn))
arrow(w('hung', tn) - .2, nxt(16) - .1, (31.3, 58.6), (37.5, 55.9), bend=-.25)
painting('archive/novgorod_bell.jpg', w('assemblies', tn) - 1.0, w('hung', tn) + .3, 'THE NOVGOROD BELL TAKEN TO MOSCOW', 'KLAVDY LEBEDEV, 1889 \u00b7 PUBLIC DOMAIN')
s = seg(17); a0 = s['t0']
date(a0 + .1, nxt(17) - .2, '1480', 'THE UGRA RIVER')
M(a0, 36, 54, 18, 62, 4, d=1.6)
S('xmark', w('paying', a0), w('army', a0), lonlat=LL(41.5, 52.8), size=60); X('stamp', w('paying', a0))
tu = w('Ugra', a0)
pin((35.4, 54.55), 'UGRA RIVER', tu - .3, nxt(17) - .2)
arrow(w('marched', a0), w('weeks', a0), (40, 49), (35.8, 54.1), bend=.2)
arrow(w('met', a0), w('weeks', a0), (37.6, 55.6), (35.3, 54.9), bend=-.2)
photo('archive/ugra.jpg', w('nobody', a0) - .6, w('November', a0) + .3, xy=(1480, 500), wd=360, rot=-2, caption='THE UGRA, 1480 \u00b7 16TH-C. CHRONICLE')
ti = w('home', a0)
arrow(ti - .8, nxt(17) - .2, (35.9, 53.9), (42, 49), bend=-.2)
S('title', w('Traditionally', ti) - .1, nxt(17) - .1, lines=[['THE END OF', 58, '#fff'], ['MONGOL RULE', 120, RED, 900, 'rgba(0,0,0,.5)']], xy=[1420, 800]); X('slam', w('Traditionally', ti))
s = seg(18); a0 = s['t0']
M(a0 - .3, 45, 59, 44, 74, -3, d=1.8)
date(w('1530s', a0) if any(N(x['w']) == '1530s' for x in WORDS) else a0 + 1.2, nxt(18) - .3, '1530s', 'MUSCOVY')
S('zone2', a0 + 1.4, nxt(18) + .4, names=['mus1530'], color=RED, alpha=.5, flash=.7, width=3); X('flag', a0 + 1.4)
th = w('hundred', a0)
S('count', th - .3, th + 2.6, xy=[1500, 330], count={'from': 1, 'to': 100, 't': th - .2, 'dur': 1.0}, prefix='\u00d7', size=170, color='#fff', glow='rgba(0,0,0,.8)', label='BIGGER THAN IN 1300')
tw2 = w('walls', th)
S('nslam', tw2 - .2, tw2 + 1.8, text='NO WALLS', xy=[960, 520], size=180, glow=RED); X('slam', tw2 - .2)
te = w('edge', tw2)
for f, t_ in (((44, 57), (52, 58.5)), ((40, 53), (44, 49.5)), ((52, 62), (60, 63)), ((36, 60), (34, 63.5))):
    arrow(te - .5, nxt(18) + .3, f, t_, bend=.1, draw=.6)
S('title', te - .2, nxt(18) + .3, lines=[['MOVE THE', 64, '#fff'], ['EDGE', 150, RED, 900, 'rgba(0,0,0,.5)']], xy=[1480, 800]); X('slam', te - .2)

# =====================================================================================  CH 2  soft gold
card(2, 'PART TWO', 'SOFT GOLD', '1552 \u2013 1639')
s = seg(20); a0 = s['t0']
M(a0 - .3, 48, 52, 30, 68, 5, d=1.8)
person('portraits/ivan4.jpg', w('Ivan', a0) - .2, w('Four', a0), 'IVAN IV', '\u201cTHE TERRIBLE\u201d \u00b7 FIRST TSAR', xy=(380, 430))
date(a0 + .1, w('Four', a0) - .1, '1552', 'KAZAN')
tk = w('Kazan', a0)
S('zone2', tk - .2, nxt(20) + 1, names=['kazan'], color=RED, alpha=.45, flash=.8, width=3); X('swords', tk - .2, -8)
city('kazan', tk - .2, w('Four', a0) + 1.5, 'KAZAN')
ta = w('Astrakhan', a0)
date(w('Four', a0), w('Now', ta) - .1, '1556', 'ASTRAKHAN')
M(ta - .5, 47.5, 51, 30, 68, -4, d=1.2)
S('zone2', ta - .2, nxt(20) + 1, names=['astrakhan'], color=RED, alpha=.45, flash=.8, width=3); X('swords', ta - .2, -8)
city('astrakhan', ta - .2, nxt(20) - .1, 'ASTRAKHAN')
tv = w('Volga', ta)
river('volga', tv - .2, nxt(20) + .3, draw=1.8)
label('VOLGA', 46.6, 54.2, tv, nxt(20) + .3, size=1.1, color='#bfe3ff', rot=-60)
label('CASPIAN SEA', 50.5, 42.3, w('Caspian', tv), nxt(20) + .3, size=1.0, color='#cfe6ff')
s = seg(21); a0 = s['t0']
M(a0 - .3, 60, 59, 26, 64, -8, d=2.0)
tu = w('Ural', a0)
label('URAL MOUNTAINS', 59.6, 58.8, tu, nxt(21) - .1, size=.95, rot=-82)
S('icon', w('Asia', a0) - .3, tu, glyph='landscape', big=True, color='#d8e2ea', label='THE LAST BARRIER', size=60, lsize=32, lonlat=LL(64, 57))
photo('archive/urals.jpg', w('real', tu) - .2, nxt(21) + .2, caption='THE URALS: OLD AND LOW')
S('title', w('old', tu), nxt(21) + .1, lines=[['OLD \u00b7 LOW \u00b7', 60, '#fff'], ['EASY TO CROSS', 92, GOLD, 900, 'rgba(0,0,0,.5)']], xy=[1380, 820]); X('slam', w('old', tu))
s = seg(22); a0 = s['t0']
M(a0 - .3, 65, 59.5, 30, 70, 4, d=1.8)
painting('archive/yermak.jpg', w('Yermak', a0) - .8, w('1582', a0) + .3, 'YERMAK\'S CONQUEST OF SIBERIA', 'VASILY SURIKOV, 1895 \u00b7 PUBLIC DOMAIN', r0=(0, 0, 1.0), r1=(.18, .1, .7))
t82 = w('1582', a0)
date(t82, nxt(22) - .1, '1582', 'YERMAK CROSSES THE URALS')
S('count', w('five', t82), w('crossed', t82) + .4, xy=[1500, 300], count={'from': 0, 'to': 540, 't': w('five', t82) + .1, 'dur': 1.2}, prefix='~', size=150, color='#fff', glow='rgba(0,0,0,.8)', label='MEN')
arrow(w('crossed', t82) - .2, nxt(22) - .1, (57, 58.3), (68.3, 58.2), bend=-.2)
tq = w('capital', t82)
S('zone2', tq - .6, nxt(22) - .1, names=['sibir'], color=GOLD, alpha=.45, flash=.7, width=3)
pin((68.35, 58.15), 'QASHLIQ', tq - .6, w('word', tq) + .3)
label('SIBIR', 73.5, 59.5, w('Sibir', tq), nxt(22) - .1, size=1.6, color='#fff3c4')
tsb = w('Siberia', tq)
M(tsb - .6, 100, 63, 52, 78, 0, d=1.4)
S('title', tsb - .1, nxt(22) + .4, lines=[['SIBIR \u2192', 62, '#fff'], ['SIBERIA', 150, GOLD, 900, 'rgba(0,0,0,.5)']], xy=[1420, 820]); X('slam', tsb - .1)
label('SIBERIA', 105, 63.5, tsb, nxt(22) + .4, size=3.2, color='#ffffff')
s = seg(23); a0 = s['t0']
M(a0 - .2, 95, 62, 40, 70, -5, d=1.8)
tf = w('Fur', a0)
S('nslam', tf - .1, tf + 1.6, text='FUR', xy=[960, 520], size=230, glow=GOLD); X('slam', tf - .1)
S('icon', w('gold', tf) - .2, w('What', tf), glyph='block', big=True, color='#ff6a5a', label='NO GOLD \u00b7 NO SILVER', size=64, lsize=34, lonlat=LL(70, 60))
photo('archive/sable.jpg', w('sable', tf) - .3, nxt(23) + .3, caption='THE SABLE', xy=(1460, 380))
S('title', w('soft', tf + 3), nxt(23) + .4, lines=[['\u201cSOFT', 110, GOLD, 900, 'rgba(0,0,0,.5)'], ['GOLD\u201d', 110, GOLD, 900, 'rgba(0,0,0,.5)']], xy=[600, 760]); X('sparkle', w('soft', tf + 3))
a, b, _ = skit('sable', 'taiga', 'SIBERIA, 1600s', [
    {'id': 'COSSACK', 'x': 600, 'y': 930, 'k': 1.05, 'mood': 'happy', 'pose': 'wave', 'enter': 'left', 'at': seg(24)['t0'] - .3,
     'poses': [{'t': seg(24)['t0'] + 1.5, 'pose': 'hold'}, {'t': seg(28)['t0'] + .2, 'pose': 'point'}]},
    {'id': 'HUNTER', 'x': 1320, 'y': 930, 'k': 1.0, 'flip': True, 'mood': 'shock', 'pose': 'hold', 'enter': 'right', 'at': seg(24)['t0'] - .1,
     'poses': [{'t': seg(25)['t0'], 'pose': 'shrug'}, {'t': seg(27)['t0'], 'pose': 'shrug'}]},
    # RED drops in where it suits (user: "cartoon scene me bhi zaroorat ho to woh aaye"): he takes notes for his map
    {'id': 'RED', 'x': 1740, 'y': 960, 'k': .8, 'flip': True, 'mood': 'happy', 'pose': 'write', 'enter': 'right', 'at': seg(26)['t0'],
     'poses': [{'t': seg(28)['t0'], 'pose': 'marker'}]}])
s = seg(29); a0 = s['t0']
M(a0 - .2, 85, 60, 50, 74, 4, d=1.6)
S('title', a0 + .4, w('Every', a0) + 1.2, lines=[['YASAK', 140, GOLD, 900, 'rgba(0,0,0,.5)'], ['THE FUR TAX', 60, '#fff']], xy=[1440, 300]); X('slam', a0 + .4)
tt = w('Tens', a0)
for k_, f in enumerate(((112, 62), (95, 66), (80, 61), (128, 64), (70, 57))):
    S('carrow', tt - .3 + k_ * .15, nxt(29) - .1, **{'from': LL(*f)}, to=LL(38.5, 55.9), draw=1.0, bend=-.12 + .06 * k_)
X('whoosh_big', tt - .3)
S('count', tt, nxt(29) - .1, xy=[1480, 820], count={'from': 0, 'to': 10000, 't': tt + .1, 'dur': 1.3}, suffix='s', size=120, color='#fff', glow='rgba(0,0,0,.8)', label='OF PELTS A YEAR')
s = seg(30); a0 = s['t0']
M(a0 - .3, 100, 61, 56, 80, -2, d=1.6)
tr = w('rivers', a0)
S('zone2', a0 + .3, nxt(30) - .1, names=['mus1650'], color=RED, alpha=.35, flash=.5, width=3)
for k_, rv in enumerate(('ob', 'irtysh', 'yenisei', 'lena', 'aldan')):
    river(rv, tr - .3 + .3 * k_, nxt(31) + .5, draw=1.6, width=6)
S('title', w('highways', tr) - .2, w('Cossacks', tr), lines=[['RIVERS WERE', 56, '#fff'], ['HIGHWAYS', 120, '#5ab4ff', 900, 'rgba(0,0,0,.5)']], xy=[1440, 820]); X('slam', w('highways', tr) - .2)
tf = w('fort', tr)
for k_, (lo, la, nm) in enumerate(((68.25, 58.2, 'TOBOLSK 1587'), (84.95, 56.49, 'TOMSK 1604'), (92.17, 58.45, 'YENISEYSK 1619'), (129.73, 62.03, 'YAKUTSK 1632'))):
    S('icon', tf - .6 + k_ * .3, nxt(30) + .2, glyph='fort', color='#c8925a', size=40, lonlat=LL(lo, la), label=nm, lsize=24); X('tick', tf - .6 + k_ * .3, -10)
s = seg(31); a0 = s['t0']
M(a0 - .2, 140, 60, 30, 66, 6, d=1.8)
date(a0 + .2, nxt(31) - .1, '1639', 'THE PACIFIC')
arrow(w('reached', a0) - .3, nxt(31) - .1, (129.7, 62.0), (143.2, 59.4), bend=-.2)
pin((143.24, 59.36), 'SEA OF OKHOTSK', w('shore', a0), nxt(31) - .1)
tpo = w('Pacific', a0)
label('PACIFIC OCEAN', 156, 50.5, tpo, nxt(31) + .2, size=1.5, color='#cfe6ff')
S('nslam', tpo - .1, tpo + 1.6, text='THE PACIFIC', xy=[960, 500], size=150, glow='#2f80ea'); X('waves', tpo - .1)
t57 = w('fifty*', tpo)
S('count', t57 - .1, nxt(31) + .1, xy=[1480, 820], count={'from': 0, 'to': 57, 't': t57, 'dur': 1.0}, size=170, color='#fff', glow='rgba(0,0,0,.8)', label='YEARS AFTER YERMAK')
r = seg(32)
mascot(r['t0'] - .3, r['t1'] + .3, 'Hold on. How long did the Americans take to cross their continent?', mood='shock', pose='raise', corner='right', speak=[r['t0'], r['t1']])
s = seg(33); a0 = s['t0']
tl = w('Lewis', a0)
S('title', a0 + .3, nxt(33) - .1, lines=[['1639', 120, RED, 900, 'rgba(0,0,0,.6)'], ['RUSSIANS REACH THE PACIFIC', 46, '#fff']], xy=[500, 330]); X('slam', a0 + .3)
S('title', tl, nxt(33) - .1, lines=[['1805', 120, BLUE, 900, 'rgba(0,0,0,.6)'], ['LEWIS & CLARK REACH IT', 46, '#fff']], xy=[1440, 330]); X('slam', tl)
th = w('hundred', tl)
S('count', th - .3, nxt(33) + .3, xy=[960, 760], count={'from': 0, 'to': 166, 't': th - .2, 'dur': 1.3}, size=190, color='#fff', glow='rgba(224,50,43,.7)', label='YEARS LATER')
S('vignette', a0, nxt(33) - .1, strength=.8)
s = seg(34); a0 = s['t0']
M(a0 - .3, 150, 56, 36, 66, -6, d=2.0)
S('title', a0 + .1, s['t1'] + .5, lines=[['STILL NO WALLS\u2026', 58, '#fff'], ['BUT AN OCEAN', 104, '#5ab4ff', 900, 'rgba(0,0,0,.5)']], xy=[1420, 300]); X('waves', a0 + 1)

# =====================================================================================  CH 3  a window and a warm sea
card(3, 'PART THREE', 'A WINDOW AND A WARM SEA', '1700 \u2013 1795')
s = seg(36); a0 = s['t0']
M(a0 - .3, 95, 63, 60, 80, 2, d=1.8)
S('zone2', a0, nxt(36) + 1, names=['ru1715'], color=RED, alpha=.3, flash=.4, width=3)
tc = w('coastline', a0)
S('title', tc - .2, w('Arctic', tc) - .1, lines=[['COASTLINE', 64, '#fff'], ['EVERYWHERE', 110, '#7cc4ff', 900, 'rgba(0,0,0,.65)']], xy=[1440, 820])
ta = w('Arctic', tc)
label('ARCTIC: FROZEN', 85, 76.2, ta, nxt(36) - .1, size=1.7, color='#e8f6ff')
S('icon', ta, nxt(36) - .1, glyph='ac_unit', big=True, color='#bfe8ff', size=56, lonlat=LL(108, 70.5)); X('wind', ta, -8)
tpa = w('Pacific', ta)
S('measure', tpa - .2, w('Arkhangelsk', tpa) - .3, **{'from': LL(37.6, 55.75)}, to=LL(143.2, 59.4), label="A YEAR'S JOURNEY", draw=1.4, size=44, off=-60)
tar = w('Arkhangelsk', tpa)
M(tar - .5, 40.5, 64.5, 16, 62, 6, d=1.4)
city('arkhangelsk', tar - .2, nxt(36) + .2, 'ARKHANGELSK')
photo('archive/archangel.jpg', tar + .4, w('five', tar) - .2, xy=(1570, 370), wd=500, rot=-2, caption='ARKHANGELSK, 1644')
S('count', w('five', tar), nxt(36) + .2, xy=[1480, 330], count={'from': 0, 'to': 5, 't': w('five', tar) + .05, 'dur': .7}, size=170, color='#fff', glow='rgba(0,0,0,.8)', label='MONTHS OF ICE')
a, b, _ = skit('port', 'harbour', 'ARKHANGELSK, 1690s', [
    {'id': 'ADMIRAL', 'x': 560, 'y': 930, 'k': 1.0, 'mood': 'happy', 'pose': 'raise', 'enter': 'left', 'at': seg(37)['t0'] - .3,
     'poses': [{'t': seg(39)['t0'], 'pose': 'shrug'}, {'t': seg(41)['t0'], 'pose': 'point'}]},
    {'id': 'PETER', 'x': 1330, 'y': 930, 'k': 1.12, 'flip': True, 'mood': 'happy', 'pose': 'point', 'enter': 'right', 'at': seg(37)['t0'] - .1,
     'poses': [{'t': seg(40)['t0'], 'pose': 'arms'}, {'t': seg(42)['t0'], 'pose': 'point'}]}])
s = seg(43); a0 = s['t0']
M(a0 - .3, 26, 59, 22, 66, -5, d=1.8)
person('portraits/peter.jpg', a0, w('Sweden', a0) + .4, 'PETER THE GREAT', 'TSAR 1682 \u2013 1725', xy=(380, 430))
tsw = w('Sweden', a0)
S('zflag2', tsw - .1, w('1703', tsw) + .2, names=['sweden1700'], flag='se', reveal='circle', dur=.8, alpha=.6, fout=.5); X('flag', tsw - .1)
S('title', w('window', a0) - .1, tsw + .6, lines=[['A WINDOW', 90, '#fff', 900, 'rgba(0,0,0,.5)'], ['TO EUROPE', 64, GOLD]], xy=[1460, 820])
t17 = w('1700', tsw)
date(t17, w('1703', t17) - .1, '1700', 'THE GREAT NORTHERN WAR')
S('icon', t17, w('1703', t17) - .2, glyph='swords', big=True, color='#ffd9a0', label='WAR WITH SWEDEN', size=60, lsize=32, lonlat=LL(30, 61.5)); X('swords', t17)
S('count', w('twenty*', t17), w('twenty*', t17) + 2.0, xy=[1540, 800], count={'from': 0, 'to': 21, 't': w('twenty*', t17) + .1, 'dur': .9}, size=170, color='#fff', glow='rgba(0,0,0,.8)', label='YEARS')
t3 = w('1703', t17)
date(t3, nxt(43) + .3, '1703', 'A NEW CAPITAL')
M(t3 - .4, 30.3, 59.9, 9, 58, 6, d=1.6)
painting('archive/stpete_founding.jpg', w('swamp', t3) - .8, w('Saint', t3) - .3, 'PETER THE GREAT AT THE NEVA', 'ALEXEY VENETSIANOV, 1838 \u00b7 PUBLIC DOMAIN')
tsp = w('Saint', t3)
city('stpete', tsp - .1, nxt(43) + .3, 'ST. PETERSBURG')
S('title', tsp, nxt(43) + .3, lines=[['SAINT', 64, '#fff'], ['PETERSBURG', 100, RED, 900, 'rgba(0,0,0,.5)']], xy=[1340, 820]); X('slam', tsp)
s = seg(44); a0 = s['t0']
M(a0 - .3, 34, 47, 24, 66, 5, d=1.8)
person('portraits/catherine.jpg', w('Catherine', a0) - .2, w('1783', a0) + .3, 'CATHERINE THE GREAT', 'EMPRESS 1762 \u2013 1796', xy=(1540, 430))
t83 = w('1783', a0)
S('zone2', w('Ottomans', a0) - .2, w('look', t83) - .2, names=['crimea1715'], color=GOLD, alpha=.5, flash=.6, width=3)
date(t83, w('look', t83) - .2, '1783', 'CRIMEA')
S('zone2', t83 + .4, w('look', t83) - .2, names=['crimea1715'], color=RED, alpha=.55, flash=.9, width=3); X('flag', t83 + .4)
city('sevastopol', t83 + .5, w('look', t83) - .2, 'SEVASTOPOL')
tw3 = w('warm*', t83)
label('BLACK SEA', 34, 43.2, tw3 - .2, w('look', t83) - .2, size=1.2, color='#cfe6ff')
S('title', tw3, w('look', t83) - .1, lines=[['A WARM-WATER', 58, '#fff'], ['SEA', 140, GOLD, 900, 'rgba(0,0,0,.5)']], xy=[1440, 300]); X('slam', tw3)
tl = w('look', t83)
M(tl - .2, 24, 52, 24, 68, -4, d=1.6)
tpo = w('Poland', tl)
S('zflag2', tpo - .1, w('disappeared', tpo) + .3, names=['cw1715'], flag='pl', reveal='circle', dur=.8, alpha=.6, fout=.6); X('flag', tpo - .1)
label('RUSSIA', 36, 57, w('Russia', tpo), w('disappeared', tpo), size=1.4)
label('PRUSSIA', 15.5, 53.8, w('Prussia', tpo), w('disappeared', tpo), size=1.0)
label('AUSTRIA', 18, 48.2, w('Austria', tpo), w('disappeared', tpo), size=1.0)
S('count', w('three', tpo), w('1795', tpo), xy=[1480, 300], count={'from': 0, 'to': 3, 't': w('three', tpo) + .05, 'dur': .6}, prefix='\u00d7', size=170, color='#fff', glow='rgba(0,0,0,.8)', label='CARVED UP')
t95 = w('1795', tpo)
date(t95, nxt(44) - .1, '1795', 'POLAND IS GONE')
S('xmark', w('disappeared', t95), nxt(44) - .1, lonlat=LL(21, 52.2), size=80); X('stamp', w('disappeared', t95))
s = seg(45); a0 = s['t0']
M(a0 - .3, 60, 56, 50, 76, 3, d=1.8)
S('zone2', a0, s['t1'] + .5, names=['ru1800'], color=RED, alpha=.4, flash=.6, width=3)
for f, t_ in (((30, 46), (28, 44)), ((22, 56), (19, 55)), ((60, 50), (62, 46))):
    arrow(w('pushing', a0) - .5, s['t1'] + .5, f, t_, bend=.1, draw=.6)
S('title', a0 + .4, s['t1'] + .5, lines=[['NEW COAST =', 56, '#fff'], ['NEW EDGE', 120, RED, 900, 'rgba(0,0,0,.5)']], xy=[1440, 820]); X('slam', a0 + .4)

# =====================================================================================  CH 4  Russia in America
card(4, 'PART FOUR', 'RUSSIA IN AMERICA', '1741 \u2013 1867')
s = seg(47); a0 = s['t0']
M(a0 - .3, 182, 62, 40, 72, 0, d=2.0)
tc = w('crossed', a0)
arrow(tc - .3, nxt(47) + 2, (160, 56), (-152, 59), bend=-.2, draw=1.2)
label('BERING SEA', 178, 58, a0 + 1, nxt(47) + 1, size=1.2, color='#cfe6ff')
s = seg(48); a0 = s['t0']
date(a0 + .1, w('Behind', a0) - .1, '1741', 'BERING REACHES ALASKA')
S('route2', a0 + .3, nxt(48) + 1, path=[LL(158.6, 53.0), LL(170, 55.5), LL(-175, 57), LL(-160, 58), LL(-144.5, 59.9)], draw=1.8, color='#ffd21e', solid=False, width=6)
ta = w('Alaska', a0)
S('zone2', ta, nxt(50) + 2, names=['ru_america'], color=RED, alpha=.35, flash=.6, width=3)
label('RUSSIAN AMERICA', -153, 64, ta + .2, w('Fort', ta) - .2, size=1.1, color='#ffffff')
photo('archive/sea_otter.jpg', w('otter', ta) - .5, w('forts', ta) + .3, xy=(470, 640), rot=-3, caption='THE SEA OTTER')
tfo = w('forts', ta)
M(tfo - .5, -140, 56, 28, 66, -6, d=1.6)
pin((-135.33, 57.05), 'NEW ARCHANGEL (SITKA)', tfo - .2, w('1812', tfo) + .4)
t12 = w('1812', tfo)
date(t12, nxt(48) + .3, '1812', 'FORT ROSS')
M(t12 - .4, -123, 39.5, 18, 62, 6, d=1.8)
pin((-123.24, 38.51), 'FORT ROSS', w('Ross', t12) - .1, nxt(49) + .3)
city('sanfrancisco', w('San', t12) - .2, nxt(49) + .3, 'SAN FRANCISCO')
photo('archive/fortross.jpg', w('California', t12) - .2, nxt(49) + .3, caption='FORT ROSS, CALIFORNIA', xy=(1460, 380))
r = seg(49)
mascot(r['t0'] - .3, r['t1'] + .4, 'Russia. In California.', mood='shock', pose='shock', corner='left', speak=[r['t0'], r['t1']])
s = seg(50); a0 = s['t0']
M(a0 - .3, -150, 58, 50, 74, -3, d=1.8)
S('title', a0 + .2, w('But', a0) - .1, lines=[['AN AMERICAN', 60, '#fff'], ['POWER', 140, RED, 900, 'rgba(0,0,0,.5)']], xy=[1440, 820])
tl = w('long', a0)
S('measure', tl - .2, w('otters', tl) - .2, **{'from': LL(30.3, 59.9)}, to=LL(-135.3, 57.0), label='HALF A WORLD AWAY', draw=1.6, size=44, off=-60)
M(tl - .3, 120, 60, 72, 80, 0, d=1.4)
tso = w('otters', tl)
M(tso - .3, -135, 50, 40, 70, 4, d=1.6)
S('icon', tso, w('Fort', tso) - .1, glyph='trending_down', big=True, color='#ff6a5a', label='OTTERS HUNTED OUT', size=60, lsize=32, lonlat=LL(-145, 56))
t41 = w('1841', tso)
date(w('Fort', tso), w('after', t41) - .1, '1841', 'FORT ROSS SOLD')
S('xmark', t41, w('after', t41) - .1, lonlat=LL(-123.24, 38.51), size=60); X('stamp', t41)
tcw = w('Crimean', t41)
date(tcw - .2, nxt(50) - .1, '1856', 'CRIMEAN WAR LOST')
S('icon', w('money', tcw) - .2, nxt(50) - .1, glyph='paid', big=True, color='#ff6a5a', label='NEEDS MONEY', size=60, lsize=32, lonlat=LL(-146, 52.5))
tbr = w('Britain', tcw)
S('zflag2', tbr - .3, nxt(50) + .3, names=['canada'], flag='gb', reveal='circle', dur=.8, alpha=.55, fout=.5); X('flag', tbr - .3)
label('BRITISH NORTH AMERICA', -112, 60, tbr, nxt(50) + .3, size=1.3)
s = seg(51); a0 = s['t0']
S('title', a0, s['t1'] + .5, lines=[['ONE BUYER', 110, '#fff', 900, 'rgba(0,0,0,.5)']], xy=[960, 520]); X('ding', a0)
a, b, _ = skit('alaska', 'treaty', 'WASHINGTON, 1867', [
    {'id': 'STOECKL', 'x': 560, 'y': 930, 'k': 1.05, 'mood': 'happy', 'pose': 'point', 'enter': 'left', 'at': seg(52)['t0'] - .3,
     'poses': [{'t': seg(54)['t0'], 'pose': 'hold'}]},
    {'id': 'SEWARD', 'x': 1340, 'y': 930, 'k': 1.05, 'flip': True, 'mood': 'sly', 'pose': 'arms', 'enter': 'right', 'at': seg(52)['t0'] - .1,
     'poses': [{'t': seg(55)['t0'], 'pose': 'raise'}]},
    {'id': 'RED', 'x': 1740, 'y': 960, 'k': .8, 'flip': True, 'mood': 'shock', 'pose': 'shock', 'enter': 'right', 'at': seg(55)['t0'] - .2}])
X('cash', seg(55)['t1'])
s = seg(56); a0 = s['t0']
M(a0 - .4, -130, 52, 64, 78, 0, d=1.8)
S('zone2', a0, nxt(57) + 1, names=['alaska'], color=RED, alpha=.45, flash=.7, width=3)
S('count', a0 + .3, w('land', a0) + .3, xy=[1480, 300], count={'from': 0, 'to': 2, 't': a0 + .4, 'dur': .6}, suffix='\u00a2', size=180, color='#fff', glow='rgba(0,0,0,.8)', label='AN ACRE')
photo('archive/alaska_check.jpg', w('acre', a0) + .2, w('Texas', a0), caption='THE $7.2 MILLION CHECK, 1868', xy=(1420, 380), wd=560, rot=-2)
tt = w('Texas', a0)
M(tt - .8, -150, 57, 44, 74, 0, d=1.4)
for k_, (n_, nm, lo, la) in enumerate((('cmp_texas', 'TEXAS', -161, 50.8), ('cmp_california', 'CALIFORNIA', -144, 51.0), ('cmp_montana', 'MONTANA', -126.5, 55.8))):
    S('zone2', tt + k_ * .35, w('Critics', tt) - .1, names=[n_], color=[ORANGE, GOLD, GREEN][k_], alpha=.6, flash=.7, width=3)
    label(nm, lo, la, tt + k_ * .35 + .1, w('Critics', tt) - .1, size=.8)
X('pop', tt)
S('title', w('together', tt) - .2, w('Critics', tt), lines=[['ALASKA IS', 56, '#fff'], ['BIGGER', 130, RED, 900, 'rgba(0,0,0,.5)']], xy=[600, 820])
tc = w('Critics', tt)
S('title', w('Icebox', tc) - .4, w('Then', tc) + .1, lines=[["\u201cSEWARD'S", 80, '#fff', 900, 'rgba(0,0,0,.5)'], ['ICEBOX\u201d', 120, '#9fd3ff', 900, 'rgba(0,0,0,.5)']], xy=[1440, 820]); X('laugh', w('Icebox', tc) - .4, -12)
tg = w('gold', tc)
S('icon', tg - .1, nxt(56), glyph='workspace_premium', big=True, color=GOLD, label='GOLD', size=64, lsize=34, lonlat=LL(-165.4, 64.5)); X('sparkle', tg)
to_ = w('oil', tg)
S('icon', to_ - .1, nxt(56), glyph='oil_barrel', big=True, color='#2b2b2b', label='OIL', size=64, lsize=34, lonlat=LL(-148.5, 70.2)); X('hit', to_)
s = seg(57); a0 = s['t0']
M(a0 - .3, -170, 60, 80, 82, 0, d=1.8)
S('title', a0 + .2, s['t1'] + .6, lines=[['THE ONE EDGE', 60, '#fff'], ['IT COULD NEVER DEFEND', 76, RED, 900, 'rgba(0,0,0,.5)']], xy=[960, 860])

# =====================================================================================  CH 5  the Great Game
card(5, 'PART FIVE', 'THE GREAT GAME', '1858 \u2013 1890s')
s = seg(59); a0 = s['t0']
M(a0 - .3, 128, 50, 30, 68, 5, d=1.8)
t58 = w('1858', a0)
date(t58, w('There', t58) - .1, '1858\u201360', 'TAKEN FROM CHINA')
S('zone2', t58, w('took', t58) + .4, names=['amur'], color=GOLD, alpha=.5, flash=.6, width=3)
label('QING CHINA', 124, 45.5, t58, w('took', t58) + .8, size=1.3, color='#fff3c4')
S('zone2', w('took', t58) + .4, nxt(59) + .5, names=['amur'], color=RED, alpha=.55, flash=.9, width=3); X('flag', w('took', t58) + .4)
river('amur', w('Amur', t58) - .2, nxt(59) + .5, draw=1.4)
label('AMUR', 128, 50.8, w('Amur', t58), w('There', t58), size=1.1, color='#bfe3ff')
tv = w('Vladivostok', t58)
M(tv - .6, 131.9, 43.2, 12, 60, -6, d=1.4)
city('vladivostok', tv - .2, nxt(59) + .5, 'VLADIVOSTOK')
S('title', w('Ruler', tv) - .1, nxt(59) + .5, lines=[['VLADIVOSTOK', 64, '#fff'], ['\u201cRULER OF THE EAST\u201d', 82, RED, 900, 'rgba(0,0,0,.5)']], xy=[1360, 820]); X('slam', w('Ruler', tv) - .1)
s = seg(60); a0 = s['t0']
M(a0 - .3, 64, 40.5, 22, 66, -4, d=1.8)
S('zone2', a0 + .6, nxt(61) + 2, names=['centasia'], color=RED, alpha=.4, flash=.6, width=3)
for nm, key, yr in (('Tashkent', 'tashkent', '1865'), ('Samarkand', 'samarkand', '1868'), ('Khiva', 'khiva', '1873'), ('Merv', 'merv', '1884')):
    tq = w(nm, a0)
    city(key, tq - .1, nxt(60) - .1, nm.upper())
    date(tq - .1, (w(['Samarkand', 'Khiva', 'Merv', 'Afghanistan'][['Tashkent', 'Samarkand', 'Khiva', 'Merv'].index(nm)], tq) - .1), yr, nm.upper())
taf = w('Afghanistan', a0)
S('zone2', taf - .2, nxt(66) + 6, names=['afghanistan'], color=GREEN, alpha=.45, flash=.6, width=3)
label('AFGHANISTAN', 66, 33.6, taf, nxt(61) + .5, size=1.1)
s = seg(61); a0 = s['t0']
M(a0 - .3, 72, 34, 40, 70, 4, d=1.8)
label('HINDU KUSH', 72.8, 37.0, w('mountains', a0) - .3, nxt(61), size=.9, color='#f3f3f3')
tbi = w('British', a0)
S('zflag2', tbi - .1, nxt(61) + .3, names=['brit_india'], flag='gb', reveal='circle', dur=.9, alpha=.6, fout=.5); X('flag', tbi - .1)
S('title', tbi, w('nervous', tbi) + .2, lines=[['BRITISH', 64, '#fff'], ['INDIA', 140, BLUE, 900, 'rgba(0,0,0,.5)']], xy=[1440, 820])
S('icon', w('nervous', tbi) - .3, nxt(61) + .3, glyph='visibility', big=True, color='#ffd21e', label='NERVOUS', size=60, lsize=32, lonlat=LL(76, 27))
a, b, _ = skit('greatgame', 'mountains', 'THE HINDU KUSH, 1880s', [
    {'id': 'BRIT', 'x': 560, 'y': 930, 'k': 1.05, 'mood': 'sly', 'pose': 'hold', 'enter': 'left', 'at': seg(62)['t0'] - .3,
     'poses': [{'t': seg(64)['t0'], 'pose': 'point'}]},
    {'id': 'RUSS', 'x': 1330, 'y': 930, 'k': 1.08, 'flip': True, 'mood': 'happy', 'pose': 'shrug', 'enter': 'right', 'at': seg(62)['t0'] - .1,
     'poses': [{'t': seg(65)['t0'], 'pose': 'wave'}]},
    {'id': 'RED', 'x': 180, 'y': 960, 'k': .8, 'mood': 'happy', 'pose': 'shrug', 'enter': 'left', 'at': seg(63)['t0'],
     'poses': [{'t': seg(65)['t0'], 'pose': 'point'}]}])
s = seg(66); a0 = s['t0']
M(a0 - .3, 68, 37, 26, 64, 6, d=1.8)
S('title', w('Great', a0) - .2, w('In', w('Great', a0)) + .2, lines=[['THE GREAT', 70, '#fff'], ['GAME', 150, GOLD, 900, 'rgba(0,0,0,.5)']], xy=[1440, 300]); X('slam', w('Great', a0) - .2)
tbf = w('buffer', a0)
S('icon', tbf - .3, nxt(66) - .1, glyph='shield', big=True, color='#9fe3b0', label='BUFFER', size=60, lsize=32, lonlat=LL(66, 33.6)); X('stamp', tbf - .3)
s = seg(67); a0 = s['t0']
M(a0 - .3, 95, 56, 66, 80, 0, d=2.0)
date(a0 + .1, w('Only', a0) - .1, '1890s', 'THE RUSSIAN EMPIRE')
S('zflag2', a0 + .3, w('railway', a0) - .3, names=['ru1914'], flag='ru', reveal='circle', dur=1.2, alpha=.55, fout=.5); X('flag', a0 + .3)
t22 = w('twenty*', a0)
S('title', t22, w('Only', t22), lines=[['22.8 MILLION', 110, '#fff', 900, 'rgba(0,0,0,.6)'], ['KM\u00b2', 60, '#fff']], xy=[1480, 820]); X('slam', t22)
to2 = w('Only', t22)
S('title', to2, w('to', w('Mongols', to2)) - .1, lines=[['#3 IN HISTORY', 100, GOLD, 900, 'rgba(0,0,0,.6)'], ['AFTER THE BRITISH & MONGOL EMPIRES', 40, '#fff']], xy=[1440, 820]); X('ding', to2)
ttr = w('railway', to2)
TS = [(37.6, 55.75), (39.9, 57.6), (56.2, 58.0), (60.6, 56.8), (73.4, 55.0), (82.9, 55.0), (92.9, 56.0), (104.3, 52.3), (113.5, 52.0), (127.5, 50.3), (135.1, 48.5), (131.9, 43.1)]
S('route2', ttr - .5, nxt(67) + .5, path=[LL(*p) for p in TS], draw=3.2, color='#ffd21e', solid=True, width=8); X('train', ttr - .5)
label('TRANS-SIBERIAN', 100, 49.5, w('Trans*', ttr), nxt(67) + .5, size=1.4, color='#ffe9a0')
photo('archive/transsib.jpg', w('Trans*', ttr) - .3, nxt(67) + .4, caption='TRANS-SIBERIAN, 1900', xy=(1400, 380))

# =====================================================================================  CH 6  still the biggest
card(6, 'PART SIX', 'STILL THE BIGGEST', '1917 \u2013 TODAY')
s = seg(69); a0 = s['t0']
M(a0 - .3, 92, 57, 66, 80, 2, d=2.0)
date(a0 + .1, w('Out', a0) - .1, '1917', 'REVOLUTION')
painting('archive/rev1917.jpg', a0 + .2, w('Soviet', a0) - .4, 'PETROGRAD, JULY 1917', 'PHOTOGRAPH, 1917 \u00b7 PUBLIC DOMAIN')
tsu = w('Soviet', a0)
date(tsu - .2, nxt(69) - .1, '1922', 'THE SOVIET UNION')
S('zflag2', tsu - .2, nxt(70) + 1.2, names=['ussr'], flag='su', reveal='circle', dur=1.2, alpha=.6, fout=.3); X('flag', tsu - .2)
t22 = w('twenty*', tsu)
S('title', t22, nxt(69) - .1, lines=[['22.4 MILLION', 110, '#fff', 900, 'rgba(0,0,0,.6)'], ['KM\u00b2', 60, '#fff']], xy=[1400, 820]); X('slam', t22)
s = seg(70); a0 = s['t0']
date(a0 + .1, nxt(71) - .1, 'DEC 1991', 'THE USSR BREAKS UP')
tb = w('broke', a0)
S('flash', tb - .2, alpha=.5, dur=.45); X('glitch', tb - .2); X('boom', tb - .2, -6)
FL = {'ukraine': 'ua', 'belarus': 'by', 'moldova': 'md', 'lithuania': 'lt', 'latvia': 'lv', 'estonia': 'ee', 'georgia': 'ge', 'armenia': 'am',
      'azerbaijan': 'az', 'kazakhstan': 'kz', 'uzbekistan': 'uz', 'turkmenistan': 'tm', 'kyrgyzstan': 'kg', 'tajikistan': 'tj'}
for k_, (n_, f_) in enumerate(FL.items()):
    S('zflag2', tb + .1 + k_ * .12, nxt(72) - .1, names=['sov_' + n_], flag=f_, reveal='circle', dur=.5, alpha=.7, fout=.4)
X('pop', tb + .2)
S('zflag2', tb + .2, nxt(72) + 3, names=['russia'], flag='ru', reveal='circle', dur=.8, alpha=.55, fout=.4)
S('count', w('fifteen', tb) - .1, w('In', w('fifteen', tb)) + .2, xy=[1480, 830], count={'from': 1, 'to': 15, 't': w('fifteen', tb), 'dur': .9}, size=170, color='#fff', glow='rgba(0,0,0,.8)', label='COUNTRIES')
tq = w('quarter', tb)
S('title', tq - .3, nxt(70) + .2, lines=[['\u2212 \u00bc OF ITS LAND', 80, '#fff', 900, 'rgba(0,0,0,.6)'], ['\u2212 ALMOST HALF ITS PEOPLE', 64, RED, 900, 'rgba(0,0,0,.6)']], xy=[1360, 840]); X('hit', tq - .3)
r = seg(71)
mascot(r['t0'] - .3, r['t1'] + .4, 'Finally! I can put the red pen down.', mood='happy', pose='raise', corner='left', speak=[r['t0'], r['t1']])
s = seg(72); a0 = s['t0']
S('title', a0, a0 + 1.4, lines=[['NOT QUITE.', 110, '#fff', 900, 'rgba(0,0,0,.6)']], xy=[1440, 300]); X('slam', a0)
tbg = w('biggest', a0)
M(tbg - .6, 60, 58, 118, 82, 0, d=1.8)
S('zone2', tbg - .2, nxt(72) + 2, names=['russia'], color=RED, alpha=.5, flash=.7, width=4)
S('title', tbg, w('one', tbg) - .1, lines=[['STILL THE', 60, '#fff'], ['BIGGEST', 140, RED, 900, 'rgba(0,0,0,.5)']], xy=[1440, 820]); X('slam', tbg)
tca = w('Canada', tbg)
S('zone2', w('one', tbg) - .1, nxt(72) + 2, names=['canada'], color=BLUE, alpha=.5, flash=.7, width=4)
S('title', w('one', tbg), w('question', tca) - .1, lines=[['\u00d71.7', 150, '#fff', 900, 'rgba(0,0,0,.6)'], ['THE SIZE OF CANADA (#2)', 48, '#fff']], xy=[1440, 820]); X('ding', w('one', tbg))
tq = w('question', tca)
M(tq - .3, 40, 52, 40, 70, 4, d=1.8)
S('title', w('edge', tq) - .1, nxt(72) + .4, lines=[["WHERE RUSSIA'S EDGE IS", 54, '#fff'], ['STILL CONTESTED', 96, RED, 900, 'rgba(0,0,0,.5)']], xy=[1360, 820])

# =====================================================================================  CH 7  ending
card(7, 'PART SEVEN', 'THE WHOLE STORY', '1300 \u2013 TODAY')
s = seg(74); a0 = s['t0']
M(a0 - .3, 60, 56, 60, 78, -3, d=1.8)
beats = [('wooden', 'mos1300', (37.6, 55.4, 14), '1300'), ('Mongol', 'horde1300', (50, 50, 40), '1237'), ('money', 'mos1492', (40, 57, 36), '1478'),
         ('fur', 'mus1650', (100, 61, 64), '1639'), ('window', 'sweden1700', (27, 60, 26), '1703'), ('warm', 'crimea1715', (34, 46, 22), '1783'),
         ('sold', 'alaska', (-152, 62, 40), '1867')]
tt_ = a0
for k_, (wd_, zn, (lo, la, ds), yr) in enumerate(beats):
    t0_ = w(wd_, tt_); tt_ = t0_
    t1_ = w(beats[k_ + 1][0], t0_) - .1 if k_ + 1 < len(beats) else nxt(74) - .1
    M(t0_ - .5, lo, la, ds, 70, (-1) ** k_ * 5, d=1.0)
    S('zone2', t0_ - .2, t1_, names=[zn], color=RED if zn not in ('horde1300', 'sweden1700') else GOLD, alpha=.5, flash=.7, width=3)
    date(t0_ - .2, t1_, yr, '')
    X('whoosh_fast', t0_ - .5, -8)
s = seg(75); a0 = s['t0']
M(a0 - .3, 95, 57, 66, 80, 0, d=2.2)
S('zone2', a0, nxt(76) + 1, names=['russia'], color=RED, alpha=.5, flash=.7, width=4)
S('title', a0 + .1, w('One', a0) - .1, lines=[['700', 160, '#fff', 900, 'rgba(0,0,0,.6)'], ['YEARS', 60, '#fff']], xy=[1440, 300]); X('slam', a0 + .1)
S('title', w('One', a0), w('When', a0) - .1, lines=[['ONE IDEA', 130, GOLD, 900, 'rgba(0,0,0,.6)']], xy=[1440, 300]); X('slam', w('One', a0))
tw4 = w('When', a0)
S('title', tw4, nxt(75) + .2, lines=[["WHEN YOU CAN'T BUILD A WALL\u2026", 54, '#fff'], ['MOVE THE EDGE', 120, RED, 900, 'rgba(0,0,0,.6)']], xy=[960, 840]); X('slam', w('edge', tw4))
r = seg(76)
mascot(r['t0'] - .3, r['t1'] + .5, "I'm going to need more red ink.", mood='happy', pose='marker', corner='left', speak=[r['t0'], r['t1']])
S('inkline', r['t0'], nxt(76) + 1, names=['russia'], draw=1.6, w=6, nib=False, fout=.5); X('marker', r['t0'])
s = seg(77); a0 = s['t0']
M(a0 - .3, -140, 52, 48, 74, 4, d=2.0)
S('zone2', a0 + .5, s['t1'] + .5, names=['alaska'], color=RED, alpha=.5, flash=.7, width=3)
S('zone2', w('growing', a0) - .2, s['t1'] + .5, names=['usa48'], color=BLUE, alpha=.45, flash=.6, width=3)
S('endcard', w('If', a0) - .2)
X('whoosh_big', w('If', a0) - .2)

# =====================================================================================  narrated cartoon panels
# user, 20 Dec 2026: explain more of the story with cartoons, like the reference channel; the narrator keeps talking,
# the cast acts it out (no speech bubbles), and RED watches or takes notes.
def panel(a, b, bg, caption, chars):
    S('skit', a, b, bg=bg, caption=caption, chars=chars, lines=[])
    X('swipe', a); X('swipe', b - .35, -8)
# the Mongol invasion, acted out (user: "ye important baat hai, proper dikhana, cartoon ki shakal mein")
s9 = seg(9); s10 = seg(10)
t9 = w('somebody', s9['t0']) - .1
panel(t9, w('they', t9) - .05, 'plain', '1237 \u00b7 THE MONGOLS ARRIVE', [
    {'id': 'BOYAR', 'x': 1380, 'y': 930, 'k': 1.0, 'flip': True, 'mood': 'happy', 'pose': 'wave', 'enter': 'right', 'at': t9,
     'poses': [{'t': w('Mongols.', t9), 'pose': 'shock'}]},
    {'id': 'MONGOL', 'x': 420, 'y': 930, 'k': 1.05, 'mood': 'angry', 'pose': 'raise', 'enter': 'left', 'at': w('Mongols.', t9) - .3},
    {'id': 'MONGOL', 'x': 700, 'y': 945, 'k': .95, 'mood': 'angry', 'pose': 'point', 'enter': 'left', 'at': w('Mongols.', t9)},
    {'id': 'RED', 'x': 1720, 'y': 965, 'k': .75, 'flip': True, 'mood': 'shock', 'pose': 'shock', 'enter': 'right', 'at': w('In', t9)}])
t10 = w('Russian', s10['t0']) - .1
panel(t10, s10['t1'] + .5, 'kremlin', "THE KHAN'S TRIBUTE", [
    {'id': 'KHAN', 'x': 600, 'y': 930, 'k': 1.1, 'mood': 'smug', 'pose': 'arms', 'enter': 'left', 'at': t10,
     'poses': [{'t': w('pay', t10), 'pose': 'point'}]},
    {'id': 'BOYAR', 'x': 1240, 'y': 930, 'k': 1.0, 'flip': True, 'mood': 'sad', 'pose': 'hold', 'enter': 'right', 'at': t10 + .2},
    {'id': 'RED', 'x': 1700, 'y': 965, 'k': .75, 'flip': True, 'mood': 'happy', 'pose': 'write', 'enter': 'right', 'at': w('pay', t10)}])
s29 = seg(29)
panel(w('Every', s29['t0']) + 1.3, s29['t1'] + .2, 'taiga', 'SIBERIA · THE FUR TAX', [
    {'id': 'HUNTER', 'x': 640, 'y': 930, 'k': 1.0, 'mood': 'sad', 'pose': 'hold', 'enter': 'left', 'at': w('Every', s29['t0']) + 1.3,
     'poses': [{'t': w('Every', s29['t0']) + 4.0, 'pose': 'shrug'}, {'t': w('Every', s29['t0']) + 6.6, 'pose': 'hold'}, {'t': w('Every', s29['t0']) + 8.8, 'pose': 'shrug'}]},
    {'id': 'COSSACK', 'x': 1180, 'y': 930, 'k': 1.05, 'flip': True, 'mood': 'happy', 'pose': 'point', 'enter': 'right', 'at': w('Every', s29['t0']) + 1.5,
     'poses': [{'t': w('Every', s29['t0']) + 4.5, 'pose': 'hold'}, {'t': w('Every', s29['t0']) + 7.6, 'pose': 'point'}, {'t': w('Every', s29['t0']) + 9.8, 'pose': 'arms'}]},
    {'id': 'RED', 'x': 1700, 'y': 960, 'k': .8, 'flip': True, 'mood': 'happy', 'pose': 'write', 'enter': 'right', 'at': w('Every', s29['t0']) + 2.5,
     'poses': [{'t': w('Every', s29['t0']) + 5.6, 'pose': 'marker'}, {'t': w('Every', s29['t0']) + 8.2, 'pose': 'write'}]}])
s31 = seg(31)
panel(s31['t0'] + 8.0, s31['t1'] + .2, 'harbour', 'SEA OF OKHOTSK, 1639', [
    {'id': 'COSSACK', 'x': 760, 'y': 930, 'k': 1.05, 'mood': 'happy', 'pose': 'raise', 'enter': 'left', 'at': s31['t0'] + 8.0,
     'poses': [{'t': s31['t0'] + 11.5, 'pose': 'wave'}, {'t': s31['t0'] + 13.6, 'pose': 'point'}, {'t': s31['t0'] + 15.8, 'pose': 'arms'}]},
    {'id': 'RED', 'x': 1500, 'y': 960, 'k': .85, 'flip': True, 'mood': 'shock', 'pose': 'shock', 'enter': 'right', 'at': s31['t0'] + 9.0,
     'poses': [{'t': s31['t0'] + 12.5, 'pose': 'marker'}, {'t': s31['t0'] + 14.6, 'pose': 'write'}, {'t': s31['t0'] + 16.6, 'pose': 'raise'}]}])
s66 = seg(66)
panel(s66['t0'] - .2, w('They', s66['t0']) + .35, 'mountains', 'THE GREAT GAME', [
    {'id': 'BRIT', 'x': 520, 'y': 930, 'k': 1.0, 'mood': 'sly', 'pose': 'hold', 'enter': 'left', 'at': s66['t0'] - .1,
     'poses': [{'t': w('raced', s66['t0']), 'pose': 'point'}]},
    {'id': 'RUSS', 'x': 1400, 'y': 930, 'k': 1.05, 'flip': True, 'mood': 'sly', 'pose': 'hold', 'enter': 'right', 'at': s66['t0'],
     'poses': [{'t': w('raced', s66['t0']), 'pose': 'point'}]},
    {'id': 'RED', 'x': 960, 'y': 975, 'k': .75, 'mood': 'shock', 'pose': 'shrug', 'enter': 'left', 'at': w('plotted', s66['t0'])}])

# nothing from the map layer may sit on top of a cartoon: overlays that would start during one wait until it is gone
SKW = [tuple(x['t']) for x in sc if x['type'] == 'skit']; MOVED = []
OVER = ('title', 'nslam', 'rtag', 'tpin', 'count', 'maptext', 'icon', 'leader', 'measure', 'xmark', 'lower3', 'carrow',
        'zone2', 'zflag2', 'inkline', 'route2', 'spot')   # zones are drawn on the overlay canvas too
for x in list(sc):
    if x['type'] not in OVER or not isinstance(x['t'], list): continue
    for a_, b_ in SKW:
        if a_ - .05 <= x['t'][0] < b_:
            MOVED.append((x['type'], x['t'][0], a_, b_))
            if x['t'][1] > b_ + 1.2: x['t'][0] = R2(b_ + .1)
            else: sc.remove(x)
            break

# =====================================================================================  RED companion
# RED appears often in map scenes (user, 20 Dec 2026: main character in many scenes, but not in every one):
# small, in a bottom corner, changing pose every few seconds; he steps out for skits, photos, portraits,
# full chapter cards, the end card and his own speaking moments.
def _ab(x):
    return (x['t'][0], x['t'][1]) if isinstance(x['t'], list) else (x['t'], x['t'])
BLOCK = ('skit', 'photo', 'portrait', 'kb', 'endcard', 'lower3', 'flash', 'mascot')
blk = []
for x in sc:
    if x['type'] in BLOCK or x['type'] == 'ccard':     # corner cards sit bottom-left: he steps out for them too
        a_, b_ = _ab(x); blk.append((a_ - .8, b_ + .8))
intro = min(_ab(x)[1] for x in sc if x['type'] == 'mascot')     # he is introduced in the hook: never before that
blk.append((0, intro + .8)); blk.append((DUR - 22, DUR + 1))
blk.append((seg(70)['t0'] - .5, seg(72)['t1'] + .5))      # the 1991 break-up: fifteen flags fill the map, he would cover them      # and the end card stretch stays clean
blk.sort(); free = []; cur = 0
for a_, b_ in blk:
    if a_ > cur: free.append((cur, a_))
    cur = max(cur, b_)
if cur < DUR: free.append((cur, DUR))
POSESEQ = ['point', 'marker', 'hold', 'write', 'wave', 'arms', 'raise', 'point', 'marker', 'shrug']
n_c = 0; cov = 0.0
def _crowded(a_, b_, right):
    """a big title or slam sits in that bottom corner during [a_, b_]"""
    for x in sc:
        if x['type'] in ('title', 'nslam', 'count', 'maptext') and x.get('xy'):
            xa, xb = _ab(x)
            if xb > a_ and xa < b_ and x['xy'][1] > 600 and ((x['xy'][0] > 1150) if right else (x['xy'][0] < 770)):
                return True
    return False
# user, 20 Dec 2026: not everywhere - he comes and goes. Each visit lasts at most ~20 s, every third
# stretch of map is left to the map alone.
k_ = 0
FROZEN = HERE + '/companion_frozen.json'     # visits already rendered: keep them where they are, drop any that now clash
if os.path.exists(FROZEN):
    for x in json.load(open(FROZEN)):
        a_, b_ = x['t']
        if any(min(b_, q_) - max(a_, p_) > .9 for p_, q_ in blk): continue     # a touch of the .8 s margin is fine
        sc.append(x); n_c += 1; cov += b_ - a_
    free = []
for a_, b_ in free:
    if b_ - a_ < 5: continue
    k_ += 1
    if k_ % 3 == 0 and b_ - a_ < 40: continue
    if b_ - a_ > 40:                       # long stretch: he visits in the middle part only
        a_ = a_ + (b_ - a_) * .35
    b_ = min(b_, a_ + 20)
    right = not _crowded(a_, b_, True) or _crowded(a_, b_, False)
    poses = []; t_ = a_; i_ = n_c * 3
    while t_ < b_:
        poses.append([R2(t_), POSESEQ[i_ % len(POSESEQ)]]); t_ += 6.5; i_ += 1
    S('mascot', a_, b_, corner='right' if right else 'left', k=.72, mood='happy', poses=poses)
    n_c += 1; cov += b_ - a_
print('moved off cartoons', sorted({(round(a_), round(b_)) for _, _, a_, b_ in MOVED}))
print('RED companion segments', n_c, 'seconds', round(cov), 'of', round(DUR))

# =====================================================================================  write
for s in sc:
    if s['type'] in ('zone2', 'zflag2', 'inkline', 'spot'):
        for n_ in s['names']:
            assert n_ in D['zones'], f'missing zone {n_}'
MV.sort(key=lambda m: m['t'])
first = MV[0]
P['cam2'] = {'start': {k: first[k] for k in ('lon', 'lat', 'dist', 'pitch', 'head')}, 't0': 0, 'drift0': [0, 0, -.02, 0, .3], 'moves': MV[1:]}
P['camera'] = [[0, E(100), 60, 80, 80, 0], [DUR, E(100), 60, 80, 80, 0]]
P['scenes'] = sorted(sc, key=lambda s: s['t'][0] if isinstance(s['t'], list) else s['t'])
P['duration'] = DUR
P['lip'] = LIP
P['audio'] = {'vo': 'vo.wav', 'vo_start': 0.0, 'vo_gaps': [], 'events': [], 'auto_sfx': False}
P['flagImages'] = sorted({s['flag'] for s in sc if s.get('flag')})
# the 1922 and 1991 dates sit over the full-screen Soviet flag: draw them after it so they stay readable
_top = [x for x in P['scenes'] if x['type'] == 'rtag' and x.get('tag') in ('1922', 'DEC 1991')]
P['scenes'] = [x for x in P['scenes'] if x not in _top] + _top
json.dump(P, open(HERE + '/project.json', 'w'), indent=1)
json.dump(sorted(EV, key=lambda e: e['t']), open(B + '/sfx_events.json', 'w'))
print('scenes', len(sc), 'moves', len(MV), 'sfx', len(EV), 'duration', DUR)

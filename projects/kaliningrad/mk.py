"""Timeline for "Why Does Russia Own a Piece of the EU?" (REDRAWN, Kaliningrad, 16:9).
Every time comes from voice/words.json and voice/segments.json, so picture and voice stay locked.
Anchors are paragraph openings (para('...')) and words after them (w('word', t)), not segment numbers,
so script edits do not shift the timeline. Rules as in the Russia video: dates hand-written top-left, a named city
gets its area + pin, a named country its flag, portraits for named people, RED reacts in some scenes, not all.
usage: python3 mk.py   (writes project.json, music.json, build/sfx_events.json)"""
import json, os, re

HERE = os.path.dirname(os.path.abspath(__file__)); B = HERE + '/build'
P = json.load(open(HERE + '/project.json'))
WORDS = json.load(open(HERE + '/voice/words.json'))
SEGS = json.load(open(HERE + '/voice/segments.json'))
LIP = json.load(open(HERE + '/voice/lip.json')) if os.path.exists(HERE + '/voice/lip.json') else None
D = json.load(open(B + '/data.json'))
DUR = round(max(s['t1'] for s in SEGS if not s.get('card')) + 7.0, 2)
R2 = lambda v: round(v, 2)
C = D['cities']


def N(z): return re.sub(r"[^\w'\-]", '', z.lower()).strip("'-")


def w(word, after, end=False):
    """start (or end) of the first word equal to `word` at or after `after`; a trailing * matches a prefix"""
    k, pre = N(word.rstrip('*')), word.endswith('*')
    for x in WORDS:
        if x['t'] >= after - .01 and (N(x['w']).startswith(k) if pre else N(x['w']) == k):
            return x['e'] if end else x['t']
    raise SystemExit(f'word not found: {word} after {after}')


def clean(t): return re.sub(r'\s+', ' ', re.sub(r'\[[^\]]*\]', '', t)).strip()


def para(prefix, spk=None):
    for s in SEGS:
        if not s.get('card') and clean(s['text']).startswith(prefix) and (spk is None or s['spk'] == spk):
            return s
    raise SystemExit('paragraph not found: ' + prefix)


def after(s): return SEGS[SEGS.index(s) + 1]


def segs(skit): return [s for s in SEGS if s.get('skit') == skit]


def chap(i): return [s for s in SEGS if s.get('card') and s['ch'] == i][0]['t0']


sc, MV, EV = [], [], []


def S(type, a, b=None, **k):
    k.update(type=type, t=R2(a) if b is None else [R2(a), R2(b)])
    sc.append(k); return k


def M(t, lon=None, lat=None, dist=None, pitch=None, head=None, d=1.6, **k):
    m = dict(t=R2(t), d=d)
    for n, v in (('lon', lon), ('lat', lat), ('dist', dist), ('pitch', pitch), ('head', head)):
        if v is not None: m[n] = v
    m.update(k)
    for k_, v_ in (('pd', .008), ('zd', .02), ('hd', .15)): m.setdefault(k_, v_)
    MV.append(m)


def X(name, t, gain=None):
    e = {'t': R2(t), 'sfx': name}
    if gain is not None: e['gain'] = gain
    EV.append(e)


RED, GOLD, ORANGE, BLUE, GREEN, PURPLE, GREY, WHITE = '#e0322b', '#f2b134', '#e8892b', '#2f80ea', '#3aa36a', '#8e5bd0', '#8a8f98', '#ffffff'
KAL = C['kaliningrad']


def city(k, a, b, label=None, pin=True, col=None, side=None):
    if 'city_' + k in D['zones']:
        S('zone2', a, b, names=['city_' + k], color=col or '#ffd21e', alpha=.75, flash=.5, width=2)
    if pin:
        s = S('tpin', a, b, lonlat=C[k], label=label or k.upper())
        if side: s['side'] = side
    X('pop', a)


def zone(a, b, names, color, alpha=.5, flash=.6, width=3):
    S('zone2', a, b, names=names if isinstance(names, list) else [names], color=color, alpha=alpha, flash=flash, width=width); X('paper', a, -6)


def flag(a, b, names, iso, alpha=.55):
    S('zflag2', a, b, names=names if isinstance(names, list) else [names], flag=iso, reveal='circle', dur=1.0, alpha=alpha, fout=.5); X('flag', a)


def date(a, b, tag, text):
    S('rtag', a, b, tag=tag, text=text, xy=[110, 130], size=72, hand=True); X('quill', a, -4)


def mtext(a, b, text, lonlat, size=.7, color=WHITE):
    S('maptext', a, b, text=text, lonlat=list(lonlat), size=size, color=color)


def ytitle(a, b, top, big, xy=(1430, 300), col=RED, bsize=120):
    S('title', a, b, lines=[[top, 58, '#fff'], [big, bsize, col, 900, 'rgba(0,0,0,.45)']], xy=list(xy)); X('slam', a)


def slam(a, b, text, xy=(960, 520), size=180, glow=RED):
    S('nslam', a, b, text=text, xy=list(xy), size=size, glow=glow); X('slam', a)


def icon(a, b, glyph, label, lonlat, color=GOLD, size=66):
    if color == WHITE:
        color = '#1d2433'  # a white glyph on the white disc is invisible
    S('icon', a, b, glyph=glyph, big=True, color=color, label=label, size=size, lsize=42, lonlat=list(lonlat)); X('pop', a)


def arrow(a, b, f, t_, bend=-.2, draw=.9):
    S('carrow', a, b, **{'from': list(f), 'to': list(t_)}, draw=draw, bend=bend); X('whoosh_fast', a, -6)


def measure(a, b, f, t_, label, off=-60, size=44):
    S('measure', a, b, **{'from': list(f), 'to': list(t_)}, label=label, draw=1.3, size=size, off=off); X('tick', a)


def route(a, b, path, color=GOLD, width=6, draw=1.6):
    S('route2', a, b, path=path, draw=draw, color=color, solid=True, width=width); X('whoosh_soft', a, -8)


def count(a, b, to, suffix='', label='', xy=(1480, 300), size=160, frm=0):
    S('count', a, b, xy=list(xy), count={'from': frm, 'to': to, 't': a + .1, 'dur': 1.3}, suffix=suffix, size=size, color='#fff', glow='rgba(0,0,0,.8)', label=label); X('tick', a)


def has(img): return os.path.exists(f'{B}/{img}')


IMGS = {}
if os.path.exists(HERE + '/IMAGES.md'):
    for l in open(HERE + '/IMAGES.md'):
        p_ = [x.strip() for x in l.split('|')]
        if len(p_) >= 5 and '/' in p_[0]:
            IMGS[re.sub(r'^.*?build/', '', p_[0])] = p_


def credit(img):
    p_ = IMGS.get(img)
    if not p_: return 'WIKIMEDIA COMMONS'
    lic = p_[2].upper()
    return ('PUBLIC DOMAIN' if 'PD' in lic or 'PUBLIC' in lic else (p_[3] + ' \u00b7 ' + p_[2]).upper())[:60]


def photo(img, a, b, xy=(1460, 390), wd=440, rot=3, caption=''):
    if not has(img): print('  (no image yet)', img); return
    S('photo', a, b, img=img, xy=list(xy), w=wd, rot=rot, caption=caption, csize=30, pin=True, **{'from': 170})
    X('shutter', a)


def painting(img, a, b, caption, r0=(0, .02, 1.0), r1=(.08, .06, .86)):
    if not has(img): print('  (no image yet)', img); return
    S('kb', a, b, img=img, r0=list(r0), r1=list(r1), caption=caption, credit=credit(img), fout=.4, flash=False)
    X('whoosh_soft', a)


def person(img, a, b, name, role, xy=(380, 430), lonlat=None):
    if not has(img): print('  (no portrait yet)', img); return
    s = S('portrait', a, b, img=img, xy=list(xy), name=name, role=role)
    if lonlat: s['toMap'] = {'t': R2(min(b - .6, a + 2.4)), 'lonlat': list(lonlat), 'scale': .34}
    X('pop', a)


def mascot(a, b, text=None, mood='happy', pose='wave', corner='left', speak=None):
    s = S('mascot', a, b, corner=corner, mood=mood, pose=pose)
    if text: s['text'] = text
    if speak: s['speak'] = speak
    X('pop', a + .1)


def red_says(prefix, mood='shock', pose='raise', corner='right', pre=.3, post=.9):
    s = para(prefix, 'RED')
    mascot(s['t0'] - pre, s['t1'] + post, clean(s['text']), mood=mood, pose=pose, corner=corner, speak=[R2(s['t0']), R2(s['t1'])])
    return s


def card(i, part, text, sub, full=False):
    a = chap(i)
    if full:
        S('ccard', a - 2.3, a + 1.9, part=part, text=text, sub=sub, accent=RED)
    else:
        S('ccard', a - 2.2, a + 2.2, part=part, text=text, sub=sub, corner=True, fin=.5, fout=.6, accent=RED)
    X('whoosh_big', a - 2.3)


WHO = {}


def skit(key, bg, caption, chars, who=None):
    L = segs(key)
    a, b = L[0]['t0'] - .45, L[-1]['t1'] + .6
    lines = []
    for s in L:
        ws = [x for x in WORDS if x['seg'] == s['i']]
        lines.append({'who': (who or {}).get(s['spk'], s['spk']), 't0': R2(ws[0]['t'] if ws else s['t0']), 't1': R2(ws[-1]['e'] if ws else s['t1']), 'text': clean(s['text'])})
    S('skit', a, b, bg=bg, caption=caption, chars=chars, lines=lines)
    X('swipe', a); X('swipe', b - .35, -8)
    return a, b, L


def ch(id, x, k=1.05, flip=False, mood='happy', pose='hold', enter=None, at=None, poses=None):
    c = {'id': id, 'x': x, 'y': 930, 'k': k, 'mood': mood, 'pose': pose}
    if flip: c['flip'] = True
    if enter: c['enter'] = enter; c['at'] = R2(at)
    if poses: c['poses'] = [{'t': R2(t), 'pose': p} for t, p in poses]
    return c


EUR_WIDE = dict(lon=17, lat=52.5, dist=26, pitch=66, head=0)
BALTIC = dict(lon=21.5, lat=54.6, dist=9, pitch=64, head=-3)
CLOSE = dict(lon=20.9, lat=54.75, dist=3.6, pitch=58, head=-6)

# =====================================================================================  CH 0  HOOK
s = para('There is a piece of Russia'); t0 = s['t0']
M(0, 21.5, 54.2, 5.5, 60, -10, d=.01)
M(.4, 21.0, 54.6, 4.2, 56, -4, d=5.0, drift=[0, 0, -.02, 0, .3])
S('vignette', 0, s['t1'] + .5, strength=.7)
ytitle(w('cannot', t0) - .2, s['t1'] + .6, 'A PIECE OF RUSSIA', "YOU CAN'T DRIVE TO", xy=(960, 820), bsize=96)

s = para('Look at this map. Here is Poland'); t0 = s['t0']
M(t0 - .2, 20.5, 53.5, 14, 64, 0, d=2.0)
tp = w('Poland', t0); tl = w('Lithuania', tp); te = w('European', tl); tn = w('NATO', te); tq = w('squeezed', tn)
flag(tp, tq + 3, 'poland', 'pl'); flag(tl, tq + 3, 'lithuania', 'lt')
zone(te, tn + 2.2, 'eu', BLUE, alpha=.3, flash=.4, width=2)
icon(te + .3, tn + 2.0, 'flag', 'EUROPEAN UNION', (12, 48.5), color=BLUE)
icon(tn, tq + .5, 'military_tech', 'NATO', (25.5, 56.6), color=WHITE)
M(tq - .2, **CLOSE, d=2.4)
zone(w('this', tq), para('This is Kaliningrad.')['t0'] + 2, 'kaliningrad', RED, alpha=.62, flash=1.0, width=4); X('boom', w('this', tq), -6)
S('inkline', w('this', tq) + .2, s['t1'] + 6, names=['kaliningrad'], draw=1.6, w=6, nib=False, fout=.5); X('marker', w('this', tq) + .2)

r = red_says('Wait.', mood='shock', pose='shock', corner='right')
s = para('This is Red.'); t0 = s['t0']
S('lower3', t0, s['t1'], text='RED', sub='REDRAWS MAPS FOR A LIVING', x=520, y=880)
mascot(t0, s['t1'] + .3, None, mood='happy', pose='wave', corner='left')

s = para('This is Kaliningrad.'); t0 = s['t0']
M(t0 - .2, 20.6, 54.72, 2.2, 55, -8, d=2.2)
flag(t0 + .2, w('roubles', t0), 'kaliningrad', 'ru', alpha=.5)
city('kaliningrad', w('Kaliningrad', t0), w('Moscow', t0) - .3)
count(w('million', t0) - .5, w('speak', t0) - .1, 1, 'M', 'PEOPLE', xy=(1500, 300))
icon(w('roubles', t0) - .2, w('clocks', t0) + 1.2, 'payments', 'ROUBLES', (21.8, 55.25), color=GREEN)
tm = w('Moscow', t0)
M(tm - .4, 29.5, 55.5, 15, 62, 0, d=2.4)
measure(tm, s['t1'] + .5, KAL, C['moscow'], '~1,000 KM', off=-60, size=70)
city('moscow', tm, s['t1'] + .5, 'MOSCOW')
zone(w('rest', tm), s['t1'] + .5, 'russia_main', RED, alpha=.35, flash=.5)
flag(w('foreign', tm), s['t1'] + .5, ['lithuania', 'belarus'], 'eu', alpha=.0) if False else None
zone(w('foreign', tm), s['t1'] + .5, ['lithuania', 'belarus', 'latvia'], GREY, alpha=.45, flash=.6)

s = para('And here is the strangest part.'); t0 = s['t0']
M(t0 - .2, 20.5, 54.7, 3.0, 58, -6, d=2.0)
date(w('Eighty', t0), w('German', t0) - .2, '1945', '80 YEARS AGO')
te_ = w('German', t0)
zone(te_, s['t1'] + .3, 'eprussia1930', GOLD, alpha=.45)
mtext(te_ + .3, w('Prussian', te_) - .1, 'K\u00d6NIGSBERG', (20.5, 55.0), size=.9, color=GOLD)
slam(w('seven', te_) - .1, w('Prussian', te_) - .2, '700 YEARS', xy=(960, 190), size=150, glow=GOLD)
icon(w('Prussian', te_), w('One', te_), 'crown', 'KINGS CROWNED HERE', (20.5, 55.15))
icon(w('thinkers', te_) - .4, s['t1'] + .3, 'menu_book', 'A WORLD-FAMOUS THINKER', (20.5, 55.15), color=WHITE)

s = para('So how did a German city'); t0 = s['t0']
M(t0 - .2, 20.6, 54.8, 7, 62, 0, d=2.2)
ytitle(t0 + .3, w('back', t0) - .3, 'K\u00d6NIGSBERG \u2192 KALININGRAD', 'HOW?', xy=(960, 860), bsize=130)
S('vignette', w('back', t0) - .2, s['t1'] + .5, strength=.9)
X('riser', s['t1'] - 2.0, -6)

# =====================================================================================  CH 1  THE KING'S MOUNTAIN
card(1, 'PART ONE', "THE KING'S MOUNTAIN", '1230s \u2013 1457', full=True)
s = para('Seven hundred and seventy years ago'); t0 = s['t0']
M(t0 - .6, 20.8, 54.3, 6.5, 62, -4, d=2.0)
date(t0, w('Not', t0), '1255', '770 YEARS AGO')
zone(w('Prussians', t0) - .1, s['t1'] + .4, 'prussians', ORANGE, alpha=.5)
mtext(w('Prussians', t0) + .3, s['t1'] + .4, 'OLD PRUSSIANS', (20.9, 54.0), size=.8, color=ORANGE)
mtext(w('Lithuanians', t0) - .1, s['t1'] + .3, 'LITHUANIANS', (24.3, 55.2), size=.42)
mtext(w('Latvians', t0) - .1, s['t1'] + .3, 'LATVIANS', (25.2, 56.5), size=.42)
icon(w('pagans', t0) - .2, s['t1'] + .4, 'local_fire_department', 'PAGANS', (21.8, 53.6), color=ORANGE)

s = para('To the Catholic Church'); t0 = s['t0']
M(t0 - .3, 18.5, 53.6, 9, 64, 2, d=2.0)
date(w('1230s', t0) - .2, s['t1'], '1230s', 'CRUSADE')
arrow(w('crusade', t0), s['t1'] + .5, (16.5, 52.9), (19.3, 53.6), bend=-.15)
arrow(w('crusade', t0) + .4, s['t1'] + .5, (18.6, 53.2), (20.0, 54.4), bend=.2)
photo('archive/teutonic.jpg', w('Teutonic', t0) - .3, s['t1'] + .4, xy=(1480, 400), caption='THE TEUTONIC KNIGHTS')
mtext(w('Teutonic', t0), s['t1'] + .4, 'TEUTONIC KNIGHTS', (18.0, 53.1), size=.7, color=WHITE)

s = para('In 1255, after a winter campaign'); t0 = s['t0']
M(t0 - .3, 20.5, 54.72, 1.8, 54, -10, d=2.2)
date(t0, s['t1'] + .3, '1255', 'A FORT ON THE PREGEL')
route(w('Pregel', t0) - .2, s['t1'] + .3, D['lines']['r_pregel'], color='#4fc3ff', width=5)
mtext(w('Pregel', t0), s['t1'] + .3, 'PREGEL', (21.15, 54.62), size=.2, color='#bfe9ff')
icon(w('fort', t0) - .2, s['t1'] + .3, 'castle', 'WOODEN FORT', KAL, color=GOLD)
tk = w('Ottokar', t0)
person('portraits/ottokar.jpg', tk - .3, s['t1'] + .4, 'OTTOKAR II', 'KING OF BOHEMIA')
a_, b_, L = skit('name', 'castle', 'PREGEL RIVER, 1255', [
    ch('KNIGHT', 600, 1.1, mood='happy', pose='hold', enter='left', at=segs('name')[0]['t0'] - .3,
       poses=[(segs('name')[2]['t0'], 'raise'), (segs('name')[2]['t1'] + .2, 'hold')]),
    ch('MONK', 1320, 1.0, flip=True, mood='happy', pose='hold', enter='right', at=segs('name')[0]['t0'] - .1,
       poses=[(segs('name')[1]['t0'], 'point'), (segs('name')[3]['t0'], 'shrug')])])
X('laugh', b_ - 1.0, -14)

s = para('The King\'s Mountain.'); t0 = s['t0']
M(t0 - .3, 20.5, 54.72, 2.6, 58, -6, d=2.0)
ytitle(t0, s['t1'] + .6, "THE KING'S MOUNTAIN", 'K\u00d6NIGSBERG', xy=(1380, 300), col=GOLD, bsize=120)
city('kaliningrad', t0, s['t1'] + .6, 'K\u00d6NIGSBERG')

s = para('It took the knights'); t0 = s['t0']
M(t0 - .3, 20.0, 54.0, 7, 62, 0, d=2.0)
zone(t0, s['t1'] + .4, 'teutonic1300', GREY, alpha=.5)
mtext(t0 + .3, s['t1'] + .4, 'TEUTONIC ORDER', (19.6, 53.7), size=.7)
date(t0 + .2, w('language', t0), '1283', 'PRUSSIANS CRUSHED')
arrow(w('settlers', t0) - .2, s['t1'] + .3, (13.4, 52.5), (19.5, 53.9), bend=-.2)
icon(w('name', t0) - .1, s['t1'] + .3, 'swap_horiz', 'THE NAME TAKEN OVER', (21.5, 54.9), color=WHITE)

s = para('Königsberg grew into a rich trading port') if any(clean(x.get('text', '')).startswith('Königsberg grew') for x in SEGS) else para('K\u00f6nigsberg grew')
t0 = s['t0']
M(t0 - .3, 17.0, 55.2, 14, 64, 2, d=2.2)
icon(w('Hanseatic', t0) - .2, w('1457', t0) - .3, 'sailing', 'HANSEATIC LEAGUE', (17.5, 56.8), color=GOLD)
for c_, lab in (('gdansk', 'DANZIG'), ('riga', 'RIGA')):
    city(c_, w('Hanseatic', t0) + .4, w('1457', t0) - .3, lab)
t5 = w('1457', t0)
M(t5 - .3, 19.8, 54.3, 4.5, 60, -4, d=2.0)
date(t5, s['t1'] + .5, '1457', 'A NEW CAPITAL')
city('malbork', w('Marienburg', t5) - .1, s['t1'] + .5, 'MARIENBURG')
S('xmark', w('losing', t5), s['t1'] + .5, lonlat=C['malbork'], size=50); X('stamp', w('losing', t5))
arrow(w('capital', t5) - .6, s['t1'] + .5, C['malbork'], KAL, bend=-.25)
city('kaliningrad', w('capital', t5) - .4, s['t1'] + .5, 'K\u00d6NIGSBERG')

# =====================================================================================  CH 2  A CROWN AND A PHILOSOPHER
card(2, 'PART TWO', 'A CROWN AND A PHILOSOPHER', '1525 \u2013 1762')
s = para('By the 1500s'); t0 = s['t0']
M(t0 - .5, 22, 53.5, 16, 64, 0, d=2.0)
zone(w('Poland', t0) - .1, s['t1'] + .3, 'polilith1500', '#c8202a', alpha=.35)
mtext(w('Poland', t0), s['t1'] + .3, 'POLAND\u2013LITHUANIA', (25, 52.5), size=.8)
zone(t0 + .3, s['t1'] + .3, 'teutonic1300', GREY, alpha=.55)
person('portraits/albert.jpg', w('Albert', t0) - .3, s['t1'] + .5, 'ALBERT', 'LAST GRAND MASTER IN PRUSSIA', xy=(1540, 430))
slam(w('quit', t0) - .1, s['t1'] + .9, 'HE QUIT', size=180)

s = para('He became a Protestant'); t0 = s['t0']
M(t0 - .3, 20.5, 53.6, 8, 62, -2, d=2.0)
date(t0, s['t1'] + .3, '1525', 'DUCHY OF PRUSSIA')
zone(w('Duchy', t0) - .3, s['t1'] + .4, 'duchy1530', GOLD, alpha=.55)
mtext(w('Duchy', t0), s['t1'] + .4, 'DUCHY OF PRUSSIA', (20.8, 53.9), size=.75, color=GOLD)
icon(w('Protestant', t0, ) + .4, w('bow', t0) - .3, 'church', 'FIRST PROTESTANT STATE', (21.0, 55.2), color=WHITE)
tk = w('Krak*', t0)
city('krakow', tk - .2, s['t1'] + .4, 'KRAK\u00d3W')
arrow(tk, s['t1'] + .4, KAL, C['krakow'], bend=.2)

s = para('Albert founded a university'); t0 = s['t0']
M(t0 - .3, 17.0, 53.5, 13, 64, 2, d=2.0)
date(w('1544', t0) - .2, w('1618', t0) - .2, '1544', 'UNIVERSITY')
icon(t0 + .3, w('1618', t0) - .2, 'school', 'ALBERTINA', (20.5, 55.1), color=WHITE)
date(w('1618', t0) - .1, s['t1'] + .5, '1618', 'BRANDENBURG INHERITS')
zone(w('Brandenburg', t0) - .2, s['t1'] + 9, 'brand1715', GOLD, alpha=.5)
zone(w('Brandenburg', t0) - .2, s['t1'] + 9, 'duchy1530', GOLD, alpha=.5)
city('berlin', w('Berlin', t0) - .2, s['t1'] + 9, 'BERLIN')

s = para('Now look at the map. One family'); t0 = s['t0']
zone(w('strip', t0) - .2, s['t1'] + .6, 'corridor', '#c8202a', alpha=.6, flash=1.0, width=4)
mtext(w('strip', t0), s['t1'] + .6, 'POLAND', (18.0, 53.5), size=.7)
S('inkline', w('gap', t0) - .2, s['t1'] + .6, names=['corridor'], draw=1.2, w=6, nib=False, fout=.5); X('marker', w('gap', t0) - .2)

s = para('In 1701, the ruler of Brandenburg'); t0 = s['t0']
M(t0 - .3, 16.5, 52.5, 12, 64, 0, d=2.0)
date(t0, s['t1'] + .3, '1701', 'A CROWN')
icon(w('crown', t0) - .2, s['t1'] + .3, 'crown', 'A CROWN?', C['berlin'])
S('xmark', w("couldn't", t0), w('Prussia', w("couldn't", t0)) - .2, lonlat=C['berlin'], size=56); X('stamp', w("couldn't", t0))
tg = w('Königsberg', w('So', w('though', t0)))
arrow(tg - .6, s['t1'] + .5, C['berlin'], KAL, bend=-.2)
city('kaliningrad', tg - .4, s['t1'] + .5, 'K\u00d6NIGSBERG')
painting('archive/coronation.jpg', segs('crown')[0]['t0'] - 4.0, segs('crown')[0]['t0'] - .5, 'THE CORONATION, 1701') if False else None
a_, b_, L = skit('crown', 'throne', 'K\u00d6NIGSBERG, 1701', [
    ch('FRED', 640, 1.1, mood='smug', pose='hold', enter='left', at=segs('crown')[0]['t0'] - .3,
       poses=[(segs('crown')[2]['t0'], 'point'), (segs('crown')[4]['t0'], 'raise')]),
    ch('CLERK', 1320, 1.0, flip=True, mood='happy', pose='write', enter='right', at=segs('crown')[0]['t0'] - .1,
       poses=[(segs('crown')[3]['t0'], 'shrug'), (segs('crown')[4]['t1'], 'write')])])

s = para('On the eighteenth of January, 1701'); t0 = s['t0']
painting('archive/coronation.jpg', t0 - .1, w('And', t0) - .1, 'CORONATION OF FREDERICK I, 1701')
slam(t0 + .4, w('And', t0) - .1, 'KING IN PRUSSIA', xy=(960, 780), size=130, glow=GOLD)
date(t0, s['t1'] + .3, '18 JAN 1701', 'KING IN PRUSSIA')
ta = w('And', t0)
M(ta - .3, 17.5, 53.2, 12, 64, 0, d=2.0)
zone(ta, s['t1'] + .6, ['brand1715', 'prussia1715'], '#2a2a2e', alpha=.55)
mtext(ta + .4, s['t1'] + .6, 'PRUSSIA', (17.5, 53.6), size=1.0, color=WHITE)
person('portraits/fred1.jpg', w('kingdom', ta) - 1.2, s['t1'] + .5, 'FREDERICK I', 'FIRST KING IN PRUSSIA', xy=(1540, 430))

s = para('Königsberg was famous for something else') if any(clean(x.get('text', '')).startswith('Königsberg was famous') for x in SEGS) else para('K\u00f6nigsberg was famous')
t0 = s['t0']
M(t0 - .3, 20.51, 54.71, .9, 60, -6, d=2.0)
route(w('river', t0) - .2, s['t1'] + .3, D['lines']['r_pregel'], color='#4fc3ff', width=6)
painting('archive/bridges.jpg', w('seven', t0) - .3, w('mathematician', t0) - .3, 'K\u00d6NIGSBERG IN 1652: THE ISLANDS AND BRIDGES', r0=(0, .05, .95), r1=(.15, .15, .7))
icon(w('puzzle', t0) - .5, w('mathematician', t0) - .3, 'help', 'EVERY BRIDGE ONCE?', (20.51, 54.80), color=GOLD) if not has('archive/bridges.jpg') else None
date(w('1730s', t0) - .2, s['t1'] + .3, '1730s', 'EULER')
person('portraits/euler.jpg', w('Euler', t0) - .3, s['t1'] + .5, 'LEONHARD EULER', 'MATHEMATICIAN')
slam(w("can't", w('Euler', t0)) - .1, w('And', w("can't", w('Euler', t0))) + .2, "YOU CAN'T", xy=(1300, 760), size=130, glow=GOLD)
ytitle(w('branch', t0) - .4, s['t1'] + .6, 'THE BIRTH OF', 'GRAPH THEORY', xy=(1350, 820), col=GOLD, bsize=100)

s = para('And then there was Immanuel Kant'); t0 = s['t0']
M(t0 - .3, 20.51, 54.71, 2.0, 56, -8, d=2.2)
person('portraits/kant.jpg', w('Kant', t0) - .2, w('People', t0) - .2, 'IMMANUEL KANT', 'PHILOSOPHER \u00b7 1724\u20131804', xy=(1540, 430))
date(w('1724', t0) - .2, w('People', t0), '1724', 'KANT IS BORN')
city('kaliningrad', w('left', t0) - .2, s['t1'] + .3, 'K\u00d6NIGSBERG')
icon(w('clocks', t0) - .6, s['t1'] + .4, 'schedule', 'THE KANT WALK', (20.51, 54.86), color=WHITE)

s = para('But here is something most people'); t0 = s['t0']
M(t0 - .2, 20.6, 54.75, 3.5, 58, -4, d=1.8)
ytitle(w('Kant', t0) - .2, s['t1'] + .9, 'KANT WAS ONCE', 'A RUSSIAN SUBJECT', xy=(960, 840), bsize=96)

s = para('In 1758, during the Seven'); t0 = s['t0']
M(t0 - .3, 23.5, 55.5, 10, 62, 4, d=2.0)
date(t0, s['t1'] + .3, '1758', "SEVEN YEARS' WAR")
zone(t0 + .2, s['t1'] + .3, 'ruemp1783', '#c8202a', alpha=.3)
arrow(w('marched', t0) - .2, s['t1'] + .3, (26.0, 56.6), (21.3, 54.9), bend=-.25)
arrow(w('marched', t0) + .2, s['t1'] + .3, (25.5, 54.2), (21.0, 54.5), bend=.2)
flag(w('belonged', t0) - .2, s['t1'] + .5, 'prussia1715', 'ru', alpha=.55)
person('portraits/elizabeth.jpg', w('Elizabeth', t0) - .3, s['t1'] + .4, 'ELIZABETH', 'EMPRESS OF RUSSIA', xy=(1540, 430))
a_, b_, L = skit('oath', 'castle', 'K\u00d6NIGSBERG, 1758', [
    ch('OFFICER', 640, 1.1, mood='angry', pose='hold', enter='left', at=segs('oath')[0]['t0'] - .3,
       poses=[(segs('oath')[2]['t0'], 'point'), (segs('oath')[4]['t0'], 'arms')]),
    ch('KANT', 1320, 1.0, flip=True, mood='happy', pose='write', enter='right', at=segs('oath')[0]['t0'] - .1,
       poses=[(segs('oath')[3]['t0'], 'shrug'), (segs('oath')[4]['t0'] + .3, 'shock')])])
X('laugh', b_ - .9, -14)

s = para('In 1762, the Empress died'); t0 = s['t0']
M(t0 - .3, 21.0, 54.5, 6, 60, 0, d=2.0)
date(t0, s['t1'] + .3, '1762', 'GIVEN BACK')
flag(t0, w('So', t0) - .2, 'prussia1715', 'ru', alpha=.5)
zone(w('back', t0) - .3, s['t1'] + 6, 'prussia1715', '#2a2a2e', alpha=.55)
slam(w('back', t0) - .1, s['t1'] + .9, 'GIVEN BACK', size=170, glow=GOLD)
red_says('So Russia owned it once', mood='shock', pose='shrug', corner='right')
s = para('Exactly, Red. Russia had'); t0 = s['t0']
ytitle(w('next', t0) - .2, s['t1'] + 1.0, 'THE NEXT TIME,', 'IT WOULD NOT', xy=(960, 840), bsize=110)
X('riser', s['t1'] - 1.6, -6)

# =====================================================================================  CH 3  AN ISLAND OF GERMANY
card(3, 'PART THREE', 'AN ISLAND OF GERMANY', '1871 \u2013 1939')
s = para('Jump forward to 1871'); t0 = s['t0']
M(t0 - .5, 15.5, 52.5, 20, 64, 0, d=2.2)
date(t0, s['t1'] + .3, '1871', 'GERMAN EMPIRE')
zone(w('unites', t0) - .2, s['t1'] + 4, 'germany1914', '#3a3a40', alpha=.55)
mtext(w('German', w('unites', t0)), s['t1'] + 4, 'GERMAN EMPIRE', (11.5, 51.5), size=1.1)
ytitle(w('exactly', t0) - .3, w('German', w('exactly', t0)) + .2, '18 JANUARY', '1701 \u2192 1871', xy=(1400, 300), col=GOLD, bsize=100)
s2 = after(s); t2 = s2['t0']
M(t2 - .3, 20.5, 54.2, 6, 62, -2, d=1.8)
zone(t2, s2['t1'] + .5, 'eprussia1930', GOLD, alpha=.5)
mtext(t2 + .3, s2['t1'] + .5, 'EAST PRUSSIA', (21.0, 53.9), size=.8, color=GOLD)

s = para('Then comes the First World War'); t0 = s['t0']
date(t0, s['t1'] + .3, '1914', 'WORLD WAR I')
slam(w('loses', t0) - .2, s['t1'] + .9, 'GERMANY LOSES', size=150)

s = para('In 1919, at Versailles'); t0 = s['t0']
M(t0 - .4, 10, 51, 24, 64, 0, d=2.0)
date(t0, s['t1'] + .3, '1919', 'VERSAILLES')
city('paris', w('Versailles', t0) - .2, w('Poland', t0), 'VERSAILLES', pin=True)
tp = w('Poland', t0)
M(tp - .3, 19.0, 52.6, 12, 64, 0, d=2.0)
flag(tp, s['t1'] + 6, 'poland1930', 'pl', alpha=.5)
icon(w('sea', tp) - .3, w('Corridor', tp), 'directions_boat', 'TO THE SEA', (18.8, 55.2), color=BLUE)
route(w('Vistula', tp) - .3, s['t1'] + 1, D['lines']['r_vistula'], color='#4fc3ff', width=5)
zone(w('Corridor', tp) - .5, s['t1'] + 12, 'corridor', RED, alpha=.6, flash=1.0, width=4)
ytitle(w('Corridor', tp) - .3, s['t1'] + 1.5, 'THE', 'POLISH CORRIDOR', xy=(1420, 300), bsize=110)

s = para('The port of Danzig'); t0 = s['t0']
M(t0 - .3, 20.0, 54.8, 5.5, 60, -4, d=1.8)
zone(w('Danzig', t0) - .2, s['t1'] + 9, 'danzig', BLUE, alpha=.6)
city('gdansk', w('Danzig', t0) - .1, s['t1'] + .3, 'DANZIG: FREE CITY')
zone(w('Memel', t0) - .2, s['t1'] + 9, 'memel', GREEN, alpha=.6)
city('klaipeda', w('Memel', t0), s['t1'] + .3, 'MEMEL')
date(w('Lithuania', t0) - .2, s['t1'] + .4, '1923', 'LITHUANIA TAKES MEMEL')
flag(w('Lithuania', t0), s['t1'] + .5, 'lithuania1930', 'lt', alpha=.45)

s = para('Look what that does.'); t0 = s['t0']
M(t0 - .3, 17.5, 53.5, 12, 64, 0, d=2.2)
zone(w('cut', t0) - .2, s['t1'] + .5, 'eprussia1930', GOLD, alpha=.6, flash=1.0, width=4)
zone(w('cut', t0) - .2, s['t1'] + .5, 'germany1930', '#3a3a40', alpha=.5)
S('inkline', w('cut', t0), s['t1'] + .5, names=['eprussia1930'], draw=1.6, w=6, nib=False, fout=.5); X('marker', w('cut', t0))
ytitle(w('island', t0) - .3, w('To', w('island', t0)) - .2, 'EAST PRUSSIA', 'A GERMAN ISLAND', xy=(1400, 820), col=GOLD, bsize=100)
tb = w('Berlin', w('island', t0))
route(tb - .2, s['t1'] + .5, [C['berlin'], [15.5, 53.4], [17.5, 53.8], [19.0, 54.0], KAL], color=WHITE, width=6, draw=2.2)
icon(w('trains', tb) - .3, s['t1'] + .5, 'train', 'SEALED TRAINS', (18.0, 54.25), color=WHITE)
icon(w('ship', tb) - .3, s['t1'] + .5, 'directions_boat', 'OR BY SHIP', (16.5, 55.3), color=BLUE)
red_says('Hold on. A piece of a country', mood='shock', pose='point', corner='right')
s = para('It does. Remember this moment'); t0 = s['t0']
M(t0 - .3, 21.0, 54.6, 4.0, 60, -4, d=2.0)
zone(t0, s['t1'] + .5, 'kaliningrad', RED, alpha=.4, flash=.8)

s = para('Germany never accepted the Corridor'); t0 = s['t0']
M(t0 - .3, 18.0, 53.0, 14, 64, 0, d=2.0)
zone(t0, w('1939', t0), 'corridor', RED, alpha=.5)
date(w('1939', t0) - .2, s['t1'] + .3, '1 SEP 1939', 'WAR')
city('gdansk', w('Danzig', t0) - .1, w('refused', t0), 'DANZIG')
S('xmark', w('refused', t0) - .1, w('first', t0) - .2, lonlat=[18.2, 53.6], size=70); X('stamp', w('refused', t0) - .1)
for f_, t_ in (((14.5, 52.3), (19.0, 52.3)), ((16.5, 50.5), (20.0, 51.0)), ((20.5, 53.8), (21.0, 52.6))):
    arrow(w('invaded', t0) - .2, s['t1'] + .4, f_, t_, bend=-.15)
S('flash', w('Second', t0) - .2, alpha=.45, dur=.45); X('boom', w('Second', t0) - .2, -6)
S('vignette', w('Königsberg', w('Second', t0)) - .5 if any(x['w'].startswith('Königsberg') for x in WORDS) else s['t1'] - 3, s['t1'] + .6, strength=.9)

# =====================================================================================  CH 4  THE CITY THAT DIED
card(4, 'PART FOUR', 'THE CITY THAT DIED', '1944 \u2013 1945')
s = para('In August 1944'); t0 = s['t0']
M(t0 - .4, 20.51, 54.71, 1.4, 56, -8, d=2.0)
date(t0, s['t1'] + .3, 'AUG 1944', 'THE BOMBING')
photo('archive/old_city.jpg', t0 + .3, w('fire', t0) - .1, xy=(1460, 390), caption='K\u00d6NIGSBERG BEFORE THE WAR')
icon(w('bombers', t0) - .2, s['t1'] + .3, 'flight', 'RAF BOMBERS', (19.9, 55.0), color=WHITE)
icon(w('fire', t0) - .2, s['t1'] + .3, 'local_fire_department', 'OLD CITY BURNS', KAL, color=ORANGE)
S('flash', w('fire', t0) - .1, alpha=.35, dur=.4); X('boom', w('fire', t0) - .1, -8)
slam(w('Seven', t0) - .1, s['t1'] + .9, '700 YEARS \u00b7 ONE WEEK', xy=(1180, 330), size=100, glow=ORANGE)

s = para('Then the Red Army came'); t0 = s['t0']
M(t0 - .3, 21.5, 54.2, 9, 62, 0, d=2.0)
date(w('January', t0) - .2, s['t1'] + .3, 'JAN 1945', 'THE RED ARMY')
zone(t0, s['t1'] + .3, 'eprussia1930', GOLD, alpha=.45)
for f_, t_ in (((24.0, 55.6), (21.2, 54.95)), ((24.2, 54.3), (21.0, 54.5)), ((22.5, 53.0), (20.8, 54.3)), ((20.5, 52.9), (19.5, 54.2))):
    arrow(w('broke', t0) - .2, s['t1'] + .3, f_, t_, bend=-.12)
for f_, t_ in (((20.2, 54.6), (19.4, 54.45)), ((19.6, 54.4), (18.0, 54.5))):
    arrow(w('fled', t0) - .2, s['t1'] + .3, f_, t_, bend=.25)
mtext(w('lagoon', t0) - .2, s['t1'] + .3, 'FROZEN LAGOON', (19.75, 54.48), size=.45, color='#bfe9ff')
icon(w('drowned', t0) - .3, s['t1'] + .3, 'directions_boat', 'SHIPS SUNK', (18.0, 55.4), color=BLUE)

s = para('In April 1945, the final assault'); t0 = s['t0']
M(t0 - .3, 20.51, 54.71, 1.5, 56, -6, d=2.0)
date(t0, s['t1'] + .3, '9 APR 1945', 'SURRENDER')
for f_ in ((20.25, 54.85), (20.8, 54.86), (20.85, 54.6), (20.25, 54.6)):
    arrow(t0 + .5, w('Lasch', t0), f_, KAL, bend=.1, draw=.7)
person('portraits/lasch.jpg', w('Otto', t0) - .3, s['t1'] + .3, 'OTTO LASCH', 'GERMAN COMMANDER', xy=(1540, 430))
photo('archive/ruins1945.jpg', w('Otto', t0) - .3, s['t1'] + .5, xy=(1460, 400), caption='K\u00d6NIGSBERG, 1945') if not has('portraits/lasch.jpg') else None
slam(w('fallen', t0) - .5, s['t1'] + .9, 'K\u00d6NIGSBERG FALLS', size=130)

s = para('A few months later, the winners met at Potsdam'); t0 = s['t0']
M(t0 - .3, 16.0, 53.5, 16, 64, 0, d=2.2)
date(t0, s['t1'] + .3, 'JUL 1945', 'POTSDAM')
city('potsdam', w('Potsdam', t0) - .2, s['t1'] + .3, 'POTSDAM')
photo('archive/potsdam.jpg', w('Potsdam', t0) + .3, w('Stalin', t0) + 1.0, xy=(1460, 390), caption='POTSDAM, 1945')
tsx = w('wanted', t0)
icon(tsx - .3, s['t1'] + .4, 'anchor', 'ICE-FREE PORTS', (19.9, 54.65), color=WHITE)
arrow(tsx, s['t1'] + .4, (30.0, 55.5), (21.2, 54.8), bend=-.2)

s = para('Britain and America agreed'); t0 = s['t0']
M(t0 - .3, 20.8, 54.2, 5.5, 60, -2, d=2.0)
zone(t0, w('two', t0), 'eprussia1930', GOLD, alpha=.45)
S('inkline', w('two', t0) - .3, s['t1'] + .8, names=['ep_north'], draw=1.4, w=6, nib=False, fout=.5); X('marker', w('two', t0) - .3)
flag(w('south', t0) - .1, s['t1'] + 8, 'ep_south', 'pl', alpha=.55)
flag(w('north', t0) - .1, s['t1'] + 8, 'ep_north', 'su', alpha=.6)
ytitle(w('until', t0) - .2, s['t1'] + 1.2, '\u201cUNTIL A FINAL', 'PEACE SETTLEMENT\u201d', xy=(1380, 830), col=GOLD, bsize=90)
red_says('Until a final peace settlement?', mood='shock', pose='shrug', corner='right')

# =====================================================================================  CH 5  A NEW NAME
card(5, 'PART FIVE', 'A NEW NAME', '1946 \u2013 1991')
s = para('In 1946, the region was given'); t0 = s['t0']
M(t0 - .4, 20.6, 54.75, 2.4, 56, -6, d=2.0)
flag(t0, s['t1'] + 2, 'kaliningrad', 'su', alpha=.5)
date(w('fourth', t0) - .3, s['t1'] + .3, '4 JUL 1946', 'A NEW NAME')
tk = w('Kaliningrad', t0)
S('title', w('name', w('fourth', t0)) - .4, tk - .05, lines=[['K\u00d6NIGSBERG', 140, '#fff', 900, 'rgba(0,0,0,.45)']], xy=[960, 520]); X('slam', w('name', w('fourth', t0)) - .4)
S('xmark', tk - .5, tk + .1, xy=[960, 520], size=200) if False else None
slam(tk - .05, s['t1'] + 1.2, 'KALININGRAD', size=170)
X('glitch', tk - .05)

s = para('It was named after Mikhail Kalinin'); t0 = s['t0']
person('portraits/kalinin.jpg', w('Kalinin', t0) - .3, s['t1'] + .3, 'MIKHAIL KALININ', 'DIED 3 JUNE 1946', xy=(1540, 430))
date(w('died', t0) - .2, s['t1'] + .3, 'JUN 1946', 'KALININ DIES')
a_, b_, L = skit('rename', 'office', 'MOSCOW, 1946', [
    ch('COMRADE', 640, 1.05, mood='happy', pose='hold', enter='left', at=segs('rename')[0]['t0'] - .3,
       poses=[(segs('rename')[2]['t0'], 'shrug')]),
    ch('BOSS', 1320, 1.1, flip=True, mood='smug', pose='hold', enter='right', at=segs('rename')[0]['t0'] - .1,
       poses=[(segs('rename')[1]['t0'], 'point'), (segs('rename')[3]['t0'], 'raise')])], who={'OFFICER': 'COMRADE'})
X('laugh', b_ - .9, -16)

s = para('Then came the hardest part'); t0 = s['t0']
M(t0 - .3, 18.5, 54.0, 12, 64, 2, d=2.2)
date(w('1947', t0) - .3, w('Almost', t0), '1947\u201348', 'GERMANS EXPELLED')
count(w('hundred', t0) - .5, w('Almost', t0) + .5, 100000, '', 'GERMANS SENT AWAY', xy=(1480, 300), size=120)
for f_, t_ in ((KAL, (13.4, 52.6)), ((20.9, 54.5), (12.5, 51.5))):
    arrow(w('trains', t0) - .2, w('In', w('Almost', t0)), f_, t_, bend=-.2)
icon(w('trains', t0) - .2, w('In', w('Almost', t0)), 'train', 'TO GERMANY', (15.5, 54.1), color=WHITE)
tset = w('settlers', t0)
M(tset - .5, 25.0, 54.0, 14, 64, 0, d=2.0)
for f_, iso in (((34.0, 55.5), 'ru'), ((27.6, 53.9), 'by'), ((30.5, 50.4), 'ua')):
    arrow(tset, s['t1'] + .4, f_, KAL, bend=.2)
flag(w('Russia', tset) - .1, s['t1'] + .4, 'russia_main', 'ru', alpha=.4)
flag(w('Belarus', tset) - .1, s['t1'] + .4, 'belarus', 'by', alpha=.45)
flag(w('Ukraine', tset) - .1, s['t1'] + .4, 'ukraine', 'ua', alpha=.45)

s = para('A whole city changed its people'); t0 = s['t0']
M(t0 - .3, 20.51, 54.71, 1.3, 56, -8, d=2.0)
date(w('1968', t0) - .2, s['t1'] + .3, '1968', 'THE CASTLE')
photo('archive/castle.jpg', w('1968', t0) - .3, w('In', w('blown', t0)) - .1, xy=(1460, 390), caption='K\u00d6NIGSBERG CASTLE')
S('xmark', w('blown', t0) - .1, w('In', w('blown', t0)), xy=[1460, 390], size=120) if False else None
S('flash', w('blown', t0) - .1, alpha=.4, dur=.4); X('boom', w('blown', t0) - .1, -6)
photo('archive/house_soviets.jpg', w('Soviets', w('blown', t0)) - .8, s['t1'] + 3.8, xy=(1460, 400), rot=-3, caption='THE HOUSE OF SOVIETS')

s = para('It was never finished.'); t0 = s['t0']
slam(w('buried', t0) - .2, s['t1'] + .8, 'THE BURIED ROBOT', xy=(760, 820), size=110, glow=GREY)

s = para('Kaliningrad became one of the most closed'); t0 = s['t0']
M(t0 - .3, 20.2, 54.7, 2.8, 58, -6, d=2.0)
icon(t0 + .4, s['t1'] + .3, 'lock', 'CLOSED CITY', (20.51, 54.9), color=RED)
city('baltiysk', w('Baltiysk', t0) - .6, s['t1'] + .3, 'BALTIYSK', side='left')
icon(w('Fleet', t0) - .2, s['t1'] + .3, 'anchor', 'BALTIC FLEET', (19.6, 54.9), color=WHITE)

s = para('But here is the key.'); t0 = s['t0']
M(t0 - .3, 27.0, 55.0, 16, 64, 0, d=2.2)
flag(w('Soviet', t0) - .2, s['t1'] + .6, ['ussr_west'], 'su', alpha=.45)
zone(w('Russia', t0) - .1, s['t1'] + .6, 'kaliningrad', RED, alpha=.55)
route(w('train', t0) - .2, s['t1'] + .6, [KAL, [23.9, 54.9], C['vilnius'], C['minsk'], [31.0, 54.6], C['moscow']], color=WHITE, width=6, draw=2.4)
icon(w('train', t0), s['t1'] + .6, 'train', 'NO BORDERS', (29.0, 55.4), color=WHITE)
red_says('So nobody cared', mood='happy', pose='shrug', corner='right')
s = para('Nobody, Red.'); t0 = s['t0']
slam(w('1991', t0) - .1, s['t1'] + .9, 'UNTIL 1991', size=170)
X('riser', s['t1'] - 1.4, -6)

# =====================================================================================  CH 6  CUT OFF
card(6, 'PART SIX', 'CUT OFF', '1990 \u2013 2000s')
s = para('In 1990, Lithuania declared'); t0 = s['t0']
M(t0 - .4, 26.0, 55.0, 14, 64, 0, d=2.0)
date(t0, w('1991', t0) - .2, 'MAR 1990', 'LITHUANIA')
flag(w('Lithuania', t0), s['t1'] + 1.0, 'lithuania', 'lt', alpha=.6)
date(w('1991', t0) - .1, s['t1'] + .4, 'DEC 1991', 'THE USSR ENDS')
flag(w('collapsed', t0) - .2, s['t1'] + 1.0, 'latvia', 'lv', alpha=.6)
flag(w('collapsed', t0) + .2, s['t1'] + 1.0, 'estonia', 'ee', alpha=.6)
flag(w('collapsed', t0) + .6, s['t1'] + 1.0, 'belarus', 'by', alpha=.6)
flag(w('collapsed', t0) + 1.0, s['t1'] + 1.0, 'ukraine', 'ua', alpha=.6)
count(w('Fifteen', t0) - .3, s['t1'] + .6, 15, '', 'NEW COUNTRIES', xy=(1500, 300))

s = para('And Kaliningrad woke up on an island'); t0 = s['t0']
M(t0 - .3, 21.5, 54.8, 5.5, 60, -2, d=2.0)
zone(t0, s['t1'] + 14, 'kaliningrad', RED, alpha=.65, flash=1.0, width=5)
S('inkline', w('island', t0) - .3, s['t1'] + 14, names=['kaliningrad'], draw=1.6, w=7, nib=False, fout=.5); X('marker', w('island', t0) - .3)
slam(w('island', t0) - .1, s['t1'] + 1.0, 'AN EXCLAVE', xy=(1300, 800), size=150)
s2 = after(s); t2 = s2['t0']
M(t2 - .3, 26.0, 55.2, 13, 64, 0, d=2.0)
flag(t2, s2['t1'] + .5, 'lithuania', 'lt', alpha=.55)
flag(t2 + .3, s2['t1'] + .5, 'belarus', 'by', alpha=.55)
zone(t2, s2['t1'] + .5, 'russia_main', RED, alpha=.35)
icon(w('passports', t2) - .3, s2['t1'] + .5, 'badge', 'PASSPORTS \u00b7 CUSTOMS', (24.5, 55.6), color=WHITE)

a_, b_, L = skit('border', 'border', 'LITHUANIAN BORDER, 1990s', [
    ch('TRAVELLER', 640, 1.05, mood='happy', pose='hold', enter='left', at=segs('border')[0]['t0'] - .3,
       poses=[(segs('border')[1]['t0'], 'point'), (segs('border')[3]['t0'], 'arms'), (segs('border')[4]['t0'] + .5, 'shock')]),
    ch('GUARD', 1220, 1.1, flip=True, mood='angry', pose='hold', enter='right', at=segs('border')[0]['t0'] - .1,
       poses=[(segs('border')[2]['t0'], 'point'), (segs('border')[4]['t0'], 'arms')])])

s = para('Remember East Prussia'); t0 = s['t0']
M(t0 - .3, 19.5, 54.0, 10, 64, 0, d=2.0)
zone(t0 + .3, w('History', t0) - .2, 'eprussia1930', GOLD, alpha=.55)
zone(t0 + .3, w('History', t0) - .2, 'corridor', '#c8202a', alpha=.5)
zone(w('History', t0) - .1, s['t1'] + .5, 'kaliningrad', RED, alpha=.6, flash=1.0)
zone(w('History', t0) - .1, s['t1'] + .5, 'lithuania', GREY, alpha=.5)
ytitle(w('turned', t0) - .3, s['t1'] + .6, 'HISTORY', 'TURNED AROUND', xy=(1400, 820), bsize=110)

s = para('And what about Germany?'); t0 = s['t0']
M(t0 - .3, 15.0, 53.0, 14, 64, 0, d=2.0)
flag(t0 + .2, s['t1'] + .5, 'germany', 'de', alpha=.5)
date(w('1990', t0) - .2, s['t1'] + .3, 'SEP 1990', 'TWO PLUS FOUR')
for iso_, xy_ in (('us', (1240, 250)), ('gb', (1420, 250)), ('fr', (1600, 250)), ('ru', (1780, 250))):
    pass
icon(w('treaty', t0) - .2, s['t1'] + .5, 'gavel', 'TWO PLUS FOUR TREATY', (13.4, 54.2), color=GOLD)
icon(w('final', t0) - .3, s['t1'] + .5, 'handshake', 'BORDERS FINAL', (10.5, 51.5), color=WHITE)
arrow(w('Including', t0) - .3, s['t1'] + .5, C['berlin'], KAL, bend=-.2)
S('xmark', w('Königsberg', w('Including', t0)) if any(x['w'].startswith('Königsberg') for x in WORDS if x['t'] > w('Including', t0)) else w('Including', t0) + .4, s['t1'] + .5, lonlat=[17.2, 54.3], size=60); X('stamp', w('Including', t0) + .4)
red_says("So that's the final peace settlement", mood='happy', pose='point', corner='right')
s = para("That's the one, Red."); t0 = s['t0']
slam(w('Forty-five', t0) - .1 if any(N(x['w']) == 'forty-five' for x in WORDS) else t0 + 1.0, w('Kaliningrad', t0) - .2, '45 YEARS LATE', size=150, glow=GOLD)
flag(w('Kaliningrad', t0) - .2, s['t1'] + .6, 'kaliningrad', 'ru', alpha=.6)

s = para('The nineties were hard'); t0 = s['t0']
M(t0 - .3, 20.5, 54.72, 2.6, 58, -6, d=2.0)
icon(w('Factories', t0) - .2, w('Russia', t0) - .2, 'factory', 'FACTORIES CLOSE', (20.51, 54.9), color=GREY)
date(w('special', t0) - .4, w('Amber', t0) - .3, '1996', 'SPECIAL ECONOMIC ZONE')
icon(w('cars', t0) - .4, w('Amber', t0) - .3, 'directions_car', 'CARS \u00b7 TVs', (21.3, 54.95), color=WHITE)
ta = w('Amber', t0)
photo('archive/amber.jpg', ta - .2, s['t1'] + .5, xy=(1460, 390), caption='BALTIC AMBER')
count(w('nine', ta) - .2, s['t1'] + .5, 90, '%', "OF THE WORLD'S AMBER", xy=(560, 330), size=160)
icon(ta, s['t1'] + .5, 'diamond', 'AMBER', (19.95, 54.92), color=GOLD)

# =====================================================================================  CH 7  SURROUNDED
card(7, 'PART SEVEN', 'SURROUNDED', '1999 \u2013 TODAY')
s = para('Then the map changed again'); t0 = s['t0']
M(t0 - .4, 19.0, 53.5, 18, 64, 0, d=2.2)
date(w('1999', t0) - .2, w('2004', t0) - .2, '1999', 'POLAND JOINS NATO')
flag(w('Poland', t0) - .1, s['t1'] + 14, 'poland', 'pl', alpha=.5)
date(w('2004', t0) - .1, w('Kaliningrad', w('Union', t0)) - .2, '2004', 'LITHUANIA: NATO + EU')
flag(w('Lithuania', w('2004', t0)) - .1, s['t1'] + 14, 'lithuania', 'lt', alpha=.5)
zone(w('European', w('2004', t0)) - .2, w('Kaliningrad', w('Union', t0)) - .2, 'eu', BLUE, alpha=.3, flash=.4, width=2)
s2 = s; t2 = w('Kaliningrad', w('Union', t0))
M(t2 - .3, 21.0, 54.7, 5, 60, -4, d=2.0)
zone(t2, s2['t1'] + .4, 'kaliningrad', RED, alpha=.62, flash=1.0)
S('inkline', w('surrounded', t2) - .2, s2['t1'] + .4, names=['kaliningrad'], draw=1.4, w=6, nib=False, fout=.5); X('marker', w('surrounded', t2) - .2)
ytitle(w('surrounded', t2) - .2, s2['t1'] + .5, 'RUSSIA,', 'SURROUNDED BY THE WEST', xy=(1380, 830), bsize=84)

s = para('Russia and the EU had to make a deal'); t0 = s['t0']
M(t0 - .3, 24.0, 54.8, 8, 62, 0, d=2.0)
date(w('transit', t0) - .3, s['t1'] + .3, '2003', 'TRANSIT DEAL')
route(w('train', t0) - .2, s['t1'] + .5, [KAL, [22.0, 54.75], [23.9, 54.9], C['vilnius'], [26.6, 54.4], C['minsk']], color=WHITE, width=6, draw=2.0)
icon(w('document', t0) - .3, s['t1'] + .5, 'description', 'TRANSIT DOCUMENT', (24.3, 55.9), color=GOLD)
icon(w('cannot', t0) - .2, s['t1'] + .5, 'block', "DON'T GET OFF", (24.0, 53.9), color=RED)

s = para('And the military never left'); t0 = s['t0']
M(t0 - .3, 21.5, 53.8, 10, 62, 0, d=2.0)
icon(w('Fleet', t0) - .3, s['t1'] + .3, 'anchor', 'BALTIC FLEET', (19.6, 54.95), color=WHITE)
date(w('2018', t0) - .2, s['t1'] + .3, '2018', 'ISKANDER')
icon(w('Iskander', t0) - .2, s['t1'] + .3, 'rocket_launch', 'ISKANDER MISSILES', (22.3, 54.0), color=RED)
tr_ = w('reach', t0)
arrow(tr_ - .3, s['t1'] + .5, KAL, C['warsaw'], bend=-.25)
arrow(tr_ + .1, s['t1'] + .5, KAL, C['vilnius'], bend=.25)
city('warsaw', w('Warsaw', tr_) - .1, s['t1'] + .5, 'WARSAW')
city('vilnius', w('Vilnius', tr_) - .1, s['t1'] + .5, 'VILNIUS')

s = para('Now look at this narrow strip'); t0 = s['t0']
M(t0 - .4, 23.0, 54.15, 3.2, 58, -4, d=2.4)
route(w('border', t0) - .2, s['t1'] + 9, D['lines']['suwalki'], color=RED, width=9, draw=1.4)
zone(w('Kaliningrad', t0) - .1, s['t1'] + 9, 'kaliningrad', RED, alpha=.5)
flag(w('Belarus', t0) - .1, s['t1'] + 9, 'belarus', 'by', alpha=.5)
measure(w('narrowest', t0) - .1, s['t1'] + 9, D['lines']['suwalki'][0], D['lines']['suwalki'][-1], '~65 KM', off=70, size=54)

s = para('This is the Suwałki Gap') if any(clean(x.get('text', '')).startswith('This is the Suwa') for x in SEGS) else para('This is the Suwa')
t0 = s['t0']
ytitle(t0 + .2, w('NATO', t0) - .2, 'THE', 'SUWA\u0141KI GAP', xy=(1450, 300), bsize=120)
city('suwalki', w('town', t0) - .8, w('NATO', t0), 'SUWA\u0141KI')
icon(w('dangerous', t0) - .5, w('If', w('dangerous', t0)) - .2, 'warning', 'NATO: DANGER ZONE', (23.6, 53.4), color=RED)
tif = w('If', w('dangerous', t0))
M(tif - .4, 23.5, 55.5, 12, 64, 0, d=2.0)
zone(w('Baltic', tif) - .2, s['t1'] + .6, 'baltics', GOLD, alpha=.55, flash=1.0)
S('xmark', w('closed', tif), s['t1'] + .6, lonlat=[23.1, 54.15], size=70); X('stamp', w('closed', tif))
red_says('So Kaliningrad could cut off the Baltics', mood='shock', pose='point', corner='right')
s = para('Two islands'); t0 = s['t0']
zone(t0, s['t1'] + .5, 'kaliningrad', RED, alpha=.55, flash=1.0)
zone(t0, s['t1'] + .5, 'baltics', GOLD, alpha=.5, flash=1.0)

s = para('In 2022, after Russia invaded Ukraine'); t0 = s['t0']
M(t0 - .3, 22.0, 55.3, 10, 62, 0, d=2.0)
date(t0, w('2023', t0) - .2, 'JUN 2022', 'SANCTIONS')
icon(w('stopping', t0) - .3, w('Moscow', t0), 'block', 'SANCTIONED GOODS STOPPED', (23.9, 55.2), color=RED)
route(w('Flights', t0) - .2, w('2023', t0) - .2, [[30.3, 59.9], [27.0, 59.6], [22.5, 58.5], [19.5, 56.8], [19.6, 55.2], KAL], color='#4fc3ff', width=5, draw=2.0)
icon(w('Flights', t0), w('2023', t0) - .2, 'flight', 'AROUND, OVER THE SEA', (19.0, 57.3), color='#4fc3ff')
t23 = w('2023', t0)
M(t23 - .3, 20.5, 54.72, 2.4, 58, -6, d=2.0)
date(t23 - .1, s['t1'] + .4, 'MAY 2023', 'A POLISH NAME')
flag(w('Poland*', t23) - .1, s['t1'] + .4, 'poland', 'pl', alpha=.45)
slam(s['t1'] - 1.6, s['t1'] + 1.2, 'KR\u00d3LEWIEC', size=160)

# =====================================================================================  CH 8  THE CITY THAT WAS REDRAWN
card(8, 'THE END', 'THE CITY THAT WAS REDRAWN', 'K\u00d6NIGSBERG \u2192 KALININGRAD')
s = para('So, why does Russia own a piece'); t0 = s['t0']
M(t0 - .4, 21.0, 54.0, 12, 64, 0, d=2.2)
zone(t0, s['t1'] + .5, 'kaliningrad', RED, alpha=.6)
date(w('1945', t0) - .2, w('people', t0) - .3, '1945', 'STALIN WANTED A PORT')
icon(w('port', t0) - .3, w('people', t0) - .3, 'anchor', 'WARM-WATER PORT', (19.6, 55.0), color=WHITE)
arrow(w('away', t0) - .2, w('1991', t0) - .2, KAL, (14.0, 53.0), bend=-.2)
arrow(w('new', w('away', t0)) - .1, w('1991', t0) - .2, (28.0, 54.5), KAL, bend=.2)
date(w('1991', t0) - .1, s['t1'] + .5, '1991', 'STRANDED')
flag(w('1991', t0), s['t1'] + .5, ['lithuania', 'belarus', 'latvia'], 'eu', alpha=.0) if False else None
zone(w('1991', t0), s['t1'] + .5, ['lithuania', 'belarus', 'latvia'], GREY, alpha=.5)

s = para('Today, the cathedral beside Kant'); t0 = s['t0']
M(t0 - .3, 20.51, 54.71, 1.4, 56, -8, d=2.0)
photo('archive/old_city.jpg', t0 + .2, w('House', t0) - .2, xy=(1460, 390), caption='THE CATHEDRAL ISLAND')
photo('archive/house_soviets.jpg', w('House', t0) - .1, w('students', t0) - .3, xy=(1460, 400), rot=-3, caption='HOUSE OF SOVIETS, TODAY')
person('portraits/kant.jpg', w('Kant', w('students', t0)) - .8, s['t1'] + .5, 'IMMANUEL KANT', 'BALTIC FEDERAL UNIVERSITY')
red_says('Same land. Different country.', mood='happy', pose='marker', corner='right')

s = para("That's Kaliningrad."); t0 = s['t0']
M(t0 - .3, 20.8, 54.4, 13, 64, 0, d=3.0)
zone(t0, s['t1'] + 6, 'kaliningrad', RED, alpha=.65, flash=1.0)
S('inkline', t0 + .3, s['t1'] + 6, names=['kaliningrad'], draw=1.8, w=6, nib=False, fout=.5); X('marker', t0 + .3)
ytitle(w('island', t0) - .5, s['t1'] + 1.0, 'AN ISLAND IN', 'THE MIDDLE OF EUROPE', xy=(960, 840), bsize=96)

s = para('And if you want to see how Russia got so big'); t0 = s['t0']
S('endcard', t0 - .2); X('whoosh_big', t0 - .2)

# =====================================================================================  keep map scenes off the cartoons
SKW = [(x['t'][0], x['t'][1]) for x in sc if x['type'] == 'skit']
OVER = ('zone2', 'zflag2', 'maptext', 'tpin', 'icon', 'carrow', 'route2', 'measure', 'inkline', 'xmark', 'title', 'nslam', 'count', 'rtag', 'photo', 'portrait', 'kb', 'mascot')
for x in list(sc):
    if x['type'] not in OVER or not isinstance(x['t'], list): continue
    for a_, b_ in SKW:
        if x['t'][0] < b_ and x['t'][1] > a_:
            if x['t'][0] >= a_ - .05:
                if x['t'][1] > b_ + 1.2: x['t'][0] = R2(b_ + .1)
                else: sc.remove(x)
            elif x['t'][1] > a_ + .05:
                x['t'][1] = R2(a_ + .3)
            break

# =====================================================================================  RED companion
def _ab(x): return (x['t'][0], x['t'][1]) if isinstance(x['t'], list) else (x['t'], x['t'])
BLOCK = ('skit', 'photo', 'portrait', 'kb', 'endcard', 'lower3', 'flash', 'mascot')
blk = []
for x in sc:
    if x['type'] in BLOCK or x['type'] == 'ccard':
        a_, b_ = _ab(x); blk.append((a_ - .8, b_ + .8))
intro = min(_ab(x)[1] for x in sc if x['type'] == 'mascot')
blk.append((0, intro + .8)); blk.append((DUR - 22, DUR + 1))
blk.sort(); free = []; cur = 0
for a_, b_ in blk:
    if a_ > cur: free.append((cur, a_))
    cur = max(cur, b_)
if cur < DUR: free.append((cur, DUR))
POSESEQ = ['point', 'marker', 'hold', 'write', 'wave', 'arms', 'raise', 'point', 'marker', 'shrug']
def _crowded(a_, b_, right):
    for x in sc:
        if x['type'] in ('title', 'nslam', 'count', 'maptext') and x.get('xy'):
            xa, xb = _ab(x)
            if xb > a_ and xa < b_ and x['xy'][1] > 600 and ((x['xy'][0] > 1150) if right else (x['xy'][0] < 770)):
                return True
    return False
n_c = 0; cov = 0.0; k_ = 0
for a_, b_ in free:
    if b_ - a_ < 6: continue
    k_ += 1
    if k_ % 3 == 0 and b_ - a_ < 40: continue
    if b_ - a_ > 40: a_ = a_ + (b_ - a_) * .35
    b_ = min(b_, a_ + 18)
    right = not _crowded(a_, b_, True) or _crowded(a_, b_, False)
    poses = []; t_ = a_; i_ = n_c * 3
    while t_ < b_:
        poses.append([R2(t_), POSESEQ[i_ % len(POSESEQ)]]); t_ += 6.5; i_ += 1
    S('mascot', a_, b_, corner='right' if right else 'left', k=.72, mood='happy', poses=poses)
    n_c += 1; cov += b_ - a_
print('RED companion segments', n_c, 'seconds', round(cov), 'of', round(DUR))

# =====================================================================================  music plan
cs = {i: chap(i) for i in range(1, 9)}
plan = {'music_db': -27, 'duck_db': 5, 'sfx_db': 0, 'fade_out': 5, 'sections': [
    {'track': 'music_epic', 'a': 0, 'b': cs[1] + 1, 'offset': 0, 'xf': 1.5, 'fade_in': .3},
    {'track': 'music_drive', 'a': cs[1] + .7, 'b': cs[3] + 1, 'offset': 0, 'xf': 1.5},
    {'track': 'music_epic', 'a': cs[3] + .7, 'b': cs[4] + 1, 'offset': 20, 'xf': 1.5},
    {'track': 'music_somber', 'a': cs[4] + .7, 'b': cs[6] + 1, 'offset': 0, 'xf': 1.5},
    {'track': 'music_drive', 'a': cs[6] + .7, 'b': cs[8] + 1, 'offset': 60, 'xf': 1.5},
    {'track': 'music_epic', 'a': cs[8] + .7, 'b': DUR, 'offset': 40, 'xf': 1.5}]}
json.dump(plan, open(HERE + '/music.json', 'w'), indent=1)

# =====================================================================================  write
for s_ in sc:
    if s_['type'] in ('zone2', 'zflag2', 'inkline', 'spot'):
        for n_ in s_['names']:
            assert n_ in D['zones'], f'missing zone {n_}'
MV.sort(key=lambda m: m['t'])
first = MV[0]
P['cam2'] = {'start': {k: first[k] for k in ('lon', 'lat', 'dist', 'pitch', 'head')}, 't0': 0, 'drift0': [0, 0, -.02, 0, .3], 'moves': MV[1:]}
P['camera'] = [[0, 20.5, 54.7, 80, 80, 0], [DUR, 20.5, 54.7, 80, 80, 0]]
P['scenes'] = sorted(sc, key=lambda s: s['t'][0] if isinstance(s['t'], list) else s['t'])
P['duration'] = DUR
P['lip'] = LIP
P['audio'] = {'vo': 'vo.wav', 'vo_start': 0.0, 'vo_gaps': [], 'events': [], 'auto_sfx': False}
P['flagImages'] = sorted({s['flag'] for s in sc if s.get('flag')})
_top = [x for x in P['scenes'] if x['type'] == 'rtag']
P['scenes'] = [x for x in P['scenes'] if x not in _top] + _top
json.dump(P, open(HERE + '/project.json', 'w'), indent=1)
json.dump(sorted(EV, key=lambda e: e['t']), open(B + '/sfx_events.json', 'w'))
print('scenes', len(sc), 'moves', len(MV), 'sfx', len(EV), 'duration', DUR)

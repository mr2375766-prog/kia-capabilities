"""REDRAWN "Red Ink" style test: hook 0-10.4 s of the Poland video in the channel's own look.
Graphite paper map (engine/scripts/redink_tex.py), borders drawn live in red ink by a pen, the country as a paper
cut-out that lifts and slides, the old border stays as a faint scar, a rubber-stamp date and the REDRAWN counter."""
import json, os, sys
VAR = sys.argv[1] if len(sys.argv) > 1 else 'light'          # light | dark
here0 = os.path.dirname(os.path.abspath(__file__))
here = here0 if VAR == 'light' else os.path.join(here0, '..', 'redink_' + VAR)
os.makedirs(here, exist_ok=True)
src = os.path.join(here0, '..', 'poland_10min')
P = json.load(open(src + '/project.json'))
WD = json.load(open(src + '/words.json'))


def W(word, n=1):
    k = 0
    for w in WD:
        if w['w'].strip('.,?!…').lower() == word.lower():
            k += 1
            if k == n:
                return w['t']
    raise KeyError(word)


C38, C45 = [22.72, 51.81], [19.40, 52.08]
INK = '#c1121f' if VAR == 'light' else '#ff3347'
DUR = 52.6
RGL = 'rgba(255,51,71,.6)'
y45, mv, na, ng, th = W('1945'), W('moved'), W('not', 1), W('not', 2), W('the', 1)
S = []


def add(type_, a, b, **k):
    d = {'type': type_, 't': [round(a, 3), round(b, 3)]}
    d.update(k)
    S.append(d)
    return d


# 1938 Poland: the pen draws the border, red hatching fills it
add('inkline', .45, DUR, names=['pl38'], draw=2.1, start=.12, ghostAt=mv - .1, w=4.4, nsize=78)
add('inkhatch', 2.2, mv + .05, names=['pl38'], dur=.7, fout=.12)
# "moved": the country lifts off as paper and slides west, the old line stays as a scar
add('paper', mv - .22, mv + 1.55, names=['pl38'], at=C38, off=[C45[0] - C38[0], C45[1] - C38[1]], mt=mv - .05, move=1.25, fin=.05, fout=.45)
# it lands as 1945 Poland; the pen re-traces the new border
add('paper', mv + 1.1, W('almost') + .25, names=['pl45'], at=C45, off=[0, 0], mt=-10, fin=.45, fout=.3)
add('inkline', mv + 1.15, W('almost') + .25, names=['pl45'], draw=1.0, start=.55, w=4.0, nsize=70)
# date stamp, counter
add('inkstamp', y45 - .05, na - .1, text='1945', sub='EUROPE', size=92, xy=[215, 150], rot=-6)
RC = add('rcount', .3, DUR, keys=[[.3, 0], [mv + 1.2, 1]])
# "Not its army. Not its government." pinned archive photos, crossed out in red ink
add('photo', na - .05, th - .05, img='army_1939.jpg', crop=[0, .12, 1, 1], xy=[700, 470], w=480, rot=-3, caption='ARMY', csize=38,
    xat=W('army') + .2, xcolor=INK, pin=True, **{'from': -170})
add('photo', ng - .05, th - .05, img='gov_exile.jpg', crop=[0, .2, 1, .97], xy=[1235, 470], w=330, rot=2.5, caption='GOVERNMENT', csize=34,
    xat=W('government') + .3, xcolor=INK, pin=True, **{'from': 170})
# "The country itself."
add('paperfx', 0, DUR + 1)
add('title', th - .1, W('almost') - .2, lines=[['THE COUNTRY', 78, '#ffffff', 900], ['ITSELF.', 132, INK, 900, RGL]], xy=[960, 858], stagger=.3, **{'from': 1.5})

# ======== 10-52 s: the rest of the hook in the Red Ink language ========
D = json.load(open(src + '/build/data.json'))
GR = '#33363d' if VAR == 'light' else '#d5d9df'          # graphite (second colour: never red)
al, cut, hw, bt, f0 = W('almost'), W('cut'), W('how'), W('but'), W('for')
WROCLAW, LWOW = [17.03, 51.11], [24.03, 49.84]
# B5 "Almost half of its land, in the east, was cut away": back to 1938, the pen cuts, the east tears off like paper
add('inkhatch', al - .15, hw - .25, names=['pl_kept'], dur=.4, fout=.3)
add('inkhatch', al - .15, cut + .05, names=['pl_lost'], dur=.4, fout=.05)
add('inkline', W('half') - .1, hw - .25, path=D['lines']['cut_east'], draw=1.7, w=4.6, nsize=70, fout=.3)
add('paper', cut - .1, hw - .25, names=['pl_lost'], at=[25.45, 51.95], off=[1.7, -.35], mt=cut, move=.8, tilt=5, fin=.08, fout=.3,
    paper='#d8d2c6' if VAR == 'light' else '#34363c', color=GR, wash=.06)
CE = D['lines']['cut_east']
add('ntext', cut + .45, W('new') + .3, text='SOVIET UNION', line=[CE[0], CE[-1]], off=64, size=50, fill='#e9ecf1', glow='rgba(190,198,210,.45)', stagger=.035)
# B6 "new land was added in the west"
add('inkline', W('new') - .1, hw - .25, names=['pl_gained'], draw=.9, w=4.2, nsize=64, start=.3, fout=.3)
add('inkhatch', W('new') + .35, hw - .25, names=['pl_gained'], dur=.6, fout=.3)
add('ntext', W('added') - .15, W('and', 1) + .3, text='ADDED', sub='NEW LAND', subColor='#ffffff', lonlat=[16.4, 52.6], size=86, glow=INK, stagger=.06)
# B7 "its centre slid about two hundred kilometres west": a drafting ruler and an ink arrow, odometer panel
add('ruler', W('centre') - .25, W('millions') + .1, **{'from': C38, 'to': C45}, delay=.45, dur=1.5)
add('roll', W('centre') - .25, W('millions') + .1, keys=[[W('centre') - .25, 0], [W('kilometres') + .1, 200]], rd=1.6, xy=[1860, 150], right=True,
    size=96, panel=True, label='KM WEST', accent=INK, enter='drop', lpos='bottom', skew=-.08)
# B8 "Millions of people were forced to follow it."
add('crowd', W('millions') - .15, W('breslau') + .1, size=44, gap=.15, speed=.55, groups=[
    {'color': INK, 'label': {'text': 'POLES', 'll': [24.2, 50.75]},
     'paths': [[LWOW, WROCLAW, .18], [[25.28, 54.69], [18.65, 54.35], -.12], [[23.83, 53.68], [15.2, 53.35], -.1]]},
    {'color': GR, 'delay': .3, 'label': {'text': 'GERMANS', 'll': [13.4, 52.25]},
     'paths': [[[17.3, 50.9], [13.6, 51.1], -.15], [[16.6, 54.1], [12.9, 53.7], .15], [[20.5, 53.8], [13.9, 52.7], .12]]}])
add('title', W('millions') - .05, W('breslau') - .35, lines=[['MILLIONS', 124, INK, 900, RGL], ['FORCED TO FOLLOW', 50, '#ffffff', 800]], xy=[960, 190], stagger=.35, **{'from': 1.4})
# B9 Breslau -> Wroclaw: the pen circles the city, the photo card flips its name
add('inkcircle', W('breslau') - .2, W('and', 2) + .15, lonlat=WROCLAW, r=62, draw=.5)
add('flapcard', W('breslau') - .15, W('and', 2) + .15, img='breslau_1900.jpg', crop=[0, .05, .85, .88], xy=[1420, 395], w=400, lonlat=WROCLAW, rot=2,
    old='BRESLAU', text='WROCŁAW', old2='GERMANY', text2='POLAND', tn=W('became') + .2, **{'from': 200})
# B10 Lwow -> Soviet Union -> Lviv, Ukraine
add('inkcircle', W('lvoof') - .2, hw - .2, lonlat=LWOW, r=62, draw=.5, seed=3)
add('citybadge', W('lvoof') - .15, hw - .15, lonlat=LWOW, off=[0, -150], r=46, size=58, ssize=36,
    states=[{'t': W('lvoof') - .15, 'flag': 'pl', 'sub': 'POLAND'}, {'t': W('soviet'), 'flag': 'su', 'sub': 'SOVIET UNION'}, {'t': W('lviv') - .05, 'flag': 'ua', 'sub': 'UKRAINE'}],
    names=[[W('lvoof') - .15, 'LWÓW'], [W('lviv'), 'LVIV']])
# B11 "How do you move an entire country?": the paper country lifts off the table and hangs there
add('paper', hw - .3, W('it', 2) + .3, names=['pl45'], at=C45, off=[-.4, .15], mt=W('move') - .1, move=1.6, fin=.3, fout=.35)
add('title', hw - .02, W('it', 2) + .1, lines=[['HOW DO YOU MOVE', 76, '#ffffff', 900], ['AN ENTIRE COUNTRY?', 112, INK, 900, RGL]], xy=[960, 520], stagger=W('an') - hw + .02, **{'from': 1.6})
# B12 three men (pinned photo) + B13 the 1919 line drawn by the pen
add('photo', W('it', 2), W('line') - .1, img='yalta_big3.jpg', crop=[.15, .31, .93, .95], xy=[600, 470], w=900, rot=-2.5, csize=34, pin=True,
    names=[['CHURCHILL', .17], ['ROOSEVELT', .5], ['STALIN', .83]], filter='grayscale(1) contrast(1.05)')
cz0 = W('line') - .15
add('inkline', cz0, bt + .3, path=D['lines']['curzon_bug'], draw=2.2, w=5, nsize=70, fout=.4)
add('leader', W('british') - .2, bt + .2, lonlat=[23.62, 51.55], text='CURZON LINE', sub='1919', subAt=W('1919'), ssize=44, size=58, h=150, dx=-60, bar=INK)
add('paper', W('line') - .4, bt + .3, names=['pl45'], at=C45, off=[0, 0], mt=-10, fin=.4, fout=.4)
# B14 "But this wasn't the first time Poland was redrawn": the pen redraws every old Poland; each leaves its scar; the counter races
b0 = W('first') - .1
MONT = [('pl38', 1938), ('pl1920', 1920), ('p1783', 1772), ('cw1600', 1600)]
for i, (z, yr) in enumerate(MONT):
    a = b0 + i * .5
    add('inkline', a, DUR, names=[z], draw=.42, w=4.2, nib=False, ghostAt=a + .5 if i < len(MONT) - 1 else f0 + .1, fout=.6)
RC['keys'] += [[b0 + i * .5 + .4, 2 + i] for i in range(len(MONT))]
add('roll', b0 - .3, f0 + .3, keys=[[b0 - .3, 1945]] + [[b0 + i * .5 + .05, yr] for i, (z, yr) in enumerate(MONT)], rd=.36, xy=[60, 150], left=True,
    size=96, panel=True, label='REDRAWN', accent=INK, enter='drop')
# B15 "For 123 years there was no independent Poland at all": three empires hatched in graphite, the name falls apart
for i, (z, ang, nm, ll) in enumerate((('p14_ru', -38, 'RUSSIA', [27.6, 53.6]), ('p14_de', 38, 'PRUSSIA', [17.2, 53.0]), ('p14_at', 90, 'AUSTRIA', [22.6, 49.8]))):
    add('inkhatch', f0 + .15 + i * .16, DUR, names=[z], color=GR, ang=ang, sp=10, alpha=.55, wash=.10, dur=.5, fout=.6)
    add('inkline', f0 + .15 + i * .16, DUR, names=[z], color=GR, draw=.5, w=2.6, nib=False, fout=.6)
    add('maptext', f0 + .45 + i * .16, DUR, text=nm, lonlat=ll, size=.42, color=GR, step=.03)
add('roll', f0 + .1, DUR, keys=[[f0 + .1, 0], [W('one') + 1.0, 123]], rd=1.1, xy=[1860, 165], right=True, size=120, panel=True,
    label='YEARS WITHOUT POLAND', lsize=30, accent=INK, enter='drop', skew=.06)
add('maptext', W('independent') - .1, DUR, text='POLAND', lonlat=[21.6, 52.2], size=1.3, color=INK, step=.06, out=W('at') + .05, ostep=.1, oorder=[3, 0, 5, 1, 4, 2])

LAYER = {'inkhatch': 0, 'inkline': 1, 'paper': 2, 'inkstamp': 3, 'paperfx': 3.5, 'ruler': 2.5, 'inkcircle': 1.5, 'crowd': 2, 'bartext': 4, 'title': 4, 'ntext': 3.2, 'flapcard': 4.2, 'citybadge': 4, 'maptext': 3, 'leader': 3, 'roll': 4, 'photo': 4, 'plate': 4, 'rcount': 5}
S.sort(key=lambda s: LAYER.get(s['type'], 2))
P['scenes'] = S
P['duration'] = DUR
P['grade'] = {'dim': 0.0, 'grey': 0.0, 'cloud': 0.0}
P['look'] = dict(P.get('look', {}), glit=0)
P['sea'] = '#d0d8db'
if VAR == 'dark':
    P['look'].update(dark=True, ink_blend='source-over', ink=INK, ink_glow=10, paper_cut='#2b2d33')
    P['sea'] = '#0e1116'
P['mblur'] = True
P['cam2'] = {'start': {'lon': 19.0, 'lat': 52.6, 'dist': 30, 'pitch': 72, 'head': -8},
             'moves': [{'t': 0.0, 'd': 2.4, 'lon': 21.0, 'lat': 52.0, 'dist': 16.5, 'pitch': 64, 'head': -10, 'zd': .06},
                       {'t': mv + 1.3, 'd': 1.4, 'lon': 20.2, 'lat': 52.1, 'dist': 15.0, 'pitch': 70, 'head': -3, 'zd': .06},
                       {'t': na + .1, 'd': 2.6, 'lon': 19.8, 'lat': 52.0, 'dist': 14.0, 'pitch': 66, 'head': 5, 'zd': .05},
                       {'t': th - .2, 'd': 3.4, 'lon': 19.4, 'lat': 51.9, 'dist': 12.2, 'pitch': 74, 'head': 2, 'zd': .05}],
             'punch': [[y45, .12], [mv + 1.2, .1], [th, .14]], 'shake': [], 'follow': []}
PL = json.load(open(src + '/project.json'))
inn = lambda t: 10.0 <= t < DUR
P['cam2']['moves'] += [m for m in PL['cam2']['moves'] if 9.5 <= m['t'] < DUR]
P['cam2']['shake'] = [x for x in PL['cam2']['shake'] if inn(x[0])]
P['cam2']['punch'] += [p for p in PL['cam2']['punch'] if inn(p[0])]
P['cam2']['follow'] = [f for f in PL['cam2']['follow'] if inn(f['a'])]
ev = [('quill', .5, -4), ('stamp', y45 - .02, -4), ('thud', y45, -8),
      ('paper', mv - .25, -5), ('slide', mv, -8), ('whoosh_soft', mv + .2, -10), ('thud', mv + 1.15, -9), ('quill', mv + 1.15, -7), ('tick', mv + 1.2, -6),
      ('shutter', na + .05, -9), ('swipe', W('army') + .2, -7), ('shutter', ng + .05, -9), ('swipe', W('government') + .3, -7),
      ('slam', th, -4), ('typing', th + .15, -11)]
EXTRA = [e for e in PL['audio']['events'] if inn(e['t']) and e['sfx'] not in ('crack', 'glitch')]
EXTRA += [{'sfx': n, 't': round(t, 3), 'gain': g, 'align': 'start'} for n, t, g in [('rip', W('cut') - .02, -3), ('quill', W('half') - .1, -6), ('quill', W('new') - .1, -8), ('quill', W('line') - .15, -6), ('marker', W('breslau') - .2, -9), ('marker', W('lvoof') - .2, -9), ('paper', W('move') - .3, -6)] + [('quill', W('first') - .1 + i * .5, -9) for i in range(4)] + [('tick', W('first') - .1 + i * .5 + .4, -7) for i in range(4)]]
P['audio'] = {'vo': 'vo.wav', 'vo_start': 0.0, 'vo_gaps': [], 'auto_sfx': False,
              'events': [{'sfx': n, 't': round(t, 3), 'gain': g, 'align': 'peak' if n.startswith('whoosh') else 'start'} for n, t, g in ev] + EXTRA,
              'vofx': [v for v in PL['audio']['vofx'] if inn(v['t'])] + [{'t': W('moved'), 'd': .55, 'fx': 'echo', 'gain': -2}, {'t': W('itself'), 'd': 1.2, 'fx': 'reverb', 'gain': -3}]}
json.dump(P, open(here + '/project.json', 'w'))
json.dump({'music_db': -12, 'duck_db': 7, 'sfx_db': 0, 'fade_out': 1.0,
           'sections': [{'track': 'music_somber', 'a': 0.0, 'b': W('how') + .4, 'offset': 3, 'fade_in': 0.2, 'xf': 1.0}, {'track': 'music_epic', 'a': W('how') - .5, 'b': DUR, 'offset': 8, 'fade_in': 0.5, 'xf': 0.25}]},
          open(here + '/music.json', 'w'), indent=1)
print('scenes', len(S), 'duration', DUR)

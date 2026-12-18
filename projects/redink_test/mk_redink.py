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
DUR = 10.4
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
add('paper', mv + 1.1, DUR, names=['pl45'], at=C45, off=[0, 0], mt=-10, fin=.45, fout=.3)
add('inkline', mv + 1.15, DUR, names=['pl45'], draw=1.0, start=.55, w=4.0, nsize=70)
# date stamp, counter
add('inkstamp', y45 - .05, na - .1, text='1945', sub='EUROPE', size=92, xy=[215, 150], rot=-6)
add('rcount', .3, DUR, keys=[[.3, 0], [mv + 1.2, 1]])
# "Not its army. Not its government." pinned archive photos, crossed out in red ink
add('photo', na - .05, th - .05, img='army_1939.jpg', crop=[0, .12, 1, 1], xy=[700, 470], w=480, rot=-3, caption='ARMY', csize=38,
    xat=W('army') + .2, xcolor=INK, pin=True, **{'from': -170})
add('photo', ng - .05, th - .05, img='gov_exile.jpg', crop=[0, .2, 1, .97], xy=[1235, 470], w=330, rot=2.5, caption='GOVERNMENT', csize=34,
    xat=W('government') + .3, xcolor=INK, pin=True, **{'from': 170})
# "The country itself."
add('paperfx', 0, DUR + 1)
add('plate', th - .1, DUR, text='THE COUNTRY ITSELF', label='WHAT MOVED', xy=[960, 880], size=84, accent='#e0303f')

LAYER = {'inkhatch': 0, 'inkline': 1, 'paper': 2, 'inkstamp': 3, 'paperfx': 3.5, 'photo': 4, 'plate': 4, 'rcount': 5}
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
ev = [('quill', .5, -4), ('stamp', y45 - .02, -4), ('thud', y45, -8),
      ('paper', mv - .25, -5), ('slide', mv, -8), ('whoosh_soft', mv + .2, -10), ('thud', mv + 1.15, -9), ('quill', mv + 1.15, -7), ('tick', mv + 1.2, -6),
      ('shutter', na + .05, -9), ('swipe', W('army') + .2, -7), ('shutter', ng + .05, -9), ('swipe', W('government') + .3, -7),
      ('slam', th, -4), ('typing', th + .15, -11)]
P['audio'] = {'vo': 'vo.wav', 'vo_start': 0.0, 'vo_gaps': [], 'auto_sfx': False,
              'events': [{'sfx': n, 't': round(t, 3), 'gain': g, 'align': 'peak' if n.startswith('whoosh') else 'start'} for n, t, g in ev],
              'vofx': [{'t': W('moved'), 'd': .55, 'fx': 'echo', 'gain': -2}, {'t': W('itself'), 'd': 1.2, 'fx': 'reverb', 'gain': -3}]}
json.dump(P, open(here + '/project.json', 'w'))
json.dump({'music_db': -12, 'duck_db': 7, 'sfx_db': 0, 'fade_out': 1.0,
           'sections': [{'track': 'music_somber', 'a': 0.0, 'b': DUR, 'offset': 3, 'fade_in': 0.2, 'xf': 1.0}]},
          open(here + '/music.json', 'w'), indent=1)
print('scenes', len(S), 'duration', DUR)

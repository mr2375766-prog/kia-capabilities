"""Hook timeline v3 (0:00-0:52) -> project.json scenes, camera, cue sheet and music plan.
Rebuilt 18 Dec 2026 after the user found the v2 hook boring (measured: motion p50 3.5, 27 % still seconds).
Every beat uses a technique from references/ANIMATION_LIBRARY.md (IDs in the comments) and changes something
every 0.7-1.5 s; the camera never holds. Times come from words.json (the voice). Facts: facts.md.
The v2 hook is kept as mk_hook_v2.py."""
import json, os
here = os.path.dirname(os.path.abspath(__file__))
P = json.load(open(here + '/project.json'))
WD = json.load(open(here + '/words.json'))
def W(word, n=1):
    """start time of the n-th occurrence of a word (punctuation ignored)"""
    k = 0
    for w in WD:
        if w['w'].strip('.,?!…').lower() == word.lower():
            k += 1
            if k == n: return w['t']
    raise KeyError(word)
def E(word, n=1):
    k = 0
    for w in WD:
        if w['w'].strip('.,?!…').lower() == word.lower():
            k += 1
            if k == n: return w['e']
    raise KeyError(word)
D = json.load(open(here + '/build/data.json'))
C38, C45 = [22.72, 51.81], [19.40, 52.08]        # area-weighted centres (zones_report.txt)
BOX = [14.0, 48.9, 28.7, 56.2]                    # one flag box for every Poland piece, so the stripes line up
WROCLAW, LWOW, WARSAW, WILNO = [17.03, 51.11], [24.03, 49.84], [21.01, 52.23], [25.28, 54.69]
OXBLOOD, GOLD, LGOLD = '#7d2621', '#d4af37', '#ffd21e'
FA = .78
END = W('but') + 1.2
S = []
QH = [[W('how') - .25, W('it', 2) + .35, 0]]   # the 1945 pieces step aside while the country slides out (B11)
def add(type_, a, b, **k):
    d = {'type': type_, 't': [round(a, 3), round(b, 3)] if b is not None else round(a, 3)}; d.update(k); S.append(d); return d

y45 = W('1945'); mv = W('moved')
# ---- B1 0-2.4  OPEN-1: clouds part while the camera dives; TXT-A the year flies in huge and settles top-left
add('clouds', 0, None, end=1.25)
# references (France / Reisen / Aerial): muted base map, so the highlighted country is the only strong colour
add('grade', 0, W('but') - .3, sat=.6, sepia=0, bright=.95, fade=.6)
add('roll', y45 - .15, W('not', 1) - .2, keys=[[y45 - .15, 1939], [y45 + .75, 1945]], rd=.8, xy=[60, 150], left=True, size=96, panel=True, label='WAR ENDS', accent='#8fd0ff')   # REDRAWN date panel (user liked it)
add('flash', y45, None, alpha=.35)
# 1938 Poland drops in as a flag (FILL-1)
add('zflag2', y45 + .1, mv + 1.4, names=['pl38'], flag='pl', box=BOX, alpha=FA, reveal='circle', dur=.9, fout=.5,
    alphaAt=[[mv - .1, mv + 1.4, 0]])
# ---- B2 "a country moved": FILL-6 the country itself slides west, then lands as the real 1945 border
add('ghost', W('country', 1) - .2, mv + 1.3, names=['pl38'], to=C45, flag='pl', alpha=.9, delay=mv - W('country', 1) + .2, move=.85)
add('zfill', mv + .3, END, names=['pl38'], alpha=0, edge='#dfe6ee', ew=3, glow=4, dash=[13, 9], fin=.4, fout=1.0)       # where it used to be
add('zflag2', mv + 1.25, W('almost') + .5, names=['pl45'], flag='pl', box=BOX, alpha=FA, reveal='fade', dur=.35, fout=.5)
add('zfill', mv + 1.25, W('almost') + .5, names=['pl45'], alpha=0, edge='#ffffff', ew=3, glow=16, fin=.3, fout=.5)
# ---- B3 "Not its army. Not its government."  ICON-1 + ICON-2: huge icons slam from the lens, each gets a neon X
na, ng = W('not', 1), W('not', 2)
add('photo', na - .05, W('the', 1) - .05, img='army_1939.jpg', crop=[0, .12, 1, 1], xy=[690, 500], w=520, rot=-3, caption='ARMY', csize=40, xat=W('army') + .2, **{'from': -170})
add('photo', ng - .05, W('the', 1) - .05, img='gov_exile.jpg', crop=[0, .2, 1, .97], xy=[1250, 500], w=360, rot=2.5, caption='GOVERNMENT', csize=36, xat=W('government') + .3, **{'from': 170})
add('vignette', na - .2, W('the', 1) + .2, strength=.55)
# ---- B4 "The country itself."  TXT-A neon line from big + white pulse on the new border + flash
add('plate', W('the', 1) - .1, W('almost') - .2, text='THE COUNTRY ITSELF', label='WHAT MOVED', xy=[960, 880], size=84, accent='#ff4655')   # REDRAWN plate, letters roll in
# ---- B5 "Almost half of its land, in the east, was cut away"  FILL-3 crack splits the pre-war country, the east turns Soviet
al, cut = W('almost'), W('cut')
add('zflag2', al - .1, cut + .02, names=['pl38'], flag='pl', box=BOX, alpha=FA, reveal='fade', dur=.4, fout=.01)
add('crack', W('half') - .1, END - .6, path=D['lines']['cut_east'], draw=1.6, amp=5, w=3.5, color='#bfe3ff', fout=.6)
add('zflag2', cut, END, names=['pl_kept'], flag='pl', box=BOX, alpha=FA, reveal='cut', edge=None, fout=1.0, alphaAt=QH)
add('zflag2', cut, END, names=['pl_lost'], flag='pl', box=BOX, alpha=FA, reveal='cut', edge=None, fout=1.0, alphaAt=QH,
    to={'t': cut + .05, 'color': OXBLOOD, 'dur': .7, 'alpha': .85})
add('bartext', cut + .25, W('new') + .1, text='SOVIET UNION', lonlat=[24.55, 51.7], rot=-83, size=42, accent='#c9433b')   # written along the new border (Reisen style)
add('flash', cut, None, alpha=.25)
# ---- B6 "new land was added in the west"  FILL-1 glossy sweep + ICON-1 plus badge
add('zflag2', W('new') + .05, END, names=['pl_gained'], flag='pl', box=BOX, alpha=FA, reveal='wipe', **{'from': 'east'}, dur=1.0, edge=None, fout=1.0, alphaAt=QH)
add('zfill', W('new') + .6, W('and', 1) + .4, names=['pl_gained'], alpha=0, edge='#ffffff', ew=3, glow=18, fin=.3, fout=.4)
add('bartext', W('added') - .15, W('and', 1) + .3, text='ADDED', label='NEW LAND', lonlat=[16.4, 52.5], size=52, accent='#2fbf6a', dir=-1)
add('zfill', W('west', 1) - .2, W('but') - .25, names=['pl45'], alpha=0, edge='#ffffff', ew=2.5, glow=6, fin=.5, fout=.05)
# ---- B7 "its centre slid about two hundred kilometres west"  TXT-C fast counter riding the moving dot
add('shift', W('centre') - .2, W('millions') + .2, **{'from': C38, 'to': C45}, move=1.3, mdelay=.25, label='', color='#7fdcff')
add('roll', W('centre') - .25, W('millions') + .1, keys=[[W('centre') - .25, 0], [W('kilometres') + .1, 200]], rd=1.6, xy=[1860, 150], right=True, size=96, panel=True, label='KM WEST', accent='#7fdcff', enter='drop', lpos='bottom', skew=-.08)
# ---- B8 "Millions of people were forced to follow it."  ICON-4 flows of people, TXT-A word
add('crowd', W('millions') - .15, W('breslau') + .1, size=44, gap=.15, speed=.55, groups=[
    {'color': '#ff5a66', 'label': {'text': 'POLES', 'll': [24.2, 50.75]},
     'paths': [[LWOW, WROCLAW, .18], [WILNO, [18.65, 54.35], -.12], [[23.83, 53.68], [15.2, 53.35], -.1]]},
    {'color': '#eef1f5', 'delay': .3, 'label': {'text': 'GERMANS', 'll': [13.4, 52.25]},
     'paths': [[[17.3, 50.9], [13.6, 51.1], -.15], [[16.6, 54.1], [12.9, 53.7], .15], [[20.5, 53.8], [13.9, 52.7], .12]]}])
add('bartext', W('millions') - .05, W('breslau') - .35, text='MILLIONS OF PEOPLE', label='FORCED TO FOLLOW', xy=[960, 175], size=64, accent='#ff5a66')
# ---- B9 Breslau -> Wroclaw: whip dive, city area glows, photo card flips its name
add('gfill', W('breslau') - .1, W('and', 2) + .1, names=['city_wroclaw'], color='#7fdcff', alpha=.75, dur=.6, fout=.3, edge='#ffffff', glow=16)
add('flapcard', W('breslau') - .15, W('and', 2) + .15, img='breslau_1900.jpg', crop=[0, .05, .85, .88], xy=[1420, 395], w=400, lonlat=WROCLAW, rot=2,
    old='BRESLAU', text='WROCŁAW', old2='GERMANY', text2='POLAND', tn=W('became') + .2, **{'from': 200})
# ---- B10 Lwow -> Soviet Union -> Lviv, Ukraine: whip east; the land under the city changes colour with each owner (FILL-2)
add('gfill', W('lvoof') - .1, W('how') - .2, names=['city_lviv'], color='#7fdcff', alpha=.8, dur=.5, fout=.3, edge='#ffffff', glow=14)
add('gfill', W('soviet') - .1, W('today') + .2, names=['pl_lost'], color=OXBLOOD, alpha=.55, dur=.9, seed=LWOW, fout=.4, edge=None)
add('zflag2', W('today') - .05, W('how') - .2, names=['c_ukraine'], flag='ua', alpha=.72, reveal='circle', dur=1.0, centre=LWOW, edge='#ffffff', fout=.4)
add('citybadge', W('lvoof') - .15, W('how') - .15, lonlat=LWOW, off=[0, -140], r=46, size=60, ssize=38,
    states=[{'t': W('lvoof') - .15, 'flag': 'pl', 'sub': 'POLAND'}, {'t': W('soviet'), 'flag': 'su', 'sub': 'SOVIET UNION'}, {'t': W('lviv') - .05, 'flag': 'ua', 'sub': 'UKRAINE'}],
    names=[[W('lvoof') - .15, 'LWÓW'], [W('lviv'), 'LVIV']])
# ---- B11 "How do you move an entire country?"  the country itself lifts out of its border and slides west (FILL-6),
#      the question rises letter by letter out of the empty map inside the old outline (TXT-F, 3D map letters)
hw, mvw = W('how'), W('move')
add('spot', hw - .1, W('it', 2) + .1, names=['pl45'], dark=.5, color='#ffffff')
add('ghost', hw - .1, W('it', 2) + .25, names=['pl45'], to=[C45[0] - 9.0, C45[1] + .3], flag='pl', alpha=.85, delay=mvw - hw + .05, move=1.1)
add('zfill', hw - .1, W('it', 2) + .3, names=['pl45'], alpha=0, edge='#ffffff', ew=3, glow=10, dash=[14, 10], fin=.3, fout=.3)
add('maptext', hw - .02, W('it', 2) + .1, text='HOW DO YOU MOVE', lonlat=[19.9, 52.75], size=.42, color='#ffffff', step=.035, ls=.08)
add('maptext', W('an'), W('it', 2) + .1, text='AN ENTIRE COUNTRY?', lonlat=[19.9, 51.85], size=.6, color='#ffffff', glow='#ff2e45', step=.04, ls=.05)
# ---- B12 three men + B13 the 1919 line (CAM-C follows its head)
add('photo', W('it', 2), W('line') - .1, img='yalta_big3.jpg', crop=[.15, .31, .93, .95], xy=[600, 470], w=920, rot=-2.5, csize=36,
    names=[['CHURCHILL', .17], ['ROOSEVELT', .5], ['STALIN', .83]], filter='saturate(.75) contrast(1.05)')
cz0 = W('line') - .15
add('pline', cz0, END, line='curzon_bug', draw=2.2, width=6, color='#7fdcff', glow=10, casing=.65, cw=5, fout=1.0)
add('leader', W('british') - .2, W('but') + .2, lonlat=[23.62, 51.55], text='CURZON LINE', sub='1919', subAt=W('1919'), ssize=46, size=62, h=150, dx=-60, bar='#7fdcff')
# ---- B14 "But this wasn't the first time Poland was redrawn"  montage: history rewinds through Poland's borders (one shape per 0.4 s)
b0 = W('first') - .1
MONT = [('pl38', 1938), ('pl1920', 1920), ('p1783', 1772), ('cw1600', 1600)]
add('grade', W('but') - .3, 60, sat=.5, sepia=.3, bright=.8, fade=1.0)
for i, (z, yr) in enumerate(MONT):
    a = b0 + i * .42
    add('zfill', a, a + .5 if i < len(MONT) - 1 else W('for') + .1, names=[z], alpha=.35, color='#c4283b', edge='#ffffff', ew=3, glow=16, fin=.06, fout=.12)
add('roll', b0 - .3, W('for') + .3, keys=[[b0 - .3, 1945]] + [[b0 + i * .42 + .05, yr] for i, (z, yr) in enumerate(MONT)], rd=.32, xy=[60, 150], left=True,
    size=96, panel=True, label='REDRAWN', accent='#ff4655', enter='drop')
# ---- B15 "For 123 years there was no independent Poland at all"  FILL-5 the three empires pop in one by one, counter, name falls apart
f0 = W('for')
# old Commonwealth land (hb 1715) split by the 1914 empire borders (CShapes), zones_hook.py
for i, (z, col, nm, ll) in enumerate((('p14_ru', '#2f6db5', 'RUSSIA', [27.6, 53.6]), ('p14_de', '#8a6bd1', 'PRUSSIA', [17.2, 53.0]), ('p14_at', '#d9a21b', 'AUSTRIA', [22.6, 49.8]))):
    add('gfill', f0 + .15 + i * .14, 52.0, names=[z], color=col, alpha=.62, dur=.7, fout=.6)
    add('maptext', f0 + .45 + i * .14, 52.0, text=nm, lonlat=ll, size=.42, color='#f2efe6', step=.03)
add('roll', f0 + .1, 52.0, keys=[[f0 + .1, 0], [W('one') + 1.0, 123]], rd=1.1, xy=[1860, 165], right=True, size=120, panel=True, label='YEARS WITHOUT POLAND', lsize=30, accent='#ff2e45', enter='drop', skew=.06)
add('maptext', W('independent') - .1, 52.0, text='POLAND', lonlat=[21.6, 52.2], size=1.3, color='#efe9da', step=.06, out=W('at') + .05, ostep=.1, oorder=[3, 0, 5, 1, 4, 2])
add('flash', W('at'), None, alpha=.3)

LAYER = {'gfill': 0, 'zflag2': 0, 'zfill': 0, 'ghost': .5, 'crack': 1, 'shift': 1, 'crowd': 1, 'spot': .8, 'vignette': .9,
         'ntext': 2, 'icon': 2, 'xmark': 2.2, 'citybadge': 2, 'maptext': 2, 'title': 2, 'leader': 2, 'count': 2, 'roll': 2.5, 'plate': 2.5, 'bartext': 2, 'photo': 3, 'flapcard': 3, 'flash': 4, 'clouds': 5}
S.sort(key=lambda s: LAYER.get(s['type'], 0))
P['scenes'] = S

# ---------- camera: never holds (drift zd .08), whip moves 0.7-0.9 s, punch on every slam, follow the crack and the 1919 line ----------
P['cam2'] = {'start': {'lon': 18.6, 'lat': 52.6, 'dist': 42, 'pitch': 62, 'head': -18},
  'moves': [
    {'t': 0.0, 'd': 1.6, 'lon': 20.6, 'lat': 51.8, 'dist': 15.5, 'pitch': 52, 'head': -16, 'zd': .07},                   # OPEN-1 dive through the clouds
    {'t': mv - .45, 'd': 1.3, 'lon': 20.9, 'lat': 52.0, 'dist': 12.0, 'pitch': 72, 'head': -4, 'zd': .06},               # push in: the slide fills the frame
    {'t': na - .3, 'd': .9, 'lon': 19.6, 'lat': 52.0, 'dist': 13.5, 'pitch': 60, 'head': 6, 'zd': .08},                  # push in for the icons
    {'t': al - .55, 'd': .8, 'lon': 22.4, 'lat': 52.3, 'dist': 13.0, 'pitch': 80, 'head': 0, 'zd': .06},                 # CAM-B whip to top-down
    {'t': W('new') - .35, 'd': .8, 'lon': 17.6, 'lat': 52.4, 'dist': 11.5, 'pitch': 64, 'head': -12, 'zd': .08},         # CAM-B whip west
    {'t': W('and', 1) - .4, 'd': .9, 'lon': 20.8, 'lat': 52.2, 'dist': 12.0, 'pitch': 84, 'head': 0, 'zd': .07},         # top-down for the centre shift
    {'t': W('millions') - .3, 'd': 2.4, 'lon': 19.2, 'lat': 52.4, 'dist': 13.5, 'pitch': 58, 'head': 14, 'zd': .06},     # moving oblique along the flows
    {'t': W('breslau') - .7, 'd': .8, 'lon': WROCLAW[0], 'lat': WROCLAW[1] + .3, 'dist': 6.0, 'pitch': 52, 'head': -32},  # whip dive to Wroclaw
    {'t': W('breslau') + .25, 'd': 3.2, 'head': 30, 'pd': .004},                                                          # CAM orbit
    {'t': W('lvoof') - .5, 'd': .9, 'lon': LWOW[0], 'lat': LWOW[1] + .35, 'dist': 6.5, 'pitch': 60, 'head': 10},          # whip east
    {'t': W('today') - .2, 'd': 1.6, 'lon': 25.0, 'lat': 49.8, 'dist': 9.0, 'pitch': 62, 'head': 2, 'zd': .07},         # pull out: Ukraine fills
    {'t': W('how') - .5, 'd': .9, 'lon': 19.6, 'lat': 52.2, 'dist': 12.5, 'pitch': 82, 'head': 0, 'zd': .08},            # wide for the question
    {'t': W('it', 2) + .1, 'd': 1.5, 'lon': 23.5, 'lat': 52.0, 'dist': 8.0, 'pitch': 58, 'head': -16, 'zd': .06},        # toward the eastern border
    {'t': W('but') - .4, 'd': .9, 'lon': 23.5, 'lat': 54.0, 'dist': 27, 'pitch': 82, 'head': -4, 'zd': .07},             # wide: room for the old borders
    {'t': W('for') - .2, 'd': 1.4, 'lon': 23.4, 'lat': 52.8, 'dist': 24, 'pitch': 78, 'head': 2, 'zd': .07},
  ],
  'punch': [[y45, .25], [na, .14], [ng, .14], [W('itself') - .05, .24], [cut, .18], [W('added'), .12], [W('kilometres'), .12],
            [W('became') + .2, .1], [W('soviet'), .1], [W('how'), .18], [W('three'), .12], [W('at'), .2]],
  'shake': [[cut, .035]],
  'follow': [{'a': W('half') - .1, 'b': cut + .5, 't0': W('half') - .1, 'dur': 1.6, 'lead': .02, 'path': D['lines']['cut_east'][::2]},
             {'a': cz0, 'b': cz0 + 2.9, 't0': cz0, 'dur': 2.2, 'lead': .02, 'path': D['lines']['curzon_bug'][::4]}]}

# ---------- cue sheet: one sound per change (library §0.6) ----------
ev = [('whoosh_big', .55, -6), ('boom', y45, -4), ('rumble', mv + .2, -4), ('whoosh_soft', mv + .3, -8),
      ('whoosh_fast', na - .1, -7), ('shutter', na + .05, -9), ('swipe', W('army') + .2, -7), ('thud', W('army') + .36, -7),
      ('whoosh_fast', ng - .1, -7), ('shutter', ng + .05, -9), ('swipe', W('government') + .3, -7), ('thud', W('government') + .46, -6),
      ('slam', W('the', 1), -3), ('typing', W('the', 1) + .15, -11), ('whoosh_fast', al - .2, -6), ('crack', W('half') - .05, -4), ('hit', cut, -2),
      ('whoosh_fast', W('new') - .1, -6), ('revswell', W('new'), -8), ('swipe', W('added') - .15, -8),
      ('whoosh_soft', W('and', 1) - .2, -8), ('slide', W('centre') + .1, -7), ('tick', W('kilometres'), -6),
      ('train', W('millions') - .1, -12), ('swipe', W('millions') - .05, -9), ('whoosh_fast', W('breslau') - .25, -4), ('shutter', W('breslau') + .05, -8), ('typing', W('became') + .2, -8),
      ('whoosh_big', W('lvoof') - .1, -6), ('pop', W('soviet'), -8), ('pop', W('lviv') - .05, -8),
      ('whoosh_fast', W('how') - .3, -6), ('hit', W('how'), -5), ('rumble', W('move') + .1, -5), ('slide', W('move') + .15, -7), ('shutter', W('it', 2), -6), ('marker', cz0, -5),
      ('riser', W('but') - .2, -7), ('revswell', b0, -8)] + \
     [('stamp', b0 + i * .42 + .05, -11) for i in range(len(MONT))] + \
     [('thud', f0 + .15 + i * .14, -8) for i in range(3)] + [('boom', W('at'), -1)]
P['audio'] = {'vo': 'vo.wav', 'vo_start': 0.0, 'vo_gaps': [], 'auto_sfx': False,
              'events': [{'sfx': n, 't': round(t, 3), 'gain': g, 'align': 'peak' if n.startswith('whoosh') or n == 'riser' else 'start'} for n, t, g in ev]}
# voice effects on a few key words only (mix2.py audio.vofx); the narration stays dry everywhere else
P['audio']['vofx'] = [
    {'t': W('moved'), 'd': .55, 'fx': 'echo', 'gain': -2},                     # "a country moved" ... moved ... moved
    {'t': W('itself'), 'd': .6, 'fx': 'reverb', 'gain': -1},                   # the country itself
    {'t': W('cut') - .02, 'd': .7, 'fx': 'echo', 'gain': -4},                  # cut away
    {'t': W('how'), 'd': .55, 'fx': 'reverse', 'gain': -1},                    # swell into the question
    {'t': W('country', 3) if False else W('entire'), 'd': 1.05, 'fx': 'reverb', 'gain': -2},
    {'t': W('line') - .02, 'd': 2.4, 'fx': 'radio', 'gain': 0},                # the 1919 line: archive / broadcast voice
    {'t': W('redrawn') - .02, 'd': .62, 'fx': 'echo', 'gain': -1},
    {'t': W('one'), 'd': 1.6, 'fx': 'sub', 'gain': -3},                        # one hundred and twenty-three years
    {'t': W('at') - .02, 'd': .6, 'fx': 'reverb', 'gain': 0},                  # ... at all.
]
P['duration'] = 52.0
P['mblur'] = True
json.dump(P, open(here + '/project.json', 'w'), indent=1)
music = {'music_db': -12, 'duck_db': 7, 'sfx_db': 0, 'fade_out': 1.0,
         'sections': [{'track': 'music_somber', 'a': 0.0, 'b': W('how') + .4, 'offset': 3, 'fade_in': 0.2, 'xf': 1.0},
                      {'track': 'music_epic', 'a': W('how') - .5, 'b': E('all') + .15, 'offset': 8, 'fade_in': 0.5, 'xf': 0.25}]}
json.dump(music, open(here + '/music.json', 'w'), indent=1)
print('scenes', len(S), 'moves', len(P['cam2']['moves']), 'sounds', len(ev), 'question at', W('how'), 'end', E('all'))

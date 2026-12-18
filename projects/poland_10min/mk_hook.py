"""Hook timeline (0:00-0:52) -> project.json scenes, camera, cue sheet and music plan.
Every time comes from words.json (the voice), so picture and narration stay locked together.
Presets: references/STYLE_GUIDE_V2.md.  Facts: facts.md.  Zones/lines: zones.py (CShapes 2.0 + Natural Earth)."""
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
# fills step back while the camera is close on a city or a line, so the place itself stays readable
CLOSE = [[W('millions') - .2, W('breslau') - .9, .55], [W('breslau') - .9, W('and', 2) + .1, .1], [W('lvoof') - .5, W('how') - .4, .1], [W('it', 2) + .3, W('but') - .3, .45]]
C38, C45 = [22.72, 51.81], [19.40, 52.08]        # area-weighted centres (zones_report.txt)
BOX = [14.0, 48.9, 28.7, 56.2]                    # one flag box for every Poland piece, so the stripes line up
WROCLAW, LWOW, WARSAW, WILNO, KRAKOW = [17.03, 51.11], [24.03, 49.84], [21.01, 52.23], [25.28, 54.69], [19.94, 50.06]
OXBLOOD, GOLD = '#7d2621', '#d4af37'
FA = .74                                          # flag opacity: terrain stays visible
END = 47.3                                        # the map empties after "For one hundred and twenty-three years"
S = []
# 1. Poland 1938 in its flag (MAP-2), year tag (TXT-4)
S.append({'type': 'zflag2', 'names': ['pl38'], 'flag': 'pl', 'box': BOX, 'alpha': FA, 't': [W('1945') + .05, W('cut') - .001], 'reveal': 'circle', 'dur': 1.1, 'fout': .01})
S.append({'type': 'ytag', 'text': '1938', 'to': {'t': W('added'), 'text': '1945'}, 't': [W('1945') + .4, W('But') - .1], 'yeartag': True})
# 2. "Not its army. Not its government." - cities blink, no labels
S.append({'type': 'network', 'points': [WARSAW, KRAKOW, LWOW, WILNO], 'hub': 0, 'lines': False, 'color': '#ffffff', 'r': 7, 'step': .35, 't': [W('not') - .1, W('the', 1) + .3]})
# 3. TXT-1 key slam
S.append({'type': 'nslam', 'text': 'THE COUNTRY ITSELF', 'size': 116, 'xy': [960, 880], 'glow': 'rgba(255,255,255,.18)', 'from': 2.2, 't': [W('the', 1), W('almost') - .2]})
# 4. MAP-4: the cut. new eastern border draws north -> south, the 1938 piece splits, the east takes the Soviet colour, MAP-5 gold ghost stays
cut = W('cut')
S.append({'type': 'pline', 'line': 'cut_east', 't': [W('east') - .3, W('west', 1) + .8], 'draw': .95, 'width': 4, 'color': '#ffffff', 'glow': 8, 'casing': .65, 'cw': 5})
S.append({'type': 'zflag2', 'names': ['pl_kept'], 'flag': 'pl', 'box': BOX, 'alpha': FA, 't': [cut, END], 'reveal': 'cut', 'edge': None, 'fout': 1.0, 'alphaAt': CLOSE})
S.append({'type': 'zflag2', 'names': ['pl_lost'], 'flag': 'pl', 'box': BOX, 'alpha': FA, 't': [cut, END], 'reveal': 'cut', 'edge': None, 'fout': 1.0, 'alphaAt': CLOSE,
          'to': {'t': cut + .05, 'color': OXBLOOD, 'dur': .9, 'alpha': .82}})
S.append({'type': 'zfill', 'names': ['pl38'], 'alpha': 0, 'edge': GOLD, 'ew': 3, 'glow': 4, 'dash': [13, 9], 't': [cut + .4, END], 'fin': .6, 'fout': 1.0})
S.append({'type': 'maptext', 'text': 'SOVIET UNION', 'lonlat': [27.3, 52.9], 'size': .44, 'color': '#f4e3e0', 't': [cut + .5, W('centre') - .3], 'step': .03})
# 5. the west is added: former German land fills from the old border westwards
S.append({'type': 'zflag2', 'names': ['pl_gained'], 'flag': 'pl', 'box': BOX, 'alpha': FA, 'alphaAt': CLOSE, 't': [W('new') + .1, END], 'reveal': 'wipe', 'from': 'east', 'dur': 1.5, 'edge': None, 'fout': 1.0})
S.append({'type': 'zfill', 'names': ['pl45'], 'alpha': 0, 'edge': '#ffffff', 'ew': 2.5, 'glow': 6, 't': [W('west', 1) - .2, END], 'fin': .5, 'fout': 1.0})
# 6. MAP-7 centre shift + counter (TXT-5 family): 230 km measured, shown as "200+ KM" to match "about two hundred kilometres"
S.append({'type': 'shift', 'from': C38, 'to': C45, 't': [W('centre') - .2, W('millions') + .3], 'move': 1.4, 'mdelay': .2, 'label': '{n}+ KM',
          'countMove': 200, 'size': 72, 'lift': 80})
# 7. MAP-6 people flows (no numbers on screen: estimates differ, facts.md F)
S.append({'type': 'flow', 't': [W('millions') - .1, W('breslau') + .2], 'color': '#ffd21e', 'width': 5, 'step': .22, 'draw': 1.2,
          'paths': [[LWOW, WROCLAW, .18], [WILNO, [18.65, 54.35], -.12], [[23.83, 53.68], [15.2, 53.35], -.1]]})
S.append({'type': 'flow', 't': [W('millions') + .3, W('breslau') + .2], 'color': '#e8ecf2', 'width': 5, 'step': .22, 'draw': 1.2,
          'paths': [[[17.3, 50.9], [13.6, 51.1], -.15], [[16.6, 54.1], [12.9, 53.7], .15], [[20.5, 53.8], [13.9, 52.7], .12]]})
# 8./9. TXT-7 renames
S.append({'type': 'rename', 'lonlat': WROCLAW, 'old': 'BRESLAU', 'strike': W('became'), 'tn': W('vrotswaf'), 'text': 'WROCŁAW',
          't': [W('breslau') - .1, W('and', 2) + .2], 'off': [70, -190]})
S.append({'type': 'mapswap', 'lonlat': LWOW, 'old': 'LWÓW', 'tn': W('lviv'), 'text': 'LVIV', 'sub': 'UKRAINE, TODAY', 'size': .3, 'ssize': .22,
          't': [W('lvoof') + .1, W('how') - .1]})
# 10. TXT-8 question over the wide top-down view
S.append({'type': 'title', 'lines': [['HOW DO YOU MOVE', 92, '#ffffff'], ['A COUNTRY?', 112, 'gold']], 'xy': [960, 190], 't': [W('how'), W('it', 2) - .1], 'from': .5, 'stagger': .2})
# 11. Yalta photo (public domain, US Army Signal Corps) + the Curzon line along the Bug (MAP-1, camera tracks its head: CAM-5)
S.append({'type': 'photo', 'img': 'yalta_big3.jpg', 'crop': [.15, .31, .93, .95], 'xy': [560, 500], 'w': 760, 'rot': -2.5, 'caption': 'YALTA, FEBRUARY 1945', 'csize': 40,
          'filter': 'saturate(.75) contrast(1.05)', 't': [W('it', 2), W('line') - .1]})
cz0 = W('line') - .15
S.append({'type': 'pline', 'line': 'curzon_bug', 't': [cz0, END], 'draw': 2.4, 'width': 6, 'color': '#ffd21e', 'glow': 10, 'casing': .65, 'cw': 5, 'fout': 1.0})
S.append({'type': 'leader', 'lonlat': [23.62, 51.55], 'text': 'CURZON LINE', 'sub': '1919', 'ssize': 46, 'size': 62, 'h': 150, 'dx': -60, 't': [W('british') - .2, W('but') + .2]})
# 12./13. TRN-2 time jump: period grade, the map empties, counter
S.append({'type': 'grade', 't': [W('but') - .3, 60], 'sat': .5, 'sepia': .3, 'bright': .8, 'fade': 1.2})
S.append({'type': 'count', 'count': {'from': 0, 'to': 123, 't': W('one'), 'dur': 1.0}, 'raw': True, 'size': 190, 'label': 'YEARS  ·  1795 – 1918', 'lsize': 52,
          'xy': [960, 500], 't': [W('for') - .05, 52.0]})
LAYER = {'ytag': 2, 'nslam': 2, 'rename': 2, 'mapswap': 2, 'maptext': 2, 'title': 2, 'leader': 2, 'count': 2, 'photo': 3, 'shift': 1, 'flow': 1, 'network': 1}
S.sort(key=lambda s: LAYER.get(s['type'], 0))          # draw order: map fills, then lines and markers, then text and photos on top
P['scenes'] = S

# ---------- camera (cam2): low glide, push-in, pull-out, top-down, orbit, fly-to, line tracking, pull-out ----------
P['cam2'] = {'start': {'lon': 14.6, 'lat': 51.0, 'dist': 12.5, 'pitch': 38, 'head': -34},
  'moves': [
    {'t': 0.0, 'd': 5.4, 'lon': 18.2, 'lat': 51.4, 'dist': 15.0, 'pitch': 43, 'head': -24},                     # CAM-3 low glide over Germany to Poland
    {'t': W('almost') - .9, 'd': 1.3, 'lon': 21.4, 'lat': 52.3, 'dist': 13.5, 'pitch': 70, 'head': -8, 'zd': .015, 'pd': .006},          # CAM-7 pull out to the whole 1938 country
    {'t': W('centre') - .9, 'd': 1.1, 'lon': 21.0, 'lat': 52.2, 'dist': 11.5, 'pitch': 82, 'head': 0},           # CAM-1 top-down for the centre shift
    {'t': W('millions') - .2, 'd': 1.4, 'lon': 19.8, 'lat': 52.5, 'dist': 14, 'pitch': 64, 'head': 12},          # calm oblique for the flows
    {'t': W('breslau') - .8, 'd': 1.2, 'lon': WROCLAW[0], 'lat': WROCLAW[1] + .3, 'dist': 6.0, 'pitch': 52, 'head': -32},  # dive to Wroclaw
    {'t': W('breslau') + .45, 'd': 3.4, 'head': 28, 'pd': 0.004},                                                # CAM-4 orbit
    {'t': W('lvoof') - .45, 'd': 1.5, 'lon': LWOW[0], 'lat': LWOW[1] + .35, 'dist': 6.5, 'pitch': 60, 'head': 10},  # TRN-1 fly-to Lviv
    {'t': W('how') - .6, 'd': 1.2, 'lon': 21.0, 'lat': 52.1, 'dist': 15, 'pitch': 84, 'head': 0},               # CAM-1 wide for the question
    {'t': W('it', 2) + .2, 'd': 1.6, 'lon': 23.5, 'lat': 52.0, 'dist': 8.0, 'pitch': 58, 'head': -16},           # toward the eastern border
    {'t': W('but') - .4, 'd': 1.8, 'lon': 20.6, 'lat': 52.3, 'dist': 17, 'pitch': 80, 'head': -4},              # pull out, period grade
  ],
  'punch': [[W('itself') - .05, .22]],
  'follow': [{'a': cz0, 'b': cz0 + 2.9, 't0': cz0, 'dur': 2.4, 'lead': .02, 'path': D['lines']['curzon_bug'][::4]}]}

# ---------- cue sheet (style guide: 15-25 sounds/min, one sound per real event, nothing for decoration) ----------
ev = [('boom', W('1945'), -6), ('flag', W('1945') + .1, -6), ('slam', W('the', 1), -3), ('whoosh_soft', W('almost') - .3, -2),
      ('hit', cut, -2), ('revswell', W('new'), -6), ('marker', W('centre') - .1, -6),
      ('tick', W('centre') + .15, -4), ('tick', W('centre') + .65, -4), ('tick', W('centre') + 1.15, -4),
      ('whoosh_fast', W('breslau') - .2, -4), ('paper', W('became'), -4), ('typing', W('vrotswaf'), -8),
      ('whoosh_big', W('lvoof') + .2, -6), ('paper', W('went'), -4), ('typing', W('lviv'), -8),
      ('hit', W('how'), -6), ('shutter', W('it', 2), -6), ('marker', cz0, -4), ('riser', W('but') - .2, -6), ('boom', W('at'), -1)]
P['audio'] = {'vo': 'vo.wav', 'vo_start': 0.0, 'vo_gaps': [], 'auto_sfx': False,
              'events': [{'sfx': n, 't': round(t, 3), 'gain': g, 'align': 'peak' if n.startswith('whoosh') or n == 'riser' else 'start'} for n, t, g in ev]}
P['duration'] = 52.0
P['mblur'] = True
json.dump(P, open(here + '/project.json', 'w'), indent=1)
music = {'music_db': -12, 'duck_db': 7, 'sfx_db': 0, 'fade_out': 1.0,
         'sections': [{'track': 'music_somber', 'a': 0.0, 'b': W('how') + .4, 'offset': 3, 'fade_in': 0.2, 'xf': 1.0},
                      {'track': 'music_epic', 'a': W('how') - .5, 'b': E('all') + .15, 'offset': 8, 'fade_in': 0.5, 'xf': 0.25}]}
json.dump(music, open(here + '/music.json', 'w'), indent=1)
print('scenes', len(S), 'moves', len(P['cam2']['moves']), 'sounds', len(ev), 'question at', W('how'), 'end', E('all'))

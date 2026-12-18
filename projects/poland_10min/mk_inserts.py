# v2-time visuals for the seven deeper-explanation lines (exec'd from mk_full.py after the remap; times from wn() / INS())
# Sources for every line: facts.md section K.
BERLIN = [13.40, 52.52]

# ---- 0. the liberum veto: neighbours only had to bribe one noble (chapter 1) ----
a0, b0 = INS(0)
lv, nb, br, no = wn('liberum', a0, ins=0), wn("neighbours", a0, ins=0), wn('bribe', a0, ins=0), wn('noble', a0, ins=0)
own('cw1600', 'pl', 104.2, 112.6, fin=.01, fout=.7)
M(a0 - .2, 21.3, 52.2, 9.5, 58, -6, d=1.6)
ntext('LIBERUM VETO', lv - .1, nb - .2, xy=[960, 840], size=70, glow='#ffd21e', sub='THE “FREE VETO”', ssize=36, stagger=.04, fout=.4)
E('whoosh_soft', lv - .15, -9); E('seal', lv + .3, -10)
M(nb - .45, 24.5, 52.4, 22.0, 72, 4, d=1.6)
for i, (src, bd) in enumerate(((MOSCOW, .22), (BERLIN, -.22), (VIENNA, .25))):
    S('carrow', nb + i * .3, b0 + .5, **{'from': src}, to=[WARSAW[0] + (.6 if i == 0 else -.6 if i == 1 else 0), WARSAW[1] + (-.7 if i == 2 else 0)], draw=.8, bend=bd, width=10)
    icon('paid', br - .1 + i * .12, b0 + .5, ll=src, color='#8a6d00', size=50)
    E('whoosh_fast', nb + i * .3, -12)
E('cash', br, -6)
scrawl('one bribe, one noble… no law', no - .5, b0 + .6, xy=[640, 900], size=64)
E('quill', no - .45, -8)

# ---- 1. Rejtan in the doorway, 1773 (chapter 2) ----
a1, b1 = INS(1)
kb('archive/rejtan.jpg', a1 - .1, b1 + .35, [.22, .19, .99], [.57, .52, .96], caption='TADEUSZ REJTAN, PARTITION SEJM, 1773', credit='JAN MATEJKO, 1866',
   fin=.01, fout=.45, flash=False)
y3 = wn('1773', a1, ins=1)
roll([[y3 - .05, 1772], [y3 + .7, 1773]], y3 - .1, wn('loss', a1, ins=1) + .6, **DATE, rd=.65, label='PARTITION SEJM', accent='#e8dcc0', plate='rgba(34,24,10,.80)', enter='drop')
rj = wn('rejtan', a1, ins=1)
scrawl('Rejtan', rj - .1, wn('nothing', a1, ins=1) - .2, xy=[760, 330], size=72, to=[1330, 470], bend=70)
E('quill', rj - .1, -8); E('heartbeat', wn('doorway', a1, ins=1), -10)
E('thud', wn('nothing', a1, ins=1), -10)

# ---- 2. the Constitution: first in Europe, second in the world; Russia invades, 1792 (chapter 2) ----
a2, b2 = INS(2)
ru2, y92, mr = wn('russia', a2, ins=2), wn('1792', a2, ins=2), wn('marched', a2, ins=2)
kb('archive/constitution.jpg', a2 - .5, ru2 - .15, [.25, .1, .8], [.38, .2, .78], caption='THE CONSTITUTION OF 3 MAY 1791', credit='JAN MATEJKO, 1891', fin=.01, fout=.4, flash=False)
ntext('FIRST IN EUROPE', wn('first', a2, ins=2) - .1, ru2 - .2, xy=[960, 170], size=70, glow='#ffd21e', stagger=.035, fout=.35)
ntext('SECOND IN THE WORLD, AFTER THE USA', wn('second', a2, ins=2) - .1, ru2 - .2, xy=[960, 262], size=44, glow='#7cc8ff', stagger=.02, fout=.35)
E('pop', wn('first', a2, ins=2), -9); E('pop', wn('second', a2, ins=2), -9)
M(ru2 - .5, 27.5, 53.0, 17.0, 66, 8, d=1.4)
gfill('ru1715', ru2 - .05, b2 + .6, COL['ru'], reveal='spread', alpha=.55, fout=.6)
chip('ru', [30.0, 55.0], ru2 + .05, b2 + .5, text='RUSSIA', sub='SAW A THREAT', subAt=R2(wn('threat', a2, ins=2)))
E('rumble', ru2, -8); E('flag', ru2 + .05, -10)
roll([[y92 - .05, 1791], [y92 + .7, 1792]], y92 - .1, b2 + .6, **DATE, rd=.65, label='RUSSIA INVADES', accent='#ff5a5a', skew=-.1)
M(y92 - .3, 25.0, 52.6, 15.0, 70, 2, d=1.3)
for i, (fr_, to_, bd) in enumerate((([30.6, 54.2], [26.2, 53.4], .15), ([30.9, 52.3], [26.4, 52.2], 0), ([30.2, 50.6], [26.0, 50.9], -.15))):
    S('carrow', mr - .3 + i * .15, b2 + .6, **{'from': fr_}, to=to_, draw=.7, bend=bd, width=11)
E('drums', mr - .3, -8); E('whoosh_big', mr + .1, -10); shake(mr + .2, .012)

# ---- 3. the corridor cut East Prussia off; Hitler's excuse for war (chapter 4) ----
a3, b3 = INS(3)
co, ep, hi = wn('corridor', a3, ins=3), wn('east', a3, ins=3), wn('hitler', a3, ins=3)
M(a3 - .3, 18.8, 53.9, 7.5, 56, -10, d=1.8)
zfill('pl1920', co - .1, ep + 1.6, alpha=0, edge=LGOLD, ew=3, glow=10, fin=.3, fout=.6)
ntext('AN INSULT', wn('insult', a3, ins=3) - .1, ep - .1, xy=[1450, 300], size=64, glow='#ff3b3b', stagger=.04, fout=.3)
E('hit', wn('insult', a3, ins=3), -9)
M(ep - .4, 19.0, 53.6, 10.5, 64, 6, d=1.4)
gfill('eprussia', ep - .05, b3 + .6, '#5b6573', reveal='grow', alpha=.6, edge='#ffffff', fout=.6)
maptext('EAST PRUSSIA', [21.0, 54.35], ep, b3 + .4, size=.3, step=.04, color='#ffffff')
maptext('GERMANY', [14.3, 52.6], ep + .3, b3 + .4, size=.3, step=.04, color='#ffffff')
S('xmark', wn('off', a3, ins=3) - .05, b3 + .3, lonlat=[18.2, 53.6], size=56)
E('rip', wn('off', a3, ins=3), -8)
roll([[hi - .6, 1919], [hi + .2, 1939]], hi - .7, b3 + .6, **DATE, rd=.8, label='TWENTY YEARS LATER', accent='#9aa3ad', tick=8)
ntext('AN EXCUSE FOR WAR', wn('excuse', a3, ins=3) - .1, b3 + .5, xy=[1400, 860], size=56, glow='#ff5a5a', stagger=.03, fout=.4)
portrait('portraits/hitler.jpg', hi - .1, b3 + .5, (1500, 420), 'ADOLF HITLER', None, [.5, .16, .27], size=150, nsize=56)
E('rumble', hi, -9); E('subdrop', wn('war', a3, ins=3), -9)

# ---- 4. Katyn, spring 1940 (chapter 5): the map goes cold and quiet ----
a4, b4 = INS(4)
KATYN, KHARKIV, MEDNOYE = [31.79, 54.77], [36.25, 49.99], [35.85, 56.90]
y40, kt, sh_ = wn('1940', a4, ins=4), wn('katyn', a4, ins=4), wn('shot', a4, ins=4)
S('grade', a4 - .4, b4 + 1.6, sat=.22, sepia=.1, bright=.8, fade=.8)
gfill('su39', a4 - .2, b4 + 1.4, '#7d2621', reveal='fade', alpha=.4, fout=.8)
S('vignette', a4 - .3, b4 + 1.6, strength=.75)
M(a4 - .4, 30.5, 54.0, 16.0, 62, 6, d=3.0)
roll([[y40 - .05, 1939], [y40 + .7, 1940]], y40 - .1, b4 + 1.2, **DATE, rd=.65, label='SPRING', accent='#c8c2b4', plate='rgba(18,18,20,.82)')
count(22000, sh_ - .1, b4 + 1.2, xy=(1440, 860), t=wn('twenty-two', a4, ins=4) - .05, dur=1.3, size=110, prefix='~', label='POLISH PRISONERS SHOT', lsize=40,
      color='#ffffff', glow='rgba(160,20,20,.35)')
M(kt - .6, 32.6, 54.3, 9.0, 52, -4, d=2.2)
leader(KATYN, 'KATYN FOREST', kt - .05, b4 + 1.2, size=56, h=150, color='#e6e1d6')
E('bell', kt, -12)
for i, ll in enumerate((KHARKIV, MEDNOYE)):
    S('xmark', wn('sites', a4, ins=4) - .3 + i * .2, b4 + 1.2, lonlat=ll, size=40)
E('drone', a4 - .3, -12); E('heartbeat', sh_, -10)

# ---- 5. Yalta: Poland itself was not at the table (chapter 6) ----
a5, b5 = INS(5)
kb('yalta_big3.jpg', a5 - .15, b5 + .45, [.05, .1, .95], [.12, .14, .9], caption='YALTA, FEBRUARY 1945', credit='U.S. ARMY SIGNAL CORPS', fin=.15, fout=.35, flash=False)
S('xcard', wn('not', a5, ins=5) - .35, b5 + .4, icon='chair', text='POLAND', xy=[1480, 840], size=60, strike=R2(wn('table', a5, ins=5)))
E('swipe', wn('table', a5, ins=5), -8)

# ---- 6. Breslau's new people had lost their own homes in the east (chapter 6) ----
a6, b6 = INS(6)
kb('breslau_1900.jpg', a6 - .1, b6 + .3, [0, .5, 1.0], [.2, .6, .9], caption='BRESLAU → WROCŁAW', credit='TOWN HALL, AROUND 1900', fin=.35, fout=.4)
scrawl('…from homes lost in the east', wn('lost', a6, ins=6) - .3, b6 + .3, xy=[980, 170], size=64, **{'from': [1500, 230]}, to=[1840, 200], bend=-30)
E('slide', a6 - .1, -10); E('quill', wn('lost', a6, ins=6) - .3, -9)

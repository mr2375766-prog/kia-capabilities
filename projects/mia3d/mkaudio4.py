# Voice + real foley (sfx_lib, from the vidIQ sound library) + plucked-string music bed for story 4.
# usage: python3 mkaudio4.py [timing4.json] [vo4.wav] [out.wav]
import sys, json, numpy as np, soundfile as sf
from scipy.signal import resample_poly
TLF = sys.argv[1] if len(sys.argv) > 1 else 'timing4.json'
VOF = sys.argv[2] if len(sys.argv) > 2 else 'vo4.wav'
OUT = sys.argv[3] if len(sys.argv) > 3 else 'mix4.wav'
TL = json.load(open(TLF)); SR = 24000
vo, vsr = sf.read(VOF); vo = vo.astype(np.float32)
if vo.ndim > 1: vo = vo.mean(1)
END = TL[-1]['e'] + 2.0
N = int((END + .3) * SR); rng = np.random.default_rng(4)
fx = np.zeros(N, np.float32); amb = np.zeros(N, np.float32); mus = np.zeros(N, np.float32); V = np.zeros(N, np.float32)
V[:min(N, len(vo))] = vo[:N]
_cache = {}
def S(name):
    if name not in _cache:
        a, sr = sf.read(f'sfx_lib/{name}.wav'); a = a.astype(np.float32)
        if a.ndim > 1: a = a.mean(1)
        if sr != SR:
            from math import gcd
            g = gcd(sr, SR); a = resample_poly(a, SR // g, sr // g).astype(np.float32)
        a = a / (np.abs(a).max() + 1e-6)
        _cache[name] = a
    return _cache[name]
def add(x, t, g=1.0, dst=None, dur=None, fade=.05):
    d = fx if dst is None else dst
    if dur is not None:
        n = int(dur * SR)
        if len(x) < n: x = np.tile(x, n // len(x) + 1)
        x = x[:n].copy(); f = int(fade * SR)
        if f and len(x) > 2 * f: x[:f] *= np.linspace(0, 1, f); x[-f:] *= np.linspace(1, 0, f)
    i = int(t * SR)
    if i < 0: x = x[-i:]; i = 0
    x = x[:max(0, N - i)]; d[i:i + len(x)] += x * g
def snd(name, t, g=1.0, dur=None, fade=.05, dst=None): add(S(name), t, g, dst, dur, fade)
s = lambda i: TL[i]['s']; e = lambda i: TL[i]['e']
def W(i, w, end=False):
    for a, b, x in TL[i].get('words', []):
        if w.lower() in x.lower().replace(',', '').replace('.', ''): return b if end else a
    L = TL[i]; k = max(0, L['text'].lower().find(w.lower())) / max(1, len(L['text']))
    return L['s'] + (L['e'] - L['s']) * k
def lp(x, k): return np.convolve(x, np.ones(k) / k, 'same').astype(np.float32)

# ---------- voice: Mia's own lines keep a dry close sound; the phone texts get a light "phone" colour
for i, l in enumerate(TL):
    if l['who'] in ('J', 'B', 'MOM') and l['room'] == 'bedroom' and i < 20:
        a, b = int(l['s'] * SR), int(l['e'] * SR); seg = V[a:b]
        V[a:b] = seg - lp(seg, 9) * .55          # thinner, like a voice note

# ---------- room tone per room, very low
RT = {'bedroom': 'birds', 'kitchen': 'roomtone', 'hallway': 'roomtone', 'living': 'roomtone', 'bathroom': 'roomtone'}
for i, l in enumerate(TL):
    nxt = TL[i + 1]['s'] if i + 1 < len(TL) else END
    if 66 <= i <= 74: continue
    g = .05 if RT[l['room']] == 'birds' else .035
    if 75 <= i <= 91: g = .02
    snd(RT[l['room']], l['s'] - .1, g, dur=nxt - l['s'] + .2, fade=.3, dst=amb)
# a soft whoosh only where the story moves to another room
for i in range(1, len(TL)):
    if TL[i]['room'] != TL[i - 1]['room']: snd('whoosh2', s(i) - .35, .18)

# ---------- cues (line, word, sound, gain)
C = [
 (0, 'woke', 'duvet', .35), (1, 'gone', 'tear', .3), (3, 'yes', 'pop', .45),
 (4, 'buzzes', 'vib', .55), (4, 'once', 'notif', .3), (4, 'twice', 'notif', .3), (4, 'seventeen', 'notif2', .35),
 (6, 'first', 'vib', .4), (8, 'no', 'bedsit', .3), (10, 'yes', 'boing', .3), (11, 'why', 'gasp', .3),
 (13, 'next', 'vib', .45), (15, 'yes', 'sent', .35), (16, 'died', 'trombone', .35), (17, 'three', 'vib', .4),
 (19, 'yes', 'sent', .3), (20, 'crying', 'stamp', .35), (21, 'bed', 'bedsheet', .3),
 (23, 'run', 'slippers', .35), (25, 'yes', 'boing', .35), (27, 'yes', 'dismiss', .3), (28, 'need', 'tick', .25),
 (29, 'plates', 'dishes', .4), (30, 'car', 'keys', .45), (30, 'coffee', 'glassrattle', .25), (31, 'yes', 'pop', .3),
 (32, 'bye', 'door', .45), (34, 'keys', 'keys', .4), (35, 'eight', 'ticking', .25), (36, 'favors', 'sink', .3),
 (39, 'twice', 'plate', .3),
 (40, 'knock', 'knock', .6), (40, 'rossi', 'door', .4), (42, 'fish', 'bubbles', .35), (43, 'yes', 'pop', .3),
 (44, 'not', 'trombone', .22), (45, 'ding', 'doorbell', .6), (45, 'suitcase', 'luggageroll', .45), (47, 'yes', 'pop', .3),
 (48, 'second', 'luggage', .45), (48, 'cat', 'meow', .55), (50, 'bites', 'meow', .35), (51, 'great', 'dismiss', .25),
 (52, 'eleven', 'stamp', .35), (53, 'dinner', 'plate', .3), (54, 'babysitting', 'laugh', .2), (55, 'move', 'luggage', .3),
 (56, 'gift', 'tear', .3), (57, 'monday', 'vib', .4), (58, 'yes', 'sent', .3), (59, 'nine', 'notif2', .3),
 (60, 'fine', 'tick', .2), (61, 'not', 'scratch', .3),
 (63, 'ancestors', 'campfire', .0), (64, 'alarm', 'alarm', .3), (65, 'more', 'notif', .3),
 (66, 'door', 'door', .5), (66, 'forty', 'cheer', .55), (67, 'surprise', 'cheer', .45), (68, 'lasagna', 'plate', .3),
 (69, 'forty', 'dismiss', .2), (71, 'dancing', 'stamp', .25), (71, 'houseplant', 'popsuck', .3),
 (72, 'photos', 'shutter', .5), (72, 'snacks', 'plate', .3), (72, 'spills', 'spill', .55), (73, 'best', 'laugh', .3),
 (74, 'nobody', 'heart', .25),
 (75, 'lock', 'drawer', .45), (76, 'buzzes', 'vib', .45), (76, 'twenty', 'notif2', .25), (79, 'strange', 'magic', .2),
 (82, 'four', 'sparkle', .3), (83, 'broccoli', 'boing', .25), (83, 'bedtime', 'pop', .25), (83, 'pants', 'boing', .25),
 (86, 'buzzes', 'vib', .5), (87, 'mia', 'notif', .35), (89, 'opens', 'magic', .25), (90, 'yes', 'sparkle', .35),
 (91, 'breaks', 'shatter', .35), (91, 'midnight', 'flipclock', .4),
 (92, 'buzzes', 'vib', .5), (92, 'buzzes', 'birds', .0), (94, 'breath', 'duvet', .25), (95, 'no', 'sent', .35),
 (96, 'silence', 'tick', .2), (97, 'oh', 'notif', .3), (100, 'text', 'typing', .35), (101, 'sorry', 'sent', .3),
 (102, 'kevin', 'notif', .3), (103, 'kevin', 'trombone', .2), (104, 'disaster', 'stamp', .25),
 (106, 'try', 'pop', .25), (107, 'or', 'pop', .25), (108, 'or', 'pop', .25), (112, 'sentence', 'stamp', .3),
 (114, 'apartment', 'luggageroll', .35), (115, 'cat', 'meow', .55),
]
for i, w, n, g in C:
    if g > 0 and i < len(TL): snd(n, W(i, w) - .05, g)
# typing under the boss / text replies
for i, d in ((100, 2.2), (101, 1.6)): snd('typing', s(i) + .1, .12, dur=d)
# hallway: footsteps to the door
for i in (40, 45): snd('slippers', s(i) + .2, .18, dur=2.4)
# cave flashback (line 63): fire under the words
snd('campfire', s(63) - .2, .28, dur=e(63) - s(63) + .6, fade=.4, dst=amb)
# party: crowd murmur from the door opening to the bathroom door closing, then muffled through the wall
P0, P1 = W(66, 'door'), W(75, 'lock')
snd('partymurmur', P0 + .2, .32, dur=P1 - P0, fade=.6, dst=amb)
m = lp(np.tile(S('partymurmur'), 12), 40)
add(m, P1, .14, amb, dur=e(81) - P1, fade=1.5)
# thumping party music (kick on the beat), clear in the room, muffled in the bathroom
def kick():
    t = np.arange(int(.18 * SR)) / SR; f = 110 * np.exp(-18 * t) + 45
    return (np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-14 * t)).astype(np.float32)
bt = W(66, 'forty') + .5
while bt < e(81):
    g = .22 if bt < P1 else .12
    add(kick(), bt, g, amb); bt += 60 / 118

# ---------- music: plucked strings (Karplus-Strong) - a real-sounding guitar/ukulele bed
def pluck(f, d=1.2, bright=.5):
    n = int(d * SR); p = max(2, int(SR / f)); buf = (rng.random(p) * 2 - 1).astype(np.float32)
    buf = lp(buf, 1 + int((1 - bright) * 4)); out = np.zeros(n, np.float32)
    for k in range(n):
        out[k] = buf[k % p]; buf[k % p] = .5 * (buf[k % p] + buf[(k + 1) % p]) * .996
    return out * np.minimum(1, np.arange(n) / 40)
_pc = {}
def P(f, d=1.2, b=.5):
    key = (round(f, 1), d, b)
    if key not in _pc: _pc[key] = pluck(f, d, b)
    return _pc[key]
NOTE = lambda m: 440 * 2 ** ((m - 69) / 12)
CH = {'C': [48, 55, 60, 64, 67], 'G': [43, 55, 59, 62, 67], 'Am': [45, 57, 60, 64, 69], 'F': [41, 53, 57, 60, 65],
      'Dm': [50, 57, 62, 65, 69], 'Em': [40, 52, 55, 59, 64], 'E': [40, 52, 56, 59, 64]}
MOODS = [  # (from line, progression, bpm, pattern, gain)
 (0, ['Am', 'F', 'C', 'G'], 84, 'arp', .5), (4, ['C', 'G', 'Am', 'F'], 112, 'bounce', .55),
 (29, ['F', 'C', 'G', 'C'], 116, 'bounce', .55), (52, ['C', 'Am', 'F', 'G'], 126, 'bounce', .6),
 (62, ['Am', 'Em', 'F', 'C'], 80, 'arp', .45), (66, None, 0, '', 0),
 (75, ['Am', 'F', 'Dm', 'E'], 66, 'slow', .42), (92, ['C', 'G', 'Am', 'F'], 96, 'arp', .5),
 (105, ['F', 'C', 'G', 'Am'], 100, 'arp', .5), (114, ['C', 'G', 'F', 'C'], 116, 'bounce', .55)]
for k, (li, prog, bpm, pat, g) in enumerate(MOODS):
    if not prog: continue
    t0 = s(li) - .4; t1 = (s(MOODS[k + 1][0]) - .4) if k + 1 < len(MOODS) else END - .5
    beat = 60 / bpm; t = t0; n = 0
    while t < t1 - .05:
        ch = CH[prog[(n // 8) % 4]]; st = n % 8
        if pat == 'bounce':
            if st in (0, 4): add(P(NOTE(ch[0]), 1.0, .35), t, g * .9, mus)
            if st in (2, 6): [add(P(NOTE(m), .7, .6), t + j * .012, g * .32, mus) for j, m in enumerate(ch[2:])]
            if st in (3, 7): add(P(NOTE(ch[3] + 12), .4, .7), t, g * .22, mus)
        elif pat == 'arp':
            seq = [0, 2, 3, 4, 3, 2, 3, 1]; add(P(NOTE(ch[seq[st]] + (12 if st == 4 else 0)), 1.6, .45), t, g * .38, mus)
            if st == 0: add(P(NOTE(ch[0]), 2.2, .3), t, g * .7, mus)
        else:
            if st == 0: add(P(NOTE(ch[0]), 3.0, .25), t, g * .7, mus)
            if st in (2, 5): add(P(NOTE(ch[[2, 4][st == 5]]), 2.0, .35), t, g * .35, mus)
        t += beat / 2; n += 1
# fades between moods so nothing cuts hard
for li, *_ in MOODS[1:]:
    c = int((s(li) - .4) * SR); f = int(.35 * SR)
    if 0 < c < N - f: mus[c - f:c] *= np.linspace(1, .2, f); mus[c:c + f] *= np.linspace(.2, 1, f)
# a short sad violin under "nobody asked how she feels"
snd('sadviolin', s(81) - .2, .12, dur=min(6, e(81) - s(81) + 2), fade=.8, dst=mus)

# ---------- mix: duck music and room under the voice
env = lp(lp(np.abs(V), 2400), 2400); env = env / (env.max() + 1e-6)
duck = 1 - np.clip(env * 2.2, 0, .55)
mix = V * 1.0 + fx * (1 - np.clip(env * 1.2, 0, .3)) + amb * (1 - np.clip(env * 1.5, 0, .4)) + mus * .55 * duck
fi = int(.25 * SR); mix[:fi] *= np.linspace(0, 1, fi); fo = int(1.2 * SR); mix[-fo:] *= np.linspace(1, 0, fo)
# loudness to about -14 LUFS (simple RMS proxy, then peak-safe)
rms = np.sqrt(np.mean(mix[mix != 0] ** 2)); mix *= 10 ** (-16.5 / 20) / (rms + 1e-9)
pk = np.abs(mix).max()
if pk > .95: mix = np.tanh(mix / .95 * 1.0) * .95
sf.write(OUT, mix.astype(np.float32), SR); print('ok', round(len(mix) / SR, 1), 's ->', OUT)

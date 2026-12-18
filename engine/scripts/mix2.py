"""Sound mix v2 (references/STYLE_ANALYSIS.md, section 2).

- voice on top, music always present underneath and ducked while the voice speaks;
- a whoosh (plus a low hit on big moves) centred on the speed peak of every camera move;
- a sound for every on-screen animation (slams, pops, ticks, typing, stamps, flags, routes ...);
- master at -14 LUFS with a peak limit of -1.6 dBFS (about -1 dBTP after the AAC encode).

Usage: python3 mix2.py BUILD_DIR SFX_DIR MUSIC_PLAN.json OUT.wav
  BUILD_DIR holds project.json, sfx_events.json and the voice file named in project.json.
"""
import json, math, os, subprocess, sys, random
import numpy as np

SR = 48000
BUILD, SFXD, PLAN, OUTW = sys.argv[1:5]
P = json.load(open(f'{BUILD}/project.json'))
EVX = json.load(open(f'{BUILD}/sfx_events.json')) if os.path.exists(f'{BUILD}/sfx_events.json') else []
DUR = P['duration']
NS = int(DUR * SR)
rnd = random.Random(7)
# style guide v2: audio.auto_sfx = false -> no automatic sounds for camera moves and animations; only the cue sheet
# (audio.events in project.json and/or sfx_events.json) is placed
AUTO = P.get('audio', {}).get('auto_sfx', True)
if not AUTO:
    EVX = EVX + P['audio'].get('events', [])


def load(path):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-'], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).reshape(-1, 2).copy()


# ---------- sound library: peak-normalised, with the time of each file's loudest moment ----------
LIB = {}
for f in sorted(os.listdir(SFXD)):
    if f.endswith('.mp3') and not f.startswith('music_'):
        a = load(f'{SFXD}/{f}')
        a /= max(1e-6, np.abs(a).max()) / .89
        env = np.convolve(np.abs(a).mean(1), np.ones(480) / 480, 'same')
        LIB[f[:-4]] = (a, int(env.argmax()))

# loudness of each sound relative to the others (dB), tuned by ear against the references
GAIN = {'whoosh_big': -9, 'whoosh_fast': -11, 'whoosh_soft': -10, 'whoosh_in': -11, 'swipe': -14, 'revswell': -10, 'boom': -9, 'hit': -12, 'slam': -11,
        'pop': -15, 'tick': -19, 'typing': -17, 'stamp': -10, 'riser': -13, 'paper': -12, 'cash': -14, 'shutter': -15, 'glitch': -14, 'flag': -14,
        'marker': -17, 'swords': -14, 'cannon': -10, 'sparkle': -14, 'train': -12, 'taiko': -9, 'ding': -17, 'heartbeat': -10, 'laugh': -12,
        'wagon': -12, 'waves': -14, 'wind': -14,
        # look 3 (Poland v2): cinematic set
        'tear': -11, 'rip': -12, 'subdrop': -9, 'slide': -14, 'quill': -15, 'cheer': -13, 'drums': -12, 'battle': -13, 'chains': -12,
        'crack': -11, 'bell': -10, 'dust': -15, 'thud': -9, 'seal': -12, 'rumble': -12, 'drone': -14}
mix = np.zeros((NS, 2), np.float32)
log = []


def put(name, t, gain=0.0, align='start', pitch=None, length=None, pan=0.0):
    """place a sound; align='peak' puts the file's loudest moment at t"""
    a, pk = LIB[name]
    p = pitch if pitch is not None else 1 + rnd.uniform(-.04, .04)
    if abs(p - 1) > .002:
        n = int(len(a) / p)
        x = np.linspace(0, len(a) - 1, n)
        a = np.stack([np.interp(x, np.arange(len(a)), a[:, c]) for c in (0, 1)], 1).astype(np.float32)
        pk = int(pk / p)
    if length:
        n = int(length * SR)
        a = a[:n].copy()
        f = min(len(a), int(.08 * SR))
        a[-f:] *= np.linspace(1, 0, f)[:, None]
    g = 10 ** ((GAIN.get(name, -14) + gain) / 20)
    if pan:
        a = a * np.array([min(1, 1 - pan), min(1, 1 + pan)], np.float32)
    s = int(t * SR) - (pk if align == 'peak' else 0)
    a0 = max(0, -s); s = max(0, s); e = min(NS, s + len(a) - a0)
    if e > s:
        mix[s:e] += a[a0:a0 + e - s] * g
    log.append((round(t, 2), name))


# ---------- camera moves ----------
KX = math.cos(math.radians(P['region'].get('centre', [0, 40])[1]))
C2 = P.get('cam2')
if C2 and AUTO:
    cur = dict(C2['start'])
    for m in C2['moves']:
        nxt = {k: m.get(k, cur[k]) for k in ('lon', 'lat', 'dist', 'pitch', 'head')}
        zoom = abs(math.log(nxt['dist'] / cur['dist']))
        vh = max(nxt['dist'], cur['dist']) * .61
        pan = math.hypot((nxt['lon'] - cur['lon']) * KX, nxt['lat'] - cur['lat']) / vh
        size = zoom + pan * .8 + abs(nxt['head'] - cur['head']) / 40
        pk = m['t'] + m['d'] * .5
        if size > 1.0:
            put('whoosh_big', pk, 0, 'peak'); put('boom', pk + .05, -3, 'peak'); put('hit', pk + .02, -4, 'peak')
        elif size > .45:
            put('whoosh_fast', pk, 0, 'peak'); put('boom', pk + .03, -10, 'peak')
        elif size > .12:
            put('whoosh_fast', pk, -5, 'peak', pan=rnd.uniform(-.25, .25))
        else:
            put('whoosh_soft', pk, -2, 'peak', pan=rnd.uniform(-.3, .3))
        cur = nxt


# ---------- on-screen animations ----------
def t0(s):
    return s['t'][0] if isinstance(s['t'], list) else s['t']


last = {}


def once(key, t, gap=.25):
    if t - last.get(key, -9) < gap:
        return False
    last[key] = t
    return True


for s in (sorted(P['scenes'], key=t0) if AUTO else []):
    ty, a = s['type'], t0(s)
    if ty == 'zflag':
        if s.get('alpha', .9) >= .8 and once('flag', a, .3):
            put('flag', a, -2); put('swipe', a, -4)
        if s.get('to'):
            put('flag', s['to']['t'], -2)
    elif ty == 'flash':
        al = s.get('alpha', .5)
        put('hit', a, -2 if al >= .45 else -6, 'peak')
        if al >= .45:
            put('boom', a + .02, -4, 'peak')
    elif ty in ('title', 'nslam'):
        put('whoosh_in', a, -4, 'peak'); put('slam', a + .12, 0, 'peak')
        if ty == 'nslam':
            put('hit', a + .14, -2, 'peak')
        if s.get('bar'):
            put('swipe', a + .4, -4)
        if ty == 'title' and len(s['lines']) > 1 and s.get('stagger', .13) > .6:
            put('slam', a + s['stagger'] + .12, 0, 'peak')
    elif ty == 'count':
        c = s['count']; tt = c.get('t', a + .15); d = c.get('dur', 1.4)
        put('swipe', a, -6)
        n = max(5, min(16, int(d * 11)))
        for i in range(n):
            u = 1 - (1 - (i + .5) / n) ** (1 / 3)            # ticks follow the ease-out of the number
            put('tick', tt + u * d, -2 - 4 * (i / n), pitch=1 + i / n * .25)
        put('ding', tt + d, -2); put('hit', tt + d, -9, 'peak')
    elif ty == 'rtag':
        put('swipe', a, -2); put('pop', a + .05, -4)
        if s.get('text'):
            L = len(s['text']) / s.get('cps', 22)
            put('typing', a + .3, -2, length=min(2.0, L + .1))
    elif ty == 'icon':
        if s.get('big'):
            put('whoosh_in', a, -3, 'start'); put('hit', a + .5, -3, 'peak')
        else:
            put('pop', a + .3, 0, pitch=1 + rnd.uniform(-.1, .15))
        g = s['glyph']
        if g == 'paid':
            put('cash', a + .3, -2)
        elif g == 'swords':
            put('swords', a + .3, -2)
        elif g in ('diamond', 'crown', 'star'):
            put('sparkle', a + .3, -1)
        if s.get('slash'):
            put('swipe', s['slash'], 0); put('hit', s['slash'] + .1, -3, 'peak')
    elif ty == 'leader':
        put('pop', a, -2); put('swipe', a + .2, -8)
    elif ty == 'maptext':
        put('whoosh_soft', a + .15, -1, 'peak')
    elif ty == 'stamp':
        put('whoosh_in', a - .35, -6); put('stamp', a + .12, 0, 'peak')
    elif ty == 'portrait':
        put('whoosh_in', a, -1); put('shutter', a + .55, -2); put('pop', a + .45, -6)
        if s.get('toMap'):
            put('whoosh_fast', s['toMap']['t'] + .35, -6, 'peak')
    elif ty == 'hero':
        put('whoosh_big', a + .25, -3, 'peak'); put('boom', a + .3, -6, 'peak'); put('slam', a + .42, -2, 'peak'); put('marker', a + .8, -4, length=.6)
    elif ty == 'route2':
        put('marker', a, -2, length=min(2.0, s.get('draw', 2)))
    elif ty == 'carrow':
        put('swipe', a, -2); put('whoosh_fast', a + .25, -8, 'peak')
    elif ty == 'measure':
        put('marker', a, -3, length=s.get('draw', .8) + .2); put('pop', a + s.get('draw', .8), -4)
    elif ty == 'hatch':
        put('swipe', a, -6)
    elif ty == 'spot':
        put('whoosh_soft', a + .2, 0, 'peak'); put('boom', a + .2, -12, 'peak')
    elif ty == 'bubble':
        put('pop', a, 0); put('typing', a + .2, -6, length=1.0)
    elif ty == 'xmark':
        put('hit', a + .1, -2, 'peak'); put('swipe', a, -4)
    elif ty == 'network':
        for i in range(min(8, len(s['points']))):
            put('pop', a + i * s.get('step', .1), -8, pitch=1 + i * .04)
    elif ty == 'zone2':
        if s.get('step'):
            for i in range(min(8, len(s['names']))):
                put('pop', a + i * s['step'], -9, pitch=1 + i * .04)
        else:
            put('whoosh_soft', a + .2, -2, 'peak')
    elif ty == 'ghost':
        put('whoosh_fast', a + .4, -2, 'peak'); put('hit', a + 1.0, -6, 'peak')
    elif ty == 'pills':
        put('swipe', a, -2)
        for i in range(len(s['rows'])):
            put('pop', a + .25 + i * s.get('step', .22), -2)
    elif ty == 'lower3':
        put('swipe', a, -3)
    elif ty == 'endcard':
        put('whoosh_big', a, -4, 'start'); put('ding', a + 1.0, 0)
    elif ty == 'iris':
        put('whoosh_fast', a + .3, -2, 'peak')

for e in EVX:
    put(e['sfx'], e['t'], e.get('gain', 0), e.get('align', 'start'))

# ---------- voice ----------
vo = load(f"{BUILD}/{P['audio']['vo']}")
vs = int(P['audio'].get('vo_start', 0) * SR)
voice = np.zeros((NS, 2), np.float32)
n = min(NS - vs, len(vo))
voice[vs:vs + n] = vo[:n]


def rms_db(x, win):
    p = np.convolve((x ** 2).mean(1), np.ones(win) / win, 'same')
    return 10 * np.log10(p + 1e-12)


# voice level -> about -16 LUFS-ish on speech before the master (measured on the whole file)
speech = rms_db(voice[::10], 480)            # 100 ms windows at 4.8 kHz
act = speech > speech.max() - 30
gv = 10 ** ((-19 - np.median(speech[act])) / 20)
voice *= gv

# ---------- voice effects on chosen words (audio.vofx: [{t, d, fx, gain}]); the dry voice stays clear ----------
# echo    the word repeats 3x, darker each time (throw delay on a key word)
# reverb  a 1.8 s room tail after the word (big statement)
# radio   the words sound like an old broadcast (band-pass + light drive) - for dates, quotes, archive moments
# reverse the reverb of the next word, played backwards, swelling INTO it (suspense before a question)
# sub     an octave-down shadow under the word (weight on a number)
from scipy.signal import butter, sosfilt, fftconvolve
def _ir(sec, seed=3):
    r = np.random.default_rng(seed); n = int(sec * SR); t = np.arange(n) / SR
    ir = r.standard_normal((n, 2)).astype(np.float32) * np.exp(-t * 6.9 / sec)[:, None]
    ir[:int(.012 * SR)] *= np.linspace(0, 1, int(.012 * SR))[:, None]
    return sosfilt(butter(2, 5000, 'low', fs=SR, output='sos'), ir, axis=0) / np.sqrt((ir ** 2).sum(0))
def _seg(t, d):
    s, e = int(t * SR), min(NS, int((t + d) * SR)); return s, e, voice[s:e].copy()
def _add(x, s, g):
    e = min(NS, s + len(x))
    if e > s and s >= 0: voice[s:e] += x[:e - s] * g
VFX = P.get('audio', {}).get('vofx', [])
for v in VFX:
    s, e, w = _seg(v['t'], v['d']); g = 10 ** (v.get('gain', 0) / 20)
    if not len(w): continue
    if v['fx'] == 'echo':
        lp = sosfilt(butter(2, 2600, 'low', fs=SR, output='sos'), w, axis=0)
        for k, (dl, a) in enumerate(((.21, .42), (.42, .24), (.63, .12))):
            _add(lp * a * np.array([1 - .3 * (k % 2), 1 - .3 * ((k + 1) % 2)], np.float32), s + int(dl * SR), g)
    elif v['fx'] == 'reverb':
        tail = fftconvolve(w, _ir(1.8), axes=0).astype(np.float32); tail[:len(w)] *= np.linspace(0, 1, len(w))[:, None]
        _add(tail * .55, s, g)
    elif v['fx'] == 'radio':
        bp = sosfilt(butter(3, [320, 3300], 'band', fs=SR, output='sos'), w, axis=0)
        bp = np.tanh(bp * 3.2) / np.tanh(3.2); bp *= np.sqrt((w ** 2).mean() / max(1e-9, (bp ** 2).mean()))
        f = min(len(w) // 4, int(.03 * SR)); m = np.ones(len(w), np.float32); m[:f] = np.linspace(0, 1, f); m[-f:] = np.linspace(1, 0, f)
        voice[s:e] = w * (1 - m[:, None]) + bp * m[:, None] * g
    elif v['fx'] == 'reverse':
        tail = fftconvolve(w, _ir(1.4, 5), axes=0).astype(np.float32)[::-1]
        L = min(len(tail), int(1.3 * SR)); tail = tail[-L:] * np.linspace(0, 1, L)[:, None] ** 1.5
        _add(tail * .7, s - L + int(.04 * SR), g)
    elif v['fx'] == 'sub':
        x = np.linspace(0, len(w) - 1, len(w) * 2)
        sub = np.stack([np.interp(x, np.arange(len(w)), w[:, c]) for c in (0, 1)], 1).astype(np.float32)
        sub = sosfilt(butter(2, 700, 'low', fs=SR, output='sos'), sub, axis=0)
        _add(sub * .5, s, g)
    log.append((round(v['t'], 2), 'vofx:' + v['fx']))

# ---------- music ----------
plan = json.load(open(PLAN))
music = np.zeros((NS, 2), np.float32)
tracks = {}
for sec in plan['sections']:
    name = sec['track']
    if name not in tracks:
        a = load(f"{SFXD}/{name}.mp3")
        a /= max(1e-6, np.sqrt((a ** 2).mean())) / .1     # equal RMS for all tracks
        tracks[name] = a
    a = tracks[name]
    s0, s1 = int(sec['a'] * SR), int(min(DUR, sec['b']) * SR)
    xf = int(sec.get('xf', 1.5) * SR)
    seg = np.zeros((s1 - s0 + xf, 2), np.float32)
    pos, off, lp = 0, int(sec.get('offset', 0) * SR), int(3 * SR)
    while pos < len(seg):                 # loop with a 3 s crossfade
        chunk = a[off:]
        m = min(len(chunk), len(seg) - pos)
        c = chunk[:m].copy()
        if pos > 0:
            k = min(lp, m)
            c[:k] *= np.linspace(0, 1, k)[:, None]
        seg[pos:pos + m] += c
        if pos + m >= len(seg):
            break
        pos += m - lp
        seg[pos:pos + lp] *= np.linspace(1, 0, lp)[:, None]
        off = 0
    fi = int(sec.get('fade_in', .8) * SR)
    seg[:fi] *= np.linspace(0, 1, fi)[:, None]
    seg[-xf:] *= np.linspace(1, 0, xf)[:, None]
    seg *= 10 ** (sec.get('gain', 0) / 20)
    e = min(NS, s0 + len(seg))
    music[s0:e] += seg[:e - s0]
fo = int(plan.get('fade_out', 4) * SR)
music[-fo:] *= np.linspace(1, 0, fo)[:, None]

# duck the music under the voice (sidechain: fast attack, slow release)
env = np.repeat(rms_db(voice[::10], 1440)[:, None], 1, 1)[:, 0]
on = (env > -40).astype(np.float32)
duck_db = np.zeros_like(on)
att, rel = 1 - math.exp(-1 / (4800 * .08)), 1 - math.exp(-1 / (4800 * .6))
g = 0.0
for i in range(len(on)):
    tgt = on[i]
    g += (tgt - g) * (att if tgt > g else rel)
    duck_db[i] = g
duck = 10 ** ((plan.get('music_db', -26) + (-plan.get('duck_db', 6)) * duck_db) / 20)
duck = np.repeat(duck, 10)[:NS]
duck = np.pad(duck, (0, NS - len(duck)), 'edge')
music *= duck[:, None]

# ---------- sum and master ----------
out = voice + music + mix * 10 ** (plan.get('sfx_db', 0) / 20)
if os.environ.get('MIX_STEMS'):        # balance check: voice / music / sfx stems before the master, as float32
    np.savez(OUTW + '.stems.npz', voice=voice, music=music, sfx=mix * 10 ** (plan.get('sfx_db', 0) / 20))
tmp = OUTW + '.pre.wav'
import wave
with wave.open(tmp, 'wb') as f:
    f.setnchannels(2); f.setsampwidth(2); f.setframerate(SR)
    f.writeframes((np.clip(out, -1, 1) * 32767).astype(np.int16).tobytes())
st = subprocess.run(['ffmpeg', '-hide_banner', '-i', tmp, '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json', '-f', 'null', '-'], capture_output=True, text=True).stderr
j = json.loads(st[st.rindex('{'):st.rindex('}') + 1])
af = (f"loudnorm=I=-14:TP=-1.6:LRA=11:measured_I={j['input_i']}:measured_TP={j['input_tp']}:measured_LRA={j['input_lra']}:"
      f"measured_thresh={j['input_thresh']}:offset={j['target_offset']}:linear=true,alimiter=limit=0.83:level=false")   # 0.83 = -1.6 dBFS, leaves room for the AAC encode
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', tmp, '-af', af, '-ar', str(SR), OUTW], check=True)
os.remove(tmp)
st = subprocess.run(['ffmpeg', '-hide_banner', '-i', OUTW, '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True).stderr
print('sounds placed:', len(log))
print(st[st.rindex('Integrated'):].replace('\n', ' ')[:300])
json.dump(log, open(OUTW + '.events.json', 'w'))

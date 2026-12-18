"""Watch AND listen to a video in time order: picture, sound and words on one page per window.
usage: python3 av_watch.py VIDEO OUT_PREFIX [--start S] [--end S] [--fps 4] [--row 2.5] [--rows 4] [--words words.json] [--woff 0]

Each page (OUT_PREFIX_01.jpg, ...) covers rows*row seconds. Every row shows:
  frames      fps frames per second, timestamped
  sound       a spectrogram strip of exactly the same seconds (low notes at the bottom): booms are tall dark-to-bright
              columns at the bottom, whooshes are rising/falling smears, speech is banded texture, silence is black;
              white ticks mark sharp sound hits (spectral flux), the yellow line is loudness
  motion      how much the picture changes per 0.1 s (red where the screen is nearly still)
  words       each spoken word at its start time (from --words, e.g. the voice's words.json; --woff shifts them),
              or heard by Whisper with --asr base.en (pip openai-whisper; model from openaipublic.azureedge.net)
  --log FILE  one time-ordered list of picture changes (ZOOM IN/OUT, PAN, CUT, FLASH, FADE, still), sound hits and words
Claude cannot stream a video; this lays the stream out so picture, sound and words can be read together, second by second."""
import sys, subprocess, argparse, json
import numpy as np
from PIL import Image, ImageDraw, ImageFont

ap = argparse.ArgumentParser()
ap.add_argument('video'); ap.add_argument('out')
ap.add_argument('--start', type=float, default=0); ap.add_argument('--end', type=float)
ap.add_argument('--fps', type=float, default=4); ap.add_argument('--row', type=float, default=2.5); ap.add_argument('--rows', type=int, default=4)
ap.add_argument('--words'); ap.add_argument('--woff', type=float, default=0)
ap.add_argument('--asr', help='transcribe with Whisper (model name, e.g. base.en or small) when there is no words file')
ap.add_argument('--log', help='write the movement / transition / sound log here (text)')
A = ap.parse_args()
dur = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', A.video], capture_output=True, text=True).stdout)
end = min(dur, A.end or dur); span = end - A.start
cut = ['-ss', str(A.start), '-t', str(span)]
vw, vh = map(int, subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'v', '-show_entries', 'stream=width,height', '-of', 'csv=p=0', A.video],
                                 capture_output=True, text=True).stdout.split()[0].split(','))
per = int(round(A.row * A.fps))                       # frames per row
PW = 1920; tw = PW // per; th = int(round(tw * vh / vw))
if th > 300: th = 300; tw = int(round(th * vw / vh))   # portrait video: cap the height
RW = tw * per                                          # row width in px = A.row seconds
SPH, MOH, WOH = 90, 26, 30
try: FONT = ImageFont.truetype('DejaVuSans-Bold.ttf', 15); SMALL = ImageFont.truetype('DejaVuSans.ttf', 13)
except Exception: FONT = SMALL = ImageFont.load_default()

raw = subprocess.run(['ffmpeg', '-v', 'error', *cut, '-i', A.video, '-vf', f'fps={A.fps},scale={tw}:{th}', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], capture_output=True).stdout
frames = np.frombuffer(raw, np.uint8).reshape(-1, th, tw, 3)
graw = subprocess.run(['ffmpeg', '-v', 'error', *cut, '-i', A.video, '-vf', 'fps=10,scale=96:54,format=gray', '-f', 'rawvideo', '-'], capture_output=True).stdout
g = np.frombuffer(graw, np.uint8).reshape(-1, 54, 96).astype(np.float32)
mot = np.r_[0, np.abs(np.diff(g, axis=0)).mean(axis=(1, 2))]          # per 0.1 s

# ---- camera movement and transitions per 0.1 s: cut, flash, fade, pan (phase correlation), zoom (best scale match) ----
def _shift(a, b):
    F = np.fft.fft2(a - a.mean()) * np.conj(np.fft.fft2(b - b.mean())); F /= np.abs(F) + 1e-6
    r = np.real(np.fft.ifft2(F)); y, x = np.unravel_index(np.argmax(r), r.shape)
    if y > a.shape[0] // 2: y -= a.shape[0]
    if x > a.shape[1] // 2: x -= a.shape[1]
    return x, y
def _scaled(a, k):
    h, w = a.shape; im = Image.fromarray(a, 'F').resize((int(round(w * k)), int(round(h * k))), Image.BILINEAR); z = np.asarray(im)
    hh, ww = z.shape; y0, x0 = (hh - h) // 2, (ww - w) // 2
    if k >= 1: return z[y0:y0 + h, x0:x0 + w]
    out = np.full((h, w), np.nan, np.float32); out[-y0:-y0 + hh, -x0:-x0 + ww] = z; return out
MV = []                                             # one label per 0.1 s step
br = g.mean(axis=(1, 2))
for i in range(1, len(g)):
    a, b = g[i - 1], g[i]; d0 = np.abs(a - b).mean()
    if br[i] - br[i - 1] > 18: MV.append('FLASH'); continue
    if d0 > 38: MV.append('CUT'); continue
    if abs(br[i] - br[i - 1]) > 6 and d0 < 12: MV.append('FADE'); continue
    if d0 < .6: MV.append('still'); continue
    best, lab = d0, ''
    for k in (.92, .96, 1.04, 1.08):
        z = _scaled(a, k); m = ~np.isnan(z); e = np.abs(z[m] - b[m]).mean() if m.any() else 1e9
        if e < best * .8: best, lab = e, ('ZOOM IN' if k > 1 else 'ZOOM OUT')
    dx, dy = _shift(b, a)
    if (abs(dx) + abs(dy)) >= 1:
        sh = np.roll(np.roll(a, dy, 0), dx, 1); e = np.abs(sh - b)[3:-3, 3:-3].mean()
        if e < best * .8: best, lab = e, 'PAN ' + ('' if dx == 0 else ('<' if dx < 0 else '>')) + ('' if dy == 0 else ('^' if dy < 0 else 'v'))
    MV.append(lab or ('move' if d0 > 2 else 'drift'))
MV = ['still'] + MV
def mv_at(t0, t1):
    seg = MV[int(t0 * 10):max(int(t0 * 10) + 1, int(t1 * 10))]
    for strong in ('CUT', 'FLASH', 'FADE'):
        if strong in seg: return strong
    return max(set(seg), key=seg.count) if seg else ''
SR = 16000
au = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', *cut, '-i', A.video, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True).stdout, np.float32)
hop, n = 160, 1024                                    # 100 spectrogram columns per second
nf = max(0, (len(au) - n) // hop)
idx = np.arange(n)[None, :] + hop * np.arange(nf)[:, None]
X = np.abs(np.fft.rfft(au[idx] * np.hanning(n), axis=1)) if nf else np.zeros((0, n // 2 + 1))
fr_hz = np.fft.rfftfreq(n, 1 / SR)
edges = np.geomspace(40, 8000, SPH + 1)               # log frequency rows
bands = np.stack([X[:, (fr_hz >= lo) & (fr_hz < hi)].mean(1) if ((fr_hz >= lo) & (fr_hz < hi)).any() else np.zeros(len(X)) for lo, hi in zip(edges[:-1], edges[1:])], 1)
S = 20 * np.log10(bands + 1e-7); S = np.clip((S - max(S.max() - 70, -95)) / 70, 0, 1) if len(S) else S   # floor: a silent track stays black
flux = np.r_[0, np.maximum(0, np.diff(np.log1p(X), axis=0)).sum(1)] if len(X) else np.zeros(0)
hits = []
if len(flux) > 2:
    thr = np.median(flux) + 2.5 * flux.std()
    pk = np.where((flux[1:-1] > thr) & (flux[1:-1] >= flux[:-2]) & (flux[1:-1] >= flux[2:]))[0] + 1
    last = -99
    for p in pk:
        if p - last > 12: hits.append(p / 100); last = p
rms = np.sqrt((au[:len(au) // 160 * 160].reshape(-1, 160) ** 2).mean(1)) if len(au) >= 160 else np.zeros(0)
loud = np.clip((20 * np.log10(rms + 1e-9) + 60) / 60, 0, 1)
words = []
if A.words:
    for w in json.load(open(A.words)):
        t = w['t'] + A.woff
        if A.start <= t < end: words.append((t - A.start, w['w']))

if A.asr and not words:
    import whisper, tempfile, os
    tmp = tempfile.mktemp(suffix='.wav')
    subprocess.run(['ffmpeg', '-v', 'error', '-y', *cut, '-i', A.video, '-ac', '1', '-ar', '16000', tmp], check=True)
    res = whisper.load_model(A.asr).transcribe(tmp, word_timestamps=True, fp16=False)
    os.remove(tmp)
    for sg in res['segments']:
        for w in sg.get('words', []): words.append((w['start'], w['word'].strip()))

def cmap(v):                                          # black -> purple -> orange -> white
    v = v[..., None]
    c1, c2, c3 = np.array([60, 20, 110]), np.array([235, 120, 40]), np.array([255, 245, 220])
    return np.where(v < .5, c1 * (v / .5), np.where(v < .8, c1 + (c2 - c1) * ((v - .5) / .3), c2 + (c3 - c2) * ((v - .8) / .2))).astype(np.uint8)

rowH = th + SPH + MOH + WOH + 8
page_s = A.row * A.rows; np_ = int(np.ceil(span / page_s))
outs = []
for pg in range(np_):
    P = Image.new('RGB', (PW, 40 + rowH * A.rows), (14, 14, 16)); D = ImageDraw.Draw(P)
    t0p = pg * page_s
    D.text((10, 10), f'{A.video.split("/")[-1][:60]}   {A.start + t0p:.1f}-{A.start + min(span, t0p + page_s):.1f}s   (frames / sound / motion / words)', fill=(230, 230, 230), font=FONT)
    for r in range(A.rows):
        a = t0p + r * A.row
        if a >= span: break
        y = 40 + r * rowH
        for k in range(per):                          # frames
            fi = int(round(a * A.fps)) + k
            if fi >= len(frames): break
            im = Image.fromarray(frames[fi]); dd = ImageDraw.Draw(im); dd.text((3, 2), f'{A.start + fi / A.fps:.2f}', fill=(255, 255, 0), font=SMALL)
            tag = mv_at(fi / A.fps, (fi + 1) / A.fps)
            if tag: dd.rectangle([0, th - 18, len(tag) * 8 + 8, th], fill=(0, 0, 0)); dd.text((4, th - 17), tag, fill=(255, 90, 90) if tag in ('CUT', 'FLASH', 'FADE') else (120, 230, 255) if tag not in ('still', 'drift') else (150, 150, 150), font=SMALL)
            P.paste(im, (k * tw, y))
        c0, c1 = int(a * 100), int((a + A.row) * 100)    # sound
        seg = S[c0:c1]
        if len(seg):
            img = cmap(seg.T[::-1]); sp = Image.fromarray(img).resize((int(RW * len(seg) / (c1 - c0)), SPH))
            P.paste(sp, (0, y + th))
            pts = [(int((i / 100) / A.row * RW), y + th + SPH - 2 - int(loud[c0 + i] * (SPH - 4))) for i in range(0, len(seg), 2) if c0 + i < len(loud)]
            if len(pts) > 1: D.line(pts, fill=(255, 220, 60), width=2)
        for h in hits:
            if a <= h < a + A.row: x = int((h - a) / A.row * RW); D.line([(x, y + th), (x, y + th + 14)], fill=(255, 255, 255), width=3)
        m0 = int(a * 10)                               # motion
        for i in range(int(A.row * 10)):
            if m0 + i >= len(mot): break
            v = mot[m0 + i]; x = int(i / 10 / A.row * RW); bh = int(min(1, v / 12) * (MOH - 4))
            D.rectangle([x, y + th + SPH + MOH - 2 - bh, x + int(RW / A.row / 10) - 2, y + th + SPH + MOH - 2], fill=(220, 60, 60) if v < .6 else (90, 200, 120))
        lastx = -999; lane = 0                         # words
        for t, w in words:
            if a <= t < a + A.row:
                x = int((t - a) / A.row * RW); lane = 1 - lane if x - lastx < 70 else 0; lastx = x
                D.line([(x, y + th + SPH + MOH), (x, y + th + SPH + MOH + 6)], fill=(140, 200, 255))
                D.text((x + 2, y + th + SPH + MOH + 2 + lane * 13), w, fill=(170, 215, 255), font=SMALL)
        for s in range(int(np.ceil(A.row))):            # second marks across the sound strip
            x = int((np.ceil(a) + s - a) / A.row * RW)
            if 0 <= x < RW: D.line([(x, y + th), (x, y + th + SPH)], fill=(80, 80, 90))
    o = f'{A.out}_{pg + 1:02d}.jpg'; P.save(o, quality=82); outs.append(o)
print('\n'.join(outs))
print('sound hits at', ', '.join(f'{A.start + h:.2f}' for h in hits))
if A.log:
    L = []
    prev = None
    for i, m in enumerate(MV):
        k = m if m in ('CUT', 'FLASH', 'FADE', 'still', 'drift', 'move') else m
        if k != prev: L.append((i / 10, 'picture', k)); prev = k
    L += [(h, 'sound', 'hit') for h in hits] + [(t, 'word', w) for t, w in words]
    L.sort()
    with open(A.log, 'w') as f:
        for t, kind, v in L: f.write(f'{A.start + t:7.2f}  {kind:8s} {v}\n')
    print('log', A.log)

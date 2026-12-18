"""Watch a video the way an editor would, with numbers instead of eyes.
usage: python3 watch.py VIDEO [--start S] [--end S] [--fps F] [--sheet OUT.jpg] [--label NAME]

Prints pacing metrics for the chosen section:
  cuts/min          hard cuts / scene changes (ffmpeg scene score > 0.30)
  change/sec        share of half-second steps where the picture visibly changes (mean abs diff of a small grey frame)
  motion_p50/p90     how much the picture moves per second (mean abs grey diff at 10 fps, 96x54)
  slow_seconds      share of seconds with motion < 2 (screen feels still); longest_slow_s = longest such run
  static runs       stretches of near-frozen picture (> 1.5 s)
Targets (measured Dec 2026 on the user's reference shorts and the America video they liked):
  motion_p50 >= 5.5, slow_seconds <= 0.08, longest_slow_s <= 2.  Poland v2 hook measured 3.5 / 0.27 / 4 -> felt boring.
  audio hits/min    sharp sound onsets (SFX, music hits) found by spectral flux
  silence %         share of 100 ms windows below -45 dBFS
With --sheet it also writes a filmstrip (frames at --fps, 6 per row, timestamped) so the motion can be read in order.
Claude cannot stream video; this is the closest substitute: dense ordered frames + measured rhythm."""
import sys, subprocess, argparse, json
import numpy as np

ap = argparse.ArgumentParser()
ap.add_argument('video'); ap.add_argument('--start', type=float, default=0); ap.add_argument('--end', type=float, default=None)
ap.add_argument('--fps', type=float, default=2); ap.add_argument('--sheet'); ap.add_argument('--label', default='')
ap.add_argument('--json', action='store_true')
A = ap.parse_args()
dur = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', A.video], capture_output=True, text=True).stdout)
end = min(dur, A.end or dur); span = end - A.start
cut = ['-ss', str(A.start), '-t', str(span)]

# --- picture: 10 fps, 96x54 grey ---
W, H, F = 96, 54, 10
raw = subprocess.run(['ffmpeg', '-v', 'error', *cut, '-i', A.video, '-vf', f'fps={F},scale={W}:{H},format=gray', '-f', 'rawvideo', '-'], capture_output=True).stdout
fr = np.frombuffer(raw, np.uint8).reshape(-1, H, W).astype(np.float32)
d = np.abs(np.diff(fr, axis=0)).mean(axis=(1, 2))            # per 0.1 s
# cuts: ffmpeg scene detection
sc = subprocess.run(['ffmpeg', '-v', 'info', *cut, '-i', A.video, '-vf', "select='gt(scene,0.30)',showinfo", '-f', 'null', '-'], capture_output=True, text=True).stderr
cuts = sc.count('pts_time:')
# half-second change: compare frames 0.5 s apart
step = F // 2
h = np.abs(fr[step:] - fr[:-step]).mean(axis=(1, 2))[::step]
changing = float((h > 2.0).mean()) if len(h) else 0
# static runs (10 fps diff < 0.6 for > 1.5 s)
st = d < 0.6; runs = []; i = 0
while i < len(st):
    if st[i]:
        j = i
        while j < len(st) and st[j]: j += 1
        if (j - i) / F > 1.5: runs.append((round(A.start + i / F, 1), round((j - i) / F, 1)))
        i = j
    else: i += 1

# --- sound ---
SR = 16000
au = subprocess.run(['ffmpeg', '-v', 'error', *cut, '-i', A.video, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True).stdout
a = np.frombuffer(au, np.float32)
hits = 0; sil = 0
if len(a) > SR:
    n = 512; frames = len(a) // n
    X = np.abs(np.fft.rfft(a[:frames * n].reshape(frames, n) * np.hanning(n), axis=1))
    flux = np.maximum(0, np.diff(np.log1p(X), axis=0)).sum(1)
    thr = np.median(flux) + 2.5 * flux.std()
    pk = np.where((flux[1:-1] > thr) & (flux[1:-1] >= flux[:-2]) & (flux[1:-1] >= flux[2:]))[0]
    if len(pk): pk = pk[np.insert(np.diff(pk) > int(0.12 * SR / n), 0, True)]
    hits = len(pk)
    w = a[:len(a) // 1600 * 1600].reshape(-1, 1600)
    sil = float((20 * np.log10(np.sqrt((w ** 2).mean(1)) + 1e-9) < -45).mean())

ps = d[:len(d) // F * F].reshape(-1, F).mean(1)               # motion per second
slow = ps < 2.0; srun = 0; best = 0
for x in slow: srun = srun + 1 if x else 0; best = max(best, srun)
m = dict(label=A.label or A.video.split('/')[-1][:40], section=f'{A.start:.0f}-{end:.0f}s', cuts_per_min=round(cuts / span * 60, 1),
         change_per_halfsec=round(changing, 2), motion_p50=round(float(np.median(ps)), 2), motion_p90=round(float(np.percentile(ps, 90)), 2), slow_seconds=round(float(slow.mean()), 2), longest_slow_s=best,
         static_runs=len(runs), static_share=round(sum(r[1] for r in runs) / span, 2), longest_static=sorted(runs, key=lambda r: -r[1])[:4],
         audio_hits_per_min=round(hits / span * 60, 1), silence_share=round(sil, 2))
print(json.dumps(m) if A.json else '\n'.join(f'{k:20s} {v}' for k, v in m.items()))

if A.sheet:
    from PIL import Image, ImageDraw
    vw, vh = map(int, subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'v', '-show_entries', 'stream=width,height', '-of', 'csv=p=0', A.video], capture_output=True, text=True).stdout.split()[0].split(','))
    th = 180 if vw >= vh else 300; tw = int(round(th * vw / vh / 2)) * 2      # keep the aspect (vertical shorts stay vertical)
    raw = subprocess.run(['ffmpeg', '-v', 'error', *cut, '-i', A.video, '-vf', f'fps={A.fps},scale={tw}:{th}', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], capture_output=True).stdout
    im = np.frombuffer(raw, np.uint8).reshape(-1, th, tw, 3)
    cols = 6 if vw >= vh else 10; rows = (len(im) + cols - 1) // cols
    S = Image.new('RGB', (cols * tw, rows * th))
    for k, f in enumerate(im):
        p = Image.fromarray(f); ImageDraw.Draw(p).text((4, 4), f'{A.start + k / A.fps:.1f}', fill=(255, 255, 0))
        S.paste(p, ((k % cols) * tw, (k // cols) * th))
    S.save(A.sheet, quality=75)

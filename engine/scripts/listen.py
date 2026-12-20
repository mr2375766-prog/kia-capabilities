"""Listen to voice files: score how natural / human each one sounds, so Claude can compare voices it cannot hear.
usage: python3 listen.py FILE.wav|mp3 [...] [--text "the script line"] [--json out.json]

For each file it reports:
  natural   UTMOS22-strong naturalness, the MOS 1-5 a listening panel would give (>=4 sounds human, <3.5 robotic).
            Model: SpeechMOS (MIT), https://github.com/tarepan/SpeechMOS  ->  git clone it to /root/utmos/SpeechMOS
            (or set SPEECHMOS=path); weights download from its GitHub release on first use.
  pitch     how much the voice moves up and down (std of pitch in semitones; < 2 = flat/monotone, 3-5 = lively narrator)
  rate      speaking speed in words per minute (documentaries: about 140-165)
  pauses    pauses longer than 0.25 s per minute (natural speech breathes; 0 = run-on robot)
  heard     what Whisper understands (with --text: word error rate against the script, i.e. clarity / pronunciation)
Needs: pip install librosa praat-parselmouth openai-whisper torch
"""
import sys, os, json, argparse, re
import numpy as np, librosa, torch, parselmouth

ap = argparse.ArgumentParser()
ap.add_argument('files', nargs='+')
ap.add_argument('--text')
ap.add_argument('--json')
ap.add_argument('--asr', default='base.en')
a = ap.parse_args()

sys.path.insert(0, os.environ.get('SPEECHMOS', '/root/utmos/SpeechMOS'))
from speechmos.utmos22.strong.model import UTMOS22Strong
mos = UTMOS22Strong()
sd = torch.hub.load_state_dict_from_url(
    'https://github.com/tarepan/SpeechMOS/releases/download/v1.0.0/utmos22_strong_step7459_v1.pt', map_location='cpu')
mos.load_state_dict(sd); mos.eval()

import whisper
asr = whisper.load_model(a.asr)
norm = lambda s: re.sub(r"[^a-z0-9' ]", ' ', s.lower()).split()

def wer(ref, hyp):
    r, h = norm(ref), norm(hyp); d = np.arange(len(h) + 1)
    for i in range(1, len(r) + 1):
        prev, d[0] = d.copy(), i
        for j in range(1, len(h) + 1):
            d[j] = min(prev[j] + 1, d[j - 1] + 1, prev[j - 1] + (r[i - 1] != h[j - 1]))
    return d[len(h)] / max(1, len(r))

out = []
for f in a.files:
    y, _ = librosa.load(f, sr=16000, mono=True)
    dur = len(y) / 16000
    with torch.no_grad():
        # score in 10 s windows (the model was trained on short utterances), averaged by length
        win, sc, wt = 160000, [], []
        for s in range(0, len(y), win):
            seg = y[s:s + win]
            if len(seg) < 16000: continue
            sc.append(float(mos(torch.from_numpy(seg)[None], 16000)[0])); wt.append(len(seg))
        nat = float(np.average(sc, weights=wt)) if sc else float('nan')
    snd = parselmouth.Sound(y, 16000)
    f0 = snd.to_pitch(time_step=.01, pitch_floor=60, pitch_ceiling=400).selected_array['frequency']
    f0 = f0[f0 > 0]
    st = float(np.std(12 * np.log2(f0 / np.median(f0)))) if len(f0) > 20 else float('nan')
    # pauses: runs of low energy > 0.25 s between speech
    rms = librosa.feature.rms(y=y, frame_length=400, hop_length=160)[0]
    quiet = rms < max(1e-4, .08 * np.percentile(rms, 95))
    runs, n = [], 0
    for q in quiet:
        if q: n += 1
        else:
            if n: runs.append(n)
            n = 0
    pauses = sum(1 for r in runs[1:] if r * .01 > .25)
    heard = asr.transcribe(f, fp16=False, language='en')['text'].strip()
    words = len(heard.split())
    r = dict(file=os.path.basename(f), seconds=round(dur, 1), natural=round(nat, 2), pitch_st=round(st, 2),
             wpm=round(words / dur * 60), pauses_per_min=round(pauses / dur * 60, 1), heard=heard)
    if a.text: r['wer'] = round(wer(a.text, heard), 3)
    out.append(r)
    print(f"{r['file']:<28} natural {r['natural']:.2f}/5  pitch {r['pitch_st']:.1f} st  {r['wpm']} wpm  "
          f"pauses {r['pauses_per_min']}/min" + (f"  WER {r['wer']:.0%}" if a.text else ''), flush=True)
if a.json: json.dump(out, open(a.json, 'w'), indent=1)

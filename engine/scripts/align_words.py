"""Word timings that always match the script: Whisper hears each narration segment (no prompt, so it cannot
copy the script back), then the script's own words are aligned to what it heard (difflib on normalised words).
Script words Whisper missed get times interpolated between their matched neighbours, inside the segment.
usage: python3 align_words.py PROJECT_DIR [--model small.en]
reads PROJECT_DIR/voice/vo.wav + segments.json; writes voice/words.json [{w,t,e,seg}] (w = the script's word)"""
import json, os, re, sys, subprocess, difflib
import numpy as np
import whisper

proj = sys.argv[1]
model = sys.argv[sys.argv.index('--model') + 1] if '--model' in sys.argv else 'small.en'
V = os.path.join(proj, 'voice')
SEGS = json.load(open(f'{V}/segments.json'))
SR = 16000
raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', f'{V}/vo.wav', '-ac', '1', '-ar', str(SR), '-f', 's16le', '-'], capture_output=True, check=True).stdout
X = np.frombuffer(raw, np.int16).astype(np.float32) / 32768
M = whisper.load_model(model)
num = {'0': 'zero', '1': 'one', '2': 'two', '3': 'three', '4': 'four', '5': 'five', '6': 'six', '7': 'seven', '8': 'eight', '9': 'nine'}
def norm(z): return re.sub(r"[^a-z0-9]", '', z.lower())
out, bad = [], []
for s in SEGS:
    if s.get('card') or not s.get('text'): continue
    txt = re.sub(r'\[[^\]]*\]', ' ', s['text'])
    sw = txt.split()
    a, b = s['t0'], s['t1']
    clip = X[int(a * SR): int(b * SR)]
    r = M.transcribe(clip, fp16=False, language='en', word_timestamps=True, condition_on_previous_text=False, temperature=0)
    hw = [(x['word'].strip(), a + x['start'], a + x['end']) for g in r['segments'] for x in g.get('words', [])]
    hw = [h for h in hw if h[1] < b + .2]
    A, Bn = [norm(x) for x in sw], [norm(h[0]) for h in hw]
    T = [None] * len(sw)
    for blk in difflib.SequenceMatcher(None, A, Bn, autojunk=False).get_matching_blocks():
        for k in range(blk.size): T[blk.a + k] = (hw[blk.b + k][1], hw[blk.b + k][2])
    # numbers and odd names: try loose matches (prefix) for the rest, in order
    j = 0
    for i in range(len(sw)):
        if T[i]: j = next((q for q in range(len(hw)) if abs(hw[q][1] - T[i][0]) < 1e-6), j); continue
        for q in range(j, min(j + 4, len(hw))):
            if A[i] and Bn[q] and (A[i][:4] == Bn[q][:4]):
                T[i] = (hw[q][1], hw[q][2]); j = q + 1; break
    # interpolate the gaps by character length
    known = [i for i in range(len(sw)) if T[i]]
    matched = len(known) / max(1, len(sw))
    if matched < .6: bad.append((s['i'], round(matched, 2), ' '.join(h[0] for h in hw)[:120]))
    edges = [(-1, a)] + [(i, T[i][0]) for i in known] + [(len(sw), b)]
    for (i0, t0), (i1, t1) in zip(edges, edges[1:]):
        gap = list(range(i0 + 1, i1))
        if not gap: continue
        st = T[i0][1] if i0 >= 0 and T[i0] else t0
        L = [len(sw[i]) + 1 for i in gap]; tot = sum(L); acc = 0
        for i, l in zip(gap, L):
            T[i] = (st + (t1 - st) * acc / tot, st + (t1 - st) * (acc + l) / tot); acc += l
    for i, x in enumerate(sw):
        out.append({'w': x, 't': round(T[i][0], 3), 'e': round(T[i][1], 3), 'seg': s['i']})
    print(f"{s['i']:3d} {matched:4.0%} {' '.join(h[0] for h in hw)[:90]}")
json.dump(out, open(f'{V}/words.json', 'w'))
print('words', len(out), 'low-match segments:', bad)

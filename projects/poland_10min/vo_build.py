"""Hook voice -> assets/vo.wav + words.json (same method as the America video, a little less slowed).
Pauses are cut into real silences found in the audio, so no word is clipped."""
import json, subprocess, re, numpy as np
SR = 44100; TEMPO = 0.96; LEAD = 0.6
BASE = 0.18                                   # extra pause after every sentence
EXTRA = {'itself.': .45, '1919.': .40, 'redrawn.': .30, 'moved.': .15}   # story beats that need air
src = json.load(open('voice/hook_v0_words.json'))
W = [w for w in src['words'] if w['type'] == 'word' and not w['text'].startswith('[')]
a = np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i','assets/hook_v0.mp3','-af',f'atempo={TEMPO}',
     '-f','f32le','-ac','1','-ar',str(SR),'-'], capture_output=True, check=True).stdout, np.float32)
# silences in the slowed audio
hop = 441; e = np.sqrt(np.convolve(a**2, np.ones(1100)/1100, 'same')[::hop]); db = 20*np.log10(e+1e-6); quiet = db < db.max()-40
def gap_mid(t0, t1):
    """middle of the longest quiet run between t0 and t1 (slowed-audio seconds)"""
    i0, i1 = int(t0*SR/hop), int(t1*SR/hop)+1; best = None; s = None
    for i in range(i0, i1+1):
        q = i < len(quiet) and quiet[i]
        if q and s is None: s = i
        if (not q or i == i1) and s is not None:
            if best is None or i-s > best[1]-best[0]: best = (s, i)
            s = None
    return (best[0]+best[1])/2*hop/SR if best else (t0+t1)/2
cuts = []
for i, w in enumerate(W[:-1]):
    if re.search(r'[.?!…]$', w['text']):
        t = gap_mid(w['end']/TEMPO - .35, W[i+1]['start']/TEMPO + .05)
        cuts.append((t, BASE + EXTRA.get(w['text'], 0)))
out = [np.zeros(int(LEAD*SR), np.float32)]; pos = 0
for t, ln in cuts:
    j = int(t*SR); out += [a[pos:j], np.zeros(int(ln*SR), np.float32)]; pos = j
out.append(a[pos:]); out.append(np.zeros(int(.8*SR), np.float32))
x = np.concatenate(out)
m = lambda t: LEAD + t/TEMPO + sum(ln for tc, ln in cuts if tc <= t/TEMPO)
words = [{'w': w['text'], 't': round(m(w['start']), 3), 'e': round(m(w['end']), 3)} for w in W]
subprocess.run(['ffmpeg','-y','-v','error','-f','f32le','-ac','1','-ar',str(SR),'-i','-','-c:a','pcm_s16le','assets/vo.wav'], input=x.tobytes(), check=True)
json.dump(words, open('words.json','w'))
open('words.txt','w').write('\n'.join(f"{w['t']:7.2f} {w['e']:7.2f}  {w['w']}" for w in words))
print('dur', round(len(x)/SR, 2), 'words', len(words), 'cuts', len(cuts))

"""Full narration -> assets/vo_full.wav + words_full.json.
Hook (0-51.8 s) is kept exactly as approved (assets/vo.wav, words.json); the chapters follow it.
Same method and tempo as the hook: pauses are cut into real silences found in the audio, so no word is clipped."""
import json, subprocess, re, numpy as np
SR = 44100; TEMPO = 0.96
TITLE = 3.0                      # after the hook: title card "THE COUNTRY THAT MOVED"
CHAP = 2.4                       # before each later chapter: chapter card
BASE = 0.30                      # extra air after every sentence (maps need time to move)
TAIL = 7.0                       # end card after the last word
EXTRA = {'watching.': .5, 'Poland.': .25, 'vanished.': .45, 'table.': .4, 'back.': .3, 'Vistula.': .3, 'years.': .5,
         'twenty.': .5, 'ruins.': .5, 'Holocaust.': 1.2, 'too.': .2, 'another.': .6, 'final.': .2, 'passport.': .3, 'since.': .9}
hook = np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i','assets/vo.wav','-f','f32le','-ac','1','-ar',str(SR),'-'],
                     capture_output=True, check=True).stdout, np.float32)
words = json.load(open('words.json'))
for w in words: w['ch'] = 0
out = [hook, np.zeros(int(TITLE*SR), np.float32)]; cur = len(hook)/SR + TITLE
hop = 441
# Deeper-explanation lines (voice/inserts.mp3, same voice), each spliced in after one sentence of the chapters.
INS_AFTER = {(0, 109): 0, (0, 214): 1, (0, 231): 2, (1, 227): 3, (1, 400): 4, (2, 17): 5, (2, 202): 6}
INS_POST = [.5, .7, .45, .55, 1.3, .55, .6]          # air after each inserted line
ia = np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i','voice/inserts.mp3','-af',f'atempo={TEMPO}','-f','f32le','-ac','1','-ar',str(SR),'-'],
                   capture_output=True, check=True).stdout, np.float32)
IS = json.load(open('voice/inserts_words.json'))['segments']
def cut_min(t0, t1):
    i0, i1 = int(t0*SR), int(t1*SR); e = np.convolve(ia[i0:i1]**2, np.ones(441)/441, 'same'); return (i0 + int(np.argmin(e)))
bnd = [0] + [cut_min(IS[i][-1]['e']/TEMPO - .02, IS[i+1][0]['t']/TEMPO + .02) for i in range(6)] + [len(ia)]
PIECES = []
for i in range(7):
    p = ia[bnd[i]:bnd[i+1]].copy(); f = int(.012*SR); p[:f] *= np.linspace(0, 1, f); p[-f:] *= np.linspace(1, 0, f)
    PIECES.append((p, [{'w': w['w'], 't': w['t']/TEMPO - bnd[i]/SR, 'e': w['e']/TEMPO - bnd[i]/SR} for w in IS[i]]))
def quiet_runs(a):
    e = np.sqrt(np.convolve(a**2, np.ones(1100)/1100, 'same')[::hop]); db = 20*np.log10(e+1e-6); return db < db.max()-40
chap = 0; marks = []
for k in range(3):
    a = np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f'assets/ch_part{k}.mp3','-af',f'atempo={TEMPO}','-f','f32le','-ac','1','-ar',str(SR),'-'],
                      capture_output=True, check=True).stdout, np.float32)
    q = quiet_runs(a)
    def gap_mid(t0, t1):
        i0, i1 = max(0, int(t0*SR/hop)), int(t1*SR/hop)+1; best = None; s = None
        for i in range(i0, i1+1):
            qq = i < len(q) and q[i]
            if qq and s is None: s = i
            if (not qq or i == i1) and s is not None:
                if best is None or i-s > best[1]-best[0]: best = (s, i)
                s = None
        return (best[0]+best[1])/2*hop/SR if best else (t0+t1)/2
    W = [w for w in json.load(open(f'voice/ch_part{k}_words.json'))['words'] if w['type'] == 'word']
    cuts = []                                  # (slowed time, length, chapter start?)
    for i, w in enumerate(W):
        if w['text'].startswith('['):
            if w['text'] == '[serious]':
                t = 0.0 if i == 0 else gap_mid(W[i-1]['end']/TEMPO - .35, W[i+1]['start']/TEMPO + .05)
                cuts.append((t, (0 if (k == 0 and i == 0) else CHAP), True, None))
            continue
        if re.search(r'[.?!…:]$', w['text']) and i+1 < len(W) and not W[i+1]['text'] == '[serious]':
            if w['text'].endswith(':'): ln = .12
            else: ln = BASE + EXTRA.get(w['text'], 0)
            t = gap_mid(w['end']/TEMPO - .35, W[i+1]['start']/TEMPO + .05)
            if (k, i) in INS_AFTER:
                n = INS_AFTER[(k, i)]; p = PIECES[n][0]
                cuts.append((t, ln + len(p)/SR + BASE + INS_POST[n], False, (n, ln)))
            else: cuts.append((t, ln, False, None))
    cuts = [c if len(c) == 4 else c + (None,) for c in cuts]
    cuts.sort(key=lambda c: c[0])
    pos = 0; ins_words = []
    for t, ln, isch, ins in cuts:
        j = int(t*SR); out.append(a[pos:j]); pos = j
        if ins is None: out.append(np.zeros(int(round(ln*SR)), np.float32)); continue
        n, pre = ins; p, pw = PIECES[n]
        z0 = int(round(pre*SR)); z1 = int(round(ln*SR)) - z0 - len(p)
        out += [np.zeros(z0, np.float32), p, np.zeros(z1, np.float32)]
        base = cur + t + sum(c[1] for c in cuts if c[0] < t) + z0/SR
        ins_words.append((t, [{'w': w['w'], 't': round(base + w['t'], 3), 'e': round(base + w['e'], 3), 'ins': n} for w in pw]))
    out.append(a[pos:])
    m = lambda t: cur + t/TEMPO + sum(c[1] for c in cuts if c[0] <= t/TEMPO + 1e-6)
    for i, w in enumerate(W):
        if w['text'] == '[serious]':
            chap += 1; marks.append(round(m(w['start']) - (0 if (k == 0 and i == 0) else CHAP) + .0, 3)); continue
        if w['text'].startswith('['): continue
        words.append({'w': w['text'], 't': round(m(w['start']), 3), 'e': round(m(w['start']) + (w['end']-w['start'])/TEMPO, 3), 'ch': chap})
        for tc, iw in ins_words:
            if iw and 'ch' not in iw[0] and i+1 < len(W) and w['end']/TEMPO - .4 <= tc <= W[i+1]['start']/TEMPO + .06:
                for x in iw: x['ch'] = chap
                words.extend(iw)
    cur += len(a)/SR + sum(c[1] for c in cuts)
out.append(np.zeros(int(TAIL*SR), np.float32))
x = np.concatenate(out)
subprocess.run(['ffmpeg','-y','-v','error','-f','f32le','-ac','1','-ar',str(SR),'-i','-','-c:a','pcm_s16le','assets/vo_full.wav'], input=x.tobytes(), check=True)
json.dump({'words': words, 'chapters': marks, 'duration': round(len(x)/SR, 3)}, open('words_full.json', 'w'))
open('words_full.txt', 'w').write('\n'.join(f"{w['t']:7.2f} {w['e']:7.2f} c{w['ch']} {w['w']}" for w in words))
print('dur', round(len(x)/SR, 2), 'words', len(words), 'chapter starts', marks)

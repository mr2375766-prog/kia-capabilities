"""Voice a REDRAWN script.md (narrator + characters) with the free local voice (kvoice.py) -> one narration track + timings.
usage: python3 vo_script.py PROJECT_DIR [--only CH]      (reads PROJECT_DIR/script.md, writes PROJECT_DIR/voice/)

script.md format (see projects/russia_15min/script.md):
  # CAST ... N=am_fenrir · RED=am_puck · ...      voices per speaker (first line that starts with "#   " or "# CAST")
  # CH n | TITLE                                  chapter: CHAP s of silence before it (room for the chapter card)
  plain paragraph                                 the narrator
  NAME: line                                      a character (or the mascot) speaks, in its own voice
  {skit KEY} ... {/skit}                          the lines between belong to cartoon scene KEY
  [pause s]                                       silence inside a line
Writes voice/vo.wav (48 kHz mono), voice/segments.json [{i,ch,title,skit,spk,text,t0,t1}] and
voice/words.json [{w,t,e,seg}] (Whisper word timings on each segment, shifted to the track's clock).
"""
import os, re, sys, json, argparse
import numpy as np, soundfile as sf
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import kvoice

ap = argparse.ArgumentParser(); ap.add_argument('proj'); ap.add_argument('--chap', type=float, default=2.6)
ap.add_argument('--lead', type=float, default=.6); ap.add_argument('--tail', type=float, default=6.0)
a = ap.parse_args()
src = open(os.path.join(a.proj, 'script.md')).read()
cast = dict(re.findall(r'([A-Z]+)=([a-z]{2}_[a-z]+)', ''.join(l for l in src.splitlines(True) if l.startswith('#'))))
cast.setdefault('N', 'am_fenrir')

# ---- parse into segments ----
segs, ch, title, skit, para = [], 0, '', None, []
def flush():
    if para:
        segs.append(dict(ch=ch, title=title, skit=skit, spk='N', text=' '.join(para))); para.clear()
for line in src.splitlines():
    s = line.strip()
    m = re.match(r'# CH (\d+) \| (.+)', s)
    if m: flush(); ch, title = int(m.group(1)), m.group(2).strip(); segs.append(dict(ch=ch, title=title, card=True)); continue
    if s.startswith('#'): continue
    m = re.match(r'\{skit (\w+)\}', s)
    if m: flush(); skit = m.group(1); continue
    if s == '{/skit}': flush(); skit = None; continue
    m = re.match(r'([A-Z]{2,}): (.+)', s)
    if m: flush(); segs.append(dict(ch=ch, title=title, skit=skit, spk=m.group(1), text=m.group(2))); continue
    if not s: flush(); continue
    para.append(s)
flush()

# ---- voice them ----
os.makedirs(os.path.join(a.proj, 'voice'), exist_ok=True)
SR = kvoice.SR
track, t, prev = [np.zeros(int(a.lead * SR), np.float32)], a.lead, None
def put(x):
    global t
    track.append(x); t += len(x) / SR
out = []
for i, g in enumerate(segs):
    if g.get('card'):
        if i > 0: put(np.zeros(int(a.chap * SR), np.float32))
        out.append(dict(i=i, ch=g['ch'], title=g['title'], card=True, t0=round(t, 3), t1=round(t, 3))); prev = None; continue
    # gaps between speakers: a quick reply inside a skit, a beat when a scene starts or ends
    if prev is not None:
        same_scene = g['skit'] == prev['skit']
        put(np.zeros(int((.28 if same_scene and g['skit'] else .75 if not same_scene else .55) * SR), np.float32))
    v = cast.get(g['spk'], 'am_fenrir')
    sp = .76 if g['spk'] == 'N' else .9      # characters talk a bit quicker and livelier than the narrator
    y = kvoice.synth(g['text'], voice=v, speed=sp, tail=False)
    y = y / max(1e-6, np.percentile(np.abs(y), 99.5)) * (.55 if g['spk'] == 'N' else .58)
    t0 = t; put(y)
    out.append(dict(i=i, ch=g['ch'], title=g['title'], skit=g['skit'], spk=g['spk'], voice=v, text=g['text'], t0=round(t0, 3), t1=round(t, 3)))
    print(f"{t0:7.1f}-{t:7.1f}  ch{g['ch']} {g['skit'] or '':10} {g['spk']:8} {g['text'][:60]}", flush=True)
    prev = g
put(np.zeros(int(a.tail * SR), np.float32))
y = np.concatenate(track)
y = np.clip(y, -.98, .98)
wav = os.path.join(a.proj, 'voice', 'vo.wav')
import subprocess
tmp = wav + '.24k.wav'; sf.write(tmp, y, SR)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', tmp, '-ar', '48000', wav], check=True); os.remove(tmp)
json.dump(out, open(os.path.join(a.proj, 'voice', 'segments.json'), 'w'), indent=1)
print(f'vo.wav {t:.1f} s, {len(out)} segments')

# ---- word timings, segment by segment (exact clock, no drift) ----
import whisper
M = whisper.load_model('base.en'); W = []
for o in out:
    if o.get('card'): continue
    seg = y[int(o['t0'] * SR): int(o['t1'] * SR) + int(.1 * SR)]
    p = os.path.join(a.proj, 'voice', '_seg.wav'); sf.write(p, seg, SR)
    r = M.transcribe(p, fp16=False, language='en', word_timestamps=True, initial_prompt=o['text'])
    for s in r['segments']:
        for w in s['words']:
            W.append(dict(w=w['word'].strip(), t=round(o['t0'] + w['start'], 3), e=round(o['t0'] + w['end'], 3), seg=o['i']))
os.remove(p)
json.dump(W, open(os.path.join(a.proj, 'voice', 'words.json'), 'w'))
print(f'words.json {len(W)} words')

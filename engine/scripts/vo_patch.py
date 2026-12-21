"""Re-voice only some segments of a finished REDRAWN narration, keeping every other segment's timing.
usage: python3 vo_patch.py PROJECT_DIR SEG [SEG ...]
Each listed segment is re-synthesised from the CURRENT script.md text (matched by order: the script is re-parsed the
same way as vo_script.py, so segment numbers must not have changed). Pronunciation fixes from PRON are applied
only to the audio; the text in segments.json and words.json keeps the real spelling.
The new audio goes into the old slot [t0, t1 + gap to the next segment]: shorter -> silence after it, longer ->
sped up just enough (ffmpeg atempo). Whisper word timings for those segments are redone; voice/ backups get .bak.
"""
import os, re, sys, json, shutil, subprocess
import numpy as np, soundfile as sf
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import kvoice

PRON = {'Kaliningrad': os.environ.get('PRON_KAL', 'Kah-leeningrad')}     # tested 21 Dec 2026: Whisper hears these as the real word in am_fenrir and am_puck

proj, ids = sys.argv[1], [int(x) for x in sys.argv[2:]]
V = os.path.join(proj, 'voice')
segs = json.load(open(V + '/segments.json'))
words = json.load(open(V + '/words.json'))
for f in ('vo.wav', 'segments.json', 'words.json'):
    if not os.path.exists(f'{V}/{f}.bak'): shutil.copy(f'{V}/{f}', f'{V}/{f}.bak')

# re-parse script.md exactly like vo_script.py to get the new texts
src = open(os.path.join(proj, 'script.md')).read()
new, ch, skit, para = [], 0, None, []
def flush():
    if para: new.append(dict(spk='N', text=' '.join(para))); para.clear()
for line in src.splitlines():
    s = line.strip()
    if re.match(r'# CH (\d+) \| (.+)', s): flush(); new.append(dict(card=True)); continue
    if s.startswith('#'): continue
    m = re.match(r'\{skit (\w+)\}', s)
    if m: flush(); continue
    if s == '{/skit}': flush(); continue
    m = re.match(r'([A-Z]{2,}): (.+)', s)
    if m: flush(); new.append(dict(spk=m.group(1), text=m.group(2))); continue
    if not s: flush(); continue
    para.append(s)
flush()
assert len(new) == len(segs), (len(new), len(segs))

y48, SR48 = sf.read(V + '/vo.wav', dtype='float32')
SR = kvoice.SR
import whisper
M = whisper.load_model('base.en')
by_i = {s['i']: s for s in segs}
for i in ids:
    o = by_i[i]; n = new[i]
    assert n['spk'] == o['spk'], (i, n, o)
    nxt = min((s['t0'] for s in segs if s['t0'] > o['t0'] + 1e-6), default=len(y48) / SR48)
    slot = nxt - o['t0'] - .25                          # keep at least a 0.25 s breath before the next segment
    text = n['text']
    for k, v in PRON.items(): text = text.replace(k, v)
    sp = .76 if o['spk'] == 'N' else .9
    y = kvoice.synth(text, voice=o['voice'], speed=sp, tail=False)
    y = y / max(1e-6, np.percentile(np.abs(y), 99.5)) * (.55 if o['spk'] == 'N' else .58)
    p = V + '/_p.wav'; sf.write(p, y, SR)
    dur = len(y) / SR
    tempo = dur / slot if dur > slot else 1.0
    q = V + '/_q.wav'
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', p, '-af', f'atempo={tempo:.4f}', '-ar', str(SR48), q], check=True)
    z, _ = sf.read(q, dtype='float32')
    a = int(round(o['t0'] * SR48)); b = int(round(nxt * SR48))
    y48[a:b] = 0
    y48[a:a + len(z)] = z[:b - a]
    t1 = o['t0'] + len(z) / SR48
    print(f'seg {i}: old {o["t1"] - o["t0"]:.2f}s new {dur:.2f}s slot {slot:.2f}s tempo {tempo:.3f}')
    o['text'] = n['text']; o['t1'] = round(t1, 3)
    sf.write(q, z, SR48)
    r = M.transcribe(q, fp16=False, language='en', word_timestamps=True, initial_prompt=n['text'])
    words = [w for w in words if w['seg'] != i]
    for s in r['segments']:
        for w in s['words']:
            words.append(dict(w=w['word'].strip(), t=round(o['t0'] + w['start'], 3), e=round(o['t0'] + w['end'], 3), seg=i))
    os.remove(p); os.remove(q)
words.sort(key=lambda w: w['t'])
sf.write(V + '/vo.wav', y48, SR48)
json.dump(segs, open(V + '/segments.json', 'w'), indent=1)
json.dump(words, open(V + '/words.json', 'w'))
print('patched', ids)

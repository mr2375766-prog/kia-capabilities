"""Captions (.srt) from word timings: python3 mk_srt.py WORDS.json OUT.srt
Cues of at most 2 lines x 42 characters and 6 s, broken at sentence ends; prints the start of every #SEC section."""
import json, sys
W = json.load(open(sys.argv[1]))
W = W['words'] if isinstance(W, dict) else W
secs = [w['t'] for w in W if w['w'] == '#SEC']
W = [w for w in W if w['w'] != '#SEC' and not w['w'].endswith(']')]
def ts(t): h, r = divmod(t, 3600); m, s = divmod(r, 60); return f'{int(h):02d}:{int(m):02d}:{int(s):02d},{int(round((s % 1) * 1000)) % 1000:03d}'
cues, cur = [], []
for i, w in enumerate(W):
    cur.append(w)
    txt = ' '.join(x['w'] for x in cur)
    nxt = W[i + 1] if i + 1 < len(W) else None
    end = w['w'][-1] in '.?!…' or w['w'].endswith('."')
    if nxt is None or end or len(txt) + len(nxt['w']) > 80 or nxt['t'] - cur[0]['t'] > 6 or (w['w'][-1] in ',:;' and len(txt) > 50):
        cues.append(cur); cur = []
out = []
for k, c in enumerate(cues):
    a = c[0]['t']; b = c[-1].get('e', c[-1]['t'] + .35) + .3
    if k + 1 < len(cues): b = min(b, cues[k + 1][0]['t'] - .05)
    txt = ' '.join(x['w'] for x in c)
    if len(txt) > 42:
        sp = txt.rfind(' ', 0, len(txt) // 2 + 6); txt = txt[:sp] + '\n' + txt[sp + 1:]
    out.append(f'{k + 1}\n{ts(a)} --> {ts(b)}\n{txt}\n')
open(sys.argv[2], 'w').write('\n'.join(out))
print(len(cues), 'cues; sections', [f'{int(t // 60)}:{int(t % 60):02d}' for t in secs])

"""Mouth-open track for the cartoon layer: vo.wav -> RMS at FPS -> values 0..9.
Usage: python3 lip.py VO.wav OUT.json [--fps 30]
The JSON {fps, v:[...]} goes into project.json as "lip" (engine reads P.lip)."""
import sys, json, subprocess, numpy as np
src, out = sys.argv[1], sys.argv[2]
fps = int(sys.argv[sys.argv.index('--fps')+1]) if '--fps' in sys.argv else 30
sr = 16000
raw = subprocess.run(['ffmpeg','-v','error','-i',src,'-ac','1','-ar',str(sr),'-f','s16le','-'],capture_output=True,check=True).stdout
x = np.frombuffer(raw, np.int16).astype(np.float32)/32768
hop = sr//fps; n = len(x)//hop
rms = np.sqrt((x[:n*hop].reshape(n,hop)**2).mean(1)+1e-12)
db = 20*np.log10(rms)
ref = np.percentile(db[db>-60], 95) if (db>-60).any() else -20
v = np.clip((db-(ref-30))/30, 0, 1)
v = np.convolve(v, [.25,.5,.25], 'same')
json.dump({'fps':fps,'v':[int(round(q*9)) for q in v]}, open(out,'w'), separators=(',',':'))
print(f'{n} frames, {n/fps:.1f} s')

"""'Watch' and 'listen to' a video (yours or a reference).
usage: python3 watch.py VIDEO OUT_DIR [seconds_between_frames=0.6]
Writes sheet_*.jpg (frames with timestamps - open them with the Read tool),
audio.png (waveform + spectrogram - open it too) and prints loudness and the spoken-phrase timings.
It does NOT let a model literally hear: it shows when things are loud, quiet, bassy or bright."""
import sys, os, subprocess, re, json
from PIL import Image, ImageDraw
v, out = sys.argv[1], sys.argv[2]; step = float(sys.argv[3]) if len(sys.argv) > 3 else .6; os.makedirs(out, exist_ok=True)
run = lambda *a: subprocess.run(a, capture_output=True, text=True)
info = json.loads(run('ffprobe','-v','error','-show_format','-show_streams','-of','json',v).stdout)
dur = float(info['format']['duration']); kinds = [s['codec_type'] for s in info['streams']]
print(f'duration {dur:.2f}s  streams {kinds}')
if 'video' in kinds:
    times = [i*step for i in range(int(dur/step)+1) if i*step < dur-.02]; page = []
    for n, t in enumerate(times):
        subprocess.run(['ffmpeg','-y','-v','error','-ss',str(t),'-i',v,'-frames:v','1','-vf','scale=480:-2',out+'/_f.jpg'])
        if not os.path.exists(out+'/_f.jpg'): continue
        im = Image.open(out+'/_f.jpg').convert('RGB'); os.remove(out+'/_f.jpg')
        d = ImageDraw.Draw(im); d.rectangle((0,0,64,18), fill='black'); d.text((5,3), f'{t:6.2f}s', fill='yellow'); page.append(im)
        if len(page) == 16 or n == len(times)-1:
            w, h = page[0].size; rows = (len(page)+3)//4; s = Image.new('RGB', (w*4, h*rows))
            for i, p in enumerate(page): s.paste(p, ((i%4)*w, (i//4)*h))
            name = f'{out}/sheet_{t:06.2f}.jpg'; s.save(name, quality=85); print('frames ->', name); page = []
if 'audio' in kinds:
    subprocess.run(['ffmpeg','-y','-v','error','-i',v,'-filter_complex',
      '[0:a]asplit[a][b];[a]showwavespic=s=1600x240:colors=0x49b6ff[w];[b]showspectrumpic=s=1600x420:legend=0[s];[w][s]vstack','-frames:v','1',out+'/audio.png'])
    print('sound picture ->', out+'/audio.png', f'(left edge 0s, right edge {dur:.1f}s)')
    e = run('ffmpeg','-i',v,'-vn','-af','ebur128=peak=true','-f','null','-').stderr.split('Summary:')[-1]
    print('loudness:', ' '.join(e.split()))
    s = run('ffmpeg','-i',v,'-vn','-af','silencedetect=n=-35dB:d=0.25','-f','null','-').stderr
    st = [float(x) for x in re.findall(r'silence_start: ([\d.]+)', s)]; en = [float(x) for x in re.findall(r'silence_end: ([\d.]+)', s)]
    a = 0.; print('sound phrases (between quiet gaps; run on a voice-only file to time the narration):')
    for x, y in zip(st, en + [dur]):
        if x - a > .15: print(f'  {a:6.2f} - {x:6.2f}')
        a = y
    if dur - a > .15: print(f'  {a:6.2f} - {dur:6.2f}')

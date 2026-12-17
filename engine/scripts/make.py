"""usage: python3 make.py PROJECT_DIR stills T1 T2 ...   test frames (check these before rendering)
       python3 make.py PROJECT_DIR clean  T1 ...      same without captions (thumbnail base)
       python3 make.py PROJECT_DIR render             render in chunks; RUN AGAIN until it says ALL DONE
       (after changing anything, delete build/seg_*.mp4 for the affected frames first: chunk = 120 frames)
       python3 make.py PROJECT_DIR final OUT.mp4      sound + join + loudness -> finished video"""
import sys, os, json, subprocess, time, math
proj = os.path.abspath(sys.argv[1]); cmd = sys.argv[2]; rest = sys.argv[3:]
here = os.path.dirname(os.path.abspath(__file__)); b = proj + '/build'
P = json.load(open(proj + '/project.json')); fps = P.get('fps', 30); N = int(round(P['duration']*fps)); C = 120
import shutil
if not os.path.isdir(b): sys.exit('no build folder yet: run  python3 build.py PROJECT_DIR SOURCES_DIR  first')
for f in ('scene.js','index.html','render.js'): shutil.copy(os.path.join(here,'..','engine',f), b)
shutil.copy(proj + '/project.json', b)          # edits to project.json take effect without rebuilding
chunks = [(a, min(N, a+C)) for a in range(0, N, C)]
if cmd in ('stills','clean'):
    subprocess.run(['node','render.js','test' if cmd=='stills' else 'clean', *rest], cwd=b, check=True)
elif cmd == 'render':
    t0 = time.time(); last = 0
    for a, z in chunks:
        if os.path.exists(f'{b}/seg_{a:05d}.mp4'): continue
        if time.time() - t0 + max(last, 0) > 520: sys.exit('time budget reached - run the same command again')
        s = time.time(); subprocess.run(['node','render.js','seg',str(a),str(z)], cwd=b, check=True); last = time.time()-s
    print('ALL DONE')
elif cmd == 'final':
    miss = [a for a,_ in chunks if not os.path.exists(f'{b}/seg_{a:05d}.mp4')]
    if miss: sys.exit(f'render first, missing chunks starting at frames {miss}')
    subprocess.run([sys.executable, here + '/synth.py', proj], check=True)
    open(b + '/list.txt','w').write(''.join(f"file 'seg_{a:05d}.mp4'\n" for a,_ in chunks))
    subprocess.run(['ffmpeg','-y','-v','error','-f','concat','-safe','0','-i',b+'/list.txt','-i',b+'/mix.wav','-map','0:v','-map','1:a',
      '-c:v','libx264','-b:v','6500k','-maxrate','8500k','-bufsize','13M','-preset','medium','-pix_fmt','yuv420p',
      '-af','loudnorm=I=-14:TP=-1.5:LRA=11','-ar','48000','-c:a','aac','-b:a','192k','-movflags','+faststart','-shortest', rest[0]], check=True)
    print('written', rest[0])

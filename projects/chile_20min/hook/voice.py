import json,sys,re,numpy as np,soundfile as sf
from kokoro_onnx import Kokoro
K=Kokoro('/root/tts/kokoro-v1.0.onnx','/root/tts/voices-v1.0.bin')
voice=sys.argv[1] if len(sys.argv)>1 else 'am_fenrir'; out=sys.argv[2] if len(sys.argv)>2 else 'vo.wav'
L=[]
for ln in open('hook_script.md'):
    if ln.startswith('#') or '|' not in ln: continue
    k,sp,pa,tx=[x.strip() for x in ln.split('|',3)]; tx=re.sub(r'\[|\]','',tx); L.append((k,float(sp),float(pa),tx))
sr=24000;buf=[np.zeros(int(.5*sr))];t=.5;seg=[]
for k,sp,pa,tx in L:
    a,s=K.create(tx,voice=voice,speed=sp,lang='en-us')
    # trim leading/trailing silence so pauses are exactly ours
    nz=np.where(np.abs(a)>.01)[0]; a=a[max(0,nz[0]-240):nz[-1]+480] if len(nz) else a
    seg.append({"k":k,"text":tx,"t":round(t,3),"e":round(t+len(a)/sr,3)}); buf+=[a,np.zeros(int(pa*sr))]; t+=len(a)/sr+pa
x=np.concatenate(buf); x=x/np.abs(x).max()*.89; sf.write(out,x,sr)
fps=30;hop=sr//fps;n=len(x)//hop;rms=np.sqrt((x[:n*hop].reshape(n,hop)**2).mean(1)+1e-12);db=20*np.log10(rms)
ref=np.percentile(db[db>-60],95);v=np.clip((db-(ref-30))/30,0,1);v=np.convolve(v,[.25,.5,.25],'same')
json.dump({"fps":fps,"dur":round(t,2),"seg":seg,"lip":[round(float(q),2) for q in v]},open(out.replace('.wav','.json'),'w'))
print(voice,round(t,1))

# Full-video voices with Chatterbox. Narrator = built-in voice; others prompted by Kokoro clips (synthetic voices).
import sys, json, time, os, numpy as np, soundfile as sf, torch, librosa
sys.path.insert(0,'/home/user/kia-capabilities/engine/scripts')
import kvoice
from chatterbox.tts import ChatterboxTTS
torch.manual_seed(11)
m=ChatterboxTTS.from_pretrained(device='cpu'); SR=m.sr
REF="Hi! I made breakfast for both of us, I hope you are hungry. It is a beautiful morning, isn't it?"
refs={'J':('af_nicole',1.0),'M':('af_bella',1.0),'B':('am_adam',0.95),'MOM':('af_sarah',0.95),'T':('af_sky',1.05)}
os.makedirs('vo3_lines',exist_ok=True)
for k,(v,sp) in refs.items():
    r=kvoice.synth(REF,voice=v,speed=sp,tail=False); sf.write(f'vo3_lines/ref_{k}.wav',librosa.resample(r.astype(np.float32),orig_sr=kvoice.SR,target_sr=SR),SR)
P={'N':dict(exaggeration=0.65,cfg_weight=0.4,temperature=0.8),
   'J':dict(audio_prompt_path='vo3_lines/ref_J.wav',exaggeration=0.55,cfg_weight=0.5),
   'M':dict(audio_prompt_path='vo3_lines/ref_M.wav',exaggeration=0.6,cfg_weight=0.5),
   'B':dict(audio_prompt_path='vo3_lines/ref_B.wav',exaggeration=0.5,cfg_weight=0.5),
   'MOM':dict(audio_prompt_path='vo3_lines/ref_MOM.wav',exaggeration=0.6,cfg_weight=0.5),
   'T':dict(audio_prompt_path='vo3_lines/ref_T.wav',exaggeration=0.65,cfg_weight=0.45)}
S=json.load(open('script3.json'))
def trim(a,th=0.012):
    i=np.where(np.abs(a)>th)[0]; return a[max(0,i[0]-int(.03*SR)):i[-1]+int(.08*SR)] if len(i) else a
for n,(who,kind,text,pad,room) in enumerate(S):
    f=f'vo3_lines/{n:02d}.wav'
    if os.path.exists(f): continue
    t0=time.time(); w=m.generate(text,**P[who]).squeeze(0).numpy().astype(np.float32); w=trim(w)
    if who=='N':
        import subprocess,tempfile
        sf.write('/tmp/claude-0/s/039555878654/scratchpad/n_in.wav',w,SR);subprocess.run(['ffmpeg','-loglevel','error','-y','-i','/tmp/claude-0/s/039555878654/scratchpad/n_in.wav','-af','atempo=1.1','/tmp/claude-0/s/039555878654/scratchpad/n_out.wav']);w,_=sf.read('/tmp/claude-0/s/039555878654/scratchpad/n_out.wav');w=w.astype(np.float32)
    sf.write(f,w,SR)
    print(n,round(time.time()-t0,1),who,text,flush=True)
out=[np.zeros(int(.3*SR),np.float32)]; T=[]; t=.3
for n,(who,kind,text,pad,room) in enumerate(S):
    a,_=sf.read(f'vo3_lines/{n:02d}.wav'); a=a.astype(np.float32)
    env=[round(float(np.sqrt(np.mean(a[i:i+SR//15]**2))),3) for i in range(0,len(a),SR//15)]
    T.append({'s':round(t,2),'e':round(t+len(a)/SR,2),'who':who,'kind':kind,'room':room,'text':text,'env':env}); out+=[a,np.zeros(int(pad*SR),np.float32)]; t+=len(a)/SR+pad
y=np.concatenate(out); sf.write('vo3.wav',y,SR); json.dump(T,open('timing3.json','w')); print('total',len(y)/SR)

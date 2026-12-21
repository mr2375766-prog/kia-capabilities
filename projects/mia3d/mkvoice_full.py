# Full-video voices with Chatterbox. Narrator = built-in voice; others prompted by Kokoro clips (synthetic voices).
import sys, json, time, os, numpy as np, soundfile as sf, torch, librosa
sys.path.insert(0,'/home/user/kia-capabilities/engine/scripts')
import kvoice
from chatterbox.tts import ChatterboxTTS
torch.manual_seed(11)
m=ChatterboxTTS.from_pretrained(device='cpu'); SR=m.sr
REF="Hi! I made breakfast for both of us, I hope you are hungry. It is a beautiful morning, isn't it?"
refs={'J':('af_nicole',1.0),'M':('af_bella',1.0),'I':('af_bella',0.95),'L':('am_michael',1.0),'C':('bm_george',0.9)}
os.makedirs('vo_lines',exist_ok=True)
for k,(v,sp) in refs.items():
    r=kvoice.synth(REF,voice=v,speed=sp,tail=False); sf.write(f'vo_lines/ref_{k}.wav',librosa.resample(r.astype(np.float32),orig_sr=kvoice.SR,target_sr=SR),SR)
P={'N':dict(exaggeration=0.65,cfg_weight=0.4,temperature=0.8),
   'J':dict(audio_prompt_path='vo_lines/ref_J.wav',exaggeration=0.55,cfg_weight=0.5),
   'M':dict(audio_prompt_path='vo_lines/ref_M.wav',exaggeration=0.6,cfg_weight=0.5),
   'I':dict(audio_prompt_path='vo_lines/ref_I.wav',exaggeration=0.35,cfg_weight=0.6),
   'L':dict(audio_prompt_path='vo_lines/ref_L.wav',exaggeration=0.7,cfg_weight=0.45),
   'C':dict(audio_prompt_path='vo_lines/ref_C.wav',exaggeration=0.45,cfg_weight=0.6)}
S=json.load(open('script.json'))
def trim(a,th=0.012):
    i=np.where(np.abs(a)>th)[0]; return a[max(0,i[0]-int(.03*SR)):i[-1]+int(.08*SR)] if len(i) else a
for n,(who,kind,text,pad,room) in enumerate(S):
    f=f'vo_lines/{n:02d}.wav'
    if os.path.exists(f): continue
    t0=time.time(); w=m.generate(text,**P[who]).squeeze(0).numpy().astype(np.float32); sf.write(f,trim(w),SR)
    print(n,round(time.time()-t0,1),who,text,flush=True)
out=[np.zeros(int(.3*SR),np.float32)]; T=[]; t=.3
for n,(who,kind,text,pad,room) in enumerate(S):
    a,_=sf.read(f'vo_lines/{n:02d}.wav'); a=a.astype(np.float32)
    env=[round(float(np.sqrt(np.mean(a[i:i+SR//15]**2))),3) for i in range(0,len(a),SR//15)]
    T.append({'s':round(t,2),'e':round(t+len(a)/SR,2),'who':who,'kind':kind,'room':room,'text':text,'env':env}); out+=[a,np.zeros(int(pad*SR),np.float32)]; t+=len(a)/SR+pad
y=np.concatenate(out); sf.write('vo_full.wav',y,SR); json.dump(T,open('timing_full.json','w')); print('total',len(y)/SR)

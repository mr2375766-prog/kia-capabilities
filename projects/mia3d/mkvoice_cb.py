# Expressive voice with Chatterbox (MIT). Narrator = model's built-in voice; Jess = Kokoro af_nicole clip as voice prompt.
import sys, json, time, numpy as np, soundfile as sf, torch
sys.path.insert(0,'/home/user/kia-capabilities/engine/scripts')
import kvoice, librosa
from chatterbox.tts import ChatterboxTTS
torch.manual_seed(7)
m=ChatterboxTTS.from_pretrained(device='cpu'); SR=m.sr
ref=kvoice.synth("Hi! I made breakfast for both of us, I hope you are hungry. It is a beautiful morning, isn't it?",voice='af_nicole',speed=1.0,tail=False)
sf.write('jess_ref.wav',librosa.resample(ref.astype(np.float32),orig_sr=kvoice.SR,target_sr=SR),SR)
N=dict(exaggeration=0.65,cfg_weight=0.4,temperature=0.8); J=dict(audio_prompt_path='jess_ref.wav',exaggeration=0.55,cfg_weight=0.5)
S=[("What if you woke up tomorrow... and could hear every single thought around you?",N,.3),
("At first? It's kind of amazing.",N,.3),
("I really hope she likes my pancakes.",J,.3),
("Your roommate smiles at you. But her lips... never move.",N,.3),
("Please don't notice I burned them. Again.",J,.4),
("Okay. This is going to be a very interesting day.",N,.6)]
def trim(a,th=0.012):
    i=np.where(np.abs(a)>th)[0]; return a[max(0,i[0]-int(.03*SR)):i[-1]+int(.08*SR)] if len(i) else a
out=[np.zeros(int(.3*SR),np.float32)]; T=[]; t=.3
for s,kw,pad in S:
    t0=time.time(); w=m.generate(s,**kw).squeeze(0).numpy().astype(np.float32); a=trim(w)
    print(round(time.time()-t0,1),'s',s,flush=True)
    T.append([round(t,2),round(t+len(a)/SR,2)]); out+=[a,np.zeros(int(pad*SR),np.float32)]; t+=len(a)/SR+pad
y=np.concatenate(out); sf.write('vo.wav',y,SR); json.dump(T,open('timing.json','w')); print(json.dumps(T),len(y)/SR)

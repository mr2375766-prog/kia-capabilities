import sys, json, numpy as np, soundfile as sf
sys.path.insert(0,'/home/user/kia-capabilities/engine/scripts')
import kvoice
SR=kvoice.SR
N='af_heart'; L='bm_george'
S=[("What if you woke up one morning, and could hear everyone's thoughts?",N,1.0,.3),
("You walk into the café. And suddenly, it's loud.",N,1.0,.25),
("I'm so late!",'bm_lewis',1.05,.12),
("Where's my coffee?",'af_sky',1.05,.12),
("Muffin. Muffin.",'am_michael',1.0,.3),
("Okay. That's a lot.",N,.95,.35),
("You put on your headphones. It doesn't help.",N,.95,.3),
("Then, a quiet voice behind you.",N,.95,.3),
("She's so pretty. Why can't I just say hi?",'bm_george',.9,.4),
("Maybe this power isn't so bad.",N,.95,.35),
("Muffin.",'am_michael',.95,.35),
("And then... he turns around.",N,.92,.3)]
out=[np.zeros(int(.25*SR),np.float32)]; T=[]; t=.25
for s,v,sp,pad in S:
    a=kvoice.synth(s,voice=v,speed=sp,comma=.14,stop=.22,tail=False)
    T.append([round(t,2),round(t+len(a)/SR,2)]); out+=[a,np.zeros(int(pad*SR),np.float32)]; t+=len(a)/SR+pad
y=np.concatenate(out); sf.write('vo.wav',y,SR); json.dump(T,open('timing.json','w')); print(T,len(y)/SR)

import sys, json, numpy as np, soundfile as sf
sys.path.insert(0,'/home/user/kia-capabilities/engine/scripts')
import kvoice
SR=kvoice.SR
N='af_heart'; L='bm_george'
S=[("What if you woke up one morning, and could read your crush's mind?",N,1.0),
("You walk into the café. There he is. Leo. Your heart is pounding.",N,1.0),
("You listen closely. And his thoughts are...",N,1.0),
("Muffin. Blueberry muffin. Muffin.",L,.95),
("Okay. Fine. At least he's honest.",N,1.0),
("Then the barista calls your name. And Leo thinks...",N,1.0),
("She's so pretty. Why can't I just say hi?",L,.95)]
out=[np.zeros(int(.25*SR),np.float32)]; T=[]; t=.25
for s,v,sp in S:
    a=kvoice.synth(s,voice=v,speed=sp,comma=.14,stop=.22,tail=False)
    T.append([round(t,2),round(t+len(a)/SR,2)]); out+=[a,np.zeros(int(.3*SR),np.float32)]; t+=len(a)/SR+.3
y=np.concatenate(out); sf.write('vo.wav',y,SR); json.dump(T,open('timing.json','w')); print(T,len(y)/SR)

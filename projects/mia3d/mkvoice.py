import sys, json, numpy as np, soundfile as sf
sys.path.insert(0,'/home/user/kia-capabilities/engine/scripts')
import kvoice
SR=kvoice.SR
N='af_heart'; M='af_nicole'
S=[("What if, one morning, you woke up... and could hear everyone's thoughts?",N,.95,.35),
("I hope she likes the pancakes.",M,1.0,.35),
("Your mom is smiling at the door. But her lips... aren't moving.",N,.95,.35),
("Please don't notice I burned them.",M,1.05,.45),
("Okay. This is going to be interesting.",N,.95,.6)]
out=[np.zeros(int(.4*SR),np.float32)]; T=[]; t=.4
for s,v,sp,pad in S:
    a=kvoice.synth(s,voice=v,speed=sp,comma=.14,stop=.22,tail=False)
    T.append([round(t,2),round(t+len(a)/SR,2)]); out+=[a,np.zeros(int(pad*SR),np.float32)]; t+=len(a)/SR+pad
y=np.concatenate(out); sf.write('vo.wav',y,SR); json.dump(T,open('timing.json','w')); print(T,len(y)/SR)

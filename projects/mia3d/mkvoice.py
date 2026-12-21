import sys, json, numpy as np, soundfile as sf
sys.path.insert(0,'/home/user/kia-capabilities/engine/scripts')
import kvoice
SR=kvoice.SR
N='af_heart'; J='af_nicole'
S=[("What if you woke up tomorrow... and could hear every single thought around you?",N,1.0,.3),
("At first? It's kind of amazing.",N,1.0,.3),
("I really hope she likes my pancakes.",J,1.0,.3),
("Your roommate smiles at you. But her lips... never move.",N,1.0,.3),
("Please don't notice I burned them. Again.",J,1.05,.4),
("Okay. This is going to be a very interesting day.",N,1.0,.6)]
out=[np.zeros(int(.3*SR),np.float32)]; T=[]; t=.3
for s,v,sp,pad in S:
    a=kvoice.synth(s,voice=v,speed=sp,comma=.14,stop=.22,tail=False)
    T.append([round(t,2),round(t+len(a)/SR,2)]); out+=[a,np.zeros(int(pad*SR),np.float32)]; t+=len(a)/SR+pad
y=np.concatenate(out); sf.write('vo.wav',y,SR); json.dump(T,open('timing.json','w')); print(json.dumps(T),len(y)/SR)

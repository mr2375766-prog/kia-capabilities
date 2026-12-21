import sys, json, numpy as np, soundfile as sf
sys.path.insert(0,'/home/user/kia-capabilities/engine/scripts')
import kvoice
SR=kvoice.SR
S=["What if your dog had secretly trained you since the day you were born?",
"You're one day old. Biscuit drops a ball into your crib.",
"You grab it. He checks his stopwatch. Two and a half seconds. Not bad.",
"A year later, he throws two. You catch both.",
"Then comes a third one. But you only have two hands!"]
voice=sys.argv[1] if len(sys.argv)>1 else 'am_michael'; sp=float(sys.argv[2]) if len(sys.argv)>2 else 1.0
out=[np.zeros(int(.25*SR),np.float32)]; T=[]; t=.25
for s in S:
    a=kvoice.synth(s,voice=voice,speed=sp,comma=.12,stop=.2,tail=False)
    T.append([round(t,2),round(t+len(a)/SR,2)]); out+= [a, np.zeros(int(.28*SR),np.float32)]; t+=len(a)/SR+.28
y=np.concatenate(out); sf.write('vo.wav',y,SR); json.dump(T,open('timing.json','w')); print(T, len(y)/SR)

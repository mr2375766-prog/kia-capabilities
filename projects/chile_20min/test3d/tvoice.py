import json,sys,numpy as np,soundfile as sf,subprocess
from kokoro_onnx import Kokoro
K=Kokoro('/root/tts/kokoro-v1.0.onnx','/root/tts/voices-v1.0.bin')
L=[("hello","This is Chile.",.5),
("long","More than four thousand kilometres long,",.25),
("thin","but on average, less than two hundred kilometres wide.",.6),
("shrug","So how does a country end up shaped like a ribbon?",.7),
("march","The answer starts in fifteen forty-one, with a Spanish captain marching south,",.3),
("block","and a people who refused to let him pass.",1.2)]
sr=24000;out=[np.zeros(int(.4*sr))];t=.4;seg=[]
for k,txt,p in L:
    a,s=K.create(txt,voice='am_fenrir',speed=.9,lang='en-us');assert s==sr
    seg.append({"k":k,"text":txt,"t":round(t,3),"e":round(t+len(a)/sr,3)});out+= [a,np.zeros(int(p*sr))];t+=len(a)/sr+p
x=np.concatenate(out);sf.write('vo.wav',x,sr)
fps=30;hop=sr//fps;n=len(x)//hop;rms=np.sqrt((x[:n*hop].reshape(n,hop)**2).mean(1)+1e-12);db=20*np.log10(rms)
ref=np.percentile(db[db>-60],95);v=np.clip((db-(ref-30))/30,0,1);v=np.convolve(v,[.25,.5,.25],'same')
json.dump({"fps":fps,"dur":round(t,2),"seg":seg,"lip":[round(float(q),2) for q in v]},open('vo.json','w'))
print(round(t,2),seg)

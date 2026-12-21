# Hook voice test: several Kokoro voices/speeds, real pauses (silence), reads from SEGS. Usage: python3 hook_tts.py voice speedScale outfile
import sys,json,numpy as np,soundfile as sf
from kokoro_onnx import Kokoro
K=Kokoro('/root/tts/kokoro-v1.0.onnx','/root/tts/voices-v1.0.bin')
# text | speed | pause after (s). Respellings for the TTS only. Facts: facts.md lines (1,089 volunteers ~ 'about a thousand'; 1815 'around eight').
SEGS=[
("In eighteen sixty, one man with about a thousand volunteers conquered an entire KINGDOM.",.86,.7),
("And then... he gave it all away.",.82,1.0),
("Hold that thought. We will come back to him.",.95,.5),
("Rewind to eighteen fifteen. Look at this boot.",.92,.35),
("It is not one country. It is around EIGHT.",.84,.45),
("Kings. Dukes. A Pope. And looming over most of them... Austria.",.88,.55),
("Different flags. Different armies. Different money.",.9,.45),
("So how does a patchwork like this become ONE kingdom... in under fifty years?",.88,.8),
("Stranger still. When Italy was finally born, most Italians did not speak Italian.",.9,.65),
("We will get to the real number.",.92,.55),
("The road there runs through a secret deal with an emperor... a battle so horrific it helped give the world the Red Cross... and a king who kept his old number.",.93,.6),
("But it starts with a disaster.",.82,.45),
("A king who takes on an empire... loses twice... and gives up his crown.",.86,.9),
("I'm Pip. Grab your compass... let's unfold the map.",.92,.4)]
voice=sys.argv[1];sc=float(sys.argv[2]);out=sys.argv[3]
sr=24000;parts=[np.zeros(int(.3*sr),dtype=np.float32)];t=.3;marks=[]
for txt,sp,pa in SEGS:
    a,s=K.create(txt,voice=voice,speed=min(1.3,max(.6,sp*sc)),lang='en-gb' if voice.startswith('b') else 'en-us');assert s==sr
    marks.append((round(t,2),round(t+len(a)/sr,2),txt));parts.append(a.astype(np.float32));t+=len(a)/sr
    parts.append(np.zeros(int(pa*sr),dtype=np.float32));t+=pa
y=np.concatenate(parts);sf.write(out,y,sr);json.dump(marks,open(out+'.json','w'),indent=1);print(voice,sc,'dur',round(len(y)/sr,1))

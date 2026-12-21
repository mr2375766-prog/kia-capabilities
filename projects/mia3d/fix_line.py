# regenerate one narrator line (several takes), keep the take whisper hears right; it must fit the old slot
import sys,json,numpy as np,soundfile as sf,torch,whisper
from chatterbox.tts import ChatterboxTTS
n=int(sys.argv[1]);T=json.load(open('timing_full.json'));l=T[n];slot=T[n+1]['s']-l['s']-0.15
m=ChatterboxTTS.from_pretrained(device='cpu');SR=m.sr;wm=whisper.load_model('base.en')
def trim(a,th=0.012):
    i=np.where(np.abs(a)>th)[0];return a[max(0,i[0]-int(.03*SR)):i[-1]+int(.08*SR)]
for seed in range(1,7):
    torch.manual_seed(seed*31);w=trim(m.generate(l['text'],exaggeration=0.6,cfg_weight=0.45,temperature=0.7).squeeze(0).numpy().astype(np.float32))
    sf.write('/tmp/claude-0/s/039555878654/scratchpad/take.wav',w,SR);txt=wm.transcribe('/tmp/claude-0/s/039555878654/scratchpad/take.wav',language='en')['text']
    print(seed,len(w)/SR,slot,txt,flush=True)
    if len(w)/SR<=slot and "you" in txt.lower() and "it" in txt.lower():
        sf.write(f'vo_lines/{n:02d}.wav',w,SR);v,_=sf.read('vo_full.wav');a=int(l['s']*SR);b=int((T[n+1]['s']-0.05)*SR);v[a:b]=0;v[a:a+len(w)]=w;sf.write('vo_full.wav',v,SR);print('replaced');break

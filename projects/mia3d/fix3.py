# Re-voice one line of vo3 with several takes; keep a take whisper hears right, fitted to the old length exactly.
import sys,json,numpy as np,soundfile as sf,torch,whisper,subprocess
from chatterbox.tts import ChatterboxTTS
n=int(sys.argv[1]);text=sys.argv[2];need=sys.argv[3].lower()
S=json.load(open('script3.json'));who=S[n][0]
old,SR=sf.read(f'vo3_lines/{n:02d}.wav');L=len(old)
m=ChatterboxTTS.from_pretrained(device='cpu');W=whisper.load_model('base.en')
P={'N':dict(exaggeration=0.65,cfg_weight=0.4,temperature=0.8),'M':dict(audio_prompt_path='vo3_lines/ref_M.wav',exaggeration=0.7,cfg_weight=0.5)}[who]
def trim(a,th=0.012):
    i=np.where(np.abs(a)>th)[0];return a[max(0,i[0]-int(.03*SR)):i[-1]+int(.08*SR)]
sc='/tmp/claude-0/s/039555878654/scratchpad/'
for seed in [int(x) for x in (sys.argv[4] if len(sys.argv)>4 else '1,2,3,4,5,6,7,8').split(',')]:
    torch.manual_seed(seed);w=trim(m.generate(text,**P).squeeze(0).numpy().astype(np.float32))
    if who=='N':
        sf.write(sc+'fi.wav',w,SR);subprocess.run(['ffmpeg','-loglevel','error','-y','-i',sc+'fi.wav','-af','atempo=1.1',sc+'fo.wav']);w,_=sf.read(sc+'fo.wav');w=w.astype(np.float32)
    sf.write(sc+'take.wav',w,SR);r=W.transcribe(sc+'take.wav',fp16=False)['text'].strip()
    print(seed,round(len(w)/SR,2),'/',round(L/SR,2),r,flush=True)
    import re
    if need in re.sub(r'[^a-z ]','',r.lower()) and len(w)<=L*1.12:
        if len(w)>L:
            sf.write(sc+'fi.wav',w,SR);subprocess.run(['ffmpeg','-loglevel','error','-y','-i',sc+'fi.wav','-af',f'atempo={len(w)/L+0.005:.3f}',sc+'fo.wav']);w,_=sf.read(sc+'fo.wav');w=w.astype(np.float32)
        out=np.zeros(L,np.float32);out[:min(L,len(w))]=w[:L];sf.write(f'vo3_lines/{n:02d}.wav',out,SR);print('saved',seed);break

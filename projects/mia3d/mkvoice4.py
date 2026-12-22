# Directed voices for script4: each sentence is voiced on its own, several takes are scored
# (right words, falling end on statements, stressed word lifted, pace for the line), the best is kept,
# and sentences are joined with pauses chosen by the line's pace. Resumable.
# usage: python mkvoice4.py NARRATOR_REF   (builtin or a kokoro voice name)
import sys, json, os, re, time, subprocess, numpy as np, soundfile as sf, torch, librosa, whisper
sys.path.insert(0,'/home/user/kia-capabilities/engine/scripts'); import kvoice
from chatterbox.tts import ChatterboxTTS
NREF=sys.argv[1] if len(sys.argv)>1 else 'builtin'
m=ChatterboxTTS.from_pretrained(device='cpu'); SR=m.sr; W=whisper.load_model('base.en')
SC='/tmp/claude-0/s/039555878654/scratchpad/v4/'; os.makedirs(SC,exist_ok=True); os.makedirs('vo4_lines',exist_ok=True)
REF="So there I was, standing in the kitchen at midnight. And honestly? I had no idea what was about to happen. None at all."
refs={'J':('af_nicole',1.0),'M':('af_bella',1.0),'B':('am_adam',0.95),'MOM':('af_sarah',0.95),'T':('af_sky',1.05),'R':('bf_alice',0.9)}
if NREF!='builtin': refs['N']=(NREF,1.0)
for k,(v,sp) in refs.items():
    f=f'vo4_lines/ref_{k}.wav'
    if not os.path.exists(f):
        r=kvoice.synth(REF,voice=v,speed=sp,tail=False); sf.write(f,librosa.resample(r.astype(np.float32),orig_sr=kvoice.SR,target_sr=SR),SR)
BASE={'N':0.7,'J':0.5,'M':0.55,'B':0.45,'MOM':0.5,'T':0.55,'R':0.45}
PACE={'slow':dict(cfg=0.3,ex=-0.05,wpm=(110,165),gap=0.32,ell=0.6),
      'norm':dict(cfg=0.4,ex=0.0,wpm=(140,200),gap=0.18,ell=0.42),
      'fast':dict(cfg=0.48,ex=0.08,wpm=(170,235),gap=0.1,ell=0.28)}
def trim(a,th=0.01):
    i=np.where(np.abs(a)>th)[0]; return a[max(0,i[0]-int(.02*SR)):i[-1]+int(.06*SR)] if len(i) else a
def norm(s):
    s=re.sub(r'(\d+)',lambda m:' '+n2w(m.group(1))+' ',s.lower().replace('%',' percent'))
    return re.sub(r'[^a-z ]','',re.sub(r'-',' ',s)).split()
def chunks(text):
    # split at sentence ends and '...' but never leave a piece under 4 words: short bits stay with their neighbour
    raw=[];buf=''
    for tok in re.split(r'(\.\.\.|(?<=[.?!])\s+)',text):
        if tok is None: continue
        if tok=='...':
            buf+='...'; raw.append((buf.strip(),'ell')); buf=''; continue
        if tok.strip()=='':
            if buf.strip(): raw.append((buf.strip(),'sent'))
            buf=''; continue
        buf+=tok
    if buf.strip(): raw.append((buf.strip(),'end'))
    out=[]
    for t,k in raw:
        if out and (len(out[-1][0].split())<4 or len(t.split())<3):
            out[-1]=(out[-1][0]+' '+t,k)
        else: out.append((t,k))
    if len(out)>1 and len(out[0][0].split())<4: out=[(out[0][0]+' '+out[1][0],out[1][1])]+out[2:]
    return out
ONES='zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split()
TENS='x x twenty thirty forty fifty sixty seventy eighty ninety'.split()
def n2w(n):
    n=int(n)
    if n<20: return ONES[n]
    if n<100: return TENS[n//10]+('' if n%10==0 else ' '+ONES[n%10])
    if n<1000: return ONES[n//100]+' hundred'+('' if n%100==0 else ' '+n2w(n%100))
    return str(n)
def f0st(a):
    a16=librosa.resample(a,orig_sr=SR,target_sr=16000); f0,_,_=librosa.pyin(a16,fmin=80,fmax=500,sr=16000,frame_length=1024,hop_length=160)
    return f0  # 100 frames/s
def score(a,text,who,pace):
    clean=text.replace('*','')
    sf.write(SC+'take.wav',a,SR); r=W.transcribe(SC+'take.wav',fp16=False,word_timestamps=True)
    heard=norm(r['text']); want=norm(clean)
    import difflib; acc=difflib.SequenceMatcher(None,heard,want).ratio()
    s=acc*10-(6 if acc<0.9 else 0); notes=[f'acc{acc:.2f}']
    dur=len(a)/SR; wpm=len(want)/max(dur,0.3)*60; lo,hi=PACE[pace]['wpm']
    if len(want)>=4:
        if wpm<lo: s-= (lo-wpm)/30
        if wpm>hi: s-= (wpm-hi)/14
    notes.append(f'wpm{int(wpm)}')
    f0=f0st(a); v=~np.isnan(f0)
    if v.sum()>20:
        st=12*np.log2(f0[v]/np.median(f0[v])); n=max(3,len(st)//4); slope=np.median(st[-n:])-np.median(st[:n])
        rng=np.percentile(st,95)-np.percentile(st,5)
        q=clean.rstrip().endswith('?')
        if who=='N' and not q: s+= np.clip(-slope,-2,6)*0.35   # statements should fall like a storyteller
        if who=='N': s+= np.clip(rng,0,16)*0.08
        notes.append(f'slope{slope:.1f} rng{rng:.1f}')
        # stressed word: pitch/energy at that word above the rest
        stress=[w.lower() for w in re.findall(r'\*([^*]+)\*',text)]
        if stress:
            words=[w for sgm in r['segments'] for w in sgm.get('words',[])]
            hit=[w for w in words if norm(w['word']) and norm(w['word'])[0] in norm(' '.join(stress))]
            if hit:
                w=hit[0]; i0,i1=int(w['start']*100),int(w['end']*100)+1
                seg=f0[i0:i1]; seg=seg[~np.isnan(seg)]
                rms=librosa.feature.rms(y=a,frame_length=480,hop_length=240)[0]
                e_w=rms[int(w['start']*100):int(w['end']*100)+1].mean() if i1>i0 else 0
                lift=(12*np.log2(np.percentile(seg,90)/np.median(f0[v])) if len(seg)>2 else 0)
                s+= np.clip(lift,-3,6)*0.3 + np.clip(e_w/(rms.mean()+1e-6)-1,-.5,1)*1.5
                notes.append(f'stress{lift:.1f}')
    return s,acc,' '.join(notes)
S=json.load(open('script4.json'))
REV=os.environ.get('REV')=='1'
ORDER=list(enumerate(S))[::-1] if REV else list(enumerate(S))
for n,(who,kind,text,pad,room,pace) in ORDER:
    f=f'vo4_lines/{n:03d}.wav'
    if os.path.exists(f): continue
    t0=time.time(); parts=[]
    for ci,(ct,kindc) in enumerate(chunks(text)):
        tts=ct.replace('*','')
        ex=BASE[who]+PACE[pace]['ex']; cfg=PACE[pace]['cfg']
        if kind=='think': ex-=0.15; cfg=0.35
        kw=dict(exaggeration=float(np.clip(ex,0.3,1.0)),cfg_weight=cfg,temperature=0.8)
        if who!='N' or NREF!='builtin': kw['audio_prompt_path']=f'vo4_lines/ref_{who}.wav'
        best=None
        nt=(2 if len(tts.split())<4 else 3)+(3 if os.environ.get('SEEDOFF') else 0)
        for take in range(nt):
            torch.manual_seed(1000*n+10*ci+take+int(os.environ.get('SEEDOFF','0')))
            a=trim(m.generate(tts,**kw).squeeze(0).numpy().astype(np.float32))
            sc,acc,note=score(a,ct,who,pace)
            print(f'  {n}.{ci} take{take} {sc:.2f} {note} | {tts}',flush=True)
            if best is None or sc>best[0]: best=(sc,a,acc)
            if acc>=0.97 and sc>=9.0+(0.8 if who=='N' else 0): break
            if take>=1 and best[2]>=0.97: break
        a=best[1]
        g=PACE[pace]['ell'] if kindc=='ell' else PACE[pace]['gap']
        parts+= [a, np.zeros(int(g*SR),np.float32)] if kindc!='end' else [a]
    y=np.concatenate(parts); sf.write(f,y,SR)
    print(n,round(time.time()-t0,1),'s',who,pace,round(len(y)/SR,2),text,flush=True)
if REV or any(not os.path.exists(f'vo4_lines/{k:03d}.wav') for k in range(len(S))): sys.exit(0)
# assemble with per-line pads; word timings for lip-sync and cutting on phrases
out=[np.zeros(int(.3*SR),np.float32)]; T=[]; t=.3
for n,(who,kind,text,pad,room,pace) in enumerate(S):
    a,_=sf.read(f'vo4_lines/{n:03d}.wav'); a=a.astype(np.float32)
    env=[round(float(np.sqrt(np.mean(a[i:i+SR//15]**2))),3) for i in range(0,len(a),SR//15)]
    r=W.transcribe(f'vo4_lines/{n:03d}.wav',fp16=False,word_timestamps=True)
    words=[[round(t+w['start'],2),round(t+w['end'],2),w['word'].strip()] for sg in r['segments'] for w in sg.get('words',[])]
    T.append({'s':round(t,2),'e':round(t+len(a)/SR,2),'who':who,'kind':kind,'room':room,'pace':pace,'text':text,'env':env,'words':words})
    out+=[a,np.zeros(int(pad*SR),np.float32)]; t+=len(a)/SR+pad
y=np.concatenate(out); sf.write('vo4.wav',y,SR); json.dump(T,open('timing4.json','w')); print('total',round(len(y)/SR,1),'s')

"""Synthesise the sound design + music, mix them under the voiceover -> PROJECT_DIR/build/mix.wav
usage: python3 synth.py PROJECT_DIR     (cue sheet = project.json "audio")"""
import sys, os, json, numpy as np, wave, subprocess
from scipy import signal
SR=48000
proj=os.path.abspath(sys.argv[1]);P=json.load(open(proj+'/project.json'));A=P['audio']
TOT=P['duration'];n=int(TOT*SR);r=np.random.default_rng(11)
def sos(k,f,o=2): return signal.butter(o,f,k,fs=SR,output='sos')
def filt(x,k,f,o=2): return signal.sosfilt(sos(k,f,o),x,axis=0)
def bus(): return np.zeros((n,2)),np.zeros((n,2))
fxd,fxs=bus();mud,mus=bus()
def put(s,tm,g=1.0,pan=0.0,wet=.2,B=None):
    d,sn=B or (fxd,fxs);i=max(0,int(tm*SR))
    if i>=n:return
    s=s[:n-i]*g
    if s.ndim==1:s=np.stack([s*np.sqrt((1-pan)/2),s*np.sqrt((1+pan)/2)],1)
    d[i:i+len(s)]+=s;sn[i:i+len(s)]+=s*wet
T=lambda d:np.arange(int(d*SR))/SR
def env(t,a,rel):return np.clip(np.minimum(t/a,(len(t)/SR-t)/rel),0,1)
noise=lambda t:r.standard_normal(len(t))
def tone(f,t):return np.sin(2*np.pi*np.cumsum(f*np.ones(len(t)))/SR)
def thud(f0=95,f1=42,d=.9):
    t=T(d);return (tone(f1+(f0-f1)*np.exp(-t*22),t)*np.exp(-t*5.5)+filt(noise(t),'low',900)*np.exp(-t*35)*.5)*np.minimum(t/.003,1)
def pop(f):
    t=T(.09);return tone(f*(1+.7*np.exp(-t*90)),t)*np.exp(-t*55)*np.minimum(t/.002,1)
def drop(f=600):
    t=T(.22);return tone(f*(1+1.8*np.minimum(t/.09,1)),t)*np.exp(-t*20)*np.minimum(t/.004,1)
def click():
    t=T(.06);return filt(noise(t),'band',[1800,5200])*np.exp(-t*110)
def paper():
    t=T(.14);return filt(noise(t),'band',[900,4200])*np.sin(np.pi*t/.14)**3*np.exp(-t*10)
def bell(f,d=1.4):
    t=T(d);return sum(tone(f*m,t)*np.exp(-t*k)*a for m,a,k in ((1,1,3),(2.76,.35,6),(5.4,.12,11)))*np.minimum(t/.003,1)
def sweep(d,lo,hi,peak=.6):
    t=T(d);x=r.standard_normal((len(t),2));o=np.zeros_like(x);u=t/d
    sh=np.where(u<peak,(u/peak)**2,((1-u)/(1-peak))**2);zi=np.zeros((2,2,2))
    for i in range(0,len(t),480):
        fc=lo*(hi/lo)**sh[i];o[i:i+480],zi=signal.sosfilt(sos('band',[fc*.65,fc*1.5]),x[i:i+480],axis=0,zi=zi)
    return o*sh[:,None]
def water(d,lo,hi,rate=28,a=.15,rel=.3):
    t=T(d);s=filt(noise(t),'band',[lo,hi])*.35
    for k in range(int(d*rate)):
        b=drop(r.uniform(lo,lo*3))*r.uniform(.15,.5);i=int(r.uniform(0,max(.01,d-.25))*SR);m=min(len(b),len(t)-i);s[i:i+m]+=b[:m]
    return s*env(t,a,rel)

# ---------- named sound recipes. tm = cue time in seconds ----------
def opening_hit(tm):   put(thud(75,34,1.8),tm,.85,wet=.5);put(sweep(1.0,200,3200,.45),tm-.03,.65,wet=.35);put(sweep(.9,120,900,.7),tm+.47,.35,wet=.3)
def counter(tm,dur=1.3,ticks=20):
    for i in range(ticks):put(click(),tm+dur*(i/ticks)**1.6,.16,pan=-.2+i*.4/ticks)
    put(thud(95,45,.9),tm+dur,.55,wet=.3);put(bell(880,1.0),tm+dur+.02,.09,wet=.5)
def title(tm):         put(sweep(.55,250,2000,.7),tm,.24,wet=.3);put(thud(105,48,.6),tm+.3,.3,wet=.3)
def river_run(tm):     put(water(1.0,350,2200,34,.08,.2),tm,.5,pan=-.2)
def river_dry(tm):
    for i in range(30):put(click(),tm+i*.026+r.uniform(0,.012),r.uniform(.1,.24),pan=-.6+i*.04)
def outline_draw(tm):
    t=T(.9);put(filt(noise(t),'band',[2800,7000])*env(t,.2,.25),tm,.1,wet=.4)
def land(tm):          put(thud(120,40,1.1),tm,.7,wet=.35)
def card_away(tm):     put(sweep(.6,150,1100,.7),tm,.25)
def rivers_ambient(tm):put(water(2.0,500,2600,12,.5,.7),tm,.2,pan=.3)
def flag_flood(tm,pan=0):put(sweep(.9,200,2400,.6),tm,.4,pan=pan,wet=.35);put(bell(1175,1.1),tm+.45,.09,wet=.55)
def line_cut(tm):      put(sweep(.6,700,7000,.7),tm,.42,wet=.4);put(sweep(.5,1800,220,.3),tm+.1,.22);put(bell(1568,1.0),tm+.55,.07,wet=.6)
def split_flood(tm,words_at,letters,pan=0):
    put(sweep(.9,160,1400,.55),tm,.45,pan=pan,wet=.3);put(thud(90,40,1.0),tm+.3,.55,wet=.35)
    for i in range(letters):put(click(),words_at+i*.055,.2,pan=pan);put(pop(640+i*40),words_at+i*.055,.05,pan=pan)
def rumble(tm):
    t=T(1.7);put(filt(noise(t),'low',140,4)*env(t,.3,.5),tm,.7)
def water_flow(tm):    put(water(1.6,600,2400,26,.3,.4),tm,.3,pan=.4)
def sea_swell(tm):
    t=T(1.6);put(filt(r.standard_normal((len(t),2)),'band',[140,2200])*(env(t,.7,.8)**2)[:,None],tm,.5,wet=.35)
def zoom_out(tm):      put(sweep(1.3,250,3000,.6),tm,.5,wet=.3);put(sweep(1.5,150,2600,.55),tm+.4,.6,wet=.4)
def note_f(m):         return 440*2**((m-69)/12)
def pops(tm,count,step=.14):
    scale=[62,64,65,67,69,71,72,74,76,77,79,81,83,84,86,88,89,91,93,95]
    for i in range(count):
        m=scale[min(i,len(scale)-1)];t0=tm+i*step;pan=-.7+1.4*i/max(1,count-1)
        put(pop(note_f(m)),t0,.22,pan=pan,wet=.3);put(click(),t0,.16,pan=pan);put(bell(note_f(m),.5),t0,.05,pan=pan,wet=.4)
def arrive_chord(tm):
    put(thud(80,36,1.5),tm,.65,wet=.5)
    for m in (62,69,74):put(bell(note_f(m),2.2),tm,.07,wet=.6)
def zoom_back(tm):     put(sweep(.9,2400,200,.35),tm,.4,wet=.4)
def question_notes(tm):
    for t0,m in zip([tm,tm+.25,tm+.6],[62,69,74]):put(bell(note_f(m),1.8),t0,.11,wet=.6)
    put(thud(70,30,2.0),tm+.8,.8,wet=.55)
for e in A['events']:
    e=dict(e);name=e.pop('sfx');t=e.pop('t')
    if name not in globals():sys.exit('unknown sfx '+name)
    globals()[name](t,**e)

# ---------- music: warm pad + soft low pulse ----------
CH=[(38,50,57,62,65),(34,46,53,62,65),(41,53,57,60,65),(36,48,55,60,64),(38,50,57,62,69),(34,46,53,62,65)]
def note(m,d):
    t=T(d);f=440*2**((m-69)/12);o=np.zeros((len(t),2))
    for ch,det in ((0,(-.1,.03,.12)),(1,(-.07,-.02,.09))):
        for k in det:
            ff=f*2**(k/12);ph=r.random();o[:,ch]+=sum(np.sin(2*np.pi*h*(ff*t+ph))/h**1.8 for h in range(1,7) if h*ff<5000)
    return o/3
for i,c in enumerate(CH[i%6] for i in range(int(np.ceil(TOT/5.2)))):
    d=6.6;t=T(d);put(filt(sum(note(m,d) for m in c),'low',1100)*env(t,1.6,1.8)[:,None],i*5.2-.4,.02,wet=.5,B=(mud,mus))
t=T(.5);p=tone(55,t)*np.exp(-t*8)*np.minimum(t/.012,1)
for k in np.arange(*A['pulse']):put(p,k,.1,wet=.1,B=(mud,mus))
# reverb
t=T(2.2);ir=filt(r.standard_normal((len(t),2)),'low',5000)*np.exp(-t*3)[:,None];ir[:int(.018*SR)]=0;ir/=np.sqrt((ir**2).sum(0))
rev=lambda s:np.stack([signal.fftconvolve(s[:,c],ir[:,c])[:n] for c in (0,1)],1)
sfx=fxd+rev(fxs)*.8;mus_=mud+rev(mus)*.9
# voice
raw=subprocess.run(['ffmpeg','-v','error','-i',proj+'/assets/'+A['vo'],'-af','highpass=f=65,acompressor=threshold=-20dB:ratio=2.2:attack=8:release=160:makeup=2','-f','f32le','-ac','1','-ar',str(SR),'-'],capture_output=True,check=True).stdout
v=np.frombuffer(raw,'f4').astype(float);
for at,length in sorted(A.get('vo_gaps',[]),reverse=True):   # dramatic pauses inserted into the voice
    cut=int(at*SR);v=np.concatenate([v[:cut],np.zeros(int(length*SR)),v[cut:]])
vo=np.zeros(n);i=int(A['vo_start']*SR);m=min(len(v),n-i);vo[i:i+m]=v[:m]
vo*=.5/np.percentile(np.abs(vo[np.abs(vo)>.01]),99)
# duck music and effects under the voice
e=filt(np.abs(vo),'low',5);e=np.clip(e/np.percentile(e,90),0,1)[:,None]
x=vo[:,None]*np.ones((1,2))+filt(sfx,'high',28)*.55*(1-.4*e)+filt(mus_,'high',40)*(1-.6*e)*.9
x*=env(np.arange(n)/SR,.02,.6)[:,None]
def rms(a):return 20*np.log10(np.sqrt((a**2).mean())+1e-9)
print('voice',rms(vo),'sfx',rms(sfx*.55),'music',rms(mus_*.9),'peak',np.abs(x).max())
x=np.tanh(x*1.05)/np.tanh(1.05) if np.abs(x).max()>.95 else x
x*=min(1,.97/np.abs(x).max())
o=wave.open(proj+'/build/mix.wav','wb');o.setnchannels(2);o.setsampwidth(2);o.setframerate(SR);o.writeframes((x*32767).astype('<i2').tobytes());o.close()

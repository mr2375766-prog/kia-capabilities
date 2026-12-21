# Synthesise music bed + SFX from cues.json, mix with voice.wav, write mix.wav (48 kHz stereo, normalised later with ffmpeg loudnorm).
import json,numpy as np,soundfile as sf
from scipy import signal
SR=48000;rng=np.random.default_rng(7)
C=json.load(open('cues.json'));dur=C['dur'];N=int(dur*SR)+SR
v,vsr=sf.read('voice.wav');v=signal.resample_poly(v,SR,vsr)
V=np.zeros(N);V[:len(v)]=v[:N]
t=np.arange(N)/SR
def lp(x,fc,order=2):b,a=signal.butter(order,fc/(SR/2),'low');return signal.lfilter(b,a,x)
def hp(x,fc):b,a=signal.butter(2,fc/(SR/2),'high');return signal.lfilter(b,a,x)
def place(buf,x,t0,g=1.0):i=int(t0*SR);j=min(len(buf),i+len(x));buf[i:j]+=x[:j-i]*g
def env_ad(n,a,d):e=np.minimum(np.arange(n)/(a*SR+1),1)*np.exp(-np.arange(n)/(d*SR));return e
# ---- music: slow minor pad (Am F C G), swell under reveals ----
chords=[[57,60,64],[53,57,60],[48,52,55],[55,59,62]];mus=np.zeros(N);bar=8.3
for k in range(int(dur/bar)+2):
    ch=chords[k%4];s0=int(k*bar*SR);L=int(bar*1.15*SR);seg=np.zeros(L);tt=np.arange(L)/SR
    for m in ch+[ch[0]-12]:
        f=440*2**((m-69)/12)
        for dt in(-.003,0,.004):seg+=signal.sawtooth(2*np.pi*f*(1+dt)*tt)*.2
    e=np.minimum(tt/1.5,1)*np.minimum((L/SR-tt)/1.8,1);seg=lp(seg,1150)*e
    if s0<N:j=min(N,s0+L);mus[s0:j]+=seg[:j-s0]
# pulse (heartbeat) that rises during the story
beat=np.zeros(N)
for i in range(int(dur/ .9)):
    tt=i*.9;x=np.sin(2*np.pi*55*np.arange(int(.25*SR))/SR)*env_ad(int(.25*SR),.004,.07);place(beat,x,tt,.5 if i%2==0 else .3)
# swells: ramp in 2.5 s before major reveals
sw=np.ones(N)*.35
for tr in [5.3,20.85,53.7,56.76]:
    i0=int((tr-2.5)*SR);i1=int(tr*SR);sw[i0:i1]=np.linspace(.35,1.0,i1-i0);sw[i1:i1+int(1.6*SR)]=np.linspace(1.0,.35,int(1.6*SR))
mus=mus/np.max(np.abs(mus))*sw;beat*=sw
# ---- sfx ----
def whoosh(l=.55):
    n=int(l*SR);x=rng.standard_normal(n);fc=np.linspace(300,5000,n);y=np.zeros(n)
    for b in range(0,n,2048):
        y[b:b+2048]=lp(x[b:b+2048],float(fc[min(b,n-1)]),1)
    return y*np.sin(np.linspace(0,np.pi,n))**2*.5
def hit(l=1.4):n=int(l*SR);tt=np.arange(n)/SR;return (np.sin(2*np.pi*(48+60*np.exp(-tt*9))*tt)*env_ad(n,.002,.45)*1.0+lp(rng.standard_normal(n),2500)*env_ad(n,.001,.12)*.5)
def boom():x=hit(2.2);return x*1.3+lp(rng.standard_normal(len(x)),400)*np.exp(-np.arange(len(x))/(.9*SR))*.5
def chime(f=1318):n=int(1.6*SR);tt=np.arange(n)/SR;return sum(np.sin(2*np.pi*f*m*tt)*a for m,a in[(1,.5),(2.76,.25),(5.4,.12)])*env_ad(n,.002,.5)*.5
def coin():return chime(2093+rng.integers(0,500))*.35
def pop():n=int(.12*SR);tt=np.arange(n)/SR;return np.sin(2*np.pi*(500+900*np.exp(-tt*60))*tt)*env_ad(n,.002,.025)*.5
def stamp():x=hit(.7);return x*.9+hp(rng.standard_normal(len(x)),1500)*env_ad(len(x),.001,.04)*.3
def slam():return hit(1.8)*1.2+hp(rng.standard_normal(int(1.8*SR)),800)*env_ad(int(1.8*SR),.001,.2)*.4
def thud():return hit(.8)*.7
FX={'whoosh':(whoosh,.35),'hit':(hit,.8),'boom':(boom,.9),'chime':(chime,.55),'coin':(coin,.5),'pop':(pop,.5),'stamp':(stamp,.7),'slam':(slam,.85),'thud':(thud,.7)}
sfx=np.zeros(N)
for c in C['cues']:
    f,g=FX[c['k']];x=f();place(sfx,x,max(0,c['t']-(.25 if c['k']=='whoosh' else 0)),g)
# voice ducks music: envelope from voice RMS
env=np.sqrt(signal.lfilter([1/2400]*2400,[1],V**2));duck=1-.55*np.clip(env/ (env.max()*.35),0,1)
bed=(mus*.16+beat*.07)*duck
mix=V*1.0+bed+sfx*.30
mix=np.tanh(mix*.9)
st=np.stack([mix,mix*.98],1)[:int(dur*SR)]
sf.write('mix_raw.wav',st,SR);print('mix',dur,'peak',np.abs(st).max())

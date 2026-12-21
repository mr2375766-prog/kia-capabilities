# SFX + music + VO mix for the full story (story.html). Output mix_full.wav
import numpy as np, soundfile as sf, json
SR=24000; TL=json.load(open('timing_full.json')); vo,_=sf.read('vo_full.wav'); END=TL[-1]['e']+1.6
N=int((END+0.3)*SR); rng=np.random.default_rng(5); mix=np.zeros(N,np.float32); mus=np.zeros(N,np.float32)
def add(x,t,g=1.0,dst=None):
    d=mix if dst is None else dst;i=int(t*SR);
    if i<0:x=x[-i:];i=0
    x=x[:max(0,N-i)];d[i:i+len(x)]+=x*g
def mixs(a,b):
    n=max(len(a),len(b));o=np.zeros(n,np.float32);o[:len(a)]+=a;o[:len(b)]+=b;return o
def tone(f,d,dec=8):t=np.arange(int(d*SR))/SR;return (np.sin(2*np.pi*f*t)*np.exp(-dec*t)).astype(np.float32)
def noise(d,dec=10):t=np.arange(int(d*SR))/SR;return (rng.standard_normal(len(t))*np.exp(-dec*t)).astype(np.float32)
def lp(x,k):return np.convolve(x,np.ones(k)/k,'same').astype(np.float32)
def whoosh(d=.26):t=np.arange(int(d*SR))/SR;return (lp(rng.standard_normal(len(t)),40)*np.sin(np.pi*t/d)**2*3).astype(np.float32)
def pop():return mixs(tone(520,.12,30),tone(260,.15,25)*.7)
def step():return mixs(lp(noise(.06,60),3)*.6,tone(110,.06,40)*.6)
def chime(f=1568):return mixs(tone(f,.7,5)*.5,tone(f*1.5,.6,7)*.25)
def glock(f):return tone(f,.4,8)*.6
def womp():t=np.arange(int(.9*SR))/SR;f=300-190*t/.9;return (np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-2.2*t)*.7).astype(np.float32)
def murmur(d):
    n=rng.standard_normal(int(d*SR));b=lp(n,24)-lp(n,240);t=np.arange(len(b))/SR;return (b*(1+.5*np.sin(t*9)+.3*np.sin(t*23))/1.8).astype(np.float32)
def bell(f):t=np.arange(int(1.4*SR))/SR;return ((np.sin(2*np.pi*f*t)+.4*np.sin(2*np.pi*f*2.76*t)*np.exp(-4*t))*np.exp(-2.5*t)*.6).astype(np.float32)
def steps(t0,t1,g=.35):
    t=t0+.15
    while t<t1-.1:add(step(),t,g);t+=.34
s=lambda i:TL[i]['s'];e=lambda i:TL[i]['e']
# ---- voice: thoughts get an inner echo; the inner critic is darker and wider
v=vo.astype(np.float32).copy()
for k,l in enumerate(TL):
    if l['kind']!='think':continue
    a,b=int(l['s']*SR),min(len(v),int(l['e']*SR)+int(.5*SR));seg=v[a:b].copy()
    taps=((0.09,.35),(0.18,.18)) if l['who']!='I' else ((0.07,.45),(0.15,.35),(0.26,.22),(0.4,.12))
    if l['who']=='I':v[a:b]=lp(seg,3)*1.05
    for d,g in taps:o=int(d*SR);v[a+o:b]+=seg[:len(v[a+o:b])]*g
add(v,0,1.0)
# ---- a soft whoosh on every cut
for i in range(1,len(TL)):add(whoosh(),s(i)-.27,.22)
# ---- bedroom (same beats as the test clip)
WAKE=s(0)+1.15
add(whoosh(.35),WAKE-.25,.6);add(tone(110,.5,6),WAKE,.5);add(noise(.08,40),WAKE,.3)
for i in range(5):add(pop(),WAKE+.35+i*.26,.5)
m=murmur(1.6);add(m*np.linspace(0,1,len(m)),WAKE+.4,.5)
C0=s(1)-.1
for k,f in enumerate([2637,3136,2794,3520,2637]):add(tone(f,.09,25)*.5,C0+.2+k*.13+(k>2)*.4,.22)
for k,f in enumerate([784,988,1175,1568]):add(glock(f),C0+.6+k*.1,.28)
add(tone(660,.12,20),s(3)+3.0,.35);add(tone(495,.16,18),s(3)+3.2,.35)
add(womp(),s(4)+.8,.45);sz=noise(1.8,1.4)*np.linspace(1,.2,int(1.8*SR));add(lp(sz,6),s(4)+.75,.22)
add(tone(196,.6,5),s(5)+1.5,.4);add(tone(293.7,.6,5),s(5)+1.7,.35)
# ---- thought-bubble pops
for i,l in enumerate(TL):
    if l['kind']=='think':add(pop(),l['s']-.15,.5);add(chime(2093 if l['who']!='I' else 523),l['s']-.1,.12 if l['who']!='I' else .2)
# ---- kitchen
steps(s(6)-.1,s(6)+2.6);sz=noise(5,.2)*.5;add(lp(sz,5)*np.linspace(.2,1,len(sz)),s(6),.08)
add(womp(),s(6)+2.4,.35)
add(lp(noise(.18,20),2),s(8)+.55,.5);add(lp(noise(.12,25),2),s(8)+.8,.45)   # crunch
add(lp(noise(.6,4),30)*1.5,s(8)+1.6,.5)                                        # smoky puff
add(tone(196,.9,3),s(10),.18);add(tone(233,.9,3),s(10)+.15,.15)               # sad chord
add(tone(880,.15,15),s(11)+.1,.35);add(whoosh(.2),s(11)-.05,.5)               # snap zoom
for k,f in enumerate([1047,1319,1568,2093]):add(glock(f),s(13)+.2+k*.12,.25)  # aww
# ---- cat
for k,f in enumerate([523,659,784,1047,784,1047,1319]):add(glock(f)*.8,s(16)-.1+k*.09,.25)  # fancy flourish
add(womp(),s(17)+.6,.4)
steps(s(15)-.2,s(15)+2.2)
for k in range(60):t=s(19)+.45+k*.04+rng.random()*.03;add(tone(2400+rng.random()*1800,.03,120),t,.25) # kibble
add(whoosh(.18),s(19)-.1,.5)
# ---- front door
add(bell(659),s(20)-.25,.55);add(bell(523),s(20)+.25,.55)
steps(s(20)+.2,s(20)+2.4);add(lp(noise(.7,3),8)*np.sin(np.linspace(0,3.1,int(.7*SR))),s(20)+2.2,.25)  # door
add(lp(noise(.08,40),2),s(23)+.35,.6)                                          # facepalm slap
add(tone(330,.12,18),s(24)+.4,.3);add(tone(392,.12,18),s(24)+.55,.3)
for k in range(6):add(chime(1568+k*220),s(29)+.9+k*.12,.15)                    # hearts
# ---- bathroom: inner critic drone, then warmth back
d0,d1=s(31)-.3,s(36)+1.2;dn=int((d1-d0)*SR);tt=np.arange(dn)/SR
drone=(np.sin(2*np.pi*55*tt)+.5*np.sin(2*np.pi*82.4*tt)+.25*np.sin(2*np.pi*110.5*tt))*np.minimum(1,tt/1.2)*np.minimum(1,(d1-d0-tt)/1.5)
add(drone.astype(np.float32),d0,.12)
m=murmur(s(32)-s(31));add(m*np.linspace(0,1,len(m)),s(31)+.8,.25)
add(tone(73,1.2,2),s(33)-.05,.5);add(whoosh(.4),s(33)-.3,.4)                   # "It's you."
for k,f in enumerate([523,659,784,1047,1319]):add(glock(f),s(36)+.2+k*.18,.3)  # light returns
# ---- end
for k,f in enumerate([1319,1568,2093]):add(glock(f),e(42)+.1+k*.1,.25)
# ---- music bed: plucks, quieter under speech, dark section gets no plucks
notes=[261.6,329.6,392,329.6,220,277.2,329.6,277.2,174.6,220,261.6,220,196,246.9,293.7,246.9];beat=60/96;t=0.0;i=0
while t<END:
    dark=s(31)-.3<t<s(36)+.3;f=notes[i%16]
    if not dark:
        g=.035 if t<WAKE else .065
        if t>s(37)-.3:g=.075
        add(mixs(tone(f,.35,9)*.5,tone(f*2,.2,14)*.15),t,g,mus)
        if i%4==0:add(tone(f/2,.45,6),t,g+.01,mus)
    t+=beat/2;i+=1
# duck music a little under the voice
env=np.abs(v[:N]) if len(v)>=N else np.pad(np.abs(v),(0,N-len(v)));env=lp(lp(env,2400),2400);duck=1-np.clip(env*6,0,.35)
mix+=mus*duck
fo=int(.5*SR);mix[-fo:]*=np.linspace(1,0,fo)
mix=mix/(np.abs(mix).max()*1.03);sf.write('mix_full.wav',mix,SR);print('ok',len(mix)/SR)

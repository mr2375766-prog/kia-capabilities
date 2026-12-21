import numpy as np, soundfile as sf, json
SR=24000; N=int(20*SR); rng=np.random.default_rng(5)
T=json.load(open('timing.json')); vo,_=sf.read('vo.wav'); mix=np.zeros(N,np.float32)
def add(x,t,g=1.0):
    i=int(t*SR); x=x[:max(0,N-i)]; mix[i:i+len(x)]+=x*g
def mixs(a,b):
    n=max(len(a),len(b)); o=np.zeros(n,np.float32); o[:len(a)]+=a; o[:len(b)]+=b; return o
def tone(f,d,dec=8): t=np.arange(int(d*SR))/SR; return (np.sin(2*np.pi*f*t)*np.exp(-dec*t)).astype(np.float32)
def noise(d,dec=10): t=np.arange(int(d*SR))/SR; return (rng.standard_normal(len(t))*np.exp(-dec*t)).astype(np.float32)
def whoosh(d=.26): t=np.arange(int(d*SR))/SR; n=rng.standard_normal(len(t)); k=np.convolve(n,np.ones(40)/40,'same'); return (k*np.sin(np.pi*t/d)**2*3).astype(np.float32)
def pop(): return mixs(tone(520,.12,30),tone(260,.15,25)*.7)
def step(): return mixs(noise(.05,70)*.7,tone(120,.06,40)*.5)
def chime(f=1568): return mixs(tone(f,.7,5)*.5,tone(f*1.5,.6,7)*.25)
def glock(f): return tone(f,.4,8)*.6
def womp(): t=np.arange(int(.9*SR))/SR; f=300-190*t/.9; return (np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-2.2*t)*.7).astype(np.float32)
def murmur(d):
    n=rng.standard_normal(int(d*SR)); b=np.convolve(n,np.ones(24)/24,'same')-np.convolve(n,np.ones(240)/240,'same')
    t=np.arange(len(b))/SR; env=(1+.5*np.sin(t*9)+.3*np.sin(t*23))/1.8; return (b*env).astype(np.float32)


# thought lines: soft echo so they sound "inside the head"
v=vo.astype(np.float32).copy()
for k in (2,4):
    a,b=int(T[k][0]*SR),int(T[k][1]*SR)+int(.35*SR); seg=v[a:b].copy()
    for d,g in ((0.09,.35),(0.18,.18)):
        o=int(d*SR); v[a+o:b]+=seg[:len(v[a+o:b])]*g
add(v,0,1.0)
WAKE=T[0][0]+1.15
C=[T[1][0]-.1,T[2][0]-.15,T[3][0]+1.9,T[4][0]-.1,T[4][0]+.8,T[5][0]-.1]
for t in C: add(whoosh(),t-.12,.3)
# hook: snap-zoom hit when eyes open, then thoughts flood in
add(whoosh(.35),WAKE-.25,.6); add(tone(110,.5,6),WAKE,.5); add(noise(.08,40),WAKE,.3)
for i in range(5): add(pop(),WAKE+.35+i*.26,.5)
m=murmur(1.6); add(m*np.linspace(0,1,len(m)),WAKE+.4,.5)
# stretch: birds + sparkle
for k,f in enumerate([2637,3136,2794,3520,2637]): add(tone(f,.09,25)*.5,C[0]+.2+k*.13+(k>2)*.4,.22)
for k,f in enumerate([784,988,1175,1568]): add(glock(f),C[0]+.6+k*.1,.28)
# thought bubbles
for t in [T[2][0]-.15,T[4][0]-.15]: add(pop(),t,.6); add(chime(2093),t+.05,.15)
add(tone(660,.12,20),T[3][0]+3.0,.35); add(tone(495,.16,18),T[3][0]+3.2,.35)
sz=noise(1.8,1.4)*np.linspace(1,0.2,int(1.8*SR)); add(np.convolve(sz,np.ones(6)/6,'same').astype(np.float32),C[4],.22)
add(womp(),C[4]+.05,.45)
add(tone(196,.6,5),T[5][0]+1.5,.4); add(tone(293.7,.6,5),T[5][0]+1.7,.35)
for k,f in enumerate([1319,1568,2093]): add(glock(f),T[5][1]-.1+k*.1,.25)
t=0.0;i=0;notes=[261.6,329.6,392,329.6,220,277.2,329.6,277.2,174.6,220,261.6,220,196,246.9,293.7,246.9];beat=60/96
while t<T[5][1]+.6:
    f=notes[i%16];g=.035 if t<WAKE else .07
    add(mixs(tone(f,.35,9)*.5,tone(f*2,.2,14)*.15),t,g)
    if i%4==0:add(tone(f/2,.45,6),t,g+.01)
    t+=beat/2;i+=1
mix=mix[:int((T[5][1]+.6)*SR)]
mix=mix/(np.abs(mix).max()*1.03);sf.write('mix.wav',mix,SR)

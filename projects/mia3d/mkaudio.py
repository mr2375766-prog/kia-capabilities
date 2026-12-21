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

add(vo.astype(np.float32),0,1.0)
cuts=[T[1][0]-.15,T[2][0]+1.9,T[3][0]-.1,T[3][0]+.8,T[4][0]-.1]
for t in cuts: add(whoosh(),t-.12,.3)
# morning: birds + yawn-stretch sparkle
for k,f in enumerate([2637,3136,2794,3520,2637]): add(tone(f,.09,25)*.5,0.5+k*0.13+(k>2)*0.5,.25)
for k,f in enumerate([784,988,1175,1568]): add(glock(f),1.6+k*.1,.28)
add(chime(1568),T[0][1]-.2,.35)
# thought bubbles
for t in [T[1][0]-.15,T[3][0]-.15]: add(pop(),t,.6); add(chime(2093),t+.05,.15)
# lips not moving: tiny comedic double-boop
add(tone(660,.12,20),T[2][0]+2.4,.35); add(tone(495,.16,18),T[2][0]+2.6,.35)
# pancake reveal: sizzle + womp
sz=noise(1.6,1.5)*np.linspace(1,0.2,int(1.6*SR)); add(np.convolve(sz,np.ones(6)/6,'same').astype(np.float32),T[3][0]+.8,.22)
add(womp(),T[3][0]+.85,.45)
# final scheming: low pluck + sparkle
add(tone(196,.6,5),T[4][0]+1.5,.4); add(tone(293.7,.6,5),T[4][0]+1.7,.35)
for k,f in enumerate([1319,1568,2093]): add(glock(f),T[4][1]-.1+k*.1,.25)
t=0.0;i=0;notes=[261.6,329.6,392,329.6,220,277.2,329.6,277.2,174.6,220,261.6,220,196,246.9,293.7,246.9];beat=60/96
while t<T[4][1]+.6:
    f=notes[i%16];add(mixs(tone(f,.35,9)*.5,tone(f*2,.2,14)*.15),t,.07)
    if i%4==0:add(tone(f/2,.45,6),t,.08)
    t+=beat/2;i+=1
mix=mix[:int((T[4][1]+.6)*SR)]
mix=mix/(np.abs(mix).max()*1.03);sf.write('mix.wav',mix,SR)

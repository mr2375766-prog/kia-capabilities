import numpy as np, soundfile as sf, json
SR=24000; N=int(30*SR); rng=np.random.default_rng(5)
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
cuts=[T[1][0],T[2][0]-.1,T[5][0]-.2,T[6][0]-.1,T[7][0]-.1,T[8][0]-.1,T[9][0]-.1,T[10][0]-.1,T[11][0]-.1]
for t in cuts: add(whoosh(),t-.12,.35)
add(chime(),T[0][0]+1.35,.55)
for k,f in enumerate([784,988,1175,1568]): add(glock(f),T[0][0]+1.5+k*.1,.3)
for k in range(8): add(step(),T[1][0]+.2+k*.27,.5)
m=murmur(T[5][0]-(T[1][0]+1.5)); ramp=np.linspace(.0,1,len(m))**1.5; add(m*ramp,T[1][0]+1.5,.9)
for t in [T[2][0],T[3][0],T[4][0]]: add(pop(),t-.15,.55)
add(womp(),T[5][0]+.05,.5)
add(pop(),T[6][0]+.45,.5)
m2=murmur(T[7][0]-(T[6][0]+1.8)); add(m2*np.linspace(.3,1,len(m2)),T[6][0]+1.8,.8)
for k in range(6): add(pop(),T[6][0]+1.85+k*.1,.4)
add(chime(1318),T[8][0]+.3,.25); add(chime(1760),T[8][0]+2.0,.5)
for k,f in enumerate([1047,1319,1568,2093]): add(glock(f),T[9][0]+.1+k*.14,.3)
add(pop(),T[10][0]+.0,.5); add(womp(),T[10][0]+.9,.35)
add(whoosh(.6),T[11][0]+.3,.5); add(tone(110,1.2,2.2),T[11][0]+1.6,.7); add(tone(55,1.4,2),T[11][0]+1.6,.6)
t=0.0;i=0;notes=[261.6,329.6,392,329.6,220,277.2,329.6,277.2,174.6,220,261.6,220,196,246.9,293.7,246.9];beat=60/100
while t<T[11][1]+.6:
    f=notes[i%16];add(mixs(tone(f,.35,9)*.5,tone(f*2,.2,14)*.15),t,.075)
    if i%4==0:add(tone(f/2,.45,6),t,.08)
    t+=beat/2;i+=1
mix=mix/(np.abs(mix).max()*1.03);sf.write('mix.wav',mix,SR)

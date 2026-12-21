import numpy as np, soundfile as sf, json
SR=24000; N=int(20.6*SR); rng=np.random.default_rng(3)
T=json.load(open('timing.json')); vo,_=sf.read('vo.wav'); 
mix=np.zeros(N,np.float32)
def add(x,t,g=1.0):
    i=int(t*SR); x=x[:max(0,N-i)]; mix[i:i+len(x)]+=x*g
def tone(f,d,dec=8,wave='sin'):
    t=np.arange(int(d*SR))/SR; y=np.sin(2*np.pi*f*t)*np.exp(-dec*t); return y.astype(np.float32)
def noise(d,dec=10): t=np.arange(int(d*SR))/SR; return (rng.standard_normal(len(t))*np.exp(-dec*t)).astype(np.float32)
def whoosh(d=.28):
    t=np.arange(int(d*SR))/SR; n=rng.standard_normal(len(t)); k=np.convolve(n,np.ones(40)/40,'same'); return (k*np.sin(np.pi*t/d)**2*3).astype(np.float32)
def mixs(a,b):
    n=max(len(a),len(b)); o=np.zeros(n,np.float32); o[:len(a)]+=a; o[:len(b)]+=b; return o
def pop(): return mixs(tone(520,.12,30),tone(260,.15,25)*.7)
def thud(): return mixs(tone(90,.3,14),noise(.08,40)*.4)
def tick(): return mixs(noise(.03,160)*.8,tone(1800,.03,120)*.3)
def bonk(): return mixs(mixs(tone(180,.35,12),tone(95,.4,10)),noise(.06,50)*.5)
def boing(): 
    t=np.arange(int(.5*SR))/SR; return (np.sin(2*np.pi*(260+120*np.sin(t*30))*t)*np.exp(-6*t)).astype(np.float32)
def ding(): return mixs(tone(1320,.6,6)*.6,tone(1980,.5,8)*.3)
# voice
add(vo.astype(np.float32),0,1.0)
# shot starts: whoosh on cuts
for t in [2.0,T[1][0],5.75,T[2][0],9.2,11.2,T[3][0],T[4][0]]: add(whoosh(),t-.12,.35)
add(boing(),.2,.25)         # WHAT IF pop
add(pop(),2.5,.5)           # SECRETLY
add(pop(),4.5,.4)           # DAY 1
add(thud(),6.95,.6); add(thud(),7.2,.3)   # ball drop
add(pop(),8.5,.6)           # grab
for k in range(9): add(tick(),9.4+k*.2,.6)   # stopwatch ticks
add(ding(),10.2,.5)
add(pop(),11.6,.4)
add(pop(),T[3][0]+.15,.5)   # 1 year later
add(whoosh(.2),T[3][0]+1.05,.3); add(whoosh(.2),T[3][0]+1.1,.25)
add(thud(),T[3][0]+2.0,.5); add(thud(),T[3][0]+2.05,.5)
add(pop(),T[4][0]+.9,.4)
add(whoosh(.5),T[4][0]+2.3,.5)
add(pop(),T[4][0]+1.7,.5)
add(bonk(),T[4][0]+2.9,.9); add(boing(),T[4][0]+3.1,.35)
# music: light pizzicato loop, C major, 112 bpm
bpm=112; beat=60/bpm; notes=[261.6,329.6,392,329.6, 220,277.2,329.6,277.2, 174.6,220,261.6,220, 196,246.9,293.7,246.9]
t=.0; i=0
while t<20.4:
    f=notes[i%16]; add(mixs(tone(f,.35,9)*.5,tone(f*2,.2,14)*.15),t,.13)
    if i%4==0: add(tone(f/2,.45,6),t,.12)
    t+=beat/2; i+=1
# ducking not needed (music low). normalise
mix=mix/ (np.abs(mix).max()*1.03)
sf.write('mix.wav',mix,SR)

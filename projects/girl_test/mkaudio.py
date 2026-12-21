import numpy as np, soundfile as sf, json
SR=24000; N=int(24.2*SR); rng=np.random.default_rng(3)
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

vo,_=sf.read('vo.wav'); add(vo.astype(np.float32),0,1.0)
def chime(f=1568): return mixs(tone(f,.7,5)*.5,tone(f*1.5,.6,7)*.25)
def beep(): return tone(1000,.12,3)
def thump(): return mixs(tone(70,.22,16),tone(110,.15,24)*.5)
def bell(): return mixs(tone(2093,.7,5)*.5,tone(2637,.6,6)*.3)
def glock(f): return tone(f,.4,8)*.6
b=T
for t in [A:=0.0]: pass
# cuts: whoosh
cuts=[b[0][0]+(b[0][1]-b[0][0])*.5,b[1][0],b[1][0]+(b[1][1]-b[1][0])*.5,b[2][0],b[3][0],b[4][0],b[5][0],b[6][0]]
for t in cuts: add(whoosh(.26),t-.14,.35)
for k in range(3): add(beep(),.3+k*.18,.35)             # alarm
add(chime(),b[0][0]+(b[0][1]-b[0][0])*.5+.1,.55)        # powers awaken
for k,f in enumerate([784,988,1175,1568]): add(glock(f),cuts[0]+.3+k*.12,.35)
add(bell(),b[1][0]+.1,.5)                               # door bell
for k in range(7): add(thump(),cuts[2]+k*.7,.5 if k%2==0 else .3)  # heartbeat (two-beat)
for k in range(7): add(thump(),cuts[2]+k*.7+.18,.35)
add(chime(1318),b[2][0]+.9,.3)
for i in range(3): add(pop(),b[3][0]+.7+i*.95,.5)       # muffin pops
add(boing(),b[4][0]+1.0,.3)                              # shrug
add(ding(),b[5][0]+.3,.5); add(pop(),b[5][0]+.35,.5)     # barista call
add(chime(1760),b[6][0]+.55,.5)                          # heart
for k,f in enumerate([1047,1319,1568,2093]): add(glock(f),b[6][0]+1.6+k*.14,.3)
t=0.0;i=0;notes=[261.6,329.6,392,329.6,220,277.2,329.6,277.2,174.6,220,261.6,220,196,246.9,293.7,246.9]
bpm=100;beat=60/bpm
while t<23.8:
    f=notes[i%16];add(mixs(tone(f,.35,9)*.5,tone(f*2,.2,14)*.15),t,.09)
    if i%4==0:add(tone(f/2,.45,6),t,.09)
    t+=beat/2;i+=1
mix=mix/(np.abs(mix).max()*1.03);sf.write('mix.wav',mix,SR)

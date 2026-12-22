# Voice + dense foley + music for story3 (test clip or full). usage: python3 mkaudio3.py timing.json END out.wav
import sys, json, numpy as np, soundfile as sf
TLF=sys.argv[1]; END=float(sys.argv[2]); OUT=sys.argv[3]
TL=json.load(open(TLF)); SR=24000
N=int((END+0.2)*SR); rng=np.random.default_rng(7); fx=np.zeros(N,np.float32); mus=np.zeros(N,np.float32); vo=np.zeros(N,np.float32)
def add(x,t,g=1.0,dst=None):
    d=fx if dst is None else dst;i=int(t*SR)
    if i<0:x=x[-i:];i=0
    x=x[:max(0,N-i)];d[i:i+len(x)]+=x*g
def T(d):return np.arange(int(d*SR))/SR
def mixs(*a):
    n=max(len(x) for x in a);o=np.zeros(n,np.float32)
    for x in a:o[:len(x)]+=x
    return o
def tone(f,d,dec=8):t=T(d);return (np.sin(2*np.pi*f*t)*np.exp(-dec*t)).astype(np.float32)
def sweep(f0,f1,d,dec=3):t=T(d);f=np.linspace(f0,f1,len(t));return (np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-dec*t)).astype(np.float32)
def noise(d,dec=10):t=T(d);return (rng.standard_normal(len(t))*np.exp(-dec*t)).astype(np.float32)
def lp(x,k):return np.convolve(x,np.ones(k)/k,'same').astype(np.float32)
def hp(x,k):return (x-lp(x,k)).astype(np.float32)
def whoosh(d=.25):t=T(d);return (lp(rng.standard_normal(len(t)),30)*np.sin(np.pi*t/d)**2*3).astype(np.float32)
def pop():return mixs(sweep(300,900,.09,20)*.8,tone(520,.1,30)*.4)
def boing():t=T(.5);f=330+90*np.sin(2*np.pi*9*t)*np.exp(-5*t);return (np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-5*t)).astype(np.float32)
def thud(g=1):return mixs(sweep(120,50,.25,12),lp(noise(.06,50),8)*.5)*g
def buzz(d=.35):t=T(d);return (np.sign(np.sin(2*np.pi*170*t))*.5*(0.6+0.4*np.sin(2*np.pi*24*t))*np.minimum(1,t/.01)*np.minimum(1,(d-t)/.02)*lp(np.ones(len(t)),1)).astype(np.float32)*0.5
def ding(f=1568):return mixs(tone(f,.6,6)*.5,tone(f*2.01,.4,9)*.2,tone(f*1.5,.5,8)*.15)
def tap():return mixs(lp(noise(.02,200),2)*.5,tone(1800,.02,200)*.3)
def tick():return mixs(hp(noise(.015,300),3)*.6,tone(3200,.01,400)*.3)
def clink(f):return mixs(tone(f,.25,18)*.6,tone(f*2.7,.15,25)*.3,hp(noise(.01,300),2)*.3)
def shatter():
    o=hp(noise(.5,6),4)*.7
    for k in range(18):o=mixs(o,np.pad(clink(2500+rng.random()*3500)*.5,(int(rng.random()*.35*SR),0)))
    return o
def stab(root=392):   # bright "ta-da" chord for the forced YES
    o=np.zeros(int(.7*SR),np.float32)
    for m in (1,1.26,1.5,2):
        t=T(.7);s=(np.sign(np.sin(2*np.pi*root*m*t))*.25+np.sin(2*np.pi*root*m*t)*.6)*np.exp(-4*t)*np.minimum(1,t/.008);o+=lp(s.astype(np.float32),3)
    return o*.35
def gulp():return sweep(500,180,.18,14)*.7
def trombone():
    o=np.zeros(0,np.float32);fs=[(233,.32),(220,.32),(208,.32),(196,1.0)]
    for f,d in fs:t=T(d);vib=1+0.012*np.sin(2*np.pi*6*t)*(d>.5);s=np.sin(2*np.pi*np.cumsum(f*vib)/SR)+.5*np.sin(2*np.pi*2*np.cumsum(f*vib)/SR)+.3*np.sin(2*np.pi*3*np.cumsum(f*vib)/SR);
    for f,d in fs:
        t=T(d);vib=1+0.012*np.sin(2*np.pi*6*t)*(d>.5);ph=2*np.pi*np.cumsum(f*vib)/SR
        s=(np.sin(ph)+.5*np.sin(2*ph)+.3*np.sin(3*ph))*np.minimum(1,t/.03)*np.minimum(1,(d-t)/.06)
        o=np.concatenate([o,s.astype(np.float32)*.3])
    return lp(o,4)
def riser(d):t=T(d);return (hp(rng.standard_normal(len(t)),6)*(t/d)**2*.5+np.sin(2*np.pi*np.cumsum(np.linspace(200,900,len(t)))/SR)*(t/d)**2*.25).astype(np.float32)
def chirp():f0=2600+rng.random()*1400;return mixs(sweep(f0,f0*1.35,.07,25),np.pad(sweep(f0*1.1,f0*1.5,.06,25),(int(.09*SR),0)))*.4
def stamp():return mixs(thud(1),lp(noise(.05,60),3)*.6)
def squeak():t=T(.25);return (np.sin(2*np.pi*np.cumsum(1400+300*np.sin(2*np.pi*14*t))/SR)*np.exp(-6*t)*.3).astype(np.float32)
s=lambda i:TL[i]['s'];e=lambda i:TL[i]['e']

# ---- voice: Mia's thoughts get a close inner echo
for i,l in enumerate(TL):
    a,_=sf.read(f'vo3_lines/{i:02d}.wav');a=a.astype(np.float32)
    if l['kind']=='think':
        b=a.copy()
        for d,g in ((0.08,.3),(0.17,.15)):o=int(d*SR);b=np.concatenate([b,np.zeros(o,np.float32)]);b[o:o+len(a)]+=a*g
        a=lp(b,2)
    add(a,l['s'],1.0,vo)

# ---- hook (bedroom morning)
for k in range(9):add(chirp(),0.2+k*0.55+rng.random()*.2,.18)          # birds outside
add(tone(900,.08,40),1.55+0.45,.0)
add(pop(),2.0,.6);add(boing(),2.02,.35)                                   # eyes snap open
add(pop(),3.25,.7);add(thud(.6),3.3,.6)                                   # NO appears
add(shatter(),4.2,.55);add(thud(.8),4.25,.5)                              # "Gone." breaks
add(gulp(),5.25,.6)
add(stab(392),5.98,.9);add(boing(),6.0,.35);add(whoosh(.2),5.8,.4)       # YES comes out
# ---- phone buzzing
for b in (0.0,0.9,1.65,2.0,2.25,2.5,2.7,2.85):add(buzz(.16 if b>1.9 else .3),7.2+b,.55);add(ding(1568 if b<1 else 1760),7.2+b+.02,.12)
add(sweep(400,250,.3,6),10.1,.0)
for k in range(8):add(tick(),11.45+k*0.5,.5)
add(ding(2093),11.6,.15)
for k in range(4):add(tap(),12.65+k*.09,.5)
add(tone(1200,.05,60),13.05,.25)
# ---- kitchen: Jess
add(lp(noise(4.5,.05),60)*.15,14.6,.25)                                   # fridge/room hum
for k in range(14):add(clink(1800+rng.random()*2200),16.8+k*0.07,.35)     # wobbling plates
add(tone(1568,.15,20),18.0,.2)
# ---- Mia's inner no
add(whoosh(.3),19.0,.25)
add(thud(.4),21.05,.6)                                                    # hand on chest
add(riser(1.45),23.3,.5)
add(stab(440),24.92,.95);add(boing(),24.95,.4)                            # "Yes! Of course!"
add(pop(),26.65,.5);add(sweep(1200,600,.25,8),26.7,.3)                    # hands to cheeks
add(tone(2400,.05,50),27.0,.3)                                            # sweat drop
add(whoosh(.18),28.65,.4);add(tone(1319,.08,30),28.8,.3)                  # message sent
add(ding(1760),29.5,.25)                                                  # YAY reply
add(thud(1.2),31.1,.7);add(lp(noise(.3,10),20),31.1,.4)                   # flops onto the bed
# ---- boss
add(buzz(.3),32.95,.55);add(buzz(.3),33.4,.55);add(ding(1568),33.0,.15)
for k in range(3):add(tap(),34.6+k*.1,.5)
for k in range(30):add(tick()*.7,35.9+k*.055+rng.random()*.03,.35)        # office keyboard
add(lp(noise(5,.05),80)*.1,35.9,.3)
add(stamp(),38.35,.8);add(stamp(),39.0,.8)                                # SAT / SUN stamped YES
add(stab(415),40.82,1.0);add(boing(),40.85,.4)                            # "Yes, absolutely!"
add(trombone(),43.15,.55)                                                 # weekend died
for k in range(4):add(tone(1900+k*120,.06,40),43.95+k*.35,.25)           # calendar tears
for k in range(4):add(tick(),44.85+k*.5,.55)
add(ding(1047),45.0,.2)

# ---- music: light pizzicato bounce, drops out at "Gone." and under the trombone
notes=[392,494,587,494,440,523,659,523,349,440,523,440,392,494,587,784];beat=60/112;t=0.3;i=0
while t<END-.3:
    quiet=(4.1<t<5.7) or (43.0<t<44.8) or (23.3<t<24.9)
    if not quiet:
        f=notes[i%16];g=.05
        add(mixs(tone(f,.25,14)*.6,tone(f*2,.12,22)*.15),t,g,mus)
        if i%4==0:add(tone(f/2,.4,8),t,g+.02,mus)
        if i%2==1:add(hp(noise(.03,120),2),t,.02,mus)
    t+=beat/2;i+=1
# duck music + fx under the voice
env=lp(lp(np.abs(vo),2400),2400);duck=1-np.clip(env*7,0,.45)
mix=vo*1.0+fx*(1-np.clip(env*4,0,.3))*0.9+mus*duck
fi=int(.25*SR);mix[:fi]*=np.linspace(0,1,fi);fo=int(.45*SR);mix[-fo:]*=np.linspace(1,0,fo)
mix=mix/(np.abs(mix).max()*1.02);sf.write(OUT,mix.astype(np.float32),SR);print('ok',len(mix)/SR)

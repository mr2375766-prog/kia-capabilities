import json, re
WORDS=[w for w in json.load(open('/root/usa10/words.json')) if w['w']!='#SEC']
CUR=0
def w(word,after=None):
    after=CUR if after is None else max(after,CUR)
    N=lambda z:re.sub(r'[^\w.$¢\'-]','',z.lower()).rstrip('.')
    k=N(word)
    for x in WORDS:
        if x['t']>=after-.01 and N(x['w']).startswith(k): return x['t']
    raise SystemExit(f'word not found: {word} after {after}')
DUR=613.5; VO_END=603.0
sc=[]; cam=[]
def S(**k): sc.append(k); return k
def C(t,lon,lat,d,pit=86,head=0): cam.append([round(t,2),lon,lat,d,pit,head])
def zf(names,flag,a,b,**k): return S(type='zflag',names=names if isinstance(names,list) else [names],flag=flag,t=[a,b],**k)
def cn(text,a,b,ll=None,xy=None,**k): return S(type='cname',text=text,t=[a,b],**({'lonlat':ll} if ll else {'xy':xy}),**k)
def yr(text,a,b,xy=(960,300),**k): return S(type='year',text=text,t=[a,b],xy=list(xy),**k)
def st(text,a,b,ll=None,xy=None,**k): return S(type='stat',text=text,t=[a,b],**({'lonlat':ll} if ll else {'xy':xy}),**k)
def tg(text,a,b,xy,**k): return S(type='tag',text=text,t=[a,b],xy=list(xy),**k)
def pn(glyph,a,b,ll,**k): return S(type='pin',glyph=glyph,t=[a,b],lonlat=ll,**k)
def rt(path,a,b,**k): return S(type='route',path=path,t=[a,b],**k)
def fl(t,al=.5): return S(type='flash',t=t,alpha=al)
B='#2fa8ff'; GOLD='#ffd21e'; RED='#ff2a3c'
NOLA=[-90.07,29.95]; DC=[-77.04,38.9]
MISS=[[-95.2,47.6],[-93.2,45],[-91.2,43],[-91,40],[-90.2,38.6],[-89.2,37],[-90,35],[-91.1,33],[-91.4,31],[-90.1,30],[-89.4,29.2]]
s13=['s13_'+c for c in ['NH','MA','RI','CT','NY','NJ','PA','DE','MD','VA','NC','SC','GA']]

# ============ HOOK 0 - 47 ============
C(0,-75.5,39.5,34,86,0); C(6.6,-77,38.5,31,86,0)
t=w('1783'); yr('1783',t,7.2,(1400,330))
zf(s13,'us',w('thin'),7.4,step=.06)
C(7.6,-98,41,60,86,0); C(13.6,-112,40,72,86,0)
zf(['us48','alaska','hawaii'],'us',w('stretches'),16.9,alpha=.85,sep=True)
S(type='arrow',**{'from':[-121.5,37],'to':[-156.5,21.5],'t':[w('reaches'),16.9],'draw':.9,'bend':-.12})
st('×4',w('four'),17.6,xy=[1450,330],size=190,color='#fff',glow='#2fa8ff')
C(17.6,-99,40,58,86,0); C(24.6,-97,40,55,86,0)
zf('us48','us',17.6,25.2,alpha=.35)
pn('$',w('bought'),25.2,[-99,42],color='#18a34a',size=44)
S(type='swords',points=[[-117,37],[-111.5,35]],t=[w('won',19),25.2],step=.15)
S(type='xmark',t=[w('taken'),25.2],lonlat=[-104,40],size=46)
C(25.3,-97,41,50,86,0)
zf('louisiana','us',w('doubled'),30.2,alpha=.92); fl(w('doubled'),.45)
tg('3¢ / ACRE',w('three',25),30.1,(1220,800),size=66,color='#139a3a')
C(30.4,-150,61.5,40,86,0); C(36.3,-151,61,44,86,0)
zf('alaska','us',w('mocked'),36.4,alpha=.9)
S(type='bubble',text="SEWARD'S FOLLY",t=[w('dumbest'),36.3],lonlat=[-150,64],offset=[330,60],size=42)
pn('star',w('gold',30),36.3,[-165.4,64.5],color='#f2b300',label='GOLD')
C(36.6,-98,40,62,86,0); C(42,-97,40,58,86,0)
zf(s13,'us',w('thirteen',36),42.1,step=.03)
S(type='zone2',names=['us48','alaska','hawaii'],t=[w('biggest'),42.1],color=B,alpha=.25)
cn('HOW?',w('become',36),42.0,xy=[960,520],size=200)
S(type='year',text='2026',t=[w('back',42),47.0],xy=[960,520],size=240,count={'from':2026,'to':1783,'t':w('back',42)+.2,'dur':2.0})
S(type='vignette',t=[42.5,47.2],strength=.8)

# ============ 1783 START 47 - 96.5 ============
CUR=47.0
C(47.2,-79,39,44,86,0); C(52.4,-80,38.5,46,86,0)
cn('TREATY OF PARIS',w('treaty',47),52.4,xy=[960,250],size=120)
zf('us1783','us',w('atlantic',52),96.6,alpha=.85)
rt(MISS,w('mississippi',52),96.6,color='#38d9ff',solid=True,width=8,draw=1.6)
C(57,-84,37,56,86,0)
S(type='network',points=[[-75.16,39.95],[-71.06,42.36],[-74.0,40.71],[-76.61,39.29],[-77.44,37.54],[-79.93,32.78],[-81.09,32.08],[-73.75,42.65]],hub=0,t=[w('narrow'),64.0],step=.1)
C(63.8,-82,42,62,86,0)
zf('canada','gb',w('british'),96.6,alpha=.8)
cn('BRITISH CANADA',w('british')+.3,66.2,ll=[-80,53],size=90)
zf('florida','es',w('spanish',66),96.6,alpha=.85)
cn('SPANISH FLORIDA',w('spanish',66)+.3,68.5,ll=[-82,27.6],size=80)
C(68.6,-92,39,64,86,0)
zf('louisiana','es',w('huge'),131.5,alpha=.85,to={'t':w('france',96),'flag':'fr'})
cn('LOUISIANA',w('louisiana',68),74.2,ll=[-100,42],size=120)
C(74.3,-90,33,40,86,0); C(78.3,-90.2,31,30,86,0)
pn('star',w('new',77),89.8,NOLA,color=RED,label='NEW ORLEANS')
S(type='ring',t=w('new',77),lonlat=NOLA,size=150)
rt([[-84.5,39.1],[-86,38],[-88.2,37.1],[-89.2,37],[-90,35],[-91.1,33],[-91.4,31],[-90.4,30.2]],w('shipped'),89.8,draw=2.0)
S(type='network',points=[[-84.5,39.1],[-86.8,36.2],[-85.7,38.3],[-88,40.5],[-83,40],[-87.6,41.9],[-89.6,39.8]],hub=0,t=[w('farmer'),89.8],step=.12,color='#7dff6a')
S(type='xmark',t=[w('closed'),89.8],lonlat=NOLA,size=52)
tg('HALF OF ALL TRADE',w('half',84),89.8,(1120,330),size=60)
C(89.8,-95,40,62,86,0); C(95.5,-96,40,60,86,0)
S(type='carrow',**{'from':[1500,560],'to':[600,520],'screen':True,'t':[w('grow'),96.5],'draw':.5,'label':{'text':'[GROW]','xy':[1050,400],'size':110}})

# ============ LOUISIANA PURCHASE 96.5 - 173.7 ============
CUR=96.4
C(96.6,-95,38,60,86,0)
zf('us1783','us',96.6,173.6,alpha=.5); zf('florida','es',96.6,173.6,alpha=.45); zf('canada','gb',96.6,125.6,alpha=.4)
yr('1800',w('1800'),100.2,(960,250))
cn('FRANCE',w('france',96),105.0,ll=[-100,42],size=120,color='#fff',glow='#0055A4')
tg('NAPOLEON BONAPARTE',w('napoleon'),106.4,(1180,260),size=58,color='#0055A4',sub='RULER OF FRANCE')
C(106.4,-82,38,44,86,0)
tg('THOMAS JEFFERSON',w('jefferson'),112.9,(1100,260),size=58,sub='U.S. PRESIDENT')
rt([DC,[-70,39],[-62,40.5],[-56,42]],w('diplomats'),113.2,draw=1.5)
cn('PARIS',w('paris',108),113.2,xy=[1680,330],size=80,color='#fff')
pn('$',w('buy',110),113.2,NOLA,color='#18a34a',size=44)
S(type='bubble',text='BUY NEW ORLEANS',t=[w('buy',110),113.2],lonlat=NOLA,offset=[260,-40],size=38)
C(113.4,-80,24,46,86,0); C(119.8,-78,22,42,86,0)
cn('HAITI',w('haiti'),120.6,ll=[-72.6,20.6],size=90)
S(type='xmark',t=[w('destroyed'),120.6],lonlat=[-72.4,19.0],size=50)
S(type='swords',points=[[-73,18.6]],t=[w('revolt'),120.6])
tg('WAR WITH BRITAIN',w('war',120),125.6,(960,300),size=64)
pn('$',w('money',123),125.6,[-82,25],color='#18a34a',size=50)
C(125.7,-95,39,58,86,0); C(131,-97,40,60,86,0)
pn('star',w('city',128),131,NOLA,color=RED,label='THE CITY')
zf('louisiana','us',w('whole',130),173.6,alpha=.92); fl(w('whole',130),.6)
S(type='blur',spans=[])   # filled below
st('{n}',w('828,000'),135.4,ll=[-100,42],size=150,count={'to':828000,'t':w('828,000'),'dur':1.2},label='SQUARE MILES')
tg('$15 MILLION',w('15',135),137.7,(1240,820),size=72,color='#139a3a')
st('3¢',w('three',137),140.2,ll=[-100,42],size=200,color='#7dff6a',glow='#1fa84a',label='PER ACRE')
C(140.2,-89,40,60,86,0)
st('×2',w('doubled',140),144.4,xy=[1480,330],size=220,color='#fff',glow='#2fa8ff')
LP_ST=['MO','AR','IA','MN','ND','SD','NE','KS','OK','MT','WY','CO','LA','TX','NM']
S(type='zone2',names=['st_'+c for c in LP_ST],t=[w('fifteen'),149.8],step=.1,color='#ffd21e',alpha=.18,flash=.3)
st('{n}',w('fifteen'),149.8,xy=[1520,330],size=180,count={'to':15,'t':w('fifteen'),'dur':1.5},label='FUTURE STATES')
C(149.9,-100,43,52,86,0)
S(type='bubble',text='WHAT DID WE BUY?',t=[w('nobody',150),155.5],lonlat=[-101,44],offset=[0,-30],size=44)
for i,ll in enumerate([[-104,46],[-97,38],[-108,42],[-99,48]]): pn('?',w('nobody',150)+.3+i*.15,155.5,ll,color='#7a3cff',size=34)
pn('?',w('constitution'),161.6,DC,color='#7a3cff',size=40)
C(161.7,-104,43,56,86,0); C(171.5,-110,44,58,86,0)
rt([[-90.2,38.6],[-92.5,38.8],[-94.6,39.1],[-96,41.3],[-97.4,42.8],[-100.8,46.8],[-104,48],[-108,47.7],[-110.7,47.5],[-111.5,45.9],[-113,45.2],[-114.6,46.6],[-116,46.4],[-117,46.4],[-119,46.2],[-121,45.6],[-123.9,46.2]],w('lewis'),173.6,draw=4.5)
cn('LEWIS & CLARK',w('lewis')+.2,167.0,xy=[700,250],size=100)
tg('2+ YEARS',w('two',164),171.0,(1250,800),size=62,color='#0b6fd1')
cn('ENORMOUS',w('enormous'),173.6,xy=[960,520],size=170)

# ============ FLORIDA 173.7 - 205.2 ============
CUR=173.6
C(173.8,-83,29.5,34,86,0)
zf(['us1783','louisiana'],'us',173.8,205.2,alpha=.5); C(180,-83,30,32,86,0)
zf('florida','es',w('spanish',175),188.2,alpha=.88)
S(type='carrow',**{'from':[-84,32.8],'to':[-82.8,29.9],'t':[w('troops',180),184.3],'draw':.6,'bend':.25})
S(type='swords',points=[[-82.7,30.4]],t=[w('crossed'),184.3])
yr('1819',w('1819'),188.8,(960,250))
zf('florida','us',w('handed',186),205.2,alpha=.9); fl(w('handed',186),.45)
tg('$5 MILLION',w('five',191),196.5,(1150,800),size=66,color='#139a3a')
C(196,-100,37,62,86,0)
rt([[-93.8,29.7],[-94,33.5],[-100,34.6],[-100,37.7],[-106,38.5],[-106,42],[-124.2,42]],w('border',196),205.2,color=RED,width=8,draw=2.2)
zf('mexico1821','mx',w('spanish',197),205.2,alpha=.55)
C(199.8,-80,37,52,86,0)
S(type='zone2',names=['us1783','florida'],t=[w('whole',199),205.2],color=B,alpha=.2,pulse=True)
S(type='carrow',**{'from':[-68.5,45.5],'to':[-81,25.5],'t':[w('maine'),205.2],'draw':1.0,'bend':-.25,'label':{'text':'MAINE TO THE [KEYS]','xy':[1350,380],'size':66}})

# ============ TEXAS 205.2 - 263.5 ============
CUR=205.1
C(205.3,-100,30,52,86,0)
zf(['us1783','louisiana','florida'],'us',205.3,262.9,alpha=.55,dim=.15)
zf('mexico1821','mx',w('mexico',205),249.6,alpha=.85)
cn('MEXICO',w('mexico',205)+.2,211.6,ll=[-103,25],size=130)
yr('1821',w('1821'),211.6,(1500,250),size=170)
C(211.8,-97,31,38,86,0)
cn('TEXAS',w('texas',214),262.9,ll=[-99,31.5],size=100)
S(type='carrow',**{'from':[-91.5,32.5],'to':[-96.5,31.2],'t':[w('settlers',212),222.3],'draw':.6})
S(type='network',points=[[-96.8,29.5],[-95.4,29.8],[-97.7,30.3],[-96.3,30.6],[-94.9,31.3],[-96.1,32.4],[-97.3,31.5],[-95.6,28.9],[-98.5,29.4],[-94.4,32.5],[-97,32.8]],hub=0,t=[w('thousands'),227.4],step=.12)
tg('SLAVERY BANNED',w('ban'),228.4,(1200,800),size=60)
C(228.5,-97,30,32,86,0)
yr('1836',w('1836'),232.2,(960,250))
S(type='swords',points=[[-98.49,29.43]],t=[w('alamo'),238.6])
pn('star',w('alamo'),234.5,[-98.49,29.9],color=RED,label='THE ALAMO',size=30)
S(type='swords',points=[[-95.09,29.75]],t=[w('san'),238.6])
zf('texas','tx',w('independent',235),249.6,alpha=.92); fl(w('independent',235),.5)
cn('REPUBLIC OF TEXAS',w('independent',235)+.2,244.4,xy=[960,250],size=110)
C(238.7,-98,31,40,86,0)
pn('star',w('president',241),245.2,[-97.74,30.27],color='#002868',size=40)
yr('1845',w('1845'),250.6,(960,250))
zf('texas','us',w('finally'),262.9,alpha=.9); fl(w('finally'),.5)
S(type='xmark',t=[w('mexico',251),253.8],lonlat=[-101,27.4],size=50)
C(253.8,-99,28,30,86,0)
S(type='zone2',names=['nueces'],t=[w('disputed'),262.9],color=RED,alpha=.45,pulse=True)
rt([[-97.4,27.85],[-98.2,28.5],[-99.2,28.9],[-100.3,29.4]],w('nueces'),262.9,color='#38d9ff',solid=True,width=8,draw=1)
cn('NUECES',w('nueces')+.1,262.9,ll=[-98.5,29.1],size=58,color='#fff',glow='#38d9ff')
rt([[-97.15,25.95],[-98.3,26.2],[-99.5,27.5],[-100.5,28.7],[-101.4,29.8]],w('rio',257),262.9,color='#38d9ff',solid=True,width=8,draw=1)
cn('RIO GRANDE',w('rio',257)+.1,262.9,ll=[-99.6,26.7],size=58,color='#fff',glow='#38d9ff')
pn('?',w('grande',257),262.9,[-98.8,27.9],color='#7a3cff',size=40)
S(type='swords',points=[[-98,27]],t=[w('war',259),263.4])

# ============ MANIFEST DESTINY 263.5 - 291.7 ============
CUR=263.4
C(263.6,-100,40,64,86,0); C(276,-102,40,66,86,0)
zf(['us1783','louisiana','florida','texas'],'us',263.6,291.5,alpha=.5)
yr('1840s',w('1840s'),268.4,(960,260),size=170)
cn('MANIFEST DESTINY',w('manifest'),277.2,xy=[960,500],size=150)
S(type='carrow',**{'from':[1560,600],'to':[380,600],'screen':True,'t':[w('spread'),277.2],'draw':1.2,'bend':.18,'width':16})
cn('FATE',w('fate'),280.3,xy=[960,500],size=170,color='#fff',glow='#ffd21e')
zf('mexico1821','mx',w('mexico',280),291.5,alpha=.8)
zf(['canada'],'gb',w('britain',280),291.5,alpha=.8)
zf('west_native','native',w('native',280),291.5,alpha=.55)
cn('THREAT',w('threat'),285.3,xy=[960,500],size=170,color='#ff3a4a')
S(type='vignette',t=[284,291.6],strength=.6)

# ============ OREGON 291.7 - 319.2 ============
CUR=291.6
C(291.8,-120,48,40,86,0); C(299,-124,50,46,86,0)
zf(['oregon','bc_oregon'],'us',w('oregon'),311.4,alpha=.55)
zf(['oregon','bc_oregon'],'gb',w('shared'),311.4,alpha=.45)
cn('OREGON COUNTRY',w('oregon')+.2,299.2,ll=[-120,47.5],size=100)
rt([[-133,54.67],[-120,54.67]],w('alaska',299),311.3,color=RED,width=8,draw=.8)
S(type='bubble',text='54°40\u2032 OR FIGHT!',t=[w('fifty-four'),308.2],lonlat=[-128,56],offset=[200,-20],size=42)
C(306.3,-118,48,44,86,0)
yr('1846',w('1846',309),311.4,(960,250))
rt([[-123.3,49],[-110,49],[-95.2,49]],w('split'),318.9,color='#fff',solid=True,width=7,draw=1.4)
zf('oregon','us',w('split'),318.9,alpha=.85); zf('bc_oregon','gb',w('split'),313.9,alpha=.85)
cn('49°N',w('49th'),318.9,ll=[-116,50.3],size=110)
zf('canada','ca',w('canada',316),318.9,alpha=.8)
zf(['us48'],'us',w('canada',316),318.9,alpha=.5)

# ============ MEXICAN-AMERICAN WAR 319.2 - 380.6 ============
CUR=319.1
C(319.3,-105,32,56,86,0)
zf(['us1783','louisiana','florida','texas','oregon'],'us',319.3,353.1,alpha=.55)
zf('mexico1821','mx',319.3,353.1,alpha=.8)
tg('JAMES K. POLK',w('james'),323.2,(1150,260),size=60,sub='U.S. PRESIDENT')
C(323.2,-118,35,40,86,0)
cn('CALIFORNIA',w('california',323),326.6,ll=[-119.5,37],size=110)
pn('star',w('harbours'),326.6,[-122.4,37.8],color='#0b6fd1',label='SAN FRANCISCO',size=30)
pn('star',w('harbours')+.2,326.6,[-117.2,32.7],color='#0b6fd1',label='SAN DIEGO',size=30)
pn('$',w('buy',326),330.4,[-118,36],color='#18a34a',size=48)
S(type='xmark',t=[w('refused'),330.4],lonlat=[-118,36],size=48)
C(330.4,-98,28,36,86,0)
yr('1846',w('1846',330),333.0,(960,250))
S(type='carrow',**{'from':[-97.4,28.2],'to':[-97.6,26.2],'t':[w('troops',330),340.2],'draw':.6,'bend':.2})
S(type='zone2',names=['nueces'],t=[w('land',333),340.2],color=RED,alpha=.5,pulse=True)
S(type='swords',points=[[-97.5,26.2]],t=[w('shots'),340.2]); fl(w('shots'),.5)
cn('WAR',w('war',338),340.2,xy=[960,460],size=220,color='#ff3a4a')
C(340.3,-106,30,60,86,0); C(344.3,-101,24,52,86,0); C(346.6,-99.5,21,40,86,0)
rt([[-106.5,35.5],[-112,34],[-116.5,33.6],[-118.2,34.05]],w('armies'),352.2,color=RED,draw=1.5)
rt([[-100,37.5],[-103,36.2],[-105.9,35.7]],w('new',342),352.2,color=RED,draw=1.0)
rt([[-96.13,19.2],[-97.4,19.3],[-98.2,19.1],[-99.13,19.43]],w('finally',344),352.2,color=RED,draw=1.0)
pn('star',w('city',345),352.2,[-99.13,19.43],color=RED,label='MEXICO CITY')
C(347.4,-105,31,58,86,0)
yr('1848',w('1848'),349.8,(960,250))
cn('TREATY OF GUADALUPE HIDALGO',w('treaty',349),352.2,xy=[960,250],size=90)
zf(['us1783','louisiana','florida','texas','oregon'],'us',353.1,380.5,alpha=.55)
zf('mexico','mx',353.1,380.5,alpha=.8)
zf('cession','us',w('gave'),380.5,alpha=.9); fl(w('gave'),.55)
st('{n}',w('half',353),356.1,ll=[-114.5,38.5],size=140,count={'to':525000,'t':w('half',353),'dur':1.2},label='SQUARE MILES')
C(356.2,-112,38,40,86,0)
for nm,ll,word,after in [('CALIFORNIA',[-119.6,37.2],'california',356),('NEVADA',[-116.8,39.3],'nevada',356),('UTAH',[-111.6,39.4],'utah',356),('ARIZONA',[-111.7,34.3],'arizona',356),('NEW MEXICO',[-106.2,34.4],'new',360),('COLORADO',[-106.5,39.2],'colorado',356),('WYOMING',[-108.8,42.3],'wyoming',356)]:
    cn(nm,w(word,after),364.2,ll=ll,size=40,color='#fff',depth='#111',rot=0,skew=0)
C(364.2,-104,29,58,86,0)
S(type='zone2',names=['texas','cession'],t=[w('counting'),369.3],color=RED,alpha=.45,pulse=True)
st('−{n}%',w('lost',365),369.3,ll=[-102,24.5],size=170,color='#ff6070',glow='#ff1030',count={'to':55,'t':w('lost',365),'dur':1},label='OF MEXICO')
tg('$15 MILLION',w('15',369),372.8,(1240,800),size=72,color='#139a3a')
C(372.8,-120.5,38.5,30,86,0)
pn('star',w('gold',376),380.5,[-120.89,38.8],color='#f2b300',label='GOLD!',size=46)
S(type='ring',t=w('gold',376),lonlat=[-120.89,38.8],color='#ffd21e',size=170)

# ============ GADSDEN 380.6 - 406.7 ============
CUR=380.5
C(380.6,-110,32.5,30,86,0)
zf(['us1783','louisiana','florida','texas','oregon','cession'],'us',380.6,395.9,alpha=.5)
zf('mexico','mx',380.6,406.6,alpha=.8)
S(type='zone2',names=['gadsden'],t=[w('gap'),389.9],color=RED,alpha=.5,pulse=True)
rt([[-106.5,31.8],[-108.2,32.2],[-110.9,32.2],[-112.4,32.6],[-114.6,32.7],[-117.2,32.7]],w('railroad'),395.9,color='#fff',width=7,draw=1.3)
yr('1853',w('1853'),389.8,(960,250))
zf('gadsden','us',w('bought',389),395.9,alpha=.92); fl(w('bought',389),.5)
cn('GADSDEN PURCHASE',w('bought',389)+.2,395.0,xy=[960,250],size=100)
tg('$10 MILLION',w('10',392),395.0,(1240,820),size=66,color='#139a3a')
C(395.1,-97,39,60,86,0)
zf('us48','us',w('map',395),406.6,alpha=.88); fl(w('complete'),.6)
cn('48 STATES',w('forty-eight'),399.7,xy=[960,250],size=110)
S(type='carrow',**{'from':[-74.5,36.5],'to':[-123.5,40.5],'t':[w('ocean',403),406.6],'draw':.9,'bend':.12,'label':{'text':'[OCEAN] TO [OCEAN]','xy':[960,300],'size':90}})

# ============ WEST 406.7 - 472.7 ============
CUR=406.6
C(406.7,-101,41,56,86,0); C(416,-108,41,56,86,0)
zf('us48','us',406.7,462.2,alpha=.3)
cn('ON PAPER',w('paper'),409.9,xy=[960,500],size=150,color='#fff')
OT=[[-94.4,39.1],[-96.7,40.8],[-99,40.7],[-102,41.1],[-104.5,41.9],[-107.5,42.4],[-110,42.3],[-112.4,43],[-116.2,43.6],[-119,45.7],[-122.6,45.5]]
rt(OT,w('hundreds'),421.5,draw=3.0)
rt([[-112.4,43],[-114,41.5],[-117.7,40.9],[-119.8,39.5],[-121.5,38.6]],w('wagon')+.6,421.5,draw=2.0)
rt([[-102,41.1],[-106,41.3],[-109.5,41.1],[-111.9,40.8]],w('trails'),421.5,draw=1.5)
pn('star',w('gold',416),421.5,[-120.89,38.8],color='#f2b300',size=40)
st('{n}',w('three',417),421.5,xy=[700,330],size=150,count={'to':300000,'t':w('three',417),'dur':1.2},label='PEOPLE')
C(421.6,-98,40,50,86,0)
yr('1862',w('1862'),425.4,(960,250))
cn('HOMESTEAD ACT',w('homestead'),428.5,xy=[960,250],size=100)
farm=[[-100+i%5*2.3,37+i//5*1.9] for i in range(25)]
S(type='network',points=[[-97,40]]+farm,hub=0,t=[w('live'),438.6],step=.07,color='#7dff6a')
st('160',w('160'),433.7,xy=[1500,330],size=200,color='#7dff6a',glow='#1fa84a',label='ACRES')
S(type='carrow',**{'from':[-58,43],'to':[-88,41.5],'t':[w('immigrants'),439.3],'draw':.8,'bend':-.15,'label':{'text':'FROM [EUROPE]','xy':[1450,330],'size':70}})
C(439.4,-106,40.5,56,86,0); C(447,-110,41,54,86,0)
yr('1869',w('1869'),443.4,(960,250))
rt([[-95.9,41.3],[-98.3,40.9],[-101,41.1],[-104.8,41.1],[-108,41.6],[-111.9,41.6],[-112.5,41.6],[-114.5,41.2],[-117.7,40.9],[-119.8,39.5],[-121.5,38.6]],w('transcontinental'),448.0,color='#ff7b1a',solid=True,width=9,draw=2.5)
tg('MONTHS',w('months'),448.0,(1150,780),size=60,color='#7a5a2a',sub='\u2192 ONE WEEK')
C(448,-100,40,58,86,0)
cn('NOT EMPTY',w('empty'),452.3,xy=[960,480],size=170,color='#ff3a4a')
zf('west_native','native',w('native',450),466.3,alpha=.75,shrink={'t':w('shrank'),'to':.9,'dur':1.3})
S(type='xmark',t=[w('broken'),461.6],lonlat=[-96,36],size=44)
S(type='xmark',t=[w('removals'),461.6],lonlat=[-106,43],size=44)
S(type='swords',points=[[-103.5,44.2],[-110,35],[-101,46]],t=[w('wars',459),461.6],step=.15)
zf('us48','us',w('grew'),471.5,alpha=.85); fl(w('grew'),.45)
cn('THEIR MAP SHRANK',w('their',464),466.3,xy=[960,500],size=120,color='#fff')
WEST=['WA','OR','CA','NV','ID','MT','WY','UT','CO','AZ','NM','ND','SD','NE','KS','OK']
S(type='zone2',names=['st_'+c for c in WEST],t=[w('divided'),472.6],step=.08,color='#ffd21e',alpha=.2,flash=.4)

# ============ ALASKA 472.7 - 516.8 ============
CUR=472.6
C(472.8,-128,52,64,86,0); C(476,-147,61.5,40,86,0)
zf('us48','us',472.8,476.2,alpha=.5)
zf('alaska','ru',w('owned',476),494.0,alpha=.9)
cn('RUSSIAN ALASKA',w('owned',476),481.9,ll=[-152,64.2],size=100)
S(type='carrow',**{'from':[700,330],'to':[120,300],'screen':True,'t':[w('far',478),481.9],'draw':.6,'bend':.15,'label':{'text':'[RUSSIA]','xy':[360,230],'size':70}})
pn('$',w('losing'),481.9,[-150,62],color=RED,size=40)
tg('CRIMEAN WAR',w('crimean'),484.6,(1180,280),size=60,sub='RUSSIA LOST')
C(484.5,-138,58,54,86,0)
zf('canada','gb',w('britain',484),491.6,alpha=.8)
S(type='carrow',**{'from':[-125,57],'to':[-146,62.5],'t':[w('take',485),491.6],'draw':.8,'bend':.2})
C(491.8,-147,61.5,40,86,0)
yr('1867',w('1867'),493.9,(960,250))
zf('alaska','us',w('sold',492),516.7,alpha=.9); fl(w('sold',492),.55)
tg('$7.2 MILLION',w('7.2'),498.2,(1230,800),size=70,color='#139a3a')
st('2¢',w('two',498),500.3,ll=[-152,64],size=200,color='#7dff6a',glow='#1fa84a',label='PER ACRE')
S(type='bubble',text="SEWARD'S FOLLY",t=[w('seward'),505.1],lonlat=[-150,64],offset=[330,60],size=42)
pn('star',w('gold',505),509.4,[-165.4,64.5],color='#f2b300',label='GOLD')
pn('star',w('oil'),509.4,[-148.3,69.6],color='#222',label='OIL')
C(509.4,-146,61,42,86,0)
S(type='ghost',names=['texas'],flag='tx',to=[-152,64],t=[w('twice'),513.1],label='TEXAS')
cn('LARGEST STATE',w('largest'),516.7,xy=[960,250],size=110)

# ============ HAWAII 516.8 - 553.7 ============
CUR=516.7
C(516.9,-145,35,56,86,0); C(520.4,-157.4,20.6,9,86,0); C(527,-157.6,20.8,8,86,0)
zf('hawaii','hi',w('hawaii',520),531.3,alpha=.95,full=True)
cn('KINGDOM OF HAWAII',w('kingdom'),524.5,xy=[960,250],size=100)
yr('1893',w('1893'),528.9,(960,250))
S(type='xmark',t=[w('overthrew'),528.9],lonlat=[-157.86,21.3],size=46)
yr('1898',w('1898'),532.9,(960,250))
zf('hawaii','us',w('annexed'),544.9,alpha=.95,full=True); fl(w('annexed'),.5)
C(533,-145,28,46,86,0)
rt([[-122.4,37.8],[-135,30],[-157.86,21.3],[-170,22],[-179.8,24]],w('stop'),544.9,draw=2.0)
cn('ASIA',w('asia'),541.0,xy=[260,560],size=80,color='#fff')
C(541.6,-157.9,21.35,5,86,0)
pn('star',w('pearl'),544.9,[-157.97,21.36],color='#0b6fd1',label='PEARL HARBOR')
C(545,-118,45,80,86,0)
yr('1959',w('1959'),549.9,(960,250))
zf(['us48','alaska','hawaii'],'us',w('both',546),553.6,alpha=.88,sep=True); fl(w('became',547),.5)
st('{n}',w('states',548),553.6,xy=[1520,330],size=200,count={'from':48,'to':50,'t':w('states',548),'dur':.8},label='STATES')
cn('50 STARS',w('fiftieth'),553.6,xy=[960,520],size=150,color='#fff',glow='#2fa8ff')

# ============ OUTRO 553.7 - 613.5 ============
CUR=553.6
C(553.8,-112,45,80,86,0); C(569,-114,45,80,86,0)
order=[('s13','THE ORIGINAL 13','original',s13,[-76,40],'us'),('louisiana','LOUISIANA','louisiana',['louisiana'],[-99,42],'fr'),('florida','FLORIDA','florida',['florida'],[-82,28],'es'),
 ('texas','TEXAS','texas',['texas'],[-99,31],'tx'),('oregon','OREGON','oregon',['oregon'],[-119,45],'gb'),('cession','MEXICAN CESSION','mexican',['cession'],[-116,38],'mx'),
 ('gadsden','GADSDEN','gadsden',['gadsden'],[-110,31.6],'mx'),('alaska','ALASKA','alaska',['alaska'],[-152,64],'ru'),('hawaii','HAWAII','hawaii',['hawaii'],[-157,22.6],'hi')]
for key,label,word,names,ll,old in order:
    t0=w(word,555)
    zf(names,old,t0,t0+.8,alpha=.9)
    zf(names,'us',t0+.7,579.2,alpha=.88)
    cn(label,t0,t0+1.4,ll=ll,size=60 if key!='s13' else 56)
fl(w('original',555),.3)
st('{n}',w('thirteen',569),576.8,xy=[1520,330],size=200,count={'from':13,'to':50,'t':w('fifty',572),'dur':1.0},label='STATES')
st('3.7M',w('3.7'),579.2,xy=[1520,330],size=200,color='#fff',glow='#2fa8ff',label='SQUARE MILES')
C(579.3,-100,40,62,86,0)
zf('us48','us',579.3,592.3,alpha=.35)
pn('$',w('bought',580),586.9,[-99,42],color='#18a34a',size=44)
S(type='swords',points=[[-116,37]],t=[w('won',580),586.9])
S(type='xmark',t=[w('taken',580),586.9],lonlat=[-104,40],size=46)
rt([[-124,48],[-117,49],[-95,49],[-83,46],[-69,47],[-67,45],[-75,38],[-80,32],[-81,25],[-83,29],[-90,30],[-97,26],[-106.5,31.8],[-111,31.3],[-117.1,32.5],[-124.4,40],[-124,48]],w('redrew'),592.3,color=RED,solid=True,width=9,draw=1.8)
cn('REDRAWN',w('redrawn',596),598.8,xy=[960,520],size=230)
S(type='vignette',t=[586,599],strength=.6)
S(type='endcard',t=598.7)

CUR=0
# ---------- subtitles (small, bottom, Germany-style) ----------
lines=[];cur=[]
for i,x in enumerate(WORDS):
    cur.append([x['t'],x['w']])
    nxt=WORDS[i+1] if i+1<len(WORDS) else None
    end=re.search(r'[.?!…:,;]["”]?$',x['w']) and len(cur)>=4
    if len(cur)>=8 or end or nxt is None or (nxt and nxt['t']-x['e']>.6):
        lines.append(cur);cur=[]
sub=[]
for i,l in enumerate(lines):
    a=l[0][0]; nxt=lines[i+1][0][0] if i+1<len(lines) else VO_END
    sub.append([round(a,2),round(min(nxt-.02,l[-1][0]+1.4,598.7),2),[[round(t,2),wd] for t,wd in l]])
S(type='subw',lines=[l for l in sub if l[0]<598.6])

# ---------- blur on big transitions ----------
bl=[[42.6,44.0,9],[46.6,47.9,10],[w('whole',130)-.2,w('whole',130)+.5,8],[263,264.2,8],[w('redraw')-.2,w('redraw')+.6,9],[291.3,292.5,8],[472.6,473.9,9],[516.5,517.8,8],[553.5,554.6,8],[w('redrew')-.3,w('redrew')+.6,10]]
for s in sc:
    if s['type']=='blur': s['spans']=bl
cam.sort(key=lambda c:c[0]); cam.append([DUR,-112,45,82,86,0])
held=[cam[0]]
for c in cam[1:]:
    p=held[-1]
    if c[0]-p[0]>2.0: held.append([round(c[0]-0.9,2),p[1],p[2],round(p[3]*0.94,2),p[4],p[5]])   # slow push-in, then move
    held.append(c)
cam=held
LAYER={'zflag':0,'zone2':0,'ghost':0,'route':1,'network':1,'arrow':1,'carrow':2,'swords':1,'xmark':1,'ring':1,'pin':1,'bubble':2,'cname':2,'stat':2,'tag':2,'year':2,'vignette':3,'flash':3,'blur':3,'subw':4,'endcard':5}
sc.sort(key=lambda s:LAYER.get(s['type'],2))

# ---------- sound events ----------
ev=[]
def E(t,n,**k): ev.append(dict(t=round(t,2),sfx=n,**k))
for s in sc:
    T0=s['t'][0] if isinstance(s.get('t'),list) else s.get('t')
    ty=s['type']
    if ty=='zflag': E(T0,'flag_flood')
    elif ty in ('cname','tag'): E(T0,'title')
    elif ty=='stat': E(T0,'counter',dur=s['count']['dur'],ticks=14) if 'count' in s else E(T0,'land')
    elif ty=='year': E(T0,'counter',dur=s['count']['dur'],ticks=24) if 'count' in s else E(T0,'land')
    elif ty=='route': E(T0,'outline_draw')
    elif ty=='carrow': E(T0,'card_away')
    elif ty=='swords': E(T0,'rumble'); E(T0+.05,'land')
    elif ty=='xmark': E(T0,'line_cut')
    elif ty in ('pin','bubble'): E(T0,'pops',count=1,step=.1)
    elif ty=='network': E(T0,'pops',count=min(8,len(s['points'])),step=s.get('step',.1))
    elif ty=='ghost': E(T0,'zoom_back')
    elif ty=='endcard': E(T0,'arrive_chord')
for a,b,_ in bl: E(a,'zoom_out')
E(0.3,'opening_hit')
ev.sort(key=lambda e:e['t']); evf=[]
for e in ev:
    if evf and e['t']-evf[-1]['t']<.12 and e['sfx']==evf[-1]['sfx']: continue
    evf.append(e)
P={"title":"How America Became So Big","fps":30,"duration":DUR,
 "region":{"lon":[-180,-30],"lat":[8,76],"centre":[-100,42],"height_scale":0.8,"px_per_deg":40},
 "hero":{"name":"United States of America","iso":"us","centre":[-98,39],"fill":"#2fa8ff"},
 "grade":{"dim":0.0,"grey":0.0,"cloud":0.06},"camera":cam,"data":{"compare":[],"rivers":{}},"scenes":sc,
 "audio":{"vo":"vo.wav","vo_start":0.0,"vo_gaps":[],"pulse":[319.3,380.5,0.55],"events":evf}}
json.dump(P,open('/root/usa10/project.json','w'),indent=0)
print('scenes',len(sc),'cams',len(cam),'events',len(evf),'subs',len(sub))

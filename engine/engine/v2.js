// ================= v2: reference-matched look (see references/STYLE_ANALYSIS.md) =================
// Inserted into scene.js by scripts/patch_v2.py (it needs the scene's closures: fx, proj, D, P, ...).
let TC=0;  // centre time of the frame being rendered (counters/typing must not smear across motion-blur sub-frames)
{const pl=new THREE.Mesh(new THREE.PlaneGeometry(5000,5000),new THREE.MeshBasicMaterial({color:new THREE.Color(P.sea??'#071a31')}));pl.rotation.x=-Math.PI/2;pl.position.y=-.06;S.add(pl);S.background=new THREE.Color(P.sea??'#071a31')}
const S5=u=>{u=clamp(u);return u*u*u*(u*(u*6-15)+10)};                       // smoother-step (bell-shaped speed)
const H1=u=>u-6*u**3+8*u**4-3*u**5, H4=u=>-4*u**3+7*u**4-3*u**5;            // quintic Hermite velocity bases
const obk=(x,k=1.70158)=>{x=clamp(x)-1;return 1+(k+1)*x*x*x+k*x*x};          // ease-out with overshoot
const nz=x=>Math.sin(x*1.7+.3)*.5+Math.sin(x*3.1+1.1)*.3+Math.sin(x*5.3+2.7)*.2;
const tw=s=>Array.isArray(s.t)?s.t:[s.t,s.t+(s.dur??3)];
const life=(T,a,b,i=.35,o=.3)=>T<a||T>b?null:{i:clamp((T-a)/i),o:1-ss((T-b+o)/o)};

// ---------- camera v2: always moving. holds drift slowly, moves are eased bells (quintic, C1 continuous) ----------
const setCam=c=>{const pit=Math.min(85,c.pit)*Math.PI/180,head=c.head*Math.PI/180,tg=new THREE.Vector3(X(c.lon),.4,Z(c.lat));
 cam.position.set(tg.x+Math.sin(head)*Math.cos(pit)*c.dist,tg.y+Math.sin(pit)*c.dist,tg.z+Math.cos(head)*Math.cos(pit)*c.dist);cam.lookAt(tg);cam.updateMatrixWorld();
 U.cam.value=(P.grade?.cloud??.22)*ss((c.dist-5)/20);U.glit.value=ss((c.dist-8)/22)*(P.look?.glit??1)};   // clouds fade out in close-ups (the cloud texture is low-res)
const CRV={};const curveOf=path=>{const k=JSON.stringify(path);return CRV[k]??=new THREE.CatmullRomCurve3(path.map(([x,y])=>new THREE.Vector3(x,0,y)))};
let camAt=null;
// drift direction after a move that does not say it: a fixed pseudo-random sign from the move's time, so editing one beat never changes the camera elsewhere
const hsg=t=>{const x=Math.sin(t*12.9898+78.233)*43758.5453;return x-Math.floor(x)<.5?-1:1};
if(P.cam2){const C=P.cam2,s0=C.start,segs=[];
 let cur=[s0.lon,s0.lat,Math.log(s0.dist),s0.pitch??70,s0.head??0],R=C.drift0??[0,0,-.03,0,.25],tp=C.t0??0;
 for(const m of C.moves){const Dm=m.d??1.3;
  if(m.t>tp){segs.push({k:0,a:tp,b:m.t,P:cur.slice(),R:R.slice()});cur=cur.map((v,i)=>v+R[i]*(m.t-tp))}
  const P1=[m.lon??cur[0],m.lat??cur[1],m.dist!=null?Math.log(m.dist):cur[2],m.pitch??cur[3],m.head??cur[4]],dz=P1[2]-cur[2],dh=P1[4]-cur[4];
  let R2=m.drift;if(!R2){const zs=Math.abs(dz)>.05?Math.sign(dz):hsg(m.t),vw=Math.exp(P1[2])*.61*1.78/KX,dl=P1[0]-cur[0],ps=Math.abs(dl)>vw*.05?Math.sign(dl):hsg(m.t+.37);R2=[ps*(m.pd??.018)*vw,0,zs*(m.zd??.05),0,(Math.abs(dh)>.3?Math.sign(dh):hsg(m.t+.71))*(m.hd??.3)]}
  const vh=Math.exp(Math.max(cur[2],P1[2]))*.61,pan=Math.hypot((P1[0]-cur[0])*KX,P1[1]-cur[1])/vh;
  segs.push({k:1,a:m.t,b:m.t+Dm,P0:cur.slice(),P1,V0:R.slice(),V1:R2.slice(),arc:m.arc??(pan>.8?Math.log(1+pan)*.75:0)});
  cur=P1;R=R2;tp=m.t+Dm}
 segs.push({k:0,a:tp,b:1e9,P:cur.slice(),R:R.slice()});
 const punch=C.punch??[],shake=C.shake??[],follow=C.follow??[];
 camAt=T=>{let s=segs[0];for(const g of segs){if(T>=g.a)s=g;else break}let v;
  if(s.k==0)v=s.P.map((p,i)=>p+s.R[i]*(T-s.a));
  else{const Dm=s.b-s.a,u=clamp((T-s.a)/Dm),e=S5(u),{P0,P1}=s,dz=P1[2]-P0[2],ld=P0[2]+dz*e;v=[];
   for(const i of [0,1])v[i]=s.arc>0||Math.abs(dz)<.15?P0[i]+(P1[i]-P0[i])*e:dz<0?P1[i]+(P0[i]-P1[i])*(1-e)*Math.exp(ld-P0[2]):P0[i]+(P1[i]-P0[i])*e*Math.exp(ld-P1[2]);
   v[2]=ld+s.arc*16*u*u*(1-u)*(1-u);v[3]=P0[3]+(P1[3]-P0[3])*e;v[4]=P0[4]+(P1[4]-P0[4])*e;
   for(let i=0;i<5;i++)v[i]+=Dm*(s.V0[i]*H1(u)+s.V1[i]*H4(u))}
  for(const f of follow){const w=ss((T-f.a)/.7)*(1-ss((T-f.b+.7)/.7));if(w<=0)continue;const q=curveOf(f.path).getPointAt(clamp(S5((T-f.t0)/f.dur)+(f.lead??.02)));v[0]+=(q.x-v[0])*w;v[1]+=(q.z-v[1])*w}
  for(const [t0,amt,att=.22,rel=2.2] of punch){const x=T-t0;if(x>0&&x<att+rel)v[2]-=amt*(x<att?ss(x/att):1-ss((x-att)/rel))}
  for(const [t0,amp] of shake){const x=T-t0;if(x>0&&x<1){const k=amp*Math.exp(-x*7),vh=Math.exp(v[2])*.61;v[0]+=nz(x*45)*k*vh/KX;v[1]+=nz(x*45+9)*k*vh;v[4]+=nz(x*41+4)*k*30}}
  return {lon:v[0],lat:v[1],dist:Math.exp(v[2]),pit:v[3],head:v[4]}}}

// ---------- globe opening (3D earth on a star field, 27-Years style) ----------
const GL=one('globe');let GS=null,gcam=null,gEarth=null;
if(GL){GS=new THREE.Scene();GS.background=new THREE.Color(0x01030a);gcam=new THREE.PerspectiveCamera(34,16/9,.1,2000);
 const et=tex(await load('earth_day_4096.jpg'));gEarth=new THREE.Mesh(new THREE.SphereGeometry(10,160,120),new THREE.MeshBasicMaterial({map:et}));GS.add(gEarth);
 GS.add(new THREE.Mesh(new THREE.SphereGeometry(10.6,96,64),new THREE.ShaderMaterial({transparent:true,blending:THREE.AdditiveBlending,side:THREE.BackSide,depthWrite:false,
  vertexShader:'varying vec3 n,p;void main(){n=normalize(normalMatrix*normal);vec4 q=modelViewMatrix*vec4(position,1.);p=q.xyz;gl_Position=projectionMatrix*q;}',
  fragmentShader:`varying vec3 n,p;void main(){float f=pow(clamp(1.-abs(dot(normalize(n),normalize(-p))),0.,1.),3.);gl_FragColor=vec4(vec3(${P.look?.dark?'.62,.6,.6':'.3,.62,1.'})*f*${P.look?.dark?'.9':'1.8'},1.);}`})));
 const g=new THREE.BufferGeometry(),pts=[];let sd=7;const r=()=>(sd=(sd*9301+49297)%233280)/233280;
 for(let i=0;i<5000;i++){const th=r()*6.283,ph=Math.acos(2*r()-1),R0=600;pts.push(R0*Math.sin(ph)*Math.cos(th),R0*Math.cos(ph),R0*Math.sin(ph)*Math.sin(th))}
 g.setAttribute('position',new THREE.Float32BufferAttribute(pts,3));GS.add(new THREE.Points(g,new THREE.PointsMaterial({color:0xdde8ff,size:1.6,sizeAttenuation:false})))}
const gpos=(lon,lat,r)=>{const f=(lon+180)*Math.PI/180,l=lat*Math.PI/180;return new THREE.Vector3(-Math.cos(f)*Math.cos(l)*r,Math.sin(l)*r,Math.sin(f)*Math.cos(l)*r)};
function globeCam(T){const [a,b]=GL.t,u=S5((T-a)/(b-a)),A=GL.from,B=GL.to,lon=A.lon+(B.lon-A.lon)*u,lat=A.lat+(B.lat-A.lat)*u,d=Math.exp(Math.log(A.dist)+(Math.log(B.dist)-Math.log(A.dist))*u);
 gEarth.rotation.y=0;gcam.position.copy(gpos(lon,lat,d));gcam.up.set(0,1,0);gcam.lookAt(gpos(lon,lat,0));gcam.rotateZ((GL.roll??.12)*(1-u));gcam.updateMatrixWorld()}
const globeOn=T=>GL&&T>=GL.t[0]&&T<GL.t[1];

// ---------- text helpers (Montserrat Black, white + gold, soft shadow; Germany / Darien style) ----------
function mtext(str,x,y,size,o={}){if(o.color==='gold'&&P.look?.acc2)o={...o,color:P.look.acc2,glow:null};fx.save();fx.translate(x,y);if(o.rot)fx.rotate(o.rot);if(o.sc!=null)fx.scale(o.sc,o.sc);fx.globalAlpha*=o.alpha??1;
 fx.font=`${o.weight??900} ${size}px ${o.font??'M'}`;fx.textAlign=o.align??'center';fx.textBaseline='middle';fx.letterSpacing=(o.ls??0)+'px';
 let fill=o.color??'#fff';if(fill==='gold'){const g=fx.createLinearGradient(0,-size*.5,0,size*.5);g.addColorStop(0,'#ffe680');g.addColorStop(.5,'#ffc61a');g.addColorStop(1,'#f39a00');fill=g}
 if(o.glow){fx.shadowColor=o.glow;fx.shadowBlur=size*(o.gb??.45);fx.fillStyle=fill;fx.fillText(str,0,0);fx.fillText(str,0,0)}
 fx.shadowColor=o.shadow??'rgba(0,0,0,.78)';fx.shadowBlur=size*.2;fx.shadowOffsetY=size*.06;
 // every map text gets a dark outline unless told not to (user, 20 Dec 2026: white text vanished on the blue satellite map)
 const stk=o.stroke??((o.outline===false||o.shadow==='transparent')?null:'rgba(8,12,20,.92)');
 if(stk){fx.lineJoin='round';fx.lineWidth=o.sw??size*(o.stroke?.08:.12);fx.strokeStyle=stk;fx.strokeText(str,0,0);fx.shadowColor='transparent'}
 fx.fillStyle=fill;fx.fillText(str,0,0);if(o.core){fx.shadowColor='transparent';fx.globalAlpha*=o.core;fx.fillStyle='#fff';fx.fillText(str,0,0)}fx.restore()}
const mw=(str,size,weight=900,font='M',ls=0)=>{fx.save();fx.font=`${weight} ${size}px ${font}`;fx.letterSpacing=ls+'px';const w=fx.measureText(str).width;fx.restore();return w};
function hexPath(r){fx.beginPath();for(let i=0;i<6;i++){const an=-Math.PI/2+i*Math.PI/3;fx.lineTo(Math.cos(an)*r,Math.sin(an)*r)}fx.closePath()}
function scribble(p0,p1,k,alpha,bend=.35,w=9){const mx=(p0[0]+p1[0])/2-(p1[1]-p0[1])*bend,my=(p0[1]+p1[1])/2+(p1[0]-p0[0])*bend,pt=u=>[(1-u)**2*p0[0]+2*u*(1-u)*mx+u*u*p1[0]+Math.sin(u*9)*2.5,(1-u)**2*p0[1]+2*u*(1-u)*my+u*u*p1[1]+Math.cos(u*7)*2.5];
 fx.save();fx.globalAlpha*=alpha;fx.lineCap='round';fx.lineJoin='round';fx.strokeStyle='#fff';fx.lineWidth=w;fx.shadowColor='rgba(0,0,0,.6)';fx.shadowBlur=12;fx.beginPath();for(let i=0;i<=50;i++){const q=pt(k*i/50);i?fx.lineTo(...q):fx.moveTo(...q)}fx.stroke();
 if(k>.9){const e=pt(k),e0=pt(k-.06),an=Math.atan2(e[1]-e0[1],e[0]-e0[0]),hs=w*3.2;fx.beginPath();fx.moveTo(e[0]+Math.cos(an+2.6)*hs,e[1]+Math.sin(an+2.6)*hs);fx.lineTo(...e);fx.lineTo(e[0]+Math.cos(an-2.6)*hs,e[1]+Math.sin(an-2.6)*hs);fx.stroke()}fx.restore()}
// local map-plane frame at lon/lat: units = degrees of latitude (lon scaled by cos lat), y points south. Used for flags and text lying on the map.
function frameLL(lon,lat){const c=proj(lon,lat,.03),e=proj(lon+.25,lat,.03),n=proj(lon,lat+.25,.03),k=Math.cos(lat*Math.PI/180);return [(e[0]-c[0])*4/k,(e[1]-c[1])*4/k,-(n[0]-c[0])*4,-(n[1]-c[1])*4,c[0],c[1]]}
const ZBB={};const zbb=(n,full)=>ZBB[n+full]??=(()=>{let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;const rs=full?D.zones[n]:[D.zones[n].reduce((a,b)=>b.length>a.length?b:a)];for(const r of rs)for(const [x,y] of r){x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)}return [x0,y0,x1,y1]})();
function flagLL(code,names,T,full){let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;for(const n of names){const b=zbb(n,!!full);x0=Math.min(x0,b[0]);y0=Math.min(y0,b[1]);x1=Math.max(x1,b[2]);y1=Math.max(y1,b[3])}
 const cl=(x0+x1)/2,ca=(y0+y1)/2,k=Math.cos(ca*Math.PI/180),F=frameLL(cl,ca);let w=(x1-x0)*k,h=y1-y0;if(w/h>1.6)h=w/1.6;else w=h*1.6;w*=1.06;h*=1.06;const K=100;
 fx.save();fx.transform(F[0]/K,F[1]/K,F[2]/K,F[3]/K,F[4],F[5]);drawFlag(code,-w*K/2,-h*K/2,w*K,h*K);
 const g=fx.createLinearGradient(-w*K/2,-h*K/2,w*K/2,h*K/2);for(let i=0;i<=8;i++){const v=.5+.5*Math.sin(i*1.9+T*2.2);g.addColorStop(i/8,`rgba(0,0,0,${.04+.15*v})`)}fx.fillStyle=g;fx.fillRect(-w*K/2,-h*K/2,w*K,h*K);fx.restore()}

// real flag images (flag-icons, MIT) where available; drawn 'cover' into the flag box
const FIMG={};for(const c of P.flagImages??[])FIMG[c]=await load('flags/'+c+'.png');
{const _df=drawFlag;drawFlag=function(c,x,y,w,h){const im=FIMG[c];if(!im)return _df(c,x,y,w,h);const ia=im.width/im.height,ta=w/h;let sx=0,sy=0,sw=im.width,sh=im.height;if(ta>ia){sh=im.width/ta;sy=(im.height-sh)/2}else{sw=im.height*ta;sx=(im.width-sw)/2}fx.drawImage(im,sx,sy,sw,sh,x,y,w,h)}}
const PIMG={};for(const s of P.scenes)if((s.type=='portrait'||s.type=='hero'||s.type=='photo'||s.type=='flapcard'||s.type=='kb'||s.type=='silo')&&!PIMG[s.img])PIMG[s.img]=await load(s.img);
const OUTL={};function outlined(img,r=10){if(OUTL[img.src])return OUTL[img.src];const k=Math.min(1,1300/img.height),w=Math.round(img.width*k)+r*4,h=Math.round(img.height*k)+r*4,c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');
 for(let i=0;i<28;i++){const an=i/28*6.283;g.drawImage(img,r*2+Math.cos(an)*r,r*2+Math.sin(an)*r,w-r*4,h-r*4)}g.globalCompositeOperation='source-in';g.fillStyle='#fff';g.fillRect(0,0,w,h);g.globalCompositeOperation='source-over';g.drawImage(img,r*2,r*2,w-r*4,h-r*4);return OUTL[img.src]=c}
const STAMPS={};function stampCanvas(text,sz,col,plate){const key=text+sz+col+(plate||'');if(STAMPS[key])return STAMPS[key];const c=document.createElement('canvas'),g=c.getContext('2d');g.font=`900 ${sz}px M`;g.letterSpacing=sz*.06+'px';
 const w=Math.ceil(g.measureText(text).width+sz*1.1),h=Math.ceil(sz*1.55);c.width=w+20;c.height=h+20;g.translate(10,10);g.strokeStyle=col;g.fillStyle=col;g.lineWidth=sz*.1;g.beginPath();g.roundRect(sz*.05,sz*.05,w-sz*.1,h-sz*.1,sz*.18);g.stroke();
 g.lineWidth=sz*.035;g.beginPath();g.roundRect(sz*.18,sz*.18,w-sz*.36,h-sz*.36,sz*.1);g.stroke();g.font=`900 ${sz}px M`;g.letterSpacing=sz*.06+'px';g.textAlign='center';g.textBaseline='middle';g.fillText(text,w/2+sz*.03,h/2+sz*.06);
 g.globalCompositeOperation='destination-out';let sd=3;const r=()=>(sd=(sd*9301+49297)%233280)/233280;for(let i=0;i<900;i++){g.globalAlpha=.3+r()*.7;g.beginPath();g.arc(r()*w,r()*h,r()*sz*.05+.5,0,7);g.fill()}
 if(plate){g.globalCompositeOperation='destination-over';g.globalAlpha=1;g.fillStyle=plate;g.beginPath();g.roundRect(0,0,w,h,sz*.2);g.fill()}
 return STAMPS[key]=c}
const nodeTimes={};

Object.assign(DRAW,{
// two-line title: white line + gold line, slams from big scale, then creeps larger (Germany preview style)
title(s,T){const [a,b]=tw(s),L=life(T,a,b);if(!L)return;const [x0_,y]=at(s),lines=s.lines,Wm=Math.max(...lines.map(l=>mw(l[0],l[1]??90,l[3]??900))),fit=Math.min(1,1760/Math.max(1,Wm)),hx=Wm*fit/2+60,x=Math.max(hx,Math.min(1920-hx,x0_)),tot=lines.reduce((h,l)=>h+(l[1]??90)*fit*1.04,0);let yy=y-tot/2; // fit: keep the whole title on screen

 if(s.box){const W=Math.max(...lines.map(l=>mw(l[0],l[1]??90,l[3]??900)))+80,k=S5((T-a)/.3);fx.save();fx.globalAlpha=L.o*.8*k;fx.fillStyle='rgba(6,10,20,.75)';fx.beginPath();fx.roundRect(x-W/2,y-tot/2-30,W,tot+60,18);fx.fill();fx.restore()}
 lines.forEach((l,i)=>{const [str,size0=90,color='#fff',wt=900]=l,size=size0*fit,t0=a+i*(s.stagger??.13);yy+=size*.52;if(T>=t0){const e=S5((T-t0)/(s.fly??.36)),al=clamp((T-t0)/.1)*L.o;
  const sc=(1+(s.from??1.1)*(1-e)**2)*(1+(s.creep??.012)*(T-t0))*(1+.4*(1-L.o));
  mtext(str,x,yy,size,{color,weight:wt,alpha:al,sc,glow:l[4]??(color==='gold'?'rgba(255,170,0,.45)':null),gb:.35,ls:s.ls??1.5})}yy+=size*.52});
 if(s.bar){const l=lines[lines.length-1],w=mw(l[0],l[1]??90,l[3]??900,'M',s.ls??1.5),k=S5((T-a-.35)/.35);fx.save();fx.globalAlpha=L.o;fx.fillStyle=s.bar;fx.shadowColor=s.bar;fx.shadowBlur=14;fx.fillRect(x-w/2,yy+8,w*k,(l[1]??90)*.08);fx.restore()}},
// huge neon word that flies from full-screen size down into place (Darien style)
nslam(s,T){const [a,b]=tw(s),L=life(T,a,b);if(!L)return;const [x0_,y]=at(s),e=S5((T-a)/(s.fly??.42)),sz0=s.size??150,Wm=mw(cnt(s,s.text,TC),sz0,900),fit=Math.min(1,1740/Math.max(1,Wm)),sz=sz0*fit,hx=Wm*fit/2+70,x=Math.max(hx,Math.min(1920-hx,x0_)); // keep it on screen

 mtext(cnt(s,s.text,TC),x,y,sz,{color:s.color??'#fff',glow:s.glow??'#ff2a3c',gb:.6,alpha:clamp((T-a)/.06)*L.o,sc:(1+(s.from??6)*(1-e)**2.2)*(1+.015*(T-a))*(1+.5*(1-L.o)),rot:s.rot??0,core:s.core,ls:s.ls??2})},
// red tag box + typed word (27 Years style)
rtag(s,T){const [a,b]=tw(s),L=life(T,a,b);if(!L)return;const [x,y]=at(s),sz=s.size??60,pad=sz*.32,w1=mw(s.tag,sz,900,'M',1),k=S5((T-a)/.28);
 if(s.hand){   // hand-written date (user, 20 Dec 2026): big year in a marker hand, the place written under it, no box
  const TC2=T,sy=sz*1.55,sp=sz*.8,ny=Math.max(0,Math.min(s.tag.length,Math.floor((TC2-a)*16))),np=s.text?Math.max(0,Math.min(s.text.length,Math.floor((TC2-a-.35)*24))):0;
  fx.save();fx.globalAlpha=L.o;fx.translate(x-pad,y);fx.rotate(s.rot??-.035);fx.textAlign='left';fx.textBaseline='middle';fx.lineJoin='round';
  const hw=(str,yy,fs,col)=>{if(!str)return;fx.font=`700 ${fs}px H`;fx.shadowColor='rgba(0,0,0,.55)';fx.shadowBlur=fs*.18;fx.shadowOffsetY=fs*.05;
   fx.lineWidth=fs*.16;fx.strokeStyle='rgba(16,12,10,.95)';fx.strokeText(str,0,yy);fx.shadowColor='transparent';fx.fillStyle=col;fx.fillText(str,0,yy)};
  hw(s.tag.slice(0,ny),0,sy,s.hcolor??'#fff3d0');
  if(np>0)hw(s.text.slice(0,np),sy*.72,sp,'#ffffff');
  // a quick marker underline under the year
  const ul=clamp((TC2-a-.2)/.35);if(ul>0){fx.font=`700 ${sy}px H`;const yw=fx.measureText(s.tag).width;fx.strokeStyle='rgba(16,12,10,.9)';fx.lineWidth=sz*.2;fx.lineCap='round';
   fx.beginPath();fx.moveTo(4,sy*.42);fx.quadraticCurveTo(yw*.5,sy*.48,yw*ul,sy*.4);fx.stroke();fx.strokeStyle=s.ucolor??'#e0322b';fx.lineWidth=sz*.1;fx.stroke()}
  fx.restore();return}
 fx.save();fx.globalAlpha=L.o;fx.translate(x,y);fx.rotate(s.rot??-.02);
 fx.save();fx.shadowColor='rgba(0,0,0,.5)';fx.shadowBlur=24;fx.shadowOffsetY=6;fx.fillStyle=s.color??'#e3182d';fx.beginPath();fx.roundRect(-pad,-sz*.68,(w1+pad*2)*k,sz*1.36,sz*.14);fx.fill();fx.restore();
 if(k>.55)mtext(s.tag,w1/2,sz*.04,sz,{alpha:clamp((k-.55)/.3),shadow:'transparent',ls:1});
 if(s.text){const t2=a+.3,n=Math.max(0,Math.min(s.text.length,Math.floor((TC-t2)*(s.cps??22)))),str=s.text.slice(0,n),sz2=s.size2??sz*.92,x2=w1+pad+sz*.42;
  if(s.plate&&n>0){const fw=mw(s.text,sz2,900,'M',1);fx.save();fx.globalAlpha*=s.plate*clamp((TC-t2)/.25);fx.fillStyle='rgba(8,14,26,1)';fx.beginPath();fx.roundRect(x2-sz*.22,-sz*.6,fw+sz*.5,sz*1.2,sz*.12);fx.fill();fx.restore()}  // optional dark plate: readable over flags and bright zones
  mtext(str,x2,sz*.04,sz2,{align:'left',color:s.tcolor??'#fff',ls:1});
  if(T>t2&&(n<s.text.length||Math.floor((T-t2)*2.5)%2==0)){const cw=mw(str,sz2,900,'M',1);fx.fillStyle='#fff';fx.shadowColor='rgba(0,0,0,.6)';fx.shadowBlur=8;fx.fillRect(x2+cw+8,-sz2*.42,sz2*.08,sz2*.84)}}
 fx.restore()},
// big counting number + label
count(s,T){const [a,b]=tw(s),L=life(T,a,b);if(!L)return;const [x,y]=at(s),sz=s.size??170,c=s.count,t1=c.t??a+.15,dur=c.dur??1.4,u=clamp((TC-t1)/dur),v=c.from+(c.to-c.from)*(1-(1-u)**3);
 const str=(s.prefix??'')+(s.raw?String(Math.round(v)):Math.round(v).toLocaleString('en-US'))+(s.suffix??''),pk=u>=1?1+.1*Math.max(0,1-(T-t1-dur)/.3):1,e=S5((T-a)/.35);
 mtext(str,x,y,sz,{color:s.color??'gold',glow:s.glow??'rgba(255,160,0,.5)',gb:.35,alpha:clamp((T-a)/.1)*L.o,sc:(1+.9*(1-e)**2)*pk*(1+.01*(T-a))*(1+.3*(1-L.o)),ls:2});
 if(s.label)mtext(s.label,x,y+sz*.74,s.lsize??sz*.33,{weight:800,alpha:clamp((T-a-.25)/.25)*L.o,ls:4})},
// dark-blue box with yellow stat pills (27 Years style)
pills(s,T){const [a,b]=tw(s),L=life(T,a,b);if(!L)return;const [x,y]=at(s),sz=s.size??46,W=s.w??600,rh=sz*1.65,H=(s.head?sz*1.6:0)+s.rows.length*rh+sz*.6,k=S5((T-a)/.35);
 fx.save();fx.globalAlpha=L.o;fx.translate(x+(1-k)*90,y);fx.shadowColor='rgba(0,0,0,.5)';fx.shadowBlur=30;fx.fillStyle='rgba(9,36,104,.9)';fx.beginPath();fx.roundRect(0,0,W,H*k,sz*.35);fx.fill();fx.shadowColor='transparent';
 fx.strokeStyle='rgba(130,190,255,.75)';fx.lineWidth=3;fx.stroke();let yy=sz*.5;
 if(s.head){mtext(s.head,W/2,yy+sz*.45,sz*.78,{weight:800,alpha:clamp((T-a-.15)/.2),ls:3,shadow:'rgba(0,0,0,.4)'});yy+=sz*1.6}
 s.rows.forEach(([val,lab],i)=>{const t0=a+.25+i*(s.step??.22);if(T>=t0){const u=obk((T-t0)/.3);fx.save();fx.translate(W/2,yy+rh/2);fx.scale(u,u);
   fx.fillStyle='rgba(255,255,255,.12)';fx.beginPath();fx.roundRect(-W/2+sz*.35,-rh*.42,W-sz*.7,rh*.84,rh*.42);fx.fill();
   mtext(val,-W/2+sz*.85,0,sz,{align:'left',color:ACC2(),shadow:'rgba(0,0,0,.35)'});mtext(lab,W/2-sz*.85,0,sz*.6,{align:'right',weight:700,shadow:'rgba(0,0,0,.35)',ls:2});fx.restore()}yy+=rh});
 fx.restore()},
// leader-line label: dot on the map, line up, label with gold underline (27 Years / Mexico style)
leader(s,T){const [a,b]=tw(s),L=life(T,a,b);if(!L)return;const p=proj(...s.lonlat,.3),h=s.h??140,k1=S5((T-a)/.25),k2=S5((T-a-.2)/.3),col=s.color??'#fff';
 fx.save();fx.globalAlpha=L.o;fx.fillStyle=col;fx.shadowColor=col;fx.shadowBlur=14;fx.beginPath();fx.arc(p[0],p[1],Math.max(.1,8*obk((T-a)/.25)),0,7);fx.fill();
 const pr=((T-a)%1.4)/1.4;fx.globalAlpha=L.o*(1-pr);fx.strokeStyle=col;fx.lineWidth=3;fx.beginPath();fx.arc(p[0],p[1],8+pr*30,0,7);fx.stroke();fx.globalAlpha=L.o;
 const top=[p[0]+(s.dx??0)*k1,p[1]-h*k1];fx.lineWidth=3;fx.shadowBlur=8;fx.beginPath();fx.moveTo(p[0],p[1]);fx.lineTo(...top);fx.stroke();fx.restore();
 if(k2>0){const sz=s.size??46,w=mw(s.text,sz,800,'M',2),ly=top[1]-sz*.62;mtext(s.text,top[0],ly,sz,{color:s.color,weight:800,alpha:k2*L.o,sc:1+.25*(1-k2),ls:2});
  fx.save();fx.globalAlpha=L.o;fx.fillStyle=s.bar??ACC2();fx.shadowColor='rgba(0,0,0,.5)';fx.shadowBlur=8;fx.fillRect(top[0]-w/2,top[1]-sz*.08,w*S5((T-a-.35)/.3),sz*.09);fx.restore();
  if(s.sub)mtext(s.sub,top[0],ly-(s.ssize?sz*.5+s.ssize*.75:sz*.95),s.ssize??sz*.62,{color:s.scolor??'gold',weight:800,alpha:clamp((T-(s.subAt??a+.5))/.25)*L.o,ls:2})}},
// lower third: dark translucent box with accent bar (Mexico style)
lower3(s,T){const [a,b]=tw(s),L=life(T,a,b,.4,.35);if(!L)return;const k=S5((T-a)/.4),x=s.x??80,y=s.y??860,sz=s.size??50,w=Math.max(mw(s.text,sz,800,'M',2),s.sub?mw(s.sub,sz*.62,700,'M',3):0)+sz*1.3,h=s.sub?sz*2.35:sz*1.5;
 fx.save();fx.globalAlpha=L.o;fx.translate(x-(1-k)*120,y);fx.fillStyle='rgba(6,10,20,.74)';fx.shadowColor='rgba(0,0,0,.4)';fx.shadowBlur=20;fx.fillRect(0,0,w*k,h);fx.shadowColor='transparent';
 fx.fillStyle=s.accent??'#e3182d';fx.fillRect(0,0,sz*.16,h*S5((T-a)/.25));fx.restore();
 if(k>.5){const al=clamp((k-.5)/.4)*L.o,x0=x-(1-k)*120+sz*.55;mtext(s.text,x0,y+(s.sub?sz*.8:h/2),sz,{align:'left',weight:800,alpha:al,ls:2});if(s.sub)mtext(s.sub,x0,y+sz*1.66,sz*.62,{align:'left',color:'gold',weight:700,alpha:al,ls:3})}},
// text lying on the map plane, letters rising one by one (India / Darien style)
maptext(s,T){const [a,b]=tw(s),L=life(T,a,b,.5,.4);if(!L)return;const F=frameLL(...s.lonlat),K=100,px=(s.size??2)*K,str=s.text;
 fx.save();fx.font=`${s.weight??900} ${px}px ${s.font??'M'}`;fx.letterSpacing='0px';const ls=(s.ls??.06)*px,ws=[...str].map(c=>fx.measureText(c).width),W=ws.reduce((p,q)=>p+q+ls,-ls);let x0=-W/2;
 // keep the whole word on screen: shrink it if the camera is close, and slide it in from the edges
 const sw=W*Math.abs(F[0])/K,fit=Math.min(1,1700/Math.max(1,sw)),hw=sw*fit/2+60,cx=Math.max(hw,Math.min(1920-hw,F[4])),cy=Math.max(90,Math.min(990,F[5]));
 fx.translate(cx-F[4],cy-F[5]);fx.transform(F[0]/K,F[1]/K,F[2]/K,F[3]/K,F[4],F[5]);fx.scale(fit,fit);fx.rotate((s.rot??0)*Math.PI/180);fx.textAlign='center';fx.textBaseline='middle';
 [...str].forEach((ch,i)=>{const t0=a+i*(s.step??.03),uo=s.out!=null?1-S5((T-s.out-(s.oorder?s.oorder.indexOf(i):i)*(s.ostep??.1))/.45):1,u=S5((T-t0)/.35)*uo;if(u>0){fx.save();fx.globalAlpha=u*L.o;fx.translate(x0+ws[i]/2,(1-u)*px*(uo<1?-.5:.7));
   const dep=px*.07;fx.fillStyle=s.depth??'rgba(0,0,0,.6)';for(let j=dep;j>0;j-=px*.014)fx.fillText(ch,j*.25,j);
   fx.shadowColor=s.glow??'rgba(0,0,0,.85)';fx.shadowBlur=px*.28;fx.fillStyle=s.color??'#fff';fx.fillText(ch,0,0);if(!s.glow){fx.shadowBlur=px*.1;fx.fillText(ch,0,0)}fx.restore()}x0+=ws[i]+ls});fx.restore()},
// rubber stamp that slams down with a small shake (Darien "FAILED" style)
stamp(s,T){const [a,b]=tw(s),L=life(T,a,b,.2,.3);if(!L)return;const [x,y]=at(s),c=stampCanvas(s.text,s.size??90,s.color??'#e3182d',s.plate),e=clamp((T-a)/.16),sc=(1+1.8*(1-S5(e)))*(s.scale??1),x2=T-a-.16,sh=x2>0&&x2<.4?nz(x2*70)*7*(1-x2/.4):0;
 fx.save();fx.globalAlpha=Math.min(1,e*3)*L.o*(s.alpha??.93);fx.translate(x+sh,y+sh*.5);fx.rotate((s.rot??-12)*Math.PI/180);fx.scale(sc,sc);fx.drawImage(c,-c.width/2,-c.height/2);fx.restore()},
// person card: photo in a white hexagon/circle flies in from the camera, name ribbon, then shrinks onto the map as an avatar pin (27 Years style)
portrait(s,T){const [a,b]=tw(s),L=life(T,a,b,.55,.35);if(!L)return;const img=PIMG[s.img],R0=s.size??170,shape=s.shape??'hex',[x1,y1]=s.xy??[1480,430],e=S5((T-a)/.6);
 let x=x1+(s.fromxy?.[0]??(960-x1)*.8)*(1-e),y=y1+(s.fromxy?.[1]??300)*(1-e)**1.5,sc=1+2.4*(1-e)**2,rot=-.6*(1-e)**2+(s.rot??-.05),mini=0;
 if(s.toMap){const m=S5((T-s.toMap.t)/.7);if(m>0){const q=proj(...s.toMap.lonlat,.3),tx=q[0],ty=q[1]-R0*(s.toMap.scale??.36)*1.42;mini=m;x+=(tx-x)*m;y+=(ty-y)*m;sc*=1-(1-(s.toMap.scale??.36))*m;rot*=1-m}}
 const bob=Math.sin((T-a)*2.1)*4*(1-mini),ex=1-L.o,path=()=>shape=='hex'?hexPath(R0):(fx.beginPath(),fx.arc(0,0,R0,0,7));
 fx.save();fx.globalAlpha=clamp((T-a)/.1)*L.o;fx.translate(x,y+bob);fx.rotate(rot);fx.scale(sc*(1-.3*ex),sc*(1-.3*ex));
 if(mini>0){fx.save();fx.globalAlpha*=mini;fx.fillStyle='#fff';fx.shadowColor='rgba(0,0,0,.5)';fx.shadowBlur=14;fx.beginPath();fx.moveTo(-R0*.32,R0*.8);fx.lineTo(0,R0*1.42);fx.lineTo(R0*.32,R0*.8);fx.fill();fx.restore()}
 fx.shadowColor='rgba(0,0,0,.6)';fx.shadowBlur=44;fx.shadowOffsetY=14;fx.fillStyle='#fff';path();fx.fill();fx.shadowColor='transparent';
 fx.save();fx.scale(.9,.9);path();fx.clip();const [cx,cy,cs]=s.crop??[.5,.3,.6],cw=img.width*cs;fx.drawImage(img,img.width*cx-cw/2,img.height*cy-cw/2,cw,cw,-R0,-R0,R0*2,R0*2);
 const g=fx.createLinearGradient(0,-R0,0,R0);g.addColorStop(0,'rgba(255,255,255,.08)');g.addColorStop(1,'rgba(0,0,0,.18)');fx.fillStyle=g;fx.fillRect(-R0,-R0,R0*2,R0*2);fx.restore();
 if(s.ring){fx.save();fx.scale(.9,.9);fx.strokeStyle=s.ring;fx.lineWidth=7;path();fx.stroke();fx.restore()}fx.restore();
 const np=(1-mini)*L.o;if(np>0&&s.name){const t0=a+.4,k=S5((T-t0)/.35);if(k>0){const sz=s.nsize??56,ny=y1+R0*1.08+sz*.4,w=mw(s.name,sz,900,'M',2)+sz*.9;
   fx.save();fx.globalAlpha=np;fx.translate(x1,ny);fx.rotate(-.03);fx.fillStyle=s.ncolor??'#e3182d';fx.shadowColor='rgba(0,0,0,.5)';fx.shadowBlur=20;fx.beginPath();fx.roundRect(-w/2*k,-sz*.68,w*k,sz*1.36,sz*.12);fx.fill();fx.restore();
   mtext(s.name,x1,ny+sz*.04,sz,{alpha:np*clamp((k-.45)/.4),shadow:'transparent',rot:-.03,ls:2});
   if(s.role)mtext(s.role,x1,ny+sz*1.3,sz*.56,{color:'gold',weight:800,alpha:np*clamp((T-t0-.25)/.3),ls:3})}}},
// full-height person cutout with white outline, big name and a hand-drawn arrow (27 Years / Germany Napoleon style)
hero(s,T){const [a,b]=tw(s),L=life(T,a,b,.5,.45);if(!L)return;const im=outlined(PIMG[s.img]),cr=s.crop??[0,1],sh=im.height*(cr[1]-cr[0]),H=s.h??1000,W=H*im.width/sh,side=s.side??'right',cx=s.x??(side=='right'?1920-W/2-40:W/2+40);
 const e=S5((T-a)/.55),ex=1-L.o,y=1080+20-H+(1-e)*H*.45+ex*H*.7;
 fx.save();fx.globalAlpha=clamp((T-a)/.12);fx.shadowColor='rgba(0,0,0,.6)';fx.shadowBlur=60;fx.drawImage(im,0,im.height*cr[0],im.width,sh,cx-W/2,y,W,H);fx.restore();
 if(s.name){const [nx,ny]=s.nxy??[side=='right'?660:1260,400];DRAW.title({t:[a+.3,b],xy:[nx,ny],lines:s.name,stagger:.13},T);
  if(s.arrow!==false){const k=S5((T-a-.8)/.5),hw=Math.max(...s.name.map(l=>mw(l[0],l[1]??90,l[3]??900,'M',1.5)))/2,sg=side=='right'?1:-1;if(k>0)scribble([nx+sg*(s.ax??hw+36),ny+(s.ay??-20)],[cx-sg*W*.3,y+H*(s.ah??.2)],k,L.o,sg*.28)}}},
// white circle pin with a Material Symbols glyph; drops in with a ripple. big:true flies in from the camera. slash:t adds a red slash
icon(s,T){const [a,b]=tw(s),L=life(T,a,b,.4,.3);if(!L)return;const p=s.xy??proj(...s.lonlat,.3),r=s.size??42,big=s.big,fl=big?.5:.34,e=S5((T-a)/fl);
 let x=p[0],y=p[1],sc=1;if(big){sc=1+7*(1-e)**2;x=960+(p[0]-960)*e;y=540+(p[1]-540)*e}else y=p[1]-(1-obk((T-a)/.4,2.2))*110;
 fx.save();fx.globalAlpha=clamp((T-a)/.08)*L.o;fx.translate(x,y);fx.scale(sc,sc);const lt=T-a-fl;
 if(lt>0&&lt<.9){fx.save();fx.globalAlpha*=1-lt/.9;fx.strokeStyle=s.ripple??'#fff';fx.lineWidth=4;fx.beginPath();fx.arc(0,0,r+lt*100,0,7);fx.stroke();fx.restore()}
 fx.shadowColor='rgba(0,0,0,.55)';fx.shadowBlur=22;fx.shadowOffsetY=6;fx.fillStyle=s.bg??'#fff';fx.beginPath();fx.arc(0,0,r,0,7);fx.fill();fx.shadowColor='transparent';
 if(s.rim){fx.strokeStyle=s.rim;fx.lineWidth=r*.12;fx.stroke()}fx.font=`${Math.round(r*1.3)}px I`;fx.textAlign='center';fx.textBaseline='middle';fx.fillStyle=s.color??'#e3182d';fx.fillText(s.glyph,0,r*.02);
 if(s.slash&&T>s.slash){const k=S5((T-s.slash)/.22);fx.strokeStyle='#ff1e32';fx.lineCap='round';fx.lineWidth=r*.2;fx.shadowColor='#ff1e32';fx.shadowBlur=20;fx.beginPath();fx.moveTo(-r*1.15,-r*1.15);fx.lineTo(-r*1.15+2.3*r*k,-r*1.15+2.3*r*k);fx.stroke()}
 fx.restore();if(s.label){const ls_=s.lsize??36,lw=mw(s.label,ls_,800)+40,lx=Math.max(lw/2+30,Math.min(1890-lw/2,x));mtext(s.label,lx,Math.min(1040,y+r*1.8),ls_,{weight:800,alpha:L.o*clamp((T-a-.25)/.25),ls:2})}},
// animated dashed route with glowing head and pulsing nodes (Darien style); camera can follow it via cam2.follow
route2(s,T){const [a,b]=tw(s),L=life(T,a,b,.1,.4);if(!L)return;const C=curveOf(s.path),N=260,dr=s.draw??2,u=S5((T-a)/dr);if(u<=0)return;const n=Math.max(2,Math.round(N*u));
 const Q=[];for(let i=0;i<=n;i++){const v=C.getPointAt(Math.min(1,i/N*(u*N/n)));Q.push(proj(v.x,v.z,.3))}
 const col=s.color??ACC2(),w=s.width??8,tr=()=>{fx.beginPath();Q.forEach((q,i)=>i?fx.lineTo(...q):fx.moveTo(...q))};
 fx.save();fx.globalAlpha=L.o;fx.lineCap='round';fx.lineJoin='round';fx.setLineDash(s.solid?[]:[w*3,w*2.1]);fx.lineDashOffset=-T*55;
 fx.strokeStyle='rgba(0,0,0,.5)';fx.lineWidth=w+6;tr();fx.stroke();fx.shadowColor=col;fx.shadowBlur=18;fx.strokeStyle=col;fx.lineWidth=w;tr();fx.stroke();fx.setLineDash([]);
 for(const nd of s.nodes??[]){const key=JSON.stringify(s.path)+nd;let tn=nodeTimes[key];if(tn==null){let bi=0,bd=1e9;for(let i=0;i<=N;i++){const v=C.getPointAt(i/N),d=Math.hypot(v.x-nd[0],v.z-nd[1]);if(d<bd){bd=d;bi=i}}
   const ui=bi/N;let lo=0,hi=1;for(let j=0;j<30;j++){const m=(lo+hi)/2;S5(m)<ui?lo=m:hi=m}tn=nodeTimes[key]=a+dr*lo}
  if(T<tn)continue;const q=proj(nd[0],nd[1],.3),k=obk((T-tn)/.3);fx.shadowBlur=16;fx.fillStyle='#fff';fx.beginPath();fx.arc(q[0],q[1],Math.max(.1,w*1.05*k),0,7);fx.fill();fx.strokeStyle=col;fx.lineWidth=4;fx.stroke();
  const pr=((T-tn)%1.6)/1.6;fx.save();fx.globalAlpha=L.o*(1-pr);fx.lineWidth=3;fx.beginPath();fx.arc(q[0],q[1],w+pr*36,0,7);fx.stroke();fx.restore()}
 const h=Q[Q.length-1];if(u<1||s.head){fx.shadowBlur=30;fx.shadowColor=col;fx.fillStyle='#fff';fx.beginPath();fx.arc(h[0],h[1],w*1.15,0,7);fx.fill();const pr=(T*1.7)%1;fx.globalAlpha=L.o*(1-pr);fx.strokeStyle=col;fx.lineWidth=3;fx.beginPath();fx.arc(h[0],h[1],w*1.15+pr*36,0,7);fx.stroke()}
 fx.restore()},
// diagonal hatch fill with glowing edge (27 Years Russia/Iran style)
hatch(s,T){const [a,b]=tw(s),L=life(T,a,b,.5,.4);if(!L)return;const R=s.names.flatMap(zq),bb=bbox(R.flat()),col=s.color??'#ff2a3c',k=S5((T-a)/.6),sp=s.gap??22,off=(T*18)%sp;
 fx.save();fx.globalAlpha=L.o;zpath(R);fx.clip('evenodd');fx.fillStyle=hex(col,(s.alpha??.22)*k);fx.fillRect(...bb);fx.beginPath();fx.rect(bb[0],bb[1],bb[2]*k,bb[3]);fx.clip();
 fx.strokeStyle=hex(col,.85);fx.lineWidth=s.lw??6;fx.beginPath();for(let x=bb[0]-bb[3]-sp+off;x<bb[0]+bb[2];x+=sp){fx.moveTo(x,bb[1]+bb[3]);fx.lineTo(x+bb[3],bb[1])}fx.stroke();fx.restore();
 fx.save();fx.globalAlpha=L.o*k;fx.lineJoin='round';fx.strokeStyle=s.edge??col;fx.shadowColor=col;fx.shadowBlur=20;fx.lineWidth=3;zpath(R);fx.stroke();fx.restore()},
// spotlight: darken everything except the zones (Mexico style)
spot(s,T){const [a,b]=tw(s),L=life(T,a,b,.5,.4);if(!L)return;const R=s.names.flatMap(zq),k=S5((T-a)/.5)*L.o;
 fx.save();fx.beginPath();fx.rect(-50,-50,2020,1180);for(const Q of R){Q.forEach((p,i)=>i?fx.lineTo(...p):fx.moveTo(...p));fx.closePath()}fx.fillStyle=`rgba(0,3,10,${(s.dark??.55)*k})`;fx.fill('evenodd');
 if(s.edge!==false){fx.globalAlpha=k;fx.lineJoin='round';fx.strokeStyle=s.color??'#fff';fx.shadowColor=s.glow??s.color??'#fff';fx.shadowBlur=24;fx.lineWidth=3;zpath(R);fx.stroke()}fx.restore()},
// circular iris wipe. mode 'in' closes to black, 'out' opens from black
iris(s,T){const [a,b]=tw(s);if(T<a||T>b+(s.mode=='in'?(s.hold??0):0))return;const u=S5((T-a)/(b-a)),[x,y]=s.xy??[960,540],r=s.mode=='in'?2300*(1-u):2300*u;
 fx.save();fx.beginPath();fx.rect(0,0,1920,1080);fx.arc(x,y,Math.max(0,r),0,7,true);fx.fillStyle=s.color??'#02040a';fx.fill('evenodd');fx.restore()},
// measurement bracket with a counting label
measure(s,T){const [a,b]=tw(s),L=life(T,a,b);if(!L)return;const p=proj(...s.from,.3),q=proj(...s.to,.3),k=S5((T-a)/(s.draw??.8)),col=s.color??ACC2(),m=[p[0]+(q[0]-p[0])*k,p[1]+(q[1]-p[1])*k],an=Math.atan2(q[1]-p[1],q[0]-p[0]),nx=-Math.sin(an),ny=Math.cos(an),cp=18;
 fx.save();fx.globalAlpha=L.o;fx.strokeStyle=col;fx.lineWidth=6;fx.lineCap='round';fx.shadowColor=col;fx.shadowBlur=14;fx.beginPath();fx.moveTo(p[0]+nx*cp,p[1]+ny*cp);fx.lineTo(p[0]-nx*cp,p[1]-ny*cp);fx.moveTo(...p);fx.lineTo(...m);
 if(k>.98){fx.moveTo(q[0]+nx*cp,q[1]+ny*cp);fx.lineTo(q[0]-nx*cp,q[1]-ny*cp)}fx.stroke();fx.restore();
 if(s.label){const o=s.off??-52;let r=an;if(Math.abs(r)>Math.PI/2)r+=Math.PI;mtext(cnt(s,s.label,TC),(p[0]+q[0])/2+nx*o,(p[1]+q[1])/2+ny*o,s.size??56,{color:col,alpha:L.o*clamp((T-a-.2)/.2),rot:r,ls:2})}},
globe(s,T){},
});

// ---------- motion blur: average sub-frames over a 180-degree shutter when the camera or a slam moves fast ----------
const SH=.5/(P.fps??30),FAST=new Set(['title','nslam','count','portrait','hero','stamp','rtag','year','cname','slam','photo','bigyear','xcard','flapcard','citybadge','ptile','fchip','kb']);
const OUTC=document.getElementById('out'),OUT=OUTC.getContext('2d'),TMPC=document.createElement('canvas');TMPC.width=1920;TMPC.height=1080;const TMP=TMPC.getContext('2d');
function camDisp(T){if(!camAt)return 0;const A=camAt(T-SH/2),B=camAt(T+SH/2),vh=A.dist*.61,pts=[];for(const [dx,dy] of [[-.75,-.35],[0,-.35],[.75,-.35],[-.75,.4],[0,.4],[.75,.4],[0,0]])pts.push([A.lon+dx*vh*1.6/KX,A.lat+dy*vh]);
 setCam(A);const pa=pts.map(p=>proj(p[0],p[1]));setCam(B);const pb=pts.map(p=>proj(p[0],p[1]));let m=0;pa.forEach((p,i)=>{const d=Math.hypot(p[0]-pb[i][0],p[1]-pb[i][1]);if(isFinite(d))m=Math.max(m,d)});return m}
function mapSamplesAt(T){if(P.mblur===false)return 1;const d=camDisp(T);let n=d<2.5?1:Math.ceil(d/6)+1;if(globeOn(T))n=Math.max(n,T>GL.t[1]-1.2?6:2);return Math.min(10,n)}
function fxSamplesAt(T){if(P.mblur===false)return 1;let n=1;for(const s of P.scenes){if(!FAST.has(s.type)&&!(s.type=='icon'&&s.big))continue;const [a,b]=tw(s);if(T>=a-.02&&T<a+.42)n=Math.max(n,6);else if(T>b-.3&&T<=b)n=Math.max(n,3)}return n}
const bgFX=T=>{let k=0;for(const s of P.scenes)if(s.type=='hero'||s.type=='blurbg'){const [a,b]=tw(s);k=Math.max(k,fade(T,a,b,.45)*(s.bg??1))}return k};
// QA helper: lon/lat where the screen corners and edge midpoints hit the ground (null = above the horizon); used by check_edges.js
window.camState=T=>camAt?camAt(T):null;
window.camFootprint=T=>{if(!camAt||globeOn(T))return null;setCam(camAt(T));const rc=new THREE.Raycaster(),pl=new THREE.Plane(new THREE.Vector3(0,1,0),0),o=[];
 for(const [x,y] of [[-1,1],[0,1],[1,1],[-1,0],[1,0],[-1,-1],[0,-1],[1,-1]]){rc.setFromCamera(new THREE.Vector2(x,y),cam);const p=new THREE.Vector3();o.push(rc.ray.intersectPlane(pl,p)?[p.x/KX+CLON,CLAT-p.z]:null)}return o};

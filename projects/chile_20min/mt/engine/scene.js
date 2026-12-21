// Map hook engine. Everything about ONE video lives in project.json; this file is the reusable "look".
// window.frame(T) draws the frame at T seconds. Deterministic: same T -> same picture.
import * as THREE from './three.module.js';
const json=async u=>(await fetch(u)).json();
const load=u=>new Promise((r,j)=>{const i=new Image();i.onload=()=>r(i);i.onerror=()=>j(new Error('cannot load '+u));i.src=u});
const P=await json('project.json'), D=await json('data.json');
const sc=type=>P.scenes.filter(s=>s.type===type), one=type=>sc(type)[0];

// ---------- helpers ----------
const clamp=x=>Math.min(1,Math.max(0,x));
const ss=x=>{x=clamp(x);return x*x*(3-2*x)};                               // smooth step
const back=x=>{x=clamp(x);return 1+2.7*(x-1)**3+1.7*(x-1)**2};              // overshoot
const vis=(T,a,b)=>T>=a&&T<b?Math.min(1,(T-a)/.25,(b-T)/.25):0;
const fade=(T,a,b,f=.5)=>ss((T-a)/f)*(1-ss((T-b)/f));

// ---------- terrain ----------
const [L0,L1]=P.region.lon,[B0,B1]=P.region.lat,[CLON,CLAT]=P.region.centre;
const DW=L1-L0,DH=B1-B0,KX=Math.cos(CLAT*Math.PI/180),HS=P.region.height_scale??2.6;
const X=lon=>(lon-CLON)*KX, Z=lat=>-(lat-CLAT);
const [ri,di,mi,hi,si,ci]=await Promise.all(['real.jpg','dark.jpg','mask.png','height.png','sea.png','clouds.png'].map(load));
const hc=document.createElement('canvas');hc.width=hi.width;hc.height=hi.height;const hg=hc.getContext('2d');hg.drawImage(hi,0,0);
const hd=hg.getImageData(0,0,hi.width,hi.height).data;
function hRaw(lon,lat){const x=Math.min(hi.width-1.001,Math.max(0,(lon-L0)/DW*hi.width)),y=Math.min(hi.height-1.001,Math.max(0,(B1-lat)/DH*hi.height));
 const x0=x|0,y0=y|0,fx=x-x0,fy=y-y0,g=(a,b)=>hd[(b*hi.width+a)*4];
 return ((g(x0,y0)*(1-fx)+g(x0+1,y0)*fx)*(1-fy)+(g(x0,y0+1)*(1-fx)+g(x0+1,y0+1)*fx)*fy)/255*HS;}
const R=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});R.setSize(1920,1080);document.body.prepend(R.domElement);
R.outputColorSpace=THREE.LinearSRGBColorSpace;THREE.ColorManagement.enabled=false;
const S=new THREE.Scene();S.background=new THREE.Color(0x05070c);const cam=new THREE.PerspectiveCamera(34,16/9,.1,900);
const tex=(img,o={})=>{const t=new THREE.Texture(img);t.anisotropy=8;if(o.rep)t.wrapS=t.wrapT=THREE.RepeatWrapping;t.needsUpdate=true;return t};

// hero country
const H=P.hero, rings=D.countries[H.name], mainRing=rings.reduce((a,b)=>b.length>a.length?b:a);
const lons=mainRing.map(p=>p[0]),lats=mainRing.map(p=>p[1]);
const hb={x0:Math.min(...lons),x1:Math.max(...lons),y0:Math.min(...lats),y1:Math.max(...lats)};
const hLon=H.centre?.[0]??(hb.x0+hb.x1)/2, hLat=H.centre?.[1]??(hb.y0+hb.y1)/2, hW=hb.x1-hb.x0;
// flag rectangle painted on the hero: [centre lon, centre lat, width deg, height deg]
const fr=H.flag_rect??[hLon,hLat,Math.max(hW,(hb.y1-hb.y0)*4/3)*.92,Math.max(hW,(hb.y1-hb.y0)*4/3)*.69];
const flags={};const need=new Set([H.iso,...sc('compare').map(s=>s.iso),...sc('world_flags').flatMap(s=>s.countries.map(c=>c.iso))]);
for(const c of need) flags[c]=await load('flags/'+c+'.png');

// split line (two colour halves). uv-in-degrees = (lon-L0, lat-B0)
const split=one('split_line');
const A=split?.a??[hb.x0,hb.y1],Bp=split?.b??[hb.x1,hb.y0];
const dl=Math.hypot(Bp[0]-A[0],Bp[1]-A[1]);
const halves=sc('split_fill');const col=(s,d)=>new THREE.Color(s?.color??d);
const v2=(a,b)=>new THREE.Vector2(a,b);
const U={c:{value:tex(ri)},d:{value:tex(di)},m:{value:tex(mi)},se:{value:tex(si)},cl:{value:tex(ci,{rep:1})},flagS:{value:tex(flags[H.iso])},
 deg0:{value:v2(DW,DH)},centre:{value:v2(hLon-L0,hLat-B0)},a:{value:v2(A[0]-L0,A[1]-B0)},sdir:{value:v2((Bp[0]-A[0])/dl,(Bp[1]-A[1])/dl)},
 fc:{value:v2(fr[0]-L0,fr[1]-B0)},fs:{value:v2(fr[2],fr[3])},tint:{value:new THREE.Color(H.fill??'#4b0f6e')},
 cL:{value:col(halves.find(s=>s.side<0),'#a85705')},cR:{value:col(halves.find(s=>s.side>0),'#03579e')},
 time:{value:0},dim:{value:P.grade?.dim??.3},grey:{value:P.grade?.grey??.22},wd:{value:0},rad:{value:0},fa:{value:.95},uL:{value:0},uR:{value:0},uF:{value:0},uFa:{value:0}};
const mesh=new THREE.Mesh(new THREE.BufferGeometry(),new THREE.ShaderMaterial({uniforms:U,side:THREE.DoubleSide,
vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
fragmentShader:`uniform sampler2D c,d,m,se,cl,flagS;uniform float wd,rad,time,dim,grey,fa,uL,uR,uF,uFa;uniform vec3 tint,cL,cR;uniform vec2 deg0,centre,a,sdir,fc,fs;varying vec2 v;
float h(vec2 q){return fract(sin(dot(q,vec2(12.9,78.2)))*43758.5);}
float n(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
void main(){vec2 deg=v*deg0;vec3 C=texture2D(c,v).rgb*.9,D=texture2D(d,v).rgb;float M=texture2D(m,v).r;
 float sea=texture2D(se,v).r;
 float w=n(deg*7.+vec2(time*.7,time*.4))*n(deg*13.-vec2(time*.9,-time*.5));
 C+=sea*smoothstep(.45,.85,w)*vec3(.16,.26,.32);                                   // water glitter
 C*=1.-texture2D(cl,v+vec2(time*.0022-.006,.006)).r*.18;                           // cloud shadow
 vec3 col=mix(C,D,wd);col*=1.-dim;
 vec3 gg=vec3(dot(col,vec3(.3,.6,.1)))*.72;col=mix(col,gg,grey*(1.-M));           // neighbours slightly grey
 float tl=clamp(dot(texture2D(c,v).rgb,vec3(.3,.6,.1)),0.,1.);                     // keeps terrain visible inside fills
 float wob=n(deg*.9)*2.4+n(deg*3.)*.8;float spread=1.-smoothstep(rad-.5,rad+.2,length(deg-centre)+wob);
 col=mix(col,tint*(.34+tl*.95),M*fa*spread);                                       // hero colour spreading like ink
 vec2 rel=deg-a;float sd=sdir.x*rel.y-sdir.y*rel.x;
 col=mix(col,cL*(.34+tl*.95),M*smoothstep(0.,.3,uL*14.+sd)*step(sd,0.)*step(.001,uL));
 col=mix(col,cR*(.36+tl*.95),M*smoothstep(0.,.3,uR*14.-sd)*step(0.,sd)*step(.001,uR));
 vec2 fuv=(deg-fc)/fs+.5;
 col=mix(col,texture2D(flagS,fuv).rgb*(.62+tl*.75),uFa*M*smoothstep(0.,.5,uF*fs.x*.9-length(deg-fc))*step(.001,uF));
 float cloud=texture2D(cl,v+vec2(time*.0022,0.)).r;col=mix(col,vec3(.96,.97,1.),cloud*.28*(1.-wd));
 gl_FragColor=vec4(col,1.);}`}));
{const nx=DW*10,ny=DH*10,p=[],u=[],id=[];for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){const lon=L0+DW*i/nx,lat=B1-DH*j/ny;p.push(X(lon),hRaw(lon,lat),Z(lat));u.push(i/nx,1-j/ny)}
 for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const a=j*(nx+1)+i,b=a+nx+1;id.push(a,b,a+1,b,b+1,a+1)}
 const g=mesh.geometry;g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));g.setIndex(id);}
S.add(mesh);

// ---------- 3D things: glowing tubes and drops ----------
const v3=(lon,lat,up)=>new THREE.Vector3(X(lon),hRaw(lon,lat)+up,Z(lat));
function tube(pts,rad,color,lift){const c=new THREE.CatmullRomCurve3(pts.map(([x,y])=>v3(x,y,lift))),seg=Math.max(80,pts.length*4);
 const mk=(r,o,add)=>{const m=new THREE.Mesh(new THREE.TubeGeometry(c,seg,r,8,false),new THREE.MeshBasicMaterial({color,transparent:true,opacity:o,depthWrite:!add,blending:add?THREE.AdditiveBlending:THREE.NormalBlending}));S.add(m);return m};
 const ms=[mk(rad,1,false),mk(rad*2.6,.22,true),mk(rad*5,.07,true)];
 return u=>ms.forEach(m=>{m.visible=u>0;m.geometry.setDrawRange(0,Math.floor(seg*clamp(u))*48)});}
const dc=document.createElement('canvas');dc.width=dc.height=64;{const g=dc.getContext('2d'),q=g.createRadialGradient(32,32,0,32,32,32);q.addColorStop(0,'#fff');q.addColorStop(.25,'#8fe4ffee');q.addColorStop(1,'#0090ff00');g.fillStyle=q;g.fillRect(0,0,64,64)}
const dot=tex(dc);
const glowRivers=sc('rivers_glow').map(s=>({s,f:s.names.flatMap(n=>(D.rivers[n]??[]).filter(l=>l.length>3).map(l=>tube(l.filter((_,i)=>i%2==0||i==l.length-1),.07,0x39c5ff,.1)))}));
const pipes=sc('pipeline').map(s=>{const c=new THREE.CatmullRomCurve3(s.path.map(([x,y])=>v3(x,y,.3)));
 return {s,c,line:tube(s.path,.09,0x22b8ff,.25),drops:[...Array(10)].map(()=>{const m=new THREE.Sprite(new THREE.SpriteMaterial({map:dot,transparent:true,depthWrite:false,depthTest:false,blending:THREE.AdditiveBlending}));m.scale.set(.6,.6,1);S.add(m);return m})}});

// ---------- 2D overlay ----------
const fx=document.getElementById('fx').getContext('2d');
const proj=(lon,lat,up=0)=>{const w=v3(lon,lat,up),bh=w.clone().applyMatrix4(cam.matrixWorldInverse).z>-.05,v=w.project(cam);const r=[(v.x+1)*960,(1-v.y)*540];r.bh=bh;return r};
const bbox=Q=>{const xs=Q.map(p=>p[0]),ys=Q.map(p=>p[1]),x=Math.min(...xs),y=Math.min(...ys);return [x,y,Math.max(...xs)-x,Math.max(...ys)-y]};
const trace=Q=>{fx.beginPath();Q.forEach((p,i)=>{const q=Q[i-1];(!i||p.bh||(q&&q.bh)||Math.abs(p[0]-q[0])+Math.abs(p[1]-q[1])>2600)?fx.moveTo(...p):fx.lineTo(...p)})};
const perim=Q=>Q.reduce((L,p,i)=>{const q=Q[(i+1)%Q.length];return L+Math.hypot(q[0]-p[0],q[1]-p[1])},0);
function cover(img,x0,y0,w,h){const k=Math.max(w/img.width,h/img.height),iw=img.width*k,ih=img.height*k;fx.drawImage(img,x0+(w-iw)/2,y0+(h-ih)/2,iw,ih)}
const heroQ=()=>mainRing.map(([a,b])=>proj(a,b,.2));
const heroPath=()=>{trace(heroQ());fx.closePath()};

// The caption style: heavy white caps, soft shadow, block slides up, slight tilt, slow drift.
function slide(lines,x,y,T,a,b,rot=0,exit=false){if(T<a||T>b)return;const u=ss((T-a)/.5),out=ss((b-T)/.3),dy=Math.pow(1-clamp((T-a)/.55),3)*420-(T-a)*5+(exit?Math.pow(ss((T-b+.45)/.45),2)*420:0);
 fx.save();fx.globalAlpha=u*out;fx.translate(x,y+dy);fx.rotate(rot);fx.textAlign='center';fx.textBaseline='middle';let yy=0;
 lines.forEach(([str,size,color])=>{yy+=size*.52;fx.font=`800 ${size}px M`;fx.shadowColor='rgba(0,0,0,.75)';fx.shadowBlur=size*.22;fx.shadowOffsetY=size*.07;fx.fillStyle=color||'#fff';fx.fillText(str,0,yy);yy+=size*.52});fx.restore();}

// cloud sprite used by the opening
const puff=document.createElement('canvas');puff.width=puff.height=700;{const g=puff.getContext('2d');let s=9;const r=()=>(s=(s*9301+49297)%233280)/233280;
 for(let i=0;i<260;i++){const a=r()*6.283,d=Math.pow(r(),.8)*260,x=350+Math.cos(a)*d,y=350+Math.sin(a)*d*.6,rad=20+r()*70,q=g.createRadialGradient(x,y,0,x,y,rad);q.addColorStop(0,`rgba(${235+r()*20},${238+r()*17},255,.2)`);q.addColorStop(1,'rgba(230,235,245,0)');g.fillStyle=q;g.fillRect(x-rad,y-rad,rad*2,rad*2)}}

// world map for the finale (longitudes are shifted so the Pacific stays on the right)
let W17=null,WC=null;
if(one('world_flags')){W17=await json('world.json');const e=await load('earth_day_4096.jpg');WC=document.createElement('canvas');WC.width=3680;WC.height=2160;const g=WC.getContext('2d');
 for(const off of [0,360])g.drawImage(e,(-160+off)*16,(75-90)*16,360*16,180*16);g.fillStyle='rgba(3,9,22,.56)';g.fillRect(0,0,3680,2160);
 g.strokeStyle='rgba(255,255,255,.22)';g.lineWidth=1.6;for(const ring of W17.borders){const sh=ring[0][0]<-20?360:0;g.beginPath();ring.forEach(([a,b],i)=>{const x=(a+sh+20)*16,y=(75-b)*16;i?g.lineTo(x,y):g.moveTo(x,y)});g.stroke()}}

const images={};for(const s of sc('person_rise'))images[s.image]=await load(s.image);
const spline=(K,t,c)=>{const n=K.length;let i=0;while(i<n-2&&t>K[i+1][0])i++;const h=K[i+1][0]-K[i][0],u=clamp((t-K[i][0])/h);
 const d=k=>(K[k+1][c]-K[k][c])/(K[k+1][0]-K[k][0]);const m=k=>{if(k<=0||k>=n-1)return 0;const a=d(k-1),b=d(k);return a*b<=0?0:2*a*b/(a+b)};
 const u2=u*u,u3=u2*u;return (2*u3-3*u2+1)*K[i][c]+(u3-2*u2+u)*h*m(i)+(-2*u3+3*u2)*K[i+1][c]+(u3-u2)*h*m(i+1);};

// ---------- scene types (drawn in the order they appear in project.json) ----------
const DRAW={
clouds(s,T){const end=s.end??1.05;if(T>end)return;const u=ss(T/(end-.1));fx.save();for(let i=0;i<22;i++){const gx=(i%6)*380+((i/6|0)%2)*190,gy=(i/6|0)*330+60,dx=gx-960,dy=gy-540,sz=900+(i*131)%500;
 fx.globalAlpha=clamp((end-.1-T)*2.2)*.6;fx.drawImage(puff,gx+dx*u*1.5-sz/2,gy+dy*u*.6+u*u*1100-sz/2,sz,sz)}fx.globalAlpha=.3*Math.max(0,1-T/.3);fx.fillStyle='#e9edf4';fx.fillRect(0,0,1920,1080);fx.restore();},
outline(s,T){const p=ss((T-s.start)/(s.draw??1));if(p<=0)return;const Q=heroQ(),L=perim(Q);fx.save();heroPath();fx.lineJoin='round';fx.setLineDash([L*p,L]);fx.strokeStyle='#fff';fx.lineWidth=3;fx.shadowColor='#000';fx.shadowBlur=8;fx.stroke();fx.restore();},
person_rise(s,T){const [a,b]=s.t;if(T<a||T>b)return;const img=images[s.image],up=back((T-a)/.7),down=ss((T-(b-.4))/.4),base=proj(...s.base,.3),top=proj(...s.top,.3),mid=proj(hLon,hLat,.3)[1];
 const h=base[1]-top[1],w=h*img.width/img.height,y=top[1]+(1-up+down)*h;
 const draw=()=>fx.drawImage(img,base[0]-w/2,y,w,h);
 fx.save();fx.beginPath();fx.rect(0,0,1920,mid+1.5);fx.clip();draw();fx.restore();                                  // above the middle: free
 fx.save();fx.beginPath();fx.rect(0,mid,1920,1080-mid);fx.clip();heroPath();fx.clip();draw();fx.restore();            // below: hidden by the country shape
 fx.save();fx.beginPath();fx.rect(0,mid,1920,1080-mid);fx.clip();heroPath();fx.lineJoin='round';fx.strokeStyle='#fff';fx.lineWidth=3;fx.stroke();fx.restore();},
river_dry(s,T){const [a,b]=s.t,o=vis(T,a,b);if(!o)return;
 const c=new THREE.CatmullRomCurve3(s.path.map(([x,y])=>new THREE.Vector3(x,0,y))).getPoints(160),Q=c.map(v=>proj(v.x,v.z,.2)),d=ss((T-a)/.8),dry=ss((T-a-.9)/.8);
 const path=(p,q)=>{fx.beginPath();for(let i=Math.floor(p*160);i<=Math.floor(q*160);i++)i==Math.floor(p*160)?fx.moveTo(...Q[i]):fx.lineTo(...Q[i])};
 fx.save();fx.globalAlpha=o;fx.lineCap='round';fx.lineJoin='round';
 if(dry>0){fx.strokeStyle='#1c0b26';fx.lineWidth=13;path(0,dry);fx.stroke();fx.strokeStyle='#d9a866';fx.lineWidth=5;fx.setLineDash([16,14]);path(0,dry);fx.stroke();fx.setLineDash([])}
 if(d>dry+.01){fx.strokeStyle='#2aa8ff';fx.lineWidth=13;fx.shadowColor='#38c8ff';fx.shadowBlur=34;path(dry,d);fx.stroke();fx.strokeStyle='#dff6ff';fx.lineWidth=4;path(dry,d);fx.stroke()}fx.restore();},
compare(s,T){const [a,b]=s.t,o=vis(T,a,b);if(!o)return;
 // TRUE SIZE: keep each vertex's east-west km when moving the country to the hero's latitude
 const src=D.compare[s.country],mc=[src.reduce((t,p)=>t+p[0],0)/src.length,src.reduce((t,p)=>t+p[1],0)/src.length];
 const Q=s.inplace?src.map(([x,y])=>proj(x,y,.3)):src.map(([x,y])=>{const lat=y-mc[1]+hLat;return proj(hLon+(x-mc[0])*Math.cos(y*Math.PI/180)/Math.cos(lat*Math.PI/180),lat,.3)});
 const k=ss((T-a-.1)/.85),L=perim(Q),bb=bbox(Q),f=ss((T-s.flag_at)/.55),path=()=>{trace(Q);fx.closePath()};
 fx.save();fx.globalAlpha=o;fx.lineJoin='round';path();fx.fillStyle=`rgba(150,8,28,${.6*ss((T-a-.4)/.5)})`;fx.fill();
 if(f>0){fx.save();path();fx.clip();fx.beginPath();fx.arc(bb[0]+bb[2]/2,bb[1]+bb[3]/2,f*bb[2]*.75,0,7);fx.clip();fx.globalAlpha=o*.96;cover(flags[s.iso],...bb);fx.restore()}
 path();fx.setLineDash([L*k,L]);fx.lineWidth=3.5;fx.strokeStyle='#fff';fx.shadowColor='#fff';fx.shadowBlur=14;fx.stroke();fx.restore();},
split_line(s,T){const [a,b]=s.t,o=vis(T,a,b);if(!o)return;const g=ss((T-a-.05)/.55),Q=[];for(let i=0;i<=40;i++){const u=.5+(i/40-.5)*g;Q.push(proj(A[0]+(Bp[0]-A[0])*u,A[1]+(Bp[1]-A[1])*u,.4))}
 fx.save();fx.globalAlpha=o;fx.lineCap='round';const gr=fx.createLinearGradient(...Q[0],...Q[40]);gr.addColorStop(0,'#fff0');gr.addColorStop(.5,'#fff');gr.addColorStop(1,'#fff0');fx.strokeStyle=gr;fx.shadowColor='#fff';fx.shadowBlur=22;fx.lineWidth=8;trace(Q);fx.stroke();fx.restore();},
split_word(s,T){const [a,b]=s.t;if(T<a||T>b)return;const p=proj(...A,.4),q=proj(...Bp,.4),an=Math.atan2(q[1]-p[1],q[0]-p[0]),m=[(p[0]+q[0])/2,(p[1]+q[1])/2],size=s.size??76;
 fx.save();fx.translate(m[0]+Math.sin(an)*s.offset*s.side,m[1]-Math.cos(an)*s.offset*s.side);fx.rotate(an);fx.textBaseline='middle';fx.textAlign='left';
 const f=i=>`800 ${i?size:size*1.22}px M`,w=[...s.text].map((c,i)=>{fx.font=f(i);return fx.measureText(c).width+3});let x=-w.reduce((t,v)=>t+v,0)/2;
 [...s.text].forEach((c,i)=>{const u=clamp((T-a-i*.055)/.18);if(u>0){fx.save();fx.globalAlpha=u*ss((b-T)/.3);fx.font=f(i);fx.translate(x,(1-u)*14);fx.shadowColor=s.color;fx.shadowBlur=26;fx.fillStyle='#fff';fx.fillText(c,0,0);fx.shadowColor='rgba(0,0,0,.8)';fx.shadowBlur=10;fx.shadowOffsetY=4;fx.fillText(c,0,0);fx.restore()}x+=w[i]});fx.restore();},
caption(s,T){const [a,b]=s.t;if(T<a||T>b)return;let xy=s.xy;if(!xy){const q=proj(...s.lonlat,.3),o=s.offset??[0,0];xy=[q[0]+o[0],q[1]+o[1]]}
 let lines=s.lines;if(s.count){const m=Math.round(s.count.to*ss((T-s.count.from_t)/s.count.dur));lines=lines.map(([t,...r])=>[t.replace('{n}',m.toLocaleString('en-US')),...r])}
 slide(lines,xy[0],xy[1],T,a,b,s.rot??0,s.exit);},
world_flags(s,T){const [a,b]=s.t,al=ss((T-a)/.45)*(1-ss((T-b)/.45));if(al<=0)return;const {from,to}=s.view,k=ss((T-a-.1)/1.25),z=Math.exp(Math.log(from.scale)*(1-k)+Math.log(to.scale)*k),m=(z-to.scale)/(from.scale-to.scale),lon0=from.lon*m+to.lon*(1-m),lat0=from.lat*m+to.lat*(1-m),XY=(x,y)=>[(x-lon0)*z+960,(lat0-y)*z+540];
 fx.save();fx.globalAlpha=al;fx.fillStyle='#050b16';fx.fillRect(0,0,1920,1080);fx.drawImage(WC,960-(lon0+20)*z,540-(75-lat0)*z,230*z,135*z);
 const t0=i=>s.pop_start+i*(s.pop_step??.14);
 s.countries.forEach((c,i)=>{const u=ss((T-t0(i))/.35);if(u<=0)return;
  for(const ring of W17.countries[c.a3]){const sh=ring[0][0]<-20?360:0,Q=ring.map(([x,y])=>XY(x+sh,y)),bb=bbox(Q);fx.save();fx.globalAlpha=al*u;trace(Q);fx.closePath();fx.save();fx.clip();cover(flags[c.iso],...bb);fx.restore();if(bb[2]>8){fx.strokeStyle='#fff';fx.lineWidth=2;fx.stroke()}fx.restore()}});
 s.countries.forEach((c,i)=>{if(T<t0(i))return;const d=XY(...c.lonlat),p=back((T-t0(i))/.4),g=ss((T-t0(i))/.22),[cx,cy]=c.card;
  fx.save();fx.globalAlpha=al;fx.strokeStyle='rgba(255,255,255,.75)';fx.lineWidth=2;fx.beginPath();fx.moveTo(...d);fx.lineTo(d[0]+(cx-d[0])*g,d[1]+(cy-d[1])*g);fx.stroke();fx.fillStyle='#fff';fx.shadowColor='#fff';fx.shadowBlur=14;fx.beginPath();fx.arc(d[0],d[1],5,0,7);fx.fill();fx.shadowColor='transparent';
  fx.translate(cx,cy+Math.sin(T*2+i)*3);fx.scale(p,p);fx.shadowColor='#000c';fx.shadowBlur=18;fx.shadowOffsetY=8;fx.fillStyle='#fff';fx.beginPath();fx.roundRect(-67,-47,134,94,10);fx.fill();fx.shadowColor='transparent';
  fx.save();fx.beginPath();fx.roundRect(-63,-43,126,86,7);fx.clip();cover(flags[c.iso],-63,-43,126,86);fx.restore();
  fx.font='800 27px M';fx.textAlign='center';fx.textBaseline='middle';fx.shadowColor='#000';fx.shadowBlur=10;fx.shadowOffsetY=2;fx.fillStyle='#fff';fx.fillText(c.label,0,68);fx.fillText(c.label,0,68);fx.restore()});
 const num=s.countries.filter((_,i)=>T>=t0(i)+.05).length;if(num&&s.counter){const [x,y]=s.counter.xy;fx.save();fx.globalAlpha=al;fx.textAlign='center';fx.textBaseline='middle';fx.shadowColor='rgba(255,255,255,.85)';fx.shadowBlur=40;fx.fillStyle='#fff';fx.font='800 190px M';fx.fillText(String(num),x,y);fx.font='800 60px M';fx.fillText(s.counter.label,x,y+130);fx.restore()}
 fx.restore();},
veil(s,T){if(T>s.start){fx.fillStyle=`rgba(3,5,10,${(s.alpha??.55)*ss((T-s.start)/.4)})`;fx.fillRect(0,0,1920,1080)}},
fade_out(s,T){if(T>s.start){fx.fillStyle=`rgba(0,0,0,${ss((T-s.start)/.5)})`;fx.fillRect(0,0,1920,1080)}},
};
// scene types that only drive the 3D map (handled in frame())
const MAP_ONLY=new Set(['fill','flag_fill','split_fill','dim','rivers_glow','pipeline']);
for(const s of P.scenes) if(!DRAW[s.type]&&!MAP_ONLY.has(s.type)) throw new Error('unknown scene type '+s.type);

window.frame=T=>{
 fx.setTransform(1,0,0,1,0,0);fx.clearRect(0,0,1920,1080);U.time.value=T;
 const K=P.camera,lon=spline(K,T,1),lat=spline(K,T,2),dist=spline(K,T,3),pit=spline(K,T,4)*Math.PI/180,head=spline(K,T,5)*Math.PI/180,tg=new THREE.Vector3(X(lon),.4,Z(lat));
 cam.position.set(tg.x+Math.sin(head)*Math.cos(pit)*dist,tg.y+Math.sin(pit)*dist,tg.z+Math.cos(head)*Math.cos(pit)*dist);cam.lookAt(tg);cam.updateMatrixWorld();
 const f=one('fill');U.rad.value=f?Math.max(16,hW*.8)*ss((T-f.start)/.9):0;
 U.wd.value=sc('dim').reduce((v,s)=>v+s.dark*fade(T,s.t[0],s.t[1]),0);
 const fl=one('flag_fill');U.uF.value=fl?ss((T-fl.t[0])/1):0;U.uFa.value=fl?1-ss((T-(fl.t[1]-.5))/.5):0;
 U.uL.value=U.uR.value=0;for(const s of halves)(s.side<0?U.uL:U.uR).value=ss((T-s.t[0])/.9)*(1-ss((T-s.t[1])/.5));
 for(const {s,f} of glowRivers)f.forEach(g=>g(T>=s.t[0]&&T<s.t[1]?ss((T-s.t[0]-.05)/1.4):0));
 for(const {s,c,line,drops} of pipes){const u=T>=s.t[0]&&T<s.t[1]?ss((T-s.t[0]-.1)/1.6):0;line(u);drops.forEach((d,i)=>{const q=(T*.45+i/10)%1;d.visible=u>0&&q<u;if(d.visible)d.position.copy(c.getPointAt(q))})}
 for(const s of P.scenes) if(!(window.noText&&(s.type==="caption"||s.type==="split_word"))) DRAW[s.type]?.(s,T);
 R.render(S,cam);};
await document.fonts.load('800 40px M');
window.ready=true;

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
const U={glit:{value:1},c:{value:tex(ri)},d:{value:tex(di)},m:{value:tex(mi)},se:{value:tex(si)},cl:{value:tex(ci,{rep:1})},flagS:{value:tex(flags[H.iso])},
 deg0:{value:v2(DW,DH)},centre:{value:v2(hLon-L0,hLat-B0)},a:{value:v2(A[0]-L0,A[1]-B0)},sdir:{value:v2((Bp[0]-A[0])/dl,(Bp[1]-A[1])/dl)},
 fc:{value:v2(fr[0]-L0,fr[1]-B0)},fs:{value:v2(fr[2],fr[3])},tint:{value:new THREE.Color(H.fill??'#4b0f6e')},
 cL:{value:col(halves.find(s=>s.side<0),'#a85705')},cR:{value:col(halves.find(s=>s.side>0),'#03579e')},
 time:{value:0},cam:{value:P.grade?.cloud??.22},dim:{value:P.grade?.dim??.3},grey:{value:P.grade?.grey??.22},wd:{value:0},rad:{value:0},fa:{value:.95},uL:{value:0},uR:{value:0},uF:{value:0},uFa:{value:0}};
const mesh=new THREE.Mesh(new THREE.BufferGeometry(),new THREE.ShaderMaterial({uniforms:U,side:THREE.DoubleSide,
vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
fragmentShader:`uniform sampler2D c,d,m,se,cl,flagS;uniform float glit,cam,wd,rad,time,dim,grey,fa,uL,uR,uF,uFa;uniform vec3 tint,cL,cR;uniform vec2 deg0,centre,a,sdir,fc,fs;varying vec2 v;
float h(vec2 q){return fract(sin(dot(q,vec2(12.9,78.2)))*43758.5);}
float n(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
void main(){vec2 deg=v*deg0;vec3 C=texture2D(c,v).rgb*.9,D=texture2D(d,v).rgb;float M=texture2D(m,v).r;
 float sea=texture2D(se,v).r;
 float w=n(deg*7.+vec2(time*.7,time*.4))*n(deg*13.-vec2(time*.9,-time*.5));
 C+=sea*smoothstep(.45,.85,w)*vec3(.16,.26,.32)*glit;                              // water glitter (faded in close-ups)
 C*=1.-texture2D(cl,v+vec2(time*.0022-.006,.006)).r*.32*cam/.22;                           // cloud shadow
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
 float cloud=texture2D(cl,v+vec2(time*.0022,0.)).r;col=mix(col,vec3(.96,.97,1.),cloud*cam*(1.-wd));
 gl_FragColor=vec4(col,1.);}`}));
{const nx=Math.round(DW*10),ny=Math.round(DH*10),TS=100;   // terrain in 10x10 deg tiles, so off-screen tiles are culled
 for(let j0=0;j0<ny;j0+=TS)for(let i0=0;i0<nx;i0+=TS){const i1=Math.min(nx,i0+TS),j1=Math.min(ny,j0+TS),w=i1-i0+1,p=[],u=[],id=[];
  for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const lon=L0+DW*i/nx,lat=B1-DH*j/ny;p.push(X(lon),hRaw(lon,lat),Z(lat));u.push(i/nx,1-j/ny)}
  for(let j=0;j<j1-j0;j++)for(let i=0;i<i1-i0;i++){const a=j*w+i,b=a+w;id.push(a,b,a+1,b,b+1,a+1)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));g.setIndex(id);g.computeBoundingSphere();
  S.add(new THREE.Mesh(g,mesh.material))}}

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
const proj=(lon,lat,up=0)=>{const v=v3(lon,lat,up).project(cam);return [(v.x+1)*960,(1-v.y)*540]};
const bbox=Q=>{const xs=Q.map(p=>p[0]),ys=Q.map(p=>p[1]),x=Math.min(...xs),y=Math.min(...ys);return [x,y,Math.max(...xs)-x,Math.max(...ys)-y]};
const trace=Q=>{fx.beginPath();Q.forEach((p,i)=>i?fx.lineTo(...p):fx.moveTo(...p))};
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
 const [cLon,cLat]=s.at??[hLon,hLat];const Q=src.map(([x,y])=>{const lat=y-mc[1]+cLat;return proj(cLon+(x-mc[0])*Math.cos(y*Math.PI/180)/Math.cos(lat*Math.PI/180),lat,.3)});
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
 let lines=s.lines;if(s.count){const m=Math.round(s.count.to*ss((T-s.count.from_t)/s.count.dur));lines=lines.map(([t,...r])=>[t.replace('{n}',m),...r])}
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
zone(s,T){const [a,b]=s.t,o=vis(T,a,b);if(!o)return;const R=D.zones[s.name].map(r=>r.map(([x,y])=>proj(x,y,.25)));
 const all=R.flat(),bb=bbox(all),sw=ss((T-a)/(s.reveal??1.2)),path=()=>{fx.beginPath();for(const Q of R){Q.forEach((p,i)=>i?fx.lineTo(...p):fx.moveTo(...p));fx.closePath()}};
 fx.save();fx.globalAlpha=o;fx.beginPath();fx.rect(bb[0]-20,0,(bb[2]+40)*sw,1080);fx.clip();
 const pulse=s.pulse?1+.25*Math.sin(T*5):1;path();fx.fillStyle=s.color;fx.globalAlpha=o*(s.alpha??.55)*pulse;fx.fill('evenodd');fx.globalAlpha=o;
 fx.lineJoin='round';fx.strokeStyle=s.edge??'#fff';fx.lineWidth=s.width??3;fx.shadowColor=s.glow??s.color;fx.shadowBlur=18;path();fx.stroke();fx.restore();},
subs(s,T){const ph=s.phrases.find(([a,b])=>T>=a&&T<b);if(!ph)return;const [a,b,txt]=ph;fx.save();fx.globalAlpha=Math.min(1,(T-a)/.12,(b-T)/.12);fx.font='600 40px M';fx.textAlign='center';fx.textBaseline='middle';
 fx.shadowColor='rgba(0,0,0,.9)';fx.shadowBlur=12;fx.shadowOffsetY=3;fx.fillStyle='#fff';fx.fillText(txt,960,s.y??985);fx.restore();},
veil(s,T){if(T>s.start){fx.fillStyle=`rgba(3,5,10,${(s.alpha??.55)*ss((T-s.start)/.4)})`;fx.fillRect(0,0,1920,1080)}},
fade_out(s,T){if(T>s.start){fx.fillStyle=`rgba(0,0,0,${ss((T-s.start)/.5)})`;fx.fillRect(0,0,1920,1080)}},
};

// ======== shorts-style overlays ========
const zq=n=>D.zones[n].map(r=>r.map(([x,y])=>proj(x,y,.03)));   // just above the terrain surface, so outlines stay on the coast at any zoom
const zpath=R=>{fx.beginPath();for(const Q of R){Q.forEach((p,i)=>i?fx.lineTo(...p):fx.moveTo(...p));fx.closePath()}};
const hex=(c,a)=>{const n=parseInt(c.slice(1),16);return `rgba(${n>>16},${n>>8&255},${n&255},${a})`};
const mix=(c1,c2,k)=>{const a=parseInt(c1.slice(1),16),b=parseInt(c2.slice(1),16),f=(s)=>Math.round(((a>>s)&255)*(1-k)+((b>>s)&255)*k);return '#'+[16,8,0].map(s=>f(s).toString(16).padStart(2,'0')).join('')};
function neon(str,x,y,size,color,glow,alpha=1,sc=1,rot=0,weight=800){fx.save();fx.globalAlpha=alpha;fx.translate(x,y);fx.rotate(rot);fx.scale(sc,sc);fx.font=`${weight} ${size}px M`;fx.textAlign='center';fx.textBaseline='middle';
 if(glow){fx.shadowColor=glow;for(const b of [size*.5,size*.25]){fx.shadowBlur=b;fx.fillStyle=color;fx.fillText(str,0,0)}}
 fx.shadowColor='rgba(0,0,0,.6)';fx.shadowBlur=size*.12;fx.shadowOffsetY=size*.04;fx.fillStyle=color;fx.fillText(str,0,0);
 if(glow){fx.shadowColor='transparent';fx.fillStyle='rgba(255,255,255,.55)';fx.fillText(str,0,0)}fx.restore()}
const at=s=>{if(s.xy)return s.xy;const q=proj(...s.lonlat,.3),o=s.offset??[0,0];return [q[0]+o[0],q[1]+o[1]]};
const cnt=(s,str,T)=>s.count?str.replace('{n}',Math.round((s.count.from??0)+(s.count.to-(s.count.from??0))*ss((T-(s.count.t??s.t[0]))/(s.count.dur??1))).toLocaleString('en-US')):str;
Object.assign(DRAW,{
zone2(s,T){const [a,b]=s.t;if(T<a-.01||T>b)return;const out=1-ss((T-b+.3)/.3);
 s.names.forEach((n,i)=>{const t0=a+i*(s.step??0);if(T<t0)return;const u=ss((T-t0)/.25),fl=Math.max(0,1-(T-t0)/.45)*(s.flash??1);
  let col=s.color;if(s.to&&T>s.to.t)col=mix(s.color,s.to.color,ss((T-s.to.t)/.6));const R=zq(n),pulse=s.pulse?1+.25*Math.sin((T-t0)*6):1;
  fx.save();fx.globalAlpha=u*out;zpath(R);fx.fillStyle=hex(col,Math.min(1,(s.alpha??.5)*pulse+fl*.6));fx.fill('evenodd');
  if(fl>0){zpath(R);fx.fillStyle=`rgba(255,255,255,${fl*.55})`;fx.fill('evenodd')}
  fx.lineJoin='round';fx.shadowColor=col;fx.shadowBlur=22;fx.strokeStyle=s.edge??'#fff';fx.lineWidth=s.width??2.5;zpath(R);fx.stroke();fx.shadowBlur=8;fx.stroke();fx.restore()});},
route(s,T){const [a,b]=s.t;if(T<a||T>b)return;const o=1-ss((T-b+.3)/.3),c=new THREE.CatmullRomCurve3(s.path.map(([x,y])=>new THREE.Vector3(x,0,y))).getPoints(220),Q=c.map(v=>proj(v.x,v.z,.3)),n=Math.floor(220*ss((T-a)/(s.draw??1.5)));if(n<2)return;
 fx.save();fx.globalAlpha=o;fx.lineCap='round';fx.lineJoin='round';const tr=()=>{fx.beginPath();for(let i=0;i<=n;i++)i?fx.lineTo(...Q[i]):fx.moveTo(...Q[i])};
 fx.setLineDash(s.solid?[]:[26,18]);fx.lineDashOffset=-T*40;fx.strokeStyle='rgba(0,0,0,.45)';fx.lineWidth=(s.width??9)+5;tr();fx.stroke();fx.shadowColor=s.color??'#ffe11a';fx.shadowBlur=16;fx.strokeStyle=s.color??'#ffe11a';fx.lineWidth=s.width??9;tr();fx.stroke();
 fx.setLineDash([]);fx.shadowBlur=24;fx.fillStyle='#fff';fx.beginPath();fx.arc(...Q[n],7,0,7);fx.fill();fx.restore();},
arrow(s,T){const [a,b]=s.t;if(T<a||T>b)return;const o=1-ss((T-b+.3)/.3),p=proj(...s.from,.3),q=proj(...s.to,.3),k=ss((T-a)/(s.draw??.8)),bend=s.bend??.18;
 const mx=(p[0]+q[0])/2-(q[1]-p[1])*bend,my=(p[1]+q[1])/2+(q[0]-p[0])*bend,pt=u=>[(1-u)**2*p[0]+2*u*(1-u)*mx+u*u*q[0],(1-u)**2*p[1]+2*u*(1-u)*my+u*u*q[1]];
 fx.save();fx.globalAlpha=o;fx.lineCap='round';fx.setLineDash([22,14]);fx.lineDashOffset=-T*30;fx.strokeStyle='#fff';fx.lineWidth=7;fx.shadowColor='rgba(0,0,0,.7)';fx.shadowBlur=10;fx.beginPath();for(let i=0;i<=40;i++){const [x,y]=pt(k*i/40);i?fx.lineTo(x,y):fx.moveTo(x,y)}fx.stroke();fx.setLineDash([]);
 const e=pt(k),e0=pt(Math.max(0,k-.02)),an=Math.atan2(e[1]-e0[1],e[0]-e0[0]);fx.translate(...e);fx.rotate(an);fx.fillStyle='#fff';fx.beginPath();fx.moveTo(20,0);fx.lineTo(-14,-15);fx.lineTo(-14,15);fx.closePath();fx.fill();fx.restore();
 if(s.label&&T>s.label.t){const m=pt(.5),m2=pt(.52);let an2=Math.atan2(m2[1]-m[1],m2[0]-m[0]);if(Math.abs(an2)>Math.PI/2)an2+=Math.PI;const u=back((T-s.label.t)/.35);
  neon(cnt(s.label,s.label.text,T),m[0]-Math.sin(an2)*46,m[1]+Math.cos(an2)*-46,s.label.size??58,'#fff',null,Math.min(1,u)*o,u,an2)}},
slam(s,T){const [a,b]=s.t;if(T<a||T>b)return;const [x,y]=at(s),e=ss((T-a)/.45),inS=1+(s.from??4)*(1-e)**2,ex=ss((T-b+.35)/.35),sc=(inS+(T-a)*.02)*(1+ex*1.6);
 neon(cnt(s,s.text,T),x,y,s.size??110,s.color??'#7dff6a',s.glow??'#1fff3a',Math.min(1,(T-a)/.08)*(1-ex),sc,s.rot??-.04)},
label(s,T){const [a,b]=s.t;if(T<a||T>b)return;const [x,y]=at(s),e=ss((T-a)/.45),ex=ss((T-b+.3)/.3);fx.save();fx.translate(x-(1-e)*260,y-(1-e)*160);fx.transform(1,s.skew??-.08,0,1,0,0);
 neon(s.text,0,0,s.size??64,'#fff',s.glow??'#38d9ff',Math.min(1,(T-a)/.12)*(1-ex),1+(1-e)*.9+ex*.8,s.rot??-.12);fx.restore()},
tag(s,T){const [a,b]=s.t;if(T<a||T>b)return;const [x,y]=at(s),size=s.size??64,ex=ss((T-b+.3)/.3),txt=cnt(s,s.text,T),nc=Math.min(txt.length,Math.floor((T-a)/.045)+1);
 fx.save();fx.globalAlpha=1-ex;fx.translate(x,y);fx.rotate(s.rot??-.03);fx.font=`800 ${size}px M`;fx.textBaseline='middle';const w=fx.measureText(txt.slice(0,nc)).width,pad=size*.28,pop=back((T-a)/.25);
 fx.save();fx.scale(1,pop);fx.shadowColor='rgba(0,0,0,.5)';fx.shadowBlur=18;fx.fillStyle=s.color??'#e0283c';fx.beginPath();fx.roundRect(-pad,-size*.62,w+pad*2,size*1.24,size*.16);fx.fill();fx.restore();
 fx.fillStyle='#fff';fx.fillText(txt.slice(0,nc),0,size*.04);
 if(s.sub){const t2=a+txt.length*.045+.08,n2=Math.max(0,Math.min(s.sub.length,Math.floor((T-t2)/.045)+1));if(T>t2){fx.font=`800 ${size*.78}px M`;fx.shadowColor='rgba(0,0,0,.85)';fx.shadowBlur=14;fx.shadowOffsetY=3;fx.fillText(s.sub.slice(0,n2),size*.9,size*1.05)}}fx.restore()},
date(s,T){const [a,b]=s.t;if(T<a||T>b)return;const [x,y]=at(s),e=ss((T-a)/.4),ex=ss((T-b+.3)/.3);neon(s.text,x,y-(1-e)*260,s.size??150,'#fff',null,Math.min(1,(T-a)/.1)*(1-ex),1+(1-e)*.8,s.rot??0)},
bubble(s,T){const [a,b]=s.t;if(T<a||T>b)return;const [x,y]=at(s),size=s.size??46,u=back((T-a)/.32),ex=ss((T-b+.3)/.3),n=Math.floor((T-a-.2)/.05)+1;
 fx.save();fx.globalAlpha=1-ex;fx.translate(x,y);fx.scale(u,u);fx.font=`800 ${size}px M`;const w=fx.measureText(s.text).width+size*1.2,h=size*1.9;fx.shadowColor='rgba(0,0,0,.5)';fx.shadowBlur=20;fx.fillStyle='#fff';
 fx.beginPath();fx.roundRect(-w/2,-h,w,h,h/2);fx.fill();fx.beginPath();fx.moveTo(-w*.25,-8);fx.lineTo(-w*.38,h*.38);fx.lineTo(-w*.08,-8);fx.fill();fx.shadowColor='transparent';
 fx.fillStyle='#111';fx.textAlign='center';fx.textBaseline='middle';if(n>0)fx.fillText(s.text.slice(0,n),0,-h/2);fx.restore()},
xmark(s,T){const [a,b]=s.t;if(T<a||T>b)return;const [x,y]=at(s),r=s.size??60,k1=ss((T-a)/.15),k2=ss((T-a-.12)/.15),ex=ss((T-b+.3)/.3);
 fx.save();fx.globalAlpha=1-ex;fx.translate(x,y);const g=fx.createRadialGradient(0,0,0,0,0,r*1.8);g.addColorStop(0,'rgba(255,30,50,.75)');g.addColorStop(1,'rgba(255,0,30,0)');fx.fillStyle=g;fx.beginPath();fx.arc(0,0,r*1.8*k1,0,7);fx.fill();
 fx.lineCap='round';fx.strokeStyle='#fff';fx.lineWidth=r*.24;fx.shadowColor='#ff2040';fx.shadowBlur=20;fx.beginPath();fx.moveTo(-r,-r);fx.lineTo(-r+2*r*k1,-r+2*r*k1);fx.moveTo(r,-r);fx.lineTo(r-2*r*k2,-r+2*r*k2);fx.stroke();fx.restore()},
swords(s,T){const [a,b]=s.t;if(T<a||T>b)return;const ex=ss((T-b+.3)/.3);s.points.forEach((p,i)=>{const t0=a+i*(s.step??.12);if(T<t0)return;const [x,y]=proj(...p,.3),u=back((T-t0)/.3),r=Math.max(.01,(s.size??34)*u);
 fx.save();fx.globalAlpha=1-ex;fx.translate(x,y+Math.sin(T*3+i)*2);fx.fillStyle='rgba(200,10,30,.85)';fx.shadowColor='#ff2040';fx.shadowBlur=24;fx.beginPath();fx.arc(0,0,r*1.25,0,7);fx.fill();fx.shadowBlur=0;
 fx.strokeStyle='#fff';fx.lineCap='round';for(const d of [1,-1]){fx.save();fx.rotate(d*Math.PI/4);fx.lineWidth=r*.16;fx.beginPath();fx.moveTo(0,-r*.95);fx.lineTo(0,r*.55);fx.stroke();fx.lineWidth=r*.14;fx.beginPath();fx.moveTo(-r*.32,r*.45);fx.lineTo(r*.32,r*.45);fx.stroke();fx.lineWidth=r*.2;fx.beginPath();fx.moveTo(0,r*.55);fx.lineTo(0,r*.85);fx.stroke();fx.restore()}fx.restore()})},
ring(s,T){for(const t0 of [s.t,s.t+.25]){const u=(T-t0)/.9;if(u<0||u>1)continue;const [x,y]=at(s);fx.save();fx.globalAlpha=(1-u);fx.strokeStyle=s.color??'#fff';fx.lineWidth=6*(1-u)+1;fx.shadowColor=s.color??'#fff';fx.shadowBlur=20;fx.beginPath();fx.arc(x,y,20+u*(s.size??140),0,7);fx.stroke();fx.restore()}},
flash(s,T){const u=(T-s.t)/(s.dur??.35);if(u<0||u>1)return;fx.fillStyle=`rgba(255,255,255,${(s.alpha??.85)*(1-u)**2})`;fx.fillRect(0,0,1920,1080)},
vignette(s,T){const [a,b]=s.t,k=fade(T,a,b,.4)*(s.strength??.7);if(k<=0)return;const g=fx.createRadialGradient(960,540,200,960,540,1150);g.addColorStop(0,`rgba(0,0,0,${k*.15})`);g.addColorStop(1,`rgba(0,0,0,${k})`);fx.fillStyle=g;fx.fillRect(0,0,1920,1080)},
});
// ======== REDRAWN long-form overlays ========
const STAR=(x,y,r,rot=0)=>{fx.beginPath();for(let i=0;i<10;i++){const a=rot-Math.PI/2+i*Math.PI/5,q=i%2?r*.4:r;fx.lineTo(x+Math.cos(a)*q,y+Math.sin(a)*q)}fx.closePath()};
function ujack(x,y,w,h){fx.save();fx.beginPath();fx.rect(x,y,w,h);fx.clip();fx.fillStyle='#012169';fx.fillRect(x,y,w,h);const t=h/15;
 fx.lineCap='butt';fx.strokeStyle='#fff';fx.lineWidth=t*3;fx.beginPath();fx.moveTo(x,y);fx.lineTo(x+w,y+h);fx.moveTo(x+w,y);fx.lineTo(x,y+h);fx.stroke();
 fx.strokeStyle='#C8102E';fx.lineWidth=t;fx.beginPath();fx.moveTo(x,y);fx.lineTo(x+w,y+h);fx.moveTo(x+w,y);fx.lineTo(x,y+h);fx.stroke();
 fx.fillStyle='#fff';fx.fillRect(x+w/2-t*2.5,y,t*5,h);fx.fillRect(x,y+h/2-t*2.5,w,t*5);fx.fillStyle='#C8102E';fx.fillRect(x+w/2-t*1.5,y,t*3,h);fx.fillRect(x,y+h/2-t*1.5,w,t*3);fx.restore()}
function drawFlag(c,x,y,w,h){fx.save();
 if(c=='us'){for(let i=0;i<13;i++){fx.fillStyle=i%2?'#fff':'#B22234';fx.fillRect(x,y+h*i/13,w,h/13+1)}const cw=w*.4,ch=h*7/13;fx.fillStyle='#3C3B6E';fx.fillRect(x,y,cw,ch);fx.fillStyle='#fff';
  for(let r=0;r<9;r++)for(let k=0;k<(r%2?5:6);k++){STAR(x+cw*((k+(r%2?1:.5))/6),y+ch*(r+.6)/9.6,Math.min(cw,ch)*.045);fx.fill()}}
 else if(c=='fr'){['#0055A4','#fff','#EF4135'].forEach((k,i)=>{fx.fillStyle=k;fx.fillRect(x+w*i/3,y,w/3+1,h)})}
 else if(c=='es'){fx.fillStyle='#AA151B';fx.fillRect(x,y,w,h);fx.fillStyle='#F1BF00';fx.fillRect(x,y+h/4,w,h/2)}
 else if(c=='ru'){['#fff','#0039A6','#D52B1E'].forEach((k,i)=>{fx.fillStyle=k;fx.fillRect(x,y+h*i/3,w,h/3+1)})}
 else if(c=='mx'){['#006847','#fff','#CE1126'].forEach((k,i)=>{fx.fillStyle=k;fx.fillRect(x+w*i/3,y,w/3+1,h)});const r=Math.min(w/3,h)*.11;fx.fillStyle='#8a5a1c';fx.beginPath();fx.ellipse(x+w/2,y+h/2,r,r*1.1,0,0,7);fx.fill();fx.strokeStyle='#3d7a2a';fx.lineWidth=r*.18;fx.beginPath();fx.arc(x+w/2,y+h/2+r*.2,r*1.15,.3,Math.PI-.3);fx.stroke()}
 else if(c=='tx'){fx.fillStyle='#fff';fx.fillRect(x,y,w,h/2);fx.fillStyle='#BF0A30';fx.fillRect(x,y+h/2,w,h/2);fx.fillStyle='#002868';fx.fillRect(x,y,w/3,h);fx.fillStyle='#fff';STAR(x+w/6,y+h/2,Math.min(w/3,h)*.3);fx.fill()}
 else if(c=='gb'){ujack(x,y,w,h)}
 else if(c=='hi'){const cols=['#fff','#D21034','#00247D'];for(let i=0;i<8;i++){fx.fillStyle=cols[i%3];fx.fillRect(x,y+h*i/8,w,h/8+1)}ujack(x,y,w*.45,h/2)}
 else if(c=='ca'){fx.fillStyle='#D80621';fx.fillRect(x,y,w,h);fx.fillStyle='#fff';fx.fillRect(x+w/4,y,w/2,h);const r=Math.min(w/2,h)*.36,cx=x+w/2,cy=y+h/2;fx.fillStyle='#D80621';fx.beginPath();const L=[[0,-1],[.18,-.62],[.36,-.72],[.3,-.3],[.66,-.5],[.58,-.32],[.92,-.18],[.8,-.06],[.86,.12],[.44,.06],[.48,.36],[.06,.28],[.06,.72],[-.06,.72],[-.06,.28],[-.48,.36],[-.44,.06],[-.86,.12],[-.8,-.06],[-.92,-.18],[-.58,-.32],[-.66,-.5],[-.3,-.3],[-.36,-.72],[-.18,-.62]];L.forEach(([a,b],i)=>i?fx.lineTo(cx+a*r,cy+b*r):fx.moveTo(cx+a*r,cy+b*r));fx.closePath();fx.fill()}
 else if(c=='native'){fx.fillStyle='#9a5a2a';fx.fillRect(x,y,w,h);fx.save();fx.beginPath();fx.rect(x,y,w,h);fx.clip();fx.strokeStyle='#e3a25a';fx.lineWidth=Math.max(w,h)*.012;const sp=Math.max(w,h)*.035;fx.beginPath();for(let q=-h;q<w;q+=sp){fx.moveTo(x+q,y+h);fx.lineTo(x+q+h,y)}fx.stroke();fx.restore()}
 fx.restore()}
// draw a flag covering a box, with a soft cloth-like shading so it does not look flat
function flagCover(c,bb,T,ar=1.6){let [x,y,w,h]=bb;if(w/h>ar){const nh=w/ar;y-=(nh-h)/2;h=nh}else{const nw=h*ar;x-=(nw-w)/2;w=nw}drawFlag(c,x,y,w,h);
 const g=fx.createLinearGradient(x,y,x+w,y+h);for(let i=0;i<=8;i++){const v=.5+.5*Math.sin(i*1.9+T*2.2);g.addColorStop(i/8,`rgba(0,0,0,${.05+.16*v})`)}fx.fillStyle=g;fx.fillRect(x,y,w,h)}
const ctr=R=>{let a=0,cx=0,cy=0;for(const Q of R)for(let i=0;i<Q.length;i++){const [x0,y0]=Q[i],[x1,y1]=Q[(i+1)%Q.length],f=x0*y1-x1*y0;a+=f;cx+=(x0+x1)*f;cy+=(y0+y1)*f}return Math.abs(a)>1?[cx/3/a,cy/3/a]:bbox(R.flat()).slice(0,2)};
function cond(str,x,y,size,o={}){fx.save();fx.globalAlpha=o.alpha??1;fx.translate(x,y);fx.rotate(o.rot??0);fx.scale(o.sc??1,o.sc??1);if(o.skew)fx.transform(1,0,o.skew,1,0,0);fx.font=`${size}px ${o.font??'B'}`;fx.textAlign=o.align??'center';fx.textBaseline='middle';
 const d=Math.max(2,size*.055);fx.fillStyle=o.depth??'#3a2300';for(let i=d;i>0;i-=1.2)fx.fillText(str,i*.35,i);   // 3D extrusion
 fx.shadowColor='rgba(0,0,0,.65)';fx.shadowBlur=size*.25;fx.shadowOffsetY=size*.08;
 let fill=o.color??'#ffc52e';if(fill=='gold'||!o.color){const g=fx.createLinearGradient(0,-size*.45,0,size*.45);g.addColorStop(0,'#ffe27a');g.addColorStop(.55,'#ffb81c');g.addColorStop(1,'#e08a00');fill=g}
 fx.fillStyle=fill;fx.fillText(str,0,0);if(o.glow){fx.shadowColor=o.glow;fx.shadowBlur=size*.4;fx.shadowOffsetY=0;fx.fillText(str,0,0)}fx.restore()}
const pop=(T,a,b,inD=.35,outD=.3)=>{if(T<a||T>b)return null;return {u:back((T-a)/inD),e:ss((T-a)/inD),ex:ss((T-b+outD)/outD)}};
Object.assign(DRAW,{
// territory filled with a flag (circle reveal from the centre, white flash, glowing white edge). to:{t,flag} cross-fades to another flag
zflag(s,T){const [a,b]=s.t;if(T<a||T>b)return;const out=(1-ss((T-b+.35)/.35))*(s.cont?ss((T-a)/.4):1),R=s.names.flatMap(zq),bb=bbox(R.flat()),c=s.centre?proj(...s.centre,.25):ctr(R),
  rad=s.cont?1e5:Math.hypot(bb[2],bb[3])*ss((T-a)/(s.reveal??.7)),fl=s.cont?0:Math.max(0,1-(T-a)/.5);
 fx.save();fx.globalAlpha=out;if(s.shrink&&T>s.shrink.t){const k=1-(s.shrink.to??.8)*ss((T-s.shrink.t)/(s.shrink.dur??1.5));fx.translate(c[0],c[1]);fx.scale(k,k);fx.translate(-c[0],-c[1])}fx.save();zpath(R);fx.clip('evenodd');fx.beginPath();fx.arc(c[0],c[1],rad+1,0,7);fx.clip();
 const mainB=n=>{const Q=zq(n);return s.full?bbox(Q.flat()):bbox(Q.reduce((a,b)=>b.length>a.length?b:a))},mb=!s.sep?[bbox(s.names.flatMap(n=>{const [x,y,w,h]=mainB(n);return [[x,y],[x+w,y+h]]}))]:s.names.map(mainB);
 const al=(s.alpha??.9)+((s.hold??(s.alpha??.9))-(s.alpha??.9))*ss((T-a-(s.holdAt??2.2))/1.2);fx.globalAlpha=out*al;const FL=f=>s.screen?mb.forEach(b=>flagCover(f,b,T)):(s.sep?s.names.forEach(n=>flagLL(f,[n],T,s.full)):flagLL(f,s.names,T,s.full));FL(s.flag);if(s.to&&T>s.to.t){fx.globalAlpha=out*al*ss((T-s.to.t)/.5);FL(s.to.flag)}
 if(s.dim){fx.globalAlpha=out*s.dim;fx.fillStyle='#000';fx.fillRect(...bb)}
 if(fl>0){fx.globalAlpha=out*fl*.7;fx.fillStyle='#fff';fx.fillRect(...bb)}fx.restore();
 fx.lineJoin='round';fx.strokeStyle='#fff';fx.shadowColor=s.glow??'#fff';fx.shadowBlur=22;fx.lineWidth=s.width??3;zpath(R);fx.stroke();fx.shadowBlur=8;fx.stroke();fx.restore()},
// big condensed gold name with 3D depth, pops from big to small
cname(s,T){const p=pop(T,s.t[0],s.t[1],.4);if(!p)return;const [x,y]=at(s);cond(s.text,x,y,s.size??110,{color:s.color,glow:s.glow,depth:s.depth,rot:s.rot??-.04,skew:s.skew??-.12,alpha:Math.min(1,(T-s.t[0])/.1)*(1-p.ex),sc:(1+1.2*(1-p.e)**2)*(1+.03*(T-s.t[0]))*(1+p.ex*.6)})},
// number (counting) + label inside a region, India-reference style
stat(s,T){const p=pop(T,s.t[0],s.t[1],.4);if(!p)return;const [x,y]=at(s),sz=s.size??150,al=Math.min(1,(T-s.t[0])/.1)*(1-p.ex),sc=Math.min(1.15,p.u)*(1+.02*(T-s.t[0]));
 cond(cnt(s,s.text,T),x,y-sz*.18,sz,{color:s.color??'#fff',glow:s.glow,depth:s.depth??'#111',alpha:al,sc,rot:s.rot??-.03});
 if(s.label)cond(s.label,x,y+sz*.55,sz*.42,{color:s.lcolor??'#fff',depth:'#111',alpha:al*ss((T-s.t[0]-.25)/.3),sc,rot:s.rot??-.03})},
// thick white curved arrow + condensed label, label words in [] are highlighted yellow
carrow(s,T){const [a,b]=s.t;if(T<a||T>b)return;const o=1-ss((T-b+.3)/.3),p=s.from.length==2&&!s.screen?proj(...s.from,.3):s.from,q=s.to.length==2&&!s.screen?proj(...s.to,.3):s.to,k=ss((T-a)/(s.draw??.5)),bend=s.bend??.35;
 const mx=(p[0]+q[0])/2-(q[1]-p[1])*bend,my=(p[1]+q[1])/2+(q[0]-p[0])*bend,pt=u=>[(1-u)**2*p[0]+2*u*(1-u)*mx+u*u*q[0],(1-u)**2*p[1]+2*u*(1-u)*my+u*u*q[1]];
 fx.save();fx.globalAlpha=o;fx.lineCap='round';fx.strokeStyle='#fff';fx.lineWidth=s.width??13;fx.shadowColor='rgba(0,0,0,.6)';fx.shadowBlur=14;fx.beginPath();for(let i=0;i<=40;i++){const [x,y]=pt(k*i/40);i?fx.lineTo(x,y):fx.moveTo(x,y)}fx.stroke();
 if(k>.05){const e=pt(k),e0=pt(k-.04),an=Math.atan2(e[1]-e0[1],e[0]-e0[0]),hs=(s.width??13)*2.6;fx.translate(...e);fx.rotate(an);fx.fillStyle='#fff';fx.beginPath();fx.moveTo(hs*.9,0);fx.lineTo(-hs*.6,-hs*.85);fx.lineTo(-hs*.6,hs*.85);fx.closePath();fx.fill()}fx.restore();
 if(s.label){const [lx,ly]=s.label.ll?proj(...s.label.ll,.3):(s.label.xy??p),lines=s.label.text.split('\n'),sz=s.label.size??54;lines.forEach((ln,i)=>{const t0=a+i*.12;if(T<t0)return;let parts=ln.split(/(\[[^\]]+\])/).filter(Boolean),wsum=0;fx.font=`${sz}px B`;
   const ws=parts.map(t=>fx.measureText(t.replace(/[\[\]]/g,'')).width);wsum=ws.reduce((x,y)=>x+y,0);let cx=lx-wsum/2;
   parts.forEach((t,j)=>{cond(t.replace(/[\[\]]/g,''),cx+ws[j]/2,ly+i*sz*.95,sz,{color:t[0]=='['?'#ffd21e':'#fff',depth:'#111',alpha:o*ss((T-t0)/.25),rot:s.label.rot??-.05,skew:0});cx+=ws[j]})})}},
// yellow glowing dots linked by lines to a hub
network(s,T){const [a,b]=s.t;if(T<a||T>b)return;const o=1-ss((T-b+.3)/.3),pts=s.points.map(p=>proj(...p,.3)),h=pts[s.hub??0];
 fx.save();fx.globalAlpha=o;fx.shadowColor=s.color??'#ffe11a';fx.shadowBlur=16;pts.forEach((q,i)=>{const t0=a+i*(s.step??.08);if(T<t0)return;const k=ss((T-t0)/.4);
  if(s.lines!==false){fx.strokeStyle=s.color??'#ffe11a';fx.lineWidth=3;fx.beginPath();fx.moveTo(...h);fx.lineTo(h[0]+(q[0]-h[0])*k,h[1]+(q[1]-h[1])*k);fx.stroke()}
  const r=(s.r??9)*back((T-t0)/.3);if(s.lines===false){const pr=((T-t0)%1.5)/1.5;fx.save();fx.globalAlpha=o*(1-pr);fx.strokeStyle=s.color??'#ffe11a';fx.lineWidth=2.5;fx.beginPath();fx.arc(...q,(s.r??9)+pr*26,0,7);fx.stroke();fx.restore()}fx.fillStyle=s.color??'#ffe11a';fx.beginPath();fx.arc(...q,Math.max(.1,r),0,7);fx.fill();fx.fillStyle='#fff';fx.beginPath();fx.arc(...q,Math.max(.1,r*.45),0,7);fx.fill()});fx.restore()},
// round icon pin: glyph is a short text ($, ?, 1, ...) or 'star'
pin(s,T){const p=pop(T,s.t[0],s.t[1],.3);if(!p)return;const [x,y]=at(s),r=(s.size??38)*Math.max(.01,p.u);fx.save();fx.globalAlpha=1-p.ex;fx.translate(x,y+Math.sin(T*3)*3);
 fx.shadowColor=s.color??'#ff2a3c';fx.shadowBlur=26;fx.fillStyle=s.color??'#e8283a';fx.beginPath();fx.arc(0,0,r,0,7);fx.fill();fx.shadowBlur=0;fx.lineWidth=r*.13;fx.strokeStyle='#fff';fx.stroke();fx.fillStyle='#fff';
 if(s.glyph=='star'){STAR(0,0,r*.6);fx.fill()}else{fx.font=`${r*1.25}px B`;fx.textAlign='center';fx.textBaseline='middle';fx.fillText(s.glyph,0,r*.06)}
 if(s.label){fx.restore();cond(s.label,x,y+r*1.9,s.lsize??40,{color:'#fff',depth:'#111',alpha:1-p.ex});return}fx.restore()},
// a territory copied and slid onto another place to compare size
ghost(s,T){const [a,b]=s.t;if(T<a||T>b)return;const o=1-ss((T-b+.3)/.3),R=s.names.flatMap(zq),c=ctr(R),d=proj(...s.to,.03),k=ss((T-a-(s.delay??.2))/(s.move??1.1)),dx=(d[0]-c[0])*k,dy=(d[1]-c[1])*k;
 fx.save();fx.globalAlpha=o;fx.translate(dx,dy);fx.save();zpath(R);fx.clip('evenodd');fx.globalAlpha=o*(s.alpha??.85);if(s.flag)flagCover(s.flag,bbox(R.flat()),T);else{fx.fillStyle=s.color??'#ff2a3c';fx.fillRect(...bbox(R.flat()))}fx.restore();
 fx.strokeStyle='#fff';fx.lineWidth=3;fx.shadowColor='#fff';fx.shadowBlur=18;zpath(R);fx.stroke();fx.restore();
 if(s.label&&k>.95)cond(s.label,d[0],d[1],s.lsize??64,{color:'#fff',depth:'#111',alpha:o*ss((T-a-s.delay-(s.move??1.1))/.25)})},
// big white year / number, drops in; count:{from,to,t,dur} rolls it
year(s,T){const p=pop(T,s.t[0],s.t[1],.45);if(!p)return;const [x,y]=at(s);const str=s.count?String(Math.round(s.count.from+(s.count.to-s.count.from)*ss((T-s.count.t)/s.count.dur))):s.text;
 cond(str,x,y-(1-p.e)*200,s.size??230,{color:s.color??'#fff',depth:s.depth??'#222',glow:s.glow,alpha:Math.min(1,(T-s.t[0])/.12)*(1-p.ex),sc:(1+(1-p.e)*.6)*(1+.02*(T-s.t[0])),skew:0,rot:0})},
// Germany-style small subtitles: words appear as they are spoken
subw(s,T){const L=s.lines.find(l=>T>=l[0]-.05&&T<l[1]);if(!L)return;const vis=L[2].filter(w=>T>=w[0]).map(w=>w[1]).join(' ');if(!vis)return;fx.save();fx.globalAlpha=Math.min(1,(L[1]-T)/.15);
 fx.font='600 34px M';fx.textAlign='center';fx.textBaseline='middle';fx.lineJoin='round';fx.strokeStyle='rgba(0,0,0,.85)';fx.lineWidth=6;const full=L[2].map(w=>w[1]).join(' '),x0=960-fx.measureText(full).width/2;fx.textAlign='left';
 fx.strokeText(vis,x0,s.y??1012);fx.fillStyle='#fff';fx.fillText(vis,x0,s.y??1012);fx.restore()},
// dark question card text (typed)
question(s,T){const [a,b]=s.t;if(T<a||T>b)return;const o=1-ss((T-b+.3)/.3);fx.fillStyle=`rgba(0,0,0,${.55*ss((T-a)/.5)*o})`;fx.fillRect(0,0,1920,1080);
 s.lines.forEach((ln,i)=>{const t0=a+.2+i*.5;if(T<t0)return;cond(ln,960,s.y+i*(s.size??70)*1.05,i==s.lines.length-1&&s.big?s.size*1.2:s.size??70,{color:i==s.lines.length-1&&s.hl?'#ffd21e':'#fff',depth:'#111',alpha:o*ss((T-t0)/.3),sc:1+.15*(1-ss((T-t0)/.3)),skew:0})})},
// REDRAWN end card: paper tears in, logo + subscribe button
endcard(s,T){const a=s.t;if(T<a)return;const k=ss((T-a)/.7),DK=!!P.look?.dark;fx.save();
 fx.beginPath();const off=2600-4600*k;fx.moveTo(1920+off-1400,1080);for(let i=0;i<=30;i++){const yy=1080-i*36,xx=1920+off-1400+i*48+(i%2?18:-14)*Math.sin(i*7.3);fx.lineTo(xx,yy)}fx.lineTo(4000,-10);fx.lineTo(4000,1100);fx.closePath();
 if(k<1){fx.save();fx.shadowColor='rgba(0,0,0,.6)';fx.shadowBlur=40;fx.fillStyle=DK?'#25272d':'#eee';fx.fill();fx.restore()}
 fx.save();fx.clip();const g=fx.createLinearGradient(0,0,1920,1080);g.addColorStop(0,DK?'#1c1e23':'#f4f2ee');g.addColorStop(1,DK?'#101215':'#dedbd5');fx.fillStyle=g;fx.fillRect(0,0,1920,1080);
 fx.globalAlpha=.07;fx.strokeStyle=DK?'#fff':'#000';for(let i=0;i<26;i++){const r=Math.sin(i*12.9898)*43758.5453%1;fx.lineWidth=1+Math.abs(r)*2;fx.beginPath();fx.moveTo(Math.abs(r)*1920,0);fx.lineTo(Math.abs(Math.sin(i*4.1))*1920,1080);fx.stroke()}fx.globalAlpha=1;
 // logo: REDRAWN with a red pen stroke redrawing a border line under it
 const t1=T-a-.5;if(t1>0){const u=ss(t1/.5);fx.save();fx.globalAlpha=u;fx.font='230px B';fx.textAlign='center';fx.textBaseline='middle';fx.fillStyle=DK?'#f1ede4':'#111';fx.shadowColor='rgba(0,0,0,.25)';fx.shadowBlur=20;fx.shadowOffsetY=8;
  fx.translate(960,410);fx.scale(1+.25*(1-u),1+.25*(1-u));fx.fillText('REDRAWN',0,0);fx.restore();
  const pk=ss((t1-.3)/.9);fx.save();fx.strokeStyle=DK?'#ff3347':'#e0283c';fx.lineWidth=11;fx.lineCap='round';fx.beginPath();for(let i=0;i<=60*pk;i++){const xx=560+i*13.3,yy=545+Math.sin(i*.45)*10+Math.sin(i*1.7)*4;i?fx.lineTo(xx,yy):fx.moveTo(xx,yy)}fx.stroke();fx.restore();
  fx.save();fx.globalAlpha=ss((t1-.9)/.4);fx.font='600 40px M';fx.textAlign='center';fx.fillStyle=DK?'#c9c5bc':'#333';fx.fillText('How the world\u2019s maps were drawn\u2026 and redrawn',960,630);fx.restore()}
 const t2=T-a-1.6;if(t2>0){const u=back(t2/.4),pr=t2>1.4?Math.max(.94,1-.06*Math.sin(Math.min(1,(t2-1.4)/.25)*Math.PI)):1,done=t2>1.55;fx.save();fx.translate(960,800);fx.scale(u*pr,u*pr);
  fx.shadowColor='rgba(0,0,0,.35)';fx.shadowBlur=24;fx.shadowOffsetY=8;fx.fillStyle=done?'#555':'#e0182c';fx.beginPath();fx.roundRect(-230,-62,460,124,62);fx.fill();fx.shadowColor='transparent';fx.fillStyle='#fff';fx.font='76px B';fx.textAlign='center';fx.textBaseline='middle';fx.fillText(done?'SUBSCRIBED':'SUBSCRIBE',0,4);fx.restore();
  // bell
  if(t2>1.9){const bu=back((t2-1.9)/.35),sw=Math.sin((t2-1.9)*18)*Math.exp(-(t2-1.9)*3)*.5;fx.save();fx.translate(1250,800);fx.scale(bu,bu);fx.rotate(sw);fx.fillStyle=DK?'#f1ede4':'#111';fx.beginPath();fx.moveTo(-34,22);fx.quadraticCurveTo(-30,-40,0,-42);fx.quadraticCurveTo(30,-40,34,22);fx.lineTo(42,32);fx.lineTo(-42,32);fx.closePath();fx.fill();fx.beginPath();fx.arc(0,40,10,0,7);fx.fill();fx.restore()}
  // hand cursor clicking
  const cu=ss((t2-.6)/.8);fx.save();fx.translate(1300-cu*220,960-cu*120);fx.fillStyle='#fff';fx.strokeStyle='#111';fx.lineWidth=4;fx.beginPath();fx.moveTo(0,0);fx.lineTo(0,62);fx.lineTo(15,48);fx.lineTo(26,74);fx.lineTo(37,69);fx.lineTo(26,44);fx.lineTo(46,44);fx.closePath();fx.fill();fx.stroke();fx.restore()}
 fx.restore();fx.restore()},
});

// >>> v2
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

// ================= v3: style guide v2 presets (references/STYLE_GUIDE_V2.md) =================
// Inserted after v2.js by scripts/patch_v2.py. Restrained look: thin edges, small glow, light tags, no decoration.
const LLBB={};const llbb=names=>LLBB[names.join()]??=(()=>{let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;for(const n of names)for(const r of D.zones[n])for(const [x,y] of r){x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)}return [x0,y0,x1,y1]})();
// flag in a fixed lon/lat box on the map plane: every piece of one country uses the same box, so the stripes line up across pieces
function flagBox(code,box,T,shade=.6){const [x0,y0,x1,y1]=box,cl=(x0+x1)/2,ca=(y0+y1)/2,k=Math.cos(ca*Math.PI/180),F=frameLL(cl,ca),w=(x1-x0)*k,h=y1-y0,K=100;
 fx.save();fx.transform(F[0]/K,F[1]/K,F[2]/K,F[3]/K,F[4],F[5]);drawFlag(code,-w*K/2,-h*K/2,w*K,h*K);
 if(shade>0){const g=fx.createLinearGradient(-w*K/2,-h*K/2,w*K/2,h*K/2);for(let i=0;i<=8;i++){const v=.5+.5*Math.sin(i*1.9+T*1.3);g.addColorStop(i/8,`rgba(0,0,0,${(.03+.12*v)*shade})`)}fx.fillStyle=g;fx.fillRect(-w*K/2,-h*K/2,w*K,h*K)}fx.restore()}
// clip to the part of a lon/lat box already reached by a wipe (u 0..1) that starts at side `from`
function wipeClip(box,from,u){let [x0,y0,x1,y1]=box;const m=.02;x0-=m;y0-=m;x1+=m;y1+=m;
 if(from=='west')x1=x0+(x1-x0)*u;else if(from=='east')x0=x1-(x1-x0)*u;else if(from=='north')y0=y1-(y1-y0)*u;else y1=y0+(y1-y0)*u;
 const N=16,P2=[];for(let i=0;i<=N;i++)P2.push([x0+(x1-x0)*i/N,y0]);for(let i=0;i<=N;i++)P2.push([x1,y0+(y1-y0)*i/N]);for(let i=0;i<=N;i++)P2.push([x1-(x1-x0)*i/N,y1]);for(let i=0;i<=N;i++)P2.push([x0,y1-(y1-y0)*i/N]);
 fx.beginPath();P2.forEach((p,i)=>{const q=proj(p[0],p[1],.03);i?fx.lineTo(...q):fx.moveTo(...q)});fx.closePath();fx.clip()}
function edgeStroke(R,col,w,glow,dash){fx.save();fx.lineJoin='round';fx.lineCap='round';if(dash)fx.setLineDash(dash);fx.strokeStyle='rgba(0,0,0,.35)';fx.lineWidth=w+2.5;zpath(R);fx.stroke();
 fx.strokeStyle=col;fx.shadowColor=col;fx.shadowBlur=glow;fx.lineWidth=w;zpath(R);fx.stroke();fx.restore()}
// screen-space polyline of a lon/lat path, cut at fraction u of its length
const PLC={};function plPts(path){return path.map(([x,y])=>proj(x,y,.05))}
function plCut(Q,u){if(u>=1)return Q;let L=0;const d=[0];for(let i=1;i<Q.length;i++){L+=Math.hypot(Q[i][0]-Q[i-1][0],Q[i][1]-Q[i-1][1]);d.push(L)}const tgt=L*u,o=[Q[0]];
 for(let i=1;i<Q.length;i++){if(d[i]<=tgt){o.push(Q[i]);continue}const k=(tgt-d[i-1])/Math.max(1e-6,d[i]-d[i-1]);o.push([Q[i-1][0]+(Q[i][0]-Q[i-1][0])*k,Q[i-1][1]+(Q[i][1]-Q[i-1][1])*k]);break}return o}
const lineOf=s=>s.line?D.lines[s.line]:s.path;
const amul=(s,T)=>{let m=1;for(const [a,b,k] of s.alphaAt??[])m*=1-(1-k)*fade(T,a,b,.6);return m};
// ---------- grade: period look on the map layer only (TRN-2 / MAP-3); overlays stay clean ----------
const gradeFX=t=>{let sat=1,sep=0,br=1;for(const s of P.scenes){if(s.type!='grade')continue;const [a,b]=tw(s),k=fade(t,a,b,s.fade??.8);if(k<=0)continue;sat+=((s.sat??.55)-1)*k;sep+=(s.sepia??.3)*k;br+=((s.bright??.9)-1)*k}
 return sat<.999||sep>.001||br<.999?`saturate(${sat.toFixed(3)}) sepia(${sep.toFixed(3)}) brightness(${br.toFixed(3)})`:''};

// round flag badge content (clip to a circle first). 'su' = Soviet Union: plain red with a gold star (no hammer and sickle at badge size)
function badgeFlag(c,r){if(c=='su'){fx.fillStyle='#c8102e';fx.fillRect(-r,-r,2*r,2*r);fx.fillStyle=ACC2();fx.beginPath();for(let i=0;i<10;i++){const an=-Math.PI/2+i*Math.PI/5,rr=i%2?r*.21:r*.52;fx.lineTo(Math.cos(an)*rr,Math.sin(an)*rr)}fx.closePath();fx.fill();return}
 drawFlag(c,-r*1.5,-r,r*3,r*2)}
Object.assign(DRAW,{
grade(s,T){},
// MAP-2 flag flood: flag at ~82 % over the terrain, thin white edge, small glow. reveal 'circle' | 'wipe' (from a side) | 'fade' | 'cut' (instant).
// to:{t,flag|color,dur} cross-fades the piece to another flag or a plain colour (MAP-4: the piece takes its new owner's colour)
zflag2(s,T){const [a,b]=tw(s),rv=s.reveal??'circle',L=life(T,a,b,rv=='fade'?(s.dur??.6):.01,s.fout??.45);if(!L)return;const R=s.names.flatMap(zq),box=s.box??llbb(s.names),u=rv=='cut'||rv=='fade'?1:S5((T-a)/(s.dur??(rv=='wipe'?1.3:.8)));
 fx.save();fx.globalAlpha=L.o*(rv=='fade'?L.i:1);fx.save();zpath(R);fx.clip('evenodd');
 if(rv=='circle'){const bb=bbox(R.flat()),c=s.centre?proj(...s.centre,.03):ctr(R);fx.beginPath();fx.arc(c[0],c[1],Math.hypot(bb[2],bb[3])*u+1,0,7);fx.clip()}else if(rv=='wipe')wipeClip(box,s.from??'east',u);
 const am=amul(s,T),kc=s.to?.color&&T>s.to.t?S5((T-s.to.t)/(s.to.dur??.8)):0,al=(s.alpha??.82)*am*(1-kc);fx.globalAlpha*=al;flagBox(s.flag,box,T,s.shade??.6);
 if(s.to&&T>s.to.t){const k=S5((T-s.to.t)/(s.to.dur??.8));fx.globalAlpha=L.o*k*(s.to.alpha??.9)*am;if(s.to.flag)flagBox(s.to.flag,box,T,s.shade??.6);else{fx.fillStyle=s.to.color;fx.fillRect(-50,-50,2020,1180)}}
 fx.restore();
 const ea=rv=='wipe'||rv=='circle'?S5((u-.55)/.45):1;
 if(s.edge!==null&&ea>0){fx.globalAlpha=L.o*ea*(s.edgeAlpha??1);let ec=s.edge??'#fff';if(s.to?.edge&&T>s.to.t)ec=mix(ec,s.to.edge,S5((T-s.to.t)/(s.to.dur??.8)));edgeStroke(R,ec,s.ew??2.5,s.glow??6,s.dash)}
 fx.restore()},
// plain fill / outline of zones. dash:[on,off] gives the MAP-5 ghost border; to:{t,color,alpha,dur}; wipe:{from,dur}
zfill(s,T){const [a,b]=tw(s),L=life(T,a,b,s.fin??.5,s.fout??.4);if(!L)return;const R=s.names.flatMap(zq);let col=s.color??'#8c2a24',al=(s.alpha??.5)*amul(s,T);
 if(s.to&&T>s.to.t){const k=S5((T-s.to.t)/(s.to.dur??.6));if(s.to.color)col=mix(col,s.to.color,k);if(s.to.alpha!=null)al+=(s.to.alpha-al)*k}
 fx.save();fx.globalAlpha=L.o*L.i;if(s.wipe)wipeClip(s.box??llbb(s.names),s.wipe.from??'east',S5((T-a)/(s.wipe.dur??1.2)));
 if(al>0){zpath(R);fx.fillStyle=hex(col,al);fx.fill('evenodd')}
 if(s.edge)edgeStroke(R,s.edge,s.ew??2.5,s.glow??5,s.dash);fx.restore()},
// MAP-1 a line draws itself (border, cut, treaty line): one thin glow layer, head dot while drawing. rev:true draws it end -> start
pline(s,T){const [a,b]=tw(s),L=life(T,a,b,.01,s.fout??.4);if(!L)return;let path=lineOf(s);if(s.rev)path=[...path].reverse();const u=S5((T-a)/(s.draw??1.5))*(s.erase!=null&&T>s.erase?1-S5((T-s.erase)/(s.edur??1.2)):1);if(u<=0)return;
 const Q=plCut(plPts(path),u),col=s.color??'#fff',w=s.width??4;fx.save();fx.globalAlpha=L.o;fx.lineCap='round';fx.lineJoin='round';if(s.dash){fx.setLineDash(s.dash);fx.lineDashOffset=-(T-a)*(s.flowSpeed??0)}
 const tr=()=>{fx.beginPath();Q.forEach((q,i)=>i?fx.lineTo(...q):fx.moveTo(...q))};fx.strokeStyle=`rgba(0,0,0,${s.casing??.45})`;fx.lineWidth=w+(s.cw??3);tr();fx.stroke();
 fx.strokeStyle=col;fx.shadowColor=col;fx.shadowBlur=s.glow??8;fx.lineWidth=w;tr();fx.stroke();fx.setLineDash([]);
 if(u<1&&s.head!==false){const h=Q[Q.length-1];fx.shadowBlur=14;fx.fillStyle='#fff';fx.beginPath();fx.arc(h[0],h[1],w*1.6,0,7);fx.fill()}fx.restore()},
// TXT-4 year tag: small light box with dark bold text (thumbnail style); to:{t,text} slides the old year up and the new one in
ytag(s,T){const [a,b]=tw(s),L=life(T,a,b,.35,.35);if(!L)return;const [x,y]=s.xy??[150,118],sz=s.size??58,txt=s.text,nxt=s.to,k=S5((T-a)/.35);
 const sw=v=>mw(v,sz,800,'M',2),W=Math.max(sw(txt),nxt?sw(nxt.text):0)+sz*.9,H=sz*1.32;
 fx.save();fx.globalAlpha=L.o;fx.translate(x,y);fx.scale(.9+.1*k,.9+.1*k);fx.shadowColor='rgba(0,0,0,.45)';fx.shadowBlur=18;fx.shadowOffsetY=4;fx.fillStyle=s.bg??'rgba(244,241,234,.94)';
 fx.beginPath();fx.roundRect(0,-H/2,W,H,sz*.16);fx.fill();fx.shadowColor='transparent';fx.beginPath();fx.roundRect(0,-H/2,W,H,sz*.16);fx.clip();
 const sv=nxt&&T>nxt.t?S5((T-nxt.t)/.45):0,col=s.color??'#14171c';
 if(sv<1)mtext(txt,W/2,sz*.04-sv*H,sz,{color:col,weight:800,shadow:'transparent',ls:2,alpha:k*(1-sv)});
 if(sv>0)mtext(nxt.text,W/2,sz*.04+(1-sv)*H,sz,{color:col,weight:800,shadow:'transparent',ls:2,alpha:sv});
 fx.restore();if(s.label)mtext(s.label,x+W+sz*.35,y+sz*.04,sz*.66,{align:'left',weight:700,alpha:L.o*k,ls:3})},
// TXT-7 rename: dot on the city, old name (grey) gets struck through, new name types in under it; sub-line optional
rename(s,T){const [a,b]=tw(s),L=life(T,a,b,.3,.4);if(!L)return;const p=proj(...s.lonlat,.3),[ox,oy]=s.off??[60,-150],x=p[0]+ox,y=p[1]+oy,so=s.osize??52,sn=s.size??78,al=s.align??'left';
 fx.save();fx.globalAlpha=L.o;fx.fillStyle='#fff';fx.shadowColor='rgba(0,0,0,.6)';fx.shadowBlur=10;fx.beginPath();fx.arc(p[0],p[1],Math.max(.1,8*obk((T-a)/.3)),0,7);fx.fill();
 const pr=((T-a)%1.6)/1.6;fx.globalAlpha=L.o*(1-pr)*.8;fx.strokeStyle='#fff';fx.lineWidth=2.5;fx.beginPath();fx.arc(p[0],p[1],8+pr*26,0,7);fx.stroke();
 const k1=S5((T-a-.1)/.3);fx.globalAlpha=L.o;fx.lineWidth=2.5;fx.shadowBlur=6;fx.beginPath();fx.moveTo(p[0],p[1]);fx.lineTo(p[0]+(x-p[0])*k1,p[1]+(y+so*.9-p[1])*k1);fx.stroke();fx.restore();
 const xo=al=='left'?x+8:x-8,ko=S5((T-a-.25)/.35),gw=mw(s.old,so,800,'M',3);
 mtext(s.old,xo,y,so,{align:al,weight:800,color:s.ocolor??'#c9ccd1',alpha:L.o*ko*(s.tn&&T>s.tn?1-.45*S5((T-s.tn)/.4):1),ls:3});
 if(s.strike&&T>s.strike){const k=S5((T-s.strike)/.3),x0=al=='left'?xo:xo-gw;fx.save();fx.globalAlpha=L.o;fx.strokeStyle=s.scolor??'#e3182d';fx.lineWidth=so*.1;fx.lineCap='round';fx.shadowColor='rgba(0,0,0,.5)';fx.shadowBlur=6;
  fx.beginPath();fx.moveTo(x0-6,y+so*.04);fx.lineTo(x0-6+(gw+12)*k,y+so*.04);fx.stroke();fx.restore()}
 if(s.tn&&T>s.tn){const n=Math.max(0,Math.min(s.text.length,Math.ceil((TC-s.tn)*(s.cps??16)))),str=s.text.slice(0,n),yn=y+so*.62+sn*.62;
  mtext(str,xo,yn,sn,{align:al,weight:900,alpha:L.o,ls:3});
  if(n>=s.text.length){const wn=mw(s.text,sn,900,'M',3),k=S5((TC-s.tn-s.text.length/(s.cps??16))/.3);fx.save();fx.globalAlpha=L.o;fx.fillStyle=s.bar??ACC2();fx.fillRect(al=='left'?xo:xo-wn,yn+sn*.58,wn*k,sn*.07);fx.restore();
   if(s.sub)mtext(s.sub,xo,yn+sn*.58+sn*.6,s.ssize??40,{align:al,weight:700,color:'gold',alpha:L.o*clamp((TC-s.tn-s.text.length/(s.cps??16)-.2)/.3),ls:3})}}},
// TXT-7 variant B (map-plane): the old name lies on the map, then its letters fade while the new name's letters rise in place; city dot; sub-line under it
mapswap(s,T){const [a,b]=tw(s),L=life(T,a,b,.3,.4);if(!L)return;const p=proj(...s.lonlat,.3);
 fx.save();fx.globalAlpha=L.o;fx.fillStyle='#fff';fx.shadowColor='rgba(0,0,0,.6)';fx.shadowBlur=10;fx.beginPath();fx.arc(p[0],p[1],Math.max(.1,8*obk((T-a)/.3)),0,7);fx.fill();fx.restore();
 const at2=s.at??[s.lonlat[0],s.lonlat[1]+(s.size??.2)*1.1],sz=s.size??.2;
 DRAW.maptext({t:[a+.1,s.tn+.45],lonlat:at2,text:s.old,size:sz,color:s.ocolor??'#d5d8dd',step:.05},T);
 DRAW.maptext({t:[s.tn,b],lonlat:at2,text:s.text,size:sz,step:.07},T);
 if(s.sub){const ts=s.tn+.1+s.text.length*.07+.25;DRAW.maptext({t:[ts,b],lonlat:[at2[0],s.lonlat[1]-(s.ssize??sz*.5)*1.3],text:s.sub,size:s.ssize??sz*.5,color:ACC2(),step:.02,weight:800},T)}},
// MAP-6 people flows: thin curved streams with moving dots and a small arrow head; no icons
flow(s,T){const [a,b]=tw(s),L=life(T,a,b,.01,s.fout??.5);if(!L)return;const col=s.color??'#fff',w=s.width??3.5;
 s.paths.forEach(([f,t2,bend=.25],i)=>{const t0=a+i*(s.step??.25),u=S5((T-t0)/(s.draw??1.1));if(u<=0)return;const p=proj(f[0],f[1],.3),q=proj(t2[0],t2[1],.3),mx=(p[0]+q[0])/2-(q[1]-p[1])*bend,my=(p[1]+q[1])/2+(q[0]-p[0])*bend,
  pt=v=>[(1-v)**2*p[0]+2*v*(1-v)*mx+v*v*q[0],(1-v)**2*p[1]+2*v*(1-v)*my+v*v*q[1]];
  fx.save();fx.globalAlpha=L.o*(s.alpha??.9);fx.lineCap='round';const trc=()=>{fx.beginPath();for(let j=0;j<=40;j++){const v=pt(u*j/40);j?fx.lineTo(...v):fx.moveTo(...v)}};fx.strokeStyle='rgba(0,0,0,.5)';fx.lineWidth=w+4;trc();fx.stroke();fx.strokeStyle=hex(col,.7);fx.lineWidth=w;trc();fx.stroke();
  fx.fillStyle=col;fx.shadowColor=col;fx.shadowBlur=8;const n=s.dots??6;for(let j=0;j<n;j++){const v=((T-t0)*(s.speed??.45)+j/n)%1;if(v>u)continue;const d=pt(v);fx.beginPath();fx.arc(d[0],d[1],w*.9,0,7);fx.fill()}
  if(u>.15){const e=pt(u),e0=pt(Math.max(0,u-.04)),an=Math.atan2(e[1]-e0[1],e[0]-e0[0]),hs=w*3.4;fx.translate(...e);fx.rotate(an);fx.beginPath();fx.moveTo(hs*.9,0);fx.lineTo(-hs*.6,-hs*.7);fx.lineTo(-hs*.6,hs*.7);fx.closePath();fx.fill()}
  fx.restore()});
 if(s.label){const [lx,ly]=s.label.ll?proj(...s.label.ll,.3):s.label.xy;mtext(s.label.text,lx,ly,s.label.size??44,{weight:800,color:s.label.color??col,alpha:L.o*clamp((T-a-.4)/.4),ls:3})}},
// MAP-7 centre shift: hollow ring at the old centre, dot travels to the new centre with a trail, distance counter above the middle (countMove N: the number follows the dot, 0..N; mdelay = start of the move after the ring)
shift(s,T){const [a,b]=tw(s),L=life(T,a,b,.3,.4);if(!L)return;const p=proj(...s.from,.3),q=proj(...s.to,.3),col=s.color??ACC2(),md=s.mdelay??.35,u=S5((T-a-md)/(s.move??1.6)),m=[p[0]+(q[0]-p[0])*u,p[1]+(q[1]-p[1])*u];
 fx.save();fx.globalAlpha=L.o;fx.lineCap='round';fx.shadowColor='rgba(0,0,0,.6)';fx.shadowBlur=8;fx.strokeStyle='#fff';fx.lineWidth=4;fx.beginPath();fx.arc(p[0],p[1],Math.max(.1,13*obk((T-a)/.35)),0,7);fx.stroke();
 if(u>0){fx.strokeStyle=col;fx.shadowColor=col;fx.shadowBlur=8;fx.lineWidth=5;fx.setLineDash([16,11]);fx.beginPath();fx.moveTo(...p);fx.lineTo(...m);fx.stroke();fx.setLineDash([]);
  fx.fillStyle='#fff';fx.shadowColor='rgba(0,0,0,.6)';fx.beginPath();fx.arc(m[0],m[1],11,0,7);fx.fill();fx.fillStyle=col;fx.beginPath();fx.arc(m[0],m[1],6,0,7);fx.fill();
  if(u>.98){const pr=((T-a-md-(s.move??1.6))%1.5)/1.5;fx.globalAlpha=L.o*(1-pr);fx.strokeStyle=col;fx.lineWidth=3;fx.beginPath();fx.arc(q[0],q[1],11+pr*30,0,7);fx.stroke()}}
 fx.restore();if(s.label){const lx=(p[0]+q[0])/2,ly=Math.min(p[1],q[1])-(s.lift??70);mtext(s.countMove!=null?s.label.replace('{n}',Math.round(s.countMove*u)):cnt(s,s.label,TC),lx,ly,s.size??72,{color:s.lcolor??'gold',alpha:L.o*clamp((T-a-.5)/.25),ls:3,glow:s.lglow??'rgba(255,170,0,.25)',gb:.25})}},
// archive photo card (PORTRAIT-02 family): white frame, slight tilt, slides in; caption under it
photo(s,T){const [a,b]=tw(s),L=life(T,a,b,.5,.4);if(!L)return;const img=PIMG[s.img],[x,y]=s.xy??[520,470],w=s.w??640,cr=s.crop??[0,0,1,1],sw=img.width*(cr[2]-cr[0]),sh=img.height*(cr[3]-cr[1]),h=w*sh/sw,e=S5((T-a)/.6),fr=12;
 fx.save();fx.globalAlpha=clamp((T-a)/.15)*L.o;fx.translate(x+(1-e)*(s.from??-140),y+(1-e)*30);fx.rotate((s.rot??-2.5)*Math.PI/180*(1+(1-e)));const sc=(1+.04*(T-a)/(b-a))*(1+.06*(1-e));fx.scale(sc,sc);
 fx.shadowColor='rgba(0,0,0,.6)';fx.shadowBlur=40;fx.shadowOffsetY=14;fx.fillStyle='#f2efe8';fx.fillRect(-w/2-fr,-h/2-fr,w+fr*2,h+fr*2+(s.caption||s.names?(s.csize??40)*1.7:0));fx.shadowColor='transparent';
 fx.filter=s.filter??'grayscale(1) contrast(1.08)';fx.drawImage(img,img.width*cr[0],img.height*cr[1],sw,sh,-w/2,-h/2,w,h);fx.filter='none';
 if(s.caption)mtext(s.caption,0,h/2+(s.csize??40)*.95,s.csize??40,{color:'#16181c',weight:800,shadow:'transparent',ls:3,alpha:clamp((T-a-.35)/.3)});
 for(const [nm,xf] of s.names??[])mtext(nm,-w/2+w*xf,h/2+(s.csize??40)*.95,s.csize??40,{color:'#16181c',weight:800,shadow:'transparent',ls:2,alpha:clamp((T-a-.35)/.3)});
 if(s.pin){fx.save();fx.shadowColor='rgba(0,0,0,.4)';fx.shadowBlur=8;fx.shadowOffsetX=5;fx.shadowOffsetY=6;const pg=fx.createRadialGradient(-4,-h/2-6,2,0,-h/2,15);pg.addColorStop(0,'#ff6b6b');pg.addColorStop(1,'#8d0f19');fx.fillStyle=pg;fx.beginPath();fx.arc(0,-h/2,14,0,7);fx.fill();fx.restore()}
 if(s.xat!=null&&T>s.xat){const k0=S5((T-s.xat)/.25),k1=S5((T-s.xat)/.2),k2=S5((T-s.xat-.16)/.2),xc=s.xcolor??'#ff3341',q=.36;fx.fillStyle=`rgba(0,0,0,${(.42*k0).toFixed(3)})`;fx.fillRect(-w/2,-h/2,w,h);
  fx.lineCap='round';fx.lineWidth=w*.045;fx.strokeStyle=xc;fx.shadowColor=xc;fx.shadowBlur=18;const r=Math.min(w,h)*q;
  fx.beginPath();fx.moveTo(-r,-r);fx.lineTo(-r+2*r*k1,-r+2*r*k1);fx.stroke();if(k2>0){fx.beginPath();fx.moveTo(r,-r);fx.lineTo(r-2*r*k2,-r+2*r*k2);fx.stroke()}fx.shadowBlur=0}
 fx.restore()},
// TXT-4b spoken year: big digits rise one by one out of a mask, a thin gold rule grows under them, and they leave upwards.
// Shown only while the year is spoken (no year tag that stays on screen).
bigyear(s,T){const [a,b]=tw(s);if(T<a||T>b)return;const [x,y]=s.xy??[960,470],sz=s.size??170,str=String(s.text),st=s.stagger??.06,col=s.color??'#fff';
 fx.save();fx.font=`900 ${sz}px M`;fx.letterSpacing='0px';fx.textAlign='center';fx.textBaseline='alphabetic';const ls=sz*.03,ws=[...str].map(c=>fx.measureText(c).width),W=ws.reduce((p,q)=>p+q+ls,-ls);
 fx.beginPath();fx.rect(x-W/2-60,y-sz*1.02,W+120,sz*1.16);fx.clip();
 let x0=x-W/2;[...str].forEach((ch,i)=>{const ui=S5((T-a-i*st)/.42),uo=S5((T-(b-.55)-i*st*.6)/.4),dy=(1-ui)*sz*1.1-uo*sz*1.1;
  if(ui>0&&uo<1){fx.save();fx.shadowColor='rgba(0,0,0,.6)';fx.shadowBlur=26;fx.shadowOffsetY=6;fx.fillStyle=col;fx.fillText(ch,x0+ws[i]/2,y+dy);fx.restore()}x0+=ws[i]+ls});
 fx.restore();
 const kr=S5((T-a-.3)/.45)*(1-S5((T-b+.5)/.3));if(kr>0){fx.save();fx.fillStyle=s.bar??ACC2();fx.shadowColor='rgba(0,0,0,.5)';fx.shadowBlur=8;const rw=W*.92*kr;fx.fillRect(x-rw/2,y+sz*.13,rw,Math.max(5,sz*.035));fx.restore()}},
// "not X" card (TXT-9): light pill with an icon disc and one word; at `strike` a red stroke crosses it out and the card dims
xcard(s,T){const [a,b]=tw(s),L=life(T,a,b,.01,.3);if(!L)return;const [x,y]=s.xy,sz=s.size??52,e=obk((T-a)/.42,1.6),ks=s.strike&&T>s.strike?S5((T-s.strike)/.28):0;
 fx.save();fx.font=`800 ${sz}px M`;fx.letterSpacing='3px';const tw2=fx.measureText(s.text).width,r=sz*.66,pad=sz*.42,w=r*2+pad*2.6+tw2,h=r*2+pad*.8;
 fx.translate(x,y+(1-clamp(e))*50+ks*8);const sc=.8+.2*e;fx.scale(sc,sc);fx.globalAlpha=L.o*clamp((T-a)/.12)*(1-.3*ks);
 fx.shadowColor='rgba(0,0,0,.5)';fx.shadowBlur=26;fx.shadowOffsetY=8;fx.fillStyle='#f4f2ee';fx.beginPath();fx.roundRect(-w/2,-h/2,w,h,h/2);fx.fill();fx.shadowColor='transparent';fx.shadowOffsetY=0;
 const cx=-w/2+pad*.4+r;fx.fillStyle=s.disc??'#1d2230';fx.beginPath();fx.arc(cx,0,r,0,7);fx.fill();fx.font=`${Math.round(r*1.2)}px I`;fx.letterSpacing='0px';fx.textAlign='center';fx.textBaseline='middle';fx.fillStyle='#fff';fx.fillText(s.icon,cx,r*.03);
 fx.font=`800 ${sz}px M`;fx.letterSpacing='3px';fx.textAlign='left';fx.fillStyle='#16181c';fx.fillText(s.text,cx+r+pad,sz*.04);
 if(ks>0){fx.globalAlpha=L.o;fx.strokeStyle='#d7141f';fx.lineCap='round';fx.lineWidth=sz*.14;fx.shadowColor='rgba(90,0,8,.45)';fx.shadowBlur=8;const x0=-w/2+pad*.3,x1=w/2-pad*.3;
  fx.beginPath();fx.moveTo(x0,sz*.1);fx.lineTo(x0+(x1-x0)*ks,sz*.1-sz*.16*ks);fx.stroke()}
 fx.restore()},
// MAP-6b people streams: walking figures move along curved routes (who moved, which way), one label per group, faint dotted route under them
crowd(s,T){const [a,b]=tw(s),L=life(T,a,b,.3,s.fout??.5);if(!L)return;const sz=s.size??30,gap=s.gap??.24,v=s.speed??.5;
 s.groups.forEach((g,gi)=>{const col=g.color??'#fff',ga=a+(g.delay??0);
  g.paths.forEach(([f,t2,bend=.25],i)=>{const t0=ga+i*(s.step??.15),p=proj(f[0],f[1],.3),q=proj(t2[0],t2[1],.3),mx=(p[0]+q[0])/2-(q[1]-p[1])*bend,my=(p[1]+q[1])/2+(q[0]-p[0])*bend,
   pt=u=>[(1-u)**2*p[0]+2*u*(1-u)*mx+u*u*q[0],(1-u)**2*p[1]+2*u*(1-u)*my+u*u*q[1]];if(T<t0)return;
   fx.save();fx.globalAlpha=L.o*.7;fx.lineCap='round';fx.setLineDash([2,10]);const ue=clamp((T-t0)*v*1.3);const tr=()=>{fx.beginPath();for(let j=0;j<=40;j++){const d=pt(ue*j/40);j?fx.lineTo(...d):fx.moveTo(...d)}};
   fx.strokeStyle='rgba(0,0,0,.45)';fx.lineWidth=5;tr();fx.stroke();fx.strokeStyle=col;fx.lineWidth=2.5;tr();fx.stroke();fx.setLineDash([]);fx.restore();
   fx.save();fx.font=`${sz}px I`;fx.letterSpacing='0px';fx.textAlign='center';fx.textBaseline='middle';fx.lineJoin='round';
   const n=Math.floor((T-t0)/gap)+1,life1=1/v;for(let k=Math.max(0,n-Math.ceil(life1/gap)-1);k<n;k++){const te=t0+k*gap;if(te>b-.5)break;const u=(T-te)*v;if(u<0||u>1)continue;
    const d=pt(u),d2=pt(Math.min(1,u+.02)),dir=(d2[0]<d[0]?-1:1)*(s.facing??1),al=clamp(u/.06)*clamp((1-u)/.1),bob=Math.abs(Math.sin((T-te)*9+k))*-3;
    fx.save();fx.translate(d[0],d[1]+bob);fx.scale(dir,1);fx.globalAlpha=L.o*al;fx.strokeStyle='rgba(0,0,0,.75)';fx.lineWidth=sz*.16;fx.strokeText(s.glyph??'directions_walk',0,0);fx.fillStyle=col;fx.fillText(s.glyph??'directions_walk',0,0);fx.restore()}
   fx.restore()});
  if(g.label){const [lx,ly]=g.label.ll?proj(...g.label.ll,.3):g.label.xy;mtext(g.label.text,lx,ly,g.label.size??42,{weight:800,color:col,alpha:L.o*clamp((T-ga-.35)/.35),ls:3})}})},
// archive photo card with a split-flap name plate (TXT-7 variant C): at `tn` the letters flip one after another to the new name; a thin leader ties the card to the city
flapcard(s,T){const [a,b]=tw(s),L=life(T,a,b,.5,.4);if(!L)return;const img=PIMG[s.img],[x,y]=s.xy,w=s.w??420,cr=s.crop??[0,0,1,1],sw=img.width*(cr[2]-cr[0]),sh=img.height*(cr[3]-cr[1]),h=w*sh/sw,e=S5((T-a)/.6),fr=12,
  ph=s.plate??84,ph2=s.plate2??60,from=s.from??160,rot=(s.rot??2)*Math.PI/180;
 if(s.lonlat){const p=proj(...s.lonlat,.3),k=S5((T-a-.35)/.4),ax=x+(1-e)*from-w/2-fr,ay=y+h*.1;fx.save();fx.globalAlpha=L.o;fx.strokeStyle='#fff';fx.lineWidth=2.5;fx.shadowColor='rgba(0,0,0,.6)';fx.shadowBlur=6;
  fx.beginPath();fx.moveTo(p[0],p[1]);fx.lineTo(p[0]+(ax-p[0])*k,p[1]+(ay-p[1])*k);fx.stroke();fx.fillStyle='#fff';fx.beginPath();fx.arc(p[0],p[1],Math.max(.1,8*obk((T-a)/.3)),0,7);fx.fill();
  const pr=((T-a)%1.6)/1.6;fx.globalAlpha=L.o*(1-pr)*.8;fx.strokeStyle='#fff';fx.beginPath();fx.arc(p[0],p[1],8+pr*26,0,7);fx.stroke();fx.restore()}
 fx.save();fx.globalAlpha=clamp((T-a)/.15)*L.o;fx.translate(x+(1-e)*from,y+(1-e)*30);fx.rotate(rot*(1+(1-e)));fx.scale(1+.06*(1-e),1+.06*(1-e));
 const H=h+fr*2+ph+ph2+fr*2.2;fx.shadowColor='rgba(0,0,0,.6)';fx.shadowBlur=40;fx.shadowOffsetY=14;fx.fillStyle='#f2efe8';fx.fillRect(-w/2-fr,-h/2-fr,w+fr*2,H);fx.shadowColor='transparent';fx.shadowOffsetY=0;
 fx.filter=s.filter??'saturate(.8) contrast(1.04)';fx.drawImage(img,img.width*cr[0],img.height*cr[1],sw,sh,-w/2,-h/2,w,h);fx.filter='none';
 const row=(o,n2,y0,hh,t0)=>{const N=Math.max(o.length,n2.length),cw=w/N,cs=hh*.62,mid=y0+hh/2;
  for(let i=0;i<N;i++){const cx=-w/2+cw*(i+.5),ti=t0+i*(s.fstep??.07),u=T<ti?0:clamp((T-ti)/(s.fdur??.24)),oc=o[i]??' ',nc=n2[i]??' ';
   fx.fillStyle='#17191e';fx.fillRect(cx-cw/2+2,y0,cw-4,hh);
   const half=(ch,top,sy)=>{fx.save();fx.beginPath();fx.rect(cx-cw/2+2,top?y0:mid,cw-4,hh/2);fx.clip();fx.translate(cx,mid);fx.scale(1,sy);fx.font=`800 ${cs}px M`;fx.letterSpacing='0px';fx.textAlign='center';fx.textBaseline='middle';fx.fillStyle='#f4f1ea';fx.fillText(ch,0,cs*.04);fx.restore()};
   half(u>0?nc:oc,true,1);half(u>=1?nc:oc,false,1);
   if(u>0&&u<.5){fx.save();fx.fillStyle='#1f2228';const sy=1-2*u;fx.fillRect(cx-cw/2+2,mid-hh/2*sy,cw-4,hh/2*sy);fx.restore();half(oc,true,Math.max(.001,1-2*u))}
   else if(u>=.5&&u<1){const sy=2*u-1;fx.save();fx.fillStyle='#1f2228';fx.fillRect(cx-cw/2+2,mid,cw-4,hh/2*sy);fx.restore();half(nc,false,Math.max(.001,sy))}
   fx.fillStyle='rgba(0,0,0,.65)';fx.fillRect(cx-cw/2+2,mid-1,cw-4,2)}};
 row(s.old,s.text,h/2+fr,ph,s.tn);row(s.old2??'',s.text2??'',h/2+fr*1.6+ph,ph2,s.tn+(s.delay2??.15));
 fx.restore()},
// city pin with a round flag badge that turns like a coin to each new owner (TXT-7 variant D); name and country line slide to the new text
citybadge(s,T){const [a,b]=tw(s),L=life(T,a,b,.3,.4);if(!L)return;const p=proj(...s.lonlat,.3),[ox,oy]=s.off??[0,-130],bx=p[0]+ox,by=p[1]+oy,r=s.r??46,st=s.states;
 let i=0;for(let j=0;j<st.length;j++)if(T>=st[j].t)i=j;const k=i>0?clamp((T-st[i].t)/.5):1,fl=i>0&&k<.5?st[i-1].flag:st[i].flag;
 fx.save();fx.globalAlpha=L.o;fx.fillStyle='#fff';fx.shadowColor='rgba(0,0,0,.6)';fx.shadowBlur=10;fx.beginPath();fx.arc(p[0],p[1],Math.max(.1,8*obk((T-a)/.3)),0,7);fx.fill();
 const ks=S5((T-a-.1)/.3);fx.strokeStyle='#fff';fx.lineWidth=3;fx.beginPath();fx.moveTo(p[0],p[1]);fx.lineTo(p[0]+(bx-p[0])*ks,p[1]+(by+r+5-p[1])*ks);fx.stroke();fx.restore();
 const e=obk((T-a-.2)/.4,1.8);if(T>a+.2){fx.save();fx.globalAlpha=L.o;fx.translate(bx,by);fx.scale(e*(i>0?Math.max(.03,Math.abs(Math.cos(k*Math.PI))):1),e);
  fx.shadowColor='rgba(0,0,0,.55)';fx.shadowBlur=18;fx.shadowOffsetY=5;fx.fillStyle='#fff';fx.beginPath();fx.arc(0,0,r+5,0,7);fx.fill();fx.shadowColor='transparent';fx.shadowOffsetY=0;
  fx.beginPath();fx.arc(0,0,r,0,7);fx.clip();badgeFlag(fl,r);fx.restore()}
 const nx=bx+r+24,sz=s.size??58,ss=s.ssize??38,ka=clamp((T-a-.35)/.3);
 const slide=(seq,yy,size,o)=>{let j=0;for(let q=0;q<seq.length;q++)if(T>=seq[q][0])j=q;const kk=j>0?S5((T-seq[j][0])/.35):1;
  if(j>0&&kk<1)mtext(seq[j-1][1],nx,yy-kk*size*.6,size,{...o,align:'left',alpha:L.o*ka*(1-kk)});mtext(seq[j][1],nx,yy+(1-kk)*size*.6,size,{...o,align:'left',alpha:L.o*ka*kk})};
 fx.save();fx.beginPath();fx.rect(nx-10,by-sz*1.05,900,sz*2.2+ss);fx.clip();
 slide(s.names,by-ss*.45,sz,{weight:900,ls:3});slide(st.map(q=>[q.t,q.sub]),by+sz*.55,ss,{weight:800,color:'gold',ls:3});fx.restore()},
});

// ---------- period flags drawn in code (Poland full video). No swastika anywhere: Nazi Germany is a plain dark grey field ----------
{const _df3=drawFlag;drawFlag=function(c,x,y,w,h){const bands=(cols,vert)=>cols.forEach((k,i)=>{fx.fillStyle=k;vert?fx.fillRect(x+w*i/cols.length,y,w/cols.length+1,h):fx.fillRect(x,y+h*i/cols.length,w,h/cols.length+1)});
 fx.save();
 if(c=='prussia')bands(['#151515','#f2f2ee']);                       // Prussian black and white
 else if(c=='habsburg')bands(['#151515','#f3c300']);                 // Habsburg black and yellow
 else if(c=='de_emp')bands(['#151515','#f2f2ee','#d4102a']);         // German Empire 1871-1918
 else if(c=='nazi'){fx.fillStyle='#3a3d42';fx.fillRect(x,y,w,h)}
 else if(c=='su'){fx.fillStyle='#c8102e';fx.fillRect(x,y,w,h);const u=Math.min(w,h),cx=x+u*.28,cy=y+u*.32;fx.fillStyle=ACC2();fx.strokeStyle=ACC2();
  fx.beginPath();for(let i=0;i<10;i++){const an=-Math.PI/2+i*Math.PI/5,rr=i%2?u*.035:u*.085;fx.lineTo(cx+Math.cos(an)*rr,cy-u*.12+Math.sin(an)*rr)}fx.closePath();fx.fill();
  fx.lineWidth=u*.035;fx.lineCap='round';fx.beginPath();fx.arc(cx,cy+u*.05,u*.11,Math.PI*.15,Math.PI*1.25);fx.stroke();
  fx.beginPath();fx.moveTo(cx-u*.09,cy+u*.15);fx.lineTo(cx+u*.07,cy-u*.02);fx.stroke();fx.lineWidth=u*.05;fx.beginPath();fx.moveTo(cx+u*.03,cy-u*.06);fx.lineTo(cx+u*.11,cy+u*.02);fx.stroke()}
 else if(c=='nm'){fx.fillStyle='#ffd700';fx.fillRect(x,y,w,h);const u=Math.min(w,h),cx=x+w/2,cy=y+h/2;fx.fillStyle='#bf0a30';fx.strokeStyle='#bf0a30';
  fx.beginPath();fx.arc(cx,cy,u*.12,0,7);fx.fill();fx.lineWidth=u*.03;for(let q=0;q<4;q++){const an=q*Math.PI/2;for(let k=-1.5;k<=1.5;k++){const ox=Math.cos(an+Math.PI/2)*k*u*.05,oy=Math.sin(an+Math.PI/2)*k*u*.05,l=Math.abs(k)<1?u*.34:u*.29;
   fx.beginPath();fx.moveTo(cx+Math.cos(an)*u*.16+ox,cy+Math.sin(an)*u*.16+oy);fx.lineTo(cx+Math.cos(an)*l+ox,cy+Math.sin(an)*l+oy);fx.stroke()}}}
 else if(c=='danzig'){fx.fillStyle='#d4102a';fx.fillRect(x,y,w,h);const u=Math.min(w,h);fx.fillStyle='#fff';for(const yy of [.42,.72]){const cx=x+w*.3,cy=y+h*yy,s2=u*.11,t2=u*.035;
   fx.save();fx.translate(cx,cy);fx.rotate(Math.PI/4);fx.fillRect(-s2,-t2,2*s2,2*t2);fx.fillRect(-t2,-s2,2*t2,2*s2);fx.restore()}
  fx.fillStyle=ACC2();fx.fillRect(x+w*.3-u*.1,y+h*.13,u*.2,u*.08)}
 else if(c=='us13'){for(let i=0;i<13;i++){fx.fillStyle=i%2?'#fff':'#B22234';fx.fillRect(x,y+h*i/13,w,h/13+1)}const cw=w*.42,ch=h*7/13,cx=x+cw/2,cy=y+ch/2,rr=Math.min(cw,ch)*.33;fx.fillStyle='#3C3B6E';fx.fillRect(x,y,cw,ch);fx.fillStyle='#fff';
  for(let i=0;i<13;i++){const an=-Math.PI/2+i*2*Math.PI/13;STAR(cx+Math.cos(an)*rr,cy+Math.sin(an)*rr,Math.min(cw,ch)*.07);fx.fill()}}   // 1777 flag: 13 stars in a ring
 else if(c=='ddr'){bands(['#151515','#dd0000','#ffce00']);const u=Math.min(w,h),cx=x+w/2,cy=y+h/2;fx.strokeStyle='#ffce00';fx.lineWidth=u*.05;fx.beginPath();fx.arc(cx,cy,u*.2,0,7);fx.stroke();
  fx.fillStyle='#dd0000';fx.beginPath();fx.arc(cx,cy,u*.17,0,7);fx.fill();fx.strokeStyle='#ffce00';fx.lineWidth=u*.035;fx.lineCap='round';fx.beginPath();fx.moveTo(cx-u*.08,cy+u*.08);fx.lineTo(cx,cy-u*.1);fx.lineTo(cx+u*.08,cy+u*.08);fx.stroke();
  fx.beginPath();fx.moveTo(cx-u*.1,cy-u*.06);fx.lineTo(cx+u*.1,cy-u*.06);fx.stroke()}   // East Germany: black-red-gold with a simplified emblem (hammer and compass in a ring)
 else{fx.restore();return _df3(c,x,y,w,h)}
 fx.restore()}}
Object.assign(DRAW,{
// flag chip: round flag badge (coin turn-in) + a name and a gold sub-line, in screen space (xy) or pinned over a place (lonlat + off)
fchip(s,T){const [a,b]=tw(s),L=life(T,a,b,.3,.35);if(!L)return;let x,y;if(s.lonlat){const p=proj(...s.lonlat,.3),[ox,oy]=s.off??[0,-110];x=p[0]+ox;y=p[1]+oy;
  if(s.pin!==false){fx.save();fx.globalAlpha=L.o;fx.fillStyle='#fff';fx.shadowColor='rgba(0,0,0,.6)';fx.shadowBlur=10;fx.beginPath();fx.arc(p[0],p[1],Math.max(.1,7*obk((T-a)/.3)),0,7);fx.fill();
   const ks=S5((T-a-.1)/.3);fx.strokeStyle='#fff';fx.lineWidth=2.5;fx.beginPath();fx.moveTo(p[0],p[1]);fx.lineTo(p[0]+(x-p[0])*ks,p[1]+(y+(s.r??40)+4-p[1])*ks);fx.stroke();fx.restore()}}
 else [x,y]=s.xy;const r=s.r??40,e=obk((T-a)/.45,1.8),turn=Math.max(.03,Math.abs(Math.cos((1-S5((T-a)/.5))*Math.PI/2)));
 fx.save();fx.globalAlpha=L.o;fx.translate(x,y);fx.scale(Math.max(.01,e)*turn,Math.max(.01,e));fx.shadowColor='rgba(0,0,0,.55)';fx.shadowBlur=16;fx.shadowOffsetY=4;fx.fillStyle='#fff';fx.beginPath();fx.arc(0,0,r+4,0,7);fx.fill();
 fx.shadowColor='transparent';fx.shadowOffsetY=0;fx.beginPath();fx.arc(0,0,r,0,7);fx.clip();badgeFlag(s.flag,r);fx.restore();
 if(s.text){const sz=s.size??50,ss2=s.ssize??38,al=s.align??'left',nx=al=='left'?x+r+20:al=='right'?x-r-20:x,ny=al=='center'?y+r+sz*.75:y-(s.sub?ss2*.45:0),k=clamp((T-a-.3)/.3);
  mtext(s.text,nx+(al=='center'?0:(1-k)*(al=='left'?-18:18)),ny,sz,{align:al,weight:900,alpha:L.o*k,ls:3});
  if(s.sub)mtext(s.sub,nx,ny+sz*.55+ss2*.5,ss2,{align:al,weight:800,color:'gold',alpha:L.o*clamp((T-(s.subAt??a+.55))/.3),ls:3})}},
// periodic-table tile (Poland: polonium). Pops in, number counts, light rim; xy is the tile centre
ptile(s,T){const [a,b]=tw(s),L=life(T,a,b,.4,.35);if(!L)return;const [x,y]=at(s),S0=s.size??240,e=obk((T-a)/.5,1.6);
 fx.save();fx.globalAlpha=L.o;fx.translate(x,y);fx.rotate((s.rot??-.04)*(1-S5((T-a)/.6)));fx.scale(Math.max(.01,e),Math.max(.01,e));
 fx.shadowColor='rgba(0,0,0,.6)';fx.shadowBlur=40;fx.shadowOffsetY=14;fx.fillStyle='#f4f1ea';fx.beginPath();fx.roundRect(-S0/2,-S0/2,S0,S0,S0*.06);fx.fill();fx.shadowColor='transparent';
 fx.strokeStyle=s.rim??'#d4102a';fx.lineWidth=S0*.035;fx.beginPath();fx.roundRect(-S0/2+S0*.05,-S0/2+S0*.05,S0*.9,S0*.9,S0*.04);fx.stroke();
 mtext(String(s.num??84),-S0*.33,-S0*.3,S0*.15,{align:'left',weight:800,color:'#222'});
 mtext(s.sym??'Po',0,-S0*.02,S0*.42,{weight:900,color:'#111'});
 mtext(s.name??'POLONIUM',0,S0*.3,S0*.115,{weight:800,color:s.rim??'#d4102a',ls:2});
 fx.restore();
 if(s.sub){const k=S5((T-a-.6)/.4);mtext(s.sub,x,y+S0/2+(s.ssize??40)*1.1,s.ssize??40,{weight:800,color:'gold',ls:3,alpha:L.o*k})}},
});

// ================= v4: REDRAWN look 3 (Dec 2026, after the user's Poland review) =================
// One consistent set, taken from the user's references and kept small on purpose:
//  gfill  glossy territory fill (deep centre, lit rim, white glow edge) revealed by an organic spread from a seed
//         point (GeoLayers invasion) or a growing circle (Modi clip); `to` lets a new owner's colour spread over it.
//  crack  electric white split line that draws itself along a border (Telangana clip).
//  ntext  neon name: letters pop in one by one (Modi "INDIA"), optionally written along a line (veg / non-veg clip),
//         optionally starting huge at screen centre and settling on its place (Telangana clip).
//  roll   glowing odometer year / number that rolls between values (Telangana 2006 -> 2014).
//  donut  ring chart with a counting number and a name pill (veg clip).
//  kb     full-screen archival painting / print with a slow Ken Burns move, grain, vignette and a museum caption.
//  silo   a ruler's portrait rising inside the silhouette of their territory (Modi clip).
//  scrawl handwritten note with a hand-drawn arrow (27 Years).
// Inserted after v3.js by scripts/patch_v2.py.
const GRAIN=(()=>{const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d'),im=g.createImageData(256,256);let sd=7;const r=()=>(sd=(sd*16807)%2147483647)/2147483647;
 for(let i=0;i<im.data.length;i+=4){const v=Math.floor(r()*255);im.data[i]=im.data[i+1]=im.data[i+2]=v;im.data[i+3]=255}g.putImageData(im,0,0);return c})();
const _ringLen=(Q,open)=>{const L=[0];for(let i=1;i<=Q.length-(open?1:0);i++){const p=Q[i-1],q=Q[i%Q.length];L.push(L[i-1]+Math.hypot(q[0]-p[0],q[1]-p[1]))}return L};
const _inkPath=(Q,L,from,len)=>{const tot=L[L.length-1],n=L.length-1;let started=false,head=null,dir=[1,0];fx.beginPath();
 const s0=from*tot,s1=s0+len;for(let i=0;i<n;i++){for(const off of [0,tot]){const a=L[i]+off,b=L[i+1]+off;if(b<s0||a>s1)continue;const p=Q[i],q=Q[(i+1)%Q.length],sl=b-a||1;
  const u0=Math.max(0,(s0-a)/sl),u1=Math.min(1,(s1-a)/sl),P0=[p[0]+(q[0]-p[0])*u0,p[1]+(q[1]-p[1])*u0],P1=[p[0]+(q[0]-p[0])*u1,p[1]+(q[1]-p[1])*u1];
  if(!started){fx.moveTo(...P0);started=true}fx.lineTo(...P1);head=P1;dir=[q[0]-p[0],q[1]-p[1]]}}return {head,dir}};
function _nib(x,y,sz){fx.save();fx.translate(x,y);fx.rotate(.62);const k=sz/50;fx.scale(k,k);
 fx.shadowColor='rgba(0,0,0,.28)';fx.shadowBlur=12;fx.shadowOffsetX=16;fx.shadowOffsetY=10;
 fx.fillStyle='#1b1d22';fx.beginPath();fx.roundRect(-13,-150,26,104,8);fx.fill();fx.shadowColor='transparent';
 fx.fillStyle='#8d1220';fx.fillRect(-13,-62,26,8);
 const g=fx.createLinearGradient(-11,0,11,0);g.addColorStop(0,'#8a6a2a');g.addColorStop(.5,'#e8c877');g.addColorStop(1,'#6e5320');fx.fillStyle=g;
 fx.beginPath();fx.moveTo(0,0);fx.lineTo(-11,-28);fx.lineTo(-9,-52);fx.lineTo(9,-52);fx.lineTo(11,-28);fx.closePath();fx.fill();
 fx.strokeStyle='#3a3b3f';fx.lineWidth=1.2;fx.beginPath();fx.moveTo(0,-1);fx.lineTo(0,-30);fx.stroke();fx.fillStyle='#3a3b3f';fx.beginPath();fx.arc(0,-31,2.6,0,7);fx.fill();
 fx.fillStyle='#b3121f';fx.beginPath();fx.arc(0,-1,2.2,0,7);fx.fill();fx.restore()}
const ACC2=()=>P.look?.acc2??'#ffd21e';const _stampC={};let _PFX=null;const INKB=()=>P.look?.ink_blend??'multiply',INKC=()=>P.look?.ink??'#c1121f';
const polyPath=Q=>{fx.beginPath();Q.forEach((p,i)=>i?fx.lineTo(...p):fx.moveTo(...p))};
// organic blob around c with mean radius r (periodic wobble, so no seam)
function blobPath(c,r,sd,amp){fx.beginPath();const N=90;for(let i=0;i<=N;i++){const th=i/N*2*Math.PI,k=1+amp*(.55*Math.sin(3*th+sd)+.3*Math.sin(7*th+sd*2.1)+.15*Math.sin(13*th+sd*.7));fx.lineTo(c[0]+Math.cos(th)*r*k,c[1]+Math.sin(th)*r*k)}fx.closePath()}
// glossy fill: deep centre, lighter rim (inner glow), clipped to the territory
function glossFill(R,col,al){fx.save();zpath(R);fx.clip('evenodd');fx.fillStyle=hex(mix(col,'#000000',.3),al);fx.fillRect(-200,-200,2320,1480);
 fx.lineJoin='round';const lc=mix(col,'#ffffff',.22);for(const [w,k] of [[70,.22],[40,.3],[18,.42]]){fx.strokeStyle=hex(lc,al*k);fx.lineWidth=w;zpath(R);fx.stroke()}fx.restore()}
// portrait with soft edges (so a portrait smaller than a big territory fades into the fill instead of showing a rectangle)
const FEA=new Map();function feathered(img){if(FEA.has(img))return FEA.get(img);const c=document.createElement('canvas');c.width=img.width;c.height=img.height;const g=c.getContext('2d');g.drawImage(img,0,0);
 g.globalCompositeOperation='destination-out';const W=img.width,H=img.height,f=.16;
 for(const [x0,y0,x1,y1,rx,ry,rw,rh] of [[0,0,W*f,0,0,0,W*f,H],[W,0,W*(1-f),0,W*(1-f),0,W*f,H],[0,0,0,H*f,0,0,W,H*f],[0,H,0,H*(1-f),0,H*(1-f),W,H*f]]){const gr=g.createLinearGradient(x0,y0,x1,y1);gr.addColorStop(0,'rgba(0,0,0,1)');gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.fillRect(rx,ry,rw,rh)}
 FEA.set(img,c);return c}
const farFrom=(R,c)=>{let m=0;for(const Q of R)for(const p of Q)m=Math.max(m,Math.hypot(p[0]-c[0],p[1]-c[1]));return m*1.25+30};
Object.assign(DRAW,{
gfill(s,T){const [a,b]=tw(s),rv=s.reveal??'spread',L=life(T,a,b,rv=='fade'?(s.dur??.6):.01,s.fout??.45);if(!L)return;
 const R=s.names.flatMap(zq),al=(s.alpha??.8)*amul(s,T),amp=rv=='grow'?0:(s.amp??.22);
 const layer=(col,uu,c,sd)=>{if(uu<=0)return;const far=farFrom(R,c);fx.save();if(uu<1){blobPath(c,far*uu,sd,amp);fx.clip()}glossFill(R,col,al);fx.restore();
  if(uu<1){fx.save();zpath(R);fx.clip('evenodd');fx.strokeStyle=hex(mix(col,'#ffffff',.6),al*.9*(1-uu*.6));fx.lineWidth=10;fx.shadowColor=mix(col,'#ffffff',.3);fx.shadowBlur=22;blobPath(c,far*uu,sd,amp);fx.stroke();fx.restore()}};
 const u=rv=='cut'||rv=='fade'?1:S5((T-a)/(s.dur??1.4)),c0=s.seed?proj(...s.seed,.03):ctr(R);
 fx.save();fx.globalAlpha=L.o*(rv=='fade'?L.i:1);layer(s.color,u,c0,s.sd??1.3);
 for(const tt of s.to?[].concat(s.to):[])if(T>tt.t){const k=S5((T-tt.t)/(tt.dur??1.4));layer(tt.color,k,tt.seed?proj(...tt.seed,.03):c0,(s.sd??1.3)+3.7)}
 const ea=S5((u-.55)/.45);if(s.edge!==null&&ea>0){fx.globalAlpha=L.o*ea;edgeStroke(R,s.edge??'#ffffff',s.ew??2.6,s.glow??12,s.dash)}
 for(const p of s.pulse??[]){const k=Math.sin(Math.PI*clamp((T-p)/.9));if(k>0){fx.globalAlpha=L.o*k;edgeStroke(R,'#ffffff',3.5,46,null)}}
 fx.restore()},
crack(s,T){const [a,b]=tw(s),L=life(T,a,b,.01,s.fout??.5);if(!L)return;const Q=plPts(lineOf(s)),D2=[];
 for(let i=1;i<Q.length;i++){const [x0,y0]=Q[i-1],[x1,y1]=Q[i],n=Math.max(1,Math.ceil(Math.hypot(x1-x0,y1-y0)/7));for(let j=0;j<n;j++)D2.push([x0+(x1-x0)*j/n,y0+(y1-y0)*j/n])}D2.push(Q[Q.length-1]);
 const amp=s.amp??4.5,J=D2.map((p,i)=>{const q=D2[Math.min(i+1,D2.length-1)],r=D2[Math.max(i-1,0)],dx=q[0]-r[0],dy=q[1]-r[1],l=Math.hypot(dx,dy)||1,o=amp*(nz(i*.83+(s.seed??0))+.45*nz(i*2.9+T*9));return [p[0]-dy/l*o,p[1]+dx/l*o]});
 const u=S5((T-a)/(s.draw??1.1)),P2=plCut(J,u),fl=.85+.15*nz(T*21),settle=1-.45*S5((T-a-(s.draw??1.1)-.4)/.8),gc=s.color??'#a9dcff';
 fx.save();fx.globalAlpha=L.o;fx.lineJoin='round';fx.lineCap='round';
 fx.strokeStyle=hex(gc,.5*fl*settle);fx.lineWidth=(s.w??3)*4.5;fx.shadowColor=gc;fx.shadowBlur=30;polyPath(P2);fx.stroke();
 fx.strokeStyle='#ffffff';fx.lineWidth=s.w??3;fx.shadowColor='#ffffff';fx.shadowBlur=12;polyPath(P2);fx.stroke();
 if(u>0&&u<1){const h=P2[P2.length-1],g=fx.createRadialGradient(h[0],h[1],0,h[0],h[1],34*fl);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.25,hex(gc,.8));g.addColorStop(1,hex(gc,0));fx.fillStyle=g;fx.shadowBlur=0;fx.beginPath();fx.arc(h[0],h[1],34,0,7);fx.fill()}
 fx.restore()},
// neon name. place: xy | lonlat(+off) | line [p0,p1] (+f, off = distance from the line). from:'big' starts large at screen centre.
ntext(s,T){const [a,b]=tw(s),L=life(T,a,b,.01,s.fout??.35);if(!L)return;const sz=s.size??64,str=s.text,col=s.fill??'#ffffff',gl=s.glow??'#ffe600',st=s.stagger??.05,pop=s.pop??'grow';
 let x,y,ang=0;if(s.line){const p=proj(...s.line[0],.05),q=proj(...s.line[1],.05),f=s.f??.5;ang=Math.atan2(q[1]-p[1],q[0]-p[0]);if(ang>Math.PI/2)ang-=Math.PI;if(ang<-Math.PI/2)ang+=Math.PI;
   const o=s.off??-48;x=p[0]+(q[0]-p[0])*f-Math.sin(ang)*o;y=p[1]+(q[1]-p[1])*f+Math.cos(ang)*o}
 else if(s.lonlat){const p=proj(...s.lonlat,.05),o=s.off??[0,0];x=p[0]+o[0];y=p[1]+o[1]}else [x,y]=s.xy;ang+=(s.rot??0)*Math.PI/180;
 let sc=1;if(s.from=='big'){const h=s.hold??.7,k=S5((T-a-h)/.7);x=960+(x-960)*k;y=540+(y-540)*k;ang*=k;sc=(s.big??2.6)+(1-(s.big??2.6))*k}
 fx.save();fx.translate(x,y);fx.rotate(ang);fx.scale(sc,sc);fx.globalAlpha=L.o;fx.font=`900 ${sz}px ${s.font??'M'}`;fx.letterSpacing='0px';fx.textBaseline='middle';fx.textAlign='center';
 const ls=sz*(s.ls??.06),ch=[...str],ws=ch.map(c=>fx.measureText(c).width),W=ws.reduce((p,q)=>p+q+ls,-ls);let cx=-W/2;
 ch.forEach((c,i)=>{const k=clamp((T-a-i*st)/.22);if(k>0){const e=obk(k,2.2),m=pop=='grow'?.35+.65*e:1+.9*(1-e);fx.save();fx.translate(cx+ws[i]/2,0);fx.scale(m,m);fx.globalAlpha=L.o*Math.min(1,k*2.5);
   if(s.stroke!==null){fx.lineJoin='round';fx.lineWidth=sz*.1;fx.strokeStyle='rgba(0,0,0,.55)';fx.strokeText(c,0,0)}
   fx.shadowColor=gl;fx.shadowBlur=sz*.45;fx.fillStyle=col;fx.fillText(c,0,0);fx.shadowBlur=sz*.18;fx.fillText(c,0,0);fx.restore()}cx+=ws[i]+ls});
 if(s.sub){const k=S5((T-a-ch.length*st-.1)/.35);fx.globalAlpha=L.o*k;fx.font=`800 ${s.ssize??38}px M`;fx.letterSpacing='4px';fx.shadowColor='rgba(0,0,0,.8)';fx.shadowBlur=10;fx.fillStyle=s.subColor??ACC2();fx.fillText(s.sub,0,sz*.5+(s.ssize??38)*.85)}
 fx.restore()},
// odometer: keys [[t,value],...]; the value rolls into each key over rd seconds ending at its t
roll(s,T){const [a,b]=tw(s),L=life(T,a,b,.3,.4);if(!L)return;const K=s.keys,rd=s.rd??.9;let v=K[0][1];
 for(let i=1;i<K.length;i++){const [t1,v1]=K[i];if(T>=t1)v=v1;else if(T>t1-rd){v=K[i-1][1]+(v1-K[i-1][1])*S5((T-t1+rd)/rd);break}else break}
 const sz=s.size??150,nd=String(Math.max(...K.map(k=>k[1]))).length,[x,y]=s.xy??[960,520],e=obk((T-a)/.45,1.4),pan=!!s.panel;
 fx.save();fx.font=`900 ${sz}px M`;fx.letterSpacing='0px';const dw=fx.measureText('0').width*1.02,W=dw*nd,h=sz*1.05;
 // REDRAWN date panel (user: dates in the upper-right corner, styled, never plain at the top centre):
 // glass plate with a gold edge, a small label, the odometer year and a timeline ruler that scrolls with the year
 let lw=0;if(pan&&s.label){fx.font=`800 ${s.lsize??36}px M`;fx.letterSpacing='5px';lw=fx.measureText(s.label).width}
 const pw=Math.max(W+90,lw+70),top=-h*.5-(s.label?62:14),bot=h*.5+48;
 if(pan){// small per-date variations (user: every date a little different): accent colour, entrance, slanted plate, label below
  const ac=s.accent??ACC2(),dropIn=s.enter=='drop',lb=s.lpos=='bottom',top2=lb?-h*.5-14:top,bot2=lb?bot+48:bot;
  fx.translate((s.right?x-pw/2:s.left?x+pw/2:x)+(dropIn?0:(1-e)*(s.left?-80:80)),y-(dropIn?(1-e)*70:0));if(s.skew)fx.transform(1,0,s.skew,1,0,0);fx.globalAlpha=L.o*clamp((T-a)/.3);
  fx.shadowColor='rgba(0,0,0,.55)';fx.shadowBlur=24;fx.fillStyle=s.plate??'rgba(10,12,17,.74)';fx.beginPath();fx.roundRect(-pw/2,top2,pw,bot2-top2,14);fx.fill();fx.shadowBlur=0;
  const sh=fx.createLinearGradient(0,top2,0,top2+(bot2-top2)*.5);sh.addColorStop(0,'rgba(255,255,255,.10)');sh.addColorStop(1,'rgba(255,255,255,0)');fx.fillStyle=sh;fx.beginPath();fx.roundRect(-pw/2,top2,pw,(bot2-top2)*.5,[14,14,0,0]);fx.fill();
  fx.strokeStyle=hex(ac,.6);fx.lineWidth=1.5;fx.beginPath();fx.roundRect(-pw/2,top2,pw,bot2-top2,14);fx.stroke();
  fx.fillStyle=ac;fx.shadowColor=ac;fx.shadowBlur=10;fx.beginPath();fx.roundRect(-pw/2,top2+12,6,bot2-top2-24,3);fx.fill();fx.shadowBlur=0;
  if(s.label){fx.font=`800 ${s.lsize??36}px M`;fx.letterSpacing='5px';fx.textAlign='center';fx.textBaseline='middle';fx.fillStyle=ac;fx.fillText(s.label,6,lb?bot+20:top+34)}
  const ry=h*.5+14,sp=s.tick??12,half=pw/2-22;fx.save();fx.beginPath();fx.rect(-half,ry-4,2*half,34);fx.clip();
  for(let yy=Math.floor(v)-Math.ceil(half/sp)-1;yy<=Math.floor(v)+Math.ceil(half/sp)+1;yy++){const xx=(yy-v)*sp,al=Math.max(0,1-Math.abs(xx)/half);const th=yy%10==0?24:yy%5==0?15:8;
   fx.strokeStyle=`rgba(255,255,255,${(al*.85).toFixed(3)})`;fx.lineWidth=yy%10==0?2.5:1.5;fx.beginPath();fx.moveTo(xx,ry+28-th);fx.lineTo(xx,ry+28);fx.stroke()}
  fx.restore();fx.fillStyle=ac;fx.beginPath();fx.moveTo(-7,ry-2);fx.lineTo(7,ry-2);fx.lineTo(0,ry+9);fx.closePath();fx.fill();fx.fillRect(-1,ry+6,2,24);
  fx.font=`900 ${sz}px M`;fx.letterSpacing='0px'}
 else{fx.translate(x,y);const sc=1.25-.25*e;fx.scale(sc,sc);fx.globalAlpha=L.o*clamp((T-a)/.2)}
 fx.textAlign='center';fx.textBaseline='middle';fx.save();fx.beginPath();if(pan)fx.rect(-W/2-20,-h*.5,W+40,h);else fx.rect(-W/2-30,-h*.62,W+60,h*1.24);fx.clip();
 const ga=fx.globalAlpha;for(let k=0;k<nd;k++){const base=10**k,dk=Math.floor(v/base+1e-9)%10,rem=v%base,frac=k==0?v-Math.floor(v+1e-9):(rem>base-1?rem-(base-1):0),cx=W/2-dw*(k+.5);
  for(const [d,oy] of [[dk,-frac*h],[(dk+1)%10,h-frac*h]]){if(Math.abs(oy)>h*1.1)continue;const al=1-Math.min(1,Math.abs(oy)/h)*.85;fx.globalAlpha=ga*al;
   fx.shadowColor=s.glow??(pan?hex(s.accent??ACC2(),.75):'rgba(255,255,255,.9)');fx.shadowBlur=sz*(pan?.22:.32);fx.fillStyle=s.color??'#ffffff';fx.fillText(String(d),cx,oy);fx.shadowColor='rgba(0,0,0,.5)';fx.shadowBlur=sz*.12;fx.fillText(String(d),cx,oy)}}
 fx.restore();if(s.sub){fx.globalAlpha=L.o*S5((T-a-.25)/.35);fx.font=`800 ${s.ssize??40}px M`;fx.letterSpacing='6px';fx.shadowColor='rgba(0,0,0,.85)';fx.shadowBlur=12;fx.fillStyle=s.subColor??ACC2();fx.fillText(s.sub,0,(pan?bot+(s.lpos=='bottom'?58:10):h*.62)+(s.ssize??40)*.7)}
 fx.restore()},
// REDRAWN plate (user liked the date panel): a glass plate wipes open from its accent bar, a small label,
// then each letter of the line rolls up odometer-style into place, with a timeline ruler sliding underneath.
plate(s,T){const [a,b]=tw(s),L=life(T,a,b,.3,s.fout??.4);if(!L)return;const [x,y]=s.xy??[960,860],sz=s.size??92,ac=s.accent??'#ff4655',st=s.stagger??.04,rd=s.rd??.42;
 fx.save();fx.font=`900 ${sz}px M`;fx.letterSpacing='0px';const ls=sz*.05,ch=[...s.text],ws=ch.map(c=>fx.measureText(c).width),W=ws.reduce((p,q)=>p+q+ls,-ls),h=sz*1.1;
 let lw=0;if(s.label){fx.font=`800 ${s.lsize??34}px M`;fx.letterSpacing='5px';lw=fx.measureText(s.label).width}
 const pw=Math.max(W+120,lw+90),top=-h*.5-(s.label?60:16),bot=h*.5+50,e=obk(clamp((T-a)/.45),1.4),wo=S5((T-a)/.42);
 fx.translate(x+(1-e)*(s.from??-70),y);if(s.skew)fx.transform(1,0,s.skew,1,0,0);fx.globalAlpha=L.o*clamp((T-a)/.25);
 const pl=-pw/2,cw=Math.max(8,pw*wo);fx.save();fx.beginPath();fx.rect(pl-30,top-40,cw+60,bot-top+80);fx.clip();
 fx.shadowColor='rgba(0,0,0,.55)';fx.shadowBlur=24;fx.fillStyle=s.plate??'rgba(10,12,17,.76)';fx.beginPath();fx.roundRect(pl,top,pw,bot-top,14);fx.fill();fx.shadowBlur=0;
 const sh=fx.createLinearGradient(0,top,0,top+(bot-top)*.5);sh.addColorStop(0,'rgba(255,255,255,.10)');sh.addColorStop(1,'rgba(255,255,255,0)');fx.fillStyle=sh;fx.beginPath();fx.roundRect(pl,top,pw,(bot-top)*.5,[14,14,0,0]);fx.fill();
 fx.strokeStyle=hex(ac,.6);fx.lineWidth=1.5;fx.beginPath();fx.roundRect(pl,top,pw,bot-top,14);fx.stroke();
 if(s.label){fx.font=`800 ${s.lsize??34}px M`;fx.letterSpacing='5px';fx.textAlign='center';fx.textBaseline='middle';fx.globalAlpha=L.o*S5((T-a-.2)/.3);fx.fillStyle=ac;fx.fillText(s.label,6,top+33);fx.globalAlpha=L.o}
 const ry=h*.5+12,sp=s.tick??12,half=pw/2-24,v=(s.travel??60)*(1-Math.exp(-(T-a)*2.2));fx.save();fx.beginPath();fx.rect(-half,ry-4,2*half,34);fx.clip();
 for(let yy=Math.floor(v)-Math.ceil(half/sp)-1;yy<=Math.floor(v)+Math.ceil(half/sp)+1;yy++){const xx=(yy-v)*sp,al=Math.max(0,1-Math.abs(xx)/half);const th=yy%10==0?24:yy%5==0?15:8;
  fx.strokeStyle=`rgba(255,255,255,${(al*.85).toFixed(3)})`;fx.lineWidth=yy%10==0?2.5:1.5;fx.beginPath();fx.moveTo(xx,ry+28-th);fx.lineTo(xx,ry+28);fx.stroke()}
 fx.restore();fx.fillStyle=ac;fx.beginPath();fx.moveTo(-7,ry-2);fx.lineTo(7,ry-2);fx.lineTo(0,ry+9);fx.closePath();fx.fill();fx.fillRect(-1,ry+6,2,24);fx.restore();
 fx.fillStyle=ac;fx.shadowColor=ac;fx.shadowBlur=10;fx.beginPath();fx.roundRect(pl,top+12,6,bot-top-24,3);fx.fill();fx.shadowBlur=0;
 fx.font=`900 ${sz}px M`;fx.letterSpacing='0px';fx.textAlign='center';fx.textBaseline='middle';fx.save();fx.beginPath();fx.rect(-W/2-20,-h*.5,W+40,h);fx.clip();
 const AZ='ABCDEFGHIJKLMNOPRSTUVWYZ',ga=fx.globalAlpha,N=s.steps??4;let cx=-W/2;
 ch.forEach((c,i)=>{const u=clamp((T-a-.25-i*st)/rd),x0=cx+ws[i]/2;cx+=ws[i]+ls;if(u<=0||c==' ')return;
  const seq=[];for(let k=0;k<N;k++)seq.push(AZ[Math.floor(Math.abs(nz(i*7.3+k*3.1+(s.seed??1)))*AZ.length)%AZ.length]);seq.push(c);
  const p=S5(u)*N,k0=Math.min(N,Math.floor(p)),fr=k0>=N?0:p-k0;
  for(const [g,oy] of [[seq[k0],-fr*h],[seq[Math.min(N,k0+1)],h-fr*h]]){if(oy>h*1.05||(fr==0&&oy>0))continue;fx.globalAlpha=ga*(1-Math.min(1,Math.abs(oy)/h)*.85);
   fx.shadowColor=s.glow??hex(ac,.7);fx.shadowBlur=sz*.2;fx.fillStyle=s.color??'#ffffff';fx.fillText(g,x0,oy);fx.shadowColor='rgba(0,0,0,.5)';fx.shadowBlur=sz*.1;fx.fillText(g,x0,oy)}});
 fx.restore();fx.restore()},
// BAR-WIPE line: an accent bar shoots across, then pulls away and leaves the line on a dark strip behind it;
// a small label lifts in above. Optional rot (along a border) and lonlat anchor. Exit: the strip folds back the other way.
bartext(s,T){const [a,b]=tw(s);if(T<a||T>b)return;let x,y;if(s.lonlat){const p=proj(...s.lonlat,.05);x=p[0]+(s.off??[0,0])[0];y=p[1]+(s.off??[0,0])[1]}else [x,y]=s.xy??[960,540];
 const sz=s.size??64,ac=s.accent??'#ff4655',pad=sz*.38;fx.save();fx.translate(x,y);if(s.rot)fx.rotate(s.rot*Math.PI/180);
 fx.font=`900 ${sz}px M`;fx.letterSpacing=`${Math.round(sz*.06)}px`;const W=fx.measureText(s.text).width,Wb=W+pad*2,h=sz*1.32,x0=-Wb/2,y0=-h/2;
 const g1=S5((T-a)/.26),g2=S5((T-a-.24)/.3),q=S5((T-(b-(s.fout??.35)))/(s.fout??.35)),dir=s.dir??1;
 const vis0=x0+Wb*(dir>0?0:1-g2),vis1=dir>0?x0+Wb*g2:x0+Wb,c0=vis0,c1=dir>0?vis1-(vis1-vis0)*q:vis1;const cl=dir>0?c0+(c1-c0)*0:c0+(c1-c0)*q;
 // revealed strip + text
 const r0=dir>0?x0:x0+Wb*(1-g2),r1=dir>0?x0+Wb*g2*(1-q):x0+Wb-(Wb*g2)*q;
 if(r1>r0+1){fx.save();fx.beginPath();fx.rect(r0,y0-4,r1-r0,h+8);fx.clip();
  fx.shadowColor='rgba(0,0,0,.5)';fx.shadowBlur=20;fx.fillStyle=s.plate??'rgba(10,12,17,.78)';fx.fillRect(x0,y0,Wb,h);fx.shadowBlur=0;
  fx.fillStyle=ac;fx.fillRect(x0,y0+h-5,Wb,5);
  fx.textAlign='center';fx.textBaseline='middle';fx.font=`900 ${sz}px M`;fx.fillStyle=s.color??'#ffffff';fx.shadowColor='rgba(0,0,0,.45)';fx.shadowBlur=8;fx.fillText(s.text,0,sz*.04);fx.restore()}
 // the bar
 const b0=dir>0?x0+Wb*g2:x0,b1=dir>0?x0+Wb*g1:x0+Wb*(1-g2)+(Wb*(g1-g2))*0;const bl=dir>0?b0:x0+Wb*(1-g1),br=dir>0?b1:x0+Wb*(1-g2);
 if(br>bl+.5&&g2<1){fx.fillStyle=ac;fx.shadowColor=ac;fx.shadowBlur=14;fx.fillRect(bl,y0,br-bl,h);fx.shadowBlur=0}
 if(s.label){const k=S5((T-a-.42)/.3)*(1-q);if(k>0){fx.globalAlpha=k;fx.font=`800 ${s.lsize??30}px M`;fx.letterSpacing='5px';fx.textAlign=s.lalign??'left';fx.textBaseline='bottom';
  fx.shadowColor='rgba(0,0,0,.85)';fx.shadowBlur=10;fx.fillStyle=s.lcolor??ac;fx.fillText(s.label,s.lalign=='center'?0:x0+2,y0-8+(1-k)*14);fx.globalAlpha=1}}
 fx.restore()},
// ================= RED INK identity (REDRAWN's own look): graphite paper map, red ink, paper cut-outs =================
// shared: arc-length walk along a projected ring
// folk: people panel - groups of figures pop in on their spoken word, each with a greeting in its own language;
// ev:[{t,g,i0,i1,style:'hollow'|'color',color}] turns figures hollow (the dead) or recolours them; notes:[{t,text,color}] lines under the grid
folk(s,T){const [a,b]=tw(s),L=life(T,a,b,.45,s.fout??.5);if(!L)return;const o=L.i*L.o,W=s.w??1640,H=s.h??600,cx=960,cy=s.y??560,x0=cx-W/2,y0=cy-H/2;
 fx.save();fx.globalAlpha=o*.86;fx.fillStyle='#15171b';fx.strokeStyle='rgba(230,225,214,.22)';fx.lineWidth=2;fx.beginPath();fx.roundRect(x0,y0,W,H,18);fx.fill();fx.stroke();fx.restore();
 if(s.title)mtext(s.title,cx,y0+62,s.tsize??54,{weight:900,ls:4,alpha:o*clamp((T-a-.15)/.35)});
 const G=s.groups,ng=G.length,colW=W/ng;
 G.forEach((g,gi)=>{const fs=g.fs??s.fsize??64,gx=x0+colW*(gi+.5),n=g.n,c=g.cols??Math.min(n,5),rows=Math.ceil(n/c),gw=c*fs*.72,gy=cy+(s.gy??10)-rows*fs*.5,t0=g.t??a;
  for(let i=0;i<n;i++){const r=Math.floor(i/c),k=i%c,x=gx-gw/2+fs*.72*(k+.5),y=gy+fs*(r+.5),u=clamp((T-t0-i*(g.step??.05))/.35);if(u<=0)continue;
   let col=g.color??'#ff3347',hol=0;for(const e of s.ev??[])if(e.g==gi&&i>=e.i0&&i<=e.i1){const v=clamp((T-e.t-(i-e.i0)*.08)/.5);if(v<=0)continue;if(e.style=='hollow')hol=v;else col=v<.5?col:e.color;if(e.style=='hollow'&&e.color&&v>=1)col=e.color}
   const sc=.6+.4*Math.min(1,u*1.25)-(u>.8?(u-.8)*.0:0);fx.save();fx.translate(x,y);fx.scale(sc,sc);fx.globalAlpha=o*u;fx.font=`${fs}px I`;fx.textAlign='center';fx.textBaseline='middle';
   const gl=(g.glyphs??['person','woman','man','elderly_woman','person'])[i%(g.glyphs?.length??5)];
   if(hol<1){fx.globalAlpha=o*u*(1-hol);fx.fillStyle=col;fx.shadowColor='rgba(0,0,0,.6)';fx.shadowBlur=8;fx.fillText(gl,0,0)}
   if(hol>0){fx.globalAlpha=o*u*hol;fx.shadowBlur=0;fx.lineWidth=2;fx.strokeStyle=col==g.color||!col?'rgba(230,225,214,.55)':col;fx.strokeText(gl,0,0)}
   fx.restore()}
  const ly=gy+rows*fs+34,la=clamp((T-t0-.2)/.4);if(g.label)mtext(g.label,gx,ly,g.lsize??38,{weight:800,ls:3,color:g.lcolor??'#ffffff',alpha:o*la});
  if(g.say){const sa=clamp((T-t0-.35)/.4),by=gy-48,sz=g.ssize??42;fx.save();fx.globalAlpha=o*sa;fx.font=`700 ${sz}px H`;const tw2=fx.measureText(g.say).width+36;
   fx.fillStyle='rgba(230,225,214,.95)';fx.beginPath();fx.roundRect(gx-tw2/2,by-sz*.72,tw2,sz*1.35,sz*.6);fx.fill();fx.beginPath();fx.moveTo(gx-10,by+sz*.6);fx.lineTo(gx+12,by+sz*.6);fx.lineTo(gx-4,by+sz*1.05);fx.fill();
   fx.fillStyle='#15171b';fx.textAlign='center';fx.textBaseline='middle';fx.fillText(g.say,gx,by+2);fx.restore()}});
 (s.notes??[]).forEach((nn,j)=>{const na=clamp((T-nn.t)/.4);if(na>0)mtext(nn.text,cx,y0+H-(s.notes.length-j)*52+8,nn.size??38,{weight:800,ls:2,color:nn.color??'#e6e1d6',alpha:o*na})})},
// inkline: a red pen draws a zone outline (or line path) live; ghostAt: it fades to a faint dashed scar that stays
inkline(s,T){const [a,b]=tw(s);if(T<a||T>b)return;const R=s.path?[s.path.map(([x,y])=>proj(x,y,.03))]:s.names.flatMap(zq);const rings=s.all?R:[R.reduce((p,q)=>q.length>p.length?q:p)];
 const u=clamp((T-a)/(s.draw??1.6)),e=u<1?u*u*(3-2*u)*.5+u*.5:1,fo=s.fout??.4,o=1-ss((T-b+fo)/fo),gh=s.ghostAt!=null?ss((T-s.ghostAt)/.7):0,col=s.color??INKC(),w=s.w??4.2;
 fx.save();fx.lineJoin='round';fx.lineCap='round';fx.globalCompositeOperation=s.blend??INKB();
 for(const Q of rings){const L=_ringLen(Q,!!s.path),tot=L[L.length-1],len=(s.path?tot-L[1]*0:tot)*e;
  const draw=(lw,al,dash)=>{fx.setLineDash(dash||[]);fx.globalAlpha=al*o;fx.lineWidth=lw;fx.strokeStyle=col;const r=_inkPath(Q,L,s.start??0,len);fx.stroke();return r};
  draw(w*2.6,.10*(1-gh*.6));if(P.look?.ink_glow){fx.shadowColor=s.color??INKC();fx.shadowBlur=P.look.ink_glow*(1-gh)}const r=draw(w*(1-gh*.45),(.95-.6*gh),gh>.5?[w*3,w*2.4]:(s.dash??null));fx.shadowBlur=0;
  if(u<1&&r.head&&s.nib!==false){fx.globalCompositeOperation='source-over';fx.setLineDash([]);fx.globalAlpha=o;_nib(r.head[0],r.head[1],s.nsize??46);fx.globalCompositeOperation=s.blend??INKB()}}
 fx.restore()},
// inkhatch: hand-ruled red hatching sweeps across a zone, over a light red wash
inkhatch(s,T){const [a,b]=tw(s);if(T<a||T>b)return;const R=s.names.flatMap(zq),bb=bbox(R.flat()),u=ss((T-a)/(s.dur??.8)),fo=s.fout??.4,o=1-ss((T-b+fo)/fo)*(s.keep?0:1),k=(s.alphaAt?amul(s.alphaAt,T):1);
 const col=s.color??INKC(),sp=s.sp??12,ang=(s.ang??-38)*Math.PI/180,ca=Math.cos(ang),sa=Math.sin(ang),cx=bb[0]+bb[2]/2,cy=bb[1]+bb[3]/2,rad=Math.hypot(bb[2],bb[3])/2+20,n=Math.ceil(2*rad/sp);
 fx.save();fx.globalCompositeOperation=INKB();zpath(R);fx.clip('evenodd');fx.globalAlpha=o*k;fx.fillStyle=hex(col,(s.wash??.16)*u);fx.fillRect(bb[0]-5,bb[1]-5,bb[2]+10,bb[3]+10);
 fx.strokeStyle=hex(col,s.alpha??.55);fx.lineWidth=s.lw??1.7;fx.lineCap='round';
 for(let i=0;i<n;i++){const f=i/n;if(f>u*1.02)break;const d=-rad+i*sp,x0=cx+d*sa*-1,y0=cy+d*ca,dl=rad*Math.min(1,(u*1.02-f)*8+.15);
  fx.beginPath();for(let t=-dl;t<=dl;t+=24){const j=Math.sin(i*1.7+t*.05)*1.2;fx.lineTo(x0+ca*t-sa*j,y0+sa*t+ca*j)}fx.stroke()}
 fx.restore()},
// ruler: a clear drafting ruler is laid along A->B, then a red ink arrow is drawn along its edge (distances)
ruler(s,T){const [a,b]=tw(s);if(T<a||T>b)return;const A=proj(...s.from,.03),B=proj(...s.to,.03),dx=B[0]-A[0],dy=B[1]-A[1],L=Math.hypot(dx,dy),ang=Math.atan2(dy,dx);
 const ri=S5((T-a)/.35),u=S5((T-a-(s.delay??.4))/(s.dur??1.2)),fo=s.fout??.35,o=1-ss((T-b+fo)/fo),dk=!!P.look?.dark,w=s.w??58,m=s.margin??70;
 fx.save();fx.globalAlpha=o;fx.translate(A[0],A[1]);fx.rotate(ang);fx.translate(0,-w*.5-14);fx.translate(0,(1-ri)*-40);fx.globalAlpha=o*ri;
 fx.shadowColor='rgba(0,0,0,.25)';fx.shadowBlur=10;fx.shadowOffsetY=6;fx.fillStyle=dk?'rgba(200,210,220,.14)':'rgba(255,255,255,.45)';fx.beginPath();fx.roundRect(-m,-w/2,L+2*m,w,6);fx.fill();fx.shadowColor='transparent';
 fx.strokeStyle=dk?'rgba(220,230,240,.5)':'rgba(40,44,50,.45)';fx.lineWidth=1.2;fx.stroke();const sp=s.tick??(L/20);
 for(let i=0,x=0;x<=L+.1;i++,x+=sp){const th=i%10==0?w*.55:i%5==0?w*.38:w*.22;fx.beginPath();fx.moveTo(x,w/2);fx.lineTo(x,w/2-th);fx.stroke()}
 fx.restore();if(u>0){fx.save();fx.globalAlpha=o;fx.globalCompositeOperation=INKB();fx.strokeStyle=INKC();fx.fillStyle=INKC();fx.lineCap='round';fx.lineWidth=s.lw??5;
  if(P.look?.ink_glow){fx.shadowColor=INKC();fx.shadowBlur=P.look.ink_glow}const ex=A[0]+dx*u,ey=A[1]+dy*u;fx.beginPath();fx.moveTo(A[0],A[1]);fx.lineTo(ex,ey);fx.stroke();
  fx.beginPath();fx.arc(A[0],A[1],8,0,7);fx.fill();fx.translate(ex,ey);fx.rotate(ang);fx.beginPath();fx.moveTo(6,0);fx.lineTo(-18,-11);fx.lineTo(-18,11);fx.closePath();fx.fill();fx.restore()}},
// inkcircle: a quick hand-drawn red loop around a place (1.15 turns, wobbly), like circling it on the map with a pen
inkcircle(s,T){const [a,b]=tw(s);if(T<a||T>b)return;const c=proj(...s.lonlat,.03),r=s.r??70,u=clamp((T-a)/(s.draw??.55)),fo=s.fout??.3,o=1-ss((T-b+fo)/fo),sd=s.seed??1;
 fx.save();fx.globalAlpha=o;fx.globalCompositeOperation=INKB();fx.strokeStyle=INKC();fx.lineCap='round';fx.lineWidth=s.lw??4.5;if(P.look?.ink_glow){fx.shadowColor=INKC();fx.shadowBlur=P.look.ink_glow}
 fx.beginPath();const N=80,tot=1.15*u;for(let i=0;i<=N*tot;i++){const t=i/N,th=-2.2+t*2*Math.PI,k=1+.06*Math.sin(3*th+sd)+.05*t,rx=r*1.25*k,ry=r*.85*k;i?fx.lineTo(c[0]+Math.cos(th)*rx,c[1]+Math.sin(th)*ry):fx.moveTo(c[0]+Math.cos(th)*rx,c[1]+Math.sin(th)*ry)}fx.stroke();fx.restore()},
// paper: the country as a paper cut-out: it lifts (shadow grows), slides by `off` [dlon,dlat] and lands; hatched in red ink, red edge
paper(s,T){const [a,b]=tw(s);if(T<a||T>b)return;const R=s.names.flatMap(zq),c0=s.at,mt=s.mt??a,mv=s.move??1.2,km=S5((T-mt)/mv);
 const p0=proj(c0[0],c0[1],.03),p1=proj(c0[0]+(s.off?.[0]??0),c0[1]+(s.off?.[1]??0),.03),dx=(p1[0]-p0[0])*km,dy=(p1[1]-p0[1])*km;
 const l=ss((T-(mt-.3))/.3)*(1-ss((T-(mt+mv-.05))/.35)),fi=ss((T-a)/(s.fin??.25)),fo=s.fout??.4,o=fi*(1-ss((T-b+fo)/fo)),bb=bbox(R.flat()),cx=bb[0]+bb[2]/2,cy=bb[1]+bb[3]/2;
 fx.save();fx.translate(cx+dx,cy+dy-l*10);fx.rotate((s.tilt??-1.5)*Math.PI/180*l);fx.scale(1+.035*l,1+.035*l);fx.translate(-cx,-cy);fx.globalAlpha=o;
 fx.shadowColor=`rgba(20,16,12,${.18+.22*l})`;fx.shadowBlur=6+30*l;fx.shadowOffsetX=3+14*l;fx.shadowOffsetY=4+22*l;zpath(R);fx.fillStyle=s.paper??(P.look?.paper_cut??'#f4f1ea');fx.fill('evenodd');fx.shadowColor='transparent';
 zpath(R);fx.clip('evenodd');fx.globalCompositeOperation=INKB();fx.fillStyle=hex(s.color??INKC(),s.wash??.14);fx.fillRect(bb[0]-5,bb[1]-5,bb[2]+10,bb[3]+10);
 const sp=s.sp??12,ang=-38*Math.PI/180,ca=Math.cos(ang),sa=Math.sin(ang),rad=Math.hypot(bb[2],bb[3])/2+20;fx.strokeStyle=hex(s.color??INKC(),.5);fx.lineWidth=1.7;
 for(let d=-rad,i=0;d<rad;d+=sp,i++){const x0=cx-d*sa,y0=cy+d*ca;fx.beginPath();for(let t=-rad;t<=rad;t+=24){const j=Math.sin(i*1.7+t*.05)*1.2;fx.lineTo(x0+ca*t-sa*j,y0+sa*t+ca*j)}fx.stroke()}
 fx.restore();fx.save();fx.translate(cx+dx,cy+dy-l*10);fx.rotate((s.tilt??-1.5)*Math.PI/180*l);fx.scale(1+.035*l,1+.035*l);fx.translate(-cx,-cy);fx.globalAlpha=o;
 fx.lineJoin='round';zpath(R);fx.strokeStyle=s.color??INKC();fx.lineWidth=s.w??3.6;fx.stroke();fx.restore()},
// inkstamp: a rubber stamp slams onto the paper (date / verdict), speckled ink, printed with multiply
inkstamp(s,T){const [a,b]=tw(s);if(T<a||T>b)return;const key=s.text+'|'+(s.size??96)+'|'+(s.sub??'');let C=_stampC[key];
 if(!C){C=document.createElement('canvas');const g=C.getContext('2d'),sz=s.size??96;g.font=`900 ${sz}px M`;g.letterSpacing=`${Math.round(sz*.06)}px`;const w=g.measureText(s.text).width,ssz=Math.round(sz*.3);
  C.width=Math.ceil(w+sz*.9);C.height=Math.ceil(sz*1.45+(s.sub?ssz*1.3:0));const W=C.width,H=C.height;g.font=`900 ${sz}px M`;g.letterSpacing=`${Math.round(sz*.06)}px`;
  g.strokeStyle='#000';g.lineWidth=sz*.07;g.strokeRect(sz*.12,sz*.12,W-sz*.24,H-sz*.24);g.lineWidth=sz*.025;g.strokeRect(sz*.24,sz*.24,W-sz*.48,H-sz*.48);
  g.fillStyle='#000';g.textAlign='center';g.textBaseline='middle';g.fillText(s.text,W/2,sz*.74+(s.sub?0:sz*.0));
  if(s.sub){g.font=`800 ${ssz}px M`;g.letterSpacing='6px';g.fillText(s.sub,W/2,sz*.74+sz*.62)}
  g.globalCompositeOperation='destination-out';let r=7;const rnd=()=>(r=(r*9301+49297)%233280)/233280;
  for(let i=0;i<W*H/55;i++){g.globalAlpha=.25+rnd()*.75;g.beginPath();g.arc(rnd()*W,rnd()*H,rnd()*rnd()*3.2+.4,0,7);g.fill()}
  g.globalCompositeOperation='source-in';g.globalAlpha=1;g.fillStyle=s.color??INKC();g.fillRect(0,0,W,H);_stampC[key]=C}
 const k=clamp((T-a)/.16),sc=1+(1-k)*1.3,fo=s.fout??.35,o=Math.min(1,k*1.6)*(1-ss((T-b+fo)/fo)),[x,y]=s.xy??[200,140];
 fx.save();fx.translate(x,y);fx.rotate((s.rot??-5)*Math.PI/180);fx.scale(sc,sc);fx.globalAlpha=o*(s.alpha??.92);fx.globalCompositeOperation=INKB();fx.drawImage(C,-C.width/2,-C.height/2);
 if(k<1){fx.globalCompositeOperation='source-over';fx.globalAlpha=(1-k)*.25;fx.fillStyle='#000';fx.fillRect(-C.width/2,-C.height/2,C.width,C.height)}fx.restore()},
// paperfx: the sheet itself - screen-space paper fibre (stays crisp at any zoom) and a soft desk-lamp light
paperfx(s,T){if(!_PFX){_PFX=document.createElement('canvas');_PFX.width=1920;_PFX.height=1080;const g=_PFX.getContext('2d'),im=g.createImageData(1920,1080);let r=11;const rnd=()=>(r=(r*9301+49297)%233280)/233280;
  for(let i=0;i<im.data.length;i+=4){const v=128+(rnd()-.5)*26;im.data[i]=im.data[i+1]=im.data[i+2]=v;im.data[i+3]=255}g.putImageData(im,0,0);
  for(let i=0;i<2600;i++){const x=rnd()*1920,y=rnd()*1080,l=8+rnd()*40,a=(rnd()-.5)*.9;g.strokeStyle=rnd()<.5?'rgba(255,255,255,.09)':'rgba(0,0,0,.08)';g.lineWidth=.6+rnd();g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+l*.5,y+(rnd()-.5)*6,x+l*Math.cos(a),y+l*Math.sin(a));g.stroke()}
  const bl=g.createImageData(1,1);}
 const dk=!!P.look?.dark;fx.save();fx.globalCompositeOperation='overlay';fx.globalAlpha=s.alpha??(dk?.22:.4);fx.drawImage(_PFX,0,0);
 // desk lamp: a soft warm light from the upper left + a plain vignette (smooth, no banding rings)
 const [lx,ly]=s.lamp??[420,140];fx.globalCompositeOperation='screen';fx.globalAlpha=1;let g=fx.createRadialGradient(lx,ly,0,lx,ly,1100);
 g.addColorStop(0,dk?'rgba(70,52,40,.35)':'rgba(255,242,220,.25)');g.addColorStop(1,'rgba(0,0,0,0)');fx.fillStyle=g;fx.fillRect(0,0,1920,1080);
 fx.globalCompositeOperation='source-over';g=fx.createRadialGradient(960,540,420,960,540,1250);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,dk?'rgba(0,0,0,.42)':'rgba(60,42,25,.3)');
 fx.fillStyle=g;fx.fillRect(0,0,1920,1080);fx.restore()},
// rcount: the REDRAWN counter - a small corner badge that ticks up every time a border is redrawn
rcount(s,T){const [a,b]=tw(s);if(T<a||T>b)return;let n=s.keys[0][1],tk=-9;for(const [t,v] of s.keys)if(T>=t){n=v;tk=t}const p=Math.exp(-(T-tk)*6),o=ss((T-a)/.4)*(1-ss((T-b+.4)/.4)),[x,y]=s.xy??[1860,1010];
 fx.save();fx.translate(x,y);fx.globalAlpha=o;fx.font='800 30px M';fx.letterSpacing='5px';const lw=fx.measureText('REDRAWN').width;fx.font='900 46px M';fx.letterSpacing='0px';const nw=fx.measureText('×'+n).width,W=lw+nw+60,H=62;
 fx.shadowColor='rgba(0,0,0,.35)';fx.shadowBlur=14;fx.fillStyle='rgba(16,17,20,.86)';fx.beginPath();fx.roundRect(-W,-H/2,W,H,10);fx.fill();fx.shadowBlur=0;
 fx.fillStyle='#c1121f';fx.fillRect(-W,-H/2+10,5,H-20);fx.textBaseline='middle';fx.textAlign='left';fx.font='800 30px M';fx.letterSpacing='5px';fx.fillStyle='#eae6dd';fx.fillText('REDRAWN',-W+22,2);
 fx.font='900 46px M';fx.letterSpacing='0px';fx.save();fx.translate(-nw/2-16,2);fx.scale(1+.45*p,1+.45*p);fx.fillStyle=p>.05?`rgb(255,${Math.round(255-200*p)},${Math.round(255-210*p)})`:'#ffffff';fx.textAlign='center';fx.fillText('×'+n,0,0);fx.restore();fx.restore()},
donut(s,T){const [a,b]=tw(s),L=life(T,a,b,.01,.35);if(!L)return;let x,y;if(s.lonlat){const p=proj(...s.lonlat,.05);x=p[0]+(s.off??[0,0])[0];y=p[1]+(s.off??[0,0])[1]}else [x,y]=s.xy;
 const r=s.r??78,e=obk((T-a)/.45,1.8),k=S5((T-a-.25)/(s.dur??1.1)),pc=s.pct*k;fx.save();fx.translate(x,y);fx.scale(e,e);fx.globalAlpha=L.o;
 fx.shadowColor='rgba(0,0,0,.6)';fx.shadowBlur=18;fx.fillStyle='rgba(10,12,16,.55)';fx.beginPath();fx.arc(0,0,r*.86,0,7);fx.fill();
 fx.lineWidth=r*.3;fx.strokeStyle='rgba(255,255,255,.95)';fx.beginPath();fx.arc(0,0,r,0,7);fx.stroke();fx.shadowBlur=0;
 fx.lineCap='round';fx.lineWidth=r*.17;fx.strokeStyle=s.color??'#35e85f';fx.shadowColor=s.color??'#35e85f';fx.shadowBlur=12;if(pc>.3){fx.beginPath();fx.arc(0,0,r,-Math.PI/2,-Math.PI/2+2*Math.PI*pc/100);fx.stroke()}
 mtext(Math.round(pc)+'%',0,2,r*.6,{color:s.numColor??'#ffe14d',weight:900});
 if(s.label){fx.font=`800 ${s.lsize??38}px M`;fx.letterSpacing='2px';const tw2=fx.measureText(s.label).width,ph=(s.lsize??38)*1.45,py=r+ph*.5+18;fx.shadowColor='rgba(0,0,0,.5)';fx.shadowBlur=10;fx.fillStyle='#f4f4f0';fx.beginPath();fx.roundRect(-tw2/2-22,py-ph/2,tw2+44,ph,ph/2);fx.fill();
  mtext(s.label,0,py+1,s.lsize??38,{color:'#15171b',weight:800,ls:2,shadow:'transparent'})}
 fx.restore()},
kb(s,T){const [a,b]=tw(s),L=life(T,a,b,s.fin??.55,s.fout??.6);if(!L)return;const img=PIMG[s.img],u=clamp((T-a)/(b-a)),e=u*.75+S5(u)*.25,r=s.r0.map((v,i)=>v+(s.r1[i]-v)*e);
 const sw=(r[2]-r[0])*img.width,sh=sw*1080/1920;fx.save();fx.globalAlpha=L.i*L.o;fx.filter=s.filter??'sepia(.18) contrast(1.06) saturate(.9)';fx.drawImage(img,r[0]*img.width,r[1]*img.height,sw,sh,0,0,1920,1080);fx.filter='none';
 const g=fx.createRadialGradient(960,540,300,960,540,1150);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(.6,'rgba(0,0,0,.08)');g.addColorStop(1,'rgba(0,0,0,.62)');fx.fillStyle=g;fx.fillRect(0,0,1920,1080);
 fx.globalAlpha=L.i*L.o*.07;fx.globalCompositeOperation='overlay';const ox=Math.floor(nz(T*7)*200+200),oy=Math.floor(nz(T*5+3)*200+200);for(let gx=-ox;gx<1920;gx+=256)for(let gy=-oy;gy<1080;gy+=256)fx.drawImage(GRAIN,gx,gy);fx.globalCompositeOperation='source-over';
 if(T<a+.3&&s.flash!==false){fx.globalAlpha=(1-(T-a)/.3)*.85;fx.fillStyle='#fff';fx.fillRect(0,0,1920,1080)}
 if(s.caption){const k=S5((T-a-.5)/.5)*L.o;fx.globalAlpha=k*L.i;const gb=fx.createLinearGradient(0,880,0,1080);gb.addColorStop(0,'rgba(0,0,0,0)');gb.addColorStop(1,'rgba(0,0,0,.72)');fx.fillStyle=gb;fx.fillRect(0,880,1920,200);fx.globalAlpha=k;fx.fillStyle=ACC2();fx.fillRect(90,958,6,64);mtext(s.caption,116,972,38,{align:'left',weight:800,ls:3});if(s.credit)mtext(s.credit,116,1012,36,{align:'left',weight:600,ls:2,color:'#d8d4c8'})}
 fx.restore()},
silo(s,T){const [a,b]=tw(s),L=life(T,a,b,.01,s.fout??.45);if(!L)return;const R=s.names.flatMap(zq),img=PIMG[s.img],bb=bbox(R.flat()),c=s.at?proj(...s.at,.03):ctr(R);
 const [cx,cy,cs]=s.crop??[.5,.3,.5],side=s.size??Math.max(bb[2],bb[3])*.9,scl=side/(cs*img.width),k=S5((T-a)/(s.rise??.9)),dy=(1-k)*bb[3]*1.1;
 // disc: for a thin or broken-up territory the face also shows in a round window over it (the window grows with the rise)
 const dr=(s.disc??0)*obk(k,1.6),clips=[()=>{zpath(R);fx.clip('evenodd')}];if(dr>1)clips.push(()=>{fx.beginPath();fx.arc(c[0],c[1],dr,0,7);fx.clip()});
 for(const cl of clips){fx.save();fx.globalAlpha=L.o;cl();fx.fillStyle=hex(s.color??'#1d2b5a',.85);fx.fillRect(Math.min(bb[0],c[0]-dr)-10,Math.min(bb[1],c[1]-dr)-10,Math.max(bb[2],2*dr)+bb[0]-Math.min(bb[0],c[0]-dr)+20,Math.max(bb[3],2*dr)+bb[1]-Math.min(bb[1],c[1]-dr)+20);
  fx.filter=s.filter??'saturate(.9) contrast(1.05)';fx.drawImage(feathered(img),c[0]-cx*img.width*scl,c[1]+dy-cy*img.height*scl,img.width*scl,img.height*scl);fx.filter='none';
  const g=fx.createLinearGradient(0,bb[1],0,bb[1]+bb[3]);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(.7,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,.45)');fx.fillStyle=g;fx.fillRect(bb[0],bb[1],bb[2],bb[3]);fx.restore()}
 fx.save();fx.globalAlpha=L.o*S5((T-a-.2)/.5);if(dr>1){fx.save();fx.beginPath();fx.rect(-400,-400,2720,1880);fx.arc(c[0],c[1],dr,0,7);fx.clip('evenodd')}edgeStroke(R,'#ffffff',2.8,14,null);if(dr>1)fx.restore();if(dr>1){fx.strokeStyle='#ffffff';fx.lineWidth=3;fx.shadowColor='#ffffff';fx.shadowBlur=14;fx.beginPath();fx.arc(c[0],c[1],dr,0,7);fx.stroke()}fx.restore()},
// ccard: calm documentary chapter card - light wide-tracked title, small gold part line, thin rule, slow tracking drift
ccard(s,T){const [a,b]=tw(s),L=life(T,a,b,s.fin??.9,s.fout??.8);if(!L)return;const u=clamp((T-a)/(b-a)),y=s.y??540,o=L.i*L.o;
 // corner: chapter tag in the lower-left glass plate, styled like the date panel (user: full card only at the start)
 if(s.corner){const x0=s.x??60,yb=s.yb??1010,ps=s.psize??36,ts=s.size??66,ss=s.ssize??36,e=obk((T-a)/.6,1.2),ac=s.accent??'#d8b765';
  const ls=(s.ls0??16)+((s.ls1??6)-(s.ls0??16))*S5(u*1.3);
  fx.save();fx.font=`300 ${ts}px M`;fx.letterSpacing=ls+'px';const w1=fx.measureText(s.text).width;fx.font=`600 ${ps}px M`;fx.letterSpacing='10px';const w2=fx.measureText(s.part).width;
  let w3=0;if(s.sub){fx.font=`500 ${ss}px M`;fx.letterSpacing='5px';w3=fx.measureText(s.sub).width}fx.restore();
  const pw=Math.max(w1,w2,w3)+86,ph=ps+ts+(s.sub?ss+30:0)+78,top=yb-ph;
  fx.save();fx.translate((1-e)*-90,0);fx.globalAlpha=o;fx.shadowColor='rgba(0,0,0,.55)';fx.shadowBlur=24;fx.fillStyle=s.plate??'rgba(10,12,17,.74)';fx.beginPath();fx.roundRect(x0,top,pw,ph,14);fx.fill();fx.shadowBlur=0;
  const sh=fx.createLinearGradient(0,top,0,top+ph*.5);sh.addColorStop(0,'rgba(255,255,255,.10)');sh.addColorStop(1,'rgba(255,255,255,0)');fx.fillStyle=sh;fx.beginPath();fx.roundRect(x0,top,pw,ph*.5,[14,14,0,0]);fx.fill();
  fx.strokeStyle=hex(ac,.6);fx.lineWidth=1.5;fx.beginPath();fx.roundRect(x0,top,pw,ph,14);fx.stroke();
  fx.fillStyle=ac;fx.shadowColor=ac;fx.shadowBlur=8;fx.beginPath();fx.roundRect(x0,top+12,6,ph-24,3);fx.fill();fx.shadowBlur=0;
  const tx=x0+40;let yy=top+30+ps*.5;fx.textAlign='left';fx.textBaseline='middle';
  fx.globalAlpha=o*S5((T-a-.15)/.6);fx.font=`600 ${ps}px M`;fx.letterSpacing='10px';fx.fillStyle=ac;fx.fillText(s.part,tx,yy);
  yy+=ps*.5+14+ts*.5;fx.globalAlpha=o*S5((T-a-.3)/.8);fx.font=`300 ${ts}px M`;fx.letterSpacing=ls+'px';fx.fillStyle='#ffffff';fx.shadowColor='rgba(0,0,0,.5)';fx.shadowBlur=10;fx.fillText(s.text,tx,yy);fx.shadowBlur=0;
  if(s.sub){yy+=ts*.5+14;const kl=S5((T-a-.5)/.9),lg=fx.createLinearGradient(tx,0,tx+pw-80,0);lg.addColorStop(0,hex(ac,1));lg.addColorStop(1,hex(ac,0));fx.globalAlpha=o*.9;fx.fillStyle=lg;fx.fillRect(tx,yy,(pw-80)*kl,2);
   yy+=16+ss*.5;fx.globalAlpha=o*S5((T-a-.8)/.8);fx.font=`500 ${ss}px M`;fx.letterSpacing='5px';fx.fillStyle='#d6d3cc';fx.fillText(s.sub,tx,yy)}
  fx.restore();return}
 fx.save();fx.globalAlpha=o*(s.dim??.55);const g=fx.createLinearGradient(0,y-260,0,y+260);g.addColorStop(0,'rgba(6,7,10,0)');g.addColorStop(.5,'rgba(6,7,10,.85)');g.addColorStop(1,'rgba(6,7,10,0)');fx.fillStyle=g;fx.fillRect(0,y-260,1920,520);fx.restore();
 const ts=s.size??88,ls=(s.ls0??26)+((s.ls1??14)-(s.ls0??26))*S5(u*1.15),rise=(1-S5((T-a)/1.2))*14;
 fx.save();fx.font=`300 ${ts}px M`;fx.letterSpacing=ls+'px';const tw2=fx.measureText(s.text).width;fx.restore();
 const kp=S5((T-a-.15)/.8);mtext(s.part,960,y-ts*.95+rise*.6,s.psize??36,{weight:600,color:s.pcolor??'#d8b765',ls:12,alpha:o*kp,shadow:'rgba(0,0,0,.5)'});
 mtext(s.text,960+ls*.5,y+rise,ts,{weight:300,ls:ls,alpha:o*S5((T-a-.3)/1.0),shadow:'rgba(0,0,0,.55)'});
 const kl=S5((T-a-.55)/1.1),hw=(tw2/2+30)*kl;fx.save();fx.globalAlpha=o*.85;const lg=fx.createLinearGradient(960-hw,0,960+hw,0);lg.addColorStop(0,'rgba(216,183,101,0)');lg.addColorStop(.5,'rgba(216,183,101,1)');lg.addColorStop(1,'rgba(216,183,101,0)');fx.fillStyle=lg;fx.fillRect(960-hw,y+ts*.72,2*hw,2);fx.restore();
 if(s.sub)mtext(s.sub,960,y+ts*1.25,s.ssize??36,{weight:500,color:'#d6d3cc',ls:6,alpha:o*S5((T-a-.9)/.8),shadow:'rgba(0,0,0,.5)'})},
scrawl(s,T){const [a,b]=tw(s),L=life(T,a,b,.01,.35);if(!L)return;const [x,y]=s.xy,sz=s.size??66,col=s.color??'#ffe14d',k=S5((T-a)/(s.write??.7));
 fx.save();fx.globalAlpha=L.o;fx.font=`700 ${sz}px H`;fx.letterSpacing='0px';const W=fx.measureText(s.text).width;fx.translate(x,y);fx.rotate((s.rot??-4)*Math.PI/180);
 fx.save();fx.beginPath();fx.rect(-20,-sz,(W+40)*k,sz*2);fx.clip();fx.textAlign='left';fx.textBaseline='middle';fx.shadowColor='rgba(0,0,0,.85)';fx.shadowBlur=12;fx.fillStyle=col;fx.fillText(s.text,0,0);fx.restore();fx.restore();
 if(s.to){const p0=s.from??[x+W*.5,y+sz*.55],p1=s.to,mid=[(p0[0]+p1[0])/2+(s.bend??60),(p0[1]+p1[1])/2-(s.bend??60)*.3],N=30,Q=[];for(let i=0;i<=N;i++){const t=i/N;Q.push([(1-t)**2*p0[0]+2*(1-t)*t*mid[0]+t*t*p1[0],(1-t)**2*p0[1]+2*(1-t)*t*mid[1]+t*t*p1[1]])}
  const ka=S5((T-a-(s.write??.7)*.6)/.55),P2=plCut(Q,ka);fx.save();fx.globalAlpha=L.o;fx.lineCap='round';fx.lineJoin='round';fx.strokeStyle=col;fx.lineWidth=5;fx.shadowColor='rgba(0,0,0,.8)';fx.shadowBlur=10;polyPath(P2);fx.stroke();
  if(ka>.97){const [qx,qy]=Q[N],[px,py]=Q[N-3],an=Math.atan2(qy-py,qx-px);fx.beginPath();fx.moveTo(qx-Math.cos(an-.5)*24,qy-Math.sin(an-.5)*24);fx.lineTo(qx,qy);fx.lineTo(qx-Math.cos(an+.5)*24,qy-Math.sin(an+.5)*24);fx.stroke()}fx.restore()}},
});

// ================= v5: REDRAWN cartoon layer (20 Dec 2026) =================
// The channel's OWN characters, not a copy of any reference channel:
//  RED     the mascot: a small mapmaker in a red beret and round glasses who carries a giant red marker (he "redraws" maps)
//  toon    any historical character from the same rig: skin, clothes, hat, beard, prop, mood, poses
//  skit    a full-screen cartoon scene played on "map paper": parchment with faint graticule + a simple set
//          (kremlin, taiga, harbour, treaty, mountains, plain), characters with talking mouths driven by the real
//          voice track (P.lip), blinks, breathing, gestures, comic speech bubbles in a handwritten font
//  mascot  RED pops into a corner of the map scene to react or ask a question, with a speech bubble
//  tpin    yellow teardrop map marker that drops in, small shadow, white label beside it
// Scene fields are documented above each function. Everything is deterministic in T.
Object.assign(DRAW,{
tpin(s,T){const [a,b]=tw(s),L=life(T,a,b,.35,.3);if(!L)return;const [x,y]=at(s),k=S5((T-a)/.35),r=(s.size??26),drop=(1-k)*-70,col=s.color??'#ffc61a';
 fx.save();fx.globalAlpha=L.o;fx.fillStyle='rgba(0,0,0,.32)';fx.beginPath();fx.ellipse(x,y+2,r*.55*k,r*.2*k,0,0,7);fx.fill();
 fx.translate(x,y+drop);fx.shadowColor='rgba(0,0,0,.45)';fx.shadowBlur=10;fx.shadowOffsetY=4;fx.fillStyle=col;fx.beginPath();
 fx.moveTo(0,0);fx.bezierCurveTo(-r*.35,-r*.9,-r,-r*1.25,-r,-r*1.9);fx.arc(0,-r*1.9,r,Math.PI,0);fx.bezierCurveTo(r,-r*1.25,r*.35,-r*.9,0,0);fx.fill();
 fx.shadowColor='transparent';fx.lineWidth=2.5;fx.strokeStyle='rgba(120,80,0,.55)';fx.stroke();fx.fillStyle='#fff';fx.beginPath();fx.arc(0,-r*1.9,r*.38,0,7);fx.fill();fx.restore();
 if(s.label){const sz=s.lsize??40,left=s.side=='left'||(x+r*1.5+mw(s.label,sz,800)>1880),lx=x+(left?-r*1.5:r*1.5),ly=y-r*1.7+drop;fx.save();fx.globalAlpha=L.o*k;fx.font=`800 ${sz}px M`;fx.textBaseline='middle';fx.textAlign=left?'right':'left';
  fx.lineJoin='round';fx.lineWidth=sz*.18;fx.strokeStyle='rgba(15,18,24,.8)';fx.strokeText(s.label,lx,ly);fx.fillStyle=s.lcolor??'#fff';fx.fillText(s.label,lx,ly);fx.restore()}},

// skit {t:[a,b], bg:'kremlin'|'taiga'|'harbour'|'treaty'|'mountains'|'plain', chars:[toon spec...], lines:[{who,t0,t1,text}],
//       caption:'MOSCOW, 1330s' (small label top-left), wipe:'right'|'left'}
skit(s,T){const [a,b]=s.t;if(T<a-.01||T>b+.01)return;const u=ss((T-a)/.4),v=ss((b-T)/.35),dir=s.wipe=='left'?-1:1;
 fx.save();const w=1920*Math.min(u,v),x0=dir>0?1920-w:0;fx.beginPath();fx.rect(x0,0,w,1080);fx.clip();
 const par=(1-Math.min(u,v))*160*dir;fx.translate(par,0);
 TOON.bg(s.bg,T-a,s);
 const who=TOON.speaking(s,T);
 const chars=s.chars.map(TOON.cast);
 for(const c of chars)TOON.draw(c,T,a,who===c.id,s);
 for(const l of s.lines??[])if(T>=l.t0-.05&&T<=l.t1+.25)TOON.bubble({chars},l,T);
 if(s.caption){fx.font='700 34px M';const tw_=fx.measureText(s.caption).width;fx.fillStyle='rgba(43,33,24,.86)';TOON.rr(48,44,tw_+44,58,12);fx.fill();fx.fillStyle='#f6ecd2';fx.textBaseline='middle';fx.fillText(s.caption,70,74)}
 fx.restore();
 // the edge of the wipe: a soft shadow line so it reads as a page sliding over the map
 if(Math.min(u,v)<1){const ex=dir>0?1920-w:w;fx.save();const g=fx.createLinearGradient(ex-30*dir,0,ex,0);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,.35)');fx.fillStyle=g;fx.fillRect(Math.min(ex,ex-30*dir),0,30,1080);fx.restore()}},

// mascot {t:[a,b], corner:'left'|'right', k:1, pose:'wave'|'point'|'shrug'|'shock'|'marker', text:'Wait. That is ONE country?',
//         speak:[t0,t1] (mouth follows the voice track then), poses:[[t,pose],...] (pose changes over time, no re-entry)}
mascot(s,T){const [a,b]=s.t;if(T<a||T>b)return;const inn=back((T-a)/.55),out=ss((T-b+.4)/.4),left=s.corner!='right',k=s.k??.95;
 const x=left?250:1670,y=1080+40+(1-inn)*520+out*560;
 const c=TOON.cast({id:'RED',x,y,k,flip:!left,pose:s.poses?(s.poses.filter(p=>p[0]<=T).pop()||s.poses[0])[1]:(s.pose??'wave'),mood:s.mood??'happy'});
 fx.save();fx.globalAlpha=1;
 // soft dark halo so he reads over any map
 const g=fx.createRadialGradient(x,y-260*k,40,x,y-260*k,420*k);g.addColorStop(0,'rgba(0,0,0,.28)');g.addColorStop(1,'rgba(0,0,0,0)');fx.fillStyle=g;fx.fillRect(x-460*k,y-720*k,920*k,720*k);
 const talking=s.speak&&T>=s.speak[0]&&T<=s.speak[1];
 TOON.draw(c,T,a,talking,{lines:[]});
 if(s.text&&T>a+.35&&T<b-.2){TOON.bubble({chars:[c]},{who:'RED',t0:a+.35,t1:b-.2,text:s.text},T)}
 fx.restore()},
});

// ---------------- the cartoon rig ----------------
const TOON=(()=>{
 const INK='#2b2118';
 const rr=(x,y,w,h,r)=>{fx.beginPath();fx.moveTo(x+r,y);fx.arcTo(x+w,y,x+w,y+h,r);fx.arcTo(x+w,y+h,x,y+h,r);fx.arcTo(x,y+h,x,y,r);fx.arcTo(x,y,x+w,y,r);fx.closePath()};
 const fo=(fill,lw=5)=>{fx.fillStyle=fill;fx.fill();fx.lineWidth=lw;fx.strokeStyle=INK;fx.lineJoin='round';fx.stroke()};
 const circ=(x,y,r)=>{fx.beginPath();fx.arc(x,y,r,0,Math.PI*2)};
 const hsh=str=>{let h=7;for(const ch of str)h=(h*31+ch.charCodeAt(0))%9973;return h};
 // mouth openness 0..1 from the real voice (P.lip: {fps, v:[0..9]}), so lips move with the words
 const lipAt=T=>{const L=P.lip;if(!L)return .5+.5*Math.sin(T*21)*Math.sin(T*7.3);const i=Math.round(T*L.fps);return (L.v[i]??0)/9};
 const speaking=(s,T)=>{for(const l of s.lines??[])if(T>=l.t0&&T<=l.t1)return l.who;return null};
 const RED=Object.freeze({skin:'#f3c6a0',body:'#1f3b63',body2:'#e8dcc0',legs:'#3a2c22',hat:'beret',hatCol:'#d62f2a',hair:'#5a3a22',glasses:true,prop:'marker',scarf:'#d62f2a'});
 // ---- the cast: every recurring character's look is fixed HERE and only here ----
 // A scene names a character by id and may set only: x, y, k, flip, mood, pose, poses, enter, at.
 // Colours, clothes, hat, hair, beard and prop always come from this table, so a character looks
 // the same in every scene and every video. New characters are added here, never inside a project.
 // voice = the Kokoro voice the character always speaks with.
 const CAST=Object.freeze({
  RED:     Object.assign({voice:'am_puck'},RED),
  IVAN:    {voice:'bm_george', skin:'#f0c39c',body:'#a82a2a',body2:'#e0b23c',legs:'#3a2c22',robe:true,belt:'#e0b23c',hat:'fur_crown',hatCol:'#e0b23c',hair:'#6b4426',beard:'full',beardCol:'#6b4426',prop:'bag'},
  BOYAR:   {voice:'bm_lewis',  skin:'#efc29a',body:'#6a3c8c',body2:'#e0b23c',legs:'#2e2420',hat:'boyar',hatCol:'#4a3226',hair:'#3a2a20',beard:'full',beardCol:'#3a2a20'},
  COSSACK: {voice:'am_michael',skin:'#e9b88f',body:'#2f5a3c',body2:'#d8c49a',legs:'#2a2a2a',belt:'#a82a2a',hat:'papakha',hatCol:'#2b2118',hair:'#2b2118',moustache:true,prop:'spear'},
  HUNTER:  {voice:'am_echo',   skin:'#d9a478',body:'#8a6a48',body2:'#e8dcc0',legs:'#5a4630',robe:true,hat:'hood',hatCol:'#8a6a48',hair:'#1f1a16',prop:'sable'},
  PETER:   {voice:'bm_fable',  skin:'#f1c6a0',body:'#2e5e3a',body2:'#c9a24a',legs:'#2a2a2a',belt:'#a82a2a',hat:'tricorn',hatCol:'#1f1a16',hair:'#3a2a20',moustache:true,prop:'telescope'},
  ADMIRAL: {voice:'bm_daniel', skin:'#f0c39c',body:'#1d2f52',body2:'#e0b23c',legs:'#f1ece0',hat:'bicorne',hatCol:'#1f1a16',hair:'#cfcac0',beard:'mutton',beardCol:'#cfcac0'},
  STOECKL: {voice:'bm_george', skin:'#f0c6a2',body:'#26262b',body2:'#f4f0e6',legs:'#26262b',hat:'tophat',hatCol:'#1d1d22',hair:'#7a6a5a',beard:'mutton',beardCol:'#7a6a5a',prop:'scroll'},
  SEWARD:  {voice:'am_adam',   skin:'#f2c9a6',body:'#4a4038',body2:'#f4f0e6',legs:'#3a332c',hair:'#d8d2c6',prop:'paper'},
  BRIT:    {voice:'bm_lewis',  skin:'#f4cdb0',body:'#b8322c',body2:'#f1ece0',legs:'#f1ece0',belt:'#f1ece0',hat:'pith',hatCol:'#efe6d0',hair:'#b07a44',moustache:true,prop:'telescope'},
  RUSS:    {voice:'am_onyx',   skin:'#efc29a',body:'#efece4',body2:'#c9a24a',legs:'#2a2a2a',belt:'#c9a24a',hat:'cap',hatCol:'#1f1a16',hair:'#3a2a20',beard:'full',beardCol:'#3a2a20'},
  MONGOL:  {voice:'am_onyx',   skin:'#d9a478',body:'#7a2e22',body2:'#e0b23c',legs:'#3a2c22',robe:true,belt:'#e0b23c',hat:'papakha',hatCol:'#5a3a22',hair:'#1f1a16',moustache:true,prop:'spear'},
  KHAN:    {voice:'bm_george', skin:'#d9a478',body:'#1f4e7a',body2:'#e0b23c',legs:'#2a2a2a',robe:true,belt:'#e0b23c',hat:'papakha',hatCol:'#c9a24a',hair:'#1f1a16',moustache:true},
  // Kaliningrad video (21 Dec 2026)
  KNIGHT:  {voice:'bm_george', skin:'#f0c39c',body:'#f1ece0',body2:'#1f1a16',legs:'#6f7378',robe:true,belt:'#1f1a16',hat:'helmet',hatCol:'#9aa0a6',hair:'#6b4426',beard:'full',beardCol:'#6b4426',prop:'spear'},
  MONK:    {voice:'bm_lewis',  skin:'#efc29a',body:'#7a5a3a',body2:'#e8dcc0',legs:'#5a4630',robe:true,belt:'#e8dcc0',hat:'hood',hatCol:'#7a5a3a',hair:'#3a2a20',prop:'scroll'},
  FRED:    {voice:'bm_daniel', skin:'#f2c9a6',body:'#a82a2a',body2:'#f4f0e6',legs:'#f1ece0',robe:true,belt:'#e0b23c',hat:'crown',hatCol:'#e0b23c',hair:'#4a3226',moustache:true},
  CLERK:   {voice:'am_michael',skin:'#f0c6a2',body:'#1d2f52',body2:'#f4f0e6',legs:'#26262b',hat:'tricorn',hatCol:'#1f1a16',hair:'#e8e2d6',prop:'quill'},
  KANT:    {voice:'bm_fable',  skin:'#f2cdb0',body:'#6b5a44',body2:'#f4f0e6',legs:'#3a332c',hat:'tricorn',hatCol:'#26262b',hair:'#ece8df',prop:'quill'},
  OFFICER: {voice:'am_onyx',   skin:'#efc29a',body:'#2e5e3a',body2:'#a82a2a',legs:'#f1ece0',belt:'#e0b23c',hat:'tricorn',hatCol:'#1f1a16',hair:'#ece8df',moustache:true,prop:'scroll'},
  COMRADE: {voice:'am_onyx',   skin:'#efc29a',body:'#5a6148',body2:'#a82a2a',legs:'#3a3d30',belt:'#3a2c22',hat:'cap',hatCol:'#4a5040',hair:'#2b2118',prop:'scroll'},
  BOSS:    {voice:'bm_george', skin:'#f0c39c',body:'#6e6e72',body2:'#f4f0e6',legs:'#4a4a4e',hat:'cap',hatCol:'#3a3a3e',hair:'#9a948a',moustache:true,prop:'scroll'},
  GUARD:   {voice:'am_echo',   skin:'#e9b88f',body:'#3f5a3a',body2:'#e0b23c',legs:'#2e3a2a',belt:'#1f1a16',hat:'cap',hatCol:'#2e3a2a',hair:'#3a2a20',prop:'scroll'},
  TRAVELLER:{voice:'am_adam',  skin:'#f1c6a0',body:'#2f6fa8',body2:'#e8dcc0',legs:'#2a2f3a',hair:'#6b4426',prop:'bag'},
 });
 const SCENE_KEYS=['id','x','y','k','flip','mood','pose','poses','enter','at'];
 // build the character a scene asked for: the cast look plus the scene's placement/acting only
 function cast(c0){const base=CAST[c0.id];if(!base){if(typeof console!=='undefined')console.warn('not in CAST: '+c0.id);return c0}
  const c=Object.assign({},base);for(const k of SCENE_KEYS)if(c0[k]!==undefined)c[k]=c0[k];return c}
 // pose -> [left arm angle, right arm angle] in radians from straight down (positive = forward/up toward facing side)
 const POSES={none:[.18,.18],wave:[.2,2.6],point:[.25,1.75],shrug:[1.15,1.15],raise:[.2,2.9],hold:[.2,1.0],shock:[2.5,2.5],marker:[.2,1.25],arms:[.7,.7],write:[.2,1.4]};
 function poseAt(c,T,a){let p=c.pose??'hold';for(const e of c.poses??[])if(T>=e.t)p=e.pose;return POSES[p]??POSES.none}
 function hat(c,R){const h=c.hat,col=c.hatCol??'#6b3a2a';fx.save();
  if(h=='beret'){fx.beginPath();fx.ellipse(-R*.12,-R*.78,R*1.05,R*.42,-.12,0,Math.PI*2);fo(col);circ(-R*.05,-R*1.18,R*.1);fo(col,4)}
  else if(h=='crown'){fx.beginPath();fx.moveTo(-R*.8,-R*.55);fx.lineTo(-R*.85,-R*1.35);fx.lineTo(-R*.42,-R*.95);fx.lineTo(0,-R*1.5);fx.lineTo(R*.42,-R*.95);fx.lineTo(R*.85,-R*1.35);fx.lineTo(R*.8,-R*.55);fx.closePath();fo('#f2c230');circ(0,-R*1.05,R*.13);fo('#d62f2a',3)}
  else if(h=='cap_of_monomakh'||h=='fur_crown'){fx.beginPath();fx.ellipse(0,-R*.62,R*.95,R*.3,0,0,Math.PI*2);fo('#5a3d2b');fx.beginPath();fx.moveTo(-R*.78,-R*.7);fx.quadraticCurveTo(0,-R*1.75,R*.78,-R*.7);fx.closePath();fo('#e0b43a');fx.beginPath();fx.moveTo(0,-R*1.45);fx.lineTo(0,-R*1.8);fx.moveTo(-R*.14,-R*1.66);fx.lineTo(R*.14,-R*1.66);fx.lineWidth=6;fx.strokeStyle=INK;fx.stroke()}
  else if(h=='boyar'){rr(-R*.72,-R*1.75,R*1.44,R*1.15,R*.25);fo('#4a3426');fx.beginPath();fx.ellipse(0,-R*.62,R*.95,R*.22,0,0,Math.PI*2);fo('#6b4b36')}
  else if(h=='ushanka'||h=='papakha'){rr(-R*.9,-R*1.3,R*1.8,R*.75,R*.3);fo(h=='papakha'?'#2c2c2c':'#6b4b36');if(h=='ushanka'){rr(-R*1.02,-R*.7,R*.4,R*.75,R*.15);fo('#6b4b36');rr(R*.62,-R*.7,R*.4,R*.75,R*.15);fo('#6b4b36')}}
  else if(h=='hood'){fx.beginPath();fx.arc(0,-R*.05,R*1.22,Math.PI*1.02,Math.PI*1.98);fx.lineTo(R*1.18,R*.4);fx.lineTo(R*.95,R*.4);fx.arc(0,-R*.05,R*.98,Math.PI*1.98,Math.PI*1.02,true);fx.lineTo(-R*1.18,R*.4);fx.closePath();fo('#8a6a4a');fx.lineWidth=R*.12;fx.strokeStyle='#e9e0cf';fx.setLineDash([R*.08,R*.08]);fx.beginPath();fx.arc(0,-R*.05,R*1.1,Math.PI*1.05,Math.PI*1.95);fx.stroke();fx.setLineDash([])}
  else if(h=='tricorn'){fx.beginPath();fx.moveTo(-R*1.15,-R*.62);fx.quadraticCurveTo(0,-R*1.75,R*1.15,-R*.62);fx.quadraticCurveTo(0,-R*.85,-R*1.15,-R*.62);fo('#1d1d22');fx.beginPath();fx.moveTo(-R*1.0,-R*.68);fx.quadraticCurveTo(0,-R*1.55,R*1.0,-R*.68);fx.lineWidth=4;fx.strokeStyle='#d8b54a';fx.stroke()}
  else if(h=='bicorne'){fx.beginPath();fx.moveTo(-R*1.35,-R*.7);fx.quadraticCurveTo(0,-R*1.9,R*1.35,-R*.7);fx.quadraticCurveTo(0,-R*.95,-R*1.35,-R*.7);fo('#1d1d22');circ(0,-R*1.08,R*.14);fo('#d62f2a',3)}
  else if(h=='tophat'){rr(-R*.62,-R*1.95,R*1.24,R*1.25,R*.08);fo('#1d1d22');fx.beginPath();fx.ellipse(0,-R*.68,R*1.0,R*.2,0,0,Math.PI*2);fo('#1d1d22');fx.fillStyle='#7a2a2a';fx.fillRect(-R*.6,-R*.95,R*1.2,R*.16)}
  else if(h=='pith'){fx.beginPath();fx.ellipse(0,-R*.62,R*1.25,R*.26,0,0,Math.PI*2);fo('#e9dcb8');fx.beginPath();fx.arc(0,-R*.68,R*.82,Math.PI,0);fx.closePath();fo('#e9dcb8');fx.fillStyle='#9c7c4c';fx.fillRect(-R*.8,-R*.78,R*1.6,R*.1)}
  else if(h=='cap'){fx.beginPath();fx.ellipse(0,-R*.9,R*.95,R*.38,0,0,Math.PI*2);fo('#3b4b2e');rr(-R*.75,-R*.85,R*1.5,R*.32,R*.1);fo('#3b4b2e');fx.beginPath();fx.ellipse(R*.25,-R*.52,R*.6,R*.14,0,0,Math.PI);fo('#1d1d22',4);circ(0,-R*.72,R*.1);fo('#d62f2a',3)}
  else if(h=='helmet'){fx.beginPath();fx.arc(0,-R*.35,R*1.0,Math.PI,0);fx.lineTo(R*.15,-R*1.6);fx.closePath();fo('#9aa3ad')}
  fx.restore()}
 function beard(c,R){if(!c.beard)return;const col=c.beardCol??c.hair??'#5a3a22';fx.beginPath();
  if(c.beard=='full'){fx.moveTo(-R*.82,R*.05);fx.quadraticCurveTo(-R*.8,R*1.55,0,R*1.65);fx.quadraticCurveTo(R*.8,R*1.55,R*.82,R*.05);fx.quadraticCurveTo(R*.4,R*.55,0,R*.5);fx.quadraticCurveTo(-R*.4,R*.55,-R*.82,R*.05)}
  else if(c.beard=='goatee'){fx.moveTo(-R*.28,R*.6);fx.quadraticCurveTo(0,R*1.25,R*.28,R*.6);fx.closePath()}
  else if(c.beard=='mutton'){fx.moveTo(-R*.95,-R*.1);fx.quadraticCurveTo(-R*.95,R*.85,-R*.35,R*.75);fx.lineTo(-R*.55,R*.1);fx.closePath();fx.moveTo(R*.95,-R*.1);fx.quadraticCurveTo(R*.95,R*.85,R*.35,R*.75);fx.lineTo(R*.55,R*.1);fx.closePath()}
  fo(col,4)}
 function face(c,T,talking,R){const mood=c.mood??'happy',h=hsh(c.id??'x');
  // eyes + blink (each character on its own rhythm)
  const bp=3.1+(h%9)*.21,bt=(T+h*.37)%bp,blink=bt<.12?1-Math.abs(bt-.06)/.06:0,ey=-R*.12,ex=R*.36;
  const look=c.flip?-1:1;
  for(const sx of [-1,1]){fx.save();fx.translate(sx*ex+look*R*.05,ey);fx.scale(1,1-blink*.92);circ(0,0,R*.11);fx.fillStyle=INK;fx.fill();circ(R*.035,-R*.04,R*.035);fx.fillStyle='#fff';fx.fill();fx.restore()}
  if(c.glasses){fx.lineWidth=5;fx.strokeStyle=INK;for(const sx of [-1,1]){circ(sx*ex,ey,R*.27);fx.stroke()}fx.beginPath();fx.moveTo(-ex+R*.27,ey);fx.lineTo(ex-R*.27,ey);fx.stroke()}
  // brows by mood
  const bro={happy:[.05,-.05],smug:[.18,-.18],angry:[-.35,.35],shock:[.25,-.25],sad:[.35,-.35],sly:[-.15,.3]}[mood]??[0,0];
  fx.lineWidth=R*.09;fx.lineCap='round';fx.strokeStyle=c.browCol??INK;const by=ey-R*(c.glasses?.4:.3)-(mood=='shock'?R*.1:0);
  for(const sx of [-1,1]){const tilt=sx<0?bro[0]:bro[1];fx.beginPath();fx.moveTo(sx*ex-R*.18,by+tilt*R*.25*-sx);fx.lineTo(sx*ex+R*.18,by-tilt*R*.25*-sx);fx.stroke()}
  if(c.moustache){fx.beginPath();fx.moveTo(-R*.42,R*.38);fx.quadraticCurveTo(-R*.2,R*.18,0,R*.3);fx.quadraticCurveTo(R*.2,R*.18,R*.42,R*.38);fx.quadraticCurveTo(R*.2,R*.36,0,R*.36);fx.quadraticCurveTo(-R*.2,R*.36,-R*.42,R*.38);fo(c.beardCol??c.hair??INK,3)}
  // mouth: voice-driven when talking, otherwise the mood's resting shape
  const my=R*.48;let open=talking?Math.max(.08,lipAt(T)):0;
  if(open>.05){const w=R*(.26+.1*open),hgt=R*(.08+.34*open);fx.beginPath();fx.ellipse(0,my,w,hgt,0,0,Math.PI*2);fx.fillStyle='#5b1f1f';fx.fill();fx.lineWidth=4;fx.strokeStyle=INK;fx.stroke();
   fx.save();fx.clip();fx.beginPath();fx.ellipse(0,my+hgt*.9,w*.7,hgt*.55,0,0,Math.PI*2);fx.fillStyle='#e07a74';fx.fill();fx.restore()}
  else{fx.beginPath();fx.lineWidth=5;fx.strokeStyle=INK;
   if(mood=='shock'){circ(0,my,R*.12);fx.fillStyle='#5b1f1f';fx.fill();fx.stroke()}
   else if(mood=='angry'||mood=='sad'){fx.moveTo(-R*.22,my+R*.06);fx.quadraticCurveTo(0,my-R*.1,R*.22,my+R*.06);fx.stroke()}
   else if(mood=='smug'||mood=='sly'){fx.moveTo(-R*.2,my);fx.quadraticCurveTo(R*.05,my+R*.12,R*.26,my-R*.08);fx.stroke()}
   else{fx.moveTo(-R*.24,my-R*.02);fx.quadraticCurveTo(0,my+R*.18,R*.24,my-R*.02);fx.stroke()}}
  // cheeks
  fx.globalAlpha*=.35;for(const sx of [-1,1]){circ(sx*R*.55,R*.28,R*.13);fx.fillStyle='#e0605a';fx.fill()}fx.globalAlpha/=.35}
 function arm(sx,ang,len,col,hand,R){fx.save();fx.rotate(-sx*ang);fx.lineCap='round';fx.lineWidth=R*.34+8;fx.strokeStyle=INK;fx.beginPath();fx.moveTo(0,0);fx.lineTo(0,len);fx.stroke();fx.lineWidth=R*.34;fx.strokeStyle=col;fx.stroke();
  circ(0,len+R*.06,R*.17);fo(hand,4);fx.restore()}
 function prop(c,R,len){const p=c.prop;if(!p)return;fx.save();fx.translate(0,len+R*.06);
  if(p=='marker'){fx.rotate(-.35);rr(-R*.16,-R*1.15,R*.32,R*1.3,R*.12);fo('#d62f2a');rr(-R*.17,-R*1.32,R*.34,R*.3,R*.08);fo('#f4efe4');fx.beginPath();fx.moveTo(-R*.1,R*.15);fx.lineTo(0,R*.42);fx.lineTo(R*.1,R*.15);fx.closePath();fo('#8f1d1a',3)}
  else if(p=='spear'){fx.lineWidth=9;fx.strokeStyle=INK;fx.beginPath();fx.moveTo(0,R*2.2);fx.lineTo(0,-R*3.2);fx.stroke();fx.lineWidth=5;fx.strokeStyle='#8a5a33';fx.stroke();fx.beginPath();fx.moveTo(0,-R*3.75);fx.lineTo(R*.18,-R*3.15);fx.lineTo(-R*.18,-R*3.15);fx.closePath();fo('#c9d0d6',4)}
  else if(p=='bag'){fx.beginPath();fx.moveTo(-R*.15,R*.05);fx.quadraticCurveTo(-R*.75,R*.4,-R*.55,R*1.05);fx.quadraticCurveTo(0,R*1.25,R*.55,R*1.05);fx.quadraticCurveTo(R*.75,R*.4,R*.15,R*.05);fx.closePath();fo('#b8893a');fx.font=`900 ${R*.55}px M`;fx.textAlign='center';fx.save();fx.translate(0,R*.68);const m_=fx.getTransform(),sc_=Math.hypot(m_.a,m_.b);fx.setTransform(sc_,0,0,sc_,m_.e,m_.f);fx.textBaseline='middle';fx.fillStyle=INK;fx.fillText('₽',0,0);fx.restore()}
  else if(p=='sable'){fx.beginPath();fx.ellipse(R*.35,R*.25,R*.75,R*.22,.2,0,Math.PI*2);fo('#3d2a1f');circ(R*1.05,R*.4,R*.16);fo('#3d2a1f',3)}
  else if(p=='scroll'){fx.rotate(-.2);rr(-R*.18,-R*.2,R*.95,R*.62,R*.08);fo('#f3e7c8');fx.lineWidth=3;fx.strokeStyle='rgba(43,33,24,.5)';for(let i=0;i<3;i++){fx.beginPath();fx.moveTo(-R*.05,-R*.05+i*R*.15);fx.lineTo(R*.65,-R*.05+i*R*.15);fx.stroke()}}
  else if(p=='telescope'){fx.rotate(-1.25);rr(-R*.12,-R*1.5,R*.24,R*1.6,R*.06);fo('#b8893a');rr(-R*.16,-R*1.75,R*.32,R*.35,R*.06);fo('#6b4b36')}
  else if(p=='quill'){fx.rotate(-.5);fx.beginPath();fx.moveTo(0,R*.2);fx.quadraticCurveTo(R*.35,-R*.6,R*.05,-R*1.1);fx.quadraticCurveTo(-R*.2,-R*.5,0,R*.2);fo('#f4efe4',3)}
  else if(p=='paper'){fx.rotate(.1);rr(-R*.5,-R*.75,R*.8,R*1.0,R*.04);fo('#fbf6ea');fx.fillStyle='#d62f2a';fx.font=`900 ${R*.32}px M`;fx.textAlign='center';fx.fillText('$7.2M',-R*.1,-R*.2)}
  fx.restore()}
 // c: {id,x,y (feet),k,flip, skin,body,body2,legs,hat,hatCol,hair,beard,beardCol,glasses,moustache,prop,mood,pose,poses:[{t,pose}],
 //     enter:'left'|'right'|'pop'|'none', at:time it enters (abs), robe:true (long coat to the feet), scarf}
 function draw(c,T,a,talking,s){const k=c.k??1,R=64*k;const ent=c.enter??'pop',t0=c.at??a;let x=c.x,y=c.y,sc=1,al=1;
  if(T<t0)return;const e=clamp((T-t0)/.45);
  if(ent=='left')x=c.x-(1-S5(e))*1300;else if(ent=='right')x=c.x+(1-S5(e))*1300;else if(ent=='pop'){sc=back(e);}
  const hopping=(ent=='left'||ent=='right')&&e<1?Math.abs(Math.sin(T*16))*18*k:0;
  const br=Math.sin((T+hsh(c.id??'')*.1)*2.4)*.012,bob=talking?Math.sin(T*9)*3*k:0;
  fx.save();fx.translate(x,y-hopping);fx.scale((c.flip?-1:1)*sc,sc);fx.globalAlpha*=al;
  // shadow
  fx.fillStyle='rgba(0,0,0,.18)';fx.beginPath();fx.ellipse(0,0,R*1.25,R*.22,0,0,Math.PI*2);fx.fill();
  const legL=R*1.5,bodyH=R*2.3,bodyW=R*1.55,hipY=-legL,shY=hipY-bodyH;
  // legs + shoes
  fx.lineCap='round';for(const sx of [-1,1]){fx.lineWidth=R*.38+8;fx.strokeStyle=INK;fx.beginPath();fx.moveTo(sx*R*.36,hipY);fx.lineTo(sx*R*.38,-R*.2);fx.stroke();fx.lineWidth=R*.38;fx.strokeStyle=c.legs??'#3a2c22';fx.stroke();
   fx.beginPath();fx.ellipse(sx*R*.42+R*.1,-R*.12,R*.34,R*.17,0,0,Math.PI*2);fo('#2b2118',3)}
  // body (coat): a rounded trapezoid, breathing
  fx.save();fx.translate(0,hipY);fx.scale(1,1+br);fx.translate(0,-hipY);
  fx.beginPath();const robe=c.robe?legL*.85:0;fx.moveTo(-bodyW*.42,shY+R*.1);fx.quadraticCurveTo(-bodyW*.62,hipY,-bodyW*.56,hipY+robe+R*.15);fx.lineTo(bodyW*.56,hipY+robe+R*.15);fx.quadraticCurveTo(bodyW*.62,hipY,bodyW*.42,shY+R*.1);fx.quadraticCurveTo(0,shY-R*.15,-bodyW*.42,shY+R*.1);fo(c.body??'#1f3b63');
  // trim / belt / buttons
  fx.fillStyle=c.body2??'#e8dcc0';fx.fillRect(-R*.08,shY+R*.25,R*.16,bodyH+robe-R*.2);fx.lineWidth=3;fx.strokeStyle=INK;fx.strokeRect(-R*.08,shY+R*.25,R*.16,bodyH+robe-R*.2);
  if(c.belt){fx.fillStyle=c.belt;fx.fillRect(-bodyW*.56,hipY-R*.35,bodyW*1.12,R*.22)}
  if(c.scarf){fx.beginPath();fx.ellipse(0,shY+R*.12,R*.6,R*.2,0,0,Math.PI*2);fo(c.scarf,4);rr(R*.12,shY+R*.12,R*.24,R*.8,R*.08);fo(c.scarf,4)}
  fx.restore();
  // arms (behind-arm first), props in the right hand
  const [aL,aR]=poseAt(c,T,a),wave=(c.pose=='wave'||poseAt(c,T,a)===POSES.wave)?Math.sin(T*8)*.25:0,armLen=R*1.75;
  fx.save();fx.translate(-bodyW*.42,shY+R*.35);arm(-1,aL,armLen,c.body??'#1f3b63',c.skin??'#f3c6a0',R);fx.restore();
  // head
  fx.save();fx.translate(0,shY-R*.72+bob);
  if(c.hair&&c.hat!='hood'){fx.beginPath();fx.ellipse(0,-R*.15,R*1.02,R*.98,0,Math.PI*.95,Math.PI*2.05);fo(c.hair,4)}
  circ(0,0,R);fo(c.skin??'#f3c6a0');
  // ear
  fx.beginPath();fx.ellipse(-R*.97,R*.05,R*.16,R*.22,0,0,Math.PI*2);fo(c.skin??'#f3c6a0',4);
  beard(c,R);face(c,T,talking,R);hat(c,R);
  fx.restore();
  fx.save();fx.translate(bodyW*.42,shY+R*.35);fx.save();fx.rotate(wave);arm(1,aR,armLen,c.body??'#1f3b63',c.skin??'#f3c6a0',R);fx.rotate(-aR);prop(c,R,armLen);fx.restore();fx.restore();
  fx.restore()}
 // speech bubble above the speaker, handwritten font, words appear as they are spoken
 function bubble(s,l,T){const c=(s.chars??[]).find(q=>q.id===l.who);if(!c)return;const k=c.k??1,R=64*k;
  const txt=l.text.replace(/\[pause [\d.]+\]/g,'').replace(/\s+/g,' ').trim(),dur=Math.max(.3,l.t1-l.t0),p=clamp((T-l.t0)/(dur*.92));
  const words=txt.split(' '),nshow=Math.max(1,Math.ceil(words.length*p));
  const fs=s.fs??52;fx.save();fx.font=`700 ${fs}px H`;
  // wrap to ~ 520 px
  const lines=[];let cur='';for(const w of words){const t=cur?cur+' '+w:w;if(fx.measureText(t).width>560&&cur){lines.push(cur);cur=w}else cur=t}lines.push(cur);
  const W_=Math.max(...lines.map(q=>fx.measureText(q).width))+64,H_=lines.length*fs*1.1+40;
  const HATH={boyar:1.1,tophat:1.2,papakha:.8,crown:.7,fur_crown:.75,cap_of_monomakh:.75,bicorne:.6,tricorn:.45,helmet:.55,ushanka:.5,hood:.3,pith:.45,cap:.3,beret:.3},headY=c.y-R*1.5-R*2.3-R*.72-R*(HATH[c.hat]??0),bx=Math.min(1920-W_-30,Math.max(30,c.x-W_/2+(c.flip?-60:60))),by=Math.max(24,headY-R*1.35-H_);
  const pop=back(clamp((T-l.t0+.05)/.25)),fade=1-ss((T-l.t1)/.25);fx.globalAlpha*=fade;
  fx.translate(bx+W_/2,by+H_);fx.scale(pop,pop);fx.translate(-(bx+W_/2),-(by+H_));
  fx.shadowColor='rgba(0,0,0,.25)';fx.shadowBlur=14;fx.shadowOffsetY=6;rr(bx,by,W_,H_,26);fx.fillStyle='#fffdf6';fx.fill();fx.shadowColor='transparent';fx.lineWidth=5;fx.strokeStyle=INK;fx.stroke();
  const tx=Math.min(Math.max(c.x,bx+50),bx+W_-50);fx.beginPath();fx.moveTo(tx-22,by+H_-3);fx.lineTo(tx+(c.x-tx)*.4,by+H_+38);fx.lineTo(tx+20,by+H_-3);fx.fillStyle='#fffdf6';fx.fill();fx.stroke();fx.fillRect(tx-19,by+H_-8,37,8);
  fx.fillStyle=INK;fx.textBaseline='top';let shown=0;
  lines.forEach((q,i)=>{const ws=q.split(' ');let xx=bx+32;for(const w of ws){fx.globalAlpha=(shown<nshow?1:.22)*fade;fx.fillStyle=/[A-Z]{3,}/.test(w)?'#c62a24':INK;fx.fillText(w,xx,by+20+i*fs*1.1);xx+=fx.measureText(w+' ').width;shown++}});
  fx.restore()}
 // ---- backgrounds: always "map paper" first, then a simple set ----
 const PAPER=(()=>{const c=document.createElement('canvas');c.width=1920;c.height=1080;const g=c.getContext('2d');
  const gr=g.createRadialGradient(960,480,200,960,540,1200);gr.addColorStop(0,'#f3e8cc');gr.addColorStop(1,'#d9c79f');g.fillStyle=gr;g.fillRect(0,0,1920,1080);
  g.strokeStyle='rgba(120,90,50,.13)';g.lineWidth=2;for(let x=0;x<=1920;x+=160){g.beginPath();g.moveTo(x,0);g.lineTo(x,1080);g.stroke()}for(let y=0;y<=1080;y+=160){g.beginPath();g.moveTo(0,y);g.lineTo(1920,y);g.stroke()}
  // faint coastlines doodle
  g.strokeStyle='rgba(120,90,50,.16)';g.lineWidth=3;let sd=3;const r=()=>(sd=(sd*16807)%2147483647)/2147483647;for(let i=0;i<6;i++){g.beginPath();let x=r()*1920,y=r()*1080;g.moveTo(x,y);for(let j=0;j<40;j++){x+=(r()-.5)*90;y+=(r()-.5)*60;g.lineTo(x,y)}g.stroke()}
  if(typeof GRAIN!=='undefined'){g.globalAlpha=.25;g.fillStyle=g.createPattern(GRAIN,'repeat');g.fillRect(0,0,1920,1080)}return c})();
 function ground(col,y=860){fx.beginPath();fx.moveTo(0,y);for(let x=0;x<=1920;x+=60)fx.lineTo(x,y+Math.sin(x*.004)*14);fx.lineTo(1920,1080);fx.lineTo(0,1080);fx.closePath();fx.fillStyle=col;fx.fill();fx.lineWidth=5;fx.strokeStyle=INK;fx.stroke()}
 function fir(x,y,h,col='#2f5a3c',snow){fx.beginPath();fx.moveTo(x,y-h);fx.lineTo(x-h*.32,y-h*.2);fx.lineTo(x+h*.32,y-h*.2);fx.closePath();fo(col,4);fx.beginPath();fx.moveTo(x,y-h*.7);fx.lineTo(x-h*.4,y);fx.lineTo(x+h*.4,y);fx.closePath();fo(col,4);if(snow){fx.beginPath();fx.moveTo(x,y-h);fx.lineTo(x-h*.12,y-h*.72);fx.lineTo(x+h*.12,y-h*.72);fx.closePath();fo('#ffffff',3)}}
 function cloud(x,y,s){fx.save();fx.globalAlpha*=.9;for(const [dx,dy,r] of [[0,0,40],[45,-15,50],[95,0,38],[50,15,40]]){circ(x+dx*s,y+dy*s,r*s);fx.fillStyle='#fffdf6';fx.fill()}fx.restore()}
 function bg(kind,t,s){fx.drawImage(PAPER,0,0);const drift=t*6;
  if(kind=='kremlin'){cloud(300-drift,180,1.3);cloud(1350-drift*.7,140,1);
   // onion domes behind the wall
   for(const [x,h,col] of [[700,330,'#e0b43a'],[960,420,'#3f7f5a'],[1220,330,'#c94b3c']]){fx.fillStyle='#efe6d2';rr(x-55,860-h,110,h,8);fo('#efe6d2');fx.beginPath();fx.moveTo(x,860-h-150);fx.bezierCurveTo(x+110,860-h-60,x+80,860-h+10,x,860-h+5);fx.bezierCurveTo(x-80,860-h+10,x-110,860-h-60,x,860-h-150);fo(col);fx.lineWidth=6;fx.beginPath();fx.moveTo(x,860-h-150);fx.lineTo(x,860-h-195);fx.stroke()}
   ground('#9fae6e');fx.fillStyle='#b5463b';rr(0,640,1920,240,0);fo('#b5463b');for(let x=0;x<1920;x+=96){rr(x+8,598,58,50,4);fo('#b5463b',4)}
   fx.strokeStyle='rgba(43,33,24,.35)';fx.lineWidth=2;for(let y=665;y<880;y+=34)for(let x=(y%68?0:40);x<1920;x+=80){fx.strokeRect(x,y,80,34)}
   ground('#9fae6e',880)}
  else if(kind=='taiga'){fx.fillStyle='rgba(200,220,235,.55)';fx.fillRect(0,0,1920,860);cloud(420-drift,170,1.2);
   for(let i=0;i<14;i++){const x=(i*157+60)%1920,h=230+((i*73)%120);fir(x,820,h,'#2f5a3c',true)}
   ground('#f4f6f8',840);
   // a small log fort (palisade)
   for(let x=1380;x<1700;x+=28){rr(x,640,24,200,6);fo('#8a5a33',4);fx.beginPath();fx.moveTo(x,642);fx.lineTo(x+12,615);fx.lineTo(x+24,642);fo('#8a5a33',4)}}
  else if(kind=='harbour'){fx.fillStyle='rgba(205,225,240,.6)';fx.fillRect(0,0,1920,700);cloud(1300-drift,160,1.3);
   fx.fillStyle='#c7dfee';fx.fillRect(0,700,1920,380);fx.lineWidth=5;fx.strokeStyle=INK;fx.beginPath();fx.moveTo(0,700);fx.lineTo(1920,700);fx.stroke();
   for(const [x,y,w] of [[80,760,260],[520,820,200],[1500,780,300],[1180,900,180],[300,940,240]]){fx.beginPath();fx.moveTo(x,y);fx.lineTo(x+w,y-12);fx.lineTo(x+w-20,y+30);fx.lineTo(x+15,y+36);fx.closePath();fo('#f6fbff',4)}
   // frozen ship
   fx.save();fx.translate(1300,720);fx.beginPath();fx.moveTo(-300,-40);fx.lineTo(320,-40);fx.lineTo(250,60);fx.lineTo(-240,60);fx.closePath();fo('#7a4e2e');for(const mx of [-150,40,210]){fx.lineWidth=12;fx.strokeStyle=INK;fx.beginPath();fx.moveTo(mx,-40);fx.lineTo(mx,-430);fx.stroke();fx.lineWidth=7;fx.strokeStyle='#8a5a33';fx.stroke();rr(mx-90,-380,180,140,10);fo('#f2ead6',4)}
   fx.fillStyle='#fff';for(const mx of [-150,40,210]){fx.beginPath();fx.ellipse(mx,-430,20,8,0,0,7);fx.fill()}fx.restore();
   ground('#e9f1f6',870)}
  else if(kind=='treaty'){fx.fillStyle='#e9dcc0';fx.fillRect(0,0,1920,1080);
   // framed map of Alaska on the wall
   rr(700,120,520,360,8);fo('#7a4e2e',6);rr(730,150,460,300,4);fo('#f3e8cc',4);fx.beginPath();fx.moveTo(800,330);fx.lineTo(880,220);fx.lineTo(1010,200);fx.lineTo(1080,260);fx.lineTo(1080,400);fx.lineTo(1000,380);fx.lineTo(930,400);fx.lineTo(850,420);fx.lineTo(760,430);fx.closePath();fo('#e8892b',4);
   fx.font='700 40px H';fx.fillStyle=INK;fx.textAlign='center';fx.fillText('ALASKA',940,330);fx.textAlign='left';
   // curtains + desk
   for(const x of [0,1680]){rr(x,0,240,860,0);fo('#8f2a2a',5)}
   rr(560,700,800,60,10);fo('#7a4e2e');rr(600,760,40,200,6);fo('#7a4e2e');rr(1280,760,40,200,6);fo('#7a4e2e');rr(860,660,200,50,4);fo('#fbf6ea',4);
   ground('#a88a64',900)}
  else if(kind=='mountains'){fx.fillStyle='rgba(210,228,240,.5)';fx.fillRect(0,0,1920,760);cloud(800-drift,150,1.2);
   for(const [x,h,w] of [[300,560,520],[960,700,620],[1600,580,560]]){fx.beginPath();fx.moveTo(x-w/2,880);fx.lineTo(x,880-h);fx.lineTo(x+w/2,880);fx.closePath();fo('#8c7a66',6);fx.beginPath();fx.moveTo(x,880-h);fx.lineTo(x-w*.12,880-h*.78);fx.lineTo(x-w*.03,880-h*.82);fx.lineTo(x+w*.05,880-h*.76);fx.lineTo(x+w*.12,880-h*.8);fx.closePath();fo('#ffffff',4)}
   ground('#b59f78',860)}
  else if(kind=='castle'){fx.fillStyle='rgba(205,222,236,.55)';fx.fillRect(0,0,1920,760);cloud(380-drift,170,1.2);cloud(1500-drift*.6,120,.9);
   // a hill with a brick-gothic castle (Teutonic style): keep, gabled hall, crenellated wall, black-cross banner
   fx.beginPath();fx.moveTo(0,860);fx.quadraticCurveTo(960,470,1920,860);fx.closePath();fo('#8fa267');
   const BR='#b5523b';rr(560,430,800,300,6);fo(BR);for(let x=560;x<1360;x+=64){rr(x+6,396,40,40,3);fo(BR,4)}
   rr(1180,230,150,500,6);fo(BR);for(let x=1180;x<1330;x+=50){rr(x+5,200,34,36,3);fo(BR,4)}
   fx.beginPath();fx.moveTo(700,430);fx.lineTo(820,260);fx.lineTo(940,430);fx.closePath();fo('#7a3426');
   for(const [x,y] of [[640,520],[760,520],[1000,520],[1240,320],[1240,450]]){rr(x,y,40,74,18);fo('#2b2118',3)}
   rr(900,600,120,130,50);fo('#4a2e20',4);
   fx.lineWidth=7;fx.strokeStyle=INK;fx.beginPath();fx.moveTo(1255,200);fx.lineTo(1255,70);fx.stroke();
   const wv=Math.sin(t*3)*8;fx.beginPath();fx.moveTo(1255,75);fx.quadraticCurveTo(1330,75+wv,1400,85);fx.lineTo(1400,165);fx.quadraticCurveTo(1330,155+wv,1255,155);fx.closePath();fo('#f4f0e6',4);
   fx.fillStyle='#1f1a16';fx.fillRect(1318,92,16,58);fx.fillRect(1296,113,60,16);
   ground('#a7b97a',880)}
  else if(kind=='throne'){fx.fillStyle='#e6d6b4';fx.fillRect(0,0,1920,1080);
   for(let x=120;x<1920;x+=360){rr(x,90,120,560,60);fo('#f1e6cc',4)}
   for(const x of [0,1680]){rr(x,0,240,900,0);fo('#7a1f2a',5);fx.strokeStyle='rgba(224,180,58,.8)';fx.lineWidth=6;fx.beginPath();fx.moveTo(x+40,0);fx.lineTo(x+40,900);fx.moveTo(x+200,0);fx.lineTo(x+200,900);fx.stroke()}
   // throne + black eagle banner
   rr(860,330,200,420,30);fo('#a82a2a');rr(830,600,260,70,14);fo('#e0b43a');
   rr(880,110,160,180,8);fo('#f4f0e6',4);fx.font='900 120px M';fx.textAlign='center';fx.fillStyle='#1f1a16';fx.fillText('\u2720',960,245);fx.textAlign='left';
   fx.beginPath();fx.moveTo(0,880);fx.lineTo(1920,880);fx.lineTo(1920,1080);fx.lineTo(0,1080);fx.closePath();fo('#8a5a3a');
   for(let x=0;x<1920;x+=120){fx.strokeStyle='rgba(43,33,24,.3)';fx.lineWidth=3;fx.beginPath();fx.moveTo(x,880);fx.lineTo(x-60,1080);fx.stroke()}}
  else if(kind=='office'){fx.fillStyle='#d9d2bc';fx.fillRect(0,0,1920,1080);fx.fillStyle='#b9b49a';fx.fillRect(0,560,1920,340);
   // a framed map with "KÖNIGSBERG" crossed out, a red flag, a filing cabinet, a desk lamp
   rr(640,120,640,380,8);fo('#5a3a22',6);rr(670,150,580,320,4);fo('#efe6cc',4);
   fx.beginPath();fx.moveTo(760,360);fx.lineTo(840,250);fx.lineTo(1000,230);fx.lineTo(1120,280);fx.lineTo(1150,400);fx.lineTo(980,420);fx.lineTo(820,420);fx.closePath();fo('#d9a84a',4);
   fx.font='800 46px H';fx.textAlign='center';fx.fillStyle=INK;fx.fillText('K\u00d6NIGSBERG',955,345);fx.lineWidth=9;fx.strokeStyle='#d62f2a';fx.beginPath();fx.moveTo(800,330);fx.lineTo(1110,340);fx.stroke();
   const k=Math.min(1,Math.max(0,(t-1.2)/1.2));fx.save();fx.globalAlpha=k;fx.font='800 44px H';fx.fillStyle='#d62f2a';fx.fillText('???',955,410);fx.restore();fx.textAlign='left';
   fx.lineWidth=8;fx.strokeStyle=INK;fx.beginPath();fx.moveTo(240,860);fx.lineTo(240,160);fx.stroke();const wv=Math.sin(t*2.5)*10;
   fx.beginPath();fx.moveTo(244,170);fx.quadraticCurveTo(330,170+wv,420,180);fx.lineTo(420,320);fx.quadraticCurveTo(330,310+wv,244,310);fx.closePath();fo('#c8202a',4);
   fx.font='60px DejaVu Sans';fx.fillStyle='#ffd700';fx.fillText('\u262d',262,262);
   rr(1560,420,220,460,8);fo('#7a7a6e');for(const y of [450,600,750]){rr(1580,y,180,120,6);fo('#8e8e82',4);rr(1640,y+50,60,16,6);fo('#d8d2bc',3)}
   ground('#8a6a48',900)}
  else if(kind=='border'){fx.fillStyle='rgba(205,222,236,.6)';fx.fillRect(0,0,1920,860);cloud(1200-drift,150,1.2);
   // a border post: booth, striped barrier, sign, and a train passing behind
   const tx=((t*120)%2600)-700;fx.save();for(let i=0;i<4;i++){rr(tx+i*260,520,240,150,14);fo(i==0?'#2f6fa8':'#3f7fb8',5);for(let j=0;j<3;j++){rr(tx+i*260+24+j*72,548,52,52,6);fo('#d8ecf8',3)}}fx.restore();
   fx.fillStyle=INK;fx.fillRect(0,672,1920,10);
   rr(1420,470,260,390,10);fo('#e8e2d0');rr(1450,520,200,120,6);fo('#bfe0f2',4);fx.beginPath();fx.moveTo(1400,470);fx.lineTo(1550,400);fx.lineTo(1700,470);fx.closePath();fo('#3f5a3a');
   fx.save();fx.translate(1400,760);for(let i=0;i<8;i++){fx.fillStyle=i%2?'#f4f0e6':'#d62f2a';fx.fillRect(-120*(i+1),-14,120,28)}fx.lineWidth=4;fx.strokeStyle=INK;fx.strokeRect(-960,-14,960,28);fx.restore();
   rr(1380,740,40,120,6);fo('#555');
   rr(120,420,360,150,10);fo('#f4f0e6',5);fx.font='800 52px H';fx.fillStyle=INK;fx.textAlign='center';fx.fillText('LIETUVA',300,480);fx.font='700 34px H';fx.fillText('LITHUANIA',300,535);fx.textAlign='left';
   fx.lineWidth=8;fx.beginPath();fx.moveTo(300,570);fx.lineTo(300,860);fx.stroke();
   ground('#a7b97a',860)}
  else{cloud(500-drift,180,1.2);ground('#a7b97a',860)}
 }
 return {draw,bubble,bg,speaking,rr,RED,CAST,cast,lipAt}})();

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

// <<< v2
const blurK=one('blur');const fxc=document.getElementById('fx');

// scene types that only drive the 3D map (handled in frame())
const MAP_ONLY=new Set(['blur','fill','flag_fill','split_fill','dim','rivers_glow','pipeline']);
for(const s of P.scenes) if(!DRAW[s.type]&&!MAP_ONLY.has(s.type)) throw new Error('unknown scene type '+s.type);

const VIG=(()=>{const c=document.createElement('canvas');c.width=1920;c.height=1080;const g=c.getContext('2d'),q=g.createRadialGradient(960,540,250,960,540,1150);q.addColorStop(0,'rgba(0,0,0,0)');q.addColorStop(.55,'rgba(0,0,0,0)');q.addColorStop(1,'rgba(0,0,0,.45)');g.fillStyle=q;g.fillRect(0,0,1920,1080);return c})();
function renderAt(T,gl=true){
 fx.setTransform(1,0,0,1,0,0);fx.clearRect(0,0,1920,1080);U.time.value=T;
 if(camAt)setCam(camAt(T));else{const K=P.camera,lon=spline(K,T,1),lat=spline(K,T,2),dist=spline(K,T,3),pit=spline(K,T,4)*Math.PI/180,head=spline(K,T,5)*Math.PI/180,tg=new THREE.Vector3(X(lon),.4,Z(lat));
 cam.position.set(tg.x+Math.sin(head)*Math.cos(pit)*dist,tg.y+Math.sin(pit)*dist,tg.z+Math.cos(head)*Math.cos(pit)*dist);cam.lookAt(tg);cam.updateMatrixWorld();}
 const f=one('fill');U.rad.value=f?Math.max(16,hW*.8)*ss((T-f.start)/.9):0;
 U.wd.value=sc('dim').reduce((v,s)=>v+s.dark*fade(T,s.t[0],s.t[1]),0);
 const fl=one('flag_fill');U.uF.value=fl?ss((T-fl.t[0])/1):0;U.uFa.value=fl?1-ss((T-(fl.t[1]-.5))/.5):0;
 U.uL.value=U.uR.value=0;for(const s of halves)(s.side<0?U.uL:U.uR).value=ss((T-s.t[0])/.9)*(1-ss((T-s.t[1])/.5));
 for(const {s,f} of glowRivers)f.forEach(g=>g(T>=s.t[0]&&T<s.t[1]?ss((T-s.t[0]-.05)/1.4):0));
 for(const {s,c,line,drops} of pipes){const u=T>=s.t[0]&&T<s.t[1]?ss((T-s.t[0]-.1)/1.6):0;line(u);drops.forEach((d,i)=>{const q=(T*.45+i/10)%1;d.visible=u>0&&q<u;if(d.visible)d.position.copy(c.getPointAt(q))})}
 for(const s of P.scenes) if(!(window.noText&&(["caption","split_word","subs","slam","label","tag","date","bubble","cname","stat","carrow","subw","question","year","pin","title","nslam","rtag","count","pills","leader","lower3","maptext","stamp","measure"].includes(s.type)))) DRAW[s.type]?.(s,T);
  if(gl){if(globeOn(T)){globeCam(T);R.render(GS,gcam)}else R.render(S,cam)}}
const BASEC=document.createElement('canvas');BASEC.width=1920;BASEC.height=1080;const BASE=BASEC.getContext('2d');
const blurAt=(t,bk)=>{let bl=0;if(blurK)for(const [a,b,px] of blurK.spans)bl=Math.max(bl,px*Math.sin(Math.PI*clamp((t-a)/(b-a))));return bl+bk*7};
const mapTo=(t,bk)=>{const bl=blurAt(t,bk),gf=gradeFX(t);BASE.fillStyle='#000';BASE.fillRect(0,0,1920,1080);BASE.filter=bl>.2||bk>0||gf?`blur(${bl.toFixed(1)}px) brightness(${(1-.4*bk).toFixed(3)}) ${gf}`:'none';BASE.drawImage(R.domElement,0,0);BASE.filter='none';BASE.drawImage(VIG,0,0)};
// camera nearly still: draw the 3D map once and motion-blur only the overlays (much faster in software GL)
window.frame=T=>{TC=T;const mN=mapSamplesAt(T),n=Math.max(mN,fxSamplesAt(T)),bk=bgFX(T),shared=mN==1;
 if(shared){renderAt(T,true);mapTo(T,bk)}
 for(let k=0;k<n;k++){const t=n>1?T+(k/(n-1)-.5)*SH:T;if(!shared){renderAt(t,true);mapTo(t,bk)}else if(n>1)renderAt(t,false);
  TMP.drawImage(BASEC,0,0);TMP.drawImage(fxc,0,0);OUT.globalAlpha=1/(k+1);OUT.drawImage(TMPC,0,0)}
 OUT.globalAlpha=1;window.lastSamples=n;window.lastMapSamples=mN};
await document.fonts.load('800 40px M');await document.fonts.load('900 40px M');await document.fonts.load('40px B');await document.fonts.load('40px I','home');await document.fonts.load('40px A');await document.fonts.load('700 40px H');await document.fonts.load('700 40px H');
window.ready=true;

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
 const al=(s.alpha??.9)+((s.hold??(s.alpha??.9))-(s.alpha??.9))*ss((T-a-(s.holdAt??2.2))/1.2);fx.globalAlpha=out*al;mb.forEach(b=>flagCover(s.flag,b,T));if(s.to&&T>s.to.t){fx.globalAlpha=out*al*ss((T-s.to.t)/.5);mb.forEach(b=>flagCover(s.to.flag,b,T))}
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

const blurK=one('blur');const fxc=document.getElementById('fx');

// scene types that only drive the 3D map (handled in frame())
const MAP_ONLY=new Set(['blur','fill','flag_fill','split_fill','dim','rivers_glow','pipeline']);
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
 for(const s of P.scenes) if(!(window.noText&&(["caption","split_word","subs","slam","label","tag","date","bubble","cname","stat","carrow","subw","question","year","pin"].includes(s.type)))) DRAW[s.type]?.(s,T);
 if(blurK){let v=0;for(const [a,b,px] of blurK.spans){v=Math.max(v,px*Math.sin(Math.PI*clamp((T-a)/(b-a))))}R.domElement.style.filter=v>.2?`blur(${v.toFixed(1)}px)`:'none'}
 R.render(S,cam);};
await document.fonts.load('800 40px M');await document.fonts.load('40px B');await document.fonts.load('700 40px H');
window.ready=true;

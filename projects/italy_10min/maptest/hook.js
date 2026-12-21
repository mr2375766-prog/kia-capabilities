// The Map Terrain hook test (Italy). Deterministic: window.frame(t) draws the frame at t seconds on the OUT canvas.
// Scenes are map (three.js, Blue Marble topo+bathy, tilted) or cartoon (2D, hand-drawn flat style). Timing comes from voice.wav.json marks.
import * as THREE from './three.module.js';
const J=async u=>(await fetch(u)).json();
const load=u=>new Promise(r=>{const i=new Image();i.onload=()=>r(i);i.onerror=()=>r(null);i.src=u});
const MK=await J('../hook/voice.wav.json'), ENV=await J('../hook/env.json'), G=await J('geo1815.json');
await new FontFace('Hand','url(caveat.ttf)',{weight:'400 700'}).load().then(f=>document.fonts.add(f));
const AS=name=>load('../assets/'+name);
const IMG={};for(const n of ['garibaldi','cavour','victor_emmanuel','pius_ix','charles_albert','solferino','teano','napoleon_iii'])IMG[n]=await AS(n+'.jpg');
const FLG={};for(const n of ['sardinia','two_sicilies','papal','tuscany','modena','parma','austria','san_marino','italy_1861'])FLG[n]=await AS('flag_'+n+'.png');
const QA=new URLSearchParams(location.search).has('qa');const W=1920,H=1080,D2R=Math.PI/180,clamp=x=>Math.min(1,Math.max(0,x)),ss=x=>{x=clamp(x);return x*x*(3-2*x)},lerp=(a,b,k)=>a+(b-a)*k;
const seg=i=>({a:MK[i][0],b:MK[i][1]}), at=(i,f)=>MK[i][0]+f*(MK[i][1]-MK[i][0]);
const amp=t=>{const i=Math.max(0,Math.min(ENV.length-1,Math.round(t*30)));return Math.max(ENV[i],ENV[Math.max(0,i-1)]*.7)};
// ---------------- map ----------------
const LC=12.5,BC=43,KX=Math.cos(BC*D2R);
const P=(lon,lat)=>new THREE.Vector3((lon-LC)*KX/50,0,-(lat-BC)/50);
const R=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});R.setSize(W,H);R.setPixelRatio(1);THREE.ColorManagement.enabled=false;R.outputColorSpace=THREE.LinearSRGBColorSpace;
const S=new THREE.Scene();S.background=new THREE.Color(QA?0xff00ff:0x00021b);const cam=new THREE.PerspectiveCamera(42,16/9,.001,10);
const tx=i=>{const t=new THREE.Texture(i);t.anisotropy=8;t.minFilter=THREE.LinearMipmapLinearFilter;t.needsUpdate=true;return t};
const GR=`vec3 grade(vec3 c){float blueness=c.b-max(c.r,c.g);float sea=smoothstep(-.02,.1,blueness);float dry=smoothstep(.0,.09,c.r-c.g);
 vec3 veg=pow(c,vec3(1.35))*vec3(.62,.8,.5)*1.15;vec3 sand=pow(c,vec3(1.3))*vec3(1.9,1.85,1.65);vec3 land=mix(veg,sand,dry);land=mix(land,c*1.05,smoothstep(.7,.95,min(c.r,min(c.g,c.b))));
 vec3 s2=pow(c,vec3(1.05))*vec3(.95,1.12,1.3);return clamp(mix(land,s2,sea),0.,1.);}`;
const VS='varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
function patch(l0,l1,b0,b1,seg){const pos=[],uv=[],idx=[];for(let j=0;j<=seg;j++)for(let i=0;i<=seg;i++){const lon=l0+(l1-l0)*i/seg,lat=b1-(b1-b0)*j/seg,p=P(lon,lat);pos.push(p.x,p.y,p.z);uv.push(i/seg,1-j/seg)}
 for(let j=0;j<seg;j++)for(let i=0;i<seg;i++){const a=j*(seg+1)+i,c=a+seg+1;idx.push(a,c,a+1,a+1,c,c+1)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);return g}
const EU=[-115,125,-8,88],IT=[-5,30,32,52];
const OVC=document.createElement('canvas');OVC.width=4096;OVC.height=Math.round(4096*(IT[3]-IT[2])/(IT[1]-IT[0]));const og=OVC.getContext('2d');const ovT=tx(OVC);ovT.minFilter=THREE.LinearFilter;
const blank=document.createElement('canvas');blank.width=blank.height=2;const blankT=tx(blank);
const [euI,itI]=await Promise.all([load('europe.jpg'),load('italy.jpg')]);
S.add(new THREE.Mesh(patch(...EU,200),new THREE.ShaderMaterial({uniforms:{t:{value:tx(euI)},o:{value:blankT}},vertexShader:VS,fragmentShader:`uniform sampler2D t,o;varying vec2 v;${GR}void main(){gl_FragColor=vec4(grade(texture2D(t,v).rgb),1.);}`})));
const itM=new THREE.Mesh(patch(...IT,120),new THREE.ShaderMaterial({uniforms:{t:{value:tx(itI)},o:{value:ovT}},vertexShader:VS,fragmentShader:`uniform sampler2D t,o;varying vec2 v;${GR}void main(){vec3 g=grade(texture2D(t,v).rgb);vec4 f=texture2D(o,v);gl_FragColor=vec4(mix(g,f.rgb,f.a),1.);}`}));itM.position.y=.0004;S.add(itM);
const opx=(lon,lat)=>[(lon-IT[0])/(IT[1]-IT[0])*OVC.width,(IT[3]-lat)/(IT[3]-IT[2])*OVC.height];
// 1815 states (historical-basemaps, period borders). groups: which hb polygons form each state
const STATES=[{k:'sardinia',n:['Kingdom of Sardinia'],c:'#3b6fb0',lab:'SARDINIA',at:[7.6,45]},{k:'lombvenetia',n:['Lombardy','Venetia'],c:'#c9b44a',lab:'AUSTRIA',at:[11.4,46.1]},
 {k:'parma',n:['Parma'],c:'#b05a8a',lab:'',at:[9.8,44.8]},{k:'modena',n:['Modena','Massa'],c:'#4aa39a',lab:'',at:[10.6,44.5]},{k:'lucca',n:['Lucca'],c:'#d0793a',lab:'',at:[10.5,43.9]},
 {k:'tuscany',n:['Tuscany'],c:'#7aa646',lab:'TUSCANY',at:[10.4,42.9]},{k:'papal',n:['Papal States'],c:'#e8e0c8',lab:'PAPAL STATES',at:[13.6,42.6]},{k:'two',n:['Kingdom of the Two Sicilies'],c:'#8a4fb0',lab:'TWO SICILIES',at:[15.7,40.2]},{k:'sanmarino',n:['San Marino'],c:'#ffffff',lab:'',at:[12.45,43.94]}];
function paintOv(al,hl){og.clearRect(0,0,OVC.width,OVC.height);og.lineJoin='round';
 for(const s of STATES){const a=al[s.k]??0;if(a<=0)continue;og.beginPath();for(const nm of s.n)for(const poly of G[nm]||[])for(const ring of poly){ring.forEach(([x,y],i)=>{const [u,v]=opx(x,y);i?og.lineTo(u,v):og.moveTo(u,v)});og.closePath()}
  og.globalAlpha=.62*a*(hl&&hl===s.k?1.3:1);og.fillStyle=s.c;og.fill('evenodd');og.globalAlpha=a;og.strokeStyle='rgba(255,255,255,.95)';og.lineWidth=5;og.stroke()}og.globalAlpha=1;ovT.needsUpdate=true}
// camera keyframes: [t, lon, lat, azimuth, pitch, distance]
const CK=[[0,13.5,39.5,22,52,.3],[2.2,12.4,38.3,10,50,.28],[4.1,14,41,-8,55,.34],[6.3,14.5,40,-6,56,.3],
 [13.9,12,45,-30,52,.9],[15.6,12.5,42.5,-12,52,.42],[17.3,12,43.2,12,56,.3],[21,12.3,43.3,-6,56,.28],
 [53.7,8.2,45,10,52,.38],[56.4,8,45.2,14,54,.3]];
function camAt(t){let i=0;while(i<CK.length-2&&t>=CK[i+1][0])i++;const a=CK[i],b=CK[i+1],k=ss((t-a[0])/(b[0]-a[0]));
 const lon=lerp(a[1],b[1],k),lat=lerp(a[2],b[2],k),az=lerp(a[3],b[3],k)*D2R,pt=lerp(a[4],b[4],k)*D2R,d=lerp(a[5],b[5],k)*(1+.01*Math.sin(t*.7));
 const T=P(lon,lat);cam.position.set(T.x-Math.sin(az)*Math.cos(pt)*d,Math.sin(pt)*d,T.z+Math.cos(az)*Math.cos(pt)*d);cam.lookAt(T);cam.updateProjectionMatrix();cam.updateMatrixWorld()}
const scr=(lon,lat)=>{const v=P(lon,lat).project(cam);return [(v.x+1)/2*W,(1-v.y)/2*H]};
// ---------------- 2D toolkit ----------------
const OUT=document.createElement('canvas');OUT.width=W;OUT.height=H;document.body.appendChild(OUT);const g=OUT.getContext('2d');window.TEXTLOG=[];
if(QA){for(const fn of['fillText']){const o=g[fn].bind(g);g[fn]=(s,x,y,...r)=>{const m=g.measureText(s),M=g.getTransform();const wd=m.width,asc=m.actualBoundingBoxAscent||0,dsc=m.actualBoundingBoxDescent||0;const al=g.textAlign;const x0=al==='center'?-wd/2:al==='right'?-wd:0;
 const pts=[[x0,-asc],[x0+wd,-asc],[x0,dsc],[x0+wd,dsc]].map(([a,b])=>[M.a*(x+a)+M.c*(y+b)+M.e,M.b*(x+a)+M.d*(y+b)+M.f]);const xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]);const gl=g.globalAlpha;
 window.TEXTLOG.push({s,x0:Math.min(...xs),x1:Math.max(...xs),y0:Math.min(...ys),y1:Math.max(...ys),h:(asc+dsc)*Math.hypot(M.a,M.b),a:gl});return o(s,x,y,...r)}}}
const INK='#2a1d12',CREAM='#f3e9d2';
function txt(s,x,y,size,col='#fff',o={}){g.save();g.translate(x,y);g.rotate(o.rot||0);g.font=`700 ${size}px Hand`;g.textAlign=o.align||'center';g.textBaseline='middle';g.lineJoin='round';
 const n=o.prog==null?s.length:Math.ceil(s.length*clamp(o.prog));const sub=s.slice(0,n);g.lineWidth=size*.17;g.strokeStyle='rgba(10,12,28,.92)';g.strokeText(sub,0,0);g.fillStyle=col;g.fillText(sub,0,0);g.restore()}
function bg(c1,c2){const gr=g.createLinearGradient(0,0,0,H);gr.addColorStop(0,c1);gr.addColorStop(1,c2);g.fillStyle=gr;g.fillRect(0,0,W,H);
 const v=g.createRadialGradient(W/2,H/2,H*.35,W/2,H/2,H*.95);v.addColorStop(0,'rgba(0,0,0,0)');v.addColorStop(1,'rgba(0,0,0,.45)');g.fillStyle=v;g.fillRect(0,0,W,H)}
function ground(y,col){g.fillStyle=col;g.fillRect(0,y,W,H-y);g.fillStyle='rgba(0,0,0,.18)';g.fillRect(0,y,W,8)}
function person(x,y,s,o={},t=0){ // stick-figure family: cream round head, thick outline, thin black limbs, flat clothes. (x,y)=feet
 g.save();g.translate(x,y);g.scale(s*(o.flip?-1:1),s);g.lineCap='round';g.lineJoin='round';const w=Math.sin(t*(o.walk||0)*6);
 g.strokeStyle='#111';g.lineWidth=7;g.beginPath();g.moveTo(-14,-95);g.lineTo(-14+w*24,0);g.moveTo(14,-95);g.lineTo(14-w*24,0);g.stroke();            // legs
 g.fillStyle=o.shirt||'#c0392b';g.strokeStyle=INK;g.lineWidth=6;g.beginPath();g.moveTo(-34,-95);g.lineTo(-26,-190);g.lineTo(26,-190);g.lineTo(34,-95);g.closePath();g.fill();g.stroke();
 if(o.poncho){g.fillStyle=o.poncho;g.beginPath();g.moveTo(-52,-100);g.lineTo(0,-205);g.lineTo(52,-100);g.closePath();g.fill();g.stroke()}
 g.strokeStyle='#111';g.lineWidth=7;const aL=o.armL??.5,aR=o.armR??-.5;g.beginPath();g.moveTo(-26,-182);g.lineTo(-26-Math.sin(aL)*70,-182+Math.cos(aL)*70);g.moveTo(26,-182);g.lineTo(26+Math.sin(-aR)*70,-182+Math.cos(aR)*70);g.stroke();
 g.fillStyle=CREAM;g.strokeStyle=INK;g.lineWidth=7;g.beginPath();g.arc(0,-232,44,0,7);g.fill();g.stroke();
 g.fillStyle='#111';g.beginPath();g.arc(-15,-238,5.5,0,7);g.arc(15,-238,5.5,0,7);g.fill();
 g.strokeStyle='#111';g.lineWidth=6;g.beginPath();g.moveTo(-26,-254+(o.brow||0));g.lineTo(-8,-250);g.moveTo(26,-254+(o.brow||0));g.lineTo(8,-250);g.stroke();
 const m=o.mouth??0;g.fillStyle='#7a1f1f';g.beginPath();g.ellipse(0,-212,10+m*8,4+m*16,0,0,7);g.fill();g.strokeStyle=INK;g.lineWidth=4;g.stroke();
 if(o.stache){g.fillStyle=o.stache;g.beginPath();g.moveTo(0,-224);g.quadraticCurveTo(-34,-214,-46,-232);g.quadraticCurveTo(-26,-204,0,-208);g.quadraticCurveTo(26,-204,46,-232);g.quadraticCurveTo(34,-214,0,-224);g.fill()}
 if(o.hat)o.hat(g);g.restore()}
const hatCrown=g=>{g.fillStyle='#f2c230';g.strokeStyle=INK;g.lineWidth=5;g.beginPath();g.moveTo(-34,-268);g.lineTo(-34,-312);g.lineTo(-17,-290);g.lineTo(0,-320);g.lineTo(17,-290);g.lineTo(34,-312);g.lineTo(34,-268);g.closePath();g.fill();g.stroke()};
const hatTop=g=>{g.fillStyle='#222';g.strokeStyle=INK;g.lineWidth=5;g.fillRect(-26,-318,52,52);g.strokeRect(-26,-318,52,52);g.fillRect(-48,-272,96,12)};
const hatPope=g=>{g.fillStyle='#f4f0e0';g.strokeStyle=INK;g.lineWidth=5;g.beginPath();g.moveTo(-34,-268);g.lineTo(-22,-346);g.lineTo(22,-346);g.lineTo(34,-268);g.closePath();g.fill();g.stroke();g.strokeStyle='#c9a227';g.lineWidth=8;g.beginPath();g.moveTo(0,-340);g.lineTo(0,-300);g.moveTo(-14,-322);g.lineTo(14,-322);g.stroke()};
const hatBeret=g=>{g.fillStyle='#c0392b';g.strokeStyle=INK;g.lineWidth=5;g.beginPath();g.ellipse(-6,-272,44,18,-.15,0,7);g.fill();g.stroke()};
function pip(x,y,s,t,o={}){ // storyteller: feet at (x,y), mouth driven by voice
 const m=o.mouth??amp(t);g.save();g.translate(x,y);g.scale(s,s);g.lineCap='round';g.lineJoin='round';const bob=Math.sin(t*3)*3;
 g.strokeStyle='#3b2a1a';g.lineWidth=9;g.fillStyle='#2b7a78';g.beginPath();g.moveTo(-85,0);g.lineTo(-60,-210+bob);g.quadraticCurveTo(0,-250+bob,60,-210+bob);g.lineTo(85,0);g.closePath();g.fill();g.stroke();
 g.fillStyle='#e0a526';g.beginPath();g.ellipse(0,-235+bob,48,22,0,0,7);g.fill();g.stroke();
 g.fillStyle=CREAM;g.beginPath();g.ellipse(0,-345+bob,86,100,0,0,7);g.fill();g.stroke();
 g.fillStyle='#6b4426';g.beginPath();g.ellipse(0,-440+bob,70,26,0,0,7);g.fill();g.stroke();
 g.lineWidth=7;g.strokeStyle='#b8862d';for(const q of[-1,1]){g.fillStyle='#fff';g.beginPath();g.arc(q*36,-362+bob,30,0,7);g.fill();g.stroke();g.fillStyle='#1a1a1a';g.beginPath();g.arc(q*36+(o.look||0)*6,-358+bob,9,0,7);g.fill()}
 g.strokeStyle='#4a4a4a';g.lineWidth=11;const br=o.brow??0;for(const q of[-1,1]){g.beginPath();g.moveTo(q*14,-398+bob);g.lineTo(q*62,-412+bob-br*18);g.stroke()}
 g.fillStyle='#7a1f1f';g.beginPath();g.ellipse(0,-282+bob+m*4,16+m*10,8+m*24,0,0,7);g.fill();g.strokeStyle='#3b2a1a';g.lineWidth=6;g.stroke();
 g.fillStyle='#4a4a4a';const wig=Math.sin(t*18)*m*6;g.beginPath();g.moveTo(0,-318+bob);g.quadraticCurveTo(-60,-300+wig+bob,-78,-322+bob);g.quadraticCurveTo(-50,-292+bob,0,-296+bob);g.quadraticCurveTo(50,-292+bob,78,-322+bob);g.quadraticCurveTo(60,-300+wig+bob,0,-318+bob);g.fill();
 if(o.arm2!=null){const a2=o.arm2;g.strokeStyle='#3b2a1a';g.lineWidth=10;g.beginPath();g.moveTo(60,-200);g.lineTo(60+Math.sin(a2)*160,-200-Math.cos(a2)*120);g.stroke()}
 const a=o.arm??-.6;g.strokeStyle='#3b2a1a';g.lineWidth=10;g.beginPath();g.moveTo(-60,-200);g.lineTo(-60+Math.sin(a)*160,-200-Math.cos(a)*120+Math.sin(t*3)*6);g.stroke();
 if(o.stick){g.strokeStyle='#8a5a2b';g.lineWidth=8;g.beginPath();g.moveTo(-60+Math.sin(a)*160,-200-Math.cos(a)*120);g.lineTo(-60+Math.sin(a)*330,-200-Math.cos(a)*270);g.stroke()}
 g.restore()}
function crown(x,y,s,rot=0){g.save();g.translate(x,y);g.rotate(rot);g.scale(s,s);g.translate(0,295);hatCrown(g);g.restore()}
function flagBox(x,y,w,h,key,col,wave,t){g.save();g.translate(x,y);g.rotate(Math.sin(t*2+wave)*.04);const im=FLG[key];g.strokeStyle='#f3e9d2';g.lineWidth=10;g.fillStyle=col;
 if(im)g.drawImage(im,-w/2,-h/2,w,h);else{g.fillRect(-w/2,-h/2,w,h)}g.strokeRect(-w/2,-h/2,w,h);g.strokeStyle='#5a3c1c';g.lineWidth=12;g.beginPath();g.moveTo(-w/2-6,-h/2-20);g.lineTo(-w/2-6,h/2+170);g.stroke();g.restore()}
function bubble(x,y,w,h,s,o={}){g.save();g.translate(x,y);g.fillStyle='#fff';g.strokeStyle=INK;g.lineWidth=7;g.beginPath();g.ellipse(0,0,w/2,h/2,0,0,7);g.fill();g.stroke();
 g.beginPath();g.moveTo(-w*.1,h*.42);g.lineTo(o.tx??-w*.3,h*.8);g.lineTo(w*.1,h*.44);g.fill();g.stroke();g.fillStyle=o.col||INK;g.font=`700 ${h*.5}px Hand`;g.textAlign='center';g.textBaseline='middle';g.fillText(s,0,2);g.restore()}
function tinyCrowd(x0,y0,cols,rows,sp,t,k){g.save();for(let r=0;r<rows;r++)for(let c=0;c<cols;c++){const i=r*cols+c;if(i/(cols*rows)>k)continue;const x=x0+c*sp+((r%2)*sp/2),y=y0+r*sp*.55,b=Math.sin(t*5+i)*2;
 g.fillStyle='#c0392b';g.fillRect(x-6,y-26+b,12,18);g.fillStyle=CREAM;g.beginPath();g.arc(x,y-32+b,6.5,0,7);g.fill();g.strokeStyle='#111';g.lineWidth=2;g.beginPath();g.moveTo(x-3,y-8+b);g.lineTo(x-3,y);g.moveTo(x+3,y-8+b);g.lineTo(x+3,y);g.stroke()}g.restore()}
function stamp(s,x,y,size,rot,k){if(k<=0)return;const sc=1+(1-ss(k*3))*.8;g.save();g.translate(x,y);g.rotate(rot);g.scale(sc,sc);g.globalAlpha=clamp(k*4);g.font=`700 ${size}px Hand`;g.textAlign='center';g.textBaseline='middle';g.strokeStyle='#b3262b';g.lineWidth=10;g.strokeText(s,0,0);
 g.strokeRect(-g.measureText(s).width/2-24,-size*.62,g.measureText(s).width+48,size*1.24);g.fillStyle='rgba(179,38,43,.12)';g.fillText(s,0,0);g.restore()}
function date(s,k=1){txt(s,110,128,100,'#ffd21e',{prog:k,align:'left'})}
// ---------------- scenes ----------------
const sc=[];const T0=(i,f)=>at(i,f);
const add=(a,b,kind,draw)=>sc.push({a,b,kind,draw});
// seg0 In 1860 ... KINGDOM
add(0,T0(0,.30),'map',(t,u)=>{date('1860',ss(u*3));const [x,y]=scr(12.43,37.8);const p=(t*1.2)%1;g.strokeStyle='#ffd21e';g.lineWidth=7;g.beginPath();g.arc(x,y,18+p*60,0,7);g.globalAlpha=1-p;g.stroke();g.globalAlpha=1;txt('Marsala',x+120,y-42,64,'#fff',{prog:(u-.2)*2})});
add(T0(0,.30),T0(0,.62),'toon',(t,u)=>{bg('#35566b','#1d2f3d');ground(820,'#2b3f2a');tinyCrowd(100,760,41,10,44,t,ss(u*1.6));person(960+Math.sin(t*2)*6,880,1.55,{shirt:'#c0392b',poncho:'#9aa5a8',armL:.9,armR:-.2,mouth:amp(t)*.6,stache:'#3b2a1a',hat:hatBeret,walk:.4},t);txt('about 1,000 volunteers',1380,260,92,'#fff',{prog:ss(u*2.4),rot:-.03});date('1860')});
add(T0(0,.62),seg(0).b+.1,'map',(t,u)=>{date('1860');const [x,y]=scr(15,39.6);const k=ss(u*1.4);g.save();g.translate(x,y-150*(1-k));crown(0,0,2.2+(u>.7?Math.sin((u-.7)*30)*.1:0));g.restore();if(u>.55)txt('KINGDOM',W/2,880,230,'#ffd21e',{prog:(u-.55)*3,rot:-.04})});
// seg1 gave it all away
add(seg(1).a-.02,at(1,.5),'toon',(t,u)=>{bg('#4a3f63','#241d36');ground(850,'#3b3250');person(620,900,1.7,{shirt:'#c0392b',poncho:'#9aa5a8',armL:.4,armR:-.9,stache:'#3b2a1a',hat:hatBeret,mouth:amp(t)*.5},t);g.save();g.translate(780,610-Math.sin(u*3)*10);crown(0,0,1.9);g.restore();
 person(1380,900,1.7,{shirt:'#2b4a8a',flip:1,armL:.5,armR:-.5,stache:'#2a1d12',hat:hatCrown,brow:-6},t);date('1860')});
add(at(1,.5),seg(1).b+.2,'toon',(t,u)=>{bg('#4a3f63','#241d36');ground(850,'#3b3250');const k=ss(u*1.8);person(620,900,1.7,{shirt:'#c0392b',poncho:'#9aa5a8',armL:.6,armR:-1.2,stache:'#3b2a1a',hat:hatBeret,mouth:amp(t)*.5},t);g.save();g.translate(lerp(780,1180,k),lerp(610,520,k));crown(0,0,1.9,k*.3);g.restore();
 person(1380,900,1.7,{shirt:'#2b4a8a',flip:1,armL:1.1,armR:-.5,stache:'#2a1d12',hat:hatCrown,brow:10},t);for(let i=0;i<7;i++){const a=i*0.9+t*3;g.fillStyle='#f2c230';g.beginPath();g.arc(1000+Math.cos(a)*260*k,420+Math.sin(a)*90*k,8,0,7);g.fill()}date('1860')});
// seg2 hold that thought
add(seg(2).a-.05,seg(2).b+.45,'toon',(t,u)=>{bg('#3a6a69','#1f3a3c');ground(880,'#24413a');pip(820,1090,1.35,t,{arm:-.2,stick:0,brow:1});g.save();bubble(1330,360,560,380,'?',{tx:-250,col:'#2b7a78'});g.restore();
 g.save();g.globalAlpha=.55;g.translate(1330,470);g.scale(.45,.45);person(0,0,1,{shirt:'#c0392b',poncho:'#9aa5a8',stache:'#3b2a1a',hat:hatBeret},t);g.restore()});
// seg3 rewind to 1815, look at this boot
add(seg(3).a,at(3,.55),'map',(t,u)=>{const yr=Math.round(lerp(1860,1815,ss(u*1.6)));date(String(yr));if(u<.8){g.save();g.globalAlpha=.7*(1-u);txt('◀◀',W/2,H/2,300,'#fff');g.restore()}});
add(at(3,.55),seg(3).b+.35,'map',(t,u)=>{date('1815');txt('the boot',1000,930,140,'#fff',{prog:u*2,rot:.05})});
// seg4 not one country, EIGHT (states pop)
add(seg(4).a-.02,seg(4).b+.55,'map',(t,u)=>{date('1815');for(const s of STATES){if(!s.lab)continue;const k=(STATES.findIndex(q=>q===s))*.07;const [x,y]=scr(...s.at);txt(s.lab,x,y,s.k==='papal'?58:64,'#fff',{prog:ss((u-.3-k)*2),rot:-.06})}
 if(u>.82)txt('EIGHT',W/2,170,230,'#ffd21e',{prog:(u-.82)*7,rot:-.03})});
// seg5 kings dukes pope Austria
const trio=(a,b,who)=>add(a,b,'toon',(t,u)=>{bg('#5a4a2e','#2f2615');ground(860,'#3a2f1a');who(t,u)});
trio(seg(5).a-.05,at(5,.27),(t,u)=>{person(960,920,2.1,{shirt:'#7a2b8a',armL:.8,armR:-.8,stache:'#4a4a4a',hat:hatCrown,brow:-4,mouth:.2},t);txt('KINGS',960,170,180,'#ffd21e',{prog:u*3,rot:-.03})});
trio(at(5,.27),at(5,.5),(t,u)=>{person(960,920,2.1,{shirt:'#2c5a8a',armL:.5,armR:-.5,stache:'#222',hat:hatTop,mouth:.1},t);txt('DUKES',960,170,180,'#ffd21e',{prog:u*3,rot:.03})});
trio(at(5,.5),at(5,.72),(t,u)=>{person(960,920,2.1,{shirt:'#f4f0e0',armL:.2,armR:-1.3,hat:hatPope,mouth:.1},t);txt('A POPE',960,170,180,'#ffd21e',{prog:u*3})});
function eagle(x,y,sz){g.save();g.translate(x,y);g.scale(sz,sz);g.fillStyle='#3a2c12';g.strokeStyle='#e0c040';g.lineWidth=5;g.lineJoin='round';
 for(const q of[-1,1]){g.beginPath();g.moveTo(q*30,-20);for(let i=0;i<6;i++){g.lineTo(q*(120+i*55),-70+i*22);g.lineTo(q*(100+i*55),-30+i*34)}g.lineTo(q*40,90);g.closePath();g.fill();g.stroke();
  g.beginPath();g.ellipse(q*55,-120,32,26,0,0,7);g.fill();g.stroke();g.fillStyle='#e0c040';g.beginPath();g.moveTo(q*80,-122);g.lineTo(q*130,-108);g.lineTo(q*80,-100);g.closePath();g.fill();g.fillStyle='#3a2c12'}
 g.beginPath();g.moveTo(-50,-60);g.lineTo(50,-60);g.lineTo(70,120);g.lineTo(-70,120);g.closePath();g.fill();g.stroke();g.restore()}
add(at(5,.72),seg(5).b+.2,'toon',(t,u)=>{bg('#2b2418','#0e0b07');const k=ss(u*1.4);eagle(W/2,150+k*330,1.5+k*.7);
 person(480,1020,1.5,{shirt:'#7a2b8a',stache:'#444',hat:hatCrown,brow:10,mouth:.6,armL:.2,armR:-.2},t);person(1440,1020,1.5,{shirt:'#2c5a8a',hat:hatTop,brow:10,mouth:.6,armL:.2,armR:-.2},t);txt('AUSTRIA',W/2,930,210,'#ffd21e',{prog:(u-.3)*2.5})});
// seg6 flags armies money
add(seg(6).a-.03,at(6,.36),'toon',(t,u)=>{bg('#2f5a6a','#14303a');ground(900,'#1f3f2a');const ks=['sardinia','two_sicilies','papal'],cs=['#2b4a8a','#f2c230','#e8e0c8'];ks.forEach((k,i)=>flagBox(520+i*440,420,300,200,k,cs[i],i,t));txt('flags',960,150,150,'#fff',{prog:u*3})});
add(at(6,.36),at(6,.68),'toon',(t,u)=>{bg('#5a4535','#2a1f18');ground(900,'#3a2c1d');for(let i=0;i<3;i++){for(let j=0;j<3;j++)person(330+i*600+j*130-130,900+((j%2)*60),1.05,{shirt:['#2b4a8a','#c9b44a','#e8e0c8'][i],armL:.3,armR:-.9,walk:.6,hat:hatTop},t)}txt('armies',960,150,150,'#fff',{prog:u*3})});
add(at(6,.68),seg(6).b+.2,'toon',(t,u)=>{bg('#3a4a3a','#18221a');ground(900,'#2b3a2b');for(let i=0;i<5;i++){const x=300+i*330,y=520+Math.sin(t*2+i)*18;g.fillStyle=['#e0c040','#c8c8d0','#d0793a','#e0c040','#c8c8d0'][i];g.strokeStyle='#111';g.lineWidth=7;g.beginPath();g.arc(x,y,110,0,7);g.fill();g.stroke();g.fillStyle='rgba(0,0,0,.45)';g.font='700 110px Hand';g.textAlign='center';g.textBaseline='middle';g.fillText(['♛','✚','⚜','♞','☼'][i],x,y+6)}txt('money',960,150,150,'#fff',{prog:u*3})});
// seg7 patchwork to one kingdom in under fifty years
add(seg(7).a-.02,at(7,.62),'toon',(t,u)=>{bg('#2c4a5a','#142630');const cols=['#3b6fb0','#c9b44a','#b05a8a','#4aa39a','#d0793a','#7aa646','#e8e0c8','#8a4fb0'];const k=ss((u-.2)*1.8);
 for(let i=0;i<8;i++){const cx=((i%4)+.5)*330+300,cy=(Math.floor(i/4)+.5)*330+210;const sx=lerp(cx,960,k*.35),sy=lerp(cy,540,k*.35);g.fillStyle=cols[i];g.strokeStyle='#f3e9d2';g.lineWidth=7;g.setLineDash([20,12]);g.beginPath();g.rect(sx-150,sy-150,300,300);g.fill();g.stroke();g.setLineDash([])}
 txt('so how?',960,160,150,'#fff',{prog:u*3})});
add(at(7,.62),seg(7).b+.35,'toon',(t,u)=>{bg('#2c4a5a','#142630');const k=ss(u*1.4);g.save();g.translate(960,540);g.scale(1+k*.1,1+k*.1);g.fillStyle='#fff';g.fillRect(-300,-200,600,400);g.fillStyle='#2e8b57';g.fillRect(-300,-200,200,400);g.fillStyle='#c0392b';g.fillRect(100,-200,200,400);g.strokeStyle='#f3e9d2';g.lineWidth=10;g.strokeRect(-300,-200,600,400);g.restore();
 txt('ONE kingdom',960,170,170,'#ffd21e',{prog:u*2});txt('1815 → 1861',960,900,120,'#fff',{prog:(u-.3)*2.5})});
// seg8 most Italians did not speak Italian
add(seg(8).a-.05,at(8,.5),'toon',(t,u)=>{bg('#5a3a4a','#2a1a24');ground(880,'#3a2430');const n=7;for(let i=0;i<n;i++){const x=270+i*230;person(x,960+(i%2)*40,1.2,{shirt:['#c9b44a','#3b6fb0','#b05a8a','#4aa39a','#d0793a','#7aa646','#8a4fb0'][i],armL:.3+Math.sin(t*3+i)*.2,armR:-.5,mouth:.5+Math.sin(t*9+i)*.4},t);const k=ss((u*1.6-i*.12));if(k>0){bubble(x,300+(i%3)*80,210+k*40,150,['blah','bla?','rrr','hmm!','gnaa','eh?','zzz'][i],{col:'#6a1b1b'})}}});
add(at(8,.5),seg(8).b+.3,'toon',(t,u)=>{bg('#5a3a4a','#2a1a24');ground(880,'#3a2430');pip(1500,1100,1.2,t,{arm:-.5,brow:.6});for(let i=0;i<5;i++){const x=260+i*250;person(x,990,1.25,{shirt:['#c9b44a','#3b6fb0','#b05a8a','#4aa39a','#d0793a'][i],armL:.1,armR:-.1,mouth:.2,brow:6},t);bubble(x,360,210,150,'???',{col:'#6a1b1b'})}
 txt('"Italian"?',960,140,140,'#ffd21e',{prog:u*3})});
// seg9 the real number (vault)
add(seg(9).a-.04,seg(9).b+.25,'toon',(t,u)=>{bg('#2c2c3a','#101018');g.save();g.translate(960,520);g.fillStyle='#6b6f7a';g.strokeStyle='#111';g.lineWidth=10;g.beginPath();g.arc(0,0,300,0,7);g.fill();g.stroke();g.fillStyle='#4a4e59';g.beginPath();g.arc(0,0,230,0,7);g.fill();g.stroke();g.rotate(u*2);g.strokeStyle='#d0c080';g.lineWidth=14;for(let i=0;i<4;i++){g.rotate(Math.PI/2);g.beginPath();g.moveTo(0,0);g.lineTo(0,120);g.stroke()}g.restore();
 txt('??%',960,520,180,'#ffd21e',{rot:-.03});pip(1560,1100,1.2,t,{arm:-.2,look:-1})});
// seg10 secret deal / Red Cross / numbered king
add(seg(10).a-.05,at(10,.27),'toon',(t,u)=>{bg('#1b2230','#07090f');g.fillStyle='#2b2b2b';g.fillRect(300,200,22,720);g.fillStyle='rgba(255,230,140,.22)';g.beginPath();g.moveTo(311,230);g.lineTo(60,920);g.lineTo(560,920);g.fill();person(800,920,1.5,{shirt:'#222',hat:hatTop,armL:.2,armR:-1.4,stache:'#555'},t);person(1260,920,1.5,{shirt:'#33415a',flip:1,armL:.2,armR:-1.4,hat:hatBeret},t);
 g.save();g.translate(1030,640);g.rotate(Math.sin(t*2)*.05);g.fillStyle='#f3e9d2';g.fillRect(-80,-50,160,100);g.strokeStyle='#111';g.lineWidth=5;g.strokeRect(-80,-50,160,100);g.beginPath();g.moveTo(-80,-50);g.lineTo(0,10);g.lineTo(80,-50);g.stroke();g.restore();txt('SECRET',1030,470,130,'#ff7777',{rot:-.05});date('1858',ss(u*3))});
add(at(10,.27),at(10,.67),'toon',(t,u)=>{bg('#4a2a22','#1a0d0a');if(IMG.solferino){const im=IMG.solferino;const sc2=1680/im.width;g.save();g.translate(W/2,H/2-40);g.scale(1+u*.08,1+u*.08);g.drawImage(im,-im.width*sc2/2,-im.height*sc2/2,im.width*sc2,im.height*sc2);g.restore()}else{ground(780,'#3a2a1a');for(let i=0;i<6;i++){g.fillStyle='rgba(255,170,60,'+(.5-.08*i)+')';g.beginPath();g.arc(300+i*260,600-((t*60+i*40)%200),50+((t*30)%60),0,7);g.fill()}for(let i=0;i<2;i++){const cx=400+i*1000;g.fillStyle='#222';g.fillRect(cx-90,700,180,40);g.beginPath();g.arc(cx-60,750,40,0,7);g.arc(cx+60,750,40,0,7);g.fill();g.save();g.translate(cx,690);g.rotate(-.3+i*.6);g.fillRect(-20,-120,40,120);g.restore();g.fillStyle='rgba(255,220,120,'+(.6*Math.abs(Math.sin(t*9+i)))+')';g.beginPath();g.arc(cx+(i?90:-90),520,60+Math.sin(t*20)*14,0,7);g.fill()}}
 date('1859',ss(u*3));if(u>.55){const k=ss((u-.55)*3);g.save();g.translate(1550,820);g.scale(k,k);g.fillStyle='#fff';g.strokeStyle='#111';g.lineWidth=8;g.fillRect(-110,-110,220,220);g.strokeRect(-110,-110,220,220);g.fillStyle='#d62828';g.fillRect(-30,-85,60,170);g.fillRect(-85,-30,170,60);g.restore()}});
add(at(10,.67),seg(10).b+.3,'toon',(t,u)=>{bg('#3a3a6a','#15152e');ground(880,'#262650');person(760,920,1.9,{shirt:'#2b4a8a',armL:.4,armR:-.4,stache:'#2a1d12',hat:hatCrown,brow:-4},t);const roll=u<.55?ss(u*1.8)*2:2-clamp((u-.55)*8)*.15;txt('II',1330,560-(u>.55?0:ss(u*1.8)*0),260+Math.sin(Math.max(0,u-.55)*40)*18*(u<.7?1:0),'#ffd21e',{rot:-.04});if(u<.55)txt('I',1330+160,560,160,'rgba(255,255,255,.6)')});
// seg11 disaster
add(seg(11).a-.03,seg(11).b+.2,'map',(t,u)=>{date('1848',ss(u*3));const sh=(u<.4?Math.sin(t*60)*(1-u*2.5)*10:0);g.save();g.translate(sh,0);g.strokeStyle='#ff4040';g.lineWidth=10;g.beginPath();{const [cx]=scr(9.5,45.3);g.moveTo(cx,0);for(let i=1;i<=8;i++)g.lineTo(cx+(i%2?-1:1)*60+i*8,i*140)};g.globalAlpha=ss(u*4);g.stroke();g.restore();g.globalAlpha=1;
 txt('a disaster',W/2,900,200,'#fff',{prog:u*2.2,rot:-.03})});
// seg12 Charles Albert vs empire, loses twice
add(seg(12).a-.05,at(12,.5),'toon',(t,u)=>{bg('#34344a','#14141f');ground(900,'#222233');eagle(1330,380,1.9);person(520,960,1.7,{shirt:'#3b6fb0',armL:.3,armR:-.9,hat:hatCrown,stache:'#333',brow:-6,walk:.2},t);
 stamp('LOST 1848',640,250,110,-.1,(u-.4)*3);date('1848')});
add(at(12,.5),seg(12).b+.2,'toon',(t,u)=>{bg('#34344a','#14141f');ground(900,'#222233');eagle(1330,380+u*20,1.9);person(520+u*-40,960,1.7,{shirt:'#3b6fb0',armL:1.2,armR:-1.2,stache:'#333',brow:12,mouth:.7},t);crown(520-u*140,lerp(380,880,Math.pow(u,2)),2.4,u*3);stamp('LOST 1848',640,250,100,-.1,1);stamp('LOST 1849',640,420,110,.08,(u-.1)*3);date('1849')});
// seg13 Pip: let's unfold the map
add(seg(13).a-.05,seg(13).b+.6,'toon',(t,u)=>{bg('#2f6a68','#143232');ground(900,'#1f4a40');const k=ss(u*1.2);pip(760,1090,1.5,t,{arm:-.7,stick:1,brow:.5});g.save();g.translate(1360,520);g.scale(1+k*.2,1+k*.2);g.fillStyle='#e8d9a8';g.strokeStyle='#5a3c1c';g.lineWidth=8;g.fillRect(-300,-210,600,420);g.strokeRect(-300,-210,600,420);g.fillStyle='#2b7a78';g.font='700 130px Hand';g.textAlign='center';g.textBaseline='middle';g.fillText('ITALY',0,-30);g.fillStyle='#8a5a2b';g.font='700 70px Hand';g.fillText('1815 → 1861',0,90);g.restore();
 g.save();g.translate(1120,830);g.fillStyle='#d0a030';g.strokeStyle='#111';g.lineWidth=7;g.beginPath();g.arc(0,0,60,0,7);g.fill();g.stroke();g.fillStyle='#fff';g.beginPath();g.arc(0,0,44,0,7);g.fill();g.rotate(t*2);g.strokeStyle='#c0392b';g.lineWidth=8;g.beginPath();g.moveTo(0,0);g.lineTo(0,-38);g.stroke();g.restore()});
// ---------------- frame ----------------
const STATE_AL=t=>{const al={};const a3=at(3,.55),a4=at(4,0);// 1815 states fade in during seg3-4, hold after
 for(const [i,s] of STATES.entries()){const k=t<a3?0:t<a4+.0?ss((t-a3)/1.0)*.5:ss((t-(a4+i*.18))/.5);al[s.k]=t<at(3,.55)?0:Math.max(al[s.k]||0,k)}
 // south kingdom (two sicilies) appears early in seg0 for the 1860 kingdom beat
 if(t>=at(0,.62)&&t<seg(1).b+.3)al.two=ss((t-at(0,.62))/.8);return al};
let lastScene=null;
function drawScene(s,t,mapRendered){const u=clamp((t-s.a)/(s.b-s.a));g.save();if(s.kind==='map'){paintOv(STATE_AL(t),null);camAt(t);R.render(S,cam);g.drawImage(R.domElement,0,0)}s.draw(t,u);if(s.kind==='map')pip(1700,1110,1.1,t,{arm:-.9+Math.sin(t*1.3)*.15,stick:1,brow:.4+u*.2,look:-1});g.restore()}
window.frame=t=>{g.clearRect(0,0,W,H);
 let i=0;for(let q=0;q<sc.length;q++)if(sc[q].a<=t)i=q;const s=sc[i],TR=.28;
 if(i>0&&t-s.a<TR){const p=sc[i-1],k=ss((t-s.a)/TR);drawScene(p,t);g.save();g.beginPath();g.arc(W/2,H/2,k*1250,0,7);g.clip();drawScene(s,t);g.restore()}else drawScene(s,t);
 // global polish: soft vignette + hard fade in/out
 const f=ss(t/.25)*ss((sc[sc.length-1].b-t)/.5);g.fillStyle=`rgba(0,0,0,${1-f})`;g.fillRect(0,0,W,H)};
window.DUR=MK[MK.length-1][1]+.7;window.ready=true;
// sound cues derived from the same timings (consumed by ../hook/mix.py)
{const C=[];for(let i=1;i<sc.length;i++)C.push({t:+sc[i].a.toFixed(2),k:'whoosh'});
 const P=(i,f)=>{const s=sc[i];return +(s.a+f*(s.b-s.a)).toFixed(2)};
 const find=(a)=>sc.findIndex(s=>Math.abs(s.a-a)<1e-6);
 C.push({t:P(2,.55),k:'hit'},{t:at(1,.5),k:'chime'},{t:P(find(at(4,0)-.02),.82),k:'hit'},{t:P(find(at(5,.72)),.3),k:'slam'},{t:at(11,0),k:'boom'});
 for(let i=0;i<7;i++)C.push({t:+(at(8,0)-.05+(i*.075)*(at(8,.5)-at(8,0)+.05)/1.6*1.6).toFixed(2),k:'pop'});
 {const a=find(at(12,0)-.05);C.push({t:P(a,.4),k:'stamp'},{t:P(a+1,.1),k:'stamp'},{t:P(a+1,.25),k:'thud'})}
 {const a=find(at(6,.68));for(let i=0;i<5;i++)C.push({t:+(sc[a].a+.2+i*.14).toFixed(2),k:'coin'})}
 C.push({t:at(10,.27),k:'chime'},{t:at(10,.67),k:'hit'},{t:at(13,0),k:'chime'});
 window.CUES=C.sort((x,y)=>x.t-y.t)}
window.poseSheet=()=>{g.clearRect(0,0,W,H);bg('#2f6a68','#143232');
 const P=[['idle',{arm:-.2,brow:0,mouth:.05}],['points',{arm:-1.0,stick:1,brow:.3,mouth:.3}],['gasp',{arm:-.2,arm2:.2,brow:1.2,mouth:1}],['thinking',{arm:-2.3,brow:-.2,look:1,mouth:.05}],
  ['whisper',{arm:-1.9,look:-1,brow:.2,mouth:.12}],['triumph',{arm:-2.7,arm2:2.7,brow:.8,mouth:.7}],['sad',{arm:.3,arm2:-.3,brow:-1.1,mouth:.02}],['talking',{arm:-.6,brow:.4,mouth:.6}]];
 P.forEach(([n,o],i)=>{const x=250+(i%4)*475,y=(i<4?470:980);pip(x,y,.8,i+.5,{...o});txt(n,x,y+42,56,'#fff')});
 txt('Pip - The Map Terrain storyteller',W/2,64,70,'#ffd21e')};

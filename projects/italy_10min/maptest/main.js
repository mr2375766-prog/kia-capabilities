// The Map Terrain map test: real globe (never an edge), NASA Blue Marble topo+bathy graded deep, semi-transparent territory fills, white outline,
// hand-written labels, flat-colour prop cartoons. Shot picked with ?shot=europe|alaska. window.frame(t) is deterministic.
import * as THREE from './three.module.js';
const Q=new URLSearchParams(location.search), SHOT=Q.get('shot')||'europe';
const GEO=await (await fetch('geo.json')).json();
const load=u=>new Promise((r,j)=>{const i=new Image();i.onload=()=>r(i);i.onerror=()=>j(u);i.src=u});
await new FontFace('Hand','url(caveat.ttf)',{weight:'400 700'}).load().then(f=>document.fonts.add(f));
const D2R=Math.PI/180; window.__wrap=false; let LC=0,BC=0; const ll=(lon,lat)=>{if(window.__wrap&&lon<0)lon+=360;return new THREE.Vector3((lon-LC)*Math.cos(BC*D2R)/50,0,-(lat-BC)/50)};
const clamp=x=>Math.min(1,Math.max(0,x)), ss=x=>{x=clamp(x);return x*x*(3-2*x)};
const SH={
 europe:{date:'1861',reg:[-115,125,-8,88],img:'europe.jpg',cam:{az:38,pitch:60,d:1.15,daz:-4,dd:-.03},look:{lon:14,lat:49},fov:42,fills:[],labels:[]},
 alaska:{date:'1867',reg:[115,265,26,88],img:'bering.jpg',cam:{az:0,pitch:58,d:.8,daz:3,dd:-.04},look:{lon:-176,lat:62},fov:44,
  fills:[{c:'#933b28',a:.62,poly:()=>GEO['Russia'],clip:p=>true},{c:'#5a4b83',a:.8,poly:()=>GEO['United States of America'],clip:ring=>ring[0][0]<-129&&ring[0][1]>50}]}
}[SHOT];
const [L0,L1,B0,B1]=SH.reg, LS=L1-L0, BS=B1-B0; window.__wrap=L1>180; LC=SH.look.lon<0&&L1>180?SH.look.lon+360:SH.look.lon; BC=SH.look.lat;
const W=1920,Hh=1080;
const R=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});R.setSize(W,Hh);R.setPixelRatio(1);document.body.prepend(R.domElement);
THREE.ColorManagement.enabled=false;R.outputColorSpace=THREE.LinearSRGBColorSpace;
const S=new THREE.Scene();S.background=new THREE.Color(0x00021b);
const cam=new THREE.PerspectiveCamera(SH.fov,16/9,.001,10);
const tx=(i)=>{const t=new THREE.Texture(i);t.anisotropy=8;t.needsUpdate=true;t.minFilter=THREE.LinearMipmapLinearFilter;return t};
// territory overlay canvas for the patch (equirect over the region); lon>180 shifts
const OV=document.createElement('canvas');OV.width=4096;OV.height=Math.round(4096*BS/LS);const og=OV.getContext('2d');
const px=(lon,lat)=>{if(L1>180&&lon<0)lon+=360;return [(lon-L0)/LS*OV.width,(B1-lat)/BS*OV.height]};
for(const f of SH.fills){og.beginPath();for(const poly of f.poly()){if(!f.clip(poly[0]))continue;for(const ring of poly){ring.forEach(([x,y],i)=>{const [a,b]=px(x,y);i?og.lineTo(a,b):og.moveTo(a,b)});og.closePath()}}
 og.fillStyle=f.c;og.globalAlpha=f.a;og.fill('evenodd');og.globalAlpha=1;og.lineJoin='round';og.strokeStyle='rgba(255,255,255,.95)';og.lineWidth=3;og.stroke();}
const ovT=tx(OV);
const GRADE=`
 vec3 grade(vec3 c){float blueness=c.b-max(c.r,c.g);float sea=smoothstep(-.02,.1,blueness);
  vec3 o=c; float dry=smoothstep(.0,.09,c.r-c.g);
  vec3 veg=pow(c,vec3(1.35))*vec3(.62,.8,.5)*1.15; vec3 sand=pow(c,vec3(1.3))*vec3(1.9,1.85,1.65);
  vec3 land=mix(veg,sand,dry); land=mix(land,c*1.05,smoothstep(.7,.95,min(c.r,min(c.g,c.b))));   // ice and snow stay white
  vec3 s2=pow(c,vec3(1.05))*vec3(.95,1.12,1.3);
  return clamp(mix(land,s2,sea),0.,1.);}`;
const vs='varying vec2 v;varying vec3 n;void main(){v=uv;n=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
function patch(l0,l1,b0,b1,seg){const pos=[],uv=[],idx=[];for(let j=0;j<=seg;j++)for(let i=0;i<=seg;i++){const lon=l0+(l1-l0)*i/seg,lat=b1-(b1-b0)*j/seg;const p=ll(lon>180?lon-360:lon,lat);pos.push(p.x,p.y,p.z);uv.push(i/seg,1-j/seg)}
 for(let j=0;j<seg;j++)for(let i=0;i<seg;i++){const a=j*(seg+1)+i,b=a+1,c=a+seg+1,d=c+1;idx.push(a,c,b,b,c,d)}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);return g}
const regI=await load(SH.img);
S.add(new THREE.Mesh(patch(L0,L1,B0,B1,160,1),new THREE.ShaderMaterial({uniforms:{t:{value:tx(regI)},o:{value:ovT}},vertexShader:vs,
 fragmentShader:`uniform sampler2D t,o;varying vec2 v;${GRADE}void main(){vec3 g=grade(texture2D(t,v).rgb);vec4 f=texture2D(o,v);gl_FragColor=vec4(mix(g,f.rgb/max(f.a,.001)*1.0*mix(1.,.85,0.)+g*.0,f.a)*1.0,1.);}`})));
// overlay 2D
const O=document.createElement('canvas');O.width=W;O.height=Hh;O.style.cssText='position:absolute;left:0;top:0';document.body.appendChild(O);const g=O.getContext('2d');
function setCam(t){const c=SH.cam,az=(c.az+(c.daz||0)*t)*D2R,p=(c.pitch+(c.dp||0)*t)*D2R,d=c.d*(1+(c.dd||0)*t);const T=ll(SH.look.lon,SH.look.lat);
 cam.position.set(T.x-Math.sin(az)*Math.cos(p)*d,Math.sin(p)*d,T.z+Math.cos(az)*Math.cos(p)*d);cam.lookAt(T.x,0,T.z);cam.updateProjectionMatrix();cam.updateMatrixWorld()}
const scr=(lon,lat)=>{const v=ll(lon,lat).project(cam);return [(v.x+1)/2*W,(1-v.y)/2*Hh]};
function marker(txt,x,y,size,col,prog=1,rot=0){g.save();g.translate(x,y);g.rotate(rot);g.font=`700 ${size}px Hand`;g.textAlign='left';g.textBaseline='middle';g.lineJoin='round';
 const n=Math.ceil(txt.length*clamp(prog));const sub=txt.slice(0,n);const w=g.measureText(txt).width;g.translate(-w/2,0);g.lineWidth=size*.16;g.strokeStyle='rgba(8,10,25,.9)';g.strokeText(sub,0,0);g.fillStyle=col;g.fillText(sub,0,0);g.restore()}
function fig(t){ // Pip (own design): tall thin storyteller, big head, brass spectacles, moustache, teal coat. Cropped by the bottom edge.
 const x=1640,y=1080+30+Math.sin(t*3)*4; g.save();g.translate(x,y);g.lineCap='round';g.lineJoin='round';
 g.strokeStyle='#3b2a1a';g.lineWidth=9;g.fillStyle='#2b7a78';g.beginPath();g.moveTo(-85,0);g.lineTo(-60,-210);g.quadraticCurveTo(0,-250,60,-210);g.lineTo(85,0);g.closePath();g.fill();g.stroke(); // coat
 g.fillStyle='#e0a526';g.beginPath();g.ellipse(0,-235,48,22,0,0,7);g.fill();g.stroke();                                                       // scarf
 g.fillStyle='#f3e9d2';g.beginPath();g.ellipse(0,-345,86,100,0,0,7);g.fill();g.stroke();                                                      // head
 g.fillStyle='#6b4426';g.beginPath();g.ellipse(0,-440,70,26,0,0,7);g.fill();g.stroke();                                                       // cap
 g.lineWidth=7;g.strokeStyle='#b8862d';for(const s of[-1,1]){g.fillStyle='#fff';g.beginPath();g.arc(s*36,-362,30,0,7);g.fill();g.stroke();g.fillStyle='#1a1a1a';g.beginPath();g.arc(s*36+3,-358,9,0,7);g.fill()}
 g.strokeStyle='#4a4a4a';g.lineWidth=11;for(const s of[-1,1]){g.beginPath();g.moveTo(s*14,-398);g.lineTo(s*62,-412+Math.sin(t*2)*4);g.stroke()}  // brows
 g.fillStyle='#4a4a4a';g.beginPath();g.moveTo(0,-318);g.quadraticCurveTo(-60,-300,-78,-322);g.quadraticCurveTo(-50,-292,0,-296);g.quadraticCurveTo(50,-292,78,-322);g.quadraticCurveTo(60,-300,0,-318);g.fill(); // moustache
 g.fillStyle='#7a1f1f';g.beginPath();g.ellipse(0,-282,20,26,0,0,7);g.fill();g.strokeStyle='#3b2a1a';g.lineWidth=6;g.stroke();                       // open mouth
 g.strokeStyle='#3b2a1a';g.lineWidth=10;g.beginPath();g.moveTo(-60,-200);g.lineTo(-215,-300+Math.sin(t*3)*8);g.stroke();                            // arm + pointer
 g.strokeStyle='#8a5a2b';g.lineWidth=8;g.beginPath();g.moveTo(-215,-300);g.lineTo(-420,-520);g.stroke();g.restore()}
function scissors(x,y,open,rot){g.save();g.translate(x,y);g.rotate(rot);g.lineCap='round';g.lineJoin='round';
 for(const s of[-1,1]){g.save();g.rotate(s*open);
  g.fillStyle='#e6ebf2';g.strokeStyle='#1c2430';g.lineWidth=7;g.beginPath();g.moveTo(-s*6,0);g.lineTo(s*8,-300);g.lineTo(s*-14,-300+4);g.closePath();g.fill();g.stroke();   // blade
  g.strokeStyle='#c1272d';g.lineWidth=24;g.beginPath();g.moveTo(0,0);g.lineTo(-s*10,95);g.stroke();                                                            // red handle bar
  g.lineWidth=16;g.beginPath();g.ellipse(-s*34,150,30,44,s*.25,0,7);g.stroke();g.restore()}
 g.fillStyle='#444';g.beginPath();g.arc(0,0,13,0,7);g.fill();g.restore()}
window.frame=t=>{setCam(t);R.render(S,cam);g.clearRect(0,0,W,Hh);
 // date top-left, hand-written
 if(SH.date)marker(SH.date,150,70,120,'#ffd21e',ss((t-.2)/.8));
 if(SHOT==='alaska'){const [rx,ry]=scr(105,62);marker('Russia',rx,ry,110,'#fff',ss((t-.4)/.3),-.04);
  const [ax,ay]=scr(-150,64);marker('ALASKA',ax,ay,170,'#fff',(t-1)/1.6,.05);
  const [sx,sy]=scr(-169,66);scissors(sx,sy,.1+.22*Math.abs(Math.sin(t*2)),-.9);}
 if(SHOT==='europe'){const [a,b]=scr(12.5,42.5);marker('ITALY',a,b,150,'#fff',ss((t-.5)/.6),-.05)}
 fig(t)};
window.ready=true;

// Engine v3 characters: drawn faces (composed eyes+brows+mouth, cached), generic character rig, props.
// Faces: eyes sit at mid-head with heavy upper lids, thin brows, small mouth. Features only (transparent
// canvas), so the skin under them is the lit skull; the decal also receives shadows.
export function initChars({THREE,M,toon,skinM,gmS,RoundedBoxGeometry}){
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const INKC='#2b1d4e';

// ---------------- faces ----------------
const EYE={open:{lid:.30},half:{lid:.52},tired:{lid:.64,bags:1},wide:{lid:.04,ry:58,rx:47},panic:{lid:0,ry:61,rx:49,pup:.5},
  worried:{lid:.34,tilt:.16},sad:{lid:.46,tilt:.2},squint:{lid:.46,tilt:-.14,low:.18},calm:{lid:.42},
  happy:{closed:'up'},blink:{closed:'down'},wince:{closed:'x'},side:{lid:.5,look:.8},sideL:{lid:.5,look:-.8},up:{lid:.2,looky:-12}};
const BROW={n:[4,4],up:[0,22],worried:[-12,10],angry:[10,-4],flat:[0,-6],sad:[-14,12],skep:[6,0,1]};
const cache=new Map();
function face(sp,ex){
  const key=sp.id+'|'+ex.e+'|'+(ex.b||'')+'|'+ex.m+'|'+(ex.x||'')+'|'+(ex.lk||0);
  if(cache.has(key))return cache.get(key);
  const c=document.createElement('canvas');c.width=512;c.height=497;const g=c.getContext('2d');g.lineCap='round';g.lineJoin='round';
  const P=Object.assign({lid:.3,rx:44,ry:52,tilt:0,pup:1,low:0,look:0,looky:0},EYE[ex.e]||{});
  const CY=262,XL=174,XR=338;const look=(ex.lk||0)+P.look;
  const x2=ex.x||'';
  if(x2.includes('bags')||P.bags){g.strokeStyle='rgba(120,80,160,.45)';g.lineWidth=6;for(const x of[XL,XR]){g.beginPath();g.ellipse(x,CY+P.ry*0.85,26,10,0,0.2,Math.PI-0.2);g.stroke();}}
  for(const [x,side] of[[XL,-1],[XR,1]]){
    if(P.closed){g.strokeStyle=INKC;g.lineWidth=9;g.beginPath();
      if(P.closed==='up'){g.moveTo(x-38,CY+12);g.quadraticCurveTo(x,CY-28,x+38,CY+12);}
      else if(P.closed==='down'){g.moveTo(x-38,CY);g.quadraticCurveTo(x,CY+24,x+38,CY);}
      else{const s=-side;g.moveTo(x-s*26,CY-18);g.lineTo(x+s*20,CY);g.lineTo(x-s*26,CY+18);}
      g.stroke();if(side===1||side===-1){g.lineWidth=6;g.beginPath();const ox=x+side*38,oy=P.closed==='up'?CY+10:CY;g.moveTo(ox,oy);g.lineTo(ox+side*12,oy-8);g.stroke();}continue;}
    const rx=P.rx,ry=P.ry;const cO=clamp(P.lid+P.tilt,0,1),cI=clamp(P.lid-P.tilt,0,1);
    const yO=CY-ry+cO*2*ry,yI=CY-ry+cI*2*ry,xO=x+side*(rx+6),xI=x-side*(rx+6);
    const ctrlY=Math.min(yO,yI)-ry*0.42*(1-Math.max(cO,cI))-2;
    const lidPath=()=>{g.beginPath();g.moveTo(xO,yO);g.quadraticCurveTo(x,ctrlY,xI,yI);};
    g.save();g.beginPath();g.ellipse(x,CY,rx,ry,0,0,7);g.clip();
    g.beginPath();g.moveTo(xO,yO);g.quadraticCurveTo(x,ctrlY,xI,yI);g.lineTo(xI,CY+ry+20);g.lineTo(xO,CY+ry+20);g.closePath();g.clip();
    if(P.low){const yl=CY+ry-P.low*2*ry;g.beginPath();g.moveTo(x-rx-8,CY+ry+4);g.quadraticCurveTo(x,yl-10,x+rx+8,CY+ry+4);g.lineTo(x+rx+8,CY-ry-30);g.lineTo(x-rx-8,CY-ry-30);g.closePath();g.clip();}
    g.fillStyle='#fff';g.fillRect(x-rx-2,CY-ry-2,2*rx+4,2*ry+4);
    const ix=x+look*16,iy=CY+6+P.looky;
    g.fillStyle=sp.iris;g.beginPath();g.ellipse(ix,iy,31,37,0,0,7);g.fill();
    g.fillStyle='#1d1030';g.beginPath();g.ellipse(ix,iy+2,15*P.pup,18*P.pup,0,0,7);g.fill();
    g.fillStyle='#fff';g.beginPath();g.arc(ix+11,iy-12,8.5,0,7);g.fill();g.beginPath();g.arc(ix-10,iy+13,4,0,7);g.fill();
    g.restore();
    // outline: lower part thin, lid heavy
    g.save();g.beginPath();g.moveTo(xO,yO);g.quadraticCurveTo(x,ctrlY,xI,yI);g.lineTo(xI,CY+ry+30);g.lineTo(xO,CY+ry+30);g.closePath();g.clip();
    g.strokeStyle=INKC;g.lineWidth=4.5;g.beginPath();g.ellipse(x,CY,rx,ry,0,0,7);g.stroke();g.restore();
    g.save();g.beginPath();g.ellipse(x,CY,rx+7,ry+7,0,0,7);g.clip();g.strokeStyle=INKC;g.lineWidth=11;lidPath();g.stroke();g.restore();
    if(sp.lash!==false){g.strokeStyle=INKC;g.lineWidth=6;const ox=x+side*(rx+2),oy=yO+2;g.beginPath();g.moveTo(ox,oy);g.lineTo(ox+side*13,oy-11);g.stroke();}
  }
  // brows (thin)
  const B=BROW[ex.b||{panic:'up',wide:'up',worried:'worried',sad:'sad',squint:'angry',tired:'flat',half:'flat',calm:'n'}[ex.e]||'n'];
  g.strokeStyle=sp.brow;g.lineWidth=sp.browW||8;
  for(const [x,side] of[[XL,-1],[XR,1]]){const by=CY-78-B[1]-(B[2]&&side===1?14:0);const inner=-side;
    g.beginPath();g.moveTo(x+side*30,by+6);g.quadraticCurveTo(x,by-6,x+inner*30,by+6+B[0]*(B[2]?0:1)*(inner===-side?1:1)*0.0+(B[0]));g.stroke();}
  // cheeks
  const bl=x2.includes('blush')?0.6:0.28;g.fillStyle=`rgba(255,110,140,${bl})`;for(const x of[128,384]){g.beginPath();g.ellipse(x,344,34,17,0,0,7);g.fill();}
  if(sp.freck){g.fillStyle='rgba(150,80,50,.5)';for(const x of[138,374])for(let i=0;i<4;i++){g.beginPath();g.arc(x-14+i*9,318+(i%2)*7,3,0,7);g.fill();}}
  // mouth (small)
  g.save();g.translate(256,368);g.scale(1.4,1.4);g.translate(-256,-356);g.strokeStyle=INKC;g.lineWidth=5.5;const MX=256,MY=356;const dark='#7a2440';
  const fillStroke=()=>{g.fillStyle=dark;g.fill();g.stroke();};
  ({sm:()=>{g.beginPath();g.moveTo(MX-20,MY-4);g.quadraticCurveTo(MX,MY+10,MX+20,MY-4);g.stroke();},
    small:()=>{g.beginPath();g.moveTo(MX-12,MY);g.quadraticCurveTo(MX,MY+4,MX+12,MY);g.stroke();},
    flat:()=>{g.beginPath();g.moveTo(MX-16,MY+2);g.lineTo(MX+16,MY+2);g.stroke();},
    frown:()=>{g.beginPath();g.moveTo(MX-18,MY+8);g.quadraticCurveTo(MX,MY-6,MX+18,MY+8);g.stroke();},
    wavy:()=>{g.beginPath();g.moveTo(MX-22,MY+2);g.quadraticCurveTo(MX-11,MY-8,MX,MY+2);g.quadraticCurveTo(MX+11,MY+12,MX+22,MY+2);g.stroke();},
    o:()=>{g.beginPath();g.ellipse(MX,MY+4,9,12,0,0,7);fillStroke();},
    open1:()=>{g.beginPath();g.moveTo(MX-16,MY-2);g.quadraticCurveTo(MX,MY+16,MX+16,MY-2);g.quadraticCurveTo(MX,MY+2,MX-16,MY-2);fillStroke();},
    open2:()=>{g.beginPath();g.moveTo(MX-20,MY-4);g.quadraticCurveTo(MX,MY+28,MX+20,MY-4);g.quadraticCurveTo(MX,MY,MX-20,MY-4);fillStroke();},
    open3:()=>{g.beginPath();g.ellipse(MX,MY+8,19,20,0,0,7);fillStroke();g.fillStyle='#ff8fa3';g.beginPath();g.ellipse(MX,MY+20,11,6,0,0,7);g.fill();},
    shout:()=>{g.beginPath();g.moveTo(MX-30,MY-8);g.quadraticCurveTo(MX,MY-14,MX+30,MY-8);g.quadraticCurveTo(MX+26,MY+40,MX,MY+42);g.quadraticCurveTo(MX-26,MY+40,MX-30,MY-8);fillStroke();g.fillStyle='#ff8fa3';g.beginPath();g.ellipse(MX,MY+30,14,8,0,0,7);g.fill();},
    big:()=>{g.beginPath();g.moveTo(MX-30,MY-8);g.quadraticCurveTo(MX,MY+44,MX+30,MY-8);g.closePath();fillStroke();g.fillStyle='#fff';g.beginPath();g.moveTo(MX-24,MY-6);g.lineTo(MX+24,MY-6);g.lineTo(MX+20,MY+2);g.lineTo(MX-20,MY+2);g.fill();},
    grin:()=>{g.beginPath();g.moveTo(MX-62,MY-16);g.quadraticCurveTo(MX,MY+6,MX+62,MY-16);g.quadraticCurveTo(MX+52,MY+34,MX,MY+38);g.quadraticCurveTo(MX-52,MY+34,MX-62,MY-16);g.closePath();
      g.fillStyle='#fff';g.fill();g.save();g.clip();g.strokeStyle='#c9c2d8';g.lineWidth=3;for(let i=-3;i<=3;i++){g.beginPath();g.moveTo(MX+i*15,MY-20);g.lineTo(MX+i*15,MY+40);g.stroke();}
      g.beginPath();g.moveTo(MX-60,MY+10);g.quadraticCurveTo(MX,MY+22,MX+60,MY+10);g.stroke();g.restore();g.strokeStyle=INKC;g.lineWidth=5.5;g.stroke();},
    yes:()=>{g.beginPath();g.moveTo(MX-34,MY-10);g.quadraticCurveTo(MX,MY-4,MX+34,MY-10);g.quadraticCurveTo(MX+30,MY+36,MX,MY+38);g.quadraticCurveTo(MX-30,MY+36,MX-34,MY-10);fillStroke();
      g.fillStyle='#fff';g.beginPath();g.moveTo(MX-28,MY-8);g.lineTo(MX+28,MY-8);g.lineTo(MX+24,MY+2);g.lineTo(MX-24,MY+2);g.fill();},
  })[ex.m||'sm']();g.restore();
  if(x2.includes('sweat')){g.fillStyle='#9ed4ff';g.strokeStyle=INKC;g.lineWidth=4;g.beginPath();g.moveTo(420,120);g.quadraticCurveTo(444,165,430,178);g.quadraticCurveTo(406,182,408,160);g.closePath();g.fill();g.stroke();}
  if(x2.includes('tears')){g.fillStyle='rgba(140,200,255,.92)';for(const x of[XL,XR]){g.beginPath();g.moveTo(x-8,CY+30);g.quadraticCurveTo(x-16,CY+80,x-10,CY+120);g.lineTo(x+8,CY+120);g.quadraticCurveTo(x+12,CY+80,x+6,CY+30);g.fill();}}
  if(x2.includes('tear1')){g.fillStyle='rgba(140,200,255,.95)';g.strokeStyle=INKC;g.lineWidth=3;g.beginPath();g.ellipse(XR+24,CY+60,8,12,0,0,7);g.fill();g.stroke();}
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;cache.set(key,t);return t;}
// talk mouth from loudness envelope
function talkMouth(env,t,base){if(!env||env<0.025)return base;const k=Math.floor(t*12);if(env<0.07)return k%3===2?'small':'open1';if(env<0.14)return ['open2','open1','open2','open3'][k%4];return ['open3','open2','open3','shout'][k%4];}

// ---------------- rig ----------------
function hand(skin,s=1){const g=new THREE.Group();g.scale.setScalar(s);
  const palm=M(new THREE.SphereGeometry(0.085,16,12),skin,0.012);palm.scale.set(1,1.1,0.62);g.add(palm);
  const fing=[];for(let i=0;i<4;i++){const f=new THREE.Group();f.position.set(-0.05+i*0.033,-0.075,0);
    const m=M(new THREE.CapsuleGeometry(0.019,0.06,4,8),skin,0.008);m.position.y=-0.038;f.add(m);f.rotation.z=(i-1.5)*0.08;g.add(f);fing.push(f);}
  const th=new THREE.Group();th.position.set(0.07,-0.02,0.02);const tm=M(new THREE.CapsuleGeometry(0.021,0.05,4,8),skin,0.008);tm.position.y=-0.032;th.add(tm);th.rotation.z=0.9;g.add(th);
  g.fing=fing;g.thumb=th;return g;}
function legs(G,pants,shoe,hipY,skirt){G.legs=[-1,1].map(sd=>{const hip=new THREE.Group();hip.position.set(sd*0.13,hipY,0);G.add(hip);
  const th=M(new THREE.CapsuleGeometry(0.095,0.26,6,12),pants,0.014);th.position.y=-0.19;hip.add(th);
  const kn=new THREE.Group();kn.position.y=-0.38;hip.add(kn);
  const sh=M(new THREE.CapsuleGeometry(0.085,0.24,6,12),pants,0.014);sh.position.y=-0.17;kn.add(sh);
  const ft=M(new THREE.SphereGeometry(0.11,14,10),shoe,0.012);ft.scale.set(0.95,0.6,1.5);ft.position.set(0,-0.34,0.06);kn.add(ft);hip.knee=kn;return hip;});}
const HR=0.46;
const FACEGEO=new THREE.SphereGeometry(HR*1.004,48,36,Math.PI/2-0.76,1.52,0.86,1.4);
function hair(head,o){const hc=o.hairC,st=o.hair;const add=(m)=>{head.add(m);return m;};
  // solid cap that covers the forehead down to the brows
  const cap=add(M(new THREE.SphereGeometry(HR*1.055,48,30,0,Math.PI*2,0,1.1),hc,0.02));cap.rotation.x=0.14;
  if(st!=='short'){const back=add(M(new THREE.SphereGeometry(HR*1.075,40,30,Math.PI*0.88,Math.PI*1.24,0.25,2.0),hc,0.02));}
  else{const back=add(M(new THREE.SphereGeometry(HR*1.065,40,30,Math.PI*1.0,Math.PI*1.0,0.3,1.5),hc,0.02));}
  // fringe edge bumps so the cap reads as hair
  for(let i=0;i<7;i++){const a=(i-3)*0.26;const b=add(M(new THREE.SphereGeometry(0.075,12,10),hc,0.01));
    const th=1.24+(i%2)*0.04;b.position.set(Math.sin(a)*Math.sin(th)*HR*1.03,Math.cos(th)*HR*1.03+0.01,Math.cos(a)*Math.sin(th)*HR*1.03);b.scale.set(1.25,0.75,0.6);b.lookAt(0,0,0);}
  const G={};
  if(st==='long'){const lb=add(M(new THREE.CapsuleGeometry(0.36,0.55,8,16),hc,0.02));lb.scale.set(1.15,1,0.45);lb.position.set(0,-0.5,-0.22);G.longB=lb;G.locks=[];
    for(const sd of[-1,1]){const l=add(M(new THREE.CapsuleGeometry(0.1,0.62,6,12),hc,0.016));l.scale.set(1,1,0.6);l.position.set(sd*0.42,-0.34,0.04);l.rotation.z=sd*0.12;G.locks.push(l);}}
  if(st==='bun'){const bun=add(M(new THREE.SphereGeometry(0.19,20,16),hc,0.016));bun.position.set(0,0.46,-0.12);G.bun=bun;
    for(const sd of[-1,1]){const l=add(M(new THREE.CapsuleGeometry(0.08,0.22,6,12),hc,0.012));l.scale.set(1,1,0.6);l.position.set(sd*0.42,-0.1,0.1);}}
  if(st==='bob'){const bob=add(M(new THREE.SphereGeometry(HR*1.12,40,30,Math.PI*0.75,Math.PI*1.5,0.5,1.55),hc,0.02));}
  if(st==='pony'){const p=add(M(new THREE.CapsuleGeometry(0.12,0.45,6,12),hc,0.016));p.position.set(0,0.05,-0.55);p.rotation.x=0.5;}
  if(st==='curly'){for(let i=0;i<14;i++){const a=i/14*Math.PI*2;const b=add(M(new THREE.SphereGeometry(0.15,12,10),hc,0.012));b.position.set(Math.sin(a)*0.42,0.18+Math.cos(i*1.7)*0.12,Math.cos(a)*0.38-0.05);}}
  return G;}
function makeChar(o){
  o=Object.assign({skin:'#f7d5c0',iris:'#6b4aa8',brow:'#4a2c20',top:'#b9a0de',top2:null,bottom:'#4a5f8f',shoe:'#f2f2f2',hair:'long',hairC:'#4a2c20',lash:true,id:'x'},o);
  const G=new THREE.Group();const skin=skinM(o.skin);const top2=o.top2||o.top;
  if(o.skirt){const sk=M(new THREE.CylinderGeometry(0.26,0.38,0.42,24),o.bottom,0.016);sk.position.y=0.62;G.add(sk);legs(G,o.skin,o.shoe,0.62);G.legs.forEach(l=>l.scale.set(0.8,0.85,0.8));}
  else legs(G,o.bottom,o.shoe,0.78);
  const torso=new THREE.Group();torso.position.y=0.8;G.add(torso);G.baseY=0.8;
  const body=M(new THREE.CapsuleGeometry(0.3,0.45,8,20),o.top,0.02);body.scale.set(1,1,0.82);body.position.y=0.3;torso.add(body);G.body=body;
  if(o.collar!==false){const cuff=M(new THREE.TorusGeometry(0.16,0.035,8,24),top2,0.012);cuff.rotation.x=Math.PI/2;cuff.position.y=0.76;torso.add(cuff);}
  const neck=M(new THREE.CylinderGeometry(0.07,0.08,0.12,12),skin,0);neck.position.y=0.8;torso.add(neck);
  const head=new THREE.Group();head.position.y=1.24;torso.add(head);
  head.add(M(new THREE.SphereGeometry(HR,48,36),skin,0.022));
  const sp={id:o.id,iris:o.iris,brow:o.brow,lash:o.lash,browW:o.browW,freck:o.freck};
  const faceMat=new THREE.MeshToonMaterial({map:face(sp,{e:'open',m:'sm'}),gradientMap:gmS,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2});
  const fm=new THREE.Mesh(FACEGEO,faceMat);fm.receiveShadow=true;head.add(fm);
  const H=hair(head,o);Object.assign(G,H);
  if(o.glasses){const gl=new THREE.Group();head.add(gl);const gm=toon(o.glasses);for(const sd of[-1,1]){const r=new THREE.Mesh(new THREE.TorusGeometry(0.105,0.013,8,28),gm);r.position.set(sd*0.15,0.0,HR*0.99);r.rotation.y=sd*0.15;gl.add(r);}
    const br=new THREE.Mesh(new THREE.CylinderGeometry(0.01,0.01,0.09,6),gm);br.rotation.z=Math.PI/2;br.position.set(0,0.02,HR*1.02);gl.add(br);G.glasses=gl;}
  if(o.beanie){const b=M(new THREE.SphereGeometry(HR*1.1,40,24,0,Math.PI*2,0,1.05),o.beanie,0.02);b.rotation.x=0.12;head.add(b);
    const rim=M(new THREE.TorusGeometry(HR*0.98,0.06,10,40),o.beanie,0.012);rim.rotation.x=Math.PI/2-0.12;rim.position.y=HR*0.44;rim.position.z=0.03;head.add(rim);
    const pom=M(new THREE.SphereGeometry(0.11,14,12),'#fff3e0',0.01);pom.position.set(0,HR*1.12,-0.06);head.add(pom);}
  if(o.clip){const star=new THREE.Shape();for(let i=0;i<10;i++){const a=i/10*Math.PI*2+Math.PI/2,r=i%2?0.035:0.08;star[i?'lineTo':'moveTo'](Math.cos(a)*r,Math.sin(a)*r);}
    const cl=M(new THREE.ExtrudeGeometry(star,{depth:0.02,bevelEnabled:false}),'#f5c542',0.01,{emissive:'#6b4a00'});cl.position.set(0.32,0.3,0.3);cl.rotation.set(-0.5,0.6,0.2);head.add(cl);}
  if(o.tie){const t=M(new THREE.ConeGeometry(0.06,0.34,4),o.tie,0.008);t.rotation.x=Math.PI;t.position.set(0,0.52,0.25);torso.add(t);}
  const arm=(sd)=>{const sh=new THREE.Group();sh.position.set(sd*0.33,0.6,0);torso.add(sh);
    const up=M(new THREE.CapsuleGeometry(0.085,0.3,6,12),o.top,0.014);up.position.y=-0.2;sh.add(up);
    const el=new THREE.Group();el.position.y=-0.38;sh.add(el);
    const lo=M(new THREE.CapsuleGeometry(0.075,0.26,6,12),o.sleeve||o.top,0.014);lo.position.y=-0.15;el.add(lo);
    const h=hand(skin,1.08);h.position.y=-0.41;if(sd>0)h.scale.x*=-1;el.add(h);sh.el=el;sh.hand=h;return sh;};
  G.armL=arm(-1);G.armR=arm(1);G.head=head;G.torso=torso;G.faceMat=faceMat;G.sp=sp;G.o=o;
  G.expr={e:'open',m:'sm'};
  G.setExpr=(ex)=>{faceMat.map=face(sp,ex);};
  return G;}

// ---------------- cat ----------------
function catFace(kind){const c=document.createElement('canvas');c.width=512;c.height=497;const g=c.getContext('2d');g.lineCap='round';
  for(const x of[170,342]){g.fillStyle='#fff7c8';g.beginPath();g.ellipse(x,230,46,46,0,0,7);g.fill();g.fillStyle='#8bc34a';g.beginPath();g.ellipse(x,236,30,36,0,0,7);g.fill();
    g.fillStyle='#1d1233';g.beginPath();g.ellipse(x,236,kind==='wide'?20:8,28,0,0,7);g.fill();g.fillStyle='#fff';g.beginPath();g.arc(x+12,222,7,0,7);g.fill();
    const lid=kind==='smug'?30:kind==='wide'?0:18;if(lid){g.globalCompositeOperation='destination-out';g.beginPath();g.rect(x-50,150,100,80);g.fill();g.beginPath();g.ellipse(x,230,50,lid,0,Math.PI,0);g.fill();g.globalCompositeOperation='source-over';}
    g.strokeStyle=INKC;g.lineWidth=8;g.beginPath();if(lid)g.ellipse(x,230,46,lid,0,Math.PI,0);else g.ellipse(x,230,46,46,0,Math.PI,0);g.stroke();}
  g.fillStyle='#fbe3c4';g.beginPath();g.ellipse(256,330,80,56,0,0,7);g.fill();
  g.fillStyle='#ff8fa3';g.beginPath();g.moveTo(236,300);g.lineTo(276,300);g.lineTo(256,322);g.closePath();g.fill();
  g.strokeStyle=INKC;g.lineWidth=7;g.beginPath();g.moveTo(256,322);g.lineTo(256,336);g.moveTo(226,338);g.quadraticCurveTo(241,354,256,336);g.quadraticCurveTo(271,354,286,338);g.stroke();
  if(kind==='talk'){g.fillStyle='#8a2f45';g.beginPath();g.ellipse(256,352,16,12,0,0,7);g.fill();g.stroke();}
  g.lineWidth=4;for(const s of[-1,1])for(let i=0;i<3;i++){g.beginPath();g.moveTo(256+s*70,322+i*12);g.lineTo(256+s*170,306+i*20);g.stroke();}
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t;}
const CF={smug:catFace('smug'),half:catFace('half'),wide:catFace('wide'),talk:catFace('talk')};
function makeCat(fur='#9a9aa6',belly='#e9e6ef'){const G=new THREE.Group();
  const body=M(new THREE.SphereGeometry(0.22,24,18),fur,0.014);body.scale.set(0.9,1.15,1.0);body.position.y=0.25;G.add(body);
  const chest=M(new THREE.SphereGeometry(0.14,16,12),belly,0.01);chest.position.set(0,0.28,0.12);G.add(chest);
  for(const sd of[-1,1]){const p=M(new THREE.SphereGeometry(0.07,12,10),belly,0.008);p.scale.set(1,0.7,1.4);p.position.set(sd*0.08,0.04,0.16);G.add(p);
    const hp=M(new THREE.SphereGeometry(0.12,14,10),fur,0.01);hp.scale.set(0.8,0.9,1.2);hp.position.set(sd*0.13,0.1,0.02);G.add(hp);}
  const head=new THREE.Group();head.position.y=0.58;G.add(head);const R=0.2;
  head.add(M(new THREE.SphereGeometry(R,40,30),fur,0.014));
  const faceMat=new THREE.MeshToonMaterial({map:CF.half,gradientMap:gmS,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2});
  head.add(new THREE.Mesh(new THREE.SphereGeometry(R*1.006,40,30,Math.PI/2-0.76,1.52,0.86,1.4),faceMat));
  for(const sd of[-1,1]){const e=M(new THREE.ConeGeometry(0.075,0.15,12),fur,0.01);e.position.set(sd*0.12,0.16,-0.01);e.rotation.z=-sd*0.35;head.add(e);
    const ei=new THREE.Mesh(new THREE.ConeGeometry(0.045,0.1,10),toon('#ff9aa2'));ei.position.set(sd*0.12,0.155,0.03);ei.rotation.z=-sd*0.35;head.add(ei);}
  const col=M(new THREE.TorusGeometry(0.11,0.02,8,24),'#e86a7b',0.004);col.rotation.x=Math.PI/2;col.position.y=0.42;G.add(col);
  const bell=M(new THREE.SphereGeometry(0.03,10,8),'#f5c542',0.004);bell.position.set(0,0.39,0.11);G.add(bell);
  const tail=new THREE.Group();tail.position.set(0,0.1,-0.18);G.add(tail);
  const tc=new THREE.CatmullRomCurve3([new THREE.Vector3(0,0,0),new THREE.Vector3(0.05,0.05,-0.15),new THREE.Vector3(0.18,0.2,-0.2),new THREE.Vector3(0.22,0.38,-0.12)]);
  tail.add(M(new THREE.TubeGeometry(tc,20,0.035,8),fur,0.008));
  G.head=head;G.tail=tail;G.faceMat=faceMat;G.CF=CF;return G;}

// ---------------- props ----------------
function canvasTex(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return {c,g:c.getContext('2d'),t};}
// phone with a live screen
function makePhone(){const G=new THREE.Group();
  const body=M(new RoundedBoxGeometry(0.16,0.32,0.022,3,0.02),'#2b2540',0.006);G.add(body);
  const case_=M(new RoundedBoxGeometry(0.168,0.328,0.018,3,0.022),'#ff9aa2',0);case_.position.z=-0.005;G.add(case_);
  const S=canvasTex(540,1080);const scr=new THREE.Mesh(new THREE.PlaneGeometry(0.146,0.292),new THREE.MeshBasicMaterial({map:S.t,toneMapped:false,color:'#d0d0d0'}));scr.position.z=0.0115;G.add(scr);
  G.screen=scr;let lastKey='';
  G.draw=(st)=>{const key=JSON.stringify(st);if(key===lastKey)return;lastKey=key;drawPhone(S.g,st);S.t.needsUpdate=true;};
  return G;}
function rr(g,x,y,w,h,r){g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath();}
function wrap(g,text,maxW){const words=text.split(' ');const L=[''];for(const w of words){const t=(L.at(-1)+' '+w).trim();if(g.measureText(t).width>maxW&&L.at(-1))L.push(w);else L[L.length-1]=t;}return L;}
function drawPhone(g,st){const W=540,H=1080;
  // status bar
  const bg=st.bg||'#f4f0fb';g.fillStyle=bg;g.fillRect(0,0,W,H);
  g.fillStyle='#2b1d4e';g.font='600 30px Inter, sans-serif';g.textAlign='left';g.fillText(st.time||'7:00',36,48);
  const bat=st.bat??80;g.strokeStyle='#2b1d4e';g.lineWidth=3;rr(g,W-110,24,64,30,7);g.stroke();g.fillStyle=bat<15?'#e5484d':'#2b1d4e';g.fillRect(W-105,29,Math.max(3,54*bat/100),20);g.fillRect(W-44,32,5,14);
  g.font='600 24px Inter, sans-serif';g.textAlign='right';g.fillStyle=bat<15?'#e5484d':'#2b1d4e';g.fillText(bat+'%',W-118,48);
  if(st.app==='lock'){const gr=g.createLinearGradient(0,0,0,H);gr.addColorStop(0,'#7b5cc4');gr.addColorStop(1,'#f3a6c3');g.fillStyle=gr;g.fillRect(0,64,W,H);
    g.fillStyle='#fff';g.textAlign='center';g.font='700 150px Inter, sans-serif';g.fillText(st.clock||'7:00',W/2,290);g.font='500 32px Inter, sans-serif';g.fillText(st.date||'Saturday',W/2,340);
    (st.notifs||[]).forEach((n,i)=>{const y=400+i*118;g.fillStyle='rgba(255,255,255,.88)';rr(g,26,y,W-52,104,24);g.fill();
      g.fillStyle=n.c||'#8c63c9';g.beginPath();g.arc(84,y+52,30,0,7);g.fill();g.fillStyle='#fff';g.font='700 30px Inter, sans-serif';g.fillText(n.from[0],84,y+63);
      g.textAlign='left';g.fillStyle='#2b1d4e';g.font='700 28px Inter, sans-serif';g.fillText(n.from,130,y+42);g.font='400 26px Inter, sans-serif';g.fillStyle='#4a3f66';
      let tx=n.text;while(g.measureText(tx).width>360&&tx.length>4)tx=tx.slice(0,-2);if(tx!==n.text)tx+='…';g.fillText(tx,130,y+80);g.textAlign='center';});
    if(st.count){g.fillStyle='#e5484d';g.beginPath();g.arc(W-70,400,40,0,7);g.fill();g.fillStyle='#fff';g.font='800 38px Inter, sans-serif';g.fillText(st.count,W-70,414);}
    return;}
  if(st.app==='battery'){g.fillStyle='#1b1626';g.fillRect(0,64,W,H);g.strokeStyle='#fff';g.lineWidth=12;rr(g,120,360,300,150,26);g.stroke();g.fillStyle='#fff';g.fillRect(420,405,24,60);
    g.fillStyle='#e5484d';g.fillRect(138,378,Math.max(10,264*bat/100),114);g.fillStyle='#fff';g.font='800 90px Inter, sans-serif';g.textAlign='center';g.fillText(bat+'%',W/2,660);g.font='500 30px Inter, sans-serif';g.fillText('Low battery',W/2,712);return;}
  if(st.app==='cal'){g.fillStyle='#fff';g.fillRect(0,64,W,H);g.fillStyle='#2b1d4e';g.font='800 46px Inter, sans-serif';g.textAlign='left';g.fillText(st.title||'This week',36,140);
    (st.rows||[]).forEach((r,i)=>{const y=180+i*104;g.fillStyle=r.c||'#e86a7b';rr(g,30,y,W-60,90,18);g.fill();g.fillStyle='#fff';g.font='700 28px Inter, sans-serif';g.fillText(r.d,54,y+38);g.font='500 26px Inter, sans-serif';g.fillText(r.t,54,y+72);});return;}
  // chat
  g.fillStyle='#ece6f7';g.fillRect(0,176,W,H);g.fillStyle='#fff';g.fillRect(0,64,W,110);g.fillStyle=st.c||'#8c63c9';g.beginPath();g.arc(70,119,34,0,7);g.fill();g.fillStyle='#fff';g.textAlign='center';g.font='700 34px Inter, sans-serif';g.fillText((st.name||'?')[0],70,131);
  g.textAlign='left';g.fillStyle='#2b1d4e';g.font='800 40px Inter, sans-serif';g.fillText(st.name||'',120,118);g.font='400 22px Inter, sans-serif';g.fillStyle='#7a7092';g.fillText(st.sub||'online',120,146);
  g.fillStyle='#e9e3f5';g.fillRect(0,174,W,2);
  let y=H-120;const items=[...(st.msgs||[])];if(st.typing)items.push({from:'them',typing:1});
  const lay=items.map(m=>{g.font='600 42px Inter, sans-serif';const L=m.typing?['   ']:wrap(g,m.text,400);const w=Math.max(...L.map(l=>g.measureText(l).width))+50;return {m,L,w,h:L.length*52+36};});
  for(let i=lay.length-1;i>=0;i--){const {m,L,w,h}=lay[i];y-=h+16;if(y<190)break;const me=m.from==='me';const x=me?W-30-w:30;
    g.fillStyle=me?(m.no?'#2fbf71':'#8c63c9'):'#ffffff';rr(g,x,y,w,h,24);g.fill();if(!me){g.strokeStyle='#ddd5ee';g.lineWidth=2;g.stroke();}
    if(m.typing){g.fillStyle='#9a90b3';for(let k=0;k<3;k++){g.beginPath();g.arc(x+28+k*22,y+h/2,8,0,7);g.fill();}continue;}
    g.fillStyle=me?'#fff':'#2b1d4e';g.font='600 42px Inter, sans-serif';L.forEach((l,j)=>g.fillText(l,x+25,y+56+j*52));}
  g.fillStyle='#fff';g.fillRect(0,H-96,W,96);g.fillStyle='#efeaf7';rr(g,24,H-80,W-48,62,30);g.fill();g.fillStyle='#9a90b3';g.font='400 26px Inter, sans-serif';g.fillText(st.draft||'Message',50,H-40);}
// wall calendar that can fill up and cry
function makeCalendar(){const G=new THREE.Group();const S=canvasTex(512,640);
  const m=new THREE.Mesh(new THREE.PlaneGeometry(0.8,1.0),toon('#fff',{map:S.t}));G.add(m);const back=M(new THREE.BoxGeometry(0.82,1.02,0.02),'#fbf7f0',0.006);back.position.z=-0.012;G.add(back);
  const ring=M(new THREE.TorusGeometry(0.03,0.008,6,12),'#888',0);ring.position.set(0,0.5,0.01);G.add(ring);
  const drops=[];for(let i=0;i<6;i++){const d=new THREE.Mesh(new THREE.SphereGeometry(0.025,10,8),toon('#8fd0ff'));d.scale.set(0.8,1.2,0.8);G.add(d);drops.push(d);}G.drops=drops;
  let last='';G.draw=(fill,cry)=>{const key=fill+'|'+cry;if(key===last)return;last=key;const g=S.g;
    g.fillStyle='#fff';g.fillRect(0,0,512,640);g.fillStyle='#e86a7b';g.fillRect(0,0,512,110);g.fillStyle='#fff';g.font='800 58px Inter, sans-serif';g.textAlign='center';g.fillText('THIS WEEK',256,76);
    const D=['MON','TUE','WED','THU','FRI','SAT','SUN'];for(let i=0;i<7;i++){const x=20+(i%4)*120,y=130+Math.floor(i/4)*190;g.strokeStyle='#d9d1e8';g.lineWidth=4;g.strokeRect(x,y,110,170);
      g.fillStyle='#2b1d4e';g.font='700 26px Inter, sans-serif';g.fillText(D[i],x+55,y+34);
      if(String(fill).split(',').filter(x=>x!=='').map(Number).includes(i)){g.fillStyle=['#8c63c9','#e86a7b','#f5a623','#3fa7d6'][i%4];g.fillRect(x+8,y+46,94,116);g.fillStyle='#fff';g.font='800 30px Inter, sans-serif';g.fillText('YES',x+55,y+112);}}
    if(cry){g.fillStyle='#2b1d4e';for(const x of[176,336]){g.beginPath();g.ellipse(x,560,20,10,0,Math.PI,0);g.lineWidth=8;g.strokeStyle='#2b1d4e';g.stroke();}
      g.beginPath();g.moveTo(216,612);g.quadraticCurveTo(256,586,296,612);g.stroke();g.fillStyle='#8fd0ff';for(const x of[176,336]){g.beginPath();g.ellipse(x,585,8,13,0,0,7);g.fill();}}
    S.t.needsUpdate=true;};
  return G;}
// little alarm clock with digits
function makeClock(){const G=new THREE.Group();const S=canvasTex(256,128);
  const b=M(new RoundedBoxGeometry(0.34,0.2,0.14,3,0.04),'#e86a7b',0.01);G.add(b);
  const s=new THREE.Mesh(new THREE.PlaneGeometry(0.27,0.135),new THREE.MeshBasicMaterial({map:S.t,toneMapped:false}));s.position.z=0.071;G.add(s);
  for(const sd of[-1,1]){const bell=M(new THREE.SphereGeometry(0.06,12,8,0,Math.PI*2,0,Math.PI/2),'#f5c542',0.006);bell.position.set(sd*0.11,0.11,0);bell.rotation.z=-sd*0.4;G.add(bell);}
  let last='';G.draw=(txt,red)=>{const k=txt+red;if(k===last)return;last=k;const g=S.g;g.fillStyle='#16121f';g.fillRect(0,0,256,128);g.fillStyle=red?'#ff5468':'#7dffb0';g.font='800 84px Inter, sans-serif';g.textAlign='center';g.fillText(txt,128,98);S.t.needsUpdate=true;};
  return G;}
function makePlates(n=28){const G=new THREE.Group();const P=[];
  for(let i=0;i<n;i++){const p=M(new THREE.CylinderGeometry(0.17,0.13,0.03,22),['#ffffff','#f6efe4','#cfe3f5','#ffd6dc'][i%4],0.006);G.add(p);P.push(p);}
  G.plates=P;G.layout=(wob=0)=>{P.forEach((p,i)=>{const col=Math.floor(i/14),k=i%14;p.position.set(col*0.36-0.18+Math.sin(k*1.7)*0.02+Math.sin(k*0.9)*wob*k*0.004,0.02+k*0.033,Math.cos(k*2.3)*0.015);p.rotation.z=Math.sin(k*3.1)*0.06+wob*0.01*k*0.1;});};
  G.layout(0);
  for(let i=0;i<4;i++){const c=M(new THREE.CylinderGeometry(0.05,0.045,0.11,12),['#e86a7b','#3fa7d6','#f5c542','#7fbf8e'][i],0.004);c.position.set(-0.45+i*0.06,0.06,0.18+(i%2)*0.08);G.add(c);}
  return G;}
function makeSuitcase(col){const G=new THREE.Group();const b=M(new RoundedBoxGeometry(0.55,0.75,0.28,3,0.05),col,0.012);b.position.y=0.42;G.add(b);
  for(const y of[0.25,0.6]){const s=M(new THREE.BoxGeometry(0.56,0.04,0.29),'#2b1d4e',0);s.position.y=y;G.add(s);}
  const h=M(new THREE.TorusGeometry(0.08,0.018,6,12,Math.PI),'#2b1d4e',0.004);h.position.y=0.8;G.add(h);
  for(const sd of[-1,1]){const w=M(new THREE.CylinderGeometry(0.035,0.035,0.03,10),'#222',0);w.rotation.z=Math.PI/2;w.position.set(sd*0.2,0.035,0);G.add(w);}
  const st=M(new THREE.CircleGeometry(0.07,16),'#fff3a8',0);st.position.set(0.1,0.5,0.143);G.add(st);return G;}
function makeKeys(){const G=new THREE.Group();const r=M(new THREE.TorusGeometry(0.03,0.006,6,16),'#cfd3da',0);G.add(r);
  for(let i=0;i<2;i++){const k=M(new THREE.BoxGeometry(0.02,0.09,0.006),'#d9b24a',0.002);k.position.set(-0.01+i*0.02,-0.07,0);k.rotation.z=(i-0.5)*0.5;G.add(k);}
  const fob=M(new RoundedBoxGeometry(0.05,0.07,0.02,2,0.01),'#2b2540',0.003);fob.position.set(0.04,-0.06,0);G.add(fob);return G;}
function makeMug(col='#ffffff'){const G=new THREE.Group();const c=M(new THREE.CylinderGeometry(0.06,0.055,0.12,16),col,0.006);G.add(c);const h=M(new THREE.TorusGeometry(0.035,0.01,6,12),col,0.003);h.position.x=0.065;G.add(h);return G;}
function makePod(){const p=M(new THREE.CylinderGeometry(0.035,0.025,0.035,16),'#c9a34a',0.004);return p;}
function makeBalloon(col){const G=new THREE.Group();const b=M(new THREE.SphereGeometry(0.17,18,14),col,0.01);b.scale.set(1,1.2,1);G.add(b);
  const s=new THREE.Mesh(new THREE.CylinderGeometry(0.003,0.003,0.9,4),new THREE.MeshBasicMaterial({color:'#ddd'}));s.position.y=-0.65;G.add(s);return G;}
function makeNote(text){const S=canvasTex(256,256);const g=S.g;g.fillStyle='#fff3a0';g.fillRect(0,0,256,256);g.fillStyle='#5a4a1a';g.font='44px Caveat';g.textAlign='center';
  const L=wrap(g,text,220);L.forEach((l,i)=>g.fillText(l,128,60+i*46));S.t.needsUpdate=true;
  return new THREE.Mesh(new THREE.PlaneGeometry(0.22,0.22),toon('#fff',{map:S.t,side:THREE.DoubleSide}));}

return {face,talkMouth,makeChar,makeCat,makePhone,makeCalendar,makeClock,makePlates,makeSuitcase,makeKeys,makeMug,makePod,makeBalloon,makeNote,hand,HR};}

// Mia's permanent home set. One floor, metres, y up. Rooms:
//  bedroom   x -3.5..3.5  z -3.5..3.5  (door east, z 0.55..2.05)
//  hallway   x  3.5..5.1  z -3.5..8.0  (front door at south end)
//  living+kitchen x 5.1..13.1 z -3.5..4.5 (arch from hallway z -0.6..1.6)
//  bathroom  x  0.0..3.5  z  3.5..7.0  (door from hallway z 4.4..5.9)
// buildHome() returns lights, animated bits and character anchors; setRoom(name) moves the sun/shadows.
export async function buildHome({THREE,S,M,toon,RoundedBoxGeometry}){
const H=3.4, DOOR_H=2.85, DOOR_W=1.5;

// ===== generic helpers =====
function tex(w,h,draw,rep){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;if(rep){t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rep[0],rep[1]);}return t;}
// wall plane along x (axis 'x', fixed z) or along z (axis 'z', fixed x), facing dir (+1/-1), with openings [[a,b,top]]
function wallP(axis,fixed,from,to,dir,col,openings=[],map=null){
  const mat=toon(col,map?{map}:{});const g=new THREE.Group();room.add(g);
  const piece=(a,b,y0,y1)=>{if(b-a<0.01||y1-y0<0.01)return;const m=new THREE.Mesh(new THREE.PlaneGeometry(b-a,y1-y0),mat);m.receiveShadow=true;
    const c=(a+b)/2,cy=(y0+y1)/2;if(axis==='x'){m.position.set(c,cy,fixed);m.rotation.y=dir>0?0:Math.PI;}else{m.position.set(fixed,cy,c);m.rotation.y=dir>0?Math.PI/2:-Math.PI/2;}g.add(m);};
  let cur=from;const ops=[...openings].sort((p,q)=>p[0]-q[0]);
  for(const [a,b,top,bot=0] of ops){piece(cur,a,0,H);piece(a,b,top,H);if(bot>0)piece(a,b,0,bot);cur=b;}piece(cur,to,0,H);
  // baseboard
  const bb=(a,b)=>{if(b-a<0.05)return;const m=M(new THREE.BoxGeometry(axis==='x'?b-a:0.03,0.13,axis==='x'?0.03:b-a),'#f7f1ea',0);const c=(a+b)/2;
    if(axis==='x')m.position.set(c,0.065,fixed+dir*0.015);else m.position.set(fixed+dir*0.015,0.065,c);g.add(m);};
  cur=from;for(const [a,b,top,bot=0] of ops){bb(cur,a);if(bot>0)bb(a,b);cur=b;}bb(cur,to);return g;}
function floorP(x0,x1,z0,z1,map,col='#ffffff'){const m=new THREE.Mesh(new THREE.PlaneGeometry(x1-x0,z1-z0),toon(col,{map}));m.rotation.x=-Math.PI/2;m.position.set((x0+x1)/2,0.001,(z0+z1)/2);m.receiveShadow=true;room.add(m);return m;}
function ceilP(x0,x1,z0,z1,col='#f7f3fa'){const m=new THREE.Mesh(new THREE.PlaneGeometry(x1-x0,z1-z0),toon(col));m.rotation.x=Math.PI/2;m.position.set((x0+x1)/2,H,(z0+z1)/2);room.add(m);}
// door frame (casing) around an opening on a wall
function casing(axis,fixed,a,b,top,dir){const c='#fbf7f0',t=0.09;const add=(w,h,d,x,y,z)=>{const m=M(new THREE.BoxGeometry(w,h,d),c,0.008);m.position.set(x,y,z);room.add(m);};
  for(const s of[-1,1]){const off=fixed+s*0.05;
    if(axis==='z'){add(0.04,top+t,t,off,(top+t)/2,a-t/2);add(0.04,top+t,t,off,(top+t)/2,b+t/2);add(0.04,t,b-a+2*t,off,top+t/2,(a+b)/2);}
    else{add(t,top+t,0.04,a-t/2,(top+t)/2,off);add(t,top+t,0.04,b+t/2,(top+t)/2,off);add(b-a+2*t,t,0.04,(a+b)/2,top+t/2,off);}}}
function doorLeaf(axis,fixed,hinge,width,open,col='#f2e7da',knobSide=1){const d=new THREE.Group();d.position.set(axis==='z'?fixed:hinge,0,axis==='z'?hinge:fixed);
  const p=M(new RoundedBoxGeometry(axis==='z'?0.05:width,DOOR_H-0.03,axis==='z'?width:0.05,2,0.015),col,0.01);
  if(axis==='z')p.position.set(0,(DOOR_H-0.03)/2,knobSide*width/2);else p.position.set(knobSide*width/2,(DOOR_H-0.03)/2,0);d.add(p);
  for(const k of[-1,1]){const kn=M(new THREE.SphereGeometry(0.045,12,10),'#d9b24a',0.006);if(axis==='z')kn.position.set(k*0.05,1.05,knobSide*(width-0.12));else kn.position.set(knobSide*(width-0.12),1.05,k*0.05);d.add(kn);}
  // two raised panels
  for(const py of[0.75,2.0]){const pn=M(new THREE.BoxGeometry(axis==='z'?0.07:width*0.7,0.8,axis==='z'?width*0.7:0.07),col,0.004);if(axis==='z')pn.position.set(0,py,knobSide*width/2);else pn.position.set(knobSide*width/2,py,0);d.add(pn);}
  d.rotation.y=open;room.add(d);return d;}
const wood=tex(1024,1024,(g)=>{for(let i=0;i<16;i++){g.fillStyle=i%2?'#a8734c':'#b27d55';g.fillRect(0,i*64,1024,64);g.strokeStyle='#7d4f32';g.lineWidth=3;g.strokeRect((i*373)%1024-1024,i*64,1024,64);g.strokeRect((i*373)%1024,i*64,1024,64);}},[2,2]);
const woodLight=tex(1024,1024,(g)=>{for(let i=0;i<16;i++){g.fillStyle=i%2?'#c99a6e':'#d2a679';g.fillRect(0,i*64,1024,64);g.strokeStyle='#9c7048';g.lineWidth=3;g.strokeRect((i*373)%1024-1024,i*64,1024,64);g.strokeRect((i*373)%1024,i*64,1024,64);}},[3,3]);
const tiles=(a,b,n,line='#d9dee6')=>tex(512,512,(g)=>{const s=512/n;for(let y=0;y<n;y++)for(let x=0;x<n;x++){g.fillStyle=(x+y)%2?a:b;g.fillRect(x*s,y*s,s,s);}g.strokeStyle=line;g.lineWidth=4;for(let i=0;i<=n;i++){g.beginPath();g.moveTo(i*s,0);g.lineTo(i*s,512);g.moveTo(0,i*s);g.lineTo(512,i*s);g.stroke();}},[4,4]);
const subway=tex(512,512,(g)=>{g.fillStyle='#f6f4ef';g.fillRect(0,0,512,512);g.strokeStyle='#d8d3c8';g.lineWidth=4;for(let y=0;y<16;y++){g.beginPath();g.moveTo(0,y*32);g.lineTo(512,y*32);g.stroke();for(let x=0;x<5;x++){const xx=x*128+(y%2)*64;g.beginPath();g.moveTo(xx,y*32);g.lineTo(xx,y*32+32);g.stroke();}}},[3,1]);
const skyView=(seed)=>tex(1024,700,(g)=>{const gr=g.createLinearGradient(0,0,0,700);gr.addColorStop(0,'#8fcbff');gr.addColorStop(.65,'#ffe6c8');gr.addColorStop(1,'#ffd9a8');g.fillStyle=gr;g.fillRect(0,0,1024,700);
  g.fillStyle='rgba(255,255,255,.85)';for(let c=0;c<3;c++){const x=(seed*300+c*330)%1024,y=90+c*40;for(let k=0;k<5;k++){g.beginPath();g.arc(x+k*34-60,y+(k%2)*-14,30+(k%3)*8,0,7);g.fill();}}
  const cols=['#e9b8c8','#c8d8f0','#f2d7a6','#d4c4ee'];for(let i=0;i<9;i++){const x=i*120+((seed*37)%60),h=140+((i+seed)*53)%160;g.fillStyle=cols[(i+seed)%4];g.fillRect(x,700-h-100,96,h+100);g.fillStyle='rgba(255,255,255,.55)';for(let r=0;r<h/40;r++)for(let q=0;q<3;q++)g.fillRect(x+12+q*28,700-h-80+r*40,16,22);}
  for(let i=0;i<10;i++){const x=i*115;g.fillStyle=i%2?'#6fbf84':'#86cf8f';g.beginPath();g.arc(x,640,70,0,7);g.fill();g.beginPath();g.arc(x+45,600,55,0,7);g.fill();}});
// window with frame, glass view and sill on a wall
function windowOn(axis,fixed,center,w,h,y0,dir,view){const g=new THREE.Group();room.add(g);
  const v=new THREE.Mesh(new THREE.PlaneGeometry(w*2.2,h*2.2),new THREE.MeshBasicMaterial({map:view}));
  const f=(ww,hh,dd,x,y,z)=>{const m=M(new THREE.BoxGeometry(ww,hh,dd),'#fbf7f0',0.008);m.position.set(x,y,z);g.add(m);};
  const yc=y0+h/2;
  if(axis==='z'){v.position.set(fixed-dir*1.6,yc,center);v.rotation.y=dir>0?Math.PI/2:-Math.PI/2;
    f(0.14,h+0.12,0.08,fixed,yc,center-w/2);f(0.14,h+0.12,0.08,fixed,yc,center+w/2);f(0.14,0.08,w,fixed,y0+h,center);f(0.25,0.06,w+0.2,fixed+dir*0.08,y0-0.03,center);f(0.06,h,0.05,fixed,yc,center);f(0.06,0.05,w,fixed,yc,center);}
  else{v.position.set(center,yc,fixed-dir*1.6);v.rotation.y=dir>0?0:Math.PI;
    f(0.08,h+0.12,0.14,center-w/2,yc,fixed);f(0.08,h+0.12,0.14,center+w/2,yc,fixed);f(w,0.08,0.14,center,y0+h,fixed);f(w+0.2,0.06,0.25,center,y0-0.03,fixed+dir*0.08);f(0.05,h,0.06,center,yc,fixed);f(w,0.05,0.06,center,yc,fixed);}
  g.add(v);return g;}
function plant(x,z,s=1,pot='#e9a07a'){const p=M(new THREE.CylinderGeometry(0.17*s,0.13*s,0.32*s,16),pot,0.01);p.position.set(x,0.16*s,z);room.add(p);
  for(let i=0;i<8;i++){const lf=M(new THREE.SphereGeometry(0.17*s,12,10),i%2?'#5fae74':'#4e9a63',0.01);lf.scale.set(0.45,1.3,0.28);const a=i/8*Math.PI*2;lf.position.set(x+Math.cos(a)*0.13*s,(0.5+(i%3)*0.13)*s,z+Math.sin(a)*0.13*s);lf.rotation.set(Math.sin(a)*0.55,a,Math.cos(a)*0.55);room.add(lf);}}
function frameArt(axis,fixed,c,y,w,h,dir,draw){const t=tex(256,Math.round(256*h/w),draw);const m=M(new THREE.BoxGeometry(axis==='x'?w:0.03,h,axis==='x'?0.03:w),toon('#fff',{map:t}),0.008);
  if(axis==='x')m.position.set(c,y,fixed+dir*0.02);else m.position.set(fixed+dir*0.02,y,c);room.add(m);}
function pendant(x,y,z,col='#f5c542'){const cord=M(new THREE.CylinderGeometry(0.006,0.006,H-y,4),'#444',0);cord.position.set(x,(H+y)/2,z);room.add(cord);
  const sh=M(new THREE.ConeGeometry(0.2,0.24,20,1,true),toon(col,{side:THREE.DoubleSide}),0.01);sh.position.set(x,y,z);room.add(sh);
  const b=new THREE.Mesh(new THREE.SphereGeometry(0.06,12,10),new THREE.MeshBasicMaterial({color:'#fff1c9'}));b.position.set(x,y-0.1,z);room.add(b);}
// ===== bedroom (x -3.5..3.5, z -3.5..3.5) =====
const room=new THREE.Group();S.add(room);
const RW=7,RD=7,RH=3.4;
const floorC=document.createElement('canvas');floorC.width=1024;floorC.height=1024;{const g=floorC.getContext('2d');
  for(let i=0;i<16;i++){g.fillStyle=i%2?'#a8734c':'#b27d55';g.fillRect(0,i*64,1024,64);g.strokeStyle='#7d4f32';g.lineWidth=3;g.strokeRect(((i*373)%1024)-1024,i*64,1024,64);g.strokeRect((i*373)%1024,i*64,1024,64);}}
const floorT=new THREE.CanvasTexture(floorC);floorT.colorSpace=THREE.SRGBColorSpace;floorT.wrapS=floorT.wrapT=THREE.RepeatWrapping;floorT.repeat.set(2,2);
const floor=new THREE.Mesh(new THREE.PlaneGeometry(RW,RD),toon('#ffffff',{map:floorT}));floor.rotation.x=-Math.PI/2;floor.receiveShadow=true;room.add(floor);
function wall(w,h,col,x,z,ry){const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),toon(col));m.position.set(x,h/2,z);m.rotation.y=ry;m.receiveShadow=true;room.add(m);
  const base=M(new THREE.BoxGeometry(w,0.14,0.04),'#efe6f5',0);base.position.set(x,0.07,z);base.rotation.y=ry;base.translateZ(0.02);room.add(base);return m;}
{const wc=document.createElement('canvas');wc.width=512;wc.height=512;const g=wc.getContext('2d');g.fillStyle='#cdb9e8';g.fillRect(0,0,512,512);g.fillStyle='rgba(255,255,255,.35)';
  for(let y=0;y<8;y++)for(let x=0;x<8;x++){g.beginPath();g.arc(x*64+(y%2)*32+16,y*64+16,6,0,7);g.fill();}
  const wt=new THREE.CanvasTexture(wc);wt.colorSpace=THREE.SRGBColorSpace;wt.wrapS=wt.wrapT=THREE.RepeatWrapping;wt.repeat.set(5,2.5);const bw=wall(RW,RH,'#ffffff',0,-RD/2,0);bw.material.map=wt;}wall(RW,RH,'#e9dff2',0,RD/2,Math.PI);
// left wall with window hole: build from 4 pieces
const LX=-RW/2;
const wl=(w,h,z,y)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),toon('#e9dff2'));m.position.set(LX,y,z);m.rotation.y=Math.PI/2;m.receiveShadow=true;room.add(m);};
wl(RD,0.9,0,0.45);wl(RD,0.7,0,RH-0.35);wl(2.3,1.8,-2.35,1.8);wl(2.9,1.8,2.05,1.8);
const winFrame=new THREE.Group();winFrame.position.set(LX+0.02,1.8,-0.05);room.add(winFrame);
for(const [w,h,y,z] of[[0.12,1.95,0,-0.92],[0.12,1.95,0,0.92],[0.12,0.12,0.92,0],[0.12,0.12,-0.92,0],[0.08,1.8,0,0],[0.08,0.08,0,0]]){
  const b=M(new THREE.BoxGeometry(0.14,h===0.12?0.12:h,h===0.12?1.95:(w===0.08&&h===0.08?1.8:0.12)),'#fbf7f0',0.01);b.position.set(0,y,z);winFrame.add(b);}
const skyC=document.createElement('canvas');skyC.width=1024;skyC.height=700;{const g=skyC.getContext('2d');const gr=g.createLinearGradient(0,0,0,700);gr.addColorStop(0,'#9fd3ff');gr.addColorStop(.6,'#ffe2c0');gr.addColorStop(1,'#ffd3a1');g.fillStyle=gr;g.fillRect(0,0,1024,700);
  const sg=g.createRadialGradient(700,300,10,700,300,260);sg.addColorStop(0,'rgba(255,250,220,1)');sg.addColorStop(1,'rgba(255,240,200,0)');g.fillStyle=sg;g.fillRect(0,0,1024,700);
  g.fillStyle='rgba(255,255,255,.85)';[[200,140],[420,90],[850,170]].forEach(([x,y])=>{for(let k=0;k<5;k++){g.beginPath();g.arc(x+k*34-60,y+(k%2)*-14,34+(k%3)*8,0,7);g.fill();}});
  g.fillStyle='#e9b8c8';for(let i=0;i<8;i++){const x=i*140+20,h=120+(i*53)%90;g.fillRect(x,700-h-120,90,h+120);}
  for(let i=0;i<9;i++){const x=i*125;g.fillStyle=i%2?'#6fbf84':'#86cf8f';g.beginPath();g.arc(x,610,80,0,7);g.fill();g.beginPath();g.arc(x+50,560,60,0,7);g.fill();}}
const skyT=new THREE.CanvasTexture(skyC);skyT.colorSpace=THREE.SRGBColorSpace;
const sky=new THREE.Mesh(new THREE.PlaneGeometry(7,4.8),new THREE.MeshBasicMaterial({map:skyT}));sky.position.set(LX-2.5,2,0);sky.rotation.y=Math.PI/2;room.add(sky);
const ceil=new THREE.Mesh(new THREE.PlaneGeometry(RW,RD),toon('#f4eef8'));ceil.rotation.x=Math.PI/2;ceil.position.y=RH;room.add(ceil);
// right wall with door opening
const RX=RW/2;
/*right wall + door: see hallway section*/
// curtains
for(const sd of[-1,1]){const g=new THREE.PlaneGeometry(0.75,2.5,24,1);const p=g.attributes.position;for(let i=0;i<p.count;i++){p.setZ(i,Math.sin(p.getX(i)*18)*0.05);}g.computeVertexNormals();
  const c=new THREE.Mesh(g,toon('#f6b8cc',{side:THREE.DoubleSide}));c.castShadow=true;c.position.set(LX+0.12,1.75,-0.05+sd*1.25);c.rotation.y=Math.PI/2;room.add(c);}
const rod=M(new THREE.CylinderGeometry(0.025,0.025,3.2,8),'#d9b24a',0.006);rod.rotation.x=Math.PI/2;rod.position.set(LX+0.15,3.0,-0.05);room.add(rod);
// fairy lights over the bed
const FL=[];for(let i=0;i<=22;i++){const u=i/22;const x=-1.8+u*2.6,y=2.75-Math.sin(u*Math.PI)*0.35+Math.sin(u*Math.PI*3)*0.06;
  const b=new THREE.Mesh(new THREE.SphereGeometry(0.035,10,8),new THREE.MeshBasicMaterial({color:['#ffe08a','#ffb3c7','#bfe3ff'][i%3]}));b.position.set(x,y,-3.44);room.add(b);FL.push(b);}
{const pts=FL.map(b=>b.position.clone().add(new THREE.Vector3(0,0.03,0)));const tube=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),60,0.006,4),new THREE.MeshBasicMaterial({color:'#5a4a3a'}));room.add(tube);}
// dresser + round mirror on right wall
const dresser=M(new RoundedBoxGeometry(0.55,0.95,1.3,4,0.04),'#fbf3ea',0.016);dresser.position.set(3.2,0.48,-2.5);room.add(dresser);
for(let k=0;k<3;k++){const kn=M(new THREE.SphereGeometry(0.03,8,6),'#d9b24a',0.004);kn.position.set(2.92,0.22+k*0.28,-2.5);room.add(kn);}
const mirF=M(new THREE.TorusGeometry(0.42,0.04,10,40),'#e8c76a',0.01);mirF.position.set(3.46,1.75,-2.5);mirF.rotation.y=Math.PI/2;room.add(mirF);
const mirC=document.createElement('canvas');mirC.width=mirC.height=256;{const g=mirC.getContext('2d');const gr=g.createLinearGradient(0,0,256,256);gr.addColorStop(0,'#eaf6ff');gr.addColorStop(.5,'#c9dcf0');gr.addColorStop(1,'#f2e9ff');g.fillStyle=gr;g.fillRect(0,0,256,256);g.strokeStyle='rgba(255,255,255,.8)';g.lineWidth=14;g.beginPath();g.moveTo(60,120);g.lineTo(120,60);g.moveTo(80,170);g.lineTo(170,80);g.stroke();}
const mir=new THREE.Mesh(new THREE.CircleGeometry(0.42,40),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(mirC)}));mir.position.set(3.47,1.75,-2.5);mir.rotation.y=-Math.PI/2;room.add(mir);
const vase=M(new THREE.CylinderGeometry(0.06,0.08,0.22,12),'#f6b8cc',0.006);vase.position.set(3.2,1.06,-2.9);room.add(vase);
for(let k=0;k<4;k++){const fl=M(new THREE.SphereGeometry(0.05,10,8),['#ff8fa3','#ffd166','#ffffff','#c8a2ff'][k],0.005);fl.position.set(3.2+Math.cos(k*1.6)*0.06,1.27+(k%2)*0.05,-2.9+Math.sin(k*1.6)*0.06);room.add(fl);}
// paper lantern
const lant=M(new THREE.SphereGeometry(0.28,24,18),toon('#fff6ea',{emissive:'#ffe4c0',emissiveIntensity:0.25}),0.01);lant.position.set(-1.0,2.85,0.6);room.add(lant);
const cord=M(new THREE.CylinderGeometry(0.006,0.006,0.3,4),'#555',0);cord.position.set(-1.0,3.25,0.6);room.add(cord);
// bed
const bed=new THREE.Group();bed.position.set(-0.6,0,-2.3);room.add(bed);
const frame=M(new RoundedBoxGeometry(1.7,0.35,2.4,4,0.05),'#f6efe6',0.02);frame.position.y=0.25;bed.add(frame);
const head_b=M(new RoundedBoxGeometry(1.8,1.1,0.12,4,0.05),'#9a7bc8',0.02);head_b.position.set(0,0.75,-1.2);bed.add(head_b);
const matt=M(new RoundedBoxGeometry(1.6,0.2,2.3,4,0.05),'#ffffff',0.015);matt.position.y=0.52;bed.add(matt);
const pillow=M(new THREE.CapsuleGeometry(0.18,0.75,6,12),'#fff8fb',0.016);pillow.rotation.z=Math.PI/2;pillow.scale.set(1,1,0.55);pillow.position.set(0,0.72,-0.92);bed.add(pillow);
const duvC=document.createElement('canvas');duvC.width=512;duvC.height=512;{const g=duvC.getContext('2d');g.fillStyle='#c9a3e8';g.fillRect(0,0,512,512);g.fillStyle='#fff3a8';
  for(let y=0;y<8;y++)for(let x=0;x<8;x++){const cx=x*64+(y%2)*32+16,cy=y*64+20;g.beginPath();for(let i=0;i<10;i++){const a=i/10*Math.PI*2-Math.PI/2,r=i%2?5:12;g[i?'lineTo':'moveTo'](cx+Math.cos(a)*r,cy+Math.sin(a)*r);}g.fill();}}
const duvT=new THREE.CanvasTexture(duvC);duvT.colorSpace=THREE.SRGBColorSpace;duvT.wrapS=duvT.wrapT=THREE.RepeatWrapping;duvT.repeat.set(2,2);
const duvet=M(new RoundedBoxGeometry(1.72,0.22,1.55,4,0.05),toon('#ffffff',{map:duvT}),0.02);duvet.position.set(0,0.68,0.42);bed.add(duvet);
const fold=M(new THREE.CapsuleGeometry(0.12,1.6,6,12),'#f3eaff',0.014);fold.rotation.z=Math.PI/2;fold.position.set(0,0.8,-0.32);bed.add(fold);
// nightstand + lamp
const ns=M(new RoundedBoxGeometry(0.6,0.6,0.5,4,0.05),'#f6efe6',0.016);ns.position.set(-1.85,0.3,-3.0);room.add(ns);
const lampB=M(new THREE.CylinderGeometry(0.05,0.12,0.35,16),'#e2c46a',0.01);lampB.position.set(-1.85,0.78,-3.0);room.add(lampB);
const shade=M(new THREE.CylinderGeometry(0.16,0.25,0.28,20,1,true),toon('#fff2d6',{side:THREE.DoubleSide,emissive:'#ffcc88',emissiveIntensity:0.1}),0.012);shade.position.set(-1.85,1.05,-3.0);room.add(shade);
const lampL=new THREE.PointLight('#ffc27a',0.6,3,1.5);lampL.position.set(-1.85,1.0,-2.95);room.add(lampL);
const alarm=M(new THREE.CylinderGeometry(0.09,0.09,0.06,20),'#e86a7b',0.008);alarm.rotation.x=Math.PI/2;alarm.position.set(-1.7,0.7,-2.85);room.add(alarm);
// rug, shelf, books, poster, plant
const rugC=document.createElement('canvas');rugC.width=rugC.height=512;{const g=rugC.getContext('2d');const cols=['#f4d9a6','#e7b7c8','#f4d9a6','#c9b6e4','#f9efe0'];
  cols.forEach((c,i)=>{g.fillStyle=c;g.beginPath();g.arc(256,256,250-i*48,0,7);g.fill();});}
const rugT=new THREE.CanvasTexture(rugC);rugT.colorSpace=THREE.SRGBColorSpace;
const rug=new THREE.Mesh(new THREE.CircleGeometry(1.2,48),toon('#fff',{map:rugT,transparent:true}));rug.rotation.x=-Math.PI/2;rug.position.set(0.7,0.01,0.6);rug.receiveShadow=true;room.add(rug);
const shelf=M(new THREE.BoxGeometry(1.4,0.06,0.3),'#f6efe6',0.01);shelf.position.set(1.4,2.0,-3.33);room.add(shelf);
const bk=['#e86a7b','#6aa7e8','#f5c542','#7fbf8e','#b48ae0','#f08a4b'];
for(let i=0;i<9;i++){const h=0.22+((i*7)%5)*0.03;const b=M(new THREE.BoxGeometry(0.09,h,0.22),bk[i%6],0.006);b.position.set(0.85+i*0.1,2.03+h/2,-3.3);if(i==8){b.rotation.z=0.35;b.position.x+=0.05;}room.add(b);}
const pC=document.createElement('canvas');pC.width=300;pC.height=400;{const g=pC.getContext('2d');const gr=g.createLinearGradient(0,0,0,400);gr.addColorStop(0,'#ffb6c8');gr.addColorStop(1,'#ffe0a3');g.fillStyle=gr;g.fillRect(0,0,300,400);
  g.fillStyle='#fff6e0';g.beginPath();g.arc(150,170,70,0,7);g.fill();g.fillStyle='#8c63c9';g.font='bold 54px sans-serif';g.textAlign='center';g.fillText('DREAM',150,330);}
const pT=new THREE.CanvasTexture(pC);pT.colorSpace=THREE.SRGBColorSpace;
const poster=M(new THREE.BoxGeometry(0.75,1.0,0.03),toon('#fff',{map:pT}),0.01);poster.position.set(0.6,2.0,-3.48);room.add(poster);poster.position.set(-0.1,2.2,-3.48);
const pot=M(new THREE.CylinderGeometry(0.16,0.12,0.3,16),'#e9a07a',0.01);pot.position.set(2.9,0.15,-3.0);room.add(pot);
for(let i=0;i<6;i++){const lf=M(new THREE.SphereGeometry(0.16,12,10),'#5fae74',0.01);lf.scale.set(0.5,1.2,0.3);const a=i/6*Math.PI*2;lf.position.set(2.9+Math.cos(a)*0.12,0.48+(i%2)*0.1,-3.0+Math.sin(a)*0.12);lf.rotation.set(Math.sin(a)*0.5,a,Math.cos(a)*0.5);room.add(lf);}
// desk w/ chair near right wall
const desk=M(new THREE.BoxGeometry(1.3,0.06,0.6),'#f6efe6',0.012);desk.position.set(2.5,0.8,-1.0);desk.rotation.y=-Math.PI/2;room.add(desk);
for(const [dx,dz] of[[-0.25,-0.58],[0.25,-0.58],[-0.25,0.58],[0.25,0.58]]){const l=M(new THREE.BoxGeometry(0.05,0.78,0.05),'#f6efe6',0.006);l.position.set(2.5+dx,0.39,-1.0+dz);room.add(l);}
const laptop=M(new THREE.BoxGeometry(0.4,0.02,0.3),'#cfd6e6',0.006);laptop.position.set(2.5,0.84,-1.1);room.add(laptop);

// ---------- lights ----------
S.add(new THREE.HemisphereLight('#ffe9f0','#6a5a8a',0.75));
const sun=new THREE.DirectionalLight('#ffd49a',3.2);sun.position.set(-7,4.2,-0.3);sun.target.position.set(0.5,0,-0.5);sun.castShadow=true;
sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-5,right:5,top:5,bottom:-5,near:0.5,far:20});sun.shadow.bias=-0.0004;sun.shadow.normalBias=0.03;sun.shadow.radius=4;S.add(sun,sun.target);
const fill=new THREE.DirectionalLight('#b9c6ff',0.55);fill.position.set(4,3,4);S.add(fill);
// sun rays (additive gradient planes)
const rayC=document.createElement('canvas');rayC.width=64;rayC.height=256;{const g=rayC.getContext('2d');const gr=g.createLinearGradient(0,0,0,256);gr.addColorStop(0,'rgba(255,220,160,0.55)');gr.addColorStop(1,'rgba(255,220,160,0)');g.fillStyle=gr;g.fillRect(0,0,64,256);
  const gx=g.createLinearGradient(0,0,64,0);gx.addColorStop(0,'rgba(0,0,0,1)');gx.addColorStop(.5,'rgba(0,0,0,0)');gx.addColorStop(1,'rgba(0,0,0,1)');g.globalCompositeOperation='destination-out';g.fillStyle=gx;g.fillRect(0,0,64,256);}
const rayT=new THREE.CanvasTexture(rayC);
const rays=[];for(let i=0;i<7;i++){const m=new THREE.Mesh(new THREE.PlaneGeometry(0.45+i%3*0.2,5.2),new THREE.MeshBasicMaterial({map:rayT,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide,opacity:0.35}));
  m.geometry.translate(0,-2.6,0);m.position.set(LX+0.05,2.5+((i*37)%7)*0.07,-0.8+i*0.28);m.rotation.set(0,0,1.05);m.rotateX(0.12*(i%2?1:-1));room.add(m);rays.push(m);}
// dust motes
const dustG=new THREE.BufferGeometry();const DN=260;const dp=new Float32Array(DN*3);let sd=11;const rnd=()=>(sd=(sd*16807)%2147483647)/2147483647;
for(let i=0;i<DN;i++){dp[i*3]=-3.2+rnd()*4;dp[i*3+1]=0.3+rnd()*2.8;dp[i*3+2]=-3+rnd()*4.5;}dustG.setAttribute('position',new THREE.BufferAttribute(dp,3));
const dotC=document.createElement('canvas');dotC.width=dotC.height=32;{const g=dotC.getContext('2d');const gr=g.createRadialGradient(16,16,0,16,16,16);gr.addColorStop(0,'rgba(255,240,200,1)');gr.addColorStop(1,'rgba(255,240,200,0)');g.fillStyle=gr;g.fillRect(0,0,32,32);}
const dust=new THREE.Points(dustG,new THREE.PointsMaterial({size:0.035,map:new THREE.CanvasTexture(dotC),transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,opacity:0.8}));room.add(dust);


// ===== bedroom east wall + door (fixes the old tiny door) =====
const BX=3.5;
wallP('z',BX,-3.5,3.5,-1,'#e9dff2',[[0.55,2.05,DOOR_H]]);
casing('z',BX,0.55,2.05,DOOR_H,-1);
const bedDoor=doorLeaf('z',BX-0.05,2.05,DOOR_W,-1.25+Math.PI, '#f2e7da',-1);
// ===== hallway x 3.5..5.1, z -3.5..8 =====
const HX0=3.5,HX1=5.1,HZ0=-3.5,HZ1=8.0;
floorP(HX0,HX1,HZ0,HZ1,woodLight);ceilP(HX0,HX1,HZ0,HZ1);
wallP('z',HX0+0.001,HZ0,3.5,1,'#f3e6d6',[[0.55,2.05,DOOR_H]]);          // shared with bedroom (hall side)
wallP('z',HX0+0.001,3.5,HZ1,1,'#f3e6d6',[[4.4,5.9,DOOR_H]]);             // shared with bathroom
casing('z',HX0,4.4,5.9,DOOR_H,1);
const bathDoor=doorLeaf('z',HX0+0.05,4.4,DOOR_W,-0.5,'#f2e7da',1);
wallP('z',HX1-0.001,HZ0,4.5,-1,'#f3e6d6',[[-0.6,1.6,2.95]]);            // arch to living room
wallP('z',HX1-0.001,4.5,HZ1,-1,'#f3e6d6');
casing('z',HX1,-0.6,1.6,2.95,-1);
wallP('x',HZ0,HX0,HX1,1,'#f3e6d6');
wallP('x',HZ1,HX0,HX1,-1,'#f3e6d6',[[HX0+0.05,HX1-0.05,DOOR_H]]);       // front door
const frontDoor=new THREE.Group();frontDoor.position.set(HX0+0.07,0,HZ1);room.add(frontDoor); // hinge on the west side; rotation.y<0 opens inward
{const fd=M(new RoundedBoxGeometry(1.45,DOOR_H-0.03,0.08,2,0.015),'#3f6f8f',0.012);fd.position.set(0.725,(DOOR_H-0.03)/2,0);frontDoor.add(fd);
 for(const py of[0.75,2.0]){const pn=M(new THREE.BoxGeometry(1.0,0.8,0.1),'#467ca0',0.004);pn.position.set(0.725,py,0);frontDoor.add(pn);}
 const kn=M(new THREE.SphereGeometry(0.05,12,10),'#d9b24a',0.006);kn.position.set(1.28,1.05,-0.07);frontDoor.add(kn);
 // porch outside the front door
 const porch=new THREE.Mesh(new THREE.PlaneGeometry(6,4),toon('#d8cbb8'));porch.rotation.x=-Math.PI/2;porch.position.set(4.3,0.002,10);room.add(porch);
 const out=new THREE.Mesh(new THREE.PlaneGeometry(14,8),new THREE.MeshBasicMaterial({map:skyView(3)}));out.position.set(4.3,3,12.2);out.rotation.y=Math.PI;room.add(out);
 for(const sx of[-1,1]){const pw=new THREE.Mesh(new THREE.PlaneGeometry(4,H),toon('#e7d8c4',{side:THREE.DoubleSide}));pw.position.set(4.3+sx*2.8,H/2,8.0);room.add(pw);plant(4.3+sx*1.35,8.6,1.1,'#c98f5a');}
 const lampO=M(new THREE.BoxGeometry(0.16,0.28,0.16),'#2e2a3a',0.006);lampO.position.set(5.35,2.2,8.08);room.add(lampO);
 const mat=new THREE.Mesh(new THREE.PlaneGeometry(1.1,0.6),toon('#c98f5a'));mat.rotation.x=-Math.PI/2;mat.position.set((HX0+HX1)/2,0.005,HZ1-0.45);room.add(mat);
 for(let i=0;i<4;i++){const hk=M(new THREE.CylinderGeometry(0.02,0.02,0.12,8),'#d9b24a',0.004);hk.rotation.z=Math.PI/2;hk.position.set(HX1-0.06,1.85,6.0+i*0.3);room.add(hk);}
 const coat=M(new THREE.CapsuleGeometry(0.16,0.55,6,12),'#e07b8a',0.012);coat.scale.set(1,1,0.45);coat.position.set(HX1-0.15,1.5,6.3);room.add(coat);
 const bag=M(new RoundedBoxGeometry(0.32,0.28,0.12,3,0.04),'#c98f5a',0.008);bag.position.set(HX1-0.12,1.55,6.9);room.add(bag);
 const bench=M(new RoundedBoxGeometry(0.4,0.45,1.1,3,0.03),'#f7f1ea',0.01);bench.position.set(HX1-0.25,0.23,6.5);room.add(bench);
 for(let i=0;i<3;i++){const sh=M(new THREE.SphereGeometry(0.1,12,10),['#e86a7b','#ffffff','#5b3b2a'][i],0.008);sh.scale.set(0.9,0.55,1.6);sh.position.set(HX0+0.35+i*0.3,0.06,7.4);room.add(sh);}
 const mir=M(new RoundedBoxGeometry(0.05,1.2,0.6,3,0.02),'#d6e6f5',0.01);mir.position.set(HX0+0.04,1.6,-1.8);room.add(mir);
 const runner=new THREE.Mesh(new THREE.PlaneGeometry(0.9,6),toon('#fff',{map:tex(128,512,(g)=>{g.fillStyle='#e9d5c3';g.fillRect(0,0,128,512);g.fillStyle='#c9a3e8';for(let y=0;y<512;y+=48)g.fillRect(10,y,108,10);g.strokeStyle='#b07a9a';g.lineWidth=8;g.strokeRect(4,4,120,504);})}));runner.rotation.x=-Math.PI/2;runner.position.set((HX0+HX1)/2,0.004,1.5);room.add(runner);
 frameArt('z',HX1,3.0,1.8,0.6,0.8,-1,(g,w,h)=>{g.fillStyle='#ffe0a3';g.fillRect(0,0,256,342);g.fillStyle='#ff9aa2';g.beginPath();g.arc(128,150,70,0,7);g.fill();g.fillStyle='#8c63c9';g.fillRect(40,260,176,20);});
 pendant(4.3,2.7,-1.0,'#fbf7f0');pendant(4.3,2.7,5.5,'#fbf7f0');}
// ===== living room + kitchen x 5.1..13.1, z -3.5..4.5 =====
const LX0=5.1,LX1=13.1,LZ0=-3.5,LZ1=4.5;
floorP(LX0,LX1,LZ0,0.0,tiles('#f3efe8','#e7e1d6',8,'#d5cfc4'));floorP(LX0,LX1,0.0,LZ1,wood);
ceilP(LX0,LX1,LZ0,LZ1);
wallP('z',LX0+0.001,LZ0,LZ1,1,'#f6efe4',[[-0.6,1.6,2.95]]);
wallP('x',LZ0+0.001,LX0,LX1,1,'#dfeee6',[[9.6,11.2,2.6,1.35]]);   // kitchen wall, window over sink
wallP('x',LZ1-0.001,LX0,LX1,-1,'#f3d9d4');
wallP('z',LX1-0.001,LZ0,LZ1,-1,'#f6efe4',[[-2.6,-0.6,2.75,0.6],[0.6,2.6,2.75,0.6]]); // two big windows
windowOn('x',LZ0,10.4,1.6,1.25,1.35,1,skyView(2));
windowOn('z',LX1,-1.6,2.0,2.15,0.6,-1,skyView(5));windowOn('z',LX1,1.6,2.0,2.15,0.6,-1,skyView(7));
// curtains living
for(const zc of[-2.85,-0.35,0.35,2.85]){const g=new THREE.PlaneGeometry(0.55,2.9,20,1);const p=g.attributes.position;for(let i=0;i<p.count;i++)p.setZ(i,Math.sin(p.getX(i)*20)*0.04);g.computeVertexNormals();
  const c=new THREE.Mesh(g,toon('#f4e3c9',{side:THREE.DoubleSide}));c.castShadow=true;c.position.set(LX1-0.12,1.75,zc);c.rotation.y=-Math.PI/2;room.add(c);}
// kitchen run on the north wall
const KZ=LZ0+0.32;
const cab=(x0,x1)=>{const w=x1-x0;const b=M(new RoundedBoxGeometry(w,0.86,0.62,2,0.02),'#8fb9a8',0.012);b.position.set((x0+x1)/2,0.43,KZ);room.add(b);
  const top=M(new RoundedBoxGeometry(w+0.04,0.05,0.66,2,0.015),'#f7f4ee',0.008);top.position.set((x0+x1)/2,0.885,KZ+0.01);room.add(top);
  const n=Math.max(1,Math.round(w/0.6));for(let i=0;i<n;i++){const hx=x0+(i+0.5)*w/n;const h=M(new THREE.BoxGeometry(0.18,0.025,0.025),'#d9b24a',0.004);h.position.set(hx,0.74,KZ+0.33);room.add(h);
    const ln=M(new THREE.BoxGeometry(0.008,0.8,0.01),'#6f9886',0);ln.position.set(x0+i*w/n,0.43,KZ+0.315);if(i)room.add(ln);}};
cab(7.0,9.55);cab(11.25,13.05);
{const sinkC=M(new RoundedBoxGeometry(1.7,0.86,0.62,2,0.02),'#8fb9a8',0.012);sinkC.position.set(10.4,0.43,KZ);room.add(sinkC);
 const top=M(new RoundedBoxGeometry(1.74,0.05,0.66,2,0.015),'#f7f4ee',0.008);top.position.set(10.4,0.885,KZ+0.01);room.add(top);
 const basin=M(new RoundedBoxGeometry(0.7,0.08,0.42,2,0.03),'#cfd6de',0.006);basin.position.set(10.4,0.9,KZ+0.03);room.add(basin);
 const tap=M(new THREE.TorusGeometry(0.12,0.018,8,16,Math.PI),'#c9ced6',0.004);tap.position.set(10.4,1.02,KZ-0.2);room.add(tap);}
{const st=M(new THREE.BoxGeometry(0.62,0.02,0.6),'#2b2b33',0.004);st.position.set(8.2,0.92,KZ);room.add(st);
 for(const [dx,dz] of[[-0.15,-0.13],[0.15,-0.13],[-0.15,0.15],[0.15,0.15]]){const r=M(new THREE.TorusGeometry(0.08,0.012,6,20),'#555',0);r.rotation.x=Math.PI/2;r.position.set(8.2+dx,0.94,KZ+dz);room.add(r);}
 const pan=M(new THREE.CylinderGeometry(0.15,0.13,0.05,20),'#3a3a40',0.006);pan.position.set(8.05,0.97,KZ+0.15);room.add(pan);
 const hd=M(new THREE.CylinderGeometry(0.18,0.4,0.45,4),'#e9eef2',0.01);hd.rotation.y=Math.PI/4;hd.position.set(8.2,2.15,KZ-0.05);room.add(hd);
 const ch=M(new THREE.BoxGeometry(0.25,1.0,0.25),'#e9eef2',0.008);ch.position.set(8.2,2.85,KZ-0.15);room.add(ch);}
// fridge
{const fr=M(new RoundedBoxGeometry(0.85,2.1,0.7,3,0.06),'#f2a5a5',0.014);fr.position.set(5.65,1.05,KZ+0.05);room.add(fr);
 const sp=M(new THREE.BoxGeometry(0.86,0.015,0.02),'#c97f7f',0);sp.position.set(5.65,1.45,KZ+0.41);room.add(sp);
 for(const y of[1.75,1.05]){const h=M(new THREE.BoxGeometry(0.03,0.35,0.04),'#e9eef2',0.004);h.position.set(5.95,y,KZ+0.43);room.add(h);}
 for(let i=0;i<4;i++){const mg=M(new THREE.CylinderGeometry(0.04,0.04,0.015,10),['#ffd166','#7fbf8e','#6aa7e8','#ff8fa3'][i],0.003);mg.rotation.x=Math.PI/2;mg.position.set(5.45+(i%2)*0.25,1.65+Math.floor(i/2)*0.25,KZ+0.42);room.add(mg);}}
// backsplash + upper cabinets + shelf
{const bs=new THREE.Mesh(new THREE.PlaneGeometry(6.0,0.55),toon('#fff',{map:subway}));bs.position.set(10.05,1.18,LZ0+0.005);room.add(bs);
 for(const [x0,x1] of[[7.0,7.95],[8.45,9.55],[11.25,13.05]]){const u=M(new RoundedBoxGeometry(x1-x0,0.75,0.36,2,0.02),'#f7f4ee',0.012);u.position.set((x0+x1)/2,2.35,LZ0+0.18);room.add(u);
   const h=M(new THREE.BoxGeometry(0.025,0.16,0.025),'#d9b24a',0.004);h.position.set((x0+x1)/2,2.05,LZ0+0.37);room.add(h);}
 const sh=M(new THREE.BoxGeometry(1.4,0.04,0.25),'#c99a6e',0.006);sh.position.set(10.4,2.85,LZ0+0.13);room.add(sh);
 for(let i=0;i<5;i++){const j=M(new THREE.CylinderGeometry(0.07,0.07,0.18,12),['#ffe6b3','#f6efe4','#cde8d6','#ffd6dc','#f6efe4'][i],0.004);j.position.set(9.85+i*0.28,2.96,LZ0+0.13);room.add(j);}
 const kettle=M(new THREE.SphereGeometry(0.12,16,12),'#6aa7e8',0.006);kettle.scale.set(1,0.9,1);kettle.position.set(12.6,1.0,KZ);room.add(kettle);
 const board=M(new RoundedBoxGeometry(0.5,0.03,0.32,2,0.01),'#c99a6e',0.005);board.position.set(11.8,0.93,KZ+0.05);room.add(board);
 const bowl=M(new THREE.SphereGeometry(0.16,16,10,0,Math.PI*2,Math.PI/2,Math.PI/2),toon('#f6f4ef',{side:THREE.DoubleSide}),0.006);bowl.position.set(9.9,1.07,-1.3);room.add(bowl);
 for(let i=0;i<4;i++){const fr=M(new THREE.SphereGeometry(0.055,10,8),['#ff6b6b','#ffb347','#9be15d','#ff6b6b'][i],0.004);fr.position.set(9.85+(i%2)*0.1,1.04+Math.floor(i/2)*0.05,-1.33+(i%2)*0.05);room.add(fr);}}
// island + stools
{const isl=M(new RoundedBoxGeometry(2.6,0.9,0.95,3,0.03),'#f7f4ee',0.014);isl.position.set(10.2,0.45,-1.3);room.add(isl);
 const top=M(new RoundedBoxGeometry(2.75,0.06,1.1,2,0.02),'#c99a6e',0.01);top.position.set(10.2,0.93,-1.3);room.add(top);
 for(let i=0;i<3;i++){const x=9.3+i*0.9;const seat=M(new THREE.CylinderGeometry(0.2,0.2,0.07,20),'#f2a5a5',0.008);seat.position.set(x,0.72,-0.45);room.add(seat);
   const leg=M(new THREE.CylinderGeometry(0.025,0.04,0.7,8),'#d9b24a',0.004);leg.position.set(x,0.35,-0.45);room.add(leg);
   const ring=M(new THREE.TorusGeometry(0.13,0.012,6,16),'#d9b24a',0);ring.rotation.x=Math.PI/2;ring.position.set(x,0.28,-0.45);room.add(ring);}
 for(const x of[9.3,10.2,11.1])pendant(x,2.45,-1.3,'#8fb9a8');}
// living area: sofa faces the TV on the south wall
{const sofa=new THREE.Group();sofa.position.set(9.4,0,1.55);room.add(sofa);
 const base=M(new RoundedBoxGeometry(2.8,0.45,1.0,3,0.08),'#9a7bc8',0.016);base.position.y=0.3;sofa.add(base);
 const back=M(new RoundedBoxGeometry(2.8,0.75,0.28,3,0.1),'#9a7bc8',0.016);back.position.set(0,0.75,-0.38);sofa.add(back);
 for(const sx of[-1,1]){const arm=M(new RoundedBoxGeometry(0.28,0.6,1.0,3,0.1),'#8a6bb8',0.014);arm.position.set(sx*1.32,0.45,0);sofa.add(arm);}
 for(const sx of[-0.62,0.62]){const cu=M(new RoundedBoxGeometry(1.15,0.16,0.75,3,0.07),'#b49ae0',0.012);cu.position.set(sx,0.6,0.08);sofa.add(cu);}
 const p1=M(new RoundedBoxGeometry(0.45,0.42,0.14,3,0.08),'#ffd166',0.01);p1.position.set(-1.0,0.85,-0.18);p1.rotation.z=0.15;sofa.add(p1);
 const p2=M(new RoundedBoxGeometry(0.42,0.4,0.14,3,0.08),'#ff9aa2',0.01);p2.position.set(1.0,0.85,-0.18);p2.rotation.z=-0.12;sofa.add(p2);
 const throwB=M(new RoundedBoxGeometry(0.7,0.05,0.9,2,0.02),'#f4e3c9',0.006);throwB.position.set(0.9,0.7,0.05);throwB.rotation.z=-0.05;sofa.add(throwB);
 const rug=new THREE.Mesh(new THREE.PlaneGeometry(3.6,2.4),toon('#fff',{map:tex(512,340,(g)=>{g.fillStyle='#f4e3c9';g.fillRect(0,0,512,340);g.strokeStyle='#c9a3e8';g.lineWidth=14;g.strokeRect(14,14,484,312);g.fillStyle='#f6b8cc';for(let i=0;i<6;i++)for(let j=0;j<4;j++){g.beginPath();g.arc(60+i*78,60+j*74,10,0,7);g.fill();}})}));
 rug.rotation.x=-Math.PI/2;rug.position.set(9.4,0.006,3.0);rug.receiveShadow=true;room.add(rug);
 const ct=M(new RoundedBoxGeometry(1.3,0.08,0.7,3,0.03),'#c99a6e',0.01);ct.position.set(9.4,0.42,3.0);room.add(ct);
 for(const [dx,dz] of[[-0.55,-0.28],[0.55,-0.28],[-0.55,0.28],[0.55,0.28]]){const l=M(new THREE.CylinderGeometry(0.025,0.02,0.38,8),'#8a5a3a',0.004);l.position.set(9.4+dx,0.19,3.0+dz);room.add(l);}
 const mug=M(new THREE.CylinderGeometry(0.05,0.045,0.1,12),'#ffffff',0.004);mug.position.set(9.2,0.51,2.9);room.add(mug);
 const books=M(new RoundedBoxGeometry(0.3,0.06,0.22,2,0.01),'#6aa7e8',0.004);books.position.set(9.65,0.49,3.05);room.add(books);
 const tvu=M(new RoundedBoxGeometry(2.4,0.5,0.45,3,0.03),'#f7f4ee',0.012);tvu.position.set(9.4,0.25,LZ1-0.25);room.add(tvu);
 const tv=M(new RoundedBoxGeometry(1.7,0.95,0.06,2,0.02),'#1e1e26',0.008);tv.position.set(9.4,1.35,LZ1-0.06);room.add(tv);
 const scr=new THREE.Mesh(new THREE.PlaneGeometry(1.6,0.86),new THREE.MeshBasicMaterial({map:tex(320,172,(g)=>{const gr=g.createLinearGradient(0,0,320,172);gr.addColorStop(0,'#2a2f4a');gr.addColorStop(1,'#3b2f55');g.fillStyle=gr;g.fillRect(0,0,320,172);})}));scr.position.set(9.4,1.35,LZ1-0.095);scr.rotation.y=Math.PI;room.add(scr);
 plant(12.5,4.0,1.25,'#f7f4ee');plant(5.6,4.0,1.0);
 const fl=M(new THREE.CylinderGeometry(0.015,0.015,1.6,8),'#d9b24a',0.004);fl.position.set(11.4,0.8,1.0);room.add(fl);
 const fls=M(new THREE.CylinderGeometry(0.16,0.24,0.3,20,1,true),toon('#fff6ea',{side:THREE.DoubleSide,emissive:'#ffe4c0',emissiveIntensity:0.15}),0.008);fls.position.set(11.4,1.7,1.0);room.add(fls);
 const bsf=M(new RoundedBoxGeometry(0.4,2.0,1.4,2,0.02),'#f7f4ee',0.012);bsf.position.set(LX0+0.22,1.0,3.3);room.add(bsf);
 for(let r=0;r<4;r++)for(let i=0;i<6;i++){const h=0.2+((i*7+r)%4)*0.04;const b=M(new THREE.BoxGeometry(0.22,h,0.07),['#e86a7b','#6aa7e8','#f5c542','#7fbf8e','#b48ae0','#f08a4b'][(i+r)%6],0.003);b.position.set(LX0+0.25,0.12+r*0.48+h/2,2.75+i*0.11+(i>3?0.25:0));room.add(b);}
 frameArt('x',LZ1,7.2,1.9,1.0,0.7,-1,(g)=>{const gr=g.createLinearGradient(0,0,256,180);gr.addColorStop(0,'#ffb6c8');gr.addColorStop(1,'#bfe3ff');g.fillStyle=gr;g.fillRect(0,0,256,180);g.fillStyle='#fff6e0';g.beginPath();g.arc(180,70,32,0,7);g.fill();g.fillStyle='#86cf8f';g.beginPath();g.moveTo(0,180);g.lineTo(80,90);g.lineTo(160,180);g.fill();});
 frameArt('x',LZ1,11.6,1.9,0.6,0.8,-1,(g)=>{g.fillStyle='#f6efe4';g.fillRect(0,0,256,342);g.fillStyle='#8c63c9';g.font='bold 54px sans-serif';g.textAlign='center';g.fillText('HOME',128,190);});
 const clock=M(new THREE.CylinderGeometry(0.22,0.22,0.04,32),'#ffffff',0.01);clock.rotation.x=Math.PI/2;clock.position.set(6.5,2.5,LZ0+0.03);room.add(clock);
 const ch1=M(new THREE.BoxGeometry(0.02,0.14,0.01),'#2b1d4e',0);ch1.position.set(6.5,2.55,LZ0+0.06);room.add(ch1);const ch2=M(new THREE.BoxGeometry(0.1,0.02,0.01),'#2b1d4e',0);ch2.position.set(6.54,2.5,LZ0+0.06);room.add(ch2);
 const ceilL=M(new THREE.CylinderGeometry(0.35,0.35,0.06,24),toon('#ffffff',{emissive:'#fff3d6',emissiveIntensity:0.2}),0.006);ceilL.position.set(9.4,H-0.03,2.4);room.add(ceilL);}
// ===== bathroom x 0..3.5, z 3.5..7 =====
const BZ0=3.5,BZ1=7.0,BX0=0.0,BX1=3.5;
floorP(BX0,BX1,BZ0,BZ1,tiles('#ffffff','#e6f0f5',6,'#cfdbe3'));ceilP(BX0,BX1,BZ0,BZ1);
const bathTile=tex(512,512,(g)=>{g.fillStyle='#cfe7e4';g.fillRect(0,0,512,512);g.strokeStyle='#b4d3cf';g.lineWidth=5;for(let i=0;i<=8;i++){g.beginPath();g.moveTo(i*64,0);g.lineTo(i*64,512);g.moveTo(0,i*64);g.lineTo(512,i*64);g.stroke();}},[6,3]);
wallP('x',BZ0+0.001,BX0,BX1,1,'#ffffff',[],bathTile);
wallP('x',BZ1-0.001,BX0,BX1,-1,'#ffffff',[[1.2,2.2,2.6,1.7]],bathTile);
wallP('z',BX0+0.001,BZ0,BZ1,1,'#ffffff',[],bathTile);
wallP('z',BX1-0.001,BZ0,BZ1,-1,'#ffffff',[[4.4,5.9,DOOR_H]],bathTile);
casing('z',BX1,4.4,5.9,DOOR_H,-1);
windowOn('x',BZ1,1.7,1.0,0.9,1.7,-1,tex(256,256,(g)=>{g.fillStyle='#e8f3f6';g.fillRect(0,0,256,256);g.fillStyle='rgba(255,255,255,.7)';for(let i=0;i<30;i++){g.beginPath();g.arc((i*53)%256,(i*97)%256,10+(i%4)*5,0,7);g.fill();}}));
{const tub=M(new RoundedBoxGeometry(1.75,0.6,0.85,4,0.12),'#ffffff',0.014);tub.position.set(0.95,0.3,BZ1-0.45);room.add(tub);
 const water=new THREE.Mesh(new THREE.PlaneGeometry(1.5,0.6),toon('#bfe3ff'));water.rotation.x=-Math.PI/2;water.position.set(0.95,0.55,BZ1-0.45);room.add(water);
 const ducky=M(new THREE.SphereGeometry(0.07,12,10),'#ffd166',0.004);ducky.position.set(0.7,0.6,BZ1-0.4);room.add(ducky);
 const sc=new THREE.Mesh(new THREE.PlaneGeometry(1.8,2.0),toon('#f6b8cc',{side:THREE.DoubleSide,transparent:true,opacity:0.9}));sc.position.set(0.95,1.8,BZ1-0.9);room.add(sc);
 const rod=M(new THREE.CylinderGeometry(0.015,0.015,1.9,8),'#c9ced6',0.003);rod.rotation.z=Math.PI/2;rod.position.set(0.95,2.82,BZ1-0.9);room.add(rod);
 const van=M(new RoundedBoxGeometry(1.2,0.85,0.55,3,0.03),'#f7f4ee',0.012);van.position.set(BX0+0.3,0.43,4.6);van.rotation.y=Math.PI/2;room.add(van);
 const vt=M(new RoundedBoxGeometry(1.25,0.05,0.6,2,0.015),'#c99a6e',0.006);vt.position.set(BX0+0.3,0.88,4.6);vt.rotation.y=Math.PI/2;room.add(vt);
 const basin=M(new THREE.CylinderGeometry(0.22,0.18,0.12,24),'#ffffff',0.006);basin.position.set(BX0+0.32,0.97,4.6);room.add(basin);
 const mir=M(new THREE.CylinderGeometry(0.42,0.42,0.04,40),'#d6e6f5',0.01);mir.rotation.z=Math.PI/2;mir.position.set(BX0+0.03,2.05,4.6);room.add(mir);
 const mirF=M(new THREE.TorusGeometry(0.43,0.03,8,40),'#d9b24a',0.004);mirF.rotation.y=Math.PI/2;mirF.position.set(BX0+0.04,2.05,4.6);room.add(mirF);
 const toil=M(new RoundedBoxGeometry(0.42,0.42,0.6,3,0.12),'#ffffff',0.01);toil.position.set(2.7,0.21,BZ0+0.4);room.add(toil);
 const tank=M(new RoundedBoxGeometry(0.45,0.5,0.2,3,0.05),'#ffffff',0.01);tank.position.set(2.7,0.65,BZ0+0.12);room.add(tank);
 const bm=new THREE.Mesh(new THREE.PlaneGeometry(0.9,0.55),toon('#c9a3e8'));bm.rotation.x=-Math.PI/2;bm.position.set(0.95,0.006,BZ1-1.2);room.add(bm);
 const tb=M(new THREE.CylinderGeometry(0.015,0.015,0.7,8),'#d9b24a',0.003);tb.rotation.x=Math.PI/2;tb.position.set(BX1-0.06,1.4,4.0);room.add(tb);
 const tw=M(new RoundedBoxGeometry(0.06,0.6,0.5,2,0.02),'#ff9aa2',0.008);tw.position.set(BX1-0.08,1.12,4.0);room.add(tw);
 plant(2.2,BZ1-0.3,0.8,'#f7f4ee');}
// ===== lights for the whole home =====
const pl=(x,y,z,i,c='#ffd9a8')=>{const l=new THREE.PointLight(c,i,6,1.6);l.position.set(x,y,z);S.add(l);return l;};
pl(4.3,2.6,1.5,0.8);pl(4.3,2.6,6.0,0.8);pl(10.2,2.3,-1.3,1.2);pl(9.4,3.0,2.4,0.9);pl(1.7,2.8,5.2,1.0,'#fff1dc');
const SUNS={bedroom:{p:[-7,4.2,-0.3],t:[0.5,0,-0.5],b:5},living:{p:[20,5,0.5],t:[9,0,0.5],b:7},kitchen:{p:[20,5,-1],t:[9.5,0,-1.5],b:6},hallway:{p:[4.3,9,1.5],t:[4.3,0,2.5],b:6},bathroom:{p:[1.7,6,12],t:[1.7,0,5],b:4}};
function setRoom(n){const r=SUNS[n];sun.position.set(...r.p);sun.target.position.set(...r.t);Object.assign(sun.shadow.camera,{left:-r.b,right:r.b,top:r.b,bottom:-r.b});sun.shadow.camera.updateProjectionMatrix();}
const ANCHORS={bedSit:[-0.6,0.42,-2.75],bedroomDoor:[3.2,0,1.3],hallMid:[4.3,0,1.3],frontDoor:[4.3,0,7.3],stove:[8.2,0,-2.4],island:[10.2,0,-0.3],sofa:[9.4,0.3,1.75],tvSpot:[9.4,0,3.6],bathSink:[0.85,0,4.6],bathDoor:[3.0,0,5.1],windowLiving:[12.4,0,0]};
return {room,FL,dust,rays,sun,setRoom,ANCHORS,doors:{bedDoor,bathDoor,frontDoor}};
}

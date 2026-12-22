Object.assign(GRADES,{evening:{tint:[1.08,0.97,0.9],sat:1.15,con:1.1,vig:0.38,lift:[0.02,0.0,0.01]},
  party:{tint:[1.06,0.96,1.04],sat:1.25,con:1.12,vig:0.4,lift:[0.02,0,0.03]},lonely:{tint:[0.95,0.97,1.04],sat:0.65,con:1.08,vig:0.55,lift:[0,0,0.02]},
  night:{tint:[0.86,0.92,1.12],sat:0.95,con:1.12,vig:0.5,lift:[0,0.005,0.04]},flash:{tint:[1.12,1.0,0.82],sat:0.75,con:1.0,vig:0.6,lift:[0.06,0.04,0.0]},
  cave:{tint:[1.15,0.92,0.78],sat:1.1,con:1.15,vig:0.65,lift:[0.0,0,0]},mom:{tint:[1.06,1.0,0.95],sat:1.15,con:1.08,vig:0.3,lift:[0.01,0.01,0]}});
let GF=0;function setGrade(n){const g=GRADES[n]||GRADES.morning;grade.uniforms.tint.value.set(...g.tint);grade.uniforms.sat.value=g.sat;grade.uniforms.con.value=g.con;grade.uniforms.vig.value=g.vig;grade.uniforms.lift.value.set(...g.lift);grade.uniforms.flash.value=GF;}
const A=initAnim({THREE});A.setTalk(C.talkMouth);const {bump,hash}=A;

// ================= cast =================
const tara=C.makeChar({id:'tara',skin:'#c98d6a',hair:'bob',hairC:'#231a2b',top:'#f29b4b',top2:'#e0873a',bottom:'#3a3550',iris:'#5a3a22',brow:'#231a2b',beanie:'#3fa7d6'});
const mom=C.makeChar({id:'mom',hair:'bob',hairC:'#6b3a22',top:'#e86a7b',top2:'#d65a6b',bottom:'#5a4a6b',iris:'#6b4aa8',brow:'#5a3020'});
const rossi=C.makeChar({id:'rossi',skin:'#f1cdb5',hair:'bun',hairC:'#c9c6d2',top:'#8a5a7a',top2:'#7a4a6a',bottom:'#5a5560',iris:'#4a6a8a',brow:'#9a96a6',glasses:'#b03a5a',lash:false});
const kevin=C.makeChar({id:'kevin',skin:'#e8b996',hair:'curly',hairC:'#e0a030',top:'#6aa7e8',bottom:'#2d3340',lash:false,iris:'#3a6a3a',brow:'#b07a20',tie:'#f5c542',collar:false});
const kid=C.makeChar({id:'kid',hair:'pony',hairC:'#4a2c20',top:'#ffd166',top2:'#f0c050',bottom:'#e86a7b',iris:'#6b4aa8',clip:1});kid.userData.sc=0.62;
const nephew=C.makeChar({id:'neph',skin:'#e7b48f',hair:'short',hairC:'#2a1d14',top:'#3fbf9f',bottom:'#3d4a6b',lash:false,iris:'#3a3a6a'});nephew.userData.sc=0.6;
const GC=[['#e8b996','curly','#3b2a1e','#e86a7b'],['#f2c7a8','short','#d9a441','#3fa7d6'],['#c98d6a','bun','#231a2b','#7fbf8e'],['#f7d5c0','bob','#a0522d','#f5c542'],
  ['#8d5a3b','short','#1a1210','#b9a0de'],['#efc4a4','long','#e0c080','#f29b4b'],['#d9a07a','pony','#5a2a1a','#6aa7e8'],['#f1cdb5','curly','#8a2f45','#3fbf9f'],
  ['#e8b996','short','#6b4a2a','#e5484d'],['#c98d6a','long','#231a2b','#f7a8c8'],['#f2c7a8','bun','#3b2a1e','#9ad06a'],['#a8704e','short','#141010','#f5c542']];
const guests=GC.map((g,i)=>C.makeChar({id:'g'+i,skin:g[0],hair:g[1],hairC:g[2],top:g[3],bottom:['#3d4a6b','#5a4a6b','#2d3340'][i%3],lash:i%2===0,iris:['#5a3a22','#3a5a8a','#3f8a5a'][i%3],glasses:i%5===2?'#2b1d4e':null,beanie:i===7?'#f5c542':null}));
const cave=[0,1,2,3,4].map(i=>C.makeChar({id:'c'+i,skin:['#e8b996','#c98d6a','#f2c7a8','#8d5a3b','#efc4a4'][i],hair:['curly','long','short','bun','curly'][i],hairC:['#3b2a1e','#231a2b','#6b4a2a','#3b2a1e','#5a2a1a'][i],top:'#a0703a',top2:'#8a5a2a',bottom:'#7a5230',lash:i%2===1,iris:'#5a3a22',collar:false}));
const CAST=[mia,jess,grant,tara,mom,rossi,kevin,kid,nephew,...guests,...cave];CAST.forEach((c,i)=>{c.userData.seed=i*1.37+0.4;S.add(c);c.head.traverse(o=>{if(o.isMesh)o.receiveShadow=false;});});
const jacket=M(new THREE.CapsuleGeometry(0.33,0.47,8,20),'#d9465f',0.02);jacket.scale.set(1,1,0.86);jacket.position.y=0.29;jess.torso.add(jacket);jacket.visible=false;
const cat=C.makeCat();S.add(cat);

// ================= props =================
const suit1=C.makeSuitcase('#3fa7d6'),suit2=C.makeSuitcase('#f5c542');S.add(suit1,suit2);
const keys=C.makeKeys();S.add(keys);const pod=C.makePod();S.add(pod);const mug=C.makeMug('#b9a0de');S.add(mug);
const balloons=['#e86a7b','#f5c542','#3fa7d6','#7fbf8e','#b9a0de'].map(c=>{const b=C.makeBalloon(c);S.add(b);return b;});
const bowl=new THREE.Group();{const gl=new THREE.Mesh(new THREE.SphereGeometry(0.2,24,18),new THREE.MeshPhysicalMaterial({color:'#cdeeff',transparent:true,opacity:0.35,roughness:0.05}));bowl.add(gl);
  const wat=new THREE.Mesh(new THREE.SphereGeometry(0.185,24,18,0,Math.PI*2,Math.PI*0.35,Math.PI*0.65),toon('#7cc8f0',{transparent:true,opacity:0.6}));bowl.add(wat);
  const fish=new THREE.Group();const fb=M(new THREE.SphereGeometry(0.055,14,10),'#ff9a3c',0.006);fb.scale.set(1.3,1,0.7);fish.add(fb);const ft=M(new THREE.ConeGeometry(0.04,0.06,8),'#ff7a1c',0.004);ft.rotation.z=Math.PI/2;ft.position.x=-0.08;fish.add(ft);
  for(const sd of[-1,1]){const e=new THREE.Mesh(new THREE.SphereGeometry(0.014,8,6),toon('#fff'));e.position.set(0.045,0.015,sd*0.03);fish.add(e);const p=new THREE.Mesh(new THREE.SphereGeometry(0.008,6,5),toon('#111'));p.position.set(0.055,0.015,sd*0.036);fish.add(p);}
  fish.position.y=-0.03;bowl.add(fish);bowl.fish=fish;}S.add(bowl);
const pots=[];for(let i=0;i<9;i++){const g=new THREE.Group();const p=M(new THREE.CylinderGeometry(0.13,0.1,0.22,14),['#d9774a','#c9a34a','#e86a7b'][i%3],0.008);p.position.y=0.11;g.add(p);
  for(let k=0;k<5;k++){const l=M(new THREE.SphereGeometry(0.09,10,8),['#5aa55a','#7fbf6e','#4a9a6a'][k%3],0.006);l.scale.set(0.6,1.4,0.6);l.position.set(Math.sin(k*1.3)*0.06,0.3+k*0.03,Math.cos(k*1.3)*0.06);l.rotation.z=Math.sin(k)*0.5;g.add(l);}
  pots.push(g);S.add(g);}
const boxes=[0,1,2].map(i=>{const b=M(new RoundedBoxGeometry(0.5,0.38,0.4,2,0.02),'#c9a06a',0.01);S.add(b);return b;});
const gifts=[0,1,2,3,4,5].map(i=>{const g=new THREE.Group();const b=M(new RoundedBoxGeometry(0.26,0.2,0.26,2,0.02),['#e86a7b','#3fa7d6','#f5c542','#7fbf8e','#b9a0de','#f29b4b'][i],0.006);g.add(b);
  const r=M(new THREE.BoxGeometry(0.27,0.205,0.04),'#fff',0);g.add(r);const r2=r.clone();r2.rotation.y=Math.PI/2;g.add(r2);S.add(g);return g;});
const tray=new THREE.Group();{const t=M(new RoundedBoxGeometry(0.5,0.08,0.34,2,0.02),'#d9d4cc',0.006);tray.add(t);const l=M(new RoundedBoxGeometry(0.44,0.05,0.28,2,0.02),'#e8743a',0.004);l.position.y=0.05;tray.add(l);}S.add(tray);
const broc=new THREE.Group();{const pl=M(new THREE.CylinderGeometry(0.2,0.16,0.03,20),'#ffffff',0.006);broc.add(pl);for(let i=0;i<3;i++){const b=M(new THREE.SphereGeometry(0.06,10,8),'#4a9a3a',0.004);b.position.set(-0.07+i*0.07,0.07,0);broc.add(b);const s=M(new THREE.CylinderGeometry(0.018,0.022,0.06,6),'#8ac46a',0);s.position.set(-0.07+i*0.07,0.03,0);broc.add(s);}}S.add(broc);
const punch=new THREE.Mesh(new THREE.CircleGeometry(0.5,32),toon('#e5484d',{transparent:true,opacity:0.85}));punch.rotation.x=-Math.PI/2;S.add(punch);
const pcup=M(new THREE.CylinderGeometry(0.05,0.04,0.12,12),'#e5484d',0.004);S.add(pcup);
const cam3=new THREE.Group();{const b=M(new RoundedBoxGeometry(0.22,0.14,0.1,2,0.02),'#2b2b35',0.006);cam3.add(b);const l=M(new THREE.CylinderGeometry(0.045,0.045,0.07,16),'#555',0.004);l.rotation.x=Math.PI/2;l.position.z=0.07;cam3.add(l);}S.add(cam3);
const snack=new THREE.Group();{const b=M(new THREE.CylinderGeometry(0.2,0.14,0.12,18),'#3fa7d6',0.006);snack.add(b);for(let i=0;i<7;i++){const c=M(new THREE.SphereGeometry(0.05,8,6),'#f5c542',0);c.position.set(Math.sin(i)*0.1,0.08,Math.cos(i*1.7)*0.1);snack.add(c);}}S.add(snack);
const phone=C.makePhone();S.add(phone);const iphone=C.makePhone();S.add(iphone);
const jphone=C.makePhone();const gphone=C.makePhone();const mphone=C.makePhone();S.add(jphone,gphone,mphone);
const clock=C.makeClock();S.add(clock);
const cal=C.makeCalendar();cal.position.set(3.46,1.7,-0.35);cal.rotation.y=-Math.PI/2;cal.scale.setScalar(0.9);S.add(cal);
const plates=C.makePlates(28);plates.position.set(11.55,0.91,-3.1);S.add(plates);
const plates2=C.makePlates(28);plates2.position.set(10.75,0.91,-3.1);S.add(plates2);
const blanket=M(new RoundedBoxGeometry(1.62,0.3,1.75,4,0.12),'#c9a3e8',0.02);S.add(blanket);
// the home's own duvet and the red alarm disc are hidden: shots place their own blanket and clock
let duvet=null;S.traverse(o=>{if(o.isMesh&&o.geometry.type==='CylinderGeometry'&&Math.abs(o.position.x+1.7)<0.01&&Math.abs(o.position.z+2.85)<0.01)o.visible=false;
  if(o.isMesh&&o.geometry.parameters&&Math.abs((o.geometry.parameters.width||0)-1.72)<0.001&&Math.abs(o.position.z-0.42)<0.01)duvet=o;});
if(duvet)duvet.visible=false;
// bathroom mirror: a real reflection
const mirror=new Reflector(new THREE.CircleGeometry(0.41,48),{textureWidth:768,textureHeight:768,color:0xd8e2ee});mirror.position.set(0.065,2.05,4.6);mirror.rotation.y=Math.PI/2;S.add(mirror);
const OFF=new THREE.Group();OFF.position.set(40,0,0);S.add(OFF);
function smallSet(G,wallC,floorC,lightC){const wall=new THREE.Mesh(new THREE.PlaneGeometry(10,4.5),toon(wallC));wall.position.set(0,2.2,-1.6);wall.receiveShadow=true;G.add(wall);
  const w2=new THREE.Mesh(new THREE.PlaneGeometry(6,4.5),toon(wallC));w2.position.set(-3.2,2.2,1.2);w2.rotation.y=Math.PI/2;w2.receiveShadow=true;G.add(w2);
  const fl=new THREE.Mesh(new THREE.PlaneGeometry(10,8),toon(floorC));fl.rotation.x=-Math.PI/2;fl.receiveShadow=true;G.add(fl);
  const l=new THREE.PointLight(lightC,0.8,9,1.5);l.position.set(0.5,3,2.2);G.add(l);return G;}
smallSet(OFF,'#cfd8e3','#8a93a6','#fff4e0');
{const desk=M(new RoundedBoxGeometry(2.0,0.08,0.9,2,0.02),'#7a5a44',0.01);desk.position.set(0,0.95,0.75);OFF.add(desk);
 const dk=M(new RoundedBoxGeometry(1.9,0.9,0.1,2,0.02),'#6a4c38',0.01);dk.position.set(0,0.48,1.15);OFF.add(dk);
 const mon=M(new RoundedBoxGeometry(0.7,0.42,0.04,2,0.02),'#1e1e26',0.008);mon.position.set(-0.55,1.35,0.55);mon.rotation.y=0.5;OFF.add(mon);
 const mg=C.makeMug('#e5484d');mg.position.set(0.6,1.05,0.7);OFF.add(mg);
 const win=new THREE.Mesh(new THREE.PlaneGeometry(1.6,1.2),new THREE.MeshBasicMaterial({color:'#bfe0ff'}));win.position.set(1.4,2.1,-1.58);OFF.add(win);
 for(let i=0;i<3;i++){const b=M(new THREE.BoxGeometry(0.06,1.2,0.02),'#f2f2f2',0);b.position.set(0.85+i*0.55,2.1,-1.56);OFF.add(b);}
 const sh=M(new THREE.BoxGeometry(1.4,0.06,0.3),'#7a5a44',0.006);sh.position.set(-1.6,2.2,-1.45);OFF.add(sh);
 for(let i=0;i<6;i++){const b=M(new THREE.BoxGeometry(0.1,0.3,0.22),['#e86a7b','#6aa7e8','#f5c542','#7fbf8e'][i%4],0.004);b.position.set(-2.1+i*0.15,2.38,-1.45);OFF.add(b);}
 const d2=M(new RoundedBoxGeometry(1.6,0.08,0.8,2,0.02),'#7a5a44',0.01);d2.position.set(2.6,0.95,-0.3);OFF.add(d2);
 const m2=M(new RoundedBoxGeometry(0.6,0.38,0.04,2,0.02),'#1e1e26',0.008);m2.position.set(2.6,1.3,-0.6);OFF.add(m2);}
const MOMS=new THREE.Group();MOMS.position.set(60,0,0);S.add(MOMS);smallSet(MOMS,'#f6e1c8','#c99a6e','#ffe2b8');
{for(let i=0;i<4;i++){const f=M(new RoundedBoxGeometry(0.4,0.5,0.04,2,0.01),['#e86a7b','#3fa7d6','#f5c542','#7fbf8e'][i],0.006);f.position.set(-1.6+i*0.55,2.2+(i%2)*0.25,-1.57);MOMS.add(f);
   const ph=new THREE.Mesh(new THREE.PlaneGeometry(0.3,0.38),toon('#fff6e8'));ph.position.set(-1.6+i*0.55,2.2+(i%2)*0.25,-1.54);MOMS.add(ph);}
 const ct=M(new RoundedBoxGeometry(3,0.9,0.7,2,0.03),'#fffaf2',0.01);ct.position.set(0.4,0.45,-1.2);MOMS.add(ct);const top=M(new RoundedBoxGeometry(3.05,0.06,0.75,2,0.02),'#c08a5a',0.006);top.position.set(0.4,0.93,-1.2);MOMS.add(top);
 const kt=C.makeMug('#e86a7b');kt.scale.setScalar(2.2);kt.position.set(1.3,1.1,-1.2);MOMS.add(kt);}
// campfire long ago (night, far from the home)
const CAVE=new THREE.Group();CAVE.position.set(-40,0,0);S.add(CAVE);
{const gr=new THREE.Mesh(new THREE.CircleGeometry(14,40),toon('#3a3226'));gr.rotation.x=-Math.PI/2;gr.receiveShadow=true;CAVE.add(gr);
 for(let i=0;i<12;i++){const a=i/12*Math.PI*2,r=7+hash(i,2)*3;const t=M(new THREE.ConeGeometry(0.9+hash(i,4)*0.5,3.2+hash(i,5)*1.5,8),'#1f3a2a',0.02);t.position.set(Math.cos(a)*r,1.7,Math.sin(a)*r);CAVE.add(t);}
 const rk=M(new THREE.SphereGeometry(1.6,16,12),'#4a4038',0.02);rk.scale.set(1.6,1,1);rk.position.set(-2.5,0.5,-4.5);CAVE.add(rk);
 for(let i=0;i<5;i++){const l=M(new THREE.CylinderGeometry(0.06,0.06,0.8,8),'#6a4a2a',0.006);l.rotation.z=Math.PI/2;l.rotation.y=i*0.7;l.position.y=0.06;CAVE.add(l);}
 const fire=new THREE.Group();for(let i=0;i<5;i++){const f=new THREE.Mesh(new THREE.ConeGeometry(0.16-i*0.02,0.6-i*0.06,10),new THREE.MeshBasicMaterial({color:['#ff9a2a','#ffc23a','#ff6a1a','#ffd86a','#ff8a2a'][i],toneMapped:false}));f.position.set(Math.sin(i*2)*0.08,0.3,Math.cos(i*2)*0.08);fire.add(f);}CAVE.add(fire);CAVE.fire=fire;
 const fl=new THREE.PointLight('#ff9a4a',6,12,1.6);fl.position.set(0,1.0,0);CAVE.add(fl);CAVE.fl=fl;
 const eyes=[];for(let i=0;i<3;i++){const e=new THREE.Group();for(const sd of[-1,1]){const d=new THREE.Mesh(new THREE.SphereGeometry(0.06,8,6),new THREE.MeshBasicMaterial({color:'#ffe46a',toneMapped:false}));d.position.x=sd*0.12;e.add(d);}e.position.set(5.2+i*0.9,0.9+i*0.15,2.5-i*1.2);CAVE.add(e);eyes.push(e);}CAVE.eyes=eyes;}

// ---- building corridor outside the front door (so the open door never shows the void)
{const P=new THREE.Group();S.add(P);const fl=new THREE.Mesh(new THREE.PlaneGeometry(5,3.6),toon('#cdbfae'));fl.rotation.x=-Math.PI/2;fl.position.set(4.3,0.002,9.8);fl.receiveShadow=true;P.add(fl);
 const wb=M(new THREE.BoxGeometry(5,3.2,0.1),'#e9dcc8',0.0);wb.position.set(4.3,1.6,11.6);P.add(wb);
 for(const sx of[1.8,6.8]){const w=M(new THREE.BoxGeometry(0.1,3.2,3.6),'#e3d4be',0.0);w.position.set(sx,1.6,9.8);P.add(w);}
 const ce=new THREE.Mesh(new THREE.PlaneGeometry(5,3.6),toon('#f4ece0'));ce.rotation.x=Math.PI/2;ce.position.set(4.3,3.2,9.8);P.add(ce);
 const rail=M(new THREE.BoxGeometry(4.6,0.12,0.04),'#b89c7a',0.004);rail.position.set(4.3,1.0,11.53);P.add(rail);
 const d2=M(new RoundedBoxGeometry(1.2,2.4,0.06,2,0.02),'#8a6a52',0.008);d2.position.set(2.9,1.2,11.52);P.add(d2);
 const lamp=new THREE.PointLight('#ffe9c4',1.2,7,1.5);lamp.position.set(4.3,2.9,9.8);P.add(lamp);
 const mat=M(new RoundedBoxGeometry(1.0,0.03,0.6,2,0.01),'#c0504d',0.004);mat.position.set(4.3,0.02,8.45);P.add(mat);}
const HOMEL=[];S.traverse(o=>{if(o.isLight&&!o.parent?.isGroup)HOMEL.push([o,o.intensity]);});
const dimHome=k=>HOMEL.forEach(([l,i])=>l.intensity=i*k);
const HEMI=S.children.find(o=>o.isHemisphereLight),FILL=S.children.find(o=>o.isDirectionalLight&&o!==sun);
// light per time of day: s = sun strength, h = sky and fill, c = sun colour, e = exposure
const LIGHT={morning:{s:1,h:1,c:'#ffd49a',e:0.97},mom:{s:1,h:1,c:'#ffd49a',e:0.97},kitchen:{s:1.1,h:1.08,c:'#fff0d8',e:1.0},office:{s:1.05,h:1.05,c:'#fff4e6',e:0.98},
  evening:{s:0.7,h:0.8,c:'#ffa860',e:0.95},party:{s:0.55,h:0.85,c:'#ff9f70',e:0.97},lonely:{s:0.4,h:0.7,c:'#b9a8ff',e:0.92},night:{s:0.5,h:0.9,c:'#9fb6ff',e:0.92}};
// ================= HUD extras =================
function bubbleTex(txt,col='#ffffff',ink='#2b1d4e',w=1400,h=360){const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');
  g.fillStyle='rgba(20,10,40,.25)';g.beginPath();g.roundRect(22,30,w-44,h-90,70);g.fill();g.fillStyle=col;g.strokeStyle=ink;g.lineWidth=12;g.beginPath();g.roundRect(14,14,w-44,h-90,70);g.fill();g.stroke();
  g.beginPath();g.moveTo(180,h-80);g.lineTo(150,h-14);g.lineTo(260,h-82);g.fill();g.fillStyle=ink;g.font='800 84px Inter, sans-serif';g.textAlign='center';g.textBaseline='middle';
  const words=txt.split(' ');let L=[''];for(const wd of words){const t=(L[L.length-1]+' '+wd).trim();if(g.measureText(t).width>w-160)L.push(wd);else L[L.length-1]=t;}
  L.forEach((l,i)=>g.fillText(l,w/2-8,(h-90)/2+14+(i-(L.length-1)/2)*92));const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t;}
const TIPS=["I can't this time, but thank you for asking.","Let me check, and I'll get back to you.","No. But here's what I CAN do."].map(s=>plane(bubbleTex(s),1.5,0.386));
const NOG=plane(wordTex('NO.','#2fbf71','#2b1d4e'),1.4,0.575);NOG.renderOrder=3;
const ALARM=(()=>{const c=document.createElement('canvas');c.width=c.height=512;const g=c.getContext('2d');g.translate(256,270);g.lineWidth=18;g.strokeStyle='#2b1d4e';
  g.fillStyle='#ff5468';g.beginPath();g.arc(0,0,150,0,7);g.fill();g.stroke();g.fillStyle='#fff';g.beginPath();g.arc(0,0,112,0,7);g.fill();g.stroke();
  g.beginPath();g.moveTo(0,0);g.lineTo(0,-80);g.moveTo(0,0);g.lineTo(55,30);g.stroke();for(const s of[-1,1]){g.fillStyle='#f5c542';g.beginPath();g.arc(s*120,-135,60,0,7);g.fill();g.stroke();}
  g.fillStyle='#2b1d4e';g.font='900 90px Inter';g.textAlign='center';g.fillText('!',0,-185);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return plane(t,0.55,0.55);})();
const TALLY=(()=>{const c=document.createElement('canvas');c.width=1024;c.height=300;const tex=new THREE.CanvasTexture(c);tex.colorSpace=THREE.SRGBColorSpace;const p=plane(tex,1.1,0.322);let last=-1;
  p.set=(n)=>{if(n===last)return;last=n;const g=c.getContext('2d');g.clearRect(0,0,1024,300);g.font='900 150px "Inter Display",Inter,sans-serif';g.textAlign='center';g.lineJoin='round';g.strokeStyle='#2b1d4e';g.lineWidth=36;
    const s='YES \u00d7'+n;g.strokeText(s,512,200);g.fillStyle='#ffd23f';g.fillText(s,512,200);tex.needsUpdate=true;};return p;})();
const END_T=plane(wordTex('What would YOU say?','#ffffff','#2b1d4e',120,1600,300),1.6,0.3);

// ================= timing helpers =================
const T=i=>TL[i].s, E=i=>TL[i].e;
// time of the first word in line i that contains `w` (or the n-th word when w is a number)
function Wd(i,w,end=false){const L=TL[i];const ws=L.words||[];let x=null;
  if(typeof w==='number')x=ws[Math.max(0,Math.min(ws.length-1,w<0?ws.length+w:w))];else x=ws.find(q=>q[2].toLowerCase().replace(/[^a-z0-9']/g,'').includes(w.toLowerCase()));
  if(!x){const p=typeof w==='number'?0.5:Math.max(0,L.text.toLowerCase().indexOf(String(w).toLowerCase()))/L.text.length;return L.s+(L.e-L.s)*p;}return end?x[1]:x[0];}
const LINE=t=>{for(let i=TL.length-1;i>=0;i--)if(t>=TL[i].s-0.05)return i;return 0;};
const WHO={M:mia,J:jess,B:grant,T:tara,MOM:mom,R:rossi};
// speaking: mouth + head/hand beats for whoever says the line at time t
function talk(ch,t,ex,o={}){const i=LINE(t);const L=TL[i];const me=L.kind==='say'&&WHO[L.who]===ch&&t<=L.e+0.05;A.face(ch,t,ex,L,me);if(me&&o.body!==false)A.talkBody(ch,t,L,o);}
const ARMS=(ch,l,r,k=1)=>A.arms(ch,l,r,k);

// ================= states =================
const BED={x:-0.6,z:-2.3};
function inBed(ch,t,o={}){A.reset(ch);ch.position.set(-0.6,-0.08,-2.8);A.sit(ch,1,0.6);ch.position.y=-0.08;ch.legs.forEach(l=>{l.rotation.x=-1.5;l.knee.rotation.x=0.05;});
  blanket.visible=true;blanket.position.set(-0.6,0.78,-1.85);blanket.scale.set(1,1,1);blanket.rotation.set(0,0,0);A.life(ch,t,o.amp||1);}
function asleep(ch,t){A.reset(ch);ch.rotation.x=-Math.PI/2;ch.position.set(-0.6,0.9,-1.0);ch.head.rotation.z=0.25;ch.head.rotation.x=-0.1;
  const br=Math.sin(t*1.3);ch.body.scale.y=1+0.02*br;A.arms(ch,'rest','rest');
  blanket.visible=true;blanket.position.set(-0.6,0.88,-1.95);blanket.scale.set(1,1+0.04*br,1.15);}
function stand(ch,x,z,yaw,t,amp=1){A.reset(ch);ch.position.set(x,0,z);ch.rotation.y=yaw;A.life(ch,t,amp);}
function holdPhone(ch,ph,side=1,up=false){const arm=side>0?ch.armR:ch.armL;arm.hand.add(ph);ph.position.set(0.03*side,-0.17,0.07);ph.rotation.set(-1.15,0,0.1*side);ph.visible=true;A.setArm(ch,side,up?'phoneUp':'phone');}
function phoneOff(ph){ph.removeFromParent();S.add(ph);ph.visible=false;}
const lockSt=(n,clk='7:00')=>{const all=[{from:'Jess',text:'Hey! Can you do the dishes this week?',c:'#7fbf8e'},{from:'Mr. Grant',text:'Mia, quick favor...',c:'#4a5568'},{from:'Mom',text:'Sweetheart, can you come home Sunday?',c:'#e86a7b'},{from:'Book club',text:'Can you host this month?',c:'#3fa7d6'}];
  return {app:'lock',clock:clk,date:'Friday, March 13',time:clk,bat:80,notifs:all.slice(0,Math.min(4,n)).reverse(),count:n>1?String(n):''};};
// insert shot of a phone screen, held by soft hands, room blurred behind
function phoneInsert(t,u,st,o={}){if(o.hideMia)mia.visible=false;const P=o.pos||V(-0.6,1.25,-1.6);iphone.visible=true;iphone.position.copy(P);iphone.rotation.set(-0.35,o.ry||0.12,0);iphone.draw(st);
  const n=V(0,0,1).applyEuler(iphone.rotation);const c=P.clone().add(V(0,0.01,0));const k=A.camE(u);
  CAM={pos:c.clone().add(n.clone().multiplyScalar(lerp(o.d0||0.66,o.d1||0.57,k))),look:c,fov:32,roll:o.roll===undefined?0.05:o.roll,focus:0.6,ap:0.012};}
function buzz(ob,t,t0,len=2.5){if(t>t0&&t<t0+len&&Math.floor((t-t0)*6)%3!==2){ob.position.x+=Math.sin(t*90)*0.006;ob.rotation.z+=Math.sin(t*70)*0.04;}}

// ================= camera + shots =================
let CAM=null;const SH=[];
// cut(time, grade, room, camera spec or function, scene function)
const cut=(t0,g,room,cam,sc)=>SH.push({t0,g,room,cam,sc});
function camFrom(sp,u){if(typeof sp==='function')return sp(u);return A.shot(sp,u);}

const A=initAnim({THREE});A.setTalk(C.talkMouth);
const mia=C.makeChar({id:'mia',hair:'long',hairC:'#4a2c20',top:'#b9a0de',top2:'#a88fd2',bottom:'#4a5f8f',iris:'#6b4aa8',clip:1});S.add(mia);
[mia].forEach(c=>c.head.traverse(o=>{if(o.isMesh)o.receiveShadow=false;}));const SET=initSets({THREE,toon,S});
const F=2.7; // furniture scale (kenney -> our characters)
S.background=new THREE.Color('#2a2238');
S.add(new THREE.HemisphereLight('#fff4e6','#8a7a9a',1.0));
const sun=new THREE.DirectionalLight('#ffd49a',2.4);sun.position.set(-9,7,4);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);
Object.assign(sun.shadow.camera,{left:-8,right:8,top:8,bottom:-8,near:0.5,far:30});sun.shadow.bias=-0.0004;S.add(sun);
const lamp=new THREE.PointLight('#ffc88a',0.9,5,2);lamp.position.set(1.6,1.9,-1.6);S.add(lamp);
// room shell 7 x 6, wall height 4.2
const J0=[];const RW=7,RD=6,RH=4.2;
const floor=new THREE.Mesh(new THREE.PlaneGeometry(RW,RD),toon('#c9a27a'));floor.rotation.x=-Math.PI/2;floor.receiveShadow=true;S.add(floor);
for(let i=0;i<14;i++){const l=new THREE.Mesh(new THREE.PlaneGeometry(0.02,RD),toon('#b08a64'));l.rotation.x=-Math.PI/2;l.position.set(-RW/2+i*0.5,0.003,0);S.add(l);}
const wallM=toon('#f3d9e3');const wall=(w,x,z,ry)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,RH),wallM);m.position.set(x,RH/2,z);m.rotation.y=ry;m.receiveShadow=true;S.add(m);return m;};
wall(RW,0,-RD/2,0);wall(RD,RW/2,0,-Math.PI/2);{const c=new THREE.Mesh(new THREE.PlaneGeometry(RW,RD),toon('#fbeef2'));c.rotation.x=Math.PI/2;c.position.y=RH;S.add(c);}const lw=new THREE.Group();S.add(lw);
// left wall with a window hole: build from 4 pieces
const pc=(w,h,y,z)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),wallM);m.rotation.y=Math.PI/2;m.position.set(-RW/2,y,z);m.receiveShadow=true;S.add(m);};
pc(RD,1.2,0.6,0);pc(RD,0.9,RH-0.45,0);pc(1.6,2.1,2.25,-2.2);pc(2.0,2.1,2.25,2.0);
const sky=new THREE.Mesh(new THREE.PlaneGeometry(2.6,2.1),new THREE.MeshBasicMaterial({color:'#bfe6ff'}));sky.rotation.y=Math.PI/2;sky.position.set(-RW/2-25,6,-0.2);sky.scale.set(30,10,1);S.add(sky);J0.push(SET.place('sub:building-type-c',[-RW/2-9,0,-1],Math.PI/2,7.5),SET.place('nat:tree_detailed',[-RW/2-4,0,1.5],0,5),SET.place('nat:tree_default',[-RW/2-5,0,-3],0,6));
const frame=(w,h,x,y,z,ry,c)=>{const g=new THREE.Group();const t=0.08;[[w,t,0,h/2],[w,t,0,-h/2],[t,h,-w/2,0],[t,h,w/2,0],[w,t*0.6,0,0],[t*0.6,h,0,0]].forEach(([a,b,px,py])=>g.add(M(new THREE.BoxGeometry(a,b,0.08),c,0.006).translateX(px).translateY(py)));g.position.set(x,y,z);g.rotation.y=ry;S.add(g);return g;};
frame(2.6,2.1,-RW/2+0.02,2.25,-0.2,Math.PI/2,'#ffffff');
// curtains
for(const z of [-1.75,1.35]){const c=M(new THREE.BoxGeometry(0.08,2.9,0.55),'#b9a0de',0.01);c.position.set(-RW/2+0.12,2.2,z);S.add(c);}
const rod=M(new THREE.CylinderGeometry(0.03,0.03,4,8),'#7a5a3a',0.004);rod.rotation.x=Math.PI/2;rod.position.set(-RW/2+0.15,3.7,-0.2);S.add(rod);
// skirting
const sk=M(new THREE.BoxGeometry(RW,0.14,0.04),'#ffffff',0);sk.position.set(0,0.07,-RD/2+0.02);S.add(sk);
// posters / pictures / fairy lights
const poster=(w,h,x,y,z,ry,c1,c2)=>{const cv=document.createElement('canvas');cv.width=256;cv.height=Math.round(256*h/w);const g=cv.getContext('2d');g.fillStyle=c1;g.fillRect(0,0,cv.width,cv.height);g.fillStyle=c2;
  g.beginPath();g.arc(cv.width*0.5,cv.height*0.45,cv.width*0.28,0,7);g.fill();g.fillStyle='#fff';g.fillRect(cv.width*0.15,cv.height*0.8,cv.width*0.7,cv.height*0.06);const tx=new THREE.CanvasTexture(cv);tx.colorSpace=THREE.SRGBColorSpace;
  const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),toon('#ffffff',{map:tx}));m.position.set(x,y,z);m.rotation.y=ry;S.add(m);};
poster(1.0,1.4,-1.2,2.7,-RD/2+0.02,0,'#ffd166','#e86a7b');poster(0.8,0.8,0.1,3.0,-RD/2+0.02,0,'#7fbf8e','#3fa7d6');poster(0.7,0.9,0.1,1.95,-RD/2+0.02,0,'#b9a0de','#f5c542');
for(let i=0;i<22;i++){const b=new THREE.Mesh(new THREE.SphereGeometry(0.045,8,6),new THREE.MeshBasicMaterial({color:['#ffd98a','#ffb3c7','#bfe3ff'][i%3]}));b.position.set(-3+i*0.27,3.75-Math.sin(i/21*Math.PI)*0.35,-RD/2+0.06);S.add(b);}
const J=[];
J.push(SET.place('f:bedSingle',[-2.6,0,-RD/2+0.02+1.13*F],0,F,{tint:{}}));
J.push(SET.place('f:sideTableDrawers',[1.0,0,-RD/2+0.05],0,F));
J.push(SET.place('f:lampRoundTable',[1.35,0.38*F*1.15,-RD/2+0.5],0,F));
J.push(SET.place('f:desk',[1.9,0,-RD/2+0.05],0,F));J.push(SET.place('f:laptop',[2.6,0.38*F,-RD/2+0.6],-0.2,F));J.push(SET.place('f:chairDesk',[2.9,0,-RD/2+1.6],Math.PI+0.3,F));
J.push(SET.place('f:bookcaseOpen',[RW/2-0.05,0,0.2],-Math.PI/2,F));J.push(SET.place('f:books',[RW/2-0.4,0.9,0.6],-Math.PI/2,F));
J.push(SET.place('f:rugRound',[0.6,0.01,0.6],0,F*1.4,{tint:{all:'#e8a0b8'}}));
J.push(SET.place('f:pottedPlant',[-RW/2+0.5,0,-RD/2+0.5],0,F));J.push(SET.place('f:plantSmall2',[2.2,0.38*F,-RD/2+0.25],0,F));
J.push(SET.place('f:pillow',[-0.2,0.42*F,-RD/2+0.4],0,F));J.push(SET.place('f:cardboardBoxOpen',[RW/2-0.9,0,2.2],0.4,F));J.push(SET.place('f:bear',[-0.5,0.42*F,-RD/2+0.5],0.3,F*0.8));
await Promise.all(J);await Promise.all(J0);
window.frame=t=>{A.reset(mia);mia.position.set(0.9,0,1.0);mia.rotation.y=0.35;A.life(mia,t);A.face(mia,t,{e:'happy',m:'sm'});
  const cp=Q.get('cam')?Q.get('cam').split(',').map(Number):[2.2,2.3,6.0,-0.6,1.8,-1.5,46];
  cam.position.set(cp[0],cp[1],cp[2]);cam.fov=cp[6];cam.lookAt(cp[3],cp[4],cp[5]);cam.updateProjectionMatrix();setGrade('morning');
  bokeh.uniforms.focus.value=cam.position.distanceTo(V(0.6,2,0.8));bokeh.uniforms.aperture.value=0.001;comp.render();};
window.ready=true;
</script></body></html>

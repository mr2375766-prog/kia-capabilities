const A=initAnim({THREE});A.setTalk(C.talkMouth);
const mia=C.makeChar({id:'mia',hair:'long',hairC:'#4a2c20',top:'#b9a0de',top2:'#a88fd2',bottom:'#4a5f8f',iris:'#6b4aa8',clip:1});S.add(mia);
const GC=[['#e8b996','curly','#3b2a1e','#e86a7b'],['#f2c7a8','short','#d9a441','#3fa7d6'],['#c98d6a','bun','#231a2b','#7fbf8e'],['#f7d5c0','bob','#a0522d','#f5c542'],['#8d5a3b','short','#1a1210','#b9a0de'],['#efc4a4','long','#e0c080','#f29b4b']];
const ppl=GC.map((g,i)=>{const c=C.makeChar({id:'p'+i,skin:g[0],hair:g[1],hairC:g[2],top:g[3],bottom:['#3d4a6b','#5a4a6b','#2d3340'][i%3],lash:i%2===0,iris:'#5a3a22'});S.add(c);return c;});
[mia,...ppl].forEach(c=>c.head.traverse(o=>{if(o.isMesh)o.receiveShadow=false;}));const SET=initSets({THREE,toon,S});
S.traverse(()=>{});{const b=new THREE.Box3().setFromObject(mia);console.log('MIA H',(b.max.y-b.min.y).toFixed(2));}
S.background=new THREE.Color('#9fd3f2');S.fog=new THREE.Fog('#bfe3f5',40,110);
S.add(new THREE.HemisphereLight('#dff1ff','#7a9a5a',1.25));
const sun=new THREE.DirectionalLight('#fff1d6',2.6);sun.position.set(-12,22,-16);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);
Object.assign(sun.shadow.camera,{left:-30,right:30,top:30,bottom:-30,near:1,far:90});sun.shadow.bias=-0.0005;S.add(sun);
const ground=new THREE.Mesh(new THREE.PlaneGeometry(200,200),toon('#8fc46a'));ground.rotation.x=-Math.PI/2;ground.receiveShadow=true;S.add(ground);
const road=new THREE.Mesh(new THREE.PlaneGeometry(200,8),toon('#6c6f7a'));road.rotation.x=-Math.PI/2;road.position.set(0,0.01,0);road.receiveShadow=true;S.add(road);
for(let x=-60;x<60;x+=4.5){const d=new THREE.Mesh(new THREE.PlaneGeometry(2.2,0.22),toon('#f4f1e6'));d.rotation.x=-Math.PI/2;d.position.set(x,0.02,0);S.add(d);}
for(const z of [-5.4,5.4]){const sw=new THREE.Mesh(new THREE.BoxGeometry(200,0.14,2.8),toon('#d9d3c6'));sw.position.set(0,0.07,z);sw.receiveShadow=true;S.add(sw);}
const HS='abcdefghijklmnopqrstu'.split('');const jobs=[];
for(let i=0;i<14;i++){for(const side of [-1,1]){const x=-66+i*11+(side>0?5:0);
  jobs.push(SET.place('sub:building-type-'+HS[(i*3+(side>0?7:0))%21],[x,0,side*14],side>0?Math.PI:0,7.5));
  jobs.push(SET.place('sub:fence-1x3',[x-3,0,side*8.6],side>0?Math.PI:0,4));
  if(i%2)jobs.push(SET.place('nat:tree_detailed',[x+4.5,0,side*8.2],i,5));else jobs.push(SET.place('nat:plant_bushLarge',[x+4.5,0,side*8],i,3.4));
  jobs.push(SET.place('nat:flower_redA',[x-0.6,0,side*7.3],0,2.5));jobs.push(SET.place('nat:flower_yellowB',[x+1,0,side*7.4],1,2.5));}}
for(let i=0;i<10;i++)jobs.push(SET.place('road:light-curved',[-45+i*11,0.14,-6.5],0,9));
jobs.push(SET.place('car:sedan',[-8,0,-1.9],Math.PI/2,2.7));jobs.push(SET.place('car:taxi',[14,0,1.9],-Math.PI/2,2.7));jobs.push(SET.place('car:van',[28,0,-1.9],Math.PI/2,2.7));jobs.push(SET.place('car:suv',[-25,0,2],-Math.PI/2,2.7));
for(let i=0;i<30;i++)jobs.push(SET.place('nat:tree_default',[-60+i*4.5,0,32+(i%3)*3],i,5.5));
await Promise.all(jobs);
const P=[[mia,0.3,5.0,Math.PI+0.25],[ppl[0],-3.2,5.6,Math.PI-0.9],[ppl[1],4.6,5.2,Math.PI+1.2],[ppl[2],12,6.2,Math.PI/2],[ppl[3],-11,5.9,-Math.PI/2+0.3],[ppl[4],-6.5,6.6,Math.PI],[ppl[5],9,5.4,-Math.PI/2]];
window.frame=t=>{P.forEach(([c,x,z,r],i)=>{A.reset(c);c.position.set(x,0.14,z);c.rotation.y=r;A.life(c,t+i);});
  A.face(mia,t,{e:'happy',m:'sm'});A.lookAt(ppl[0],A.headP(mia),0.6);A.lookAt(ppl[1],A.headP(mia),0.6);
  const cp=Q.get('cam')?Q.get('cam').split(',').map(Number):[3.0,2.3,-4.5,0.3,2.5,6,38];
  cam.position.set(cp[0],cp[1],cp[2]);cam.fov=cp[6];cam.lookAt(cp[3],cp[4],cp[5]);cam.updateProjectionMatrix();setGrade('morning');
  bokeh.uniforms.focus.value=cam.position.distanceTo(V(0.3,2,5.2));bokeh.uniforms.aperture.value=0.0015;comp.render();};
window.ready=true;
</script></body></html>

// brand poses: characters only, on flat green for keying. window.brand(name)
window.brand=(name)=>{if(!window.BRANDFILL){window.BRANDFILL=new THREE.HemisphereLight(0xffffff,0xd8c8ff,0.9);S.add(window.BRANDFILL);}const t=12.3;CAST.forEach(c=>{A.reset(c);c.visible=false;});
 const keep=(name==='logo'||name==='logo2'||name==='ban2')?[mia]:[mia,jess,cat];S.children.forEach(c=>{c.visible=c.isLight||keep.includes(c);});S.background=new THREE.Color('#00ff00');S.fog=null;
 let pos,look,fov;
 if(name==='logo2'){stand(mia,0,0,0,t,0);A.face(mia,t,{e:'calm',b:'skep',m:'sm',lk:0});A.setArm(mia,1,'cheek',1);A.setArm(mia,-1,'cheek',1);mia.head.rotation.z=-0.12;mia.head.rotation.y=0.1;
   const h=A.headP(mia);pos=V(h.x+0.05,h.y-0.02,h.z+2.7);look=V(h.x,h.y-0.3,h.z);fov=34;}
 else if(name==='ban2'){stand(mia,0,0,0.25,t,0);A.face(mia,t,{e:'happy',m:'big',lk:0});A.setArm(mia,1,'point',1);mia.head.rotation.z=0.1;
   const h=A.headP(mia);pos=V(h.x-0.1,h.y-0.35,h.z+4.6);look=V(h.x,h.y-0.55,h.z);fov=30;}
 else if(name==='logo'){stand(mia,0,0,0,t,0);A.face(mia,t,{e:'happy',m:'grin',lk:0});A.setArm(mia,1,'wave',1);mia.head.rotation.z=0.12;
   const h=A.headP(mia);pos=V(h.x+0.15,h.y+0.05,h.z+3.1);look=V(h.x+0.12,h.y-0.28,h.z);fov=30;}
 else{stand(mia,-0.62,0,0.12,t,0);A.face(mia,t,{e:'happy',m:'big',lk:0});A.setArm(mia,-1,'wave',1);mia.head.rotation.z=0.1;
   stand(jess,0.6,0.05,-0.15,t,0);A.face(jess,t,{e:'happy',m:'big'});A.setArm(jess,-1,'palmUp');jess.head.rotation.z=-0.08;
   cat.visible=true;cat.position.set(1.45,0,0.45);cat.rotation.y=-0.4;cat.faceMat.map=cat.CF.smug;
   pos=V(0.3,1.35,5.6);look=V(0.3,1.15,0);fov=30;}
 cam.position.copy(pos);cam.fov=fov;cam.aspect=W/H;cam.up.set(0,1,0);cam.lookAt(look);cam.updateProjectionMatrix();R.render(S,cam);return 1;};

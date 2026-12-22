const HIDDEN=[];window.HIDDEN=HIDDEN;window.SH=SH;window.guests=guests;
// ================= HUD pops (driven by the timeline) =================
function hud(t){
  [YES,BURST,...NOS,NOG,ALARM,TALLY,END_T,...TIPS].forEach(p=>p.visible=false);
  // NO appears over Mia on "word no", shatters on "Gone"
  const n0=Wd(0,'no'),g0=Wd(1,'gone');
  if(t>n0&&t<g0+1.2){NOS.forEach((p,i)=>{p.visible=true;const k=popK(t,n0,9);const x=(i-2)*0.28*0.8;
    if(t<g0){p.position.set(x*k,0.72,0);p.scale.setScalar(Math.max(0.01,k*0.8));p.rotation.z=0;p.material.opacity=1;}
    else{const u=t-g0;p.position.set(x+(i-2)*u*0.6,0.72+u*(0.5-i*0.15)-u*u*2.6,0);p.rotation.z=(i-2)*u*2.2;p.scale.setScalar(0.8);p.material.opacity=Math.max(0,1-u/1.1);}});}
  // forced YES pops
  const pops=[[Wd(3,'yes'),1.0,1],[T(10),1.1,-1],[T(15),1.0,1],[T(19),1.0,-1],[Wd(25,'yes'),0.9,1],[T(31),0.5,-1],[T(43),1.0,1],[T(47),0.9,-1],[T(58),0.9,1],[T(69),1.4,-1]];
  for(const [t0,hold,sd] of pops){const k=popK(t,t0,hold);if(k>0){YES.visible=BURST.visible=true;const x=sd*1.02;YES.position.set(x,0.58,0);YES.scale.setScalar(k*0.75);YES.rotation.z=-sd*0.12;
    BURST.position.set(x,0.58,-0.1);BURST.scale.setScalar(k*0.62);BURST.rotation.z=t*0.6;}}
  // a calm green NO
  const kn=popK(t,T(95),1.3);if(kn>0){NOG.visible=true;NOG.position.set(1.0,0.6,0);NOG.scale.setScalar(kn*0.7);NOG.rotation.z=-0.08;}
  const kn2=popK(t,Wd(112,'complete'),2.2);if(kn2>0){NOG.visible=true;NOG.position.set(0,0.55,0);NOG.scale.setScalar(kn2);NOG.rotation.z=0;}
  // tiny alarm over Mia's head
  const ka=popK(t,Wd(64,'alarm'),1.6);if(ka>0){ALARM.visible=true;ALARM.position.set(0.55+Math.sin(t*50)*0.01,0.55,0);ALARM.scale.setScalar(ka);ALARM.rotation.z=Math.sin(t*40)*0.12;}
  // yes counter in the montage
  if(t>T(52)&&t<T(57)){TALLY.visible=true;const n=t<T(53)?11:t<T(54)?12:t<T(55)?13:t<T(56)?14:15;TALLY.set(n);TALLY.position.set(-1.05,0.72,0);TALLY.scale.setScalar(0.75*popK(t,T(52),99));}
  // the three ways to say no
  [106,107,108].forEach((i,j)=>{const k=popK(t,T(i)+0.1,E(i)-T(i)+0.3);if(k>0){TIPS[j].visible=true;TIPS[j].position.set(0,0.62,0);TIPS[j].scale.setScalar(k*0.95);}});
  const ke=popK(t,Wd(116,'wish')-0.3,99);if(ke>0&&t>T(116)){END_T.visible=true;END_T.position.set(0,-0.72,0);END_T.scale.setScalar(ke*0.9);}
}
// ================= frame =================
const MOVABLE=[phone,iphone,jphone,gphone,mphone,blanket,suit1,suit2,keys,pod,mug,...balloons,bowl,...pots,...boxes,...gifts,tray,broc,punch,pcup,cam3,snack,cat,plates2,jacket];
SH.sort((a,b)=>a.t0-b.t0);
const END=TL[TL.length-1].e+1.6;window.DUR=END;
window.frame=(t)=>{
  CAST.forEach(c=>{A.reset(c);c.visible=false;});
  MOVABLE.forEach(o=>{if(o.parent!==S){o.removeFromParent();S.add(o);}o.visible=false;o.rotation.set(0,0,0);o.scale.setScalar(1);});
  jacket.visible=false;jess.torso.add(jacket);
  cal.drops.forEach(d=>d.visible=false);cal.draw('',0);plates.layout(0);clock.draw('7:00');clock.visible=true;clock.position.set(-1.95,0.7,-3.02);clock.rotation.set(0,0.5,0);
  plates.visible=true;CAVE.fire.children.forEach((f,i)=>{f.scale.set(1,0.8+0.35*Math.sin(t*13+i*2),1);});CAVE.fl.intensity=6+1.5*Math.sin(t*17)+Math.sin(t*7.3);
  FL.forEach((b,i)=>b.material.color.setHSL([0.13,0.95,0.58][i%3],0.9,0.72+Math.sin(t*2+i*1.3)*0.12));
  dust.rotation.y=t*0.01;rays.forEach((r,i)=>r.material.opacity=0.28+Math.sin(t*0.8+i)*0.07);
  let k=0;while(k<SH.length-1&&t>=SH[k+1].t0)k++;const s=SH[k];const t1=k<SH.length-1?SH[k+1].t0:END;const u=clamp((t-s.t0)/(t1-s.t0),0,1);
  HOME.setRoom(['office','mom','cave'].includes(s.room)?'living':s.room);GF=0;
  HIDDEN.forEach(c=>c.visible=true);HIDDEN.length=0;mia.visible=true;dimHome(1);FD.rotation.y=FD0;BD.rotation.y=BD0;CAVE.eyes.forEach(e=>e.visible=false);cat.faceMat.map=cat.CF.half;cat.head.rotation.set(0,0,0);
  CAM=null;if(s.sc)s.sc(t,u);
  // time-of-day lighting, like a film set: inserts and flashbacks keep the light of the scene around them
  {let j=k;while(j>0&&['insert','flash'].includes(SH[j].g))j--;const L=LIGHT[SH[j].g];if(L){HEMI.intensity*=L.h;FILL.intensity*=L.h;sun.intensity*=L.s;sun.color.set(L.c);R.toneMappingExposure=L.e;}else{sun.color.set('#ffd49a');R.toneMappingExposure=0.97;}}
  setGrade(s.g);
  const c=CAM||camFrom(s.cam,u);
  // keep the lens out of heads and bodies: a blocker between camera and target pushes the camera past it; a target too close pushes it back
  // like a film set: a background extra standing between lens and subject steps out of frame
  if(!s.noHide){S.updateMatrixWorld(true);const p=c.pos,tg=c.look;const dv=tg.clone().sub(p);const L=dv.length();const dn=dv.clone().normalize();let tgt=null,best=1e9;
    const PPL=CAST.concat(typeof guests!=="undefined"?guests:[]);for(const ch of PPL){if(!ch.visible)continue;const d=A.headP(ch).distanceTo(tg);if(d<best){best=d;tgt=ch;}}
    for(const ch of PPL){if(!ch.visible||ch===tgt||ch===mia)continue;const sc=ch.userData.sc||1;
      const tf=Math.tan(((c.fov||34)*Math.PI/180)/2)*1.25;
      for(const q of [A.headP(ch),A.headP(ch).add(V(0,-0.8*sc,0))]){const tt=q.clone().sub(p).dot(dn);if(tt<0.05||tt>L-0.9)continue;
        const dd=p.clone().add(dn.clone().multiplyScalar(tt)).distanceTo(q);if(dd<0.62*sc||(dd-0.5*sc)/tt<tf){ch.visible=false;HIDDEN.push(ch);break;}}}}
  if(!s.noAvoid&&!CAM&&s.cam&&typeof s.cam==='object'&&!['insert','fixed','top'].includes(s.cam.type)){const tg=c.look.clone();for(let it=0;it<3;it++){const p=c.pos;const dv=tg.clone().sub(p);const L=dv.length();const dn=dv.clone().normalize();let moved=false;
    for(const ch of CAST){if(!ch.visible)continue;const sc=ch.userData.sc||1;const hc=A.headP(ch);
      for(const [q,r] of [[hc,0.62*sc],[hc.clone().add(V(0,-0.75*sc,0)),0.42*sc]]){const isT=q.distanceTo(tg)<r*1.05;
        if(isT){const dd=p.distanceTo(q);if(dd<r+0.35){p.copy(q).add(p.clone().sub(q).normalize().multiplyScalar(r+0.45));moved=true;}continue;}
        const tt=q.clone().sub(p).dot(dn);if(tt<-r*0.5||tt>L-0.25)continue;const cl=p.clone().add(dn.clone().multiplyScalar(tt)).distanceTo(q);
        if(cl<r){const np=tt+Math.sqrt(Math.max(0,r*r-cl*cl))+0.15;if(L-np>0.6){p.add(dn.clone().multiplyScalar(np));}else{const side=V(-dn.z,0,dn.x);p.add(side.multiplyScalar((r-cl+0.25)*(q.clone().sub(p).dot(side)>0?-1:1)));}moved=true;}}}
    if(!moved)break;}}
  {const B={living:[5.25,12.95,-3.35,4.3],kitchen:[5.25,12.95,-3.35,4.3],bathroom:[0.12,3.35,3.65,6.85]}[s.room];const p=c.pos;
   if(B&&!s.free){p.x=clamp(p.x,B[0],B[1]);p.z=clamp(p.z,B[2],B[3]);}
   if(s.room==='hallway'&&!s.free){if(p.z<8.0){p.x=clamp(p.x,3.62,4.98);}else{p.x=clamp(p.x,1.95,6.65);p.z=Math.min(p.z,11.45);}}
   p.y=clamp(p.y,0.15,2.85);}
  hud(t);
  let f=0;if(t<0.4)f=1-t/0.4;if(t>END-0.8)f=Math.max(f,(t-(END-0.8))/0.8);fadeM.material.opacity=f;
  cam.position.copy(c.pos);cam.fov=c.fov;cam.up.set(0,1,0);cam.lookAt(c.look);cam.rotateZ(c.roll||0);cam.updateProjectionMatrix();
  bokeh.uniforms.focus.value=c.focus||cam.position.distanceTo(c.look);bokeh.uniforms.aperture.value=c.ap||0.0035;bokeh.uniforms.aspect.value=W/H;
  comp.render();R.autoClear=false;R.render(HUD,hcam);R.autoClear=true;};

// ================= thumbnail scene (no HUD) =================
window.thumb=(o={})=>{const t=12.3;CAST.forEach(c=>{A.reset(c);c.visible=false;});MOVABLE.forEach(m=>{if(m.parent!==S){m.removeFromParent();S.add(m);}m.visible=false;m.rotation.set(0,0,0);m.scale.setScalar(1);});
  jacket.visible=false;plates.visible=true;plates.layout(0);clock.visible=false;dimHome(1);FD.rotation.y=FD0;BD.rotation.y=BD0;CAVE.eyes.forEach(e=>e.visible=false);
  HOME.setRoom('living');setGrade('kitchen');HOME.room.children.forEach(c=>{if(c.isGroup&&Math.abs(c.position.x-9.4)<0.01&&Math.abs(c.position.z-1.55)<0.01)c.visible=!o.nosofa;});GF=0;HUD.children.forEach(c=>c.visible=false);fadeM.visible=false;
  stand(mia,6.6,0.9,0.15,t,0);A.face(mia,t,{e:'wide',m:'grin',x:'sweat',b:'worried',lk:0});A.arms(mia,o.pose||'mouth',o.pose||'mouth',1);mia.head.rotation.z=0.08;mia.head.rotation.x=0.04;
  const crowd=[[jess,7.55,-0.05],[rossi,8.45,-0.55],[grant,9.35,-0.25],[tara,10.15,-0.95]];
  crowd.forEach(([c,x,z])=>{stand(c,x,z,Math.atan2(6.9-x,3.6-z)-0.25,t,0);A.lookAt(c,A.headP(mia),0.35);c.torso.rotation.x+=0.1;c.torso.rotation.z+=0.08;});
  A.face(jess,t,{e:'happy',m:'big'});A.setArm(jess,-1,'palmUp');jess.armL.hand.add(tray);tray.visible=true;tray.position.set(0,0.02,0.12);tray.scale.setScalar(1.3);
  A.face(grant,t,{e:'calm',m:'sm',b:'up'});A.setArm(grant,1,'point',1);A.setArm(grant,-1,'ear');grant.armL.hand.add(gphone);gphone.visible=true;gphone.position.set(-0.02,-0.15,0.05);gphone.rotation.set(-0.2,-1.4,0);
  A.face(rossi,t,{e:'happy',m:'big'});rossi.armR.hand.add(bowl);bowl.visible=true;bowl.position.set(-0.08,-0.2,0.18);A.setArm(rossi,1,'hold');
  A.face(tara,t,{e:'happy',m:'grin'});A.setArm(tara,1,'wave',1);suit1.visible=true;suit1.position.set(tara.position.x+0.45,0,tara.position.z+0.2);suit2.visible=true;suit2.position.set(tara.position.x-0.4,0,tara.position.z+0.3);suit2.rotation.y=0.4;
  cat.visible=true;cat.position.set(7.35,0,1.25);cat.rotation.y=0.5;cat.faceMat.map=cat.CF.smug;
  if(o.solo){HOME.room.visible=false;CAST.forEach(c=>{if(c!==mia)c.visible=false;});cat.visible=false;[tray,gphone,bowl,suit1,suit2].forEach(x=>x.visible=false);dust.visible=false;rays.forEach(r=>r.visible=false);
    S.background=new THREE.Color('#00ff00');if(S.fog)S.fog=null;A.face(mia,t,{e:o.e||'wide',m:o.m||'grin',x:'sweat',b:'worried',lk:0});A.arms(mia,o.pose||'mouth',o.pose2||o.pose||'mouth',1);grade.uniforms.vig.value=0;}
  const h=A.headP(mia);const look=V(h.x+(o.lx??0.75),h.y-(o.ly??0.2),h.z-0.8);const pos=V(h.x+(o.px??0.3),h.y+(o.py??0.12),h.z+(o.pz??2.7));
  cam.position.copy(pos);cam.fov=o.fov||38;cam.up.set(0,1,0);cam.lookAt(look);cam.updateProjectionMatrix();
  bokeh.uniforms.focus.value=pos.distanceTo(h);bokeh.uniforms.aperture.value=0.0012;bokeh.uniforms.aspect.value=W/H;comp.render();
  return {mia:h.clone().project(cam),jess:A.headP(jess).project(cam),grant:A.headP(grant).project(cam),rossi:A.headP(rossi).project(cam),tara:A.headP(tara).project(cam)};};
window.SH=SH;window.TLx=TL;window.ready=true;
</script></body></html>

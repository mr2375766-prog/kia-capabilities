// ================= kitchen =================
const FD=HOME.doors.frontDoor,BD=HOME.doors.bathDoor;const FD0=FD.rotation.y,BD0=BD.rotation.y;
const KJ=[11.65,-2.15],KM=[10.35,-2.25];
function kitchenBase(t){clock.visible=true;clock.position.set(8.9,1.02,-3.05);clock.rotation.set(0,0,0);}
function jessK(t,ex,o={}){stand(jess,KJ[0],KJ[1],-1.1,t);talk(jess,t,ex,o);}
function miaK(t,ex,o={}){stand(mia,KM[0],KM[1],1.0,t);talk(mia,t,ex,o);}
const ENTER=[[5.0,0.6],[7.2,-0.6],[9.3,-1.9],[KM[0],KM[1]]];
cut(T(29),'kitchen','kitchen',{type:'fixed',p0:[12.6,2.3,1.6],p1:[12.4,2.2,1.3],l0:[7.2,1.2,-0.6],l1:[9.8,1.2,-1.8],fov:40},t=>{kitchenBase(t);A.reset(mia);const w=A.walk(mia,t,ENTER,T(29)-0.3,1.4);A.life(mia,t,0.6);
  A.face(mia,t,{e:'tired',m:'flat'});mia.torso.rotation.x+=0.12;jessK(t,{e:'happy',m:'sm'});A.lookAt(jess,A.headP(mia),0.8);});
cut(Wd(29,'jess'),'kitchen','kitchen',{type:'med',a:jess,ang:0.4,d:3.0,move:'push'},t=>{kitchenBase(t);jessK(t,{e:'happy',m:'big'});A.setArm(jess,1,'wave',bump(t,Wd(29,'jess'),Wd(29,'next'),0.2,0.3));});
cut(Wd(29,'mountain')-0.1,'kitchen','kitchen',{type:'insert',at:[11.2,1.3,-3.1],dir:[0.05,-0.12,1],d:1.5,move:'pull',fov:38,roll:0.05},t=>{kitchenBase(t);plates2.visible=true;plates.layout(Math.sin(t*5)*0.4);});
cut(T(30),'kitchen','kitchen',{type:'fixed',p0:[11.0,2.2,1.8],p1:[11.0,2.1,1.4],l0:[11.0,1.2,-2.2],l1:[11.0,1.2,-2.2],fov:44},t=>{kitchenBase(t);miaK(t,{e:'tired',m:'flat'});jessK(t,{e:'happy',m:'sm'});A.lookAt(mia,A.headP(jess),0.8);A.lookAt(jess,A.headP(mia),0.8);});
cut(Wd(30,'car'),'kitchen','kitchen',{type:'fixed',p0:[8.9,1.9,0.6],p1:[9.0,1.88,0.45],l0:[11.65,1.55,-2.15],l1:[11.65,1.55,-2.15],fov:36},t=>{kitchenBase(t);miaK(t,{e:'tired',m:'flat'});jessK(t,{e:'happy',m:'sm'},{free:1});A.lookAt(mia,A.headP(jess),0.8);
  jess.armL.hand.add(keys);keys.visible=true;keys.position.set(0,-0.12,0.05);keys.rotation.set(0.3,0,Math.sin(t*8)*0.3);A.setArm(jess,-1,'palmUp');
  jacket.visible=t>Wd(30,'jacket');});
cut(Wd(30,'pod'),'insert','kitchen',null,(t,u)=>{kitchenBase(t);jessK(t,{e:'happy',m:'sm'},{hands:false});jacket.visible=true;
  jess.armL.hand.add(pod);pod.visible=true;pod.position.set(0,-0.12,0.08);A.setArm(jess,-1,'palmUp');jess.updateMatrixWorld(true);const pp=A.wp(pod);CAM={pos:pp.clone().add(V(-0.25,0.45,0.62-0.06*A.camE(u))),look:pp,fov:32,roll:-0.05,focus:0.75,ap:0.01};});
cut(T(31),'kitchen','kitchen',{type:'fixed',p0:[11.0,1.9,1.4],p1:[10.95,1.88,1.2],l0:[10.35,1.55,-2.25],l1:[10.35,1.55,-2.25],fov:36},t=>{kitchenBase(t);miaK(t,{e:'panic',m:'grin',x:'sweat'});jessK(t,{e:'happy',m:'big'},{hands:false});jacket.visible=true;A.lookAt(mia,A.headP(jess),0.8);});
// Jess hugs, turns, leaves with the jacket and the keys
const JOUT=[[KJ[0],KJ[1]],[8.0,-0.4],[5.6,0.5],[4.3,1.4],[4.3,7.7]];
function jessLeaving(t){const t0=Wd(32,'bye');if(t<t0){jessK(t,{e:'happy',m:'big'});A.setArm(jess,-1,'hug',bump(t,T(32)-0.1,t0+0.2,0.25,0.3));A.setArm(jess,1,'hug',bump(t,T(32)-0.1,t0+0.2,0.25,0.3));}
  else{A.reset(jess);A.walk(jess,t,JOUT,t0,1.7);A.life(jess,t,0.5);A.face(jess,t,{e:'happy',m:'big'},TL[32],t<E(32));A.setArm(jess,1,'wave',bump(t,t0,t0+1.2,0.2,0.3));}
  jacket.visible=true;jess.armL.hand.add(keys);keys.visible=true;keys.position.set(0,-0.12,0.05);}
cut(T(32),'kitchen','kitchen',{type:'two',a:mia,b:jess,d:3.4,move:'arc'},t=>{kitchenBase(t);miaK(t,{e:'panic',m:'grin'});jessLeaving(t);if(t<Wd(32,'bye'))mia.position.x+=0.15;});
cut(T(33),'kitchen','kitchen',{type:'lead',a:jess,ang:0.3,d:2.6,h:-0.3},t=>{kitchenBase(t);jessLeaving(t);A.lookAt(jess,V(KM[0],2,KM[1]),bump(t,T(33),Wd(33,'you'),0.2,0.3));A.face(jess,t,{e:'happy',m:'big'});});
cut(Wd(33,'you'),'kitchen','kitchen',{type:'mcu',a:mia,ang:-0.3,d:2.3,move:'push'},t=>{kitchenBase(t);miaK(t,{e:'happy',m:'grin'});sun.intensity*=0.55;});
cut(Wd(33,'eyeballs'),'kitchen','kitchen',{type:'fixed',p0:[0,0,0],l0:[0,0,0]},t=>{kitchenBase(t);miaK(t,{e:'panic',m:'grin',x:'sweat',lk:0});const h=A.headP(mia);CAM={pos:h.clone().add(V(1.05,0.05,0.05)),look:h.clone().add(V(0,0.05,0)),fov:22,roll:0.04,focus:1.05};});
cut(T(34),'insert','hallway',{type:'fixed',p0:[4.95,1.75,1.6],p1:[4.92,1.72,1.9],l0:[4.25,1.25,7.2],l1:[4.25,1.25,7.4],fov:40},t=>{A.reset(jess);const sp=[[4.3,2.6],[4.3,7.7]];A.walk(jess,t,sp,T(34)-0.6,1.0);A.life(jess,t,0.4);
  jess.armL.hand.add(keys);keys.visible=true;keys.position.set(0,-0.12,0.05);keys.rotation.z=Math.sin(t*10)*0.5;A.setArm(jess,-1,'carry');jacket.visible=true;A.face(jess,t,{e:'happy',m:'sm'});
  SH.find(x=>x.t0===T(34)).cam.at=V(4.3,1.0,lerp(2.6,7.7,0))});
cut(Wd(34,'jacket'),'hallway','hallway',{type:'follow',a:jess,d:3.2,side:0.6,h:0.3},t=>{A.reset(jess);A.walk(jess,t,[[4.3,3.2],[4.3,8.6]],Wd(34,'jacket')-0.3,1.3);A.life(jess,t,0.4);jacket.visible=true;A.face(jess,t,{e:'happy',m:'sm'});
  FD.rotation.y=FD0-1.3*bump(t,Wd(34,'jacket'),E(34)+2,0.4,0.5);});
cut(T(35),'insert','kitchen',{type:'insert',at:[8.9,1.02,-3.05],dir:[0.1,0.15,1],d:0.62,move:'push',roll:-0.04},t=>{kitchenBase(t);clock.draw('8:15');});
function miaWash(t,ex,o={}){stand(mia,10.4,-2.45,Math.PI,t);A.arms(mia,'hold','hold');mia.armR.rotation.x+=Math.sin(t*3)*0.15;mia.armL.rotation.x+=Math.sin(t*3+1)*0.1;mia.torso.rotation.x+=0.08;talk(mia,t,ex,o);
  plates2.visible=true;}
cut(T(36),'kitchen','kitchen',{type:'fixed',p0:[12.6,1.8,0.2],p1:[12.5,1.78,0.0],l0:[10.4,1.3,-2.6],l1:[10.4,1.3,-2.6],fov:36},t=>{kitchenBase(t);miaWash(t,{e:'squint',m:'flat',b:'angry'},{hands:false});});
cut(T(37),'kitchen','kitchen',{type:'fixed',p0:[7.6,2.3,0.8],p1:[7.9,2.2,0.4],l0:[10.6,1.2,-2.7],l1:[10.6,1.25,-2.75],fov:38},t=>{kitchenBase(t);miaWash(t,{e:'half',m:'sm'});});
cut(T(38),'kitchen','kitchen',{type:'fixed',p0:[11.9,2.3,-0.6],p1:[11.8,2.25,-0.75],l0:[10.4,1.0,-2.75],l1:[10.4,1.0,-2.75],fov:36},t=>{kitchenBase(t);miaWash(t,{e:'tired',m:'flat'});});
cut(Wd(39,'nobody')-0.15,'kitchen','kitchen',{type:'fixed',p0:[11.7,2.15,-0.75],p1:[11.95,2.2,-0.45],l0:[10.4,0.9,-2.6],l1:[10.4,0.9,-2.6],fov:44},t=>{kitchenBase(t);miaWash(t,{e:'tired',m:'flat'});plates2.visible=true;});

// ================= front door: Mrs. Rossi, Tara, the cat =================
function door(t,t0,t1){FD.rotation.y=FD0-1.35*bump(t,t0,t1,0.5,0.6);}
function miaDoor(t,ex,o={}){stand(mia,4.7,7.1,-0.44,t);talk(mia,t,ex,o);}
function porchPots(){pots.forEach((p,i)=>{p.visible=true;p.position.set(3.0+(i%5)*0.55,0,9.4+Math.floor(i/5)*0.6);});}
function rossiDoor(t,ex,o={}){stand(rossi,4.0,8.6,2.7,t);talk(rossi,t,ex,o);if(!o.noBowl){rossi.armR.hand.add(bowl);bowl.visible=true;bowl.position.set(-0.08,-0.2,0.18);A.setArm(rossi,1,'hold');}
  bowl.fish.position.x=Math.sin(t*1.7)*0.06;bowl.fish.rotation.y=Math.cos(t*1.7)>0?0:Math.PI;}
// door cameras: IN = inside the hall looking out, OUT = from the building corridor looking in
const IN_OTS={type:'fixed',p0:[3.72,1.72,6.2],p1:[3.78,1.72,6.5],l0:[4.0,1.75,8.6],l1:[4.0,1.75,8.6],fov:38};
const OUT_OTS={type:'fixed',p0:[4.4,1.95,10.9],p1:[4.4,1.93,10.5],l0:[4.75,1.85,7.1],l1:[4.75,1.85,7.1],fov:32};
const IN_LOW={type:'fixed',p0:[3.7,1.0,5.4],p1:[3.7,1.05,5.8],l0:[4.0,1.85,8.6],l1:[4.0,1.85,8.6],fov:36};
const OUT_MCU={type:'fixed',p0:[4.45,1.95,9.6],p1:[4.45,1.95,9.45],l0:[4.75,1.92,7.1],l1:[4.75,1.92,7.1],fov:32};
const DSIDE={type:'fixed',p0:[6.5,1.5,8.9],p1:[6.3,1.45,8.6],l0:[4.35,1.3,7.85],l1:[4.35,1.3,7.85],fov:46};
cut(T(40),'morning','hallway',{type:'follow',a:mia,d:3.0,side:0.3,h:0.35},t=>{A.reset(mia);A.walk(mia,t,[[4.3,2.6],[4.7,7.1]],T(40)-0.4,1.6);A.life(mia,t,0.5);A.face(mia,t,{e:'half',m:'flat'});door(t,Wd(40,'rossi')-0.3,E(44)+0.5);porchPots();});
cut(Wd(40,'rossi')-0.1,'morning','hallway',IN_OTS,t=>{miaDoor(t,{e:'half',m:'sm'});rossiDoor(t,{e:'happy',m:'big'});door(t,Wd(40,'rossi')-0.3,E(44)+0.5);porchPots();});
cut(Wd(41,'water'),'morning','hallway',IN_LOW,t=>{miaDoor(t,{e:'half',m:'sm'});rossiDoor(t,{e:'calm',m:'sm',b:'up'});door(t,0,999);porchPots();});
cut(T(42),'morning','hallway',DSIDE,t=>{miaDoor(t,{e:'open',m:'o'});rossiDoor(t,{e:'happy',m:'sm'});door(t,0,999);porchPots();});
cut(Wd(42,'fish'),'insert','hallway',null,(t,u)=>{rossiDoor(t,{e:'happy',m:'sm'});miaDoor(t,{e:'open',m:'sm'});door(t,0,999);const b=A.wp(bowl);const k=A.camE(u);
  CAM={pos:b.clone().add(V(0.2,0.1,-0.75+0.1*k)),look:b,fov:30,roll:0.05,focus:0.75,ap:0.01};});
cut(T(43)-0.05,'morning','hallway',OUT_MCU,t=>{miaDoor(t,{e:'panic',m:'grin',x:'sweat'});rossiDoor(t,{e:'happy',m:'sm'});door(t,0,999);});
cut(T(44),'morning','hallway',null,(t,u)=>{miaDoor(t,{e:'half',m:'flat',b:'flat',lk:0.5},{hands:false});door(t,0,E(44)+0.5);mia.armR.hand.add(bowl);bowl.visible=true;bowl.position.set(0.0,-0.14,0.2);A.setArm(mia,1,'phoneUp');
  bowl.fish.position.x=0.02;bowl.fish.rotation.y=Math.PI*0.75;const h=A.headP(mia);const b=A.wp(bowl);const c=h.clone().lerp(b,0.5);CAM={pos:c.clone().add(V(0.2,-0.05,1.6-0.15*A.camE(u))),look:c,fov:34,roll:-0.04,focus:1.6};});
cut(T(45),'morning','hallway',IN_OTS,t=>{miaDoor(t,{e:'tired',m:'flat'});
  stand(tara,4.0,8.6,2.7,t);suit1.visible=true;suit1.position.set(3.4,0,9.1);door(t,Wd(45,'tara')-0.3,E(51)+2);A.face(tara,t,{e:'happy',m:'big'});});
cut(T(46),'morning','hallway',OUT_OTS,t=>{miaDoor(t,{e:'tired',m:'flat'});stand(tara,4.0,8.6,2.7,t);talk(tara,t,{e:'happy',m:'sm'});suit1.visible=true;suit1.position.set(3.4,0,9.1);door(t,0,999);});
cut(Wd(46,'maybe'),'morning','hallway',IN_LOW,t=>{miaDoor(t,{e:'tired',m:'flat'});stand(tara,4.0,8.6,2.7,t);talk(tara,t,{e:'calm',m:'sm',b:'up'});A.setArm(tara,1,'shrug',0.4);suit1.visible=true;suit1.position.set(3.4,0,9.1);door(t,0,999);});
cut(T(47)-0.05,'morning','hallway',OUT_MCU,t=>{miaDoor(t,{e:'panic',m:'grin',x:'sweat'},{hands:false});A.setArm(mia,1,'open',bump(t,T(47),E(47)+1,0.2,0.3));door(t,0,999);});
// Tara walks in, two suitcases, then the cat
const TIN=[[4.35,8.7],[4.3,4.6]];
cut(T(48),'morning','hallway',{type:'fixed',p0:[4.6,0.5,3.4],p1:[4.6,0.5,3.6],l0:[4.3,0.6,7.6],l1:[4.3,0.6,7.4],fov:44},t=>{stand(mia,3.8,5.6,0.5,t);A.face(mia,t,{e:'half',m:'flat'});
  A.reset(tara);A.walk(tara,t,TIN,T(48),1.1);A.life(tara,t,0.4);A.face(tara,t,{e:'happy',m:'sm'});tara.armR.hand.add(suit1);suit1.visible=true;suit1.position.set(0,-0.9,-0.25);suit1.rotation.x=0.35;A.setArm(tara,1,'down');
  suit2.visible=true;const k=clamp((t-Wd(48,'second'))/1.5,0,1);suit2.position.set(4.7,0,lerp(9.0,6.0,ss(k)));
  cat.visible=true;const kc=clamp((t-Wd(48,'cat')+0.2)/1.6,0,1);cat.position.set(4.3,0,lerp(9.2,6.6,ss(kc)));cat.rotation.y=Math.PI;cat.position.y=Math.abs(Math.sin(kc*14))*0.03;cat.faceMat.map=cat.CF.smug;door(t,0,999);});
cut(T(49),'morning','hallway',{type:'fixed',p0:[4.6,0.35,7.6],p1:[4.55,0.4,7.45],l0:[4.1,1.0,5.6],l1:[4.1,1.0,5.6],fov:46},t=>{stand(mia,4.0,5.5,0,t);A.face(mia,t,{e:'half',m:'flat',lk:0});A.lookAt(mia,V(4.2,0.4,6.6),0.9);
  cat.visible=true;cat.position.set(4.2,0,6.4);cat.rotation.y=Math.PI;cat.head.rotation.x=-0.35;cat.faceMat.map=t>Wd(49,'now')?cat.CF.smug:cat.CF.half;cat.tail.rotation.z=Math.sin(t*2)*0.3;door(t,0,999);});
cut(T(50),'morning','hallway',{type:'fixed',p0:[4.6,1.6,1.6],p1:[4.4,1.55,2.0],l0:[4.3,1.3,4.4],l1:[4.3,1.3,4.4],fov:40},t=>{stand(tara,4.3,4.4,Math.PI,t);talk(tara,t,{e:'happy',m:'big'},{free:-1});tara.armR.hand.add(cat);cat.visible=true;cat.position.set(-0.05,-0.35,0.25);cat.rotation.set(0,0,0);A.setArm(tara,1,'hug');
  cat.faceMat.map=t>Wd(50,'bites')?cat.CF.wide:cat.CF.smug;});
cut(T(51),'morning','hallway',{type:'mcu',a:mia,ang:-0.2,d:2.1,move:'push'},t=>{stand(mia,4.3,3.2,0,t);A.face(mia,t,{e:'tired',m:'flat',b:'flat',lk:0});});

// ================= noon montage =================
function onSofa(ch,t,x=9.4,ex){A.reset(ch);ch.position.set(x,0,1.62);A.sit(ch,1,0.66);A.life(ch,t,0.8);if(ex)talk(ch,t,ex);}
cut(T(52),'kitchen','living',{type:'fixed',p0:[12.7,2.5,4.15],p1:[12.5,2.35,3.9],l0:[9.2,0.95,1.3],l1:[9.3,0.95,1.4],fov:44},t=>{onSofa(mia,t,9.1,{e:'tired',m:'flat'});holdPhone(mia,phone,1);phone.draw(lockSt(4,'12:00'));A.lookAt(mia,A.wp(phone),0.6);});
cut(T(53),'kitchen','kitchen',{type:'two',a:mia,b:guests[0],d:4.0,move:'arc'},t=>{stand(mia,8.2,-2.4,Math.PI,t);A.arms(mia,'hold','hold');mia.armR.rotation.x+=Math.sin(t*4)*0.25;A.face(mia,t,{e:'half',m:'sm'});
  A.reset(guests[0]);guests[0].position.set(9.6,0,-0.3);guests[0].rotation.y=-2.2;A.sit(guests[0],1,0.75);A.life(guests[0],t);A.face(guests[0],t,{e:'happy',m:'sm'});A.setArm(guests[0],1,'wave',0.5);});
cut(T(54),'kitchen','living',{type:'fixed',p0:[6.0,2.5,4.15],p1:[6.3,2.35,3.9],l0:[9.6,0.95,1.3],l1:[9.5,0.95,1.4],fov:44},t=>{stand(mia,9.4,2.55,Math.PI,t);A.arms(mia,'open','open',0.8);A.face(mia,t,{e:'wide',m:'o',x:'sweat'});
  A.reset(nephew);nephew.position.set(9.4+Math.sin(t*1.5)*0.6,0.68+Math.abs(Math.sin(t*5))*0.5,1.55);A.arms(nephew,'stretch','stretch');A.face(nephew,t,{e:'happy',m:'grin'});});
cut(T(55),'kitchen','living',{type:'follow',a:mia,d:3.4,side:-0.8,h:0.4},t=>{A.reset(mia);A.walk(mia,t,[[6.0,-0.2],[11.8,2.2]],T(55)-0.3,0.9);A.life(mia,t,0.3);A.arms(mia,'carry','carry');A.setArm(mia,-1,'hold');A.setArm(mia,1,'hold');
  boxes.forEach((b,i)=>{mia.add(b);b.visible=true;b.position.set(0,1.45+i*0.4,0.45);b.rotation.y=Math.sin(i*2)*0.15;});A.face(mia,t,{e:t>Wd(55,'six')?'tired':'squint',m:t>Wd(55,'six')?'shout':'flat',x:'sweat'});});
cut(T(56),'kitchen','kitchen',{type:'top',at:[10.2,1.0,-0.3],d:3.2,move:'pull'},t=>{stand(mia,10.2,0.55,Math.PI,t);A.arms(mia,'hold','hold');mia.armL.rotation.x+=Math.sin(t*5)*0.2;A.face(mia,t,{e:'tired',m:'flat'});
  gifts.forEach((g,i)=>{g.visible=true;g.position.set(9.7+(i%3)*0.32,1.0+Math.floor(i/3)*0.2,-0.4+(i%2)*0.15);g.rotation.y=i*0.5;});});
cut(T(57),'office','office',{type:'med',a:grant,ang:0.5,d:3.0,move:'push'},t=>{grantOffice(t,{e:'calm',m:'sm'});});
cut(T(58)-0.05,'kitchen','living',{type:'low',a:mia,ang:-0.25,d:2.6,move:'static'},t=>{stand(mia,8.0,1.0,0.6,t);mia.armL.hand.add(phone);phone.visible=true;phone.position.set(-0.02,-0.15,0.05);phone.rotation.set(-0.2,-1.4,0);A.setArm(mia,-1,'ear');
  A.setArm(mia,1,'head',bump(t,T(58),E(58)+0.6,0.15,0.3));A.face(mia,t,{e:'panic',m:'grin',x:'sweat'},TL[58],t<E(58));});
cut(T(59),'insert','living',null,(t,u)=>{onSofa(mia,t,9.4,{e:'tired',m:'flat'});phoneInsert(t,u,{app:'battery',bat:9,time:'12:40'},{pos:V(9.4,1.3,2.4),ry:0.1});});
cut(Wd(59,'soul')-0.2,'evening','living',null,(t,u)=>{A.reset(mia);mia.rotation.set(Math.PI/2,0,Math.PI/2);mia.position.set(8.3,0.86,1.6);A.face(mia,t,{e:'tired',m:'frown'});A.arms(mia,'flop','flop');mia.updateMatrixWorld(true);const h=A.headP(mia);CAM={pos:h.clone().add(V(0.35,2.3-0.25*A.camE(u),0.2)),look:h.clone().add(V(0.5,-0.2,0)),fov:44,roll:0.1};});
cut(T(60),'kitchen','living',{type:'mcu',a:mia,ang:0.15,d:2.1,move:'push'},t=>{onSofa(mia,t,9.4);const tw=Math.floor(t*7)%5===0;A.face(mia,t,{e:tw?'squint':'wide',m:'grin',x:'sweat',lk:0});mia.head.rotation.z+=Math.sin(t*30)*0.01;});
cut(T(61),'evening','living',{type:'fixed',p0:[12.7,2.5,4.15],p1:[12.5,2.35,3.9],l0:[9.2,0.95,1.3],l1:[9.3,0.95,1.4],fov:44},t=>{onSofa(mia,t,9.4);A.face(mia,t,{e:'tired',m:'frown'});A.arms(mia,'flop','flop',0.7);mia.torso.rotation.x-=0.2;
  boxes.forEach((b,i)=>{b.visible=true;b.position.set(7.9+i*0.2,0.19+(i===2?0.38:0),2.6-i*0.3);});gifts.forEach((g,i)=>{g.visible=true;g.position.set(10.6+(i%3)*0.3,0.1+Math.floor(i/3)*0.2,2.6);});
  cat.visible=true;cat.position.set(10.3,0.68,1.5);cat.rotation.y=-0.4;cat.faceMat.map=cat.CF.half;});

// ================= why it is hard =================
cut(T(62),'evening','living',{type:'med',a:mia,ang:-0.5,d:3.2,move:'arc'},t=>{onSofa(mia,t,9.4);A.face(mia,t,{e:'sad',m:'frown',b:'sad'});A.arms(mia,'hold','hold',0.8);});
cut(Wd(62,'saying'),'evening','living',{type:'mcu',a:mia,ang:0.35,d:2.2,move:'push'},t=>{onSofa(mia,t,9.4);A.face(mia,t,{e:'sad',m:'flat',b:'sad'});A.arms(mia,'hold','hold',0.8);});
function crowdSmile(t,n=6){for(let i=0;i<n;i++){const g=guests[i];stand(g,7.4+i*0.75,-0.6+(i%2)*0.6,0.1*(i-3),t);A.face(g,t,{e:'happy',m:'big'});A.setArm(g,1,i%2?'wave':'point',0.6);}}
cut(Wd(63,'brains'),'evening','living',{type:'fixed',p0:[6.0,2.5,4.15],p1:[6.3,2.35,3.9],l0:[9.6,0.95,1.3],l1:[9.5,0.95,1.4],fov:44},t=>{crowdSmile(t);stand(mia,9.4,2.2,Math.PI,t);A.face(mia,t,{e:'happy',m:'sm'});});
function caveScene(t,lone){dimHome(0.12);const R=1.6;cave.forEach((c,i)=>{if(i<4){const a=i/4*Math.PI*2+0.4;A.reset(c);c.position.set(-40+Math.cos(a)*R,0,Math.sin(a)*R);c.rotation.y=Math.atan2(-Math.cos(a),-Math.sin(a));A.sit(c,1,0.35);A.life(c,t);
   A.face(c,t,{e:'happy',m:i%2?'big':'grin'});A.setArm(c,1,'palmUp',0.5+0.3*Math.sin(t*3+i));}});
  const l=cave[4];stand(l,-40+5.2,-0.6+0,-1.9,t,0.6);A.face(l,t,{e:lone?'worried':'happy',m:lone?'frown':'sm',b:lone?'worried':''});CAVE.eyes.forEach((e,i)=>e.visible=lone&&Math.floor(t*0.7+i)%4!==0);}
cut(Wd(63,'ancestors')-0.1,'cave','cave',{type:'fixed',p0:[-43.5,2.0,4.0],p1:[-43.1,1.8,3.5],l0:[-40,0.8,0],l1:[-40,0.8,0],fov:40},t=>caveScene(t,false));
cut(Wd(63,'left'),'cave','cave',{type:'med',a:cave[4],ang:-0.6,d:3.4,move:'push'},t=>caveScene(t,true));
cut(T(64),'evening','living',{type:'mcu',a:mia,ang:-0.25,d:2.2,move:'push'},t=>{onSofa(mia,t,9.4);A.face(mia,t,{e:t>Wd(64,'alarm')?'wince':'worried',m:'o',b:'worried'});});
cut(Wd(64,'only'),'kitchen','kitchen',{type:'insert',at:[11.2,1.25,-3.1],dir:[0,0.1,1],d:1.5,move:'push',roll:-0.05},t=>{plates2.visible=true;plates.layout(Math.sin(t*3)*0.3);});
cut(T(65),'evening','living',{type:'fixed',p0:[12.7,2.8,3.9],p1:[12.5,2.7,3.6],l0:[9.4,0.6,0.8],l1:[9.4,0.6,0.8],fov:50},t=>{stand(mia,9.4,0.8,0,t);A.face(mia,t,{e:'worried',m:'o'});
  guests.slice(0,8).forEach((g,i)=>{const a=i/8*Math.PI*2;const k=clamp((t-T(65)-i*0.15)/(E(65)-T(65)+0.5),0,1);const r=lerp(4.0,1.4,ss(k));A.reset(g);g.position.set(9.4+Math.cos(a)*r,0,0.8+Math.sin(a)*r*0.75);g.rotation.y=Math.atan2(-Math.cos(a),-Math.sin(a));A.life(g,t);A.face(g,t,{e:'happy',m:'big'});A.setArm(g,1,'point',0.6);});});

// ================= the party =================
const PSLOT=[[6.3,-0.7],[7.0,0.1],[6.0,1.2],[6.7,2.3],[7.6,3.3],[8.3,-1.0],[11.3,0.9],[12.2,1.5],[11.5,2.4],[12.4,0.2],[10.9,3.95],[11.7,-1.3]];
const GIN=(i)=>[[4.35,9.5],[4.3,1.0+(i%3)*0.2],[5.8,0.6],PSLOT[i]];
function partyCrowd(t,t0,o={}){guests.forEach((g,i)=>{A.reset(g);if(t0!==null&&t<t0+20){A.walk(g,t,GIN(i),t0+i*0.35,1.6);}else{const p=PSLOT[i];g.position.set(p[0],0,p[1]);g.rotation.y=Math.atan2(9.4-p[0],1.8-p[1])+Math.sin(i*1.7)*0.6;}
  A.life(g,t);g.position.y+=o.dance?Math.abs(Math.sin(t*4.2+i))*0.08:0;if(o.dance){g.torso.rotation.z+=Math.sin(t*4.2+i)*0.12;A.setArm(g,i%2?1:-1,'stretch',0.5+0.4*Math.sin(t*4.2+i));}
  A.face(g,t,{e:i%3===0?'happy':'open',m:i%2?'big':'grin'});});}
cut(T(66),'evening','hallway',{type:'fixed',p0:[4.3,1.8,1.6],p1:[4.3,1.75,2.4],l0:[4.3,1.4,7.8],l1:[4.3,1.4,7.8],fov:40},t=>{door(t,T(66)-0.2,E(70)+5);A.reset(jess);A.walk(jess,t,[[4.35,8.9],[4.3,4.6]],Wd(66,'jess')-0.6,1.4);A.life(jess,t);A.face(jess,t,{e:'happy',m:'big'});
  balloons.forEach((b,i)=>{jess.armR.hand.add(b);b.visible=true;b.position.set(-0.1+i*0.06,0.9+(i%2)*0.15,0);b.rotation.z=(i-2)*0.12;});A.setArm(jess,1,'point',0.4);
  partyCrowd(t,Wd(66,'forty')-0.4);});
cut(T(67),'party','living',{type:'low',a:jess,ang:-0.45,d:3.4,move:'push'},t=>{stand(jess,7.6,0.8,1.3,t);talk(jess,t,{e:'happy',m:'grin'},{hands:false});A.arms(jess,'stretch','stretch',0.8);
  partyCrowd(t,null);balloons.forEach((b,i)=>{b.visible=true;b.position.set(7.2+i*0.25,2.0+Math.sin(t*2+i)*0.06,0.4);});});
cut(Wd(67,'host'),'party','living',{type:'med',a:mia,ang:0.25,d:3.0,move:'push'},t=>{onSofa(mia,t,9.4);A.face(mia,t,{e:'wide',m:'o',lk:-0.3});partyCrowd(t,null);});
cut(T(68),'party','living',{type:'mcu',a:jess,ang:-0.3,d:2.3,move:'push'},t=>{stand(jess,8.6,2.6,Math.PI*0.9,t);talk(jess,t,{e:'happy',m:'big'});A.setArm(jess,-1,'palmUp',0.6);partyCrowd(t,null);});
cut(T(69),'party','living',{type:'low',a:mia,ang:0.2,d:2.5,move:'push'},t=>{onSofa(mia,t,9.4);talk(mia,t,{e:'tired',m:'grin',x:'sweat'},{hands:false});partyCrowd(t,null);});
cut(Wd(69,'forty')-0.2,'party','kitchen',{type:'insert',at:[10.2,1.05,-0.3],dir:[0.3,0.6,1],d:0.9,move:'pull',roll:0.06},t=>{for(let i=0;i<6;i++){const tr=i?tray.clone():tray;if(i&&!tray.userData.c){}}
  tray.visible=true;tray.position.set(10.2,0.98,-0.3);});
cut(T(70),'party','living',{type:'fixed',p0:[12.6,3.3,3.9],p1:[12.4,3.0,3.5],l0:[9.0,1.0,1.0],l1:[9.0,1.0,1.0],fov:44},t=>{partyCrowd(t,null,{dance:true});onSofa(mia,t,9.4);A.face(mia,t,{e:'tired',m:'flat'});});
cut(T(71),'party','living',{type:'low',a:guests[2],ang:0.3,d:3.4,move:'arc'},t=>{partyCrowd(t,null,{dance:true});const g=guests[2];g.position.set(9.4,0.46+Math.abs(Math.sin(t*4.2))*0.1,3.0);g.rotation.y=Math.PI;A.arms(g,'stretch','stretch',0.6+0.4*Math.sin(t*4.2));});
cut(Wd(71,'else'),'party','living',{type:'med',a:guests[5],ang:0.6,d:2.8,move:'push'},t=>{partyCrowd(t,null);const g=guests[5];g.position.set(12.2,0,2.4);g.rotation.y=-Math.PI*0.5;pots[0].visible=true;pots[0].position.set(11.65,0.0,2.4);pots[0].scale.setScalar(1.6);
  g.torso.rotation.x+=0.5;A.face(g,t,{e:'happy',m:Math.floor(t*5)%2?'big':'flat'});A.setArm(g,1,'hold');});
cut(T(72),'party','living',{type:'fixed',p0:[8.4,1.55,1.8],p1:[8.5,1.55,1.9],l0:[9.9,1.55,2.6],l1:[9.9,1.55,2.6],fov:36},(t,u)=>{partyCrowd(t,null);onSofa(mia,t,9.4);A.face(mia,t,{e:'tired',m:'flat'});const g=guests[1];stand(g,9.9,2.6,Math.PI*1.1,t);g.armR.hand.add(cam3);cam3.visible=true;cam3.position.set(0,-0.1,0.12);A.setArm(g,1,'phoneUp');
  GF=bump(t,Wd(72,'photos'),Wd(72,'photos')+0.25,0.02,0.2)*0.7;});
cut(Wd(72,'snacks')-0.25,'party','living',{type:'fixed',p0:[6.0,2.7,4.15],p1:[6.1,2.65,4.05],l0:[9.5,1.2,2.6],l1:[9.5,1.2,2.6],fov:32},t=>{partyCrowd(t,null);onSofa(mia,t,9.4);A.face(mia,t,{e:'tired',m:'flat'});const g=guests[3];stand(g,9.6,3.2,Math.PI,t);g.armR.hand.add(snack);snack.visible=true;snack.position.set(0,-0.15,0.2);A.setArm(g,1,'palmUp');A.face(g,t,{e:'happy',m:'sm'});});
cut(Wd(72,'spills')-0.1,'party','living',{type:'insert',p0:[8.0,1.3,3.95],p1:[8.1,1.15,3.8],l0:[8.6,0.0,3.1],l1:[8.6,0.0,3.1],fov:40,fixed:1},t=>{partyCrowd(t,null);punch.visible=true;const k=clamp((t-Wd(72,'punch'))/1.2,0,1);punch.position.set(8.6,0.012,3.1);punch.scale.setScalar(0.05+ss(k)*0.95);
  pcup.visible=true;pcup.position.set(8.9,0.06,3.25);pcup.rotation.z=Math.PI/2;});
cut(Wd(72,'looks')-0.1,'party','living',{type:'fixed',p0:[12.7,2.5,4.15],p1:[12.5,2.35,3.9],l0:[9.2,0.95,1.3],l1:[9.3,0.95,1.4],fov:44},t=>{partyCrowd(t,null);onSofa(mia,t,9.4);A.face(mia,t,{e:'wide',m:'o',lk:0});guests.forEach(g=>A.lookAt(g,A.headP(mia),1));
  punch.visible=true;punch.position.set(8.6,0.012,3.1);});
cut(T(73),'party','living',{type:'med',a:mia,ang:0.4,d:3.2,move:'arc'},t=>{stand(mia,9.0,2.4,Math.PI*0.9,t);A.face(mia,t,{e:'happy',m:'grin',x:'sweat'});partyCrowd(t,null);
  [0,4,6].forEach((j,i)=>{const g=guests[j];stand(g,8.4+i*0.6,3.3,Math.PI*(0.9+0.15*i),t);A.face(g,t,{e:'happy',m:'big'});A.setArm(g,1,i===1?'hug':'point',0.8);A.lookAt(g,A.headP(mia),0.8);});});
cut(T(74),'lonely','living',{type:'mcu',a:mia,ang:0.05,d:3.0,move:'push',amt:2.5,ap:0.02},t=>{stand(mia,9.4,2.2,Math.PI,t,0.3);A.face(mia,t,{e:'sad',m:'flat',b:'sad',lk:0});partyCrowd(t,null,{dance:true});
  guests.forEach((g,i)=>{const a=t*0.25+i/12*Math.PI*2;g.position.set(9.4+Math.cos(a)*1.9,g.position.y,2.2+Math.sin(a)*1.4);g.rotation.y=a+Math.PI/2;});});

// ================= bathroom, night =================
function night(){dimHome(0.45);}
function bathDoorShut(t,t0){BD.rotation.y=lerp(BD0,BD0+0.5,ss((t-t0)/0.5));}
cut(T(75),'night','bathroom',{type:'fixed',p0:[1.0,1.9,3.9],p1:[1.1,1.85,4.0],l0:[3.2,1.2,5.1],l1:[3.2,1.2,5.1],fov:44},t=>{night();A.reset(mia);A.walk(mia,t,[[4.3,5.1],[3.15,5.1]],T(75)-0.3,1.4);A.life(mia,t,0.4);
  if(t>Wd(75,'lock')){mia.rotation.y=Math.PI/2;mia.torso.rotation.x-=0.12;}A.face(mia,t,{e:'tired',m:'frown'});bathDoorShut(t,Wd(75,'lock')-0.2);partyCrowd(t,null);});
cut(T(76),'night','bathroom',{type:'insert',at:[0.32,1.0,4.25],dir:[1,0.6,-0.3],d:0.95,move:'push'},t=>{night();mug.visible=true;mug.position.set(0.32,0.95,4.25);const th=Math.max(0,Math.sin(t*12.5));mug.position.y+=th*0.008;mug.rotation.z=th*0.04;bathDoorShut(t,0);});
cut(Wd(76,'phone'),'night','bathroom',null,(t,u)=>{night();sitFloor(t);phoneInsert(t,u,{...lockSt(4,'11:02'),notifs:[{from:'Jess',text:'where are the extra chairs??',c:'#7fbf8e'},{from:'Unknown',text:'is there more lasagna',c:'#9a90b3'},{from:'Tara',text:'mr whiskers ate a sock',c:'#f29b4b'},{from:'Mr. Grant',text:'Also Monday 7am ok?',c:'#4a5568'}],count:'23'},{pos:V(2.4,0.9,5.0),ry:-1.2});buzz(iphone,t,Wd(76,'phone'),1);});
function sitFloor(t){A.reset(mia);mia.position.set(3.0,0,5.1);mia.rotation.y=-Math.PI/2;A.sit(mia,1,0.0);mia.position.y=-0.66;mia.legs.forEach(l=>{l.rotation.x=-1.1;l.knee.rotation.x=1.9;});A.arms(mia,'hug','hug',0.8);A.life(mia,t,0.6);bathDoorShut(t,0);}
cut(T(77),'night','bathroom',{type:'low',a:mia,ang:0.3,d:2.4,h:-0.2,move:'push'},t=>{night();sitFloor(t);A.face(mia,t,{e:'sad',m:'frown',b:'sad'});});
function miaMirror(t,ex){night();miaSink(t,ex);bathDoorShut(t,0);}
cut(T(78),'night','bathroom',mirCam(1.4,0.3,0.08),t=>miaMirror(t,{e:'tired',m:'flat',b:'sad'}));
cut(T(79),'night','bathroom',mirCam(),t=>miaMirror(t,{e:'tired',m:'flat',b:'sad'}));
cut(T(80),'night','bathroom',mirCam(1.4,-0.3,-0.1),t=>miaMirror(t,{e:'calm',m:'flat',b:'sad'}));
cut(T(81),'night','bathroom',mirCam(1.3,-0.1,-0.1),t=>miaMirror(t,{e:'sad',m:'frown',b:'sad'}));
// ---- flashback: four-year-old Mia ----
function kidRoom(t){dimHome(1);}
cut(T(82),'flash','living',{type:'fixed',p0:[6.0,2.5,4.15],p1:[6.3,2.35,3.9],l0:[9.6,0.95,1.3],l1:[9.5,0.95,1.4],fov:44},t=>{kidRoom(t);stand(kid,9.4,2.8,Math.PI*0.9,t);kid.scale.setScalar(0.62);A.face(kid,t,{e:'happy',m:'grin'});A.setArm(kid,1,'wave',0.3+0.3*Math.sin(t*3));
  balloons[1].visible=true;kid.armR.hand.add(balloons[1]);balloons[1].position.set(0,1.0,0);});
cut(T(83),'flash','kitchen',{type:'med',a:kid,ang:0.25,d:2.1,move:'push'},t=>{kidRoom(t);A.reset(kid);kid.scale.setScalar(0.62);kid.position.set(10.2,0.35,0.5);kid.rotation.y=Math.PI;A.life(kid,t);
  A.face(kid,t,{e:'squint',m:'frown',b:'angry'});const k=bump(t,T(83)+0.1,Wd(83,'bedtime')-0.1,0.2,0.3);A.arms(kid,'point','point',k);kid.head.rotation.y+=Math.sin(t*10)*0.25*k;
  broc.visible=true;broc.position.set(10.2,0.97,0.1+0.15*k);});
cut(Wd(83,'bedtime'),'flash','living',{type:'two',a:kid,b:mom,d:4.2,move:'arc'},t=>{kidRoom(t);stand(kid,9.0,2.6,Math.PI/2,t);kid.scale.setScalar(0.62);A.face(kid,t,{e:'squint',m:'frown',b:'angry'});kid.head.rotation.y+=Math.sin(t*9)*0.4;A.arms(kid,'hold','hold');
  stand(mom,10.6,2.6,-Math.PI/2,t);A.face(mom,t,{e:'half',m:'sm',b:'flat'});A.setArm(mom,1,'point',0.9);});
cut(Wd(83,'pants')-0.1,'flash','living',{type:'fixed',p0:[7.0,1.2,4.2],p1:[11.4,1.2,4.2],l0:[7.4,0.8,1.8],l1:[11.8,0.8,1.8],fov:46},t=>{kidRoom(t);A.reset(kid);kid.scale.setScalar(0.62);A.walk(kid,t,[[6.2,2.4],[12.4,1.6]],Wd(83,'pants')-0.4,2.6);A.life(kid,t);A.face(kid,t,{e:'happy',m:'grin'});A.arms(kid,'stretch','stretch',0.7);
  A.reset(mom);A.walk(mom,t,[[5.2,2.6],[11.0,1.8]],Wd(83,'pants')+0.4,2.2);A.life(mom,t);A.face(mom,t,{e:'wide',m:'o'});});
cut(T(84),'flash','living',{type:'fixed',p0:[9.4,0.9,4.25],p1:[9.4,0.85,3.9],l0:[9.4,0.75,2.6],l1:[9.4,0.75,2.6],fov:40},t=>{kidRoom(t);stand(kid,9.4,2.6,Math.PI,t);kid.scale.setScalar(0.62);A.face(kid,t,{e:'happy',m:'sm',b:'up'});A.arms(kid,'hip','hip');});
cut(T(85),'night','bathroom',mirCam(1.2,0.1,-0.05),t=>miaMirror(t,{e:'sad',m:'flat',b:'sad'}));
cut(T(86),'night','bathroom',{type:'insert',at:[0.32,0.97,4.95],dir:[1,0.7,0.2],d:0.6,move:'push'},t=>{miaMirror(t,{e:'sad',m:'flat'});phone.visible=true;phone.position.set(0.32,0.92,4.95);phone.rotation.set(-Math.PI/2,0,1.4);phone.draw(lockSt(1,'11:59'));buzz(phone,t,T(86),1.2);});
cut(T(87),'insert','bathroom',null,(t,u)=>{miaMirror(t,{e:'sad',m:'flat'});phoneInsert(t,u,{name:'Note to self',c:'#2fbf71',sub:'written 3 months ago',time:'11:59',msgs:[{from:'them',text:'Mia, can you take care of yourself tonight?'}]},{pos:V(1.3,1.45,4.6),ry:1.5,roll:0.03,hideMia:1});});
cut(T(88),'night','bathroom',{type:'mcu',a:mia,ang:0.5,d:2.2,move:'push'},t=>{miaMirror(t,{e:'calm',m:'sm',b:'sad'});holdPhone(mia,phone,1);phone.draw({name:'Note to self',c:'#2fbf71',msgs:[{from:'them',text:'Mia, can you take care of yourself tonight?'}]});});
cut(T(89),'night','bathroom',mirCam(1.25,0,-0.08),t=>miaMirror(t,{e:t>Wd(89,'opens')?'calm':'sad',m:t>Wd(89,'opens')?'o':'flat'}));
cut(T(90),'night','bathroom',{type:'mcu',a:mia,ang:0.1,d:2.0,move:'push',amt:1.5},t=>{miaMirror(t,{e:'happy',m:'sm'});GF=bump(t,T(90)+0.3,E(90)+0.3,0.3,0.3)*0.12;});
cut(T(91),'insert','bathroom',null,(t,u)=>{miaMirror(t,{e:'happy',m:'sm'});phoneInsert(t,u,{...lockSt(0,'12:00'),date:'Saturday, March 14'},{pos:V(1.3,1.45,4.6),ry:1.5,hideMia:1});GF=bump(t,Wd(91,'breaks'),Wd(91,'breaks')+0.6,0.05,0.5)*0.55;});

// ================= next morning =================
cut(T(92),'morning','bedroom',{type:'wide',a:mia,dir:[1.0,0.3,0.8],d:5.0,move:'push'},t=>{inBed(mia,t);A.face(mia,t,{e:'half',m:'sm'});nsPhone(t,1);buzz(phone,t,Wd(92,'buzzes'),1.4);});
cut(T(93),'kitchen','kitchen',{type:'med',a:jess,ang:0.35,d:3.0,move:'push'},t=>{stand(jess,11.4,-1.6,-2.4,t);holdPhone(jess,jphone,1,true);jphone.draw(jessChat(1));talk(jess,t,{e:'happy',m:'sm'},{free:-1});A.lookAt(jess,A.wp(jphone),0.5);});
cut(T(94),'morning','bedroom',{type:'mcu',a:mia,ang:0.25,d:2.3,move:'push'},t=>{inBed(mia,t);holdPhone(mia,phone,1);phone.draw({name:'Jess',c:'#7fbf8e',msgs:[{from:'them',text:'Hey, can you do the dishes again this week?'}]});
  const k=bump(t,T(94)+0.1,E(94)+0.4,0.6,0.5);mia.body.scale.y+=0.05*k;mia.torso.position.y+=0.04*k;A.face(mia,t,{e:k>0.5?'happy':'calm',m:'sm'});});
cut(T(95)-0.05,'morning','bedroom',{type:'low',a:mia,ang:-0.35,d:2.6,h:-0.5,move:'push'},t=>{inBed(mia,t);holdPhone(mia,phone,1);phone.draw({name:'Jess',c:'#7fbf8e',msgs:[{from:'them',text:'Hey, can you do the dishes again this week?'},{from:'me',text:'No. But I can do Thursday.',no:1}]});talk(mia,t,{e:'calm',m:'sm',b:'flat'},{free:-1});});
cut(T(96),'insert','bedroom',null,(t,u)=>{inBed(mia,t);phoneInsert(t,u,{name:'Jess',c:'#7fbf8e',msgs:[{from:'them',text:'Hey, can you do the dishes again this week?'},{from:'me',text:'No. But I can do Thursday.',no:1}],typing:t>Wd(96,'then')});});
cut(T(97),'morning','bedroom',{type:'two',a:mia,b:jess,d:4.4,move:'push',flip:true},t=>{inBed(mia,t);A.face(mia,t,{e:'calm',m:'sm'});stand(jess,0.9,-0.8,-2.3,t);talk(jess,t,{e:'open',m:'o',b:'up'});A.setArm(jess,-1,'open',0.5);A.lookAt(mia,A.headP(jess),0.8);});
cut(T(98),'morning','bedroom',{type:'fixed',p0:[-2.2,1.75,-0.6],p1:[-2.05,1.72,-0.8],l0:[0.35,1.5,-2.3],l1:[0.35,1.5,-2.3],fov:38},t=>{inBed(mia,t);A.face(mia,t,{e:'calm',m:'sm'});A.reset(jess);jess.position.set(0.35,0,-2.3);jess.rotation.y=-1.75;A.sit(jess,1,0.62);A.life(jess,t);talk(jess,t,{e:'worried',m:'sm',b:'worried'});A.lookAt(mia,A.headP(jess),0.8);A.lookAt(jess,A.headP(mia),0.7);});
cut(T(99),'morning','bedroom',{type:'fixed',p0:[1.2,1.85,0.2],p1:[1.1,1.8,0.0],l0:[-0.6,1.25,-2.8],l1:[-0.6,1.25,-2.8],fov:36},t=>{inBed(mia,t);talk(mia,t,{e:'calm',m:'sm',b:'sad'});A.reset(jess);jess.position.set(0.35,0,-2.3);jess.rotation.y=-1.75;A.sit(jess,1,0.62);A.life(jess,t);A.face(jess,t,{e:'worried',m:'sm'});A.lookAt(mia,A.headP(jess),0.8);});
cut(Wd(99,'will')-0.3,'morning','bedroom',{type:'two',a:mia,b:jess,d:3.6,move:'arc'},t=>{inBed(mia,t);A.face(mia,t,{e:'happy',m:'sm'});A.reset(jess);jess.position.set(0.15,0,-2.4);jess.rotation.y=-1.75;A.sit(jess,1,0.62);A.life(jess,t);A.face(jess,t,{e:'happy',m:'sm'});
  const k=bump(t,Wd(99,'will'),E(100)+3,0.5,0.3);A.arms(jess,'hug','hug',k);A.arms(mia,'hug','hug',k*0.8);});
cut(T(100),'insert','bedroom',null,(t,u)=>{inBed(mia,t);phoneInsert(t,u,{...grantChat(1),draft:t<T(101)?'I\'m sorry, I can\'t wor|':'Message',msgs:[{from:'them',text:"Mia, quick favor. Can you work this Saturday? And Sunday?"},{from:'me',text:'Yes, absolutely!'},...(t>T(101)+0.4?[{from:'me',text:"I'm sorry, I can't work this weekend after all.",no:1}]:[])]},{tap:true});});
cut(T(101)+0.4,'morning','bedroom',{type:'med',a:mia,ang:0.35,d:2.9,move:'push'},t=>{inBed(mia,t);holdPhone(mia,phone,1);A.setArm(mia,-1,'phone');talk(mia,t,{e:'calm',m:'sm'},{hands:false});A.lookAt(mia,A.wp(phone),0.5);});
cut(T(102),'office','office',{type:'med',a:grant,ang:-0.35,d:3.0,move:'push'},t=>{grantOffice(t,{e:'calm',m:'sm'},false);A.setArm(grant,-1,'shrug',bump(t,T(102),E(102)+0.5,0.3,0.3));});
cut(T(103),'office','office',{type:'med',a:kevin,ang:0.2,d:2.8,move:'push'},t=>{kevinOffice(t,{e:'happy',m:'grin'});A.setArm(kevin,1,'wave',0.6+0.4*Math.sin(t*7));grantOffice(t,{e:'calm',m:'sm'},false);});
cut(T(104),'morning','bedroom',{type:'wide',a:mia,dir:[1.0,0.25,0.9],d:5.0,move:'pull'},t=>{inBed(mia,t);A.face(mia,t,{e:'happy',m:'big'});const k=bump(t,T(104)+0.2,E(104)+0.6,0.6,0.5);A.arms(mia,'stretch','stretch',k);});

// ================= how to say no =================
cut(T(105),'morning','hallway',{type:'lead',a:mia,ang:0.25,d:3.0,h:-0.3},t=>{A.reset(mia);A.walk(mia,t,[[4.3,-1.5],[4.3,5.5]],T(105)-0.5,1.1);A.life(mia,t);A.face(mia,t,{e:'happy',m:'sm'});});
cut(T(106),'morning','hallway',OUT_OTS,t=>{stand(mia,4.7,7.1,-0.44,t);talk(mia,t,{e:'calm',m:'sm'});A.face(mia,t,{e:'calm',m:'sm'},TL[106],true);stand(guests[1],4.0,8.6,2.7,t);A.face(guests[1],t,{e:'happy',m:'sm'});door(t,0,999);});
cut(T(107),'kitchen','living',{type:'med',a:mia,ang:0.4,d:3.0,move:'arc'},t=>{onSofa(mia,t,9.4);holdPhone(mia,phone,1);phone.draw({name:'Book club',c:'#3fa7d6',msgs:[{from:'them',text:'Can you host this month?'}]});A.face(mia,t,{e:'calm',m:'sm'},TL[107],true);});
cut(T(108),'kitchen','kitchen',{type:'fixed',p0:[12.7,1.5,-2.75],p1:[12.5,1.5,-2.75],l0:[10.4,1.55,-2.45],l1:[10.4,1.55,-2.45],fov:40},t=>{stand(mia,10.0,-2.45,Math.PI*0.92,t);A.arms(mia,'hold','hold');A.face(mia,t,{e:'happy',m:'sm'},TL[108],true);stand(jess,10.85,-2.45,Math.PI*1.08,t);A.arms(jess,'hold','hold');jess.armR.rotation.x+=Math.sin(t*3)*0.15;A.face(jess,t,{e:'happy',m:'big'});plates2.visible=false;plates.visible=false;});
cut(Wd(109,'sleep')-0.1,'morning','bedroom',{type:'top',at:[-0.6,1.05,-2.95],d:1.9,move:'push',roll:0.05},t=>{asleep(mia,t);A.face(mia,t,{e:'happy',m:'sm'});});
cut(Wd(109,'plans')-0.1,'insert','bedroom',{type:'insert',at:[3.4,1.7,-0.35],dir:[-1,0.05,0.12],d:1.3,move:'push'},t=>{cal.draw('',0);});
cut(Wd(109,'yourself')-0.15,'morning','bathroom',mirCam(1.25,0,-0.1),t=>{miaSink(t,{e:'happy',m:'sm'});});
SH.splice(SH.findIndex(x=>x.t0===Wd(109,'sleep')-0.1),0,{t0:T(109),g:'morning',room:'bedroom',cam:{type:'med',a:mia,ang:-0.4,d:3.0,move:'push'},sc:t=>{miaBedEdge(t,{e:'calm',m:'flat'});}});

// ================= the lesson =================
cut(T(110),'kitchen','kitchen',{type:'fixed',p0:[10.45,2.0,-3.42],p1:[10.45,1.98,-3.38],l0:[10.42,2.0,-2.4],l1:[10.42,1.95,-2.4],fov:84},t=>{stand(mia,9.92,-2.45,Math.PI*0.95,t);A.arms(mia,'hold','hold');A.face(mia,t,{e:'happy',m:'big'});stand(jess,10.98,-2.45,Math.PI*1.05,t);A.arms(jess,'hold','hold');A.face(jess,t,{e:'happy',m:'grin'});A.lookAt(mia,A.headP(jess),0.3);A.lookAt(jess,A.headP(mia),0.3);});
cut(Wd(111,'never'),'evening','hallway',{type:'fixed',p0:[3.7,1.7,4.0],p1:[3.7,1.65,4.6],l0:[4.1,1.4,9.6],l1:[4.1,1.4,9.6],fov:40},t=>{stand(mia,4.7,7.1,-0.44,t);A.face(mia,t,{e:'calm',m:'sm'});
  [3,6,8].forEach((j,i)=>{const g=guests[j];stand(g,3.3+i*0.75,9.7+i*0.3,Math.PI,t);A.face(g,t,{e:'squint',m:'frown',b:'angry'});A.setArm(g,1,'hip');});door(t,T(111)-0.2,E(111)+0.3);});
SH.splice(SH.findIndex(x=>x.t0===Wd(111,'never')),0,{t0:T(111),g:'evening',room:'hallway',cam:OUT_MCU,sc:t=>{stand(mia,4.7,7.1,-0.44,t);A.face(mia,t,{e:'calm',m:'sm'});door(t,T(111)-0.2,E(111)+0.3);}});
cut(T(112),'morning','bedroom',{type:'low',a:mia,ang:0.1,d:3.2,h:-1.4,move:'push'},t=>{stand(mia,0.6,-0.4,0.1,t);A.arms(mia,'hip','hip');A.face(mia,t,{e:'calm',m:'sm',b:'flat'});});
cut(Wd(112,'owe'),'morning','bedroom',{type:'med',a:mia,ang:-0.4,d:3.0,move:'arc'},t=>{stand(mia,0.6,-0.4,0.1,t);A.arms(mia,'hip','hip');A.face(mia,t,{e:'happy',m:'sm'});});
cut(T(113),'morning','bedroom',{type:'wide',a:mia,dir:[1,0.35,0.9],d:4.6,move:'push'},t=>{inBed(mia,t);A.face(mia,t,{e:'happy',m:'sm'});mia.armR.hand.add(mug);mug.visible=true;mug.position.set(0,-0.12,0.08);A.setArm(mia,1,'hold');
  cat.visible=true;cat.position.set(-0.1,0.8,-1.9);cat.rotation.y=-0.6;cat.faceMat.map=cat.CF.half;});
cut(Wd(113,'keep'),'morning','bedroom',{type:'mcu',a:mia,ang:0.3,d:2.2,move:'push'},t=>{inBed(mia,t);A.face(mia,t,{e:'happy',m:'sm'});mia.armR.hand.add(mug);mug.visible=true;mug.position.set(0,-0.12,0.08);A.setArm(mia,1,'hold');});
// ================= tag + call to action =================
cut(T(114),'morning','hallway',{type:'fixed',p0:[4.95,2.0,0.9],p1:[4.92,1.95,1.4],l0:[4.15,1.3,8.0],l1:[4.15,1.3,8.0],fov:40},t=>{door(t,T(114)-0.3,E(115)+1);A.reset(tara);A.walk(tara,t,[[4.3,5.6],[4.35,10.0]],T(114)+0.2,1.1);A.life(tara,t);
  A.face(tara,t,{e:'happy',m:'big'});tara.armR.hand.add(suit1);suit1.visible=true;suit1.position.set(0,-0.9,-0.25);A.setArm(tara,1,'down');A.setArm(tara,-1,'wave',bump(t,Wd(114,'apartment'),E(114)+0.5,0.2,0.3));stand(mia,4.0,4.2,0,t);A.face(mia,t,{e:'happy',m:'sm'});A.setArm(mia,1,'wave',0.6+0.3*Math.sin(t*6));});
cut(T(115),'kitchen','living',{type:'med',a:mia,ang:0.2,d:2.8,move:'push'},t=>{onSofa(mia,t,9.4);A.face(mia,t,{e:'half',m:'sm'});mia.add(cat);cat.visible=true;cat.position.set(0.0,0.72,0.42);cat.rotation.set(0,0,0);cat.faceMat.map=cat.CF.smug;A.arms(mia,'hold','hold',0.6);A.setArm(mia,-1,'shrug',bump(t,T(115)+0.3,E(115)+1,0.3,0.3));});
cut(T(116),'kitchen','living',{type:'med',a:mia,ang:0.0,d:2.7,move:'push'},t=>{onSofa(mia,t,9.4);A.face(mia,t,{e:'happy',m:'sm',lk:0});mia.head.rotation.y*=0.3;A.setArm(mia,1,'wave',bump(t,Wd(116,'comments'),Wd(116,'comments')+1.6,0.25,0.3));});

SH.forEach(x=>{if(x.cam&&x.cam.fixed){x.cam.type='fixed';x.noAvoid=true;}if(x.cam&&x.cam.type==='fixed'&&x.cam.fov>=44)x.noAvoid=true;});

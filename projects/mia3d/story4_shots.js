// ================= scene states (what everyone is doing at time t) =================
const SIDE=0.5;
// --- bedroom, morning ---
function scBedAsleep(t){asleep(mia,t);mia.setExpr({e:'blink',m:'small'});phone.visible=true;phone.position.set(-1.72,0.615,-2.86);phone.rotation.set(-Math.PI/2,0,0.3);phone.draw(lockSt(0));}
function scWake(t){asleep(mia,t);const k=t-Wd(0,'woke');A.face(mia,t,{e:k<0?'blink':k<0.15?'half':'wide',m:k<0.2?'small':'o',lk:0},null,false);phone.visible=true;phone.position.set(-1.72,0.615,-2.86);phone.rotation.set(-Math.PI/2,0,0.3);phone.draw(lockSt(0));}
function scSitUp(t,ex){inBed(mia,t);talk(mia,t,ex);phone.visible=true;phone.position.set(-1.72,0.615,-2.86);phone.rotation.set(-Math.PI/2,0,0.3);}
function nsPhone(t,n){phone.visible=true;phone.position.set(-1.72,0.615,-2.86);phone.rotation.set(-Math.PI/2,0,0.3);phone.draw(lockSt(n));buzz(phone,t,T(4),3.2);}
function miaPhoneBed(t,ex,st,o={}){inBed(mia,t);holdPhone(mia,phone,1,o.up);if(o.both)A.setArm(mia,-1,'phone');phone.draw(st);talk(mia,t,ex,{free:-1});A.lookAt(mia,A.wp(phone),o.look===undefined?0.6:o.look);}
const jessChat=(n,extra=[])=>({name:'Jess',c:'#7fbf8e',sub:'online',time:'7:01',msgs:[{from:'them',text:'did u eat my yogurt'},{from:'me',text:'...maybe'},...(n>0?[{from:'them',text:'Hey! Can you do the dishes this week? Like... all of them?'}]:[]),...extra],typing:n===0});
const grantChat=(n,extra=[])=>({name:'Mr. Grant',c:'#4a5568',sub:'Manager',time:'7:03',msgs:[{from:'them',text:'Great job on the report.'},{from:'me',text:'Thank you!!'},...(n>0?[{from:'them',text:"Mia, quick favor. Can you work this Saturday? And Sunday? We're a little short."}]:[]),...extra]});
const momChat=(n,extra=[])=>({name:'Mom',c:'#e86a7b',sub:'online',time:'7:05',msgs:[{from:'them',text:'Did you eat breakfast?'},{from:'me',text:'yes mom'},...(n>0?[{from:'them',text:"Sweetheart, can you come home Sunday? Also, your cousin's wedding. You're in ALL the photos."}]:[]),...extra]});
// Jess in the kitchen (cross-cut while she texts)
function jessKitchen(t,ex){stand(jess,11.4,-1.6,-2.4,t);holdPhone(jess,jphone,1,true);jphone.draw(jessChat(1));talk(jess,t,ex,{free:-1});A.lookAt(jess,A.wp(jphone),0.5);}
function grantOffice(t,ex,ear=true){stand(grant,40.1,0.15,0.25,t);if(ear){grant.armR.hand.add(gphone);gphone.visible=true;gphone.position.set(0.02,-0.15,0.05);gphone.rotation.set(-0.2,1.4,0);A.setArm(grant,1,'ear');}
  else{holdPhone(grant,gphone,1);gphone.draw(grantChat(1));}talk(grant,t,ex,{free:-1});}
function kevinOffice(t,ex){stand(kevin,42.4,0.5,-0.3,t);talk(kevin,t,ex);}
function momHome(t,ex){stand(mom,60.2,-0.3,0.2,t);mom.armR.hand.add(mphone);mphone.visible=true;mphone.position.set(0.02,-0.15,0.05);mphone.rotation.set(-0.2,1.4,0);A.setArm(mom,1,'ear');talk(mom,t,ex,{free:-1});}

// ================= SHOT LIST =================
// ---- HOOK ----
cut(0,'morning','bedroom',{type:'fixed',p0:[2.6,2.9,1.2],p1:[2.0,2.55,0.4],l0:[-0.6,1.0,-2.0],l1:[-0.6,1.0,-2.2],fov:40,fov1:38},t=>{scBedAsleep(t);});
cut(Wd(0,'you'),'morning','bedroom',{type:'top',at:[-0.6,1.05,-2.95],d:1.9,move:'push',fov:34,roll:0.06},t=>scWake(t));
cut(Wd(0,'word'),'morning','bedroom',{type:'med',a:mia,ang:0.35,d:3.2,move:'push'},t=>{scSitUp(t,{e:'wide',m:'o',b:'up'});});
cut(T(1),'morning','bedroom',{type:'low',a:mia,ang:-0.6,d:2.6,h:-0.55,move:'push'},t=>{scSitUp(t,{e:t<Wd(1,'gone')?'worried':'panic',m:'o',b:'worried'});A.arms(mia,'rest','mouth',bump(t,Wd(1,'gone'),E(1)+1,0.25,0.3)*0.0);});
cut(T(2),'morning','bedroom',{type:'mcu',a:mia,ang:0.2,d:2.2,move:'push'},t=>{scSitUp(t,{e:'squint',m:t>Wd(2,'say')?'o':'flat',b:'angry'});mia.head.rotation.x-=0.05;});
cut(Wd(3,'yes')-0.12,'morning','bedroom',{type:'med',a:mia,ang:-0.25,d:3.0,move:'static'},t=>{scSitUp(t,{e:'panic',m:'grin',x:'sweat'});A.setArm(mia,1,'mouth',bump(t,Wd(3,'comes'),E(3)+1,0.2,0.2));A.setArm(mia,-1,'mouth',bump(t,Wd(3,'comes')+0.1,E(3)+1,0.2,0.2));});
// ---- phone buzz ----
cut(T(4),'insert','bedroom',{type:'insert',at:[-1.72,0.63,-2.86],dir:[0.5,0.9,0.6],d:0.75,move:'push',fov:32,roll:0.08},t=>{scSitUp(t,{e:'half',m:'flat'});nsPhone(t,t<Wd(4,'once')?1:t<Wd(4,'twice')?2:t<Wd(4,'seventeen')?3:17);});
cut(Wd(4,'twice')+0.15,'morning','bedroom',{type:'fixed',p0:[-2.35,1.55,-0.9],p1:[-2.3,1.5,-1.1],l0:[-1.3,0.85,-2.6],l1:[-1.35,0.8,-2.65],fov:40},t=>{scSitUp(t,{e:'tired',m:'flat'});
  const k=bump(t,Wd(4,'twice')+0.2,E(5)+2,0.5,0.3);A.setArm(mia,-1,'point',k*0.8);mia.torso.rotation.y+=0.5*k;mia.torso.rotation.z+=0.15*k;nsPhone(t,t<Wd(4,'seventeen')?3:17);});
cut(T(5),'morning','bedroom',{type:'med',a:mia,ang:0.4,d:2.9,move:'push'},t=>{miaPhoneBed(t,{e:'squint',m:'flat',b:'angry'},lockSt(17));});
cut(Wd(5,'seven',false)+0.05,'insert','bedroom',{type:'insert',at:[-2.25,0.72,-3.0],dir:[0.3,0.18,1],d:0.65,move:'push',roll:-0.05},t=>{scSitUp(t,{e:'tired',m:'flat'});clock.position.x=-2.25;clock.rotation.y=0.2;clock.draw('7:00');});
// ---- Jess ----
cut(T(6),'morning','bedroom',{type:'ots',a:mia,b:{head:phone},side:1,d:0.9,fov:34},t=>{miaPhoneBed(t,{e:'half',m:'flat'},jessChat(0),{up:true});});
SH[SH.length-1].cam=u=>{const h=A.headP(mia),p=A.wp(phone);return {pos:p.clone().add(V(0.75,0.55,0.55-0.08*A.camE(u))),look:p.clone().add(V(-0.1,0.05,-0.05)),fov:34,roll:0.04,focus:0.9};};
cut(T(7),'kitchen','kitchen',{type:'med',a:jess,ang:-0.35,d:3.0,move:'push'},t=>{jessKitchen(t,{e:'happy',m:'big'});});
cut(Wd(7,'like'),'insert','bedroom',null,(t,u)=>{scSitUp(t,{e:'half',m:'flat'});phoneInsert(t,u,jessChat(1));});
cut(T(8),'morning','bedroom',{type:'low',a:mia,ang:0.95,d:2.7,h:-0.5,move:'push'},t=>{miaPhoneBed(t,{e:'squint',m:'frown',b:'angry'},jessChat(1),{look:0.2});mia.head.rotation.y-=0.25;});
cut(Wd(8,'did'),'morning','bedroom',{type:'mcu',a:mia,ang:-0.2,d:2.2,move:'push'},t=>{miaPhoneBed(t,{e:'squint',m:'flat',b:'angry'},jessChat(1),{look:0.1});mia.head.rotation.z+=0.08;});
cut(T(9),'morning','bedroom',{type:'mcu',a:mia,ang:0.0,d:2.6,move:'push',amt:2},t=>{miaPhoneBed(t,{e:'calm',m:t>Wd(9,'mouth')?'o':'flat',b:'flat'},jessChat(1),{look:0.1});});
cut(T(10)-0.08,'morning','bedroom',{type:'med',a:mia,ang:0.3,d:2.8,move:'static'},t=>{miaPhoneBed(t,{e:'panic',m:'grin',x:'sweat'},jessChat(1,[{from:'me',text:'Yes! Of course!'}]),{look:0});A.setArm(mia,-1,'mouth',bump(t,Wd(10,'course'),E(11)+1,0.15,0.2));});
cut(Wd(10,'course')+0.25,'insert','bedroom',null,(t,u)=>{scSitUp(t,{e:'panic',m:'o'});phoneInsert(t,u,jessChat(1,[{from:'me',text:'Yes! Of course!'},...(t>T(11)+0.4?[{from:'them',text:'YAY!! ur the best'}]:[])]));});
cut(T(11)+0.5,'morning','bedroom',{type:'med',a:mia,ang:0.2,d:2.6,h:1.1,move:'push',roll:-0.08},t=>{inBed(mia,t);A.face(mia,t,{e:'wince',m:'shout',x:'sweat'},TL[11],true);A.arms(mia,'cheek','cheek');mia.head.rotation.x-=0.2;});
cut(T(12),'morning','bedroom',{type:'wide',a:mia,dir:[1.0,0.25,0.7],d:5.2,move:'pull',h:0.5},t=>{inBed(mia,t);A.face(mia,t,{e:'tired',m:'flat'});A.arms(mia,'flop','flop',0.6);mia.torso.rotation.x-=0.15;});
cut(Wd(12,'worst'),'kitchen','kitchen',{type:'insert',at:[11.4,1.25,-3.1],dir:[-0.3,0.15,1],d:1.6,move:'push',fov:36,roll:0.06},t=>{plates.layout(Math.sin(t*9)*1.2);});
// ---- Grant ----
cut(T(13),'insert','bedroom',null,(t,u)=>{scSitUp(t,{e:'half',m:'flat'});phoneInsert(t,u,{...lockSt(17,'7:03'),notifs:[{from:'Mr. Grant',text:'Mia, quick favor...',c:'#4a5568'}],count:'18'},{ry:-0.1,roll:-0.04});buzz(iphone,t,T(13),0.8);});
cut(T(14),'office','office',{type:'med',a:grant,ang:0.45,d:2.9,move:'arc'},t=>{grantOffice(t,{e:'calm',m:'sm',b:'flat'});});
cut(Wd(14,'sunday'),'office','office',{type:'med',a:grant,ang:-0.5,d:3.0,move:'push'},t=>{grantOffice(t,{e:'half',m:'sm',b:'flat'});});
cut(T(15)-0.08,'morning','bedroom',{type:'med',a:mia,ang:-0.35,d:2.9,move:'static'},t=>{miaPhoneBed(t,{e:'panic',m:'grin',x:'sweat'},grantChat(1,[{from:'me',text:'Yes, absolutely!'}]),{look:0});});
cut(T(16),'insert','bedroom',{type:'insert',at:[3.4,1.7,-0.35],dir:[-1,0.05,0.12],d:1.25,move:'push',roll:0.04},t=>{cal.draw(t<Wd(16,'died')?'':t<Wd(16,'died')+0.4?'5':'5,6',0);});
cut(Wd(16,'only'),'insert','bedroom',{type:'insert',at:[-2.25,0.72,-3.0],dir:[0.3,0.18,1],d:0.6,move:'push',roll:0.05},t=>{scSitUp(t,{e:'tired',m:'frown'});clock.position.x=-2.25;clock.rotation.y=0.2;clock.draw('7:04',1);});
// ---- Mom ----
cut(T(17),'mom','mom',{type:'med',a:mom,ang:0.4,d:3.0,move:'push'},t=>{momHome(t,{e:'happy',m:'sm'});});
cut(Wd(18,'also'),'mom','mom',{type:'low',a:mom,ang:-0.4,d:2.8,move:'arc',dirn:-1},t=>{momHome(t,{e:'open',m:'sm',b:'up'});});
cut(T(19)-0.08,'morning','bedroom',{type:'mcu',a:mia,ang:0.2,d:2.3,move:'static'},t=>{miaPhoneBed(t,{e:'panic',m:'grin',x:'sweat'},momChat(1,[{from:'me',text:'Yes, Mom! Love it!'}]),{look:0});A.setArm(mia,-1,'cheek',0.5);});
cut(T(20),'insert','bedroom',{type:'insert',at:[3.4,1.7,-0.35],dir:[-1,0.05,0.12],d:1.35,move:'push',roll:-0.04},t=>{cal.draw('0,2,5,6',t>Wd(20,'crying')-0.1?1:0);
  cal.drops.forEach((d,i)=>{const k=(t*1.2+i*0.37)%1;d.visible=t>Wd(20,'crying');d.position.set(i%2?0.13:-0.13,-0.28-k*0.6,0.03);});});
cut(T(21),'morning','bedroom',{type:'med',a:mia,ang:-0.3,d:3.6,h:1.6,move:'pull',roll:0.04},t=>{inBed(mia,t);A.face(mia,t,{e:'tired',m:'frown'});A.arms(mia,'flop','flop',0.8);mia.torso.rotation.x-=0.35;});
// ---- mirror practice ----
function miaBedEdge(t,ex){A.reset(mia);mia.position.set(0.55,0,-2.2);mia.rotation.y=1.45;A.sit(mia,1,0.62);A.life(mia,t);A.arms(mia,'hold','hold',0.5);talk(mia,t,ex);
  blanket.visible=true;blanket.position.set(-0.6,0.78,-1.85);}
cut(T(22),'morning','bedroom',{type:'med',a:mia,ang:0.55,d:3.2,move:'arc'},t=>{miaBedEdge(t,{e:'side',m:'flat',b:'skep'});mia.head.rotation.z=0.12;});
const RUN1=[[0.9,-2.0],[2.6,0.6],[3.4,1.3],[4.3,1.3]];
cut(T(23),'morning','bedroom',{type:'follow',a:mia,d:3.0,side:-0.9,h:0.4},t=>{A.reset(mia);A.walk(mia,t,RUN1,T(23),3.0);A.life(mia,t,0.4);A.face(mia,t,{e:'open',m:'small'});});
const RUN2=[[3.2,5.1],[2.5,4.85],[1.9,4.6]];
function miaSink(t,ex,o={}){A.reset(mia);mia.position.set(1.9,0,4.6);mia.rotation.y=-Math.PI/2;A.life(mia,t);A.arms(mia,'hold','hold',0.4);talk(mia,t,ex,o);}
cut(Wd(23,'mirror')-0.2,'morning','bathroom',{type:'fixed',p0:[0.7,1.9,6.1],p1:[0.75,1.9,5.95],l0:[2.8,1.65,4.9],l1:[2.0,1.7,4.6],fov:58},t=>{A.reset(mia);const w=A.walk(mia,t,RUN2,Wd(23,'mirror')-0.35,2.2);A.life(mia,t,0.5);A.face(mia,t,{e:'open',m:'sm'});});
// "camera as the mirror": looking out from the mirror at Mia
const mirCam=(d=1.25,dx=0,dy=-0.15)=>u=>{const h=A.headP(mia);return {pos:V(0.1,h.y+dy,4.6+dx),look:h.clone().add(V(0,-0.12,0)),fov:lerp(40,37,A.camE(u)),roll:0,focus:h.x-0.12};};
cut(T(24),'morning','bathroom',mirCam(),t=>{miaSink(t,{e:'calm',m:'sm',b:'flat'});A.setArm(mia,1,'point',bump(t,Wd(24,'two'),E(24)+0.3,0.2,0.3)*0.6);});
cut(T(25),'morning','bathroom',mirCam(1.15,-0.1,-0.1),t=>{miaSink(t,{e:t<Wd(25,'yes')?'squint':'panic',m:t<Wd(25,'yes')?'flat':'grin',b:'angry'},{body:false});});
cut(T(26),'morning','bathroom',mirCam(1.2,0.12),t=>{miaSink(t,{e:'half',m:'sm',b:'skep'},{hands:false});const n=t<Wd(26,'november')?1:t<Wd(26,'nobody')?2:3;A.setArm(mia,1,'point',0.7);mia.armR.hand.fing.forEach((f,i)=>f.rotation.x=i<n?0:1.6);});
cut(T(27),'morning','bathroom',{type:'mcu',a:mia,ang:0.45,d:2.0,move:'push'},t=>{miaSink(t,{e:'tired',m:'frown',b:'sad'});mia.head.rotation.x+=0.1;});
cut(T(28),'morning','bathroom',{type:'fixed',p0:[3.25,2.4,6.75],p1:[3.1,2.3,6.55],l0:[1.6,1.5,4.6],l1:[1.6,1.55,4.6],fov:44},t=>{miaSink(t,{e:'tired',m:'frown',b:'sad'});mia.torso.rotation.x+=0.25;A.arms(mia,'carry','carry');});
cut(Wd(28,'except'),'morning','bathroom',mirCam(1.3,-0.08,-0.05),t=>{miaSink(t,{e:'sad',m:'frown',b:'sad'});mia.torso.rotation.x+=0.2;});

// anim4: natural acting + movie camera rig for the Mia story engine.
// Everything is a pure function of time t, so any frame can be rendered on its own.
export function initAnim({THREE}){
const V=(a,b,c)=>new THREE.Vector3(a,b,c);
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)), lerp=(a,b,u)=>a+(b-a)*u;
const ss=x=>{x=clamp(x,0,1);return x*x*(3-2*x);};
const s5=x=>{x=clamp(x,0,1);return x*x*x*(x*(x*6-15)+10);};
const fr=x=>x-Math.floor(x);
const hash=(k,s)=>fr(Math.sin(k*12.9898+s*78.233)*43758.5453);
// bump: 0 -> 1 -> 0 between a and b with soft ends (used for gestures/holds)
const bump=(t,a,b,ein=0.25,eout=0.3)=>t<a||t>b?0:Math.min(ss((t-a)/ein),ss((b-t)/eout));

// ---------- body poses (shoulder xyz, elbow x) ----------
const ARM={rest:[[0.05,0,-0.12],-0.25],
  hip:[[0.15,0,-0.55],-1.6], phone:[[-0.55,0,-0.38],-1.55], phoneUp:[[-0.9,0,-0.25],-1.75], ear:[[-0.2,0,-0.55],-2.55],
  chest:[[-0.35,0,-0.45],-1.95], cheek:[[-1.25,0,-0.35],-1.95], mouth:[[-0.6,0,-0.15],-2.3],
  point:[[-1.35,0,-0.15],-0.15], wave:[[-0.3,0,-2.5],-0.9], open:[[-0.55,0,-0.7],-1.05], palmUp:[[-0.7,0,-0.35],-1.2],
  shrug:[[0.2,0,-0.6],-1.3], stretch:[[0.1,0,-2.7],-0.3], flop:[[0,0,-1.3],-0.2], hold:[[-0.6,0,-0.3],-1.3],
  face:[[-1.4,0,-0.2],-2.2], fist:[[-0.9,0,-0.3],-2.0], hug:[[-1.3,0,-0.9],-0.9], carry:[[-0.25,0,-0.2],-0.15],
  head:[[-2.4,0,-0.6],-1.6], down:[[0.25,0,-0.08],-0.05]};
function setArm(ch,side,name,k=1,from='rest'){const A=ARM[from]||ARM.rest,B=ARM[name]||ARM.rest,arm=side<0?ch.armL:ch.armR,sg=side<0?1:-1;
  arm.rotation.set(lerp(A[0][0],B[0][0],k),lerp(A[0][1],B[0][1],k)*sg,lerp(A[0][2],B[0][2],k)*sg);arm.el.rotation.x=lerp(A[1],B[1],k);}
function arms(ch,l,r,k=1,fl='rest',frR='rest'){setArm(ch,-1,l,k,fl);setArm(ch,1,r,k,frR);}
function addArm(ch,side,name,k){if(k<=0)return;const B=ARM[name],arm=side<0?ch.armL:ch.armR,sg=side<0?1:-1;
  arm.rotation.x=lerp(arm.rotation.x,B[0][0],k);arm.rotation.z=lerp(arm.rotation.z,B[0][2]*sg,k);arm.el.rotation.x=lerp(arm.el.rotation.x,B[1],k);}

function reset(ch){ch.visible=true;ch.rotation.set(0,0,0);ch.position.set(0,0,0);ch.scale.setScalar(ch.userData.sc||1);
  ch.head.rotation.set(0,0,0);ch.head.position.y=1.24;ch.torso.rotation.set(0,0,0);ch.torso.position.set(0,ch.baseY,0);ch.body.scale.set(1,1,0.82);
  arms(ch,'rest','rest');for(const h of[ch.armL.hand,ch.armR.hand]){h.rotation.set(0,0,0);h.fing.forEach(f=>f.rotation.x=0);}
  ch.legs.forEach(l=>{l.visible=true;l.rotation.set(0,0,0);l.knee.rotation.set(0,0,0);});if(ch.longB)ch.longB.rotation.set(0,0,0);
  ch.userData.L=null;}

// ---------- life: breathing, weight shift, head drift, hair ----------
function life(ch,t,amp=1){const s=ch.userData.seed||0;
  const br=Math.sin(t*1.7+s);ch.body.scale.y=1+0.014*br;ch.torso.position.y+=0.006*br;
  ch.head.rotation.y+=amp*(0.06*Math.sin(t*0.37+s)+0.03*Math.sin(t*0.91+2*s));
  ch.head.rotation.x+=amp*(0.03*Math.sin(t*0.53+s*1.3)+0.012*br);
  ch.head.rotation.z+=amp*0.025*Math.sin(t*0.29+s*0.7);
  ch.torso.rotation.z+=amp*0.022*Math.sin(t*0.31+s);ch.torso.position.x+=amp*0.018*Math.sin(t*0.31+s);
  ch.torso.rotation.y+=amp*0.03*Math.sin(t*0.23+s*1.7);
  ch.armL.rotation.z-=0.025*br*amp;ch.armR.rotation.z+=0.025*br*amp;ch.armL.rotation.x+=0.02*Math.sin(t*0.6+s);ch.armR.rotation.x+=0.02*Math.sin(t*0.67+s+1);
  if(ch.longB)ch.longB.rotation.x+=0.03*Math.sin(t*1.1+s);
  ch.armL.hand.fing.forEach((f,i)=>f.rotation.x+=0.12+0.05*Math.sin(t*0.8+i));ch.armR.hand.fing.forEach((f,i)=>f.rotation.x+=0.12+0.05*Math.sin(t*0.7+i+1));}
// blinks at irregular times, eyes that wander in small steps
function blinkAt(t,s){const k=Math.floor((t+s*7)/3.1),ph=(t+s*7)-k*3.1,at=0.4+hash(k,s)*2.4;return ph>at&&ph<at+0.13;}
function gaze(t,s){const k=Math.floor((t+s)*0.85);return [-0.12,0,0.1,0,0.14,-0.08][Math.floor(hash(k,s+3)*6)];}

// ---------- look at a world point (head turns, torso helps a little) ----------
const _q=new THREE.Vector3();
function lookAt(ch,p,k=1){ch.updateMatrixWorld(true);_q.copy(p);ch.worldToLocal(_q);const hy=ch.torso.position.y+1.24;
  const yaw=Math.atan2(_q.x,_q.z),pitch=Math.atan2(hy-_q.y,Math.hypot(_q.x,_q.z));
  ch.torso.rotation.y+=clamp(yaw,-1,1)*0.3*k;ch.head.rotation.y+=clamp(yaw,-1.3,1.3)*0.65*k;ch.head.rotation.x+=clamp(pitch,-0.5,0.6)*0.8*k;}

// ---------- walking along a path (points on the floor) ----------
function pathLen(P){let L=0;for(let i=1;i<P.length;i++)L+=Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]);return L;}
function pathAt(P,d){for(let i=1;i<P.length;i++){const l=Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]);if(d<=l||i===P.length-1){const u=clamp(d/l,0,1);
  return {x:lerp(P[i-1][0],P[i][0],u),z:lerp(P[i-1][1],P[i][1],u),yaw:Math.atan2(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1])};}d-=l;}}
// walk(ch,t,P,t0,speed): before t0 stands at P[0], after arrival stands at the end
function walk(ch,t,P,t0,speed=1.5,y=0){const L=pathLen(P),dur=L/speed+0.5;const u=clamp((t-t0)/dur,0,1);
  // ease: accelerate over 0.25 s, decelerate over 0.35 s
  const e=ss(u)*0.35+u*0.65;const d=L*clamp(e,0,1);const q=pathAt(P,d);ch.position.set(q.x,y,q.z);
  const yaw0=ch.userData.yaw;ch.rotation.y=q.yaw;
  const mv=Math.min(ss((t-t0)/0.3),ss((t0+dur-t)/0.35))*(t>t0&&t<t0+dur?1:0);
  const ph=d/0.62*Math.PI;const sw=Math.sin(ph)*mv;
  ch.legs[0].rotation.x=0.5*sw;ch.legs[1].rotation.x=-0.5*sw;
  ch.legs[0].knee.rotation.x=Math.max(0,-Math.sin(ph))*0.75*mv;ch.legs[1].knee.rotation.x=Math.max(0,Math.sin(ph))*0.75*mv;
  ch.torso.position.y+=Math.abs(Math.cos(ph))*0.045*mv-0.02*mv;ch.torso.rotation.x+=0.06*mv;ch.torso.rotation.y+=0.08*sw;
  ch.armL.rotation.x+=-0.4*sw;ch.armR.rotation.x+=0.4*sw;ch.head.rotation.y-=0.05*sw;
  return {moving:mv,done:u>=1,end:t0+dur,yaw:q.yaw};}
function walkDur(P,speed=1.5){return pathLen(P)/speed+0.5;}

// ---------- sitting, lying ----------
function sit(ch,k=1,seatY=0.5){ch.legs.forEach(l=>{l.rotation.x=-1.45*k;l.knee.rotation.x=1.45*k;});ch.position.y+=(seatY+0.12-0.78)*k;ch.torso.rotation.x+=-0.04*k;}
function lie(ch,k=1){ch.legs.forEach(l=>{l.rotation.x=0.02;l.knee.rotation.x=0.02;});}

// ---------- talking ----------
const _env=(L,t)=>{if(!L||t<L.s||t>L.e)return 0;return L.env[Math.floor((t-L.s)*15)]||0;};
// face for one frame: expression + blink + gaze + mouth from voice envelope
function face(ch,t,ex,L,talking){const s=ch.userData.seed||0;let e=ex.e||'open';
  if(!['happy','blink','wince','closed'].includes(e)&&blinkAt(t,s))e='blink';
  const m=talking&&L?talkMouth(_env(L,t),t,ex.m||'sm'):(ex.m||'sm');
  ch.setExpr({e,m,x:ex.x,b:ex.b,lk:ex.lk!==undefined?ex.lk:gaze(t,s)});}
let talkMouth=null;
// talking body: head nods on long or stressed words, one hand gestures on those beats
function talkBody(ch,t,L,o={}){if(!L||t<L.s-0.1||t>L.e+0.4)return;const W=L.words||[];const s=ch.userData.seed||0;
  for(let i=0;i<W.length;i++){const [a,b,w]=W[i];const strong=w.replace(/[^a-zA-Z]/g,'').length>=5||/[!?]/.test(w)||L.text.includes('*'+w.replace(/[^a-zA-Z']/g,''));
    if(!strong)continue;const k=bump(t,a-0.15,b+0.25,0.15,0.3);if(k<=0)continue;
    ch.head.rotation.x+=0.07*k*Math.sin((t-a)*9);ch.head.rotation.z+=0.03*k*(i%2?1:-1);
    if(o.hands!==false){const side=(hash(i,s)>0.5)?1:-1;if(o.free===undefined||o.free===side)addArm(ch,o.free||side,['open','palmUp','point','open'][i%4],k*0.7);}}
  const e=_env(L,t);ch.torso.rotation.x-=e*0.12;}

// ---------- camera rig ----------
const camE=u=>{u=clamp(u,0,1);return 0.72*u+0.28*ss(u);};
const wp=o=>{const v=new THREE.Vector3();o.getWorldPosition(v);return v;};
const headP=ch=>wp(ch.head);
const chestP=ch=>{const v=wp(ch.torso);v.y+=0.55*(ch.userData.sc||1);return v;};
const fwd=ch=>{const q=new THREE.Quaternion();ch.getWorldQuaternion(q);return V(0,0,1).applyQuaternion(q).setY(0).normalize();};
const rotY=(v,a)=>v.clone().applyAxisAngle(V(0,1,0),a);
// shot(type, spec, u) -> {pos, look, fov, roll, focus}
function shot(sp,u){const k=camE(u);const T=sp.type;let pos,look,fov=sp.fov||34;
  const A=sp.a, B=sp.b; const ang=sp.ang||0; const mv=sp.move||'push'; const amt=sp.amt===undefined?1:sp.amt;
  const orbit=(tgt,dir,dist,h)=>{let d=dir.clone();if(mv==='arc')d=rotY(d,(k-0.5)*0.32*amt*(sp.dirn||1));
    let dd=dist;if(mv==='push')dd=dist*(1-0.12*amt*k);if(mv==='pull')dd=dist*(1-0.12*amt*(1-k));if(mv==='static')dd=dist*(1-0.02*k);
    const p=tgt.clone().add(d.multiplyScalar(dd));p.y=tgt.y+h;return p;};
  if(T==='med'){const h=headP(A),c=chestP(A);look=h.clone().lerp(c,0.45);pos=orbit(look,rotY(fwd(A),ang),sp.d||3.1,sp.h===undefined?-0.2:sp.h);fov=sp.fov||30;}
  else if(T==='mcu'){look=headP(A).add(V(0,-0.12,0));pos=orbit(look,rotY(fwd(A),ang),sp.d||2.1,sp.h===undefined?-0.08:sp.h);fov=sp.fov||28;}
  else if(T==='low'){look=headP(A).add(V(0,-0.2,0));pos=orbit(look,rotY(fwd(A),ang),sp.d||2.8,sp.h===undefined?-1.25:sp.h);fov=sp.fov||36;}
  else if(T==='wide'){const ps=[A,B].filter(Boolean).map(c=>wp(c).add(V(0,1.15,0)));look=ps.reduce((a,b)=>a.add(b),V(0,0,0)).multiplyScalar(1/ps.length);
    if(sp.at)look=V(...sp.at);pos=orbit(look,sp.dir?V(...sp.dir).normalize():rotY(fwd(A),ang),sp.d||6.5,sp.h===undefined?0.45:sp.h);fov=sp.fov||40;}
  else if(T==='two'){const a=headP(A),b=headP(B);look=a.clone().lerp(b,0.5).add(V(0,-0.25,0));const ab=b.clone().sub(a).setY(0);const n=V(-ab.z,0,ab.x).normalize();
    if(sp.flip)n.negate();pos=orbit(look,rotY(n,ang),sp.d||Math.max(3.4,ab.length()*1.9),sp.h===undefined?-0.1:sp.h);fov=sp.fov||34;}
  else if(T==='ots'){const a=headP(A),b=headP(B);const ab=b.clone().sub(a).setY(0).normalize();const side=V(-ab.z,0,ab.x).multiplyScalar(sp.side||1);
    look=b.clone().add(V(0,-0.18,0)).lerp(a,0.12);const back=a.clone().sub(ab.clone().multiplyScalar((sp.d||1.1)*(mv==='push'?1-0.15*k:1))).add(side.multiplyScalar(0.62)).add(V(0,0.02,0));
    if(mv==='arc')back.add(side.clone().multiplyScalar((k-0.5)*0.4));pos=back;fov=sp.fov||30;}
  else if(T==='follow'){const h=headP(A),f=fwd(A);look=h.clone().add(f.clone().multiplyScalar(1.2)).add(V(0,-0.3,0));
    pos=h.clone().sub(f.clone().multiplyScalar(sp.d||3.2)).add(rotY(f,Math.PI/2).multiplyScalar(sp.side||0.8)).add(V(0,sp.h||0.5,0));fov=sp.fov||40;}
  else if(T==='lead'){const h=headP(A),f=fwd(A);look=h.clone().add(V(0,-0.25,0));pos=h.clone().add(rotY(f,ang).multiplyScalar(sp.d||2.8)).add(V(0,sp.h===undefined?-0.35:sp.h,0));fov=sp.fov||36;}
  else if(T==='top'){look=sp.at?V(...sp.at):headP(A);pos=look.clone().add(V(0.15,(sp.d||2.4)*(mv==='push'?1-0.15*k:mv==='pull'?0.85+0.15*k:1),0.35));fov=sp.fov||40;}
  else if(T==='insert'){look=sp.at.isVector3?sp.at.clone():V(...sp.at);const d=V(...(sp.dir||[0,0.3,1])).normalize();pos=orbit(look,d,sp.d||0.7,d.y*(sp.d||0.7));fov=sp.fov||32;}
  else if(T==='fixed'){pos=V(...sp.p0).lerp(V(...(sp.p1||sp.p0)),k);look=V(...sp.l0).lerp(V(...(sp.l1||sp.l0)),k);fov=lerp(sp.fov||36,sp.fov1||sp.fov||36,k);}
  if(sp.look)look=look.add(V(...sp.look));if(sp.off)pos=pos.add(V(...sp.off));
  if(mv==='pan'&&sp.pan)look=look.add(V(...sp.pan).multiplyScalar(k-0.5));
  return {pos,look,fov,roll:sp.roll||0,focus:pos.distanceTo(sp.focusOn?headP(sp.focusOn):look),ap:sp.ap};}

return {V,clamp,lerp,ss,s5,bump,hash,ARM,setArm,arms,addArm,reset,life,blinkAt,gaze,lookAt,walk,walkDur,pathLen,sit,lie,face,talkBody,
  setTalk:f=>{talkMouth=f;},shot,camE,headP,chestP,fwd,wp,rotY};}

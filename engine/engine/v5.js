// ================= v5: REDRAWN cartoon layer (20 Dec 2026) =================
// The channel's OWN characters, not a copy of any reference channel:
//  RED     the mascot: a small mapmaker in a red beret and round glasses who carries a giant red marker (he "redraws" maps)
//  toon    any historical character from the same rig: skin, clothes, hat, beard, prop, mood, poses
//  skit    a full-screen cartoon scene played on "map paper": parchment with faint graticule + a simple set
//          (kremlin, taiga, harbour, treaty, mountains, plain), characters with talking mouths driven by the real
//          voice track (P.lip), blinks, breathing, gestures, comic speech bubbles in a handwritten font
//  mascot  RED pops into a corner of the map scene to react or ask a question, with a speech bubble
//  tpin    yellow teardrop map marker that drops in, small shadow, white label beside it
// Scene fields are documented above each function. Everything is deterministic in T.
Object.assign(DRAW,{
tpin(s,T){const [a,b]=tw(s),L=life(T,a,b,.35,.3);if(!L)return;const [x,y]=at(s),k=S5((T-a)/.35),r=(s.size??26),drop=(1-k)*-70,col=s.color??'#ffc61a';
 fx.save();fx.globalAlpha=L.o;fx.fillStyle='rgba(0,0,0,.32)';fx.beginPath();fx.ellipse(x,y+2,r*.55*k,r*.2*k,0,0,7);fx.fill();
 fx.translate(x,y+drop);fx.shadowColor='rgba(0,0,0,.45)';fx.shadowBlur=10;fx.shadowOffsetY=4;fx.fillStyle=col;fx.beginPath();
 fx.moveTo(0,0);fx.bezierCurveTo(-r*.35,-r*.9,-r,-r*1.25,-r,-r*1.9);fx.arc(0,-r*1.9,r,Math.PI,0);fx.bezierCurveTo(r,-r*1.25,r*.35,-r*.9,0,0);fx.fill();
 fx.shadowColor='transparent';fx.lineWidth=2.5;fx.strokeStyle='rgba(120,80,0,.55)';fx.stroke();fx.fillStyle='#fff';fx.beginPath();fx.arc(0,-r*1.9,r*.38,0,7);fx.fill();fx.restore();
 if(s.label){const sz=s.lsize??40,left=s.side=='left'||(x+r*1.5+mw(s.label,sz,800)>1880),lx=x+(left?-r*1.5:r*1.5),ly=y-r*1.7+drop;fx.save();fx.globalAlpha=L.o*k;fx.font=`800 ${sz}px M`;fx.textBaseline='middle';fx.textAlign=left?'right':'left';
  fx.lineJoin='round';fx.lineWidth=sz*.18;fx.strokeStyle='rgba(15,18,24,.8)';fx.strokeText(s.label,lx,ly);fx.fillStyle=s.lcolor??'#fff';fx.fillText(s.label,lx,ly);fx.restore()}},

// skit {t:[a,b], bg:'kremlin'|'taiga'|'harbour'|'treaty'|'mountains'|'plain', chars:[toon spec...], lines:[{who,t0,t1,text}],
//       caption:'MOSCOW, 1330s' (small label top-left), wipe:'right'|'left'}
skit(s,T){const [a,b]=s.t;if(T<a-.01||T>b+.01)return;const u=ss((T-a)/.4),v=ss((b-T)/.35),dir=s.wipe=='left'?-1:1;
 fx.save();const w=1920*Math.min(u,v),x0=dir>0?1920-w:0;fx.beginPath();fx.rect(x0,0,w,1080);fx.clip();
 const par=(1-Math.min(u,v))*160*dir;fx.translate(par,0);
 TOON.bg(s.bg,T-a,s);
 const who=TOON.speaking(s,T);
 const chars=s.chars.map(TOON.cast);
 for(const c of chars)TOON.draw(c,T,a,who===c.id,s);
 for(const l of s.lines??[])if(T>=l.t0-.05&&T<=l.t1+.25)TOON.bubble({chars},l,T);
 if(s.caption){fx.font='700 34px M';const tw_=fx.measureText(s.caption).width;fx.fillStyle='rgba(43,33,24,.86)';TOON.rr(48,44,tw_+44,58,12);fx.fill();fx.fillStyle='#f6ecd2';fx.textBaseline='middle';fx.fillText(s.caption,70,74)}
 fx.restore();
 // the edge of the wipe: a soft shadow line so it reads as a page sliding over the map
 if(Math.min(u,v)<1){const ex=dir>0?1920-w:w;fx.save();const g=fx.createLinearGradient(ex-30*dir,0,ex,0);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,.35)');fx.fillStyle=g;fx.fillRect(Math.min(ex,ex-30*dir),0,30,1080);fx.restore()}},

// mascot {t:[a,b], corner:'left'|'right', k:1, pose:'wave'|'point'|'shrug'|'shock'|'marker', text:'Wait. That is ONE country?',
//         speak:[t0,t1] (mouth follows the voice track then), poses:[[t,pose],...] (pose changes over time, no re-entry)}
mascot(s,T){const [a,b]=s.t;if(T<a||T>b)return;const inn=back((T-a)/.55),out=ss((T-b+.4)/.4),left=s.corner!='right',k=s.k??.95;
 const x=left?250:1670,y=1080+40+(1-inn)*520+out*560;
 const c=TOON.cast({id:'RED',x,y,k,flip:!left,pose:s.poses?(s.poses.filter(p=>p[0]<=T).pop()||s.poses[0])[1]:(s.pose??'wave'),mood:s.mood??'happy'});
 fx.save();fx.globalAlpha=1;
 // soft dark halo so he reads over any map
 const g=fx.createRadialGradient(x,y-260*k,40,x,y-260*k,420*k);g.addColorStop(0,'rgba(0,0,0,.28)');g.addColorStop(1,'rgba(0,0,0,0)');fx.fillStyle=g;fx.fillRect(x-460*k,y-720*k,920*k,720*k);
 const talking=s.speak&&T>=s.speak[0]&&T<=s.speak[1];
 TOON.draw(c,T,a,talking,{lines:[]});
 if(s.text&&T>a+.35&&T<b-.2){TOON.bubble({chars:[c]},{who:'RED',t0:a+.35,t1:b-.2,text:s.text},T)}
 fx.restore()},
});

// ---------------- the cartoon rig ----------------
const TOON=(()=>{
 const INK='#2b2118';
 const rr=(x,y,w,h,r)=>{fx.beginPath();fx.moveTo(x+r,y);fx.arcTo(x+w,y,x+w,y+h,r);fx.arcTo(x+w,y+h,x,y+h,r);fx.arcTo(x,y+h,x,y,r);fx.arcTo(x,y,x+w,y,r);fx.closePath()};
 const fo=(fill,lw=5)=>{fx.fillStyle=fill;fx.fill();fx.lineWidth=lw;fx.strokeStyle=INK;fx.lineJoin='round';fx.stroke()};
 const circ=(x,y,r)=>{fx.beginPath();fx.arc(x,y,r,0,Math.PI*2)};
 const hsh=str=>{let h=7;for(const ch of str)h=(h*31+ch.charCodeAt(0))%9973;return h};
 // mouth openness 0..1 from the real voice (P.lip: {fps, v:[0..9]}), so lips move with the words
 const lipAt=T=>{const L=P.lip;if(!L)return .5+.5*Math.sin(T*21)*Math.sin(T*7.3);const i=Math.round(T*L.fps);return (L.v[i]??0)/9};
 const speaking=(s,T)=>{for(const l of s.lines??[])if(T>=l.t0&&T<=l.t1)return l.who;return null};
 const RED=Object.freeze({skin:'#f3c6a0',body:'#1f3b63',body2:'#e8dcc0',legs:'#3a2c22',hat:'beret',hatCol:'#d62f2a',hair:'#5a3a22',glasses:true,prop:'marker',scarf:'#d62f2a'});
 // ---- the cast: every recurring character's look is fixed HERE and only here ----
 // A scene names a character by id and may set only: x, y, k, flip, mood, pose, poses, enter, at.
 // Colours, clothes, hat, hair, beard and prop always come from this table, so a character looks
 // the same in every scene and every video. New characters are added here, never inside a project.
 // voice = the Kokoro voice the character always speaks with.
 const CAST=Object.freeze({
  RED:     Object.assign({voice:'am_puck'},RED),
  IVAN:    {voice:'bm_george', skin:'#f0c39c',body:'#a82a2a',body2:'#e0b23c',legs:'#3a2c22',robe:true,belt:'#e0b23c',hat:'fur_crown',hatCol:'#e0b23c',hair:'#6b4426',beard:'full',beardCol:'#6b4426',prop:'bag'},
  BOYAR:   {voice:'bm_lewis',  skin:'#efc29a',body:'#6a3c8c',body2:'#e0b23c',legs:'#2e2420',hat:'boyar',hatCol:'#4a3226',hair:'#3a2a20',beard:'full',beardCol:'#3a2a20'},
  COSSACK: {voice:'am_michael',skin:'#e9b88f',body:'#2f5a3c',body2:'#d8c49a',legs:'#2a2a2a',belt:'#a82a2a',hat:'papakha',hatCol:'#2b2118',hair:'#2b2118',moustache:true,prop:'spear'},
  HUNTER:  {voice:'am_echo',   skin:'#d9a478',body:'#8a6a48',body2:'#e8dcc0',legs:'#5a4630',robe:true,hat:'hood',hatCol:'#8a6a48',hair:'#1f1a16',prop:'sable'},
  PETER:   {voice:'bm_fable',  skin:'#f1c6a0',body:'#2e5e3a',body2:'#c9a24a',legs:'#2a2a2a',belt:'#a82a2a',hat:'tricorn',hatCol:'#1f1a16',hair:'#3a2a20',moustache:true,prop:'telescope'},
  ADMIRAL: {voice:'bm_daniel', skin:'#f0c39c',body:'#1d2f52',body2:'#e0b23c',legs:'#f1ece0',hat:'bicorne',hatCol:'#1f1a16',hair:'#cfcac0',beard:'mutton',beardCol:'#cfcac0'},
  STOECKL: {voice:'bm_george', skin:'#f0c6a2',body:'#26262b',body2:'#f4f0e6',legs:'#26262b',hat:'tophat',hatCol:'#1d1d22',hair:'#7a6a5a',beard:'mutton',beardCol:'#7a6a5a',prop:'scroll'},
  SEWARD:  {voice:'am_adam',   skin:'#f2c9a6',body:'#4a4038',body2:'#f4f0e6',legs:'#3a332c',hair:'#d8d2c6',prop:'paper'},
  BRIT:    {voice:'bm_lewis',  skin:'#f4cdb0',body:'#b8322c',body2:'#f1ece0',legs:'#f1ece0',belt:'#f1ece0',hat:'pith',hatCol:'#efe6d0',hair:'#b07a44',moustache:true,prop:'telescope'},
  RUSS:    {voice:'am_onyx',   skin:'#efc29a',body:'#efece4',body2:'#c9a24a',legs:'#2a2a2a',belt:'#c9a24a',hat:'cap',hatCol:'#1f1a16',hair:'#3a2a20',beard:'full',beardCol:'#3a2a20'},
  MONGOL:  {voice:'am_onyx',   skin:'#d9a478',body:'#7a2e22',body2:'#e0b23c',legs:'#3a2c22',robe:true,belt:'#e0b23c',hat:'papakha',hatCol:'#5a3a22',hair:'#1f1a16',moustache:true,prop:'spear'},
  KHAN:    {voice:'bm_george', skin:'#d9a478',body:'#1f4e7a',body2:'#e0b23c',legs:'#2a2a2a',robe:true,belt:'#e0b23c',hat:'papakha',hatCol:'#c9a24a',hair:'#1f1a16',moustache:true},
  // Kaliningrad video (21 Dec 2026)
  KNIGHT:  {voice:'bm_george', skin:'#f0c39c',body:'#f1ece0',body2:'#1f1a16',legs:'#6f7378',robe:true,belt:'#1f1a16',hat:'helmet',hatCol:'#9aa0a6',hair:'#6b4426',beard:'full',beardCol:'#6b4426',prop:'spear'},
  MONK:    {voice:'bm_lewis',  skin:'#efc29a',body:'#7a5a3a',body2:'#e8dcc0',legs:'#5a4630',robe:true,belt:'#e8dcc0',hat:'hood',hatCol:'#7a5a3a',hair:'#3a2a20',prop:'scroll'},
  FRED:    {voice:'bm_daniel', skin:'#f2c9a6',body:'#a82a2a',body2:'#f4f0e6',legs:'#f1ece0',robe:true,belt:'#e0b23c',hat:'crown',hatCol:'#e0b23c',hair:'#4a3226',moustache:true},
  CLERK:   {voice:'am_michael',skin:'#f0c6a2',body:'#1d2f52',body2:'#f4f0e6',legs:'#26262b',hat:'tricorn',hatCol:'#1f1a16',hair:'#e8e2d6',prop:'quill'},
  KANT:    {voice:'bm_fable',  skin:'#f2cdb0',body:'#6b5a44',body2:'#f4f0e6',legs:'#3a332c',hat:'tricorn',hatCol:'#26262b',hair:'#ece8df',prop:'quill'},
  OFFICER: {voice:'am_onyx',   skin:'#efc29a',body:'#2e5e3a',body2:'#a82a2a',legs:'#f1ece0',belt:'#e0b23c',hat:'tricorn',hatCol:'#1f1a16',hair:'#ece8df',moustache:true,prop:'scroll'},
  COMRADE: {voice:'am_onyx',   skin:'#efc29a',body:'#5a6148',body2:'#a82a2a',legs:'#3a3d30',belt:'#3a2c22',hat:'cap',hatCol:'#4a5040',hair:'#2b2118',prop:'scroll'},
  BOSS:    {voice:'bm_george', skin:'#f0c39c',body:'#6e6e72',body2:'#f4f0e6',legs:'#4a4a4e',hat:'cap',hatCol:'#3a3a3e',hair:'#9a948a',moustache:true,prop:'scroll'},
  GUARD:   {voice:'am_echo',   skin:'#e9b88f',body:'#3f5a3a',body2:'#e0b23c',legs:'#2e3a2a',belt:'#1f1a16',hat:'cap',hatCol:'#2e3a2a',hair:'#3a2a20',prop:'scroll'},
  TRAVELLER:{voice:'am_adam',  skin:'#f1c6a0',body:'#2f6fa8',body2:'#e8dcc0',legs:'#2a2f3a',hair:'#6b4426',prop:'bag'},
 });
 const SCENE_KEYS=['id','x','y','k','flip','mood','pose','poses','enter','at'];
 // build the character a scene asked for: the cast look plus the scene's placement/acting only
 function cast(c0){const base=CAST[c0.id];if(!base){if(typeof console!=='undefined')console.warn('not in CAST: '+c0.id);return c0}
  const c=Object.assign({},base);for(const k of SCENE_KEYS)if(c0[k]!==undefined)c[k]=c0[k];return c}
 // pose -> [left arm angle, right arm angle] in radians from straight down (positive = forward/up toward facing side)
 const POSES={none:[.18,.18],wave:[.2,2.6],point:[.25,1.75],shrug:[1.15,1.15],raise:[.2,2.9],hold:[.2,1.0],shock:[2.5,2.5],marker:[.2,1.25],arms:[.7,.7],write:[.2,1.4]};
 function poseAt(c,T,a){let p=c.pose??'hold';for(const e of c.poses??[])if(T>=e.t)p=e.pose;return POSES[p]??POSES.none}
 function hat(c,R){const h=c.hat,col=c.hatCol??'#6b3a2a';fx.save();
  if(h=='beret'){fx.beginPath();fx.ellipse(-R*.12,-R*.78,R*1.05,R*.42,-.12,0,Math.PI*2);fo(col);circ(-R*.05,-R*1.18,R*.1);fo(col,4)}
  else if(h=='crown'){fx.beginPath();fx.moveTo(-R*.8,-R*.55);fx.lineTo(-R*.85,-R*1.35);fx.lineTo(-R*.42,-R*.95);fx.lineTo(0,-R*1.5);fx.lineTo(R*.42,-R*.95);fx.lineTo(R*.85,-R*1.35);fx.lineTo(R*.8,-R*.55);fx.closePath();fo('#f2c230');circ(0,-R*1.05,R*.13);fo('#d62f2a',3)}
  else if(h=='cap_of_monomakh'||h=='fur_crown'){fx.beginPath();fx.ellipse(0,-R*.62,R*.95,R*.3,0,0,Math.PI*2);fo('#5a3d2b');fx.beginPath();fx.moveTo(-R*.78,-R*.7);fx.quadraticCurveTo(0,-R*1.75,R*.78,-R*.7);fx.closePath();fo('#e0b43a');fx.beginPath();fx.moveTo(0,-R*1.45);fx.lineTo(0,-R*1.8);fx.moveTo(-R*.14,-R*1.66);fx.lineTo(R*.14,-R*1.66);fx.lineWidth=6;fx.strokeStyle=INK;fx.stroke()}
  else if(h=='boyar'){rr(-R*.72,-R*1.75,R*1.44,R*1.15,R*.25);fo('#4a3426');fx.beginPath();fx.ellipse(0,-R*.62,R*.95,R*.22,0,0,Math.PI*2);fo('#6b4b36')}
  else if(h=='ushanka'||h=='papakha'){rr(-R*.9,-R*1.3,R*1.8,R*.75,R*.3);fo(h=='papakha'?'#2c2c2c':'#6b4b36');if(h=='ushanka'){rr(-R*1.02,-R*.7,R*.4,R*.75,R*.15);fo('#6b4b36');rr(R*.62,-R*.7,R*.4,R*.75,R*.15);fo('#6b4b36')}}
  else if(h=='hood'){fx.beginPath();fx.arc(0,-R*.05,R*1.22,Math.PI*1.02,Math.PI*1.98);fx.lineTo(R*1.18,R*.4);fx.lineTo(R*.95,R*.4);fx.arc(0,-R*.05,R*.98,Math.PI*1.98,Math.PI*1.02,true);fx.lineTo(-R*1.18,R*.4);fx.closePath();fo('#8a6a4a');fx.lineWidth=R*.12;fx.strokeStyle='#e9e0cf';fx.setLineDash([R*.08,R*.08]);fx.beginPath();fx.arc(0,-R*.05,R*1.1,Math.PI*1.05,Math.PI*1.95);fx.stroke();fx.setLineDash([])}
  else if(h=='tricorn'){fx.beginPath();fx.moveTo(-R*1.15,-R*.62);fx.quadraticCurveTo(0,-R*1.75,R*1.15,-R*.62);fx.quadraticCurveTo(0,-R*.85,-R*1.15,-R*.62);fo('#1d1d22');fx.beginPath();fx.moveTo(-R*1.0,-R*.68);fx.quadraticCurveTo(0,-R*1.55,R*1.0,-R*.68);fx.lineWidth=4;fx.strokeStyle='#d8b54a';fx.stroke()}
  else if(h=='bicorne'){fx.beginPath();fx.moveTo(-R*1.35,-R*.7);fx.quadraticCurveTo(0,-R*1.9,R*1.35,-R*.7);fx.quadraticCurveTo(0,-R*.95,-R*1.35,-R*.7);fo('#1d1d22');circ(0,-R*1.08,R*.14);fo('#d62f2a',3)}
  else if(h=='tophat'){rr(-R*.62,-R*1.95,R*1.24,R*1.25,R*.08);fo('#1d1d22');fx.beginPath();fx.ellipse(0,-R*.68,R*1.0,R*.2,0,0,Math.PI*2);fo('#1d1d22');fx.fillStyle='#7a2a2a';fx.fillRect(-R*.6,-R*.95,R*1.2,R*.16)}
  else if(h=='pith'){fx.beginPath();fx.ellipse(0,-R*.62,R*1.25,R*.26,0,0,Math.PI*2);fo('#e9dcb8');fx.beginPath();fx.arc(0,-R*.68,R*.82,Math.PI,0);fx.closePath();fo('#e9dcb8');fx.fillStyle='#9c7c4c';fx.fillRect(-R*.8,-R*.78,R*1.6,R*.1)}
  else if(h=='cap'){fx.beginPath();fx.ellipse(0,-R*.9,R*.95,R*.38,0,0,Math.PI*2);fo('#3b4b2e');rr(-R*.75,-R*.85,R*1.5,R*.32,R*.1);fo('#3b4b2e');fx.beginPath();fx.ellipse(R*.25,-R*.52,R*.6,R*.14,0,0,Math.PI);fo('#1d1d22',4);circ(0,-R*.72,R*.1);fo('#d62f2a',3)}
  else if(h=='helmet'){fx.beginPath();fx.arc(0,-R*.35,R*1.0,Math.PI,0);fx.lineTo(R*.15,-R*1.6);fx.closePath();fo('#9aa3ad')}
  fx.restore()}
 function beard(c,R){if(!c.beard)return;const col=c.beardCol??c.hair??'#5a3a22';fx.beginPath();
  if(c.beard=='full'){fx.moveTo(-R*.82,R*.05);fx.quadraticCurveTo(-R*.8,R*1.55,0,R*1.65);fx.quadraticCurveTo(R*.8,R*1.55,R*.82,R*.05);fx.quadraticCurveTo(R*.4,R*.55,0,R*.5);fx.quadraticCurveTo(-R*.4,R*.55,-R*.82,R*.05)}
  else if(c.beard=='goatee'){fx.moveTo(-R*.28,R*.6);fx.quadraticCurveTo(0,R*1.25,R*.28,R*.6);fx.closePath()}
  else if(c.beard=='mutton'){fx.moveTo(-R*.95,-R*.1);fx.quadraticCurveTo(-R*.95,R*.85,-R*.35,R*.75);fx.lineTo(-R*.55,R*.1);fx.closePath();fx.moveTo(R*.95,-R*.1);fx.quadraticCurveTo(R*.95,R*.85,R*.35,R*.75);fx.lineTo(R*.55,R*.1);fx.closePath()}
  fo(col,4)}
 function face(c,T,talking,R){const mood=c.mood??'happy',h=hsh(c.id??'x');
  // eyes + blink (each character on its own rhythm)
  const bp=3.1+(h%9)*.21,bt=(T+h*.37)%bp,blink=bt<.12?1-Math.abs(bt-.06)/.06:0,ey=-R*.12,ex=R*.36;
  const look=c.flip?-1:1;
  for(const sx of [-1,1]){fx.save();fx.translate(sx*ex+look*R*.05,ey);fx.scale(1,1-blink*.92);circ(0,0,R*.11);fx.fillStyle=INK;fx.fill();circ(R*.035,-R*.04,R*.035);fx.fillStyle='#fff';fx.fill();fx.restore()}
  if(c.glasses){fx.lineWidth=5;fx.strokeStyle=INK;for(const sx of [-1,1]){circ(sx*ex,ey,R*.27);fx.stroke()}fx.beginPath();fx.moveTo(-ex+R*.27,ey);fx.lineTo(ex-R*.27,ey);fx.stroke()}
  // brows by mood
  const bro={happy:[.05,-.05],smug:[.18,-.18],angry:[-.35,.35],shock:[.25,-.25],sad:[.35,-.35],sly:[-.15,.3]}[mood]??[0,0];
  fx.lineWidth=R*.09;fx.lineCap='round';fx.strokeStyle=c.browCol??INK;const by=ey-R*(c.glasses?.4:.3)-(mood=='shock'?R*.1:0);
  for(const sx of [-1,1]){const tilt=sx<0?bro[0]:bro[1];fx.beginPath();fx.moveTo(sx*ex-R*.18,by+tilt*R*.25*-sx);fx.lineTo(sx*ex+R*.18,by-tilt*R*.25*-sx);fx.stroke()}
  if(c.moustache){fx.beginPath();fx.moveTo(-R*.42,R*.38);fx.quadraticCurveTo(-R*.2,R*.18,0,R*.3);fx.quadraticCurveTo(R*.2,R*.18,R*.42,R*.38);fx.quadraticCurveTo(R*.2,R*.36,0,R*.36);fx.quadraticCurveTo(-R*.2,R*.36,-R*.42,R*.38);fo(c.beardCol??c.hair??INK,3)}
  // mouth: voice-driven when talking, otherwise the mood's resting shape
  const my=R*.48;let open=talking?Math.max(.08,lipAt(T)):0;
  if(open>.05){const w=R*(.26+.1*open),hgt=R*(.08+.34*open);fx.beginPath();fx.ellipse(0,my,w,hgt,0,0,Math.PI*2);fx.fillStyle='#5b1f1f';fx.fill();fx.lineWidth=4;fx.strokeStyle=INK;fx.stroke();
   fx.save();fx.clip();fx.beginPath();fx.ellipse(0,my+hgt*.9,w*.7,hgt*.55,0,0,Math.PI*2);fx.fillStyle='#e07a74';fx.fill();fx.restore()}
  else{fx.beginPath();fx.lineWidth=5;fx.strokeStyle=INK;
   if(mood=='shock'){circ(0,my,R*.12);fx.fillStyle='#5b1f1f';fx.fill();fx.stroke()}
   else if(mood=='angry'||mood=='sad'){fx.moveTo(-R*.22,my+R*.06);fx.quadraticCurveTo(0,my-R*.1,R*.22,my+R*.06);fx.stroke()}
   else if(mood=='smug'||mood=='sly'){fx.moveTo(-R*.2,my);fx.quadraticCurveTo(R*.05,my+R*.12,R*.26,my-R*.08);fx.stroke()}
   else{fx.moveTo(-R*.24,my-R*.02);fx.quadraticCurveTo(0,my+R*.18,R*.24,my-R*.02);fx.stroke()}}
  // cheeks
  fx.globalAlpha*=.35;for(const sx of [-1,1]){circ(sx*R*.55,R*.28,R*.13);fx.fillStyle='#e0605a';fx.fill()}fx.globalAlpha/=.35}
 function arm(sx,ang,len,col,hand,R){fx.save();fx.rotate(-sx*ang);fx.lineCap='round';fx.lineWidth=R*.34+8;fx.strokeStyle=INK;fx.beginPath();fx.moveTo(0,0);fx.lineTo(0,len);fx.stroke();fx.lineWidth=R*.34;fx.strokeStyle=col;fx.stroke();
  circ(0,len+R*.06,R*.17);fo(hand,4);fx.restore()}
 function prop(c,R,len){const p=c.prop;if(!p)return;fx.save();fx.translate(0,len+R*.06);
  if(p=='marker'){fx.rotate(-.35);rr(-R*.16,-R*1.15,R*.32,R*1.3,R*.12);fo('#d62f2a');rr(-R*.17,-R*1.32,R*.34,R*.3,R*.08);fo('#f4efe4');fx.beginPath();fx.moveTo(-R*.1,R*.15);fx.lineTo(0,R*.42);fx.lineTo(R*.1,R*.15);fx.closePath();fo('#8f1d1a',3)}
  else if(p=='spear'){fx.lineWidth=9;fx.strokeStyle=INK;fx.beginPath();fx.moveTo(0,R*2.2);fx.lineTo(0,-R*3.2);fx.stroke();fx.lineWidth=5;fx.strokeStyle='#8a5a33';fx.stroke();fx.beginPath();fx.moveTo(0,-R*3.75);fx.lineTo(R*.18,-R*3.15);fx.lineTo(-R*.18,-R*3.15);fx.closePath();fo('#c9d0d6',4)}
  else if(p=='bag'){fx.beginPath();fx.moveTo(-R*.15,R*.05);fx.quadraticCurveTo(-R*.75,R*.4,-R*.55,R*1.05);fx.quadraticCurveTo(0,R*1.25,R*.55,R*1.05);fx.quadraticCurveTo(R*.75,R*.4,R*.15,R*.05);fx.closePath();fo('#b8893a');fx.font=`900 ${R*.55}px M`;fx.textAlign='center';fx.save();fx.translate(0,R*.68);const m_=fx.getTransform(),sc_=Math.hypot(m_.a,m_.b);fx.setTransform(sc_,0,0,sc_,m_.e,m_.f);fx.textBaseline='middle';fx.fillStyle=INK;fx.fillText('₽',0,0);fx.restore()}
  else if(p=='sable'){fx.beginPath();fx.ellipse(R*.35,R*.25,R*.75,R*.22,.2,0,Math.PI*2);fo('#3d2a1f');circ(R*1.05,R*.4,R*.16);fo('#3d2a1f',3)}
  else if(p=='scroll'){fx.rotate(-.2);rr(-R*.18,-R*.2,R*.95,R*.62,R*.08);fo('#f3e7c8');fx.lineWidth=3;fx.strokeStyle='rgba(43,33,24,.5)';for(let i=0;i<3;i++){fx.beginPath();fx.moveTo(-R*.05,-R*.05+i*R*.15);fx.lineTo(R*.65,-R*.05+i*R*.15);fx.stroke()}}
  else if(p=='telescope'){fx.rotate(-1.25);rr(-R*.12,-R*1.5,R*.24,R*1.6,R*.06);fo('#b8893a');rr(-R*.16,-R*1.75,R*.32,R*.35,R*.06);fo('#6b4b36')}
  else if(p=='quill'){fx.rotate(-.5);fx.beginPath();fx.moveTo(0,R*.2);fx.quadraticCurveTo(R*.35,-R*.6,R*.05,-R*1.1);fx.quadraticCurveTo(-R*.2,-R*.5,0,R*.2);fo('#f4efe4',3)}
  else if(p=='paper'){fx.rotate(.1);rr(-R*.5,-R*.75,R*.8,R*1.0,R*.04);fo('#fbf6ea');fx.fillStyle='#d62f2a';fx.font=`900 ${R*.32}px M`;fx.textAlign='center';fx.fillText('$7.2M',-R*.1,-R*.2)}
  fx.restore()}
 // c: {id,x,y (feet),k,flip, skin,body,body2,legs,hat,hatCol,hair,beard,beardCol,glasses,moustache,prop,mood,pose,poses:[{t,pose}],
 //     enter:'left'|'right'|'pop'|'none', at:time it enters (abs), robe:true (long coat to the feet), scarf}
 function draw(c,T,a,talking,s){const k=c.k??1,R=64*k;const ent=c.enter??'pop',t0=c.at??a;let x=c.x,y=c.y,sc=1,al=1;
  if(T<t0)return;const e=clamp((T-t0)/.45);
  if(ent=='left')x=c.x-(1-S5(e))*1300;else if(ent=='right')x=c.x+(1-S5(e))*1300;else if(ent=='pop'){sc=back(e);}
  const hopping=(ent=='left'||ent=='right')&&e<1?Math.abs(Math.sin(T*16))*18*k:0;
  const br=Math.sin((T+hsh(c.id??'')*.1)*2.4)*.012,bob=talking?Math.sin(T*9)*3*k:0;
  fx.save();fx.translate(x,y-hopping);fx.scale((c.flip?-1:1)*sc,sc);fx.globalAlpha*=al;
  // shadow
  fx.fillStyle='rgba(0,0,0,.18)';fx.beginPath();fx.ellipse(0,0,R*1.25,R*.22,0,0,Math.PI*2);fx.fill();
  const legL=R*1.5,bodyH=R*2.3,bodyW=R*1.55,hipY=-legL,shY=hipY-bodyH;
  // legs + shoes
  fx.lineCap='round';for(const sx of [-1,1]){fx.lineWidth=R*.38+8;fx.strokeStyle=INK;fx.beginPath();fx.moveTo(sx*R*.36,hipY);fx.lineTo(sx*R*.38,-R*.2);fx.stroke();fx.lineWidth=R*.38;fx.strokeStyle=c.legs??'#3a2c22';fx.stroke();
   fx.beginPath();fx.ellipse(sx*R*.42+R*.1,-R*.12,R*.34,R*.17,0,0,Math.PI*2);fo('#2b2118',3)}
  // body (coat): a rounded trapezoid, breathing
  fx.save();fx.translate(0,hipY);fx.scale(1,1+br);fx.translate(0,-hipY);
  fx.beginPath();const robe=c.robe?legL*.85:0;fx.moveTo(-bodyW*.42,shY+R*.1);fx.quadraticCurveTo(-bodyW*.62,hipY,-bodyW*.56,hipY+robe+R*.15);fx.lineTo(bodyW*.56,hipY+robe+R*.15);fx.quadraticCurveTo(bodyW*.62,hipY,bodyW*.42,shY+R*.1);fx.quadraticCurveTo(0,shY-R*.15,-bodyW*.42,shY+R*.1);fo(c.body??'#1f3b63');
  // trim / belt / buttons
  fx.fillStyle=c.body2??'#e8dcc0';fx.fillRect(-R*.08,shY+R*.25,R*.16,bodyH+robe-R*.2);fx.lineWidth=3;fx.strokeStyle=INK;fx.strokeRect(-R*.08,shY+R*.25,R*.16,bodyH+robe-R*.2);
  if(c.belt){fx.fillStyle=c.belt;fx.fillRect(-bodyW*.56,hipY-R*.35,bodyW*1.12,R*.22)}
  if(c.scarf){fx.beginPath();fx.ellipse(0,shY+R*.12,R*.6,R*.2,0,0,Math.PI*2);fo(c.scarf,4);rr(R*.12,shY+R*.12,R*.24,R*.8,R*.08);fo(c.scarf,4)}
  fx.restore();
  // arms (behind-arm first), props in the right hand
  const [aL,aR]=poseAt(c,T,a),wave=(c.pose=='wave'||poseAt(c,T,a)===POSES.wave)?Math.sin(T*8)*.25:0,armLen=R*1.75;
  fx.save();fx.translate(-bodyW*.42,shY+R*.35);arm(-1,aL,armLen,c.body??'#1f3b63',c.skin??'#f3c6a0',R);fx.restore();
  // head
  fx.save();fx.translate(0,shY-R*.72+bob);
  if(c.hair&&c.hat!='hood'){fx.beginPath();fx.ellipse(0,-R*.15,R*1.02,R*.98,0,Math.PI*.95,Math.PI*2.05);fo(c.hair,4)}
  circ(0,0,R);fo(c.skin??'#f3c6a0');
  // ear
  fx.beginPath();fx.ellipse(-R*.97,R*.05,R*.16,R*.22,0,0,Math.PI*2);fo(c.skin??'#f3c6a0',4);
  beard(c,R);face(c,T,talking,R);hat(c,R);
  fx.restore();
  fx.save();fx.translate(bodyW*.42,shY+R*.35);fx.save();fx.rotate(wave);arm(1,aR,armLen,c.body??'#1f3b63',c.skin??'#f3c6a0',R);fx.rotate(-aR);prop(c,R,armLen);fx.restore();fx.restore();
  fx.restore()}
 // speech bubble above the speaker, handwritten font, words appear as they are spoken
 function bubble(s,l,T){const c=(s.chars??[]).find(q=>q.id===l.who);if(!c)return;const k=c.k??1,R=64*k;
  const txt=l.text.replace(/\[pause [\d.]+\]/g,'').replace(/\s+/g,' ').trim(),dur=Math.max(.3,l.t1-l.t0),p=clamp((T-l.t0)/(dur*.92));
  const words=txt.split(' '),nshow=Math.max(1,Math.ceil(words.length*p));
  const fs=s.fs??52;fx.save();fx.font=`700 ${fs}px H`;
  // wrap to ~ 520 px
  const lines=[];let cur='';for(const w of words){const t=cur?cur+' '+w:w;if(fx.measureText(t).width>560&&cur){lines.push(cur);cur=w}else cur=t}lines.push(cur);
  const W_=Math.max(...lines.map(q=>fx.measureText(q).width))+64,H_=lines.length*fs*1.1+40;
  const HATH={boyar:1.1,tophat:1.2,papakha:.8,crown:.7,fur_crown:.75,cap_of_monomakh:.75,bicorne:.6,tricorn:.45,helmet:.55,ushanka:.5,hood:.3,pith:.45,cap:.3,beret:.3},headY=c.y-R*1.5-R*2.3-R*.72-R*(HATH[c.hat]??0),bx=Math.min(1920-W_-30,Math.max(30,c.x-W_/2+(c.flip?-60:60))),by=Math.max(24,headY-R*1.35-H_);
  const pop=back(clamp((T-l.t0+.05)/.25)),fade=1-ss((T-l.t1)/.25);fx.globalAlpha*=fade;
  fx.translate(bx+W_/2,by+H_);fx.scale(pop,pop);fx.translate(-(bx+W_/2),-(by+H_));
  fx.shadowColor='rgba(0,0,0,.25)';fx.shadowBlur=14;fx.shadowOffsetY=6;rr(bx,by,W_,H_,26);fx.fillStyle='#fffdf6';fx.fill();fx.shadowColor='transparent';fx.lineWidth=5;fx.strokeStyle=INK;fx.stroke();
  const tx=Math.min(Math.max(c.x,bx+50),bx+W_-50);fx.beginPath();fx.moveTo(tx-22,by+H_-3);fx.lineTo(tx+(c.x-tx)*.4,by+H_+38);fx.lineTo(tx+20,by+H_-3);fx.fillStyle='#fffdf6';fx.fill();fx.stroke();fx.fillRect(tx-19,by+H_-8,37,8);
  fx.fillStyle=INK;fx.textBaseline='top';let shown=0;
  lines.forEach((q,i)=>{const ws=q.split(' ');let xx=bx+32;for(const w of ws){fx.globalAlpha=(shown<nshow?1:.22)*fade;fx.fillStyle=/[A-Z]{3,}/.test(w)?'#c62a24':INK;fx.fillText(w,xx,by+20+i*fs*1.1);xx+=fx.measureText(w+' ').width;shown++}});
  fx.restore()}
 // ---- backgrounds: always "map paper" first, then a simple set ----
 const PAPER=(()=>{const c=document.createElement('canvas');c.width=1920;c.height=1080;const g=c.getContext('2d');
  const gr=g.createRadialGradient(960,480,200,960,540,1200);gr.addColorStop(0,'#f3e8cc');gr.addColorStop(1,'#d9c79f');g.fillStyle=gr;g.fillRect(0,0,1920,1080);
  g.strokeStyle='rgba(120,90,50,.13)';g.lineWidth=2;for(let x=0;x<=1920;x+=160){g.beginPath();g.moveTo(x,0);g.lineTo(x,1080);g.stroke()}for(let y=0;y<=1080;y+=160){g.beginPath();g.moveTo(0,y);g.lineTo(1920,y);g.stroke()}
  // faint coastlines doodle
  g.strokeStyle='rgba(120,90,50,.16)';g.lineWidth=3;let sd=3;const r=()=>(sd=(sd*16807)%2147483647)/2147483647;for(let i=0;i<6;i++){g.beginPath();let x=r()*1920,y=r()*1080;g.moveTo(x,y);for(let j=0;j<40;j++){x+=(r()-.5)*90;y+=(r()-.5)*60;g.lineTo(x,y)}g.stroke()}
  if(typeof GRAIN!=='undefined'){g.globalAlpha=.25;g.fillStyle=g.createPattern(GRAIN,'repeat');g.fillRect(0,0,1920,1080)}return c})();
 function ground(col,y=860){fx.beginPath();fx.moveTo(0,y);for(let x=0;x<=1920;x+=60)fx.lineTo(x,y+Math.sin(x*.004)*14);fx.lineTo(1920,1080);fx.lineTo(0,1080);fx.closePath();fx.fillStyle=col;fx.fill();fx.lineWidth=5;fx.strokeStyle=INK;fx.stroke()}
 function fir(x,y,h,col='#2f5a3c',snow){fx.beginPath();fx.moveTo(x,y-h);fx.lineTo(x-h*.32,y-h*.2);fx.lineTo(x+h*.32,y-h*.2);fx.closePath();fo(col,4);fx.beginPath();fx.moveTo(x,y-h*.7);fx.lineTo(x-h*.4,y);fx.lineTo(x+h*.4,y);fx.closePath();fo(col,4);if(snow){fx.beginPath();fx.moveTo(x,y-h);fx.lineTo(x-h*.12,y-h*.72);fx.lineTo(x+h*.12,y-h*.72);fx.closePath();fo('#ffffff',3)}}
 function cloud(x,y,s){fx.save();fx.globalAlpha*=.9;for(const [dx,dy,r] of [[0,0,40],[45,-15,50],[95,0,38],[50,15,40]]){circ(x+dx*s,y+dy*s,r*s);fx.fillStyle='#fffdf6';fx.fill()}fx.restore()}
 function bg(kind,t,s){fx.drawImage(PAPER,0,0);const drift=t*6;
  if(kind=='kremlin'){cloud(300-drift,180,1.3);cloud(1350-drift*.7,140,1);
   // onion domes behind the wall
   for(const [x,h,col] of [[700,330,'#e0b43a'],[960,420,'#3f7f5a'],[1220,330,'#c94b3c']]){fx.fillStyle='#efe6d2';rr(x-55,860-h,110,h,8);fo('#efe6d2');fx.beginPath();fx.moveTo(x,860-h-150);fx.bezierCurveTo(x+110,860-h-60,x+80,860-h+10,x,860-h+5);fx.bezierCurveTo(x-80,860-h+10,x-110,860-h-60,x,860-h-150);fo(col);fx.lineWidth=6;fx.beginPath();fx.moveTo(x,860-h-150);fx.lineTo(x,860-h-195);fx.stroke()}
   ground('#9fae6e');fx.fillStyle='#b5463b';rr(0,640,1920,240,0);fo('#b5463b');for(let x=0;x<1920;x+=96){rr(x+8,598,58,50,4);fo('#b5463b',4)}
   fx.strokeStyle='rgba(43,33,24,.35)';fx.lineWidth=2;for(let y=665;y<880;y+=34)for(let x=(y%68?0:40);x<1920;x+=80){fx.strokeRect(x,y,80,34)}
   ground('#9fae6e',880)}
  else if(kind=='taiga'){fx.fillStyle='rgba(200,220,235,.55)';fx.fillRect(0,0,1920,860);cloud(420-drift,170,1.2);
   for(let i=0;i<14;i++){const x=(i*157+60)%1920,h=230+((i*73)%120);fir(x,820,h,'#2f5a3c',true)}
   ground('#f4f6f8',840);
   // a small log fort (palisade)
   for(let x=1380;x<1700;x+=28){rr(x,640,24,200,6);fo('#8a5a33',4);fx.beginPath();fx.moveTo(x,642);fx.lineTo(x+12,615);fx.lineTo(x+24,642);fo('#8a5a33',4)}}
  else if(kind=='harbour'){fx.fillStyle='rgba(205,225,240,.6)';fx.fillRect(0,0,1920,700);cloud(1300-drift,160,1.3);
   fx.fillStyle='#c7dfee';fx.fillRect(0,700,1920,380);fx.lineWidth=5;fx.strokeStyle=INK;fx.beginPath();fx.moveTo(0,700);fx.lineTo(1920,700);fx.stroke();
   for(const [x,y,w] of [[80,760,260],[520,820,200],[1500,780,300],[1180,900,180],[300,940,240]]){fx.beginPath();fx.moveTo(x,y);fx.lineTo(x+w,y-12);fx.lineTo(x+w-20,y+30);fx.lineTo(x+15,y+36);fx.closePath();fo('#f6fbff',4)}
   // frozen ship
   fx.save();fx.translate(1300,720);fx.beginPath();fx.moveTo(-300,-40);fx.lineTo(320,-40);fx.lineTo(250,60);fx.lineTo(-240,60);fx.closePath();fo('#7a4e2e');for(const mx of [-150,40,210]){fx.lineWidth=12;fx.strokeStyle=INK;fx.beginPath();fx.moveTo(mx,-40);fx.lineTo(mx,-430);fx.stroke();fx.lineWidth=7;fx.strokeStyle='#8a5a33';fx.stroke();rr(mx-90,-380,180,140,10);fo('#f2ead6',4)}
   fx.fillStyle='#fff';for(const mx of [-150,40,210]){fx.beginPath();fx.ellipse(mx,-430,20,8,0,0,7);fx.fill()}fx.restore();
   ground('#e9f1f6',870)}
  else if(kind=='treaty'){fx.fillStyle='#e9dcc0';fx.fillRect(0,0,1920,1080);
   // framed map of Alaska on the wall
   rr(700,120,520,360,8);fo('#7a4e2e',6);rr(730,150,460,300,4);fo('#f3e8cc',4);fx.beginPath();fx.moveTo(800,330);fx.lineTo(880,220);fx.lineTo(1010,200);fx.lineTo(1080,260);fx.lineTo(1080,400);fx.lineTo(1000,380);fx.lineTo(930,400);fx.lineTo(850,420);fx.lineTo(760,430);fx.closePath();fo('#e8892b',4);
   fx.font='700 40px H';fx.fillStyle=INK;fx.textAlign='center';fx.fillText('ALASKA',940,330);fx.textAlign='left';
   // curtains + desk
   for(const x of [0,1680]){rr(x,0,240,860,0);fo('#8f2a2a',5)}
   rr(560,700,800,60,10);fo('#7a4e2e');rr(600,760,40,200,6);fo('#7a4e2e');rr(1280,760,40,200,6);fo('#7a4e2e');rr(860,660,200,50,4);fo('#fbf6ea',4);
   ground('#a88a64',900)}
  else if(kind=='mountains'){fx.fillStyle='rgba(210,228,240,.5)';fx.fillRect(0,0,1920,760);cloud(800-drift,150,1.2);
   for(const [x,h,w] of [[300,560,520],[960,700,620],[1600,580,560]]){fx.beginPath();fx.moveTo(x-w/2,880);fx.lineTo(x,880-h);fx.lineTo(x+w/2,880);fx.closePath();fo('#8c7a66',6);fx.beginPath();fx.moveTo(x,880-h);fx.lineTo(x-w*.12,880-h*.78);fx.lineTo(x-w*.03,880-h*.82);fx.lineTo(x+w*.05,880-h*.76);fx.lineTo(x+w*.12,880-h*.8);fx.closePath();fo('#ffffff',4)}
   ground('#b59f78',860)}
  else if(kind=='castle'){fx.fillStyle='rgba(205,222,236,.55)';fx.fillRect(0,0,1920,760);cloud(380-drift,170,1.2);cloud(1500-drift*.6,120,.9);
   // a hill with a brick-gothic castle (Teutonic style): keep, gabled hall, crenellated wall, black-cross banner
   fx.beginPath();fx.moveTo(0,860);fx.quadraticCurveTo(960,470,1920,860);fx.closePath();fo('#8fa267');
   const BR='#b5523b';rr(560,430,800,300,6);fo(BR);for(let x=560;x<1360;x+=64){rr(x+6,396,40,40,3);fo(BR,4)}
   rr(1180,230,150,500,6);fo(BR);for(let x=1180;x<1330;x+=50){rr(x+5,200,34,36,3);fo(BR,4)}
   fx.beginPath();fx.moveTo(700,430);fx.lineTo(820,260);fx.lineTo(940,430);fx.closePath();fo('#7a3426');
   for(const [x,y] of [[640,520],[760,520],[1000,520],[1240,320],[1240,450]]){rr(x,y,40,74,18);fo('#2b2118',3)}
   rr(900,600,120,130,50);fo('#4a2e20',4);
   fx.lineWidth=7;fx.strokeStyle=INK;fx.beginPath();fx.moveTo(1255,200);fx.lineTo(1255,70);fx.stroke();
   const wv=Math.sin(t*3)*8;fx.beginPath();fx.moveTo(1255,75);fx.quadraticCurveTo(1330,75+wv,1400,85);fx.lineTo(1400,165);fx.quadraticCurveTo(1330,155+wv,1255,155);fx.closePath();fo('#f4f0e6',4);
   fx.fillStyle='#1f1a16';fx.fillRect(1318,92,16,58);fx.fillRect(1296,113,60,16);
   ground('#a7b97a',880)}
  else if(kind=='throne'){fx.fillStyle='#e6d6b4';fx.fillRect(0,0,1920,1080);
   for(let x=120;x<1920;x+=360){rr(x,90,120,560,60);fo('#f1e6cc',4)}
   for(const x of [0,1680]){rr(x,0,240,900,0);fo('#7a1f2a',5);fx.strokeStyle='rgba(224,180,58,.8)';fx.lineWidth=6;fx.beginPath();fx.moveTo(x+40,0);fx.lineTo(x+40,900);fx.moveTo(x+200,0);fx.lineTo(x+200,900);fx.stroke()}
   // throne + black eagle banner
   rr(860,330,200,420,30);fo('#a82a2a');rr(830,600,260,70,14);fo('#e0b43a');
   rr(880,110,160,180,8);fo('#f4f0e6',4);fx.font='900 120px M';fx.textAlign='center';fx.fillStyle='#1f1a16';fx.fillText('\u2720',960,245);fx.textAlign='left';
   fx.beginPath();fx.moveTo(0,880);fx.lineTo(1920,880);fx.lineTo(1920,1080);fx.lineTo(0,1080);fx.closePath();fo('#8a5a3a');
   for(let x=0;x<1920;x+=120){fx.strokeStyle='rgba(43,33,24,.3)';fx.lineWidth=3;fx.beginPath();fx.moveTo(x,880);fx.lineTo(x-60,1080);fx.stroke()}}
  else if(kind=='office'){fx.fillStyle='#d9d2bc';fx.fillRect(0,0,1920,1080);fx.fillStyle='#b9b49a';fx.fillRect(0,560,1920,340);
   // a framed map with "KÖNIGSBERG" crossed out, a red flag, a filing cabinet, a desk lamp
   rr(640,120,640,380,8);fo('#5a3a22',6);rr(670,150,580,320,4);fo('#efe6cc',4);
   fx.beginPath();fx.moveTo(760,360);fx.lineTo(840,250);fx.lineTo(1000,230);fx.lineTo(1120,280);fx.lineTo(1150,400);fx.lineTo(980,420);fx.lineTo(820,420);fx.closePath();fo('#d9a84a',4);
   fx.font='800 46px H';fx.textAlign='center';fx.fillStyle=INK;fx.fillText('K\u00d6NIGSBERG',955,345);fx.lineWidth=9;fx.strokeStyle='#d62f2a';fx.beginPath();fx.moveTo(800,330);fx.lineTo(1110,340);fx.stroke();
   const k=Math.min(1,Math.max(0,(t-1.2)/1.2));fx.save();fx.globalAlpha=k;fx.font='800 44px H';fx.fillStyle='#d62f2a';fx.fillText('???',955,410);fx.restore();fx.textAlign='left';
   fx.lineWidth=8;fx.strokeStyle=INK;fx.beginPath();fx.moveTo(240,860);fx.lineTo(240,160);fx.stroke();const wv=Math.sin(t*2.5)*10;
   fx.beginPath();fx.moveTo(244,170);fx.quadraticCurveTo(330,170+wv,420,180);fx.lineTo(420,320);fx.quadraticCurveTo(330,310+wv,244,310);fx.closePath();fo('#c8202a',4);
   fx.font='60px DejaVu Sans';fx.fillStyle='#ffd700';fx.fillText('\u262d',262,262);
   rr(1560,420,220,460,8);fo('#7a7a6e');for(const y of [450,600,750]){rr(1580,y,180,120,6);fo('#8e8e82',4);rr(1640,y+50,60,16,6);fo('#d8d2bc',3)}
   ground('#8a6a48',900)}
  else if(kind=='border'){fx.fillStyle='rgba(205,222,236,.6)';fx.fillRect(0,0,1920,860);cloud(1200-drift,150,1.2);
   // a border post: booth, striped barrier, sign, and a train passing behind
   const tx=((t*120)%2600)-700;fx.save();for(let i=0;i<4;i++){rr(tx+i*260,520,240,150,14);fo(i==0?'#2f6fa8':'#3f7fb8',5);for(let j=0;j<3;j++){rr(tx+i*260+24+j*72,548,52,52,6);fo('#d8ecf8',3)}}fx.restore();
   fx.fillStyle=INK;fx.fillRect(0,672,1920,10);
   rr(1420,470,260,390,10);fo('#e8e2d0');rr(1450,520,200,120,6);fo('#bfe0f2',4);fx.beginPath();fx.moveTo(1400,470);fx.lineTo(1550,400);fx.lineTo(1700,470);fx.closePath();fo('#3f5a3a');
   fx.save();fx.translate(1400,760);for(let i=0;i<8;i++){fx.fillStyle=i%2?'#f4f0e6':'#d62f2a';fx.fillRect(-120*(i+1),-14,120,28)}fx.lineWidth=4;fx.strokeStyle=INK;fx.strokeRect(-960,-14,960,28);fx.restore();
   rr(1380,740,40,120,6);fo('#555');
   rr(120,420,360,150,10);fo('#f4f0e6',5);fx.font='800 52px H';fx.fillStyle=INK;fx.textAlign='center';fx.fillText('LIETUVA',300,480);fx.font='700 34px H';fx.fillText('LITHUANIA',300,535);fx.textAlign='left';
   fx.lineWidth=8;fx.beginPath();fx.moveTo(300,570);fx.lineTo(300,860);fx.stroke();
   ground('#a7b97a',860)}
  else{cloud(500-drift,180,1.2);ground('#a7b97a',860)}
 }
 return {draw,bubble,bg,speaking,rr,RED,CAST,cast,lipAt}})();

// ================= v4: REDRAWN look 3 (Dec 2026, after the user's Poland review) =================
// One consistent set, taken from the user's references and kept small on purpose:
//  gfill  glossy territory fill (deep centre, lit rim, white glow edge) revealed by an organic spread from a seed
//         point (GeoLayers invasion) or a growing circle (Modi clip); `to` lets a new owner's colour spread over it.
//  crack  electric white split line that draws itself along a border (Telangana clip).
//  ntext  neon name: letters pop in one by one (Modi "INDIA"), optionally written along a line (veg / non-veg clip),
//         optionally starting huge at screen centre and settling on its place (Telangana clip).
//  roll   glowing odometer year / number that rolls between values (Telangana 2006 -> 2014).
//  donut  ring chart with a counting number and a name pill (veg clip).
//  kb     full-screen archival painting / print with a slow Ken Burns move, grain, vignette and a museum caption.
//  silo   a ruler's portrait rising inside the silhouette of their territory (Modi clip).
//  scrawl handwritten note with a hand-drawn arrow (27 Years).
// Inserted after v3.js by scripts/patch_v2.py.
const GRAIN=(()=>{const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d'),im=g.createImageData(256,256);let sd=7;const r=()=>(sd=(sd*16807)%2147483647)/2147483647;
 for(let i=0;i<im.data.length;i+=4){const v=Math.floor(r()*255);im.data[i]=im.data[i+1]=im.data[i+2]=v;im.data[i+3]=255}g.putImageData(im,0,0);return c})();
const _ringLen=(Q,open)=>{const L=[0];for(let i=1;i<=Q.length-(open?1:0);i++){const p=Q[i-1],q=Q[i%Q.length];L.push(L[i-1]+Math.hypot(q[0]-p[0],q[1]-p[1]))}return L};
const _inkPath=(Q,L,from,len)=>{const tot=L[L.length-1],n=L.length-1;let started=false,head=null,dir=[1,0];fx.beginPath();
 const s0=from*tot,s1=s0+len;for(let i=0;i<n;i++){for(const off of [0,tot]){const a=L[i]+off,b=L[i+1]+off;if(b<s0||a>s1)continue;const p=Q[i],q=Q[(i+1)%Q.length],sl=b-a||1;
  const u0=Math.max(0,(s0-a)/sl),u1=Math.min(1,(s1-a)/sl),P0=[p[0]+(q[0]-p[0])*u0,p[1]+(q[1]-p[1])*u0],P1=[p[0]+(q[0]-p[0])*u1,p[1]+(q[1]-p[1])*u1];
  if(!started){fx.moveTo(...P0);started=true}fx.lineTo(...P1);head=P1;dir=[q[0]-p[0],q[1]-p[1]]}}return {head,dir}};
function _nib(x,y,sz){fx.save();fx.translate(x,y);fx.rotate(.62);const k=sz/50;fx.scale(k,k);
 fx.shadowColor='rgba(0,0,0,.28)';fx.shadowBlur=12;fx.shadowOffsetX=16;fx.shadowOffsetY=10;
 fx.fillStyle='#1b1d22';fx.beginPath();fx.roundRect(-13,-150,26,104,8);fx.fill();fx.shadowColor='transparent';
 fx.fillStyle='#8d1220';fx.fillRect(-13,-62,26,8);
 const g=fx.createLinearGradient(-11,0,11,0);g.addColorStop(0,'#8a6a2a');g.addColorStop(.5,'#e8c877');g.addColorStop(1,'#6e5320');fx.fillStyle=g;
 fx.beginPath();fx.moveTo(0,0);fx.lineTo(-11,-28);fx.lineTo(-9,-52);fx.lineTo(9,-52);fx.lineTo(11,-28);fx.closePath();fx.fill();
 fx.strokeStyle='#3a3b3f';fx.lineWidth=1.2;fx.beginPath();fx.moveTo(0,-1);fx.lineTo(0,-30);fx.stroke();fx.fillStyle='#3a3b3f';fx.beginPath();fx.arc(0,-31,2.6,0,7);fx.fill();
 fx.fillStyle='#b3121f';fx.beginPath();fx.arc(0,-1,2.2,0,7);fx.fill();fx.restore()}
const ACC2=()=>P.look?.acc2??'#ffd21e';const _stampC={};let _PFX=null;const INKB=()=>P.look?.ink_blend??'multiply',INKC=()=>P.look?.ink??'#c1121f';
const polyPath=Q=>{fx.beginPath();Q.forEach((p,i)=>i?fx.lineTo(...p):fx.moveTo(...p))};
// organic blob around c with mean radius r (periodic wobble, so no seam)
function blobPath(c,r,sd,amp){fx.beginPath();const N=90;for(let i=0;i<=N;i++){const th=i/N*2*Math.PI,k=1+amp*(.55*Math.sin(3*th+sd)+.3*Math.sin(7*th+sd*2.1)+.15*Math.sin(13*th+sd*.7));fx.lineTo(c[0]+Math.cos(th)*r*k,c[1]+Math.sin(th)*r*k)}fx.closePath()}
// glossy fill: deep centre, lighter rim (inner glow), clipped to the territory
function glossFill(R,col,al){fx.save();zpath(R);fx.clip('evenodd');fx.fillStyle=hex(mix(col,'#000000',.3),al);fx.fillRect(-200,-200,2320,1480);
 fx.lineJoin='round';const lc=mix(col,'#ffffff',.22);for(const [w,k] of [[70,.22],[40,.3],[18,.42]]){fx.strokeStyle=hex(lc,al*k);fx.lineWidth=w;zpath(R);fx.stroke()}fx.restore()}
// portrait with soft edges (so a portrait smaller than a big territory fades into the fill instead of showing a rectangle)
const FEA=new Map();function feathered(img){if(FEA.has(img))return FEA.get(img);const c=document.createElement('canvas');c.width=img.width;c.height=img.height;const g=c.getContext('2d');g.drawImage(img,0,0);
 g.globalCompositeOperation='destination-out';const W=img.width,H=img.height,f=.16;
 for(const [x0,y0,x1,y1,rx,ry,rw,rh] of [[0,0,W*f,0,0,0,W*f,H],[W,0,W*(1-f),0,W*(1-f),0,W*f,H],[0,0,0,H*f,0,0,W,H*f],[0,H,0,H*(1-f),0,H*(1-f),W,H*f]]){const gr=g.createLinearGradient(x0,y0,x1,y1);gr.addColorStop(0,'rgba(0,0,0,1)');gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.fillRect(rx,ry,rw,rh)}
 FEA.set(img,c);return c}
const farFrom=(R,c)=>{let m=0;for(const Q of R)for(const p of Q)m=Math.max(m,Math.hypot(p[0]-c[0],p[1]-c[1]));return m*1.25+30};
Object.assign(DRAW,{
gfill(s,T){const [a,b]=tw(s),rv=s.reveal??'spread',L=life(T,a,b,rv=='fade'?(s.dur??.6):.01,s.fout??.45);if(!L)return;
 const R=s.names.flatMap(zq),al=(s.alpha??.8)*amul(s,T),amp=rv=='grow'?0:(s.amp??.22);
 const layer=(col,uu,c,sd)=>{if(uu<=0)return;const far=farFrom(R,c);fx.save();if(uu<1){blobPath(c,far*uu,sd,amp);fx.clip()}glossFill(R,col,al);fx.restore();
  if(uu<1){fx.save();zpath(R);fx.clip('evenodd');fx.strokeStyle=hex(mix(col,'#ffffff',.6),al*.9*(1-uu*.6));fx.lineWidth=10;fx.shadowColor=mix(col,'#ffffff',.3);fx.shadowBlur=22;blobPath(c,far*uu,sd,amp);fx.stroke();fx.restore()}};
 const u=rv=='cut'||rv=='fade'?1:S5((T-a)/(s.dur??1.4)),c0=s.seed?proj(...s.seed,.03):ctr(R);
 fx.save();fx.globalAlpha=L.o*(rv=='fade'?L.i:1);layer(s.color,u,c0,s.sd??1.3);
 for(const tt of s.to?[].concat(s.to):[])if(T>tt.t){const k=S5((T-tt.t)/(tt.dur??1.4));layer(tt.color,k,tt.seed?proj(...tt.seed,.03):c0,(s.sd??1.3)+3.7)}
 const ea=S5((u-.55)/.45);if(s.edge!==null&&ea>0){fx.globalAlpha=L.o*ea;edgeStroke(R,s.edge??'#ffffff',s.ew??2.6,s.glow??12,s.dash)}
 for(const p of s.pulse??[]){const k=Math.sin(Math.PI*clamp((T-p)/.9));if(k>0){fx.globalAlpha=L.o*k;edgeStroke(R,'#ffffff',3.5,46,null)}}
 fx.restore()},
crack(s,T){const [a,b]=tw(s),L=life(T,a,b,.01,s.fout??.5);if(!L)return;const Q=plPts(lineOf(s)),D2=[];
 for(let i=1;i<Q.length;i++){const [x0,y0]=Q[i-1],[x1,y1]=Q[i],n=Math.max(1,Math.ceil(Math.hypot(x1-x0,y1-y0)/7));for(let j=0;j<n;j++)D2.push([x0+(x1-x0)*j/n,y0+(y1-y0)*j/n])}D2.push(Q[Q.length-1]);
 const amp=s.amp??4.5,J=D2.map((p,i)=>{const q=D2[Math.min(i+1,D2.length-1)],r=D2[Math.max(i-1,0)],dx=q[0]-r[0],dy=q[1]-r[1],l=Math.hypot(dx,dy)||1,o=amp*(nz(i*.83+(s.seed??0))+.45*nz(i*2.9+T*9));return [p[0]-dy/l*o,p[1]+dx/l*o]});
 const u=S5((T-a)/(s.draw??1.1)),P2=plCut(J,u),fl=.85+.15*nz(T*21),settle=1-.45*S5((T-a-(s.draw??1.1)-.4)/.8),gc=s.color??'#a9dcff';
 fx.save();fx.globalAlpha=L.o;fx.lineJoin='round';fx.lineCap='round';
 fx.strokeStyle=hex(gc,.5*fl*settle);fx.lineWidth=(s.w??3)*4.5;fx.shadowColor=gc;fx.shadowBlur=30;polyPath(P2);fx.stroke();
 fx.strokeStyle='#ffffff';fx.lineWidth=s.w??3;fx.shadowColor='#ffffff';fx.shadowBlur=12;polyPath(P2);fx.stroke();
 if(u>0&&u<1){const h=P2[P2.length-1],g=fx.createRadialGradient(h[0],h[1],0,h[0],h[1],34*fl);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.25,hex(gc,.8));g.addColorStop(1,hex(gc,0));fx.fillStyle=g;fx.shadowBlur=0;fx.beginPath();fx.arc(h[0],h[1],34,0,7);fx.fill()}
 fx.restore()},
// neon name. place: xy | lonlat(+off) | line [p0,p1] (+f, off = distance from the line). from:'big' starts large at screen centre.
ntext(s,T){const [a,b]=tw(s),L=life(T,a,b,.01,s.fout??.35);if(!L)return;const sz=s.size??64,str=s.text,col=s.fill??'#ffffff',gl=s.glow??'#ffe600',st=s.stagger??.05,pop=s.pop??'grow';
 let x,y,ang=0;if(s.line){const p=proj(...s.line[0],.05),q=proj(...s.line[1],.05),f=s.f??.5;ang=Math.atan2(q[1]-p[1],q[0]-p[0]);if(ang>Math.PI/2)ang-=Math.PI;if(ang<-Math.PI/2)ang+=Math.PI;
   const o=s.off??-48;x=p[0]+(q[0]-p[0])*f-Math.sin(ang)*o;y=p[1]+(q[1]-p[1])*f+Math.cos(ang)*o}
 else if(s.lonlat){const p=proj(...s.lonlat,.05),o=s.off??[0,0];x=p[0]+o[0];y=p[1]+o[1]}else [x,y]=s.xy;ang+=(s.rot??0)*Math.PI/180;
 let sc=1;if(s.from=='big'){const h=s.hold??.7,k=S5((T-a-h)/.7);x=960+(x-960)*k;y=540+(y-540)*k;ang*=k;sc=(s.big??2.6)+(1-(s.big??2.6))*k}
 fx.save();fx.translate(x,y);fx.rotate(ang);fx.scale(sc,sc);fx.globalAlpha=L.o;fx.font=`900 ${sz}px ${s.font??'M'}`;fx.letterSpacing='0px';fx.textBaseline='middle';fx.textAlign='center';
 const ls=sz*(s.ls??.06),ch=[...str],ws=ch.map(c=>fx.measureText(c).width),W=ws.reduce((p,q)=>p+q+ls,-ls);let cx=-W/2;
 ch.forEach((c,i)=>{const k=clamp((T-a-i*st)/.22);if(k>0){const e=obk(k,2.2),m=pop=='grow'?.35+.65*e:1+.9*(1-e);fx.save();fx.translate(cx+ws[i]/2,0);fx.scale(m,m);fx.globalAlpha=L.o*Math.min(1,k*2.5);
   if(s.stroke!==null){fx.lineJoin='round';fx.lineWidth=sz*.1;fx.strokeStyle='rgba(0,0,0,.55)';fx.strokeText(c,0,0)}
   fx.shadowColor=gl;fx.shadowBlur=sz*.45;fx.fillStyle=col;fx.fillText(c,0,0);fx.shadowBlur=sz*.18;fx.fillText(c,0,0);fx.restore()}cx+=ws[i]+ls});
 if(s.sub){const k=S5((T-a-ch.length*st-.1)/.35);fx.globalAlpha=L.o*k;fx.font=`800 ${s.ssize??38}px M`;fx.letterSpacing='4px';fx.shadowColor='rgba(0,0,0,.8)';fx.shadowBlur=10;fx.fillStyle=s.subColor??ACC2();fx.fillText(s.sub,0,sz*.5+(s.ssize??38)*.85)}
 fx.restore()},
// odometer: keys [[t,value],...]; the value rolls into each key over rd seconds ending at its t
roll(s,T){const [a,b]=tw(s),L=life(T,a,b,.3,.4);if(!L)return;const K=s.keys,rd=s.rd??.9;let v=K[0][1];
 for(let i=1;i<K.length;i++){const [t1,v1]=K[i];if(T>=t1)v=v1;else if(T>t1-rd){v=K[i-1][1]+(v1-K[i-1][1])*S5((T-t1+rd)/rd);break}else break}
 const sz=s.size??150,nd=String(Math.max(...K.map(k=>k[1]))).length,[x,y]=s.xy??[960,520],e=obk((T-a)/.45,1.4),pan=!!s.panel;
 fx.save();fx.font=`900 ${sz}px M`;fx.letterSpacing='0px';const dw=fx.measureText('0').width*1.02,W=dw*nd,h=sz*1.05;
 // REDRAWN date panel (user: dates in the upper-right corner, styled, never plain at the top centre):
 // glass plate with a gold edge, a small label, the odometer year and a timeline ruler that scrolls with the year
 let lw=0;if(pan&&s.label){fx.font=`800 ${s.lsize??36}px M`;fx.letterSpacing='5px';lw=fx.measureText(s.label).width}
 const pw=Math.max(W+90,lw+70),top=-h*.5-(s.label?62:14),bot=h*.5+48;
 if(pan){// small per-date variations (user: every date a little different): accent colour, entrance, slanted plate, label below
  const ac=s.accent??ACC2(),dropIn=s.enter=='drop',lb=s.lpos=='bottom',top2=lb?-h*.5-14:top,bot2=lb?bot+48:bot;
  fx.translate((s.right?x-pw/2:s.left?x+pw/2:x)+(dropIn?0:(1-e)*(s.left?-80:80)),y-(dropIn?(1-e)*70:0));if(s.skew)fx.transform(1,0,s.skew,1,0,0);fx.globalAlpha=L.o*clamp((T-a)/.3);
  fx.shadowColor='rgba(0,0,0,.55)';fx.shadowBlur=24;fx.fillStyle=s.plate??'rgba(10,12,17,.74)';fx.beginPath();fx.roundRect(-pw/2,top2,pw,bot2-top2,14);fx.fill();fx.shadowBlur=0;
  const sh=fx.createLinearGradient(0,top2,0,top2+(bot2-top2)*.5);sh.addColorStop(0,'rgba(255,255,255,.10)');sh.addColorStop(1,'rgba(255,255,255,0)');fx.fillStyle=sh;fx.beginPath();fx.roundRect(-pw/2,top2,pw,(bot2-top2)*.5,[14,14,0,0]);fx.fill();
  fx.strokeStyle=hex(ac,.6);fx.lineWidth=1.5;fx.beginPath();fx.roundRect(-pw/2,top2,pw,bot2-top2,14);fx.stroke();
  fx.fillStyle=ac;fx.shadowColor=ac;fx.shadowBlur=10;fx.beginPath();fx.roundRect(-pw/2,top2+12,6,bot2-top2-24,3);fx.fill();fx.shadowBlur=0;
  if(s.label){fx.font=`800 ${s.lsize??36}px M`;fx.letterSpacing='5px';fx.textAlign='center';fx.textBaseline='middle';fx.fillStyle=ac;fx.fillText(s.label,6,lb?bot+20:top+34)}
  const ry=h*.5+14,sp=s.tick??12,half=pw/2-22;fx.save();fx.beginPath();fx.rect(-half,ry-4,2*half,34);fx.clip();
  for(let yy=Math.floor(v)-Math.ceil(half/sp)-1;yy<=Math.floor(v)+Math.ceil(half/sp)+1;yy++){const xx=(yy-v)*sp,al=Math.max(0,1-Math.abs(xx)/half);const th=yy%10==0?24:yy%5==0?15:8;
   fx.strokeStyle=`rgba(255,255,255,${(al*.85).toFixed(3)})`;fx.lineWidth=yy%10==0?2.5:1.5;fx.beginPath();fx.moveTo(xx,ry+28-th);fx.lineTo(xx,ry+28);fx.stroke()}
  fx.restore();fx.fillStyle=ac;fx.beginPath();fx.moveTo(-7,ry-2);fx.lineTo(7,ry-2);fx.lineTo(0,ry+9);fx.closePath();fx.fill();fx.fillRect(-1,ry+6,2,24);
  fx.font=`900 ${sz}px M`;fx.letterSpacing='0px'}
 else{fx.translate(x,y);const sc=1.25-.25*e;fx.scale(sc,sc);fx.globalAlpha=L.o*clamp((T-a)/.2)}
 fx.textAlign='center';fx.textBaseline='middle';fx.save();fx.beginPath();if(pan)fx.rect(-W/2-20,-h*.5,W+40,h);else fx.rect(-W/2-30,-h*.62,W+60,h*1.24);fx.clip();
 const ga=fx.globalAlpha;for(let k=0;k<nd;k++){const base=10**k,dk=Math.floor(v/base+1e-9)%10,rem=v%base,frac=k==0?v-Math.floor(v+1e-9):(rem>base-1?rem-(base-1):0),cx=W/2-dw*(k+.5);
  for(const [d,oy] of [[dk,-frac*h],[(dk+1)%10,h-frac*h]]){if(Math.abs(oy)>h*1.1)continue;const al=1-Math.min(1,Math.abs(oy)/h)*.85;fx.globalAlpha=ga*al;
   fx.shadowColor=s.glow??(pan?hex(s.accent??ACC2(),.75):'rgba(255,255,255,.9)');fx.shadowBlur=sz*(pan?.22:.32);fx.fillStyle=s.color??'#ffffff';fx.fillText(String(d),cx,oy);fx.shadowColor='rgba(0,0,0,.5)';fx.shadowBlur=sz*.12;fx.fillText(String(d),cx,oy)}}
 fx.restore();if(s.sub){fx.globalAlpha=L.o*S5((T-a-.25)/.35);fx.font=`800 ${s.ssize??40}px M`;fx.letterSpacing='6px';fx.shadowColor='rgba(0,0,0,.85)';fx.shadowBlur=12;fx.fillStyle=s.subColor??ACC2();fx.fillText(s.sub,0,(pan?bot+(s.lpos=='bottom'?58:10):h*.62)+(s.ssize??40)*.7)}
 fx.restore()},
// REDRAWN plate (user liked the date panel): a glass plate wipes open from its accent bar, a small label,
// then each letter of the line rolls up odometer-style into place, with a timeline ruler sliding underneath.
plate(s,T){const [a,b]=tw(s),L=life(T,a,b,.3,s.fout??.4);if(!L)return;const [x,y]=s.xy??[960,860],sz=s.size??92,ac=s.accent??'#ff4655',st=s.stagger??.04,rd=s.rd??.42;
 fx.save();fx.font=`900 ${sz}px M`;fx.letterSpacing='0px';const ls=sz*.05,ch=[...s.text],ws=ch.map(c=>fx.measureText(c).width),W=ws.reduce((p,q)=>p+q+ls,-ls),h=sz*1.1;
 let lw=0;if(s.label){fx.font=`800 ${s.lsize??34}px M`;fx.letterSpacing='5px';lw=fx.measureText(s.label).width}
 const pw=Math.max(W+120,lw+90),top=-h*.5-(s.label?60:16),bot=h*.5+50,e=obk(clamp((T-a)/.45),1.4),wo=S5((T-a)/.42);
 fx.translate(x+(1-e)*(s.from??-70),y);if(s.skew)fx.transform(1,0,s.skew,1,0,0);fx.globalAlpha=L.o*clamp((T-a)/.25);
 const pl=-pw/2,cw=Math.max(8,pw*wo);fx.save();fx.beginPath();fx.rect(pl-30,top-40,cw+60,bot-top+80);fx.clip();
 fx.shadowColor='rgba(0,0,0,.55)';fx.shadowBlur=24;fx.fillStyle=s.plate??'rgba(10,12,17,.76)';fx.beginPath();fx.roundRect(pl,top,pw,bot-top,14);fx.fill();fx.shadowBlur=0;
 const sh=fx.createLinearGradient(0,top,0,top+(bot-top)*.5);sh.addColorStop(0,'rgba(255,255,255,.10)');sh.addColorStop(1,'rgba(255,255,255,0)');fx.fillStyle=sh;fx.beginPath();fx.roundRect(pl,top,pw,(bot-top)*.5,[14,14,0,0]);fx.fill();
 fx.strokeStyle=hex(ac,.6);fx.lineWidth=1.5;fx.beginPath();fx.roundRect(pl,top,pw,bot-top,14);fx.stroke();
 if(s.label){fx.font=`800 ${s.lsize??34}px M`;fx.letterSpacing='5px';fx.textAlign='center';fx.textBaseline='middle';fx.globalAlpha=L.o*S5((T-a-.2)/.3);fx.fillStyle=ac;fx.fillText(s.label,6,top+33);fx.globalAlpha=L.o}
 const ry=h*.5+12,sp=s.tick??12,half=pw/2-24,v=(s.travel??60)*(1-Math.exp(-(T-a)*2.2));fx.save();fx.beginPath();fx.rect(-half,ry-4,2*half,34);fx.clip();
 for(let yy=Math.floor(v)-Math.ceil(half/sp)-1;yy<=Math.floor(v)+Math.ceil(half/sp)+1;yy++){const xx=(yy-v)*sp,al=Math.max(0,1-Math.abs(xx)/half);const th=yy%10==0?24:yy%5==0?15:8;
  fx.strokeStyle=`rgba(255,255,255,${(al*.85).toFixed(3)})`;fx.lineWidth=yy%10==0?2.5:1.5;fx.beginPath();fx.moveTo(xx,ry+28-th);fx.lineTo(xx,ry+28);fx.stroke()}
 fx.restore();fx.fillStyle=ac;fx.beginPath();fx.moveTo(-7,ry-2);fx.lineTo(7,ry-2);fx.lineTo(0,ry+9);fx.closePath();fx.fill();fx.fillRect(-1,ry+6,2,24);fx.restore();
 fx.fillStyle=ac;fx.shadowColor=ac;fx.shadowBlur=10;fx.beginPath();fx.roundRect(pl,top+12,6,bot-top-24,3);fx.fill();fx.shadowBlur=0;
 fx.font=`900 ${sz}px M`;fx.letterSpacing='0px';fx.textAlign='center';fx.textBaseline='middle';fx.save();fx.beginPath();fx.rect(-W/2-20,-h*.5,W+40,h);fx.clip();
 const AZ='ABCDEFGHIJKLMNOPRSTUVWYZ',ga=fx.globalAlpha,N=s.steps??4;let cx=-W/2;
 ch.forEach((c,i)=>{const u=clamp((T-a-.25-i*st)/rd),x0=cx+ws[i]/2;cx+=ws[i]+ls;if(u<=0||c==' ')return;
  const seq=[];for(let k=0;k<N;k++)seq.push(AZ[Math.floor(Math.abs(nz(i*7.3+k*3.1+(s.seed??1)))*AZ.length)%AZ.length]);seq.push(c);
  const p=S5(u)*N,k0=Math.min(N,Math.floor(p)),fr=k0>=N?0:p-k0;
  for(const [g,oy] of [[seq[k0],-fr*h],[seq[Math.min(N,k0+1)],h-fr*h]]){if(oy>h*1.05||(fr==0&&oy>0))continue;fx.globalAlpha=ga*(1-Math.min(1,Math.abs(oy)/h)*.85);
   fx.shadowColor=s.glow??hex(ac,.7);fx.shadowBlur=sz*.2;fx.fillStyle=s.color??'#ffffff';fx.fillText(g,x0,oy);fx.shadowColor='rgba(0,0,0,.5)';fx.shadowBlur=sz*.1;fx.fillText(g,x0,oy)}});
 fx.restore();fx.restore()},
// BAR-WIPE line: an accent bar shoots across, then pulls away and leaves the line on a dark strip behind it;
// a small label lifts in above. Optional rot (along a border) and lonlat anchor. Exit: the strip folds back the other way.
bartext(s,T){const [a,b]=tw(s);if(T<a||T>b)return;let x,y;if(s.lonlat){const p=proj(...s.lonlat,.05);x=p[0]+(s.off??[0,0])[0];y=p[1]+(s.off??[0,0])[1]}else [x,y]=s.xy??[960,540];
 const sz=s.size??64,ac=s.accent??'#ff4655',pad=sz*.38;fx.save();fx.translate(x,y);if(s.rot)fx.rotate(s.rot*Math.PI/180);
 fx.font=`900 ${sz}px M`;fx.letterSpacing=`${Math.round(sz*.06)}px`;const W=fx.measureText(s.text).width,Wb=W+pad*2,h=sz*1.32,x0=-Wb/2,y0=-h/2;
 const g1=S5((T-a)/.26),g2=S5((T-a-.24)/.3),q=S5((T-(b-(s.fout??.35)))/(s.fout??.35)),dir=s.dir??1;
 const vis0=x0+Wb*(dir>0?0:1-g2),vis1=dir>0?x0+Wb*g2:x0+Wb,c0=vis0,c1=dir>0?vis1-(vis1-vis0)*q:vis1;const cl=dir>0?c0+(c1-c0)*0:c0+(c1-c0)*q;
 // revealed strip + text
 const r0=dir>0?x0:x0+Wb*(1-g2),r1=dir>0?x0+Wb*g2*(1-q):x0+Wb-(Wb*g2)*q;
 if(r1>r0+1){fx.save();fx.beginPath();fx.rect(r0,y0-4,r1-r0,h+8);fx.clip();
  fx.shadowColor='rgba(0,0,0,.5)';fx.shadowBlur=20;fx.fillStyle=s.plate??'rgba(10,12,17,.78)';fx.fillRect(x0,y0,Wb,h);fx.shadowBlur=0;
  fx.fillStyle=ac;fx.fillRect(x0,y0+h-5,Wb,5);
  fx.textAlign='center';fx.textBaseline='middle';fx.font=`900 ${sz}px M`;fx.fillStyle=s.color??'#ffffff';fx.shadowColor='rgba(0,0,0,.45)';fx.shadowBlur=8;fx.fillText(s.text,0,sz*.04);fx.restore()}
 // the bar
 const b0=dir>0?x0+Wb*g2:x0,b1=dir>0?x0+Wb*g1:x0+Wb*(1-g2)+(Wb*(g1-g2))*0;const bl=dir>0?b0:x0+Wb*(1-g1),br=dir>0?b1:x0+Wb*(1-g2);
 if(br>bl+.5&&g2<1){fx.fillStyle=ac;fx.shadowColor=ac;fx.shadowBlur=14;fx.fillRect(bl,y0,br-bl,h);fx.shadowBlur=0}
 if(s.label){const k=S5((T-a-.42)/.3)*(1-q);if(k>0){fx.globalAlpha=k;fx.font=`800 ${s.lsize??30}px M`;fx.letterSpacing='5px';fx.textAlign=s.lalign??'left';fx.textBaseline='bottom';
  fx.shadowColor='rgba(0,0,0,.85)';fx.shadowBlur=10;fx.fillStyle=s.lcolor??ac;fx.fillText(s.label,s.lalign=='center'?0:x0+2,y0-8+(1-k)*14);fx.globalAlpha=1}}
 fx.restore()},
// ================= RED INK identity (REDRAWN's own look): graphite paper map, red ink, paper cut-outs =================
// shared: arc-length walk along a projected ring
// folk: people panel - groups of figures pop in on their spoken word, each with a greeting in its own language;
// ev:[{t,g,i0,i1,style:'hollow'|'color',color}] turns figures hollow (the dead) or recolours them; notes:[{t,text,color}] lines under the grid
folk(s,T){const [a,b]=tw(s),L=life(T,a,b,.45,s.fout??.5);if(!L)return;const o=L.i*L.o,W=s.w??1640,H=s.h??600,cx=960,cy=s.y??560,x0=cx-W/2,y0=cy-H/2;
 fx.save();fx.globalAlpha=o*.86;fx.fillStyle='#15171b';fx.strokeStyle='rgba(230,225,214,.22)';fx.lineWidth=2;fx.beginPath();fx.roundRect(x0,y0,W,H,18);fx.fill();fx.stroke();fx.restore();
 if(s.title)mtext(s.title,cx,y0+62,s.tsize??54,{weight:900,ls:4,alpha:o*clamp((T-a-.15)/.35)});
 const G=s.groups,ng=G.length,colW=W/ng;
 G.forEach((g,gi)=>{const fs=g.fs??s.fsize??64,gx=x0+colW*(gi+.5),n=g.n,c=g.cols??Math.min(n,5),rows=Math.ceil(n/c),gw=c*fs*.72,gy=cy+(s.gy??10)-rows*fs*.5,t0=g.t??a;
  for(let i=0;i<n;i++){const r=Math.floor(i/c),k=i%c,x=gx-gw/2+fs*.72*(k+.5),y=gy+fs*(r+.5),u=clamp((T-t0-i*(g.step??.05))/.35);if(u<=0)continue;
   let col=g.color??'#ff3347',hol=0;for(const e of s.ev??[])if(e.g==gi&&i>=e.i0&&i<=e.i1){const v=clamp((T-e.t-(i-e.i0)*.08)/.5);if(v<=0)continue;if(e.style=='hollow')hol=v;else col=v<.5?col:e.color;if(e.style=='hollow'&&e.color&&v>=1)col=e.color}
   const sc=.6+.4*Math.min(1,u*1.25)-(u>.8?(u-.8)*.0:0);fx.save();fx.translate(x,y);fx.scale(sc,sc);fx.globalAlpha=o*u;fx.font=`${fs}px I`;fx.textAlign='center';fx.textBaseline='middle';
   const gl=(g.glyphs??['person','woman','man','elderly_woman','person'])[i%(g.glyphs?.length??5)];
   if(hol<1){fx.globalAlpha=o*u*(1-hol);fx.fillStyle=col;fx.shadowColor='rgba(0,0,0,.6)';fx.shadowBlur=8;fx.fillText(gl,0,0)}
   if(hol>0){fx.globalAlpha=o*u*hol;fx.shadowBlur=0;fx.lineWidth=2;fx.strokeStyle=col==g.color||!col?'rgba(230,225,214,.55)':col;fx.strokeText(gl,0,0)}
   fx.restore()}
  const ly=gy+rows*fs+34,la=clamp((T-t0-.2)/.4);if(g.label)mtext(g.label,gx,ly,g.lsize??38,{weight:800,ls:3,color:g.lcolor??'#ffffff',alpha:o*la});
  if(g.say){const sa=clamp((T-t0-.35)/.4),by=gy-48,sz=g.ssize??42;fx.save();fx.globalAlpha=o*sa;fx.font=`700 ${sz}px H`;const tw2=fx.measureText(g.say).width+36;
   fx.fillStyle='rgba(230,225,214,.95)';fx.beginPath();fx.roundRect(gx-tw2/2,by-sz*.72,tw2,sz*1.35,sz*.6);fx.fill();fx.beginPath();fx.moveTo(gx-10,by+sz*.6);fx.lineTo(gx+12,by+sz*.6);fx.lineTo(gx-4,by+sz*1.05);fx.fill();
   fx.fillStyle='#15171b';fx.textAlign='center';fx.textBaseline='middle';fx.fillText(g.say,gx,by+2);fx.restore()}});
 (s.notes??[]).forEach((nn,j)=>{const na=clamp((T-nn.t)/.4);if(na>0)mtext(nn.text,cx,y0+H-(s.notes.length-j)*52+8,nn.size??38,{weight:800,ls:2,color:nn.color??'#e6e1d6',alpha:o*na})})},
// inkline: a red pen draws a zone outline (or line path) live; ghostAt: it fades to a faint dashed scar that stays
inkline(s,T){const [a,b]=tw(s);if(T<a||T>b)return;const R=s.path?[s.path.map(([x,y])=>proj(x,y,.03))]:s.names.flatMap(zq);const rings=s.all?R:[R.reduce((p,q)=>q.length>p.length?q:p)];
 const u=clamp((T-a)/(s.draw??1.6)),e=u<1?u*u*(3-2*u)*.5+u*.5:1,fo=s.fout??.4,o=1-ss((T-b+fo)/fo),gh=s.ghostAt!=null?ss((T-s.ghostAt)/.7):0,col=s.color??INKC(),w=s.w??4.2;
 fx.save();fx.lineJoin='round';fx.lineCap='round';fx.globalCompositeOperation=s.blend??INKB();
 for(const Q of rings){const L=_ringLen(Q,!!s.path),tot=L[L.length-1],len=(s.path?tot-L[1]*0:tot)*e;
  const draw=(lw,al,dash)=>{fx.setLineDash(dash||[]);fx.globalAlpha=al*o;fx.lineWidth=lw;fx.strokeStyle=col;const r=_inkPath(Q,L,s.start??0,len);fx.stroke();return r};
  draw(w*2.6,.10*(1-gh*.6));if(P.look?.ink_glow){fx.shadowColor=s.color??INKC();fx.shadowBlur=P.look.ink_glow*(1-gh)}const r=draw(w*(1-gh*.45),(.95-.6*gh),gh>.5?[w*3,w*2.4]:(s.dash??null));fx.shadowBlur=0;
  if(u<1&&r.head&&s.nib!==false){fx.globalCompositeOperation='source-over';fx.setLineDash([]);fx.globalAlpha=o;_nib(r.head[0],r.head[1],s.nsize??46);fx.globalCompositeOperation=s.blend??INKB()}}
 fx.restore()},
// inkhatch: hand-ruled red hatching sweeps across a zone, over a light red wash
inkhatch(s,T){const [a,b]=tw(s);if(T<a||T>b)return;const R=s.names.flatMap(zq),bb=bbox(R.flat()),u=ss((T-a)/(s.dur??.8)),fo=s.fout??.4,o=1-ss((T-b+fo)/fo)*(s.keep?0:1),k=(s.alphaAt?amul(s.alphaAt,T):1);
 const col=s.color??INKC(),sp=s.sp??12,ang=(s.ang??-38)*Math.PI/180,ca=Math.cos(ang),sa=Math.sin(ang),cx=bb[0]+bb[2]/2,cy=bb[1]+bb[3]/2,rad=Math.hypot(bb[2],bb[3])/2+20,n=Math.ceil(2*rad/sp);
 fx.save();fx.globalCompositeOperation=INKB();zpath(R);fx.clip('evenodd');fx.globalAlpha=o*k;fx.fillStyle=hex(col,(s.wash??.16)*u);fx.fillRect(bb[0]-5,bb[1]-5,bb[2]+10,bb[3]+10);
 fx.strokeStyle=hex(col,s.alpha??.55);fx.lineWidth=s.lw??1.7;fx.lineCap='round';
 for(let i=0;i<n;i++){const f=i/n;if(f>u*1.02)break;const d=-rad+i*sp,x0=cx+d*sa*-1,y0=cy+d*ca,dl=rad*Math.min(1,(u*1.02-f)*8+.15);
  fx.beginPath();for(let t=-dl;t<=dl;t+=24){const j=Math.sin(i*1.7+t*.05)*1.2;fx.lineTo(x0+ca*t-sa*j,y0+sa*t+ca*j)}fx.stroke()}
 fx.restore()},
// ruler: a clear drafting ruler is laid along A->B, then a red ink arrow is drawn along its edge (distances)
ruler(s,T){const [a,b]=tw(s);if(T<a||T>b)return;const A=proj(...s.from,.03),B=proj(...s.to,.03),dx=B[0]-A[0],dy=B[1]-A[1],L=Math.hypot(dx,dy),ang=Math.atan2(dy,dx);
 const ri=S5((T-a)/.35),u=S5((T-a-(s.delay??.4))/(s.dur??1.2)),fo=s.fout??.35,o=1-ss((T-b+fo)/fo),dk=!!P.look?.dark,w=s.w??58,m=s.margin??70;
 fx.save();fx.globalAlpha=o;fx.translate(A[0],A[1]);fx.rotate(ang);fx.translate(0,-w*.5-14);fx.translate(0,(1-ri)*-40);fx.globalAlpha=o*ri;
 fx.shadowColor='rgba(0,0,0,.25)';fx.shadowBlur=10;fx.shadowOffsetY=6;fx.fillStyle=dk?'rgba(200,210,220,.14)':'rgba(255,255,255,.45)';fx.beginPath();fx.roundRect(-m,-w/2,L+2*m,w,6);fx.fill();fx.shadowColor='transparent';
 fx.strokeStyle=dk?'rgba(220,230,240,.5)':'rgba(40,44,50,.45)';fx.lineWidth=1.2;fx.stroke();const sp=s.tick??(L/20);
 for(let i=0,x=0;x<=L+.1;i++,x+=sp){const th=i%10==0?w*.55:i%5==0?w*.38:w*.22;fx.beginPath();fx.moveTo(x,w/2);fx.lineTo(x,w/2-th);fx.stroke()}
 fx.restore();if(u>0){fx.save();fx.globalAlpha=o;fx.globalCompositeOperation=INKB();fx.strokeStyle=INKC();fx.fillStyle=INKC();fx.lineCap='round';fx.lineWidth=s.lw??5;
  if(P.look?.ink_glow){fx.shadowColor=INKC();fx.shadowBlur=P.look.ink_glow}const ex=A[0]+dx*u,ey=A[1]+dy*u;fx.beginPath();fx.moveTo(A[0],A[1]);fx.lineTo(ex,ey);fx.stroke();
  fx.beginPath();fx.arc(A[0],A[1],8,0,7);fx.fill();fx.translate(ex,ey);fx.rotate(ang);fx.beginPath();fx.moveTo(6,0);fx.lineTo(-18,-11);fx.lineTo(-18,11);fx.closePath();fx.fill();fx.restore()}},
// inkcircle: a quick hand-drawn red loop around a place (1.15 turns, wobbly), like circling it on the map with a pen
inkcircle(s,T){const [a,b]=tw(s);if(T<a||T>b)return;const c=proj(...s.lonlat,.03),r=s.r??70,u=clamp((T-a)/(s.draw??.55)),fo=s.fout??.3,o=1-ss((T-b+fo)/fo),sd=s.seed??1;
 fx.save();fx.globalAlpha=o;fx.globalCompositeOperation=INKB();fx.strokeStyle=INKC();fx.lineCap='round';fx.lineWidth=s.lw??4.5;if(P.look?.ink_glow){fx.shadowColor=INKC();fx.shadowBlur=P.look.ink_glow}
 fx.beginPath();const N=80,tot=1.15*u;for(let i=0;i<=N*tot;i++){const t=i/N,th=-2.2+t*2*Math.PI,k=1+.06*Math.sin(3*th+sd)+.05*t,rx=r*1.25*k,ry=r*.85*k;i?fx.lineTo(c[0]+Math.cos(th)*rx,c[1]+Math.sin(th)*ry):fx.moveTo(c[0]+Math.cos(th)*rx,c[1]+Math.sin(th)*ry)}fx.stroke();fx.restore()},
// paper: the country as a paper cut-out: it lifts (shadow grows), slides by `off` [dlon,dlat] and lands; hatched in red ink, red edge
paper(s,T){const [a,b]=tw(s);if(T<a||T>b)return;const R=s.names.flatMap(zq),c0=s.at,mt=s.mt??a,mv=s.move??1.2,km=S5((T-mt)/mv);
 const p0=proj(c0[0],c0[1],.03),p1=proj(c0[0]+(s.off?.[0]??0),c0[1]+(s.off?.[1]??0),.03),dx=(p1[0]-p0[0])*km,dy=(p1[1]-p0[1])*km;
 const l=ss((T-(mt-.3))/.3)*(1-ss((T-(mt+mv-.05))/.35)),fi=ss((T-a)/(s.fin??.25)),fo=s.fout??.4,o=fi*(1-ss((T-b+fo)/fo)),bb=bbox(R.flat()),cx=bb[0]+bb[2]/2,cy=bb[1]+bb[3]/2;
 fx.save();fx.translate(cx+dx,cy+dy-l*10);fx.rotate((s.tilt??-1.5)*Math.PI/180*l);fx.scale(1+.035*l,1+.035*l);fx.translate(-cx,-cy);fx.globalAlpha=o;
 fx.shadowColor=`rgba(20,16,12,${.18+.22*l})`;fx.shadowBlur=6+30*l;fx.shadowOffsetX=3+14*l;fx.shadowOffsetY=4+22*l;zpath(R);fx.fillStyle=s.paper??(P.look?.paper_cut??'#f4f1ea');fx.fill('evenodd');fx.shadowColor='transparent';
 zpath(R);fx.clip('evenodd');fx.globalCompositeOperation=INKB();fx.fillStyle=hex(s.color??INKC(),s.wash??.14);fx.fillRect(bb[0]-5,bb[1]-5,bb[2]+10,bb[3]+10);
 const sp=s.sp??12,ang=-38*Math.PI/180,ca=Math.cos(ang),sa=Math.sin(ang),rad=Math.hypot(bb[2],bb[3])/2+20;fx.strokeStyle=hex(s.color??INKC(),.5);fx.lineWidth=1.7;
 for(let d=-rad,i=0;d<rad;d+=sp,i++){const x0=cx-d*sa,y0=cy+d*ca;fx.beginPath();for(let t=-rad;t<=rad;t+=24){const j=Math.sin(i*1.7+t*.05)*1.2;fx.lineTo(x0+ca*t-sa*j,y0+sa*t+ca*j)}fx.stroke()}
 fx.restore();fx.save();fx.translate(cx+dx,cy+dy-l*10);fx.rotate((s.tilt??-1.5)*Math.PI/180*l);fx.scale(1+.035*l,1+.035*l);fx.translate(-cx,-cy);fx.globalAlpha=o;
 fx.lineJoin='round';zpath(R);fx.strokeStyle=s.color??INKC();fx.lineWidth=s.w??3.6;fx.stroke();fx.restore()},
// inkstamp: a rubber stamp slams onto the paper (date / verdict), speckled ink, printed with multiply
inkstamp(s,T){const [a,b]=tw(s);if(T<a||T>b)return;const key=s.text+'|'+(s.size??96)+'|'+(s.sub??'');let C=_stampC[key];
 if(!C){C=document.createElement('canvas');const g=C.getContext('2d'),sz=s.size??96;g.font=`900 ${sz}px M`;g.letterSpacing=`${Math.round(sz*.06)}px`;const w=g.measureText(s.text).width,ssz=Math.round(sz*.3);
  C.width=Math.ceil(w+sz*.9);C.height=Math.ceil(sz*1.45+(s.sub?ssz*1.3:0));const W=C.width,H=C.height;g.font=`900 ${sz}px M`;g.letterSpacing=`${Math.round(sz*.06)}px`;
  g.strokeStyle='#000';g.lineWidth=sz*.07;g.strokeRect(sz*.12,sz*.12,W-sz*.24,H-sz*.24);g.lineWidth=sz*.025;g.strokeRect(sz*.24,sz*.24,W-sz*.48,H-sz*.48);
  g.fillStyle='#000';g.textAlign='center';g.textBaseline='middle';g.fillText(s.text,W/2,sz*.74+(s.sub?0:sz*.0));
  if(s.sub){g.font=`800 ${ssz}px M`;g.letterSpacing='6px';g.fillText(s.sub,W/2,sz*.74+sz*.62)}
  g.globalCompositeOperation='destination-out';let r=7;const rnd=()=>(r=(r*9301+49297)%233280)/233280;
  for(let i=0;i<W*H/55;i++){g.globalAlpha=.25+rnd()*.75;g.beginPath();g.arc(rnd()*W,rnd()*H,rnd()*rnd()*3.2+.4,0,7);g.fill()}
  g.globalCompositeOperation='source-in';g.globalAlpha=1;g.fillStyle=s.color??INKC();g.fillRect(0,0,W,H);_stampC[key]=C}
 const k=clamp((T-a)/.16),sc=1+(1-k)*1.3,fo=s.fout??.35,o=Math.min(1,k*1.6)*(1-ss((T-b+fo)/fo)),[x,y]=s.xy??[200,140];
 fx.save();fx.translate(x,y);fx.rotate((s.rot??-5)*Math.PI/180);fx.scale(sc,sc);fx.globalAlpha=o*(s.alpha??.92);fx.globalCompositeOperation=INKB();fx.drawImage(C,-C.width/2,-C.height/2);
 if(k<1){fx.globalCompositeOperation='source-over';fx.globalAlpha=(1-k)*.25;fx.fillStyle='#000';fx.fillRect(-C.width/2,-C.height/2,C.width,C.height)}fx.restore()},
// paperfx: the sheet itself - screen-space paper fibre (stays crisp at any zoom) and a soft desk-lamp light
paperfx(s,T){if(!_PFX){_PFX=document.createElement('canvas');_PFX.width=1920;_PFX.height=1080;const g=_PFX.getContext('2d'),im=g.createImageData(1920,1080);let r=11;const rnd=()=>(r=(r*9301+49297)%233280)/233280;
  for(let i=0;i<im.data.length;i+=4){const v=128+(rnd()-.5)*26;im.data[i]=im.data[i+1]=im.data[i+2]=v;im.data[i+3]=255}g.putImageData(im,0,0);
  for(let i=0;i<2600;i++){const x=rnd()*1920,y=rnd()*1080,l=8+rnd()*40,a=(rnd()-.5)*.9;g.strokeStyle=rnd()<.5?'rgba(255,255,255,.09)':'rgba(0,0,0,.08)';g.lineWidth=.6+rnd();g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+l*.5,y+(rnd()-.5)*6,x+l*Math.cos(a),y+l*Math.sin(a));g.stroke()}
  const bl=g.createImageData(1,1);}
 const dk=!!P.look?.dark;fx.save();fx.globalCompositeOperation='overlay';fx.globalAlpha=s.alpha??(dk?.22:.4);fx.drawImage(_PFX,0,0);
 // desk lamp: a soft warm light from the upper left + a plain vignette (smooth, no banding rings)
 const [lx,ly]=s.lamp??[420,140];fx.globalCompositeOperation='screen';fx.globalAlpha=1;let g=fx.createRadialGradient(lx,ly,0,lx,ly,1100);
 g.addColorStop(0,dk?'rgba(70,52,40,.35)':'rgba(255,242,220,.25)');g.addColorStop(1,'rgba(0,0,0,0)');fx.fillStyle=g;fx.fillRect(0,0,1920,1080);
 fx.globalCompositeOperation='source-over';g=fx.createRadialGradient(960,540,420,960,540,1250);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,dk?'rgba(0,0,0,.42)':'rgba(60,42,25,.3)');
 fx.fillStyle=g;fx.fillRect(0,0,1920,1080);fx.restore()},
// rcount: the REDRAWN counter - a small corner badge that ticks up every time a border is redrawn
rcount(s,T){const [a,b]=tw(s);if(T<a||T>b)return;let n=s.keys[0][1],tk=-9;for(const [t,v] of s.keys)if(T>=t){n=v;tk=t}const p=Math.exp(-(T-tk)*6),o=ss((T-a)/.4)*(1-ss((T-b+.4)/.4)),[x,y]=s.xy??[1860,1010];
 fx.save();fx.translate(x,y);fx.globalAlpha=o;fx.font='800 30px M';fx.letterSpacing='5px';const lw=fx.measureText('REDRAWN').width;fx.font='900 46px M';fx.letterSpacing='0px';const nw=fx.measureText('×'+n).width,W=lw+nw+60,H=62;
 fx.shadowColor='rgba(0,0,0,.35)';fx.shadowBlur=14;fx.fillStyle='rgba(16,17,20,.86)';fx.beginPath();fx.roundRect(-W,-H/2,W,H,10);fx.fill();fx.shadowBlur=0;
 fx.fillStyle='#c1121f';fx.fillRect(-W,-H/2+10,5,H-20);fx.textBaseline='middle';fx.textAlign='left';fx.font='800 30px M';fx.letterSpacing='5px';fx.fillStyle='#eae6dd';fx.fillText('REDRAWN',-W+22,2);
 fx.font='900 46px M';fx.letterSpacing='0px';fx.save();fx.translate(-nw/2-16,2);fx.scale(1+.45*p,1+.45*p);fx.fillStyle=p>.05?`rgb(255,${Math.round(255-200*p)},${Math.round(255-210*p)})`:'#ffffff';fx.textAlign='center';fx.fillText('×'+n,0,0);fx.restore();fx.restore()},
donut(s,T){const [a,b]=tw(s),L=life(T,a,b,.01,.35);if(!L)return;let x,y;if(s.lonlat){const p=proj(...s.lonlat,.05);x=p[0]+(s.off??[0,0])[0];y=p[1]+(s.off??[0,0])[1]}else [x,y]=s.xy;
 const r=s.r??78,e=obk((T-a)/.45,1.8),k=S5((T-a-.25)/(s.dur??1.1)),pc=s.pct*k;fx.save();fx.translate(x,y);fx.scale(e,e);fx.globalAlpha=L.o;
 fx.shadowColor='rgba(0,0,0,.6)';fx.shadowBlur=18;fx.fillStyle='rgba(10,12,16,.55)';fx.beginPath();fx.arc(0,0,r*.86,0,7);fx.fill();
 fx.lineWidth=r*.3;fx.strokeStyle='rgba(255,255,255,.95)';fx.beginPath();fx.arc(0,0,r,0,7);fx.stroke();fx.shadowBlur=0;
 fx.lineCap='round';fx.lineWidth=r*.17;fx.strokeStyle=s.color??'#35e85f';fx.shadowColor=s.color??'#35e85f';fx.shadowBlur=12;if(pc>.3){fx.beginPath();fx.arc(0,0,r,-Math.PI/2,-Math.PI/2+2*Math.PI*pc/100);fx.stroke()}
 mtext(Math.round(pc)+'%',0,2,r*.6,{color:s.numColor??'#ffe14d',weight:900});
 if(s.label){fx.font=`800 ${s.lsize??38}px M`;fx.letterSpacing='2px';const tw2=fx.measureText(s.label).width,ph=(s.lsize??38)*1.45,py=r+ph*.5+18;fx.shadowColor='rgba(0,0,0,.5)';fx.shadowBlur=10;fx.fillStyle='#f4f4f0';fx.beginPath();fx.roundRect(-tw2/2-22,py-ph/2,tw2+44,ph,ph/2);fx.fill();
  mtext(s.label,0,py+1,s.lsize??38,{color:'#15171b',weight:800,ls:2,shadow:'transparent'})}
 fx.restore()},
kb(s,T){const [a,b]=tw(s),L=life(T,a,b,s.fin??.55,s.fout??.6);if(!L)return;const img=PIMG[s.img],u=clamp((T-a)/(b-a)),e=u*.75+S5(u)*.25,r=s.r0.map((v,i)=>v+(s.r1[i]-v)*e);
 const sw=(r[2]-r[0])*img.width,sh=sw*1080/1920;fx.save();fx.globalAlpha=L.i*L.o;fx.filter=s.filter??'sepia(.18) contrast(1.06) saturate(.9)';fx.drawImage(img,r[0]*img.width,r[1]*img.height,sw,sh,0,0,1920,1080);fx.filter='none';
 const g=fx.createRadialGradient(960,540,300,960,540,1150);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(.6,'rgba(0,0,0,.08)');g.addColorStop(1,'rgba(0,0,0,.62)');fx.fillStyle=g;fx.fillRect(0,0,1920,1080);
 fx.globalAlpha=L.i*L.o*.07;fx.globalCompositeOperation='overlay';const ox=Math.floor(nz(T*7)*200+200),oy=Math.floor(nz(T*5+3)*200+200);for(let gx=-ox;gx<1920;gx+=256)for(let gy=-oy;gy<1080;gy+=256)fx.drawImage(GRAIN,gx,gy);fx.globalCompositeOperation='source-over';
 if(T<a+.3&&s.flash!==false){fx.globalAlpha=(1-(T-a)/.3)*.85;fx.fillStyle='#fff';fx.fillRect(0,0,1920,1080)}
 if(s.caption){const k=S5((T-a-.5)/.5)*L.o;fx.globalAlpha=k*L.i;const gb=fx.createLinearGradient(0,880,0,1080);gb.addColorStop(0,'rgba(0,0,0,0)');gb.addColorStop(1,'rgba(0,0,0,.72)');fx.fillStyle=gb;fx.fillRect(0,880,1920,200);fx.globalAlpha=k;fx.fillStyle=ACC2();fx.fillRect(90,958,6,64);mtext(s.caption,116,972,38,{align:'left',weight:800,ls:3});if(s.credit)mtext(s.credit,116,1012,36,{align:'left',weight:600,ls:2,color:'#d8d4c8'})}
 fx.restore()},
silo(s,T){const [a,b]=tw(s),L=life(T,a,b,.01,s.fout??.45);if(!L)return;const R=s.names.flatMap(zq),img=PIMG[s.img],bb=bbox(R.flat()),c=s.at?proj(...s.at,.03):ctr(R);
 const [cx,cy,cs]=s.crop??[.5,.3,.5],side=s.size??Math.max(bb[2],bb[3])*.9,scl=side/(cs*img.width),k=S5((T-a)/(s.rise??.9)),dy=(1-k)*bb[3]*1.1;
 // disc: for a thin or broken-up territory the face also shows in a round window over it (the window grows with the rise)
 const dr=(s.disc??0)*obk(k,1.6),clips=[()=>{zpath(R);fx.clip('evenodd')}];if(dr>1)clips.push(()=>{fx.beginPath();fx.arc(c[0],c[1],dr,0,7);fx.clip()});
 for(const cl of clips){fx.save();fx.globalAlpha=L.o;cl();fx.fillStyle=hex(s.color??'#1d2b5a',.85);fx.fillRect(Math.min(bb[0],c[0]-dr)-10,Math.min(bb[1],c[1]-dr)-10,Math.max(bb[2],2*dr)+bb[0]-Math.min(bb[0],c[0]-dr)+20,Math.max(bb[3],2*dr)+bb[1]-Math.min(bb[1],c[1]-dr)+20);
  fx.filter=s.filter??'saturate(.9) contrast(1.05)';fx.drawImage(feathered(img),c[0]-cx*img.width*scl,c[1]+dy-cy*img.height*scl,img.width*scl,img.height*scl);fx.filter='none';
  const g=fx.createLinearGradient(0,bb[1],0,bb[1]+bb[3]);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(.7,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,.45)');fx.fillStyle=g;fx.fillRect(bb[0],bb[1],bb[2],bb[3]);fx.restore()}
 fx.save();fx.globalAlpha=L.o*S5((T-a-.2)/.5);if(dr>1){fx.save();fx.beginPath();fx.rect(-400,-400,2720,1880);fx.arc(c[0],c[1],dr,0,7);fx.clip('evenodd')}edgeStroke(R,'#ffffff',2.8,14,null);if(dr>1)fx.restore();if(dr>1){fx.strokeStyle='#ffffff';fx.lineWidth=3;fx.shadowColor='#ffffff';fx.shadowBlur=14;fx.beginPath();fx.arc(c[0],c[1],dr,0,7);fx.stroke()}fx.restore()},
// ccard: calm documentary chapter card - light wide-tracked title, small gold part line, thin rule, slow tracking drift
ccard(s,T){const [a,b]=tw(s),L=life(T,a,b,s.fin??.9,s.fout??.8);if(!L)return;const u=clamp((T-a)/(b-a)),y=s.y??540,o=L.i*L.o;
 // corner: chapter tag in the lower-left glass plate, styled like the date panel (user: full card only at the start)
 if(s.corner){const x0=s.x??60,yb=s.yb??1010,ps=s.psize??36,ts=s.size??66,ss=s.ssize??36,e=obk((T-a)/.6,1.2),ac=s.accent??'#d8b765';
  const ls=(s.ls0??16)+((s.ls1??6)-(s.ls0??16))*S5(u*1.3);
  fx.save();fx.font=`300 ${ts}px M`;fx.letterSpacing=ls+'px';const w1=fx.measureText(s.text).width;fx.font=`600 ${ps}px M`;fx.letterSpacing='10px';const w2=fx.measureText(s.part).width;
  let w3=0;if(s.sub){fx.font=`500 ${ss}px M`;fx.letterSpacing='5px';w3=fx.measureText(s.sub).width}fx.restore();
  const pw=Math.max(w1,w2,w3)+86,ph=ps+ts+(s.sub?ss+30:0)+78,top=yb-ph;
  fx.save();fx.translate((1-e)*-90,0);fx.globalAlpha=o;fx.shadowColor='rgba(0,0,0,.55)';fx.shadowBlur=24;fx.fillStyle=s.plate??'rgba(10,12,17,.74)';fx.beginPath();fx.roundRect(x0,top,pw,ph,14);fx.fill();fx.shadowBlur=0;
  const sh=fx.createLinearGradient(0,top,0,top+ph*.5);sh.addColorStop(0,'rgba(255,255,255,.10)');sh.addColorStop(1,'rgba(255,255,255,0)');fx.fillStyle=sh;fx.beginPath();fx.roundRect(x0,top,pw,ph*.5,[14,14,0,0]);fx.fill();
  fx.strokeStyle=hex(ac,.6);fx.lineWidth=1.5;fx.beginPath();fx.roundRect(x0,top,pw,ph,14);fx.stroke();
  fx.fillStyle=ac;fx.shadowColor=ac;fx.shadowBlur=8;fx.beginPath();fx.roundRect(x0,top+12,6,ph-24,3);fx.fill();fx.shadowBlur=0;
  const tx=x0+40;let yy=top+30+ps*.5;fx.textAlign='left';fx.textBaseline='middle';
  fx.globalAlpha=o*S5((T-a-.15)/.6);fx.font=`600 ${ps}px M`;fx.letterSpacing='10px';fx.fillStyle=ac;fx.fillText(s.part,tx,yy);
  yy+=ps*.5+14+ts*.5;fx.globalAlpha=o*S5((T-a-.3)/.8);fx.font=`300 ${ts}px M`;fx.letterSpacing=ls+'px';fx.fillStyle='#ffffff';fx.shadowColor='rgba(0,0,0,.5)';fx.shadowBlur=10;fx.fillText(s.text,tx,yy);fx.shadowBlur=0;
  if(s.sub){yy+=ts*.5+14;const kl=S5((T-a-.5)/.9),lg=fx.createLinearGradient(tx,0,tx+pw-80,0);lg.addColorStop(0,hex(ac,1));lg.addColorStop(1,hex(ac,0));fx.globalAlpha=o*.9;fx.fillStyle=lg;fx.fillRect(tx,yy,(pw-80)*kl,2);
   yy+=16+ss*.5;fx.globalAlpha=o*S5((T-a-.8)/.8);fx.font=`500 ${ss}px M`;fx.letterSpacing='5px';fx.fillStyle='#d6d3cc';fx.fillText(s.sub,tx,yy)}
  fx.restore();return}
 fx.save();fx.globalAlpha=o*(s.dim??.55);const g=fx.createLinearGradient(0,y-260,0,y+260);g.addColorStop(0,'rgba(6,7,10,0)');g.addColorStop(.5,'rgba(6,7,10,.85)');g.addColorStop(1,'rgba(6,7,10,0)');fx.fillStyle=g;fx.fillRect(0,y-260,1920,520);fx.restore();
 const ts=s.size??88,ls=(s.ls0??26)+((s.ls1??14)-(s.ls0??26))*S5(u*1.15),rise=(1-S5((T-a)/1.2))*14;
 fx.save();fx.font=`300 ${ts}px M`;fx.letterSpacing=ls+'px';const tw2=fx.measureText(s.text).width;fx.restore();
 const kp=S5((T-a-.15)/.8);mtext(s.part,960,y-ts*.95+rise*.6,s.psize??36,{weight:600,color:s.pcolor??'#d8b765',ls:12,alpha:o*kp,shadow:'rgba(0,0,0,.5)'});
 mtext(s.text,960+ls*.5,y+rise,ts,{weight:300,ls:ls,alpha:o*S5((T-a-.3)/1.0),shadow:'rgba(0,0,0,.55)'});
 const kl=S5((T-a-.55)/1.1),hw=(tw2/2+30)*kl;fx.save();fx.globalAlpha=o*.85;const lg=fx.createLinearGradient(960-hw,0,960+hw,0);lg.addColorStop(0,'rgba(216,183,101,0)');lg.addColorStop(.5,'rgba(216,183,101,1)');lg.addColorStop(1,'rgba(216,183,101,0)');fx.fillStyle=lg;fx.fillRect(960-hw,y+ts*.72,2*hw,2);fx.restore();
 if(s.sub)mtext(s.sub,960,y+ts*1.25,s.ssize??36,{weight:500,color:'#d6d3cc',ls:6,alpha:o*S5((T-a-.9)/.8),shadow:'rgba(0,0,0,.5)'})},
scrawl(s,T){const [a,b]=tw(s),L=life(T,a,b,.01,.35);if(!L)return;const [x,y]=s.xy,sz=s.size??66,col=s.color??'#ffe14d',k=S5((T-a)/(s.write??.7));
 fx.save();fx.globalAlpha=L.o;fx.font=`700 ${sz}px H`;fx.letterSpacing='0px';const W=fx.measureText(s.text).width;fx.translate(x,y);fx.rotate((s.rot??-4)*Math.PI/180);
 fx.save();fx.beginPath();fx.rect(-20,-sz,(W+40)*k,sz*2);fx.clip();fx.textAlign='left';fx.textBaseline='middle';fx.shadowColor='rgba(0,0,0,.85)';fx.shadowBlur=12;fx.fillStyle=col;fx.fillText(s.text,0,0);fx.restore();fx.restore();
 if(s.to){const p0=s.from??[x+W*.5,y+sz*.55],p1=s.to,mid=[(p0[0]+p1[0])/2+(s.bend??60),(p0[1]+p1[1])/2-(s.bend??60)*.3],N=30,Q=[];for(let i=0;i<=N;i++){const t=i/N;Q.push([(1-t)**2*p0[0]+2*(1-t)*t*mid[0]+t*t*p1[0],(1-t)**2*p0[1]+2*(1-t)*t*mid[1]+t*t*p1[1]])}
  const ka=S5((T-a-(s.write??.7)*.6)/.55),P2=plCut(Q,ka);fx.save();fx.globalAlpha=L.o;fx.lineCap='round';fx.lineJoin='round';fx.strokeStyle=col;fx.lineWidth=5;fx.shadowColor='rgba(0,0,0,.8)';fx.shadowBlur=10;polyPath(P2);fx.stroke();
  if(ka>.97){const [qx,qy]=Q[N],[px,py]=Q[N-3],an=Math.atan2(qy-py,qx-px);fx.beginPath();fx.moveTo(qx-Math.cos(an-.5)*24,qy-Math.sin(an-.5)*24);fx.lineTo(qx,qy);fx.lineTo(qx-Math.cos(an+.5)*24,qy-Math.sin(an+.5)*24);fx.stroke()}fx.restore()}},
});

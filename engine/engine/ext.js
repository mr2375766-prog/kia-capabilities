// ======== REDRAWN long-form overlays ========
const STAR=(x,y,r,rot=0)=>{fx.beginPath();for(let i=0;i<10;i++){const a=rot-Math.PI/2+i*Math.PI/5,q=i%2?r*.4:r;fx.lineTo(x+Math.cos(a)*q,y+Math.sin(a)*q)}fx.closePath()};
function ujack(x,y,w,h){fx.save();fx.beginPath();fx.rect(x,y,w,h);fx.clip();fx.fillStyle='#012169';fx.fillRect(x,y,w,h);const t=h/15;
 fx.lineCap='butt';fx.strokeStyle='#fff';fx.lineWidth=t*3;fx.beginPath();fx.moveTo(x,y);fx.lineTo(x+w,y+h);fx.moveTo(x+w,y);fx.lineTo(x,y+h);fx.stroke();
 fx.strokeStyle='#C8102E';fx.lineWidth=t;fx.beginPath();fx.moveTo(x,y);fx.lineTo(x+w,y+h);fx.moveTo(x+w,y);fx.lineTo(x,y+h);fx.stroke();
 fx.fillStyle='#fff';fx.fillRect(x+w/2-t*2.5,y,t*5,h);fx.fillRect(x,y+h/2-t*2.5,w,t*5);fx.fillStyle='#C8102E';fx.fillRect(x+w/2-t*1.5,y,t*3,h);fx.fillRect(x,y+h/2-t*1.5,w,t*3);fx.restore()}
function drawFlag(c,x,y,w,h){fx.save();
 if(c=='us'){for(let i=0;i<13;i++){fx.fillStyle=i%2?'#fff':'#B22234';fx.fillRect(x,y+h*i/13,w,h/13+1)}const cw=w*.4,ch=h*7/13;fx.fillStyle='#3C3B6E';fx.fillRect(x,y,cw,ch);fx.fillStyle='#fff';
  for(let r=0;r<9;r++)for(let k=0;k<(r%2?5:6);k++){STAR(x+cw*((k+(r%2?1:.5))/6),y+ch*(r+.6)/9.6,Math.min(cw,ch)*.045);fx.fill()}}
 else if(c=='fr'){['#0055A4','#fff','#EF4135'].forEach((k,i)=>{fx.fillStyle=k;fx.fillRect(x+w*i/3,y,w/3+1,h)})}
 else if(c=='es'){fx.fillStyle='#AA151B';fx.fillRect(x,y,w,h);fx.fillStyle='#F1BF00';fx.fillRect(x,y+h/4,w,h/2)}
 else if(c=='ru'){['#fff','#0039A6','#D52B1E'].forEach((k,i)=>{fx.fillStyle=k;fx.fillRect(x,y+h*i/3,w,h/3+1)})}
 else if(c=='mx'){['#006847','#fff','#CE1126'].forEach((k,i)=>{fx.fillStyle=k;fx.fillRect(x+w*i/3,y,w/3+1,h)});const r=Math.min(w/3,h)*.22;fx.fillStyle='#8a5a1c';fx.beginPath();fx.ellipse(x+w/2,y+h/2,r,r*1.1,0,0,7);fx.fill();fx.strokeStyle='#3d7a2a';fx.lineWidth=r*.18;fx.beginPath();fx.arc(x+w/2,y+h/2+r*.2,r*1.15,.3,Math.PI-.3);fx.stroke()}
 else if(c=='tx'){fx.fillStyle='#fff';fx.fillRect(x,y,w,h/2);fx.fillStyle='#BF0A30';fx.fillRect(x,y+h/2,w,h/2);fx.fillStyle='#002868';fx.fillRect(x,y,w/3,h);fx.fillStyle='#fff';STAR(x+w/6,y+h/2,Math.min(w/3,h)*.3);fx.fill()}
 else if(c=='gb'){ujack(x,y,w,h)}
 else if(c=='hi'){const cols=['#fff','#D21034','#00247D'];for(let i=0;i<8;i++){fx.fillStyle=cols[i%3];fx.fillRect(x,y+h*i/8,w,h/8+1)}ujack(x,y,w*.45,h/2)}
 else if(c=='native'){fx.fillStyle='#8a4b1f';fx.fillRect(x,y,w,h)}
 fx.restore()}
// draw a flag covering a box, with a soft cloth-like shading so it does not look flat
function flagCover(c,bb,T,ar=1.6){let [x,y,w,h]=bb;if(w/h>ar){const nh=w/ar;y-=(nh-h)/2;h=nh}else{const nw=h*ar;x-=(nw-w)/2;w=nw}drawFlag(c,x,y,w,h);
 const g=fx.createLinearGradient(x,y,x+w,y+h);for(let i=0;i<=8;i++){const v=.5+.5*Math.sin(i*1.9+T*2.2);g.addColorStop(i/8,`rgba(0,0,0,${.05+.16*v})`)}fx.fillStyle=g;fx.fillRect(x,y,w,h)}
const ctr=R=>{let a=0,cx=0,cy=0;for(const Q of R)for(let i=0;i<Q.length;i++){const [x0,y0]=Q[i],[x1,y1]=Q[(i+1)%Q.length],f=x0*y1-x1*y0;a+=f;cx+=(x0+x1)*f;cy+=(y0+y1)*f}return Math.abs(a)>1?[cx/3/a,cy/3/a]:bbox(R.flat()).slice(0,2)};
function cond(str,x,y,size,o={}){fx.save();fx.globalAlpha=o.alpha??1;fx.translate(x,y);fx.rotate(o.rot??0);fx.scale(o.sc??1,o.sc??1);if(o.skew)fx.transform(1,0,o.skew,1,0,0);fx.font=`${size}px ${o.font??'B'}`;fx.textAlign=o.align??'center';fx.textBaseline='middle';
 const d=Math.max(2,size*.055);fx.fillStyle=o.depth??'#3a2300';for(let i=d;i>0;i-=1.2)fx.fillText(str,i*.35,i);   // 3D extrusion
 fx.shadowColor='rgba(0,0,0,.65)';fx.shadowBlur=size*.25;fx.shadowOffsetY=size*.08;
 let fill=o.color??'#ffc52e';if(fill=='gold'||!o.color){const g=fx.createLinearGradient(0,-size*.45,0,size*.45);g.addColorStop(0,'#ffe27a');g.addColorStop(.55,'#ffb81c');g.addColorStop(1,'#e08a00');fill=g}
 fx.fillStyle=fill;fx.fillText(str,0,0);if(o.glow){fx.shadowColor=o.glow;fx.shadowBlur=size*.4;fx.shadowOffsetY=0;fx.fillText(str,0,0)}fx.restore()}
const pop=(T,a,b,inD=.35,outD=.3)=>{if(T<a||T>b)return null;return {u:back((T-a)/inD),e:ss((T-a)/inD),ex:ss((T-b+outD)/outD)}};
Object.assign(DRAW,{
// territory filled with a flag (circle reveal from the centre, white flash, glowing white edge). to:{t,flag} cross-fades to another flag
zflag(s,T){const [a,b]=s.t;if(T<a||T>b)return;const out=1-ss((T-b+.35)/.35),R=s.names.flatMap(zq),bb=bbox(R.flat()),c=s.centre?proj(...s.centre,.25):ctr(R),
  rad=Math.hypot(bb[2],bb[3])*ss((T-a)/(s.reveal??.7)),fl=Math.max(0,1-(T-a)/.5);
 fx.save();fx.globalAlpha=out;fx.save();zpath(R);fx.clip('evenodd');fx.beginPath();fx.arc(c[0],c[1],rad+1,0,7);fx.clip();
 fx.globalAlpha=out*(s.alpha??.9);flagCover(s.flag,bb,T);if(s.to&&T>s.to.t){fx.globalAlpha=out*(s.alpha??.9)*ss((T-s.to.t)/.5);flagCover(s.to.flag,bb,T)}
 if(s.dim){fx.globalAlpha=out*s.dim;fx.fillStyle='#000';fx.fillRect(...bb)}
 if(fl>0){fx.globalAlpha=out*fl*.7;fx.fillStyle='#fff';fx.fillRect(...bb)}fx.restore();
 fx.lineJoin='round';fx.strokeStyle='#fff';fx.shadowColor=s.glow??'#fff';fx.shadowBlur=22;fx.lineWidth=s.width??3;zpath(R);fx.stroke();fx.shadowBlur=8;fx.stroke();fx.restore()},
// big condensed gold name with 3D depth, pops from big to small
cname(s,T){const p=pop(T,s.t[0],s.t[1],.4);if(!p)return;const [x,y]=at(s);cond(s.text,x,y,s.size??110,{color:s.color,glow:s.glow,depth:s.depth,rot:s.rot??-.04,skew:s.skew??-.12,alpha:Math.min(1,(T-s.t[0])/.1)*(1-p.ex),sc:(1+1.2*(1-p.e)**2)*(1+.03*(T-s.t[0]))*(1+p.ex*.6)})},
// number (counting) + label inside a region, India-reference style
stat(s,T){const p=pop(T,s.t[0],s.t[1],.4);if(!p)return;const [x,y]=at(s),sz=s.size??150,al=Math.min(1,(T-s.t[0])/.1)*(1-p.ex),sc=Math.min(1.15,p.u)*(1+.02*(T-s.t[0]));
 cond(cnt(s,s.text,T),x,y-sz*.18,sz,{color:s.color??'#fff',glow:s.glow,depth:s.depth??'#111',alpha:al,sc,rot:s.rot??-.03});
 if(s.label)cond(s.label,x,y+sz*.55,sz*.42,{color:s.lcolor??'#fff',depth:'#111',alpha:al*ss((T-s.t[0]-.25)/.3),sc,rot:s.rot??-.03})},
// thick white curved arrow + condensed label, label words in [] are highlighted yellow
carrow(s,T){const [a,b]=s.t;if(T<a||T>b)return;const o=1-ss((T-b+.3)/.3),p=s.from.length==2&&!s.screen?proj(...s.from,.3):s.from,q=s.to.length==2&&!s.screen?proj(...s.to,.3):s.to,k=ss((T-a)/(s.draw??.5)),bend=s.bend??.35;
 const mx=(p[0]+q[0])/2-(q[1]-p[1])*bend,my=(p[1]+q[1])/2+(q[0]-p[0])*bend,pt=u=>[(1-u)**2*p[0]+2*u*(1-u)*mx+u*u*q[0],(1-u)**2*p[1]+2*u*(1-u)*my+u*u*q[1]];
 fx.save();fx.globalAlpha=o;fx.lineCap='round';fx.strokeStyle='#fff';fx.lineWidth=s.width??13;fx.shadowColor='rgba(0,0,0,.6)';fx.shadowBlur=14;fx.beginPath();for(let i=0;i<=40;i++){const [x,y]=pt(k*i/40);i?fx.lineTo(x,y):fx.moveTo(x,y)}fx.stroke();
 if(k>.05){const e=pt(k),e0=pt(k-.04),an=Math.atan2(e[1]-e0[1],e[0]-e0[0]),hs=(s.width??13)*2.6;fx.translate(...e);fx.rotate(an);fx.fillStyle='#fff';fx.beginPath();fx.moveTo(hs*.9,0);fx.lineTo(-hs*.6,-hs*.85);fx.lineTo(-hs*.6,hs*.85);fx.closePath();fx.fill()}fx.restore();
 if(s.label){const [lx,ly]=s.label.xy??p,lines=s.label.text.split('\n'),sz=s.label.size??54;lines.forEach((ln,i)=>{const t0=a+i*.12;if(T<t0)return;let parts=ln.split(/(\[[^\]]+\])/).filter(Boolean),wsum=0;fx.font=`${sz}px B`;
   const ws=parts.map(t=>fx.measureText(t.replace(/[\[\]]/g,'')).width);wsum=ws.reduce((x,y)=>x+y,0);let cx=lx-wsum/2;
   parts.forEach((t,j)=>{cond(t.replace(/[\[\]]/g,''),cx+ws[j]/2,ly+i*sz*.95,sz,{color:t[0]=='['?ACC2():'#fff',depth:'#111',alpha:o*ss((T-t0)/.25),rot:s.label.rot??-.05,skew:0});cx+=ws[j]})})}},
// yellow glowing dots linked by lines to a hub
network(s,T){const [a,b]=s.t;if(T<a||T>b)return;const o=1-ss((T-b+.3)/.3),pts=s.points.map(p=>proj(...p,.3)),h=pts[s.hub??0];
 fx.save();fx.globalAlpha=o;fx.shadowColor=s.color??'#ffe11a';fx.shadowBlur=16;pts.forEach((q,i)=>{const t0=a+i*(s.step??.08);if(T<t0)return;const k=ss((T-t0)/.4);
  fx.strokeStyle=s.color??'#ffe11a';fx.lineWidth=3;fx.beginPath();fx.moveTo(...h);fx.lineTo(h[0]+(q[0]-h[0])*k,h[1]+(q[1]-h[1])*k);fx.stroke();
  const r=9*back((T-t0)/.3);fx.fillStyle=s.color??'#ffe11a';fx.beginPath();fx.arc(...q,Math.max(.1,r),0,7);fx.fill();fx.fillStyle='#fff';fx.beginPath();fx.arc(...q,Math.max(.1,r*.45),0,7);fx.fill()});fx.restore()},
// round icon pin: glyph is a short text ($, ?, 1, ...) or 'star'
pin(s,T){const p=pop(T,s.t[0],s.t[1],.3);if(!p)return;const [x,y]=at(s),r=(s.size??38)*Math.max(.01,p.u);fx.save();fx.globalAlpha=1-p.ex;fx.translate(x,y+Math.sin(T*3)*3);
 fx.shadowColor=s.color??'#ff2a3c';fx.shadowBlur=26;fx.fillStyle=s.color??'#e8283a';fx.beginPath();fx.arc(0,0,r,0,7);fx.fill();fx.shadowBlur=0;fx.lineWidth=r*.13;fx.strokeStyle='#fff';fx.stroke();fx.fillStyle='#fff';
 if(s.glyph=='star'){STAR(0,0,r*.6);fx.fill()}else{fx.font=`${r*1.25}px B`;fx.textAlign='center';fx.textBaseline='middle';fx.fillText(s.glyph,0,r*.06)}
 if(s.label){fx.restore();cond(s.label,x,y+r*1.9,s.lsize??40,{color:'#fff',depth:'#111',alpha:1-p.ex});return}fx.restore()},
// a territory copied and slid onto another place to compare size
ghost(s,T){const [a,b]=s.t;if(T<a||T>b)return;const o=1-ss((T-b+.3)/.3),R=s.names.flatMap(zq),c=ctr(R),d=proj(...s.to,.25),k=ss((T-a-(s.delay??.2))/(s.move??1.1)),dx=(d[0]-c[0])*k,dy=(d[1]-c[1])*k;
 fx.save();fx.globalAlpha=o;fx.translate(dx,dy);fx.save();zpath(R);fx.clip('evenodd');fx.globalAlpha=o*(s.alpha??.85);if(s.flag)flagCover(s.flag,bbox(R.flat()),T);else{fx.fillStyle=s.color??'#ff2a3c';fx.fillRect(...bbox(R.flat()))}fx.restore();
 fx.strokeStyle='#fff';fx.lineWidth=3;fx.shadowColor='#fff';fx.shadowBlur=18;zpath(R);fx.stroke();fx.restore();
 if(s.label&&k>.95)cond(s.label,d[0],d[1],s.lsize??64,{color:'#fff',depth:'#111',alpha:o*ss((T-a-s.delay-(s.move??1.1))/.25)})},
// big white year / number, drops in; count:{from,to,t,dur} rolls it
year(s,T){const p=pop(T,s.t[0],s.t[1],.45);if(!p)return;const [x,y]=at(s);const str=s.count?String(Math.round(s.count.from+(s.count.to-s.count.from)*ss((T-s.count.t)/s.count.dur))):s.text;
 cond(str,x,y-(1-p.e)*200,s.size??230,{color:s.color??'#fff',depth:s.depth??'#222',glow:s.glow,alpha:Math.min(1,(T-s.t[0])/.12)*(1-p.ex),sc:(1+(1-p.e)*.6)*(1+.02*(T-s.t[0])),skew:0,rot:0})},
// Germany-style small subtitles: words appear as they are spoken
subw(s,T){const L=s.lines.find(l=>T>=l[0]-.05&&T<l[1]);if(!L)return;const vis=L[2].filter(w=>T>=w[0]).map(w=>w[1]).join(' ');if(!vis)return;fx.save();fx.globalAlpha=Math.min(1,(L[1]-T)/.15);
 fx.font='600 34px M';fx.textAlign='center';fx.textBaseline='middle';fx.lineJoin='round';fx.strokeStyle='rgba(0,0,0,.85)';fx.lineWidth=6;const full=L[2].map(w=>w[1]).join(' '),x0=960-fx.measureText(full).width/2;fx.textAlign='left';
 fx.strokeText(vis,x0,s.y??1012);fx.fillStyle='#fff';fx.fillText(vis,x0,s.y??1012);fx.restore()},
// dark question card text (typed)
question(s,T){const [a,b]=s.t;if(T<a||T>b)return;const o=1-ss((T-b+.3)/.3);fx.fillStyle=`rgba(0,0,0,${.55*ss((T-a)/.5)*o})`;fx.fillRect(0,0,1920,1080);
 s.lines.forEach((ln,i)=>{const t0=a+.2+i*.5;if(T<t0)return;cond(ln,960,s.y+i*(s.size??70)*1.05,i==s.lines.length-1&&s.big?s.size*1.2:s.size??70,{color:i==s.lines.length-1&&s.hl?ACC2():'#fff',depth:'#111',alpha:o*ss((T-t0)/.3),sc:1+.15*(1-ss((T-t0)/.3)),skew:0})})},
// REDRAWN end card: paper tears in, logo + subscribe button
endcard(s,T){const a=s.t;if(T<a)return;const k=ss((T-a)/.7),DK=!!P.look?.dark;fx.save();
 fx.beginPath();const off=(1-k)*2600;fx.moveTo(1920+off-1400,1080);for(let i=0;i<=30;i++){const yy=1080-i*36,xx=1920+off-1400+i*48+(i%2?18:-14)*Math.sin(i*7.3);fx.lineTo(xx,yy)}fx.lineTo(4000,-10);fx.lineTo(4000,1100);fx.closePath();
 if(k<1){fx.save();fx.shadowColor='rgba(0,0,0,.6)';fx.shadowBlur=40;fx.fillStyle=DK?'#25272d':'#eee';fx.fill();fx.restore()}
 fx.save();fx.clip();const g=fx.createLinearGradient(0,0,1920,1080);g.addColorStop(0,DK?'#1c1e23':'#f4f2ee');g.addColorStop(1,DK?'#101215':'#dedbd5');fx.fillStyle=g;fx.fillRect(0,0,1920,1080);
 fx.globalAlpha=.07;fx.strokeStyle=DK?'#fff':'#000';for(let i=0;i<26;i++){const r=Math.sin(i*12.9898)*43758.5453%1;fx.lineWidth=1+Math.abs(r)*2;fx.beginPath();fx.moveTo(Math.abs(r)*1920,0);fx.lineTo(Math.abs(Math.sin(i*4.1))*1920,1080);fx.stroke()}fx.globalAlpha=1;
 // logo: REDRAWN with a red pen stroke redrawing a border line under it
 const t1=T-a-.5;if(t1>0){const u=ss(t1/.5);fx.save();fx.globalAlpha=u;fx.font='230px B';fx.textAlign='center';fx.textBaseline='middle';fx.fillStyle=DK?'#f1ede4':'#111';fx.shadowColor='rgba(0,0,0,.25)';fx.shadowBlur=20;fx.shadowOffsetY=8;
  fx.translate(960,410);fx.scale(1+.25*(1-u),1+.25*(1-u));fx.fillText('REDRAWN',0,0);fx.restore();
  const pk=ss((t1-.3)/.9);fx.save();fx.strokeStyle=DK?'#ff3347':'#e0283c';fx.lineWidth=11;fx.lineCap='round';fx.beginPath();for(let i=0;i<=60*pk;i++){const xx=560+i*13.3,yy=545+Math.sin(i*.45)*10+Math.sin(i*1.7)*4;i?fx.lineTo(xx,yy):fx.moveTo(xx,yy)}fx.stroke();fx.restore();
  fx.save();fx.globalAlpha=ss((t1-.9)/.4);fx.font='600 40px M';fx.textAlign='center';fx.fillStyle=DK?'#c9c5bc':'#333';fx.fillText('How the world\u2019s maps were drawn\u2026 and redrawn',960,630);fx.restore()}
 const t2=T-a-1.6;if(t2>0){const u=back(t2/.4),pr=t2>1.4?Math.max(.94,1-.06*Math.sin(Math.min(1,(t2-1.4)/.25)*Math.PI)):1,done=t2>1.55;fx.save();fx.translate(960,800);fx.scale(u*pr,u*pr);
  fx.shadowColor='rgba(0,0,0,.35)';fx.shadowBlur=24;fx.shadowOffsetY=8;fx.fillStyle=done?'#555':'#e0182c';fx.beginPath();fx.roundRect(-230,-62,460,124,62);fx.fill();fx.shadowColor='transparent';fx.fillStyle='#fff';fx.font='76px B';fx.textAlign='center';fx.textBaseline='middle';fx.fillText(done?'SUBSCRIBED':'SUBSCRIBE',0,4);fx.restore();
  // bell
  if(t2>1.9){const bu=back((t2-1.9)/.35),sw=Math.sin((t2-1.9)*18)*Math.exp(-(t2-1.9)*3)*.5;fx.save();fx.translate(1250,800);fx.scale(bu,bu);fx.rotate(sw);fx.fillStyle=DK?'#f1ede4':'#111';fx.beginPath();fx.moveTo(-34,22);fx.quadraticCurveTo(-30,-40,0,-42);fx.quadraticCurveTo(30,-40,34,22);fx.lineTo(42,32);fx.lineTo(-42,32);fx.closePath();fx.fill();fx.beginPath();fx.arc(0,40,10,0,7);fx.fill();fx.restore()}
  // hand cursor clicking
  const cu=ss((t2-.6)/.8);fx.save();fx.translate(1300-cu*220,960-cu*120);fx.fillStyle='#fff';fx.strokeStyle='#111';fx.lineWidth=4;fx.beginPath();fx.moveTo(0,0);fx.lineTo(0,62);fx.lineTo(15,48);fx.lineTo(26,74);fx.lineTo(37,69);fx.lineTo(26,44);fx.lineTo(46,44);fx.closePath();fx.fill();fx.stroke();fx.restore()}
 fx.restore();fx.restore()},
});

// "IT WAS THIS SMALL" style thumbnail: map still + portrait + headline + small year tags + clean white arrows (sarrows); optional red marker outline/arrow and cinematic map titles (cine). node thumb_marker.js spec.json
const {chromium}=require('playwright'),fs=require('fs'),path=require('path');
(async()=>{const v=JSON.parse(fs.readFileSync(process.argv[2]));const Z=JSON.parse(fs.readFileSync(v.zones));
const b=await chromium.launch();const p=await b.newPage({viewport:{width:1280,height:720},deviceScaleFactor:1});
const u=f=>'file://'+f;
const html=`<html><head><style>
@font-face{font-family:M;src:url(${u(v.font)});font-weight:100 900}
@font-face{font-family:C;src:url(${u(v.cfont||v.font)});font-weight:400 900}
@font-face{font-family:PM;src:url(${u(v.marker)})}
html,body{margin:0;width:1280px;height:720px;overflow:hidden;background:#000}
.bg{position:absolute;left:0;top:0;width:1920px;height:1080px;transform-origin:0 0;transform:translate(${v.bg.x}px,${v.bg.y}px) scale(${v.bg.s*2/3});filter:saturate(1.25) contrast(1.12)}
#shade{position:absolute;inset:0;background:radial-gradient(ellipse 62% 55% at 0% 0%,rgba(2,5,14,.92) 0%,rgba(2,5,14,.6) 55%,rgba(2,5,14,0) 100%)}
#rshade{position:absolute;inset:0;background:linear-gradient(270deg,rgba(2,5,14,.75) 0%,rgba(2,5,14,.25) 28%,rgba(2,5,14,0) 40%)}
canvas{position:absolute;left:0;top:0}
.t{position:absolute;font-family:M;font-weight:900;text-transform:uppercase;line-height:.92;letter-spacing:-1.5px;white-space:nowrap;
   paint-order:stroke fill;-webkit-text-stroke:12px rgba(0,0,0,.92);text-shadow:0 7px 0 rgba(0,0,0,.5),0 0 30px rgba(0,0,0,.85)}
.y{color:#ffd21e}.w{color:#fff}
#pt{position:absolute;filter:brightness(var(--b,1)) drop-shadow(0 0 1.5px rgba(190,220,255,.8)) drop-shadow(-14px 6px 26px rgba(0,0,0,.85)) contrast(1.06) saturate(var(--sat,1.1))}
.tag{position:absolute;font-family:M;font-weight:900;color:#fff;background:#e3121f;padding:4px 14px 2px;border-radius:4px;letter-spacing:.5px;white-space:nowrap;box-shadow:0 5px 16px rgba(0,0,0,.7),0 0 0 3px #fff}
.cw{position:absolute;transform-origin:50% 50%;white-space:nowrap}
.cw span{display:block;font-family:C;font-weight:900;line-height:1;white-space:nowrap}
.cw .bk{position:absolute;left:0;top:0;color:rgba(0,0,0,.9);-webkit-text-stroke:var(--st) rgba(0,0,0,.92)}
.cw .fr{position:relative;color:transparent;-webkit-background-clip:text;background-clip:text}
.cw .fl{position:absolute;left:50%;top:52%;height:3px;transform:translate(-50%,-50%);border-radius:3px;filter:blur(.6px)}
.mk{position:absolute;font-family:PM;color:${v.mcol};white-space:nowrap;text-shadow:0 0 2px #000,0 3px 10px rgba(0,0,0,.9),0 0 22px rgba(0,0,0,.7)}
</style></head><body>
<img class="bg" src="${u(v.bg.img)}"><div id="shade"></div><div id="rshade"></div>
<canvas id="c" width="1280" height="720"></canvas>
<img id="pt" src="${u(v.pt.img)}" style="${v.pt.b?`--b:${v.pt.b};`:''}${v.pt.sat?`--sat:${v.pt.sat};`:''}left:${v.pt.x}px;top:${v.pt.y}px;height:${v.pt.h}px;${v.pt.flip?'transform:scaleX(-1)':''}">
${v.marks.map(m=>`<div class="mk" style="left:${m.x}px;top:${m.y}px;font-size:${m.size}px;transform:rotate(${m.rot}deg)">${m.text}</div>`).join('')}
${(v.tags||[]).map(g=>`<div class="tag" style="left:${g.x}px;top:${g.y}px;font-size:${g.size}px;transform:rotate(${g.rot}deg);background:${g.bg||'#e3121f'};color:${g.col||'#fff'};box-shadow:0 6px 18px rgba(0,0,0,.75),0 0 0 3px ${g.ring||'#fff'}">${g.text}</div>`).join('')}
${(v.cine||[]).map(g=>{const G=g.grad=='gold'?['#fffbe0','#ffe27a 38%','#ffc21a 62%','#b9780c']:['#ffffff','#f4f7fb 45%','#c9d3df 70%','#ffffff'],gc=g.grad=='gold'?'255,200,40':'255,255,255';
 return `<div class="cw" style="left:${g.x}px;top:${g.y}px;transform:translate(-50%,-50%) rotate(${g.rot||0}deg)">
 ${g.flare?`<div class="fl" style="width:${g.flare}px;background:linear-gradient(90deg,rgba(${gc},0),rgba(${gc},.95) 50%,rgba(${gc},0));box-shadow:0 0 14px rgba(${gc},.9)"></div>`:''}
 <span class="bk" style="font-size:${g.size}px;letter-spacing:${g.ls||0}px;--st:${g.st||10}px;text-shadow:0 0 ${g.halo||26}px rgba(0,0,0,.95),0 6px 10px rgba(0,0,0,.7),0 0 46px rgba(${gc},${g.glow??.35})">${g.text}</span>
 <span class="fr" style="font-size:${g.size}px;letter-spacing:${g.ls||0}px;background-image:linear-gradient(180deg,${G.join(',')})">${g.text}</span></div>`}).join('')}
${v.lines.map(l=>`<div class="t ${l.c}" style="left:${l.x}px;top:${l.y}px;font-size:${l.size}px">${l.text}</div>`).join('')}
<script>
const Z=${JSON.stringify(Z)},V=${JSON.stringify(v)},c=document.getElementById('c').getContext('2d');
const k=V.bg.s*2/3,X=p=>[p[0]*k+V.bg.x,p[1]*k+V.bg.y];
let sd=11;const rnd=()=>((sd=(sd*9301+49297)%233280)/233280-.5);
function smooth(P,n){const o=[];for(let i=0;i<P.length;i++){let sx=0,sy=0;for(let j=-n;j<=n;j++){const q=P[(i+j+P.length)%P.length];sx+=q[0];sy+=q[1]}o.push([sx/(2*n+1),sy/(2*n+1)])}return o}
function marker(P,w,closed){ // two offset passes + slight wobble: reads as a felt marker
 for(const [a,dx,dy,ww] of [[.95,0,0,w],[.55,1.6,-1.2,w*.7],[.35,-1.4,1.5,w*.5]]){c.save();c.globalAlpha=a;c.strokeStyle=V.mcol;c.lineWidth=ww;c.lineCap='round';c.lineJoin='round';
  c.shadowColor='rgba(0,0,0,.65)';c.shadowBlur=a>.9?10:0;c.beginPath();P.forEach((q,i)=>{const wb=Math.sin(i*.21)*1.3+rnd()*.8;const x=q[0]+dx+wb,y=q[1]+dy+wb*.6;i?c.lineTo(x,y):c.moveTo(x,y)});if(closed)c.closePath();c.stroke();c.restore()}}
// today's outline
const R=Z.us48.map(r=>smooth(r.map(X).filter((q,i)=>i%2==0),2));if(V.ow>0)R.forEach(r=>marker(r,V.ow,true));
// arrow: quadratic curve, open marker head
for(const A of V.arrows){const [p0,p1,p2]=A.pts,N=40,P=[];for(let i=0;i<=N;i++){const t=i/N;P.push([(1-t)**2*p0[0]+2*t*(1-t)*p1[0]+t*t*p2[0],(1-t)**2*p0[1]+2*t*(1-t)*p1[1]+t*t*p2[1]])}
 marker(P,A.w,false);const e=P[N],e0=P[N-4],an=Math.atan2(e[1]-e0[1],e[0]-e0[0]),h=A.w*3.4;
 for(const s of [-1,1]){marker([[e[0]-Math.cos(an+s*.55)*h,e[1]-Math.sin(an+s*.55)*h],e],A.w,false)}}
// clean solid arrows: white curve, filled head, soft shadow
for(const A of (V.sarrows||[])){const [p0,p1,p2]=A.pts,N=50,P=[];for(let i=0;i<=N;i++){const t=i/N;P.push([(1-t)**2*p0[0]+2*t*(1-t)*p1[0]+t*t*p2[0],(1-t)**2*p0[1]+2*t*(1-t)*p1[1]+t*t*p2[1]])}
 const h=A.w*2.6,e=P[N],an=Math.atan2(e[1]-P[N-3][1],e[0]-P[N-3][0]),stop=Math.round(N*(1-h*.8/Math.hypot(p2[0]-p0[0],p2[1]-p0[1])));
 for(const pass of [0,1]){c.save();c.shadowColor='rgba(0,0,0,.75)';c.shadowBlur=pass?0:12;c.shadowOffsetY=pass?0:3;c.strokeStyle=A.col||'#fff';c.fillStyle=A.col||'#fff';c.lineWidth=A.w;c.lineCap='round';
  c.beginPath();P.slice(0,stop+1).forEach((q,i)=>i?c.lineTo(...q):c.moveTo(...q));c.stroke();
  c.beginPath();c.moveTo(e[0]+Math.cos(an)*h*.25,e[1]+Math.sin(an)*h*.25);c.lineTo(e[0]-Math.cos(an-.5)*h,e[1]-Math.sin(an-.5)*h);c.lineTo(e[0]-Math.cos(an+.5)*h,e[1]-Math.sin(an+.5)*h);c.closePath();c.fill();c.restore()}}
</script></body></html>`;
const hp=path.join(process.env.THUMB_TMP||require('os').tmpdir(),'thumb_marker.html');fs.writeFileSync(hp,html);await p.goto('file://'+hp);await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(400);
const w=await p.evaluate(()=>[...document.querySelectorAll('.t,.mk,.tag,.cw')].map(e=>{const r=e.getBoundingClientRect();return [Math.round(r.left),Math.round(r.top),Math.round(r.right),Math.round(r.bottom)].join(':')}));console.log('boxes',w.join(' '));
await p.screenshot({path:v.out,type:'jpeg',quality:93});await b.close()})();

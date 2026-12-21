/* ===== PUPPET ENGINE: user's character art, rigged ===== */
const IMG={h:[],hf:[],body:null,lm:null};
const SKINC='#ecac86';
function loadImg(src){return new Promise((res,rej)=>{const i=new Image();i.onload=()=>res(i);i.onerror=()=>rej(src);i.src=src})}
async function loadAssets(){IMG.lm=await (await fetch('assets/landmarks.json')).json().catch(()=>null);
 for(let k=0;k<8;k++){IMG.h[k]=await loadImg(`assets/head${k}.png`)}IMG.body=await loadImg('assets/body_front.png');
 for(let k=0;k<8;k++){const i=IMG.h[k],c=mk(i.width,i.height),g=c.getContext('2d');g.drawImage(i,0,0);g.globalCompositeOperation='destination-out';const gr=g.createLinearGradient(0,i.height-70,0,i.height);gr.addColorStop(0,'rgba(0,0,0,0)');gr.addColorStop(1,'rgba(0,0,0,1)');g.fillStyle=gr;g.fillRect(0,i.height-70,i.width,70);IMG.hf[k]=c}}
const LM=[[107,176],[214,176]]; // eye centres in head sheet (same for all heads within a few px)
function expMix(list,t){ // list of [time,exp]; returns [a,b,m] with 0.14s dissolve
 let cur=list[0][1],prev=cur,m=1;for(let i=1;i<list.length;i++){if(t>=list[i][0]){prev=cur;cur=list[i][1];m=clamp((t-list[i][0])/.14)}}return [prev,cur,m]}
function blinkAmt(t,off=0){const p=((t+off)%3.4);return p>3.26?1-Math.abs((p-3.33)/.07):0}
function drawHeadImg(g,k,feather){g.drawImage(feather?IMG.hf[k]:IMG.h[k],0,0)}
function lids(g,k,amt){if(amt<=.05||k===7)return;g.save();for(const [x,y] of LM){g.fillStyle=SKINC;g.beginPath();g.ellipse(x,y-3,33,27*amt+2,0,0,7);g.fill();}
 if(amt>.4){g.strokeStyle='#2a1f3f';g.lineWidth=5;g.lineCap='round';for(const [x,y] of LM){g.beginPath();g.arc(x,y-14+9*amt,24,.25,Math.PI-.25);g.stroke()}}g.restore()}
// head piece drawn with anchor at neck-bottom-centre (161,373)
function headPiece(g,list,t,feather,o={}){const [a,b,m]=expMix(list,t);g.save();
 if(m<1){g.globalAlpha=1;drawHeadImg(g,a,feather);g.globalAlpha=m;drawHeadImg(g,b,feather);g.globalAlpha=1}else drawHeadImg(g,b,feather);
 lids(g,m<.5?a:b,Math.max(blinkAmt(t,o.boff||0),o.closed||0));g.restore()}
function miaFull(g,x,y,sc,list,t,o={}){ // feet at (x,y)
 const bob=Math.sin(t*2.4)*3+(o.bob||0),sway=Math.sin(t*1.3)*.012+(o.rot||0),sq=o.squash||0,d=o.dir||1;
 g.save();g.translate(x,y);g.scale(sc*d*(1+sq*.05),sc*(1-sq*.05));shadowFull(g);g.rotate(sway);g.translate(-183,-951+bob);
 g.drawImage(IMG.body,0,0);
 g.save();g.translate(181.5,385);g.rotate((o.tilt||0)+Math.sin(t*1.7)*.012);g.translate(-181.5,-385);g.translate(18,3);g.scale(1.02,1.02);headPiece(g,list,t,true,o);g.restore();
 g.restore()}
function shadowFull(g){g.save();g.fillStyle='rgba(40,25,60,.28)';g.filter='blur(6px)';g.beginPath();g.ellipse(0,0,120,18,0,0,7);g.fill();g.restore()}
function miaCU(g,x,y,sc,list,t,o={}){ // head+shoulders, bottom-centre anchored at (x,y)
 const br=1+Math.sin(t*2.2)*.006;g.save();g.translate(x,y);g.scale(sc*br*(o.dir||1),sc*br);g.rotate((o.rot||0)+Math.sin(t*1.5)*.006);g.translate(-161,-373+(o.bob||0)+Math.sin(t*2.2)*2);
 g.save();g.translate(161,300);g.rotate((o.tilt||0)+Math.sin(t*1.9)*.01);g.translate(-161,-300);headPiece(g,list,t,false,o);g.restore();g.restore()}
function say(g,txt,x,y,sz,col='#2a1f3f',rot=0){g.save();g.translate(x,y);g.rotate(rot);g.font=`${sz}px Caveat`;g.textAlign='center';g.textBaseline='middle';g.fillStyle=col;g.fillText(txt,0,0);g.restore()}
function tbub(g,x,y,w,h,k,tx,ty,lines,sz=64,extra){ // thought bubble with handwritten text
 if(k<=0)return;thought(g,x,y,w,h,k,tx,ty);g.save();g.translate(x,y);g.scale(k,k);g.translate(-x,-y);lines.forEach((l,i)=>say(g,l,x,y+(i-(lines.length-1)/2)*sz*1.0,sz));if(extra)extra(g,x,y);g.restore()}
const SH=[];function shot(a,b,f){SH.push({a,b,f})}
function blurLayer(g,img,px){g.save();if(px>0)g.filter=`blur(${px}px)`;g.drawImage(img,-320,-180);g.restore()}
function init(){BG.cafe=bgCafe();BG.bed=bgBed();
 const t=T;const E=t[8][1]+.7;window.END=E;
 // 1 bedroom: asleep -> wakes
 shot(0,t[1][0],(g,lt,p)=>{g.save();cam(g,lerp(640,700,p),lerp(660,620,p),lerp(1.15,1.5,eio(p)));layer(g,BG.bed);
  const wake=1.35,open=lt>wake;
  g.save();g.translate(430,790);g.rotate(-.05);
  miaCU(g,0,40,1.05,[[0,0],[wake,2],[wake+.9,0]],lt,{closed:lt<wake?1:0,rot:0});
  g.restore();
  g.beginPath();g.roundRect(-40,700,1160,320,40);outline(g,'#c9b3f0',8);g.beginPath();g.roundRect(-40,700,1160,70,34);outline(g,'#fff',6);
  g.restore();
  if(lt<wake)sparkTxt(g,'Z z z',560,300,100,'#fff',-.05,eob(seg(lt,0,.3)));
  if(open){const k=seg(lt,wake,wake+.7);for(let i=0;i<3;i++){const q=((k+i/3)%1);g.beginPath();g.arc(600,520,120+q*700,0,7);g.strokeStyle=`rgba(255,255,255,${.7*(1-q)})`;g.lineWidth=12;g.stroke()}}});
 // 2 café, walk in
 shot(t[1][0],t[2][0]-.1,(g,lt,p)=>{g.save();cam(g,lerp(780,1000,p),lerp(700,700,p),lerp(1.12,1.25,p));layer(g,BG.cafe);
  const wx=lerp(-120,820,eio(seg(lt,.2,2.3)));const walking=lt>.2&&lt<2.3;
  miaFull(g,wx,1040,.95,[[0,0],[2.4,2]],lt,{bob:walking?-Math.abs(Math.sin(lt*7))*14:0,rot:walking?Math.sin(lt*7)*.02:0});
  g.restore();
  if(lt>1.6){const k=seg(lt,1.6,2.8);for(let i=0;i<9;i++){const a=i*.7+lt*.5;say(g,['...','!?','~','♪'][i%4],lerp(760,760+Math.cos(a)*620,k),lerp(520,500+Math.sin(a)*300,k),60,'rgba(255,255,255,.9)',Math.sin(i)*.4)}}});
 // 3 close-up: thoughts crash in
 shot(t[2][0]-.1,t[5][0]-.2,(g,lt,p)=>{const s0=t[2][0]-(t[2][0]-.1),b1=.1,b2=t[3][0]-t[2][0]+.1,b3=t[4][0]-t[2][0]+.1;const shk=Math.sin(lt*40)*2;
  g.save();g.translate(shk,0);g.fillStyle='#e8d9c5';g.fillRect(0,0,W,H);g.save();cam(g,960,540,1.0);g.drawImage(BG.cafe,-320-380,-180-120,2560*1.5,1440*1.5);g.restore();g.fillStyle='rgba(60,30,80,.30)';g.fillRect(0,0,W,H);
  miaCU(g,960,1210,2.55,[[0,2],[b2,6],[b3,2],[b3+1,6]],lt,{tilt:lt<b2?-.05:lt<b3?.06:-.02,boff:.5});
  const q1=eob(seg(lt,b1,b1+.25)),q2=eob(seg(lt,b2,b2+.25)),q3=eob(seg(lt,b3,b3+.25));
  tbub(g,420,300,560,300,q1,160,200,["I'M SO","LATE!"],84);
  tbub(g,1500,260,600,300,q2,1780,170,["Where's my","coffee?"],84);
  tbub(g,1480,780,620,330,q3,1800,900,["Muffin.","Muffin."],86,(g,x,y)=>{muffin(g,x+230,y-10,1.1);muffin(g,x-250,y+30,.9)});
  g.restore()});
 // 4 deadpan
 shot(t[5][0]-.2,t[6][0]-.1,(g,lt,p)=>{g.fillStyle='#e8d9c5';g.fillRect(0,0,W,H);g.save();g.translate(960,540);g.scale(lerp(1.15,1.0,p),lerp(1.15,1.0,p));g.translate(-960,-540);g.drawImage(BG.cafe,-320-380,-180-120,2560*1.5,1440*1.5);g.restore();g.fillStyle='rgba(60,30,80,.12)';g.fillRect(0,0,W,H);
  miaCU(g,960,1190,lerp(2.55,2.35,p),[[0,6],[.35,4]],lt,{tilt:.0});
  const sw=eob(seg(lt,.9,1.3));if(sw>0){g.save();g.translate(1330,330);g.scale(sw,sw);g.beginPath();g.moveTo(0,-40);g.quadraticCurveTo(34,10,0,34);g.quadraticCurveTo(-34,10,0,-40);outline(g,'#8fd4ff',6);g.restore()}
  if(lt>.5)sparkTxt(g,'...',960,150,150,'#fff',0,eob(seg(lt,.5,.8)))});
 // 5 quiet voice behind: silhouette
 shot(t[6][0]-.1,t[7][0]-.1,(g,lt,p)=>{g.save();cam(g,lerp(900,1020,p),700,lerp(1.15,1.3,p));layer(g,BG.cafe);
  // out-of-focus person behind
  g.save();g.filter='blur(14px)';g.fillStyle='#3b3a5c';g.beginPath();g.roundRect(1340,300,360,800,120);g.fill();g.beginPath();g.arc(1520,280,120,0,7);g.fill();g.restore();
  miaFull(g,720,1040,.95,[[0,4],[1.2,5]],lt,{tilt:lerp(0,.05,eio(seg(lt,.8,1.4)))});
  g.restore()});
 // 6 sweet thought
 shot(t[7][0]-.1,t[8][0]-.1,(g,lt,p)=>{g.fillStyle='#e8d9c5';g.fillRect(0,0,W,H);g.save();g.translate(960,540);g.scale(1.15,1.15);g.translate(-960,-540);g.drawImage(BG.cafe,-320-380,-180-120,2560*1.5,1440*1.5);g.restore();g.fillStyle='rgba(255,170,200,.14)';g.fillRect(0,0,W,H);
  miaCU(g,780,1215,2.45,[[0,0],[.6,3]],lt,{tilt:.04,boff:1.1});
  const k=eob(seg(lt,.15,.5));tbub(g,1480,360,760,430,k,1860,170,["She's so pretty.","Why can't I just","say hi?"],74);
  const hk=eob(seg(lt,2.0,2.4));if(hk>0)heart(g,1560,740,1.3*hk*(1+.07*Math.sin(lt*9)),'#ff4f7a',7);
  if(lt>1.6)for(let i=0;i<8;i++){const a=i*.8+lt;sparkle(g,780+Math.cos(a)*420,520+Math.sin(a*1.3)*260,16+8*Math.sin(lt*7+i),'#ffd1e0',a)}});
 // 7 happy end
 shot(t[8][0]-.1,E+1,(g,lt,p)=>{g.fillStyle='#fbead0';g.fillRect(0,0,W,H);g.save();g.translate(960,540);g.scale(lerp(1.1,1.0,p),lerp(1.1,1.0,p));g.translate(-960,-540);g.drawImage(BG.cafe,-320-380,-180-120,2560*1.5,1440*1.5);g.restore();g.fillStyle='rgba(255,230,160,.18)';g.fillRect(0,0,W,H);
  miaCU(g,960,1190,lerp(2.4,2.55,eio(p)),[[0,3],[.4,1],[2.2,7]],lt,{tilt:Math.sin(lt*2)*.02});
  for(let i=0;i<10;i++){const a=i*.62+lt*.9;sparkle(g,960+Math.cos(a)*600,520+Math.sin(a*1.2)*330,18+8*Math.sin(lt*6+i),'#fff6b0',a)}});
}
function render(t){const g=ctx;g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,W,H);
 const idx=SH.findIndex(s=>t>=s.a&&t<s.b);const i=idx<0?SH.length-1:idx,s=SH[i];
 const TR=.2;g.save();
 const draw=(sh,tt,dx,bl)=>{g.save();g.translate(dx,0);if(bl>0)g.filter=`blur(${bl}px)`;g.save();sh.f(g,tt-sh.a,clamp((tt-sh.a)/(sh.b-sh.a)));g.restore();g.filter='none';g.restore()};
 const nextT=s.b-t;
 if(nextT<TR&&SH[i+1]){const k=1-nextT/TR,e=eio(k);draw(s,t,-W*.5*e,14*e);draw(SH[i+1],t,W*.5*(1-e),14*(1-e))}else draw(s,t,0,0);
 g.restore();vig(g)}
window.setup=async(timing)=>{T=timing;const f=new FontFace('Anton','url(anton.woff2)');await f.load();document.fonts.add(f);const f2=new FontFace('Caveat','url(assets/caveat.ttf)');await f2.load();document.fonts.add(f2);await loadAssets();init();return SH.length};
window.frame=t=>{render(t);return 1};

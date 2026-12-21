/* ===== GIRL STORY: characters, props, backgrounds, shots ===== */
const HAIR='#3a2218',HAIR2='#5a3724',TAN='#e8b48a',TAN2='#cf9468',PURP='#b99cf2',PURP2='#8f73d6';
function handf(g,x,y,s,ang=0,fill=TAN){g.save();g.translate(x,y);g.rotate(ang);g.beginPath();g.ellipse(0,0,24*s,22*s,0,0,7);outline(g,fill,5*s);g.beginPath();g.ellipse(-18*s,6*s,8*s,12*s,.7,0,7);outline(g,fill,4*s);g.restore()}
function heart(g,x,y,s,col='#ff4f7a',lw=7){g.save();g.translate(x,y);g.scale(s,s);g.beginPath();g.moveTo(0,28);g.bezierCurveTo(-60,-8,-34,-50,0,-22);g.bezierCurveTo(34,-50,60,-8,0,28);outline(g,col,lw/ s>1?lw/s:lw/s);g.restore()}
function muffin(g,x,y,s){g.save();g.translate(x,y);g.scale(s,s);
 g.beginPath();g.moveTo(-34,0);g.lineTo(34,0);g.lineTo(26,46);g.lineTo(-26,46);g.closePath();outline(g,'#e0a867',5);
 g.strokeStyle='rgba(120,70,20,.5)';g.lineWidth=3;for(let i=-2;i<=2;i++){g.beginPath();g.moveTo(i*12,4);g.lineTo(i*9,44);g.stroke()}
 g.beginPath();g.ellipse(0,-12,46,32,0,Math.PI,0);g.lineTo(34,0);g.lineTo(-34,0);g.closePath();let gr=g.createLinearGradient(0,-44,0,0);gr.addColorStop(0,'#a4693a');gr.addColorStop(1,'#7c4a26');outline(g,gr,5);
 for(const [bx,by] of[[-20,-14],[2,-28],[20,-12],[-4,-10]]){g.beginPath();g.arc(bx,by,6.5,0,7);g.fillStyle='#4752d6';g.fill();g.lineWidth=2;g.strokeStyle=NAVY;g.stroke()}
 g.restore()}
function sparkle(g,x,y,r,col='#fff6b0',rot=0){g.save();g.translate(x,y);g.rotate(rot);g.beginPath();for(let i=0;i<8;i++){const a=i/8*6.283,rr=i%2?r*.3:r;g.lineTo(Math.cos(a)*rr,Math.sin(a)*rr)}g.closePath();g.fillStyle=col;g.fill();g.restore()}
function thought(g,x,y,w,h,k,tx,ty){ // cloud centered (x,y); tail dots toward (tx,ty)
 if(k<=0)return;g.save();g.translate(x,y);g.scale(k,k);
 g.beginPath();const n=9;for(let i=0;i<n;i++){const a=i/n*6.283;g.moveTo(Math.cos(a)*w/2+ (Math.cos(a)*w*.16),Math.sin(a)*h/2);g.arc(Math.cos(a)*w*.36,Math.sin(a)*h*.36,w*.2,0,7)}
 g.ellipse(0,0,w*.42,h*.42,0,0,7);g.lineWidth=18;g.strokeStyle=NAVY;g.stroke();g.fillStyle='#fffdfa';g.fill();
 g.beginPath();for(let i=0;i<n;i++){const a=i/n*6.283;g.moveTo(Math.cos(a)*w*.36+w*.2,Math.sin(a)*h*.36);g.arc(Math.cos(a)*w*.36,Math.sin(a)*h*.36,w*.2,0,7)}g.ellipse(0,0,w*.42,h*.42,0,0,7);g.fillStyle='#fffdfa';g.fill();
 g.restore();
 for(let i=0;i<3;i++){const u=(i+1)/4;const px=lerp(x,tx,.55+u*.4),py=lerp(y+h*.35,ty,.45+u*.5);g.beginPath();g.arc(px,py,(26-i*7)*k,0,7);outline(g,'#fffdfa',6)}}
function miaHead(g,x,y,R,o={}){g.save();g.translate(x,y);g.rotate(o.tilt||0);
 const t=o.t||0,bl=((t%3.6)>3.48)||o.closed;
 // back hair
 g.save();g.rotate(Math.sin(t*2)*.02);g.beginPath();g.ellipse(0,R*.55,R*1.13,R*1.45,0,0,7);outline(g,HAIR,8);g.restore();
 g.beginPath();g.arc(0,0,R,0,7);let gr=g.createRadialGradient(-R*.3,-R*.4,R*.1,0,0,R);gr.addColorStop(0,'#f2c9a3');gr.addColorStop(1,TAN2);outline(g,gr,8);
 const bl2=o.blush??.4;g.fillStyle=`rgba(255,100,120,${bl2})`;g.beginPath();g.ellipse(-R*.6,R*.28,R*.16,R*.1,0,0,7);g.fill();g.beginPath();g.ellipse(R*.6,R*.28,R*.16,R*.1,0,0,7);g.fill();
 eyes(g,R,{lid:o.lid??.18,look:o.look||0,lookY:o.lookY,wide:o.wide||0,brow:o.brow||0,closed:bl,lidCol:TAN});
 // lashes
 g.lineWidth=R*.05;g.strokeStyle=NAVY;g.lineCap='round';for(const sx of[-1,1]){const ex=sx*R*.38+sx*R*.2,ey=-R*.06-(o.wide||0)*R*.08;g.beginPath();g.moveTo(ex,ey);g.lineTo(ex+sx*R*.1,ey-R*.07);g.stroke();g.beginPath();g.moveTo(ex,ey+R*.04);g.lineTo(ex+sx*R*.12,ey);g.stroke()}
 mouth(g,R,o.mouth||'smile');
 // bangs
 g.beginPath();g.moveTo(-R*1.04,R*.1);g.bezierCurveTo(-R*1.2,-R*1.3,R*1.2,-R*1.3,R*1.04,R*.1);g.quadraticCurveTo(R*.95,-R*.3,R*.45,-R*.55);g.quadraticCurveTo(R*.0,-R*.78,-R*.5,-R*.52);g.quadraticCurveTo(-R*.95,-R*.4,-R*1.04,R*.1);g.closePath();outline(g,HAIR,8);
 g.strokeStyle=HAIR2;g.lineWidth=5;g.beginPath();g.moveTo(-R*.2,-R*.9);g.quadraticCurveTo(R*.2,-R*.8,R*.5,-R*.55);g.stroke();
 // clip
 sparkle(g,R*.78,-R*.28,R*.17,'#ffd45e',.3);
 g.restore()}
function mia(g,x,y,s,o={}){const t=o.t||0,bob=Math.sin(t*2.2)*3+(o.bob||0),R=86;
 g.save();g.translate(x,y);g.scale(s*(o.dir||1),s);shadow(g,0,6,110,20);
 // legs + boots
 for(const sx of[-1,1]){g.beginPath();g.roundRect(sx*30-14,-150,28,130,12);outline(g,TAN2,6);g.beginPath();g.roundRect(sx*30-24,-34,48,36,12);outline(g,'#7a4a2a',7)}
 // skirt
 g.beginPath();g.moveTo(-70,-190+bob);g.lineTo(70,-190+bob);g.lineTo(92,-110);g.lineTo(-92,-110);g.closePath();outline(g,'#5b79b8',7);
 // torso
 g.beginPath();g.roundRect(-70,-340+bob,140,170,50);gr=g.createLinearGradient(-70,0,70,0);gr.addColorStop(0,PURP);gr.addColorStop(1,PURP2);outline(g,gr,8);
 g.beginPath();g.moveTo(-26,-338+bob);g.quadraticCurveTo(0,-300+bob,26,-338+bob);g.lineWidth=7;g.strokeStyle=NAVY;g.stroke();
 const aL=o.aL||[-110,-200],aR=o.aR||[110,-200];
 arm(g,-62,-310+bob,aL[0],aL[1]+bob,32,PURP);arm(g,62,-310+bob,aR[0],aR[1]+bob,32,PURP);
 handf(g,aL[0],aL[1]+bob,1,-.4);handf(g,aR[0],aR[1]+bob,1,.4);
 if(o.heart){const k=o.heart;heart(g,0,-252+bob,k*.75,'#ff4f7a',9)}
 miaHead(g,0,-420+bob,R,Object.assign({t},o.face||{}));
 g.restore()}
function leo(g,x,y,s,o={}){const t=o.t||0,bob=Math.sin(t*1.9+1)*3,R=88;
 g.save();g.translate(x,y);g.scale(s*(o.dir||1),s);shadow(g,0,6,110,20);
 for(const sx of[-1,1]){g.beginPath();g.roundRect(sx*32-17,-170,34,170,12);outline(g,'#41506e',7);g.beginPath();g.ellipse(sx*32+sx*4,-6,38,19,0,0,7);outline(g,'#f4f1ea',7)}
 g.beginPath();g.roundRect(-84,-350+bob,168,200,54);let gr=g.createLinearGradient(-84,0,84,0);gr.addColorStop(0,'#f0b73e');gr.addColorStop(1,'#d8962a');outline(g,gr,8);
 g.beginPath();g.moveTo(0,-346+bob);g.lineTo(0,-150+bob);g.lineWidth=5;g.strokeStyle=NAVY;g.stroke();
 arm(g,-76,-320+bob,-88,-190+bob,36,'#e4a634');arm(g,76,-320+bob,88,-190+bob,36,'#e4a634');
 handf(g,-88,-180+bob,.9,0,'#f0c9a0');handf(g,88,-180+bob,.9,0,'#f0c9a0');
 g.save();g.translate(0,-440+bob);g.rotate(o.tilt||0);
 g.beginPath();g.arc(0,0,R,0,7);gr=g.createRadialGradient(-R*.3,-R*.4,R*.1,0,0,R);gr.addColorStop(0,'#f6d6b2');gr.addColorStop(1,'#dca77a');outline(g,gr,8);
 g.fillStyle='rgba(255,110,110,'+(o.blush??.25)+')';g.beginPath();g.ellipse(-R*.6,R*.25,R*.14,R*.09,0,0,7);g.fill();g.beginPath();g.ellipse(R*.6,R*.25,R*.14,R*.09,0,0,7);g.fill();
 eyes(g,R,{lid:o.lid??.4,look:o.look||0,lookY:o.lookY,wide:o.wide||0,brow:o.brow||0,closed:((t%4.1)>3.98)||o.closed,lidCol:'#f0c9a0'});mouth(g,R,o.mouth||'flat');
 // messy hair
 g.beginPath();g.moveTo(-R*1.0,-R*.1);for(let i=0;i<7;i++){const a=Math.PI+ (i+.5)/7*Math.PI;g.lineTo(Math.cos(a)*R*(i%2?1.08:1.32),Math.sin(a)*R*(i%2?1.08:1.34)-R*.04)}g.lineTo(R*1.0,-R*.1);g.quadraticCurveTo(R*.5,-R*.45,0,-R*.4);g.quadraticCurveTo(-R*.6,-R*.5,-R*1.0,-R*.1);g.closePath();outline(g,'#5b3a22',8);
 g.restore();g.restore()}
function cupName(g,x,y,s,txt){g.save();g.translate(x,y);g.scale(s,s);g.beginPath();g.moveTo(-70,-90);g.lineTo(70,-90);g.lineTo(52,90);g.lineTo(-52,90);g.closePath();outline(g,'#fffaf0',7);g.beginPath();g.rect(-66,-62,132,44);g.fillStyle='#e85d75';g.fill();g.beginPath();g.roundRect(-84,-112,168,34,12);outline(g,'#fffaf0',7);
 g.font='54px Anton';g.textAlign='center';g.textBaseline='middle';g.fillStyle='#1d2b4f';g.fillText(txt,0,48);g.restore()}

function bgCafe(){const c=mk(2560,1440),g=c.getContext('2d');g.translate(320,180);
 let gr=g.createLinearGradient(0,-180,0,700);gr.addColorStop(0,'#fbead0');gr.addColorStop(1,'#f3d9b4');g.fillStyle=gr;g.fillRect(-320,-180,2560,940);
 g.fillStyle='#8db8a5';g.fillRect(-320,430,2560,330);g.fillStyle='#f6ead2';g.fillRect(-320,418,2560,18);
 g.strokeStyle='rgba(255,255,255,.25)';g.lineWidth=3;for(let x=-320;x<2240;x+=110){g.beginPath();g.moveTo(x,436);g.lineTo(x,760);g.stroke()}
 // window
 g.fillStyle='#fff';g.fillRect(120,60,560,440);gr=g.createLinearGradient(0,80,0,480);gr.addColorStop(0,'#9ad6f5');gr.addColorStop(1,'#e6f5ff');g.fillStyle=gr;g.fillRect(140,80,520,400);
 g.save();g.filter='blur(4px)';for(let i=0;i<5;i++){g.fillStyle=['#d9a38a','#b9c5d9','#e6c27a','#a8b7a0','#cfa0b0'][i];g.fillRect(150+i*100,260-rnd(i)*80,90,230)}g.restore();
 g.fillStyle='#fff';g.fillRect(396,80,14,400);g.fillRect(140,270,520,14);
 g.save();g.globalCompositeOperation='screen';gr=g.createLinearGradient(300,300,900,1000);gr.addColorStop(0,'rgba(255,236,170,.55)');gr.addColorStop(1,'rgba(255,236,170,0)');g.fillStyle=gr;g.beginPath();g.moveTo(140,480);g.lineTo(660,480);g.lineTo(1500,1260);g.lineTo(500,1260);g.fill();g.restore();
 // chalk menu
 g.fillStyle='#8b5a3a';g.fillRect(1380,70,440,360);g.fillStyle='#2f4a3f';g.fillRect(1396,86,408,328);g.fillStyle='rgba(255,255,255,.88)';g.font='60px Anton';g.textAlign='center';g.fillText('COFFEE',1600,160);g.font='38px Anton';g.fillText('LATTE  4.5',1600,230);g.fillText('MUFFIN  3.0',1600,290);g.fillText('TEA  3.5',1600,350);
 // lamps
 for(const lx of[780,1160]){g.strokeStyle='#4a3a30';g.lineWidth=5;g.beginPath();g.moveTo(lx,-180);g.lineTo(lx,150);g.stroke();g.fillStyle='#f2a64a';g.beginPath();g.moveTo(lx-50,210);g.lineTo(lx+50,210);g.lineTo(lx+24,150);g.lineTo(lx-24,150);g.fill();g.save();g.globalCompositeOperation='screen';blob(g,lx,230,160,'rgba(255,225,150,.5)','rgba(255,225,150,0)');g.restore()}
 // counter
 g.fillStyle='#a8683c';g.fillRect(-320,640,2560,230);g.fillStyle='#c98a55';g.fillRect(-320,610,2560,38);g.strokeStyle='rgba(60,30,10,.3)';g.lineWidth=3;for(let x=-300;x<2240;x+=150){g.beginPath();g.moveTo(x,650);g.lineTo(x,870);g.stroke()}
 // espresso machine
 g.fillStyle='#c9ced8';g.beginPath();g.roundRect(240,430,300,190,24);outline(g,'#c9ced8',6);g.fillStyle='#e85d5d';g.fillRect(280,470,60,30);g.fillStyle='#4a4f5c';g.fillRect(400,520,90,100);
 // display case with muffins
 g.fillStyle='rgba(210,240,250,.55)';g.fillRect(1020,440,760,172);g.strokeStyle='#fff';g.lineWidth=6;g.strokeRect(1020,440,760,172);
 for(let i=0;i<7;i++)muffin(g,1075+i*105,500,.62);
 // floor
 gr=g.createLinearGradient(0,870,0,1260);gr.addColorStop(0,'#e9d6b8');gr.addColorStop(1,'#cfb68f');g.fillStyle=gr;g.fillRect(-320,870,2560,400);
 for(let r=0;r<6;r++){const y0=870+Math.pow(r/6,1.5)*390,y1=870+Math.pow((r+1)/6,1.5)*390;for(let c=-14;c<18;c++){if((c+r)%2)continue;const k0=1+(y0-870)/390*1.6,k1=1+(y1-870)/390*1.6;g.fillStyle='rgba(120,80,40,.18)';g.beginPath();g.moveTo(960+c*110*k0,y0);g.lineTo(960+(c+1)*110*k0,y0);g.lineTo(960+(c+1)*110*k1,y1);g.lineTo(960+c*110*k1,y1);g.fill()}}
 // plant
 g.fillStyle='#c9724c';g.beginPath();g.moveTo(1960,980);g.lineTo(2100,980);g.lineTo(2076,1140);g.lineTo(1984,1140);g.fill();for(let i=0;i<8;i++)blob(g,2030+Math.cos(i)*50,900-i*14+Math.sin(i*2)*20,52,'#5fbf5a','#2f7a3a');
 return c}
function bgBed(){const c=mk(2560,1440),g=c.getContext('2d');g.translate(320,180);
 let gr=g.createLinearGradient(0,-180,0,800);gr.addColorStop(0,'#cdb9f2');gr.addColorStop(1,'#eadcfb');g.fillStyle=gr;g.fillRect(-320,-180,2560,1000);
 gr=g.createLinearGradient(0,780,0,1260);gr.addColorStop(0,'#d7a877');gr.addColorStop(1,'#b98457');g.fillStyle=gr;g.fillRect(-320,780,2560,500);g.strokeStyle='rgba(70,35,10,.25)';g.lineWidth=3;for(let y=830;y<1260;y+=60){g.beginPath();g.moveTo(-320,y);g.lineTo(2240,y);g.stroke()}
 g.fillStyle='#fff';g.fillRect(1280,90,460,380);gr=g.createLinearGradient(0,110,0,450);gr.addColorStop(0,'#ffd9a6');gr.addColorStop(1,'#ffeccf');g.fillStyle=gr;g.fillRect(1300,110,420,340);blob(g,1510,330,80,'#ffe58a','#ffb94a');g.fillStyle='#fff';g.fillRect(1502,110,16,340);
 g.save();g.globalCompositeOperation='screen';gr=g.createLinearGradient(1400,400,500,1200);gr.addColorStop(0,'rgba(255,230,160,.6)');gr.addColorStop(1,'rgba(255,230,160,0)');g.fillStyle=gr;g.beginPath();g.moveTo(1300,450);g.lineTo(1720,450);g.lineTo(900,1260);g.lineTo(100,1260);g.fill();g.restore();
 // string lights
 g.strokeStyle='#4a3a30';g.lineWidth=3;g.beginPath();g.moveTo(-300,40);g.quadraticCurveTo(500,180,1100,60);g.quadraticCurveTo(1600,-20,2200,90);g.stroke();for(let i=0;i<16;i++){const x=-250+i*150,y=60+Math.sin(i*.7)*45+ (i%2)*8;g.save();g.globalCompositeOperation='screen';blob(g,x,y+14,30,'rgba(255,220,120,.9)','rgba(255,220,120,0)');g.restore();blob(g,x,y+8,8,'#fff3b0','#ffcf5a')}
 // bed
 g.fillStyle='#8b5a3a';g.beginPath();g.roundRect(-120,330,300,520,24);g.fill();
 g.beginPath();g.roundRect(-80,640,1160,280,30);outline(g,'#f5eefc',7);
 g.beginPath();g.roundRect(-60,500,560,170,60);outline(g,'#fff',7); // pillow
 // nightstand + clock
 g.fillStyle='#a8683c';g.fillRect(1140,700,260,220);g.fillStyle='#c98a55';g.fillRect(1130,684,280,24);
 g.beginPath();g.arc(1270,634,48,0,7);outline(g,'#ff8aa3',6);g.beginPath();g.arc(1270,634,36,0,7);g.fillStyle='#fffdf4';g.fill();g.strokeStyle=NAVY;g.lineWidth=4;g.beginPath();g.moveTo(1270,634);g.lineTo(1270,606);g.moveTo(1270,634);g.lineTo(1290,640);g.stroke();
 return c}

const SH=[];function shot(a,b,f){SH.push({a,b,f})}
function blurLayer(g,img,px){if(px>0){g.save();g.filter=`blur(${px}px)`;g.drawImage(img,-320,-180);g.restore()}else g.drawImage(img,-320,-180)}
function init(){BG.cafe=bgCafe();BG.bed=bgBed();
 const t=T,E=t[6][1]+.55;window.END=E;
 const A1e=t[0][0]+(t[0][1]-t[0][0])*.5;
 // 1 bedroom wide: Mia asleep then eyes open
 shot(0,A1e,(g,lt,p)=>{g.save();cam(g,lerp(700,640,p),lerp(620,600,p),lerp(1.05,1.35,eio(p)));layer(g,BG.bed);
  const open=seg(lt,.55,.75);
  g.save();g.translate(260,590);g.rotate(-.05);miaHead(g,0,0,92,{closed:open<.5,t:lt,lid:.2,mouth:open<.5?'smile':'o',wide:open>.5?.6:0,blush:.35});g.restore();
  g.beginPath();g.roundRect(120,640,880,260,36);outline(g,'#c9b3f0',8);g.beginPath();g.roundRect(120,640,880,60,30);outline(g,'#fff',6);
  g.restore();
  if(lt<.5)sparkTxt(g,'Z z z',420,300,90,'#fff',-.05,eob(seg(lt,0,.3)))});
 // 2 close-up: powers awaken
 shot(A1e,t[1][0],(g,lt,p)=>{g.save();g.fillStyle='#cdb9f2';g.fillRect(0,0,W,H);gr=g.createRadialGradient(960,540,100,960,540,1000);gr.addColorStop(0,'#ffe9f4');gr.addColorStop(1,'#a98be6');g.fillStyle=gr;g.fillRect(0,0,W,H);
  for(let i=0;i<3;i++){const k=((lt*1.2+i/3)%1);g.beginPath();g.arc(960,520,200+k*700,0,7);g.strokeStyle=`rgba(255,255,255,${.7*(1-k)})`;g.lineWidth=14;g.stroke()}
  miaHead(g,960,560,300*(1+.02*Math.sin(lt*6)),{t:lt,wide:.7,mouth:'o',lid:.1,look:Math.sin(lt*3)*.3,blush:.4,tilt:Math.sin(lt*2)*.03});
  for(let i=0;i<8;i++){const a=i*.8+lt*.8;sparkle(g,960+Math.cos(a)*520,520+Math.sin(a)*330,26+10*Math.sin(lt*6+i),'#fff6b0',a)}
  g.restore();const k=eob(seg(lt,.2,.5));if(k>0)sparkTxt(g,'MIND READING!',960,130,110,'#fff',-.03,k)});
 // 3 café entrance
 const B1=t[1][0]+(t[1][1]-t[1][0])*.5;
 shot(t[1][0],B1,(g,lt,p)=>{g.save();cam(g,lerp(800,980,p),700,lerp(1.05,1.15,p));layer(g,BG.cafe);
  leo(g,1480,1030,1.0,{t:lt,look:-.7,lid:.4,dir:-1});
  const mx=lerp(-150,760,eo(seg(lt,0,1.5)));mia(g,mx,1040,1.0,{t:lt+0,bob:Math.abs(Math.sin(lt*7))*-8*(lt<1.5?1:0),face:{mouth:'smile',look:.4}});
  g.restore()});
 // 4 heart pounding close-up
 shot(B1,t[2][0],(g,lt,p)=>{const th=Math.max(0,Math.sin(lt*9)),k=1+th*.25;g.save();cam(g,860,690,lerp(1.9,2.1,p));blurLayer(g,BG.cafe,6);
  mia(g,760,1040,1.0,{t:lt,heart:k,aR:[40,-330],aL:[-40,-330],face:{wide:.25,mouth:'smile',look:.8,blush:.7}});
  leo(g,1560,1030,1.0,{t:lt,look:-.7,dir:-1});
  g.restore();if(th>.9)for(let i=0;i<3;i++)sparkle(g,640+i*120,420+(i%2)*40,22,'#ff9ab8',lt)});
 // 5 two-shot listening
 shot(t[2][0],t[3][0],(g,lt,p)=>{g.save();cam(g,lerp(1000,1060,p),700,lerp(1.1,1.3,p));layer(g,BG.cafe);
  const lean=eio(seg(lt,.2,1.0));
  mia(g,lerp(700,760,lean),1040,1.0,{t:lt,aR:[200,-440],tilt:0,face:{mouth:'flat',look:.9,lid:.15,brow:.5,tilt:.12*lean}});
  leo(g,1400,1030,1.0,{t:lt,look:-.6,dir:-1,lid:.35});
  for(let i=0;i<3;i++){const k=((lt*1.1+i/3)%1);g.beginPath();g.arc(960+k*320,560,40+k*60,-.9,.9);g.strokeStyle=`rgba(180,140,255,${.8*(1-k)})`;g.lineWidth=8;g.stroke()}
  g.restore()});
 // 6 Leo thoughts: muffins
 shot(t[3][0],t[4][0],(g,lt,p)=>{const d=t[3][1]-t[3][0];g.save();cam(g,1380,760,lerp(1.5,1.7,p));blurLayer(g,BG.cafe,6);
  leo(g,1400,1030,1.0,{t:lt,look:-.2,lookY:-1,lid:.3,mouth:'flat'});
  thought(g,1180,360,520,300,eob(seg(lt,.1,.4)),1360,560);
  const n=3;for(let i=0;i<n;i++){const kk=eob(seg(lt,.45+i*d*.28,.7+i*d*.28));if(kk>0)muffin(g,1030+i*150,340+(i%2)*14,1.15*kk)}
  g.restore();});
 // 7 Mia deadpan reaction
 shot(t[4][0],t[5][0],(g,lt,p)=>{g.save();cam(g,780,700,lerp(1.7,1.55,p));blurLayer(g,BG.cafe,6);
  const sh=seg(lt,1.0,1.5);mia(g,760,1040,1.0,{t:lt,bob:sh>0&&sh<1?-10*Math.sin(sh*3.14):0,aL:[-130-(sh>0?20*sh:0),-300+(sh>0?60*sh:0)],aR:[130+(sh>0?20*sh:0),-300+(sh>0?60*sh:0)],face:{mouth:lt<1.0?'flat':'smirk',lid:lt<1.0?.38:.2,look:-.3,brow:lt<1.0?-.6:.3,blush:.25}});
  g.restore();if(lt>1.2){sparkTxt(g,'at least he\'s honest',960,900,84,'#fff',-.02,eob(seg(lt,1.2,1.5)))}});
 // 8 barista calls: cup
 shot(t[5][0],t[6][0],(g,lt,p)=>{g.save();cam(g,1000,760,lerp(1.1,1.35,p));layer(g,BG.cafe);
  cupName(g,1010,640,1.0*(1+.03*Math.sin(lt*8)),'MIA');
  mia(g,660,1040,1.0,{t:lt,face:{wide:.5,mouth:'o',look:.8,tilt:.06}});leo(g,1400,1030,1.0,{t:lt,look:-.7,dir:-1,lid:.35});
  g.restore();const k=eob(seg(lt,.15,.45));if(k>0)sparkTxt(g,'"MIA?"',980,170,150,'#ffd45e',.03,k)});
 // 9 Leo's sweet thought, Mia blushes
 shot(t[6][0],E+1,(g,lt,p)=>{g.save();cam(g,lerp(1060,1000,p),lerp(720,680,p),lerp(1.25,1.5,eio(p)));layer(g,BG.cafe);
  mia(g,760,1040,1.0,{t:lt,face:{mouth:'smile',look:.8,blush:.8,lid:.22,tilt:.04}});leo(g,1440,1030,1.0,{t:lt,look:-.7,dir:-1,lid:.3,blush:.5});
  thought(g,1640,300,500,300,eob(seg(lt,.1,.4)),1480,520);
  heart(g,1640,300,1.3*eob(seg(lt,.5,.8))*(1+.06*Math.sin(lt*8)),'#ff4f7a',7);
  g.restore();
  if(lt>.8)for(let i=0;i<7;i++){const a=i*.9+lt;sparkle(g,760+Math.cos(a)*420,520+Math.sin(a*1.3)*220,18+8*Math.sin(lt*7+i),'#ffd1e0',a)}
  const f=seg(lt,2.3,3.2);if(f>0){g.fillStyle=`rgba(255,255,255,${f*0})`;g.fillRect(0,0,W,H)}});
}
function render(t){const g=ctx;g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,W,H);
 const idx=SH.findIndex(s=>t>=s.a&&t<s.b);const i=idx<0?SH.length-1:idx,s=SH[i];
 const TR=.2;g.save();
 const draw=(sh,tt,dx,bl)=>{g.save();g.translate(dx,0);if(bl>0)g.filter=`blur(${bl}px)`;g.save();sh.f(g,tt-sh.a,clamp((tt-sh.a)/(sh.b-sh.a)));g.restore();g.filter='none';g.restore()};
 const nextT=s.b-t;
 if(nextT<TR&&SH[i+1]){const k=1-nextT/TR,e=eio(k);draw(s,t,-W*.5*e,14*e);draw(SH[i+1],t,W*.5*(1-e),14*(1-e))}else draw(s,t,0,0);
 g.restore();vig(g)}
window.setup=async(timing)=>{T=timing;const f=new FontFace('Anton','url(anton.woff2)');await f.load();document.fonts.add(f);init();return SH.length};
window.frame=t=>{render(t);return 1};

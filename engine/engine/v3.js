// ================= v3: style guide v2 presets (references/STYLE_GUIDE_V2.md) =================
// Inserted after v2.js by scripts/patch_v2.py. Restrained look: thin edges, small glow, light tags, no decoration.
const LLBB={};const llbb=names=>LLBB[names.join()]??=(()=>{let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;for(const n of names)for(const r of D.zones[n])for(const [x,y] of r){x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)}return [x0,y0,x1,y1]})();
// flag in a fixed lon/lat box on the map plane: every piece of one country uses the same box, so the stripes line up across pieces
function flagBox(code,box,T,shade=.6){const [x0,y0,x1,y1]=box,cl=(x0+x1)/2,ca=(y0+y1)/2,k=Math.cos(ca*Math.PI/180),F=frameLL(cl,ca),w=(x1-x0)*k,h=y1-y0,K=100;
 fx.save();fx.transform(F[0]/K,F[1]/K,F[2]/K,F[3]/K,F[4],F[5]);drawFlag(code,-w*K/2,-h*K/2,w*K,h*K);
 if(shade>0){const g=fx.createLinearGradient(-w*K/2,-h*K/2,w*K/2,h*K/2);for(let i=0;i<=8;i++){const v=.5+.5*Math.sin(i*1.9+T*1.3);g.addColorStop(i/8,`rgba(0,0,0,${(.03+.12*v)*shade})`)}fx.fillStyle=g;fx.fillRect(-w*K/2,-h*K/2,w*K,h*K)}fx.restore()}
// clip to the part of a lon/lat box already reached by a wipe (u 0..1) that starts at side `from`
function wipeClip(box,from,u){let [x0,y0,x1,y1]=box;const m=.02;x0-=m;y0-=m;x1+=m;y1+=m;
 if(from=='west')x1=x0+(x1-x0)*u;else if(from=='east')x0=x1-(x1-x0)*u;else if(from=='north')y0=y1-(y1-y0)*u;else y1=y0+(y1-y0)*u;
 const N=16,P2=[];for(let i=0;i<=N;i++)P2.push([x0+(x1-x0)*i/N,y0]);for(let i=0;i<=N;i++)P2.push([x1,y0+(y1-y0)*i/N]);for(let i=0;i<=N;i++)P2.push([x1-(x1-x0)*i/N,y1]);for(let i=0;i<=N;i++)P2.push([x0,y1-(y1-y0)*i/N]);
 fx.beginPath();P2.forEach((p,i)=>{const q=proj(p[0],p[1],.03);i?fx.lineTo(...q):fx.moveTo(...q)});fx.closePath();fx.clip()}
function edgeStroke(R,col,w,glow,dash){fx.save();fx.lineJoin='round';fx.lineCap='round';if(dash)fx.setLineDash(dash);fx.strokeStyle='rgba(0,0,0,.35)';fx.lineWidth=w+2.5;zpath(R);fx.stroke();
 fx.strokeStyle=col;fx.shadowColor=col;fx.shadowBlur=glow;fx.lineWidth=w;zpath(R);fx.stroke();fx.restore()}
// screen-space polyline of a lon/lat path, cut at fraction u of its length
const PLC={};function plPts(path){return path.map(([x,y])=>proj(x,y,.05))}
function plCut(Q,u){if(u>=1)return Q;let L=0;const d=[0];for(let i=1;i<Q.length;i++){L+=Math.hypot(Q[i][0]-Q[i-1][0],Q[i][1]-Q[i-1][1]);d.push(L)}const tgt=L*u,o=[Q[0]];
 for(let i=1;i<Q.length;i++){if(d[i]<=tgt){o.push(Q[i]);continue}const k=(tgt-d[i-1])/Math.max(1e-6,d[i]-d[i-1]);o.push([Q[i-1][0]+(Q[i][0]-Q[i-1][0])*k,Q[i-1][1]+(Q[i][1]-Q[i-1][1])*k]);break}return o}
const lineOf=s=>s.line?D.lines[s.line]:s.path;
const amul=(s,T)=>{let m=1;for(const [a,b,k] of s.alphaAt??[])m*=1-(1-k)*fade(T,a,b,.6);return m};
// ---------- grade: period look on the map layer only (TRN-2 / MAP-3); overlays stay clean ----------
const gradeFX=t=>{let sat=1,sep=0,br=1;for(const s of P.scenes){if(s.type!='grade')continue;const [a,b]=tw(s),k=fade(t,a,b,s.fade??.8);if(k<=0)continue;sat+=((s.sat??.55)-1)*k;sep+=(s.sepia??.3)*k;br+=((s.bright??.9)-1)*k}
 return sat<.999||sep>.001||br<.999?`saturate(${sat.toFixed(3)}) sepia(${sep.toFixed(3)}) brightness(${br.toFixed(3)})`:''};

// round flag badge content (clip to a circle first). 'su' = Soviet Union: plain red with a gold star (no hammer and sickle at badge size)
function badgeFlag(c,r){if(c=='su'){fx.fillStyle='#c8102e';fx.fillRect(-r,-r,2*r,2*r);fx.fillStyle='#ffd21e';fx.beginPath();for(let i=0;i<10;i++){const an=-Math.PI/2+i*Math.PI/5,rr=i%2?r*.21:r*.52;fx.lineTo(Math.cos(an)*rr,Math.sin(an)*rr)}fx.closePath();fx.fill();return}
 drawFlag(c,-r*1.5,-r,r*3,r*2)}
Object.assign(DRAW,{
grade(s,T){},
// MAP-2 flag flood: flag at ~82 % over the terrain, thin white edge, small glow. reveal 'circle' | 'wipe' (from a side) | 'fade' | 'cut' (instant).
// to:{t,flag|color,dur} cross-fades the piece to another flag or a plain colour (MAP-4: the piece takes its new owner's colour)
zflag2(s,T){const [a,b]=tw(s),rv=s.reveal??'circle',L=life(T,a,b,rv=='fade'?(s.dur??.6):.01,s.fout??.45);if(!L)return;const R=s.names.flatMap(zq),box=s.box??llbb(s.names),u=rv=='cut'||rv=='fade'?1:S5((T-a)/(s.dur??(rv=='wipe'?1.3:.8)));
 fx.save();fx.globalAlpha=L.o*(rv=='fade'?L.i:1);fx.save();zpath(R);fx.clip('evenodd');
 if(rv=='circle'){const bb=bbox(R.flat()),c=s.centre?proj(...s.centre,.03):ctr(R);fx.beginPath();fx.arc(c[0],c[1],Math.hypot(bb[2],bb[3])*u+1,0,7);fx.clip()}else if(rv=='wipe')wipeClip(box,s.from??'east',u);
 const am=amul(s,T),kc=s.to?.color&&T>s.to.t?S5((T-s.to.t)/(s.to.dur??.8)):0,al=(s.alpha??.82)*am*(1-kc);fx.globalAlpha*=al;flagBox(s.flag,box,T,s.shade??.6);
 if(s.to&&T>s.to.t){const k=S5((T-s.to.t)/(s.to.dur??.8));fx.globalAlpha=L.o*k*(s.to.alpha??.9)*am;if(s.to.flag)flagBox(s.to.flag,box,T,s.shade??.6);else{fx.fillStyle=s.to.color;fx.fillRect(-50,-50,2020,1180)}}
 fx.restore();
 const ea=rv=='wipe'||rv=='circle'?S5((u-.55)/.45):1;
 if(s.edge!==null&&ea>0){fx.globalAlpha=L.o*ea*(s.edgeAlpha??1);let ec=s.edge??'#fff';if(s.to?.edge&&T>s.to.t)ec=mix(ec,s.to.edge,S5((T-s.to.t)/(s.to.dur??.8)));edgeStroke(R,ec,s.ew??2.5,s.glow??6,s.dash)}
 fx.restore()},
// plain fill / outline of zones. dash:[on,off] gives the MAP-5 ghost border; to:{t,color,alpha,dur}; wipe:{from,dur}
zfill(s,T){const [a,b]=tw(s),L=life(T,a,b,s.fin??.5,s.fout??.4);if(!L)return;const R=s.names.flatMap(zq);let col=s.color??'#8c2a24',al=(s.alpha??.5)*amul(s,T);
 if(s.to&&T>s.to.t){const k=S5((T-s.to.t)/(s.to.dur??.6));if(s.to.color)col=mix(col,s.to.color,k);if(s.to.alpha!=null)al+=(s.to.alpha-al)*k}
 fx.save();fx.globalAlpha=L.o*L.i;if(s.wipe)wipeClip(s.box??llbb(s.names),s.wipe.from??'east',S5((T-a)/(s.wipe.dur??1.2)));
 if(al>0){zpath(R);fx.fillStyle=hex(col,al);fx.fill('evenodd')}
 if(s.edge)edgeStroke(R,s.edge,s.ew??2.5,s.glow??5,s.dash);fx.restore()},
// MAP-1 a line draws itself (border, cut, treaty line): one thin glow layer, head dot while drawing. rev:true draws it end -> start
pline(s,T){const [a,b]=tw(s),L=life(T,a,b,.01,s.fout??.4);if(!L)return;let path=lineOf(s);if(s.rev)path=[...path].reverse();const u=S5((T-a)/(s.draw??1.5))*(s.erase!=null&&T>s.erase?1-S5((T-s.erase)/(s.edur??1.2)):1);if(u<=0)return;
 const Q=plCut(plPts(path),u),col=s.color??'#fff',w=s.width??4;fx.save();fx.globalAlpha=L.o;fx.lineCap='round';fx.lineJoin='round';if(s.dash){fx.setLineDash(s.dash);fx.lineDashOffset=-(T-a)*(s.flowSpeed??0)}
 const tr=()=>{fx.beginPath();Q.forEach((q,i)=>i?fx.lineTo(...q):fx.moveTo(...q))};fx.strokeStyle=`rgba(0,0,0,${s.casing??.45})`;fx.lineWidth=w+(s.cw??3);tr();fx.stroke();
 fx.strokeStyle=col;fx.shadowColor=col;fx.shadowBlur=s.glow??8;fx.lineWidth=w;tr();fx.stroke();fx.setLineDash([]);
 if(u<1&&s.head!==false){const h=Q[Q.length-1];fx.shadowBlur=14;fx.fillStyle='#fff';fx.beginPath();fx.arc(h[0],h[1],w*1.6,0,7);fx.fill()}fx.restore()},
// TXT-4 year tag: small light box with dark bold text (thumbnail style); to:{t,text} slides the old year up and the new one in
ytag(s,T){const [a,b]=tw(s),L=life(T,a,b,.35,.35);if(!L)return;const [x,y]=s.xy??[150,118],sz=s.size??58,txt=s.text,nxt=s.to,k=S5((T-a)/.35);
 const sw=v=>mw(v,sz,800,'M',2),W=Math.max(sw(txt),nxt?sw(nxt.text):0)+sz*.9,H=sz*1.32;
 fx.save();fx.globalAlpha=L.o;fx.translate(x,y);fx.scale(.9+.1*k,.9+.1*k);fx.shadowColor='rgba(0,0,0,.45)';fx.shadowBlur=18;fx.shadowOffsetY=4;fx.fillStyle=s.bg??'rgba(244,241,234,.94)';
 fx.beginPath();fx.roundRect(0,-H/2,W,H,sz*.16);fx.fill();fx.shadowColor='transparent';fx.beginPath();fx.roundRect(0,-H/2,W,H,sz*.16);fx.clip();
 const sv=nxt&&T>nxt.t?S5((T-nxt.t)/.45):0,col=s.color??'#14171c';
 if(sv<1)mtext(txt,W/2,sz*.04-sv*H,sz,{color:col,weight:800,shadow:'transparent',ls:2,alpha:k*(1-sv)});
 if(sv>0)mtext(nxt.text,W/2,sz*.04+(1-sv)*H,sz,{color:col,weight:800,shadow:'transparent',ls:2,alpha:sv});
 fx.restore();if(s.label)mtext(s.label,x+W+sz*.35,y+sz*.04,sz*.66,{align:'left',weight:700,alpha:L.o*k,ls:3})},
// TXT-7 rename: dot on the city, old name (grey) gets struck through, new name types in under it; sub-line optional
rename(s,T){const [a,b]=tw(s),L=life(T,a,b,.3,.4);if(!L)return;const p=proj(...s.lonlat,.3),[ox,oy]=s.off??[60,-150],x=p[0]+ox,y=p[1]+oy,so=s.osize??52,sn=s.size??78,al=s.align??'left';
 fx.save();fx.globalAlpha=L.o;fx.fillStyle='#fff';fx.shadowColor='rgba(0,0,0,.6)';fx.shadowBlur=10;fx.beginPath();fx.arc(p[0],p[1],Math.max(.1,8*obk((T-a)/.3)),0,7);fx.fill();
 const pr=((T-a)%1.6)/1.6;fx.globalAlpha=L.o*(1-pr)*.8;fx.strokeStyle='#fff';fx.lineWidth=2.5;fx.beginPath();fx.arc(p[0],p[1],8+pr*26,0,7);fx.stroke();
 const k1=S5((T-a-.1)/.3);fx.globalAlpha=L.o;fx.lineWidth=2.5;fx.shadowBlur=6;fx.beginPath();fx.moveTo(p[0],p[1]);fx.lineTo(p[0]+(x-p[0])*k1,p[1]+(y+so*.9-p[1])*k1);fx.stroke();fx.restore();
 const xo=al=='left'?x+8:x-8,ko=S5((T-a-.25)/.35),gw=mw(s.old,so,800,'M',3);
 mtext(s.old,xo,y,so,{align:al,weight:800,color:s.ocolor??'#c9ccd1',alpha:L.o*ko*(s.tn&&T>s.tn?1-.45*S5((T-s.tn)/.4):1),ls:3});
 if(s.strike&&T>s.strike){const k=S5((T-s.strike)/.3),x0=al=='left'?xo:xo-gw;fx.save();fx.globalAlpha=L.o;fx.strokeStyle=s.scolor??'#e3182d';fx.lineWidth=so*.1;fx.lineCap='round';fx.shadowColor='rgba(0,0,0,.5)';fx.shadowBlur=6;
  fx.beginPath();fx.moveTo(x0-6,y+so*.04);fx.lineTo(x0-6+(gw+12)*k,y+so*.04);fx.stroke();fx.restore()}
 if(s.tn&&T>s.tn){const n=Math.max(0,Math.min(s.text.length,Math.ceil((TC-s.tn)*(s.cps??16)))),str=s.text.slice(0,n),yn=y+so*.62+sn*.62;
  mtext(str,xo,yn,sn,{align:al,weight:900,alpha:L.o,ls:3});
  if(n>=s.text.length){const wn=mw(s.text,sn,900,'M',3),k=S5((TC-s.tn-s.text.length/(s.cps??16))/.3);fx.save();fx.globalAlpha=L.o;fx.fillStyle=s.bar??'#ffd21e';fx.fillRect(al=='left'?xo:xo-wn,yn+sn*.58,wn*k,sn*.07);fx.restore();
   if(s.sub)mtext(s.sub,xo,yn+sn*.58+sn*.6,s.ssize??40,{align:al,weight:700,color:'gold',alpha:L.o*clamp((TC-s.tn-s.text.length/(s.cps??16)-.2)/.3),ls:3})}}},
// TXT-7 variant B (map-plane): the old name lies on the map, then its letters fade while the new name's letters rise in place; city dot; sub-line under it
mapswap(s,T){const [a,b]=tw(s),L=life(T,a,b,.3,.4);if(!L)return;const p=proj(...s.lonlat,.3);
 fx.save();fx.globalAlpha=L.o;fx.fillStyle='#fff';fx.shadowColor='rgba(0,0,0,.6)';fx.shadowBlur=10;fx.beginPath();fx.arc(p[0],p[1],Math.max(.1,8*obk((T-a)/.3)),0,7);fx.fill();fx.restore();
 const at2=s.at??[s.lonlat[0],s.lonlat[1]+(s.size??.2)*1.1],sz=s.size??.2;
 DRAW.maptext({t:[a+.1,s.tn+.45],lonlat:at2,text:s.old,size:sz,color:s.ocolor??'#d5d8dd',step:.05},T);
 DRAW.maptext({t:[s.tn,b],lonlat:at2,text:s.text,size:sz,step:.07},T);
 if(s.sub){const ts=s.tn+.1+s.text.length*.07+.25;DRAW.maptext({t:[ts,b],lonlat:[at2[0],s.lonlat[1]-(s.ssize??sz*.5)*1.3],text:s.sub,size:s.ssize??sz*.5,color:'#ffd21e',step:.02,weight:800},T)}},
// MAP-6 people flows: thin curved streams with moving dots and a small arrow head; no icons
flow(s,T){const [a,b]=tw(s),L=life(T,a,b,.01,s.fout??.5);if(!L)return;const col=s.color??'#fff',w=s.width??3.5;
 s.paths.forEach(([f,t2,bend=.25],i)=>{const t0=a+i*(s.step??.25),u=S5((T-t0)/(s.draw??1.1));if(u<=0)return;const p=proj(f[0],f[1],.3),q=proj(t2[0],t2[1],.3),mx=(p[0]+q[0])/2-(q[1]-p[1])*bend,my=(p[1]+q[1])/2+(q[0]-p[0])*bend,
  pt=v=>[(1-v)**2*p[0]+2*v*(1-v)*mx+v*v*q[0],(1-v)**2*p[1]+2*v*(1-v)*my+v*v*q[1]];
  fx.save();fx.globalAlpha=L.o*(s.alpha??.9);fx.lineCap='round';const trc=()=>{fx.beginPath();for(let j=0;j<=40;j++){const v=pt(u*j/40);j?fx.lineTo(...v):fx.moveTo(...v)}};fx.strokeStyle='rgba(0,0,0,.5)';fx.lineWidth=w+4;trc();fx.stroke();fx.strokeStyle=hex(col,.7);fx.lineWidth=w;trc();fx.stroke();
  fx.fillStyle=col;fx.shadowColor=col;fx.shadowBlur=8;const n=s.dots??6;for(let j=0;j<n;j++){const v=((T-t0)*(s.speed??.45)+j/n)%1;if(v>u)continue;const d=pt(v);fx.beginPath();fx.arc(d[0],d[1],w*.9,0,7);fx.fill()}
  if(u>.15){const e=pt(u),e0=pt(Math.max(0,u-.04)),an=Math.atan2(e[1]-e0[1],e[0]-e0[0]),hs=w*3.4;fx.translate(...e);fx.rotate(an);fx.beginPath();fx.moveTo(hs*.9,0);fx.lineTo(-hs*.6,-hs*.7);fx.lineTo(-hs*.6,hs*.7);fx.closePath();fx.fill()}
  fx.restore()});
 if(s.label){const [lx,ly]=s.label.ll?proj(...s.label.ll,.3):s.label.xy;mtext(s.label.text,lx,ly,s.label.size??44,{weight:800,color:s.label.color??col,alpha:L.o*clamp((T-a-.4)/.4),ls:3})}},
// MAP-7 centre shift: hollow ring at the old centre, dot travels to the new centre with a trail, distance counter above the middle (countMove N: the number follows the dot, 0..N; mdelay = start of the move after the ring)
shift(s,T){const [a,b]=tw(s),L=life(T,a,b,.3,.4);if(!L)return;const p=proj(...s.from,.3),q=proj(...s.to,.3),col=s.color??'#ffd21e',md=s.mdelay??.35,u=S5((T-a-md)/(s.move??1.6)),m=[p[0]+(q[0]-p[0])*u,p[1]+(q[1]-p[1])*u];
 fx.save();fx.globalAlpha=L.o;fx.lineCap='round';fx.shadowColor='rgba(0,0,0,.6)';fx.shadowBlur=8;fx.strokeStyle='#fff';fx.lineWidth=4;fx.beginPath();fx.arc(p[0],p[1],Math.max(.1,13*obk((T-a)/.35)),0,7);fx.stroke();
 if(u>0){fx.strokeStyle=col;fx.shadowColor=col;fx.shadowBlur=8;fx.lineWidth=5;fx.setLineDash([16,11]);fx.beginPath();fx.moveTo(...p);fx.lineTo(...m);fx.stroke();fx.setLineDash([]);
  fx.fillStyle='#fff';fx.shadowColor='rgba(0,0,0,.6)';fx.beginPath();fx.arc(m[0],m[1],11,0,7);fx.fill();fx.fillStyle=col;fx.beginPath();fx.arc(m[0],m[1],6,0,7);fx.fill();
  if(u>.98){const pr=((T-a-md-(s.move??1.6))%1.5)/1.5;fx.globalAlpha=L.o*(1-pr);fx.strokeStyle=col;fx.lineWidth=3;fx.beginPath();fx.arc(q[0],q[1],11+pr*30,0,7);fx.stroke()}}
 fx.restore();if(s.label){const lx=(p[0]+q[0])/2,ly=Math.min(p[1],q[1])-(s.lift??70);mtext(s.countMove!=null?s.label.replace('{n}',Math.round(s.countMove*u)):cnt(s,s.label,TC),lx,ly,s.size??72,{color:s.lcolor??'gold',alpha:L.o*clamp((T-a-.5)/.25),ls:3,glow:s.lglow??'rgba(255,170,0,.25)',gb:.25})}},
// archive photo card (PORTRAIT-02 family): white frame, slight tilt, slides in; caption under it
photo(s,T){const [a,b]=tw(s),L=life(T,a,b,.5,.4);if(!L)return;const img=PIMG[s.img],[x,y]=s.xy??[520,470],w=s.w??640,cr=s.crop??[0,0,1,1],sw=img.width*(cr[2]-cr[0]),sh=img.height*(cr[3]-cr[1]),h=w*sh/sw,e=S5((T-a)/.6),fr=12;
 fx.save();fx.globalAlpha=clamp((T-a)/.15)*L.o;fx.translate(x+(1-e)*(s.from??-140),y+(1-e)*30);fx.rotate((s.rot??-2.5)*Math.PI/180*(1+(1-e)));const sc=(1+.04*(T-a)/(b-a))*(1+.06*(1-e));fx.scale(sc,sc);
 fx.shadowColor='rgba(0,0,0,.6)';fx.shadowBlur=40;fx.shadowOffsetY=14;fx.fillStyle='#f2efe8';fx.fillRect(-w/2-fr,-h/2-fr,w+fr*2,h+fr*2+(s.caption||s.names?(s.csize??40)*1.7:0));fx.shadowColor='transparent';
 fx.filter=s.filter??'grayscale(1) contrast(1.08)';fx.drawImage(img,img.width*cr[0],img.height*cr[1],sw,sh,-w/2,-h/2,w,h);fx.filter='none';
 if(s.caption)mtext(s.caption,0,h/2+(s.csize??40)*.95,s.csize??40,{color:'#16181c',weight:800,shadow:'transparent',ls:3,alpha:clamp((T-a-.35)/.3)});
 for(const [nm,xf] of s.names??[])mtext(nm,-w/2+w*xf,h/2+(s.csize??40)*.95,s.csize??40,{color:'#16181c',weight:800,shadow:'transparent',ls:2,alpha:clamp((T-a-.35)/.3)});
 if(s.pin){fx.save();fx.shadowColor='rgba(0,0,0,.4)';fx.shadowBlur=8;fx.shadowOffsetX=5;fx.shadowOffsetY=6;const pg=fx.createRadialGradient(-4,-h/2-6,2,0,-h/2,15);pg.addColorStop(0,'#ff6b6b');pg.addColorStop(1,'#8d0f19');fx.fillStyle=pg;fx.beginPath();fx.arc(0,-h/2,14,0,7);fx.fill();fx.restore()}
 if(s.xat!=null&&T>s.xat){const k0=S5((T-s.xat)/.25),k1=S5((T-s.xat)/.2),k2=S5((T-s.xat-.16)/.2),xc=s.xcolor??'#ff3341',q=.36;fx.fillStyle=`rgba(0,0,0,${(.42*k0).toFixed(3)})`;fx.fillRect(-w/2,-h/2,w,h);
  fx.lineCap='round';fx.lineWidth=w*.045;fx.strokeStyle=xc;fx.shadowColor=xc;fx.shadowBlur=18;const r=Math.min(w,h)*q;
  fx.beginPath();fx.moveTo(-r,-r);fx.lineTo(-r+2*r*k1,-r+2*r*k1);fx.stroke();if(k2>0){fx.beginPath();fx.moveTo(r,-r);fx.lineTo(r-2*r*k2,-r+2*r*k2);fx.stroke()}fx.shadowBlur=0}
 fx.restore()},
// TXT-4b spoken year: big digits rise one by one out of a mask, a thin gold rule grows under them, and they leave upwards.
// Shown only while the year is spoken (no year tag that stays on screen).
bigyear(s,T){const [a,b]=tw(s);if(T<a||T>b)return;const [x,y]=s.xy??[960,470],sz=s.size??170,str=String(s.text),st=s.stagger??.06,col=s.color??'#fff';
 fx.save();fx.font=`900 ${sz}px M`;fx.letterSpacing='0px';fx.textAlign='center';fx.textBaseline='alphabetic';const ls=sz*.03,ws=[...str].map(c=>fx.measureText(c).width),W=ws.reduce((p,q)=>p+q+ls,-ls);
 fx.beginPath();fx.rect(x-W/2-60,y-sz*1.02,W+120,sz*1.16);fx.clip();
 let x0=x-W/2;[...str].forEach((ch,i)=>{const ui=S5((T-a-i*st)/.42),uo=S5((T-(b-.55)-i*st*.6)/.4),dy=(1-ui)*sz*1.1-uo*sz*1.1;
  if(ui>0&&uo<1){fx.save();fx.shadowColor='rgba(0,0,0,.6)';fx.shadowBlur=26;fx.shadowOffsetY=6;fx.fillStyle=col;fx.fillText(ch,x0+ws[i]/2,y+dy);fx.restore()}x0+=ws[i]+ls});
 fx.restore();
 const kr=S5((T-a-.3)/.45)*(1-S5((T-b+.5)/.3));if(kr>0){fx.save();fx.fillStyle=s.bar??'#ffd21e';fx.shadowColor='rgba(0,0,0,.5)';fx.shadowBlur=8;const rw=W*.92*kr;fx.fillRect(x-rw/2,y+sz*.13,rw,Math.max(5,sz*.035));fx.restore()}},
// "not X" card (TXT-9): light pill with an icon disc and one word; at `strike` a red stroke crosses it out and the card dims
xcard(s,T){const [a,b]=tw(s),L=life(T,a,b,.01,.3);if(!L)return;const [x,y]=s.xy,sz=s.size??52,e=obk((T-a)/.42,1.6),ks=s.strike&&T>s.strike?S5((T-s.strike)/.28):0;
 fx.save();fx.font=`800 ${sz}px M`;fx.letterSpacing='3px';const tw2=fx.measureText(s.text).width,r=sz*.66,pad=sz*.42,w=r*2+pad*2.6+tw2,h=r*2+pad*.8;
 fx.translate(x,y+(1-clamp(e))*50+ks*8);const sc=.8+.2*e;fx.scale(sc,sc);fx.globalAlpha=L.o*clamp((T-a)/.12)*(1-.3*ks);
 fx.shadowColor='rgba(0,0,0,.5)';fx.shadowBlur=26;fx.shadowOffsetY=8;fx.fillStyle='#f4f2ee';fx.beginPath();fx.roundRect(-w/2,-h/2,w,h,h/2);fx.fill();fx.shadowColor='transparent';fx.shadowOffsetY=0;
 const cx=-w/2+pad*.4+r;fx.fillStyle=s.disc??'#1d2230';fx.beginPath();fx.arc(cx,0,r,0,7);fx.fill();fx.font=`${Math.round(r*1.2)}px I`;fx.letterSpacing='0px';fx.textAlign='center';fx.textBaseline='middle';fx.fillStyle='#fff';fx.fillText(s.icon,cx,r*.03);
 fx.font=`800 ${sz}px M`;fx.letterSpacing='3px';fx.textAlign='left';fx.fillStyle='#16181c';fx.fillText(s.text,cx+r+pad,sz*.04);
 if(ks>0){fx.globalAlpha=L.o;fx.strokeStyle='#d7141f';fx.lineCap='round';fx.lineWidth=sz*.14;fx.shadowColor='rgba(90,0,8,.45)';fx.shadowBlur=8;const x0=-w/2+pad*.3,x1=w/2-pad*.3;
  fx.beginPath();fx.moveTo(x0,sz*.1);fx.lineTo(x0+(x1-x0)*ks,sz*.1-sz*.16*ks);fx.stroke()}
 fx.restore()},
// MAP-6b people streams: walking figures move along curved routes (who moved, which way), one label per group, faint dotted route under them
crowd(s,T){const [a,b]=tw(s),L=life(T,a,b,.3,s.fout??.5);if(!L)return;const sz=s.size??30,gap=s.gap??.24,v=s.speed??.5;
 s.groups.forEach((g,gi)=>{const col=g.color??'#fff',ga=a+(g.delay??0);
  g.paths.forEach(([f,t2,bend=.25],i)=>{const t0=ga+i*(s.step??.15),p=proj(f[0],f[1],.3),q=proj(t2[0],t2[1],.3),mx=(p[0]+q[0])/2-(q[1]-p[1])*bend,my=(p[1]+q[1])/2+(q[0]-p[0])*bend,
   pt=u=>[(1-u)**2*p[0]+2*u*(1-u)*mx+u*u*q[0],(1-u)**2*p[1]+2*u*(1-u)*my+u*u*q[1]];if(T<t0)return;
   fx.save();fx.globalAlpha=L.o*.7;fx.lineCap='round';fx.setLineDash([2,10]);const ue=clamp((T-t0)*v*1.3);const tr=()=>{fx.beginPath();for(let j=0;j<=40;j++){const d=pt(ue*j/40);j?fx.lineTo(...d):fx.moveTo(...d)}};
   fx.strokeStyle='rgba(0,0,0,.45)';fx.lineWidth=5;tr();fx.stroke();fx.strokeStyle=col;fx.lineWidth=2.5;tr();fx.stroke();fx.setLineDash([]);fx.restore();
   fx.save();fx.font=`${sz}px I`;fx.letterSpacing='0px';fx.textAlign='center';fx.textBaseline='middle';fx.lineJoin='round';
   const n=Math.floor((T-t0)/gap)+1,life1=1/v;for(let k=Math.max(0,n-Math.ceil(life1/gap)-1);k<n;k++){const te=t0+k*gap;if(te>b-.5)break;const u=(T-te)*v;if(u<0||u>1)continue;
    const d=pt(u),d2=pt(Math.min(1,u+.02)),dir=(d2[0]<d[0]?-1:1)*(s.facing??1),al=clamp(u/.06)*clamp((1-u)/.1),bob=Math.abs(Math.sin((T-te)*9+k))*-3;
    fx.save();fx.translate(d[0],d[1]+bob);fx.scale(dir,1);fx.globalAlpha=L.o*al;fx.strokeStyle='rgba(0,0,0,.75)';fx.lineWidth=sz*.16;fx.strokeText(s.glyph??'directions_walk',0,0);fx.fillStyle=col;fx.fillText(s.glyph??'directions_walk',0,0);fx.restore()}
   fx.restore()});
  if(g.label){const [lx,ly]=g.label.ll?proj(...g.label.ll,.3):g.label.xy;mtext(g.label.text,lx,ly,g.label.size??42,{weight:800,color:col,alpha:L.o*clamp((T-ga-.35)/.35),ls:3})}})},
// archive photo card with a split-flap name plate (TXT-7 variant C): at `tn` the letters flip one after another to the new name; a thin leader ties the card to the city
flapcard(s,T){const [a,b]=tw(s),L=life(T,a,b,.5,.4);if(!L)return;const img=PIMG[s.img],[x,y]=s.xy,w=s.w??420,cr=s.crop??[0,0,1,1],sw=img.width*(cr[2]-cr[0]),sh=img.height*(cr[3]-cr[1]),h=w*sh/sw,e=S5((T-a)/.6),fr=12,
  ph=s.plate??84,ph2=s.plate2??60,from=s.from??160,rot=(s.rot??2)*Math.PI/180;
 if(s.lonlat){const p=proj(...s.lonlat,.3),k=S5((T-a-.35)/.4),ax=x+(1-e)*from-w/2-fr,ay=y+h*.1;fx.save();fx.globalAlpha=L.o;fx.strokeStyle='#fff';fx.lineWidth=2.5;fx.shadowColor='rgba(0,0,0,.6)';fx.shadowBlur=6;
  fx.beginPath();fx.moveTo(p[0],p[1]);fx.lineTo(p[0]+(ax-p[0])*k,p[1]+(ay-p[1])*k);fx.stroke();fx.fillStyle='#fff';fx.beginPath();fx.arc(p[0],p[1],Math.max(.1,8*obk((T-a)/.3)),0,7);fx.fill();
  const pr=((T-a)%1.6)/1.6;fx.globalAlpha=L.o*(1-pr)*.8;fx.strokeStyle='#fff';fx.beginPath();fx.arc(p[0],p[1],8+pr*26,0,7);fx.stroke();fx.restore()}
 fx.save();fx.globalAlpha=clamp((T-a)/.15)*L.o;fx.translate(x+(1-e)*from,y+(1-e)*30);fx.rotate(rot*(1+(1-e)));fx.scale(1+.06*(1-e),1+.06*(1-e));
 const H=h+fr*2+ph+ph2+fr*2.2;fx.shadowColor='rgba(0,0,0,.6)';fx.shadowBlur=40;fx.shadowOffsetY=14;fx.fillStyle='#f2efe8';fx.fillRect(-w/2-fr,-h/2-fr,w+fr*2,H);fx.shadowColor='transparent';fx.shadowOffsetY=0;
 fx.filter=s.filter??'saturate(.8) contrast(1.04)';fx.drawImage(img,img.width*cr[0],img.height*cr[1],sw,sh,-w/2,-h/2,w,h);fx.filter='none';
 const row=(o,n2,y0,hh,t0)=>{const N=Math.max(o.length,n2.length),cw=w/N,cs=hh*.62,mid=y0+hh/2;
  for(let i=0;i<N;i++){const cx=-w/2+cw*(i+.5),ti=t0+i*(s.fstep??.07),u=T<ti?0:clamp((T-ti)/(s.fdur??.24)),oc=o[i]??' ',nc=n2[i]??' ';
   fx.fillStyle='#17191e';fx.fillRect(cx-cw/2+2,y0,cw-4,hh);
   const half=(ch,top,sy)=>{fx.save();fx.beginPath();fx.rect(cx-cw/2+2,top?y0:mid,cw-4,hh/2);fx.clip();fx.translate(cx,mid);fx.scale(1,sy);fx.font=`800 ${cs}px M`;fx.letterSpacing='0px';fx.textAlign='center';fx.textBaseline='middle';fx.fillStyle='#f4f1ea';fx.fillText(ch,0,cs*.04);fx.restore()};
   half(u>0?nc:oc,true,1);half(u>=1?nc:oc,false,1);
   if(u>0&&u<.5){fx.save();fx.fillStyle='#1f2228';const sy=1-2*u;fx.fillRect(cx-cw/2+2,mid-hh/2*sy,cw-4,hh/2*sy);fx.restore();half(oc,true,Math.max(.001,1-2*u))}
   else if(u>=.5&&u<1){const sy=2*u-1;fx.save();fx.fillStyle='#1f2228';fx.fillRect(cx-cw/2+2,mid,cw-4,hh/2*sy);fx.restore();half(nc,false,Math.max(.001,sy))}
   fx.fillStyle='rgba(0,0,0,.65)';fx.fillRect(cx-cw/2+2,mid-1,cw-4,2)}};
 row(s.old,s.text,h/2+fr,ph,s.tn);row(s.old2??'',s.text2??'',h/2+fr*1.6+ph,ph2,s.tn+(s.delay2??.15));
 fx.restore()},
// city pin with a round flag badge that turns like a coin to each new owner (TXT-7 variant D); name and country line slide to the new text
citybadge(s,T){const [a,b]=tw(s),L=life(T,a,b,.3,.4);if(!L)return;const p=proj(...s.lonlat,.3),[ox,oy]=s.off??[0,-130],bx=p[0]+ox,by=p[1]+oy,r=s.r??46,st=s.states;
 let i=0;for(let j=0;j<st.length;j++)if(T>=st[j].t)i=j;const k=i>0?clamp((T-st[i].t)/.5):1,fl=i>0&&k<.5?st[i-1].flag:st[i].flag;
 fx.save();fx.globalAlpha=L.o;fx.fillStyle='#fff';fx.shadowColor='rgba(0,0,0,.6)';fx.shadowBlur=10;fx.beginPath();fx.arc(p[0],p[1],Math.max(.1,8*obk((T-a)/.3)),0,7);fx.fill();
 const ks=S5((T-a-.1)/.3);fx.strokeStyle='#fff';fx.lineWidth=3;fx.beginPath();fx.moveTo(p[0],p[1]);fx.lineTo(p[0]+(bx-p[0])*ks,p[1]+(by+r+5-p[1])*ks);fx.stroke();fx.restore();
 const e=obk((T-a-.2)/.4,1.8);if(T>a+.2){fx.save();fx.globalAlpha=L.o;fx.translate(bx,by);fx.scale(e*(i>0?Math.max(.03,Math.abs(Math.cos(k*Math.PI))):1),e);
  fx.shadowColor='rgba(0,0,0,.55)';fx.shadowBlur=18;fx.shadowOffsetY=5;fx.fillStyle='#fff';fx.beginPath();fx.arc(0,0,r+5,0,7);fx.fill();fx.shadowColor='transparent';fx.shadowOffsetY=0;
  fx.beginPath();fx.arc(0,0,r,0,7);fx.clip();badgeFlag(fl,r);fx.restore()}
 const nx=bx+r+24,sz=s.size??58,ss=s.ssize??38,ka=clamp((T-a-.35)/.3);
 const slide=(seq,yy,size,o)=>{let j=0;for(let q=0;q<seq.length;q++)if(T>=seq[q][0])j=q;const kk=j>0?S5((T-seq[j][0])/.35):1;
  if(j>0&&kk<1)mtext(seq[j-1][1],nx,yy-kk*size*.6,size,{...o,align:'left',alpha:L.o*ka*(1-kk)});mtext(seq[j][1],nx,yy+(1-kk)*size*.6,size,{...o,align:'left',alpha:L.o*ka*kk})};
 fx.save();fx.beginPath();fx.rect(nx-10,by-sz*1.05,900,sz*2.2+ss);fx.clip();
 slide(s.names,by-ss*.45,sz,{weight:900,ls:3});slide(st.map(q=>[q.t,q.sub]),by+sz*.55,ss,{weight:800,color:'gold',ls:3});fx.restore()},
});

// ---------- period flags drawn in code (Poland full video). No swastika anywhere: Nazi Germany is a plain dark grey field ----------
{const _df3=drawFlag;drawFlag=function(c,x,y,w,h){const bands=(cols,vert)=>cols.forEach((k,i)=>{fx.fillStyle=k;vert?fx.fillRect(x+w*i/cols.length,y,w/cols.length+1,h):fx.fillRect(x,y+h*i/cols.length,w,h/cols.length+1)});
 fx.save();
 if(c=='prussia')bands(['#151515','#f2f2ee']);                       // Prussian black and white
 else if(c=='habsburg')bands(['#151515','#f3c300']);                 // Habsburg black and yellow
 else if(c=='de_emp')bands(['#151515','#f2f2ee','#d4102a']);         // German Empire 1871-1918
 else if(c=='nazi'){fx.fillStyle='#3a3d42';fx.fillRect(x,y,w,h)}
 else if(c=='su'){fx.fillStyle='#c8102e';fx.fillRect(x,y,w,h);const u=Math.min(w,h),cx=x+u*.28,cy=y+u*.32;fx.fillStyle='#ffd21e';fx.strokeStyle='#ffd21e';
  fx.beginPath();for(let i=0;i<10;i++){const an=-Math.PI/2+i*Math.PI/5,rr=i%2?u*.035:u*.085;fx.lineTo(cx+Math.cos(an)*rr,cy-u*.12+Math.sin(an)*rr)}fx.closePath();fx.fill();
  fx.lineWidth=u*.035;fx.lineCap='round';fx.beginPath();fx.arc(cx,cy+u*.05,u*.11,Math.PI*.15,Math.PI*1.25);fx.stroke();
  fx.beginPath();fx.moveTo(cx-u*.09,cy+u*.15);fx.lineTo(cx+u*.07,cy-u*.02);fx.stroke();fx.lineWidth=u*.05;fx.beginPath();fx.moveTo(cx+u*.03,cy-u*.06);fx.lineTo(cx+u*.11,cy+u*.02);fx.stroke()}
 else if(c=='nm'){fx.fillStyle='#ffd700';fx.fillRect(x,y,w,h);const u=Math.min(w,h),cx=x+w/2,cy=y+h/2;fx.fillStyle='#bf0a30';fx.strokeStyle='#bf0a30';
  fx.beginPath();fx.arc(cx,cy,u*.12,0,7);fx.fill();fx.lineWidth=u*.03;for(let q=0;q<4;q++){const an=q*Math.PI/2;for(let k=-1.5;k<=1.5;k++){const ox=Math.cos(an+Math.PI/2)*k*u*.05,oy=Math.sin(an+Math.PI/2)*k*u*.05,l=Math.abs(k)<1?u*.34:u*.29;
   fx.beginPath();fx.moveTo(cx+Math.cos(an)*u*.16+ox,cy+Math.sin(an)*u*.16+oy);fx.lineTo(cx+Math.cos(an)*l+ox,cy+Math.sin(an)*l+oy);fx.stroke()}}}
 else if(c=='danzig'){fx.fillStyle='#d4102a';fx.fillRect(x,y,w,h);const u=Math.min(w,h);fx.fillStyle='#fff';for(const yy of [.42,.72]){const cx=x+w*.3,cy=y+h*yy,s2=u*.11,t2=u*.035;
   fx.save();fx.translate(cx,cy);fx.rotate(Math.PI/4);fx.fillRect(-s2,-t2,2*s2,2*t2);fx.fillRect(-t2,-s2,2*t2,2*s2);fx.restore()}
  fx.fillStyle='#ffd21e';fx.fillRect(x+w*.3-u*.1,y+h*.13,u*.2,u*.08)}
 else if(c=='us13'){for(let i=0;i<13;i++){fx.fillStyle=i%2?'#fff':'#B22234';fx.fillRect(x,y+h*i/13,w,h/13+1)}const cw=w*.42,ch=h*7/13,cx=x+cw/2,cy=y+ch/2,rr=Math.min(cw,ch)*.33;fx.fillStyle='#3C3B6E';fx.fillRect(x,y,cw,ch);fx.fillStyle='#fff';
  for(let i=0;i<13;i++){const an=-Math.PI/2+i*2*Math.PI/13;STAR(cx+Math.cos(an)*rr,cy+Math.sin(an)*rr,Math.min(cw,ch)*.07);fx.fill()}}   // 1777 flag: 13 stars in a ring
 else if(c=='ddr'){bands(['#151515','#dd0000','#ffce00']);const u=Math.min(w,h),cx=x+w/2,cy=y+h/2;fx.strokeStyle='#ffce00';fx.lineWidth=u*.05;fx.beginPath();fx.arc(cx,cy,u*.2,0,7);fx.stroke();
  fx.fillStyle='#dd0000';fx.beginPath();fx.arc(cx,cy,u*.17,0,7);fx.fill();fx.strokeStyle='#ffce00';fx.lineWidth=u*.035;fx.lineCap='round';fx.beginPath();fx.moveTo(cx-u*.08,cy+u*.08);fx.lineTo(cx,cy-u*.1);fx.lineTo(cx+u*.08,cy+u*.08);fx.stroke();
  fx.beginPath();fx.moveTo(cx-u*.1,cy-u*.06);fx.lineTo(cx+u*.1,cy-u*.06);fx.stroke()}   // East Germany: black-red-gold with a simplified emblem (hammer and compass in a ring)
 else{fx.restore();return _df3(c,x,y,w,h)}
 fx.restore()}}
Object.assign(DRAW,{
// flag chip: round flag badge (coin turn-in) + a name and a gold sub-line, in screen space (xy) or pinned over a place (lonlat + off)
fchip(s,T){const [a,b]=tw(s),L=life(T,a,b,.3,.35);if(!L)return;let x,y;if(s.lonlat){const p=proj(...s.lonlat,.3),[ox,oy]=s.off??[0,-110];x=p[0]+ox;y=p[1]+oy;
  if(s.pin!==false){fx.save();fx.globalAlpha=L.o;fx.fillStyle='#fff';fx.shadowColor='rgba(0,0,0,.6)';fx.shadowBlur=10;fx.beginPath();fx.arc(p[0],p[1],Math.max(.1,7*obk((T-a)/.3)),0,7);fx.fill();
   const ks=S5((T-a-.1)/.3);fx.strokeStyle='#fff';fx.lineWidth=2.5;fx.beginPath();fx.moveTo(p[0],p[1]);fx.lineTo(p[0]+(x-p[0])*ks,p[1]+(y+(s.r??40)+4-p[1])*ks);fx.stroke();fx.restore()}}
 else [x,y]=s.xy;const r=s.r??40,e=obk((T-a)/.45,1.8),turn=Math.max(.03,Math.abs(Math.cos((1-S5((T-a)/.5))*Math.PI/2)));
 fx.save();fx.globalAlpha=L.o;fx.translate(x,y);fx.scale(Math.max(.01,e)*turn,Math.max(.01,e));fx.shadowColor='rgba(0,0,0,.55)';fx.shadowBlur=16;fx.shadowOffsetY=4;fx.fillStyle='#fff';fx.beginPath();fx.arc(0,0,r+4,0,7);fx.fill();
 fx.shadowColor='transparent';fx.shadowOffsetY=0;fx.beginPath();fx.arc(0,0,r,0,7);fx.clip();badgeFlag(s.flag,r);fx.restore();
 if(s.text){const sz=s.size??50,ss2=s.ssize??38,al=s.align??'left',nx=al=='left'?x+r+20:al=='right'?x-r-20:x,ny=al=='center'?y+r+sz*.75:y-(s.sub?ss2*.45:0),k=clamp((T-a-.3)/.3);
  mtext(s.text,nx+(al=='center'?0:(1-k)*(al=='left'?-18:18)),ny,sz,{align:al,weight:900,alpha:L.o*k,ls:3});
  if(s.sub)mtext(s.sub,nx,ny+sz*.55+ss2*.5,ss2,{align:al,weight:800,color:'gold',alpha:L.o*clamp((T-(s.subAt??a+.55))/.3),ls:3})}},
// periodic-table tile (Poland: polonium). Pops in, number counts, light rim; xy is the tile centre
ptile(s,T){const [a,b]=tw(s),L=life(T,a,b,.4,.35);if(!L)return;const [x,y]=at(s),S0=s.size??240,e=obk((T-a)/.5,1.6);
 fx.save();fx.globalAlpha=L.o;fx.translate(x,y);fx.rotate((s.rot??-.04)*(1-S5((T-a)/.6)));fx.scale(Math.max(.01,e),Math.max(.01,e));
 fx.shadowColor='rgba(0,0,0,.6)';fx.shadowBlur=40;fx.shadowOffsetY=14;fx.fillStyle='#f4f1ea';fx.beginPath();fx.roundRect(-S0/2,-S0/2,S0,S0,S0*.06);fx.fill();fx.shadowColor='transparent';
 fx.strokeStyle=s.rim??'#d4102a';fx.lineWidth=S0*.035;fx.beginPath();fx.roundRect(-S0/2+S0*.05,-S0/2+S0*.05,S0*.9,S0*.9,S0*.04);fx.stroke();
 mtext(String(s.num??84),-S0*.33,-S0*.3,S0*.15,{align:'left',weight:800,color:'#222'});
 mtext(s.sym??'Po',0,-S0*.02,S0*.42,{weight:900,color:'#111'});
 mtext(s.name??'POLONIUM',0,S0*.3,S0*.115,{weight:800,color:s.rim??'#d4102a',ls:2});
 fx.restore();
 if(s.sub){const k=S5((T-a-.6)/.4);mtext(s.sub,x,y+S0/2+(s.ssize??40)*1.1,s.ssize??40,{weight:800,color:'gold',ls:3,alpha:L.o*k})}},
});

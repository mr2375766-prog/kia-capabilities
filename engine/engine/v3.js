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
pline(s,T){const [a,b]=tw(s),L=life(T,a,b,.01,s.fout??.4);if(!L)return;let path=lineOf(s);if(s.rev)path=[...path].reverse();const u=S5((T-a)/(s.draw??1.5));if(u<=0)return;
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
 fx.restore();if(s.label){const lx=(p[0]+q[0])/2,ly=Math.min(p[1],q[1])-(s.lift??70);mtext(s.countMove!=null?s.label.replace('{n}',Math.round(s.countMove*u)):cnt(s,s.label,TC),lx,ly,s.size??72,{color:'gold',alpha:L.o*clamp((T-a-.5)/.25),ls:3,glow:'rgba(255,170,0,.25)',gb:.25})}},
// archive photo card (PORTRAIT-02 family): white frame, slight tilt, slides in; caption under it
photo(s,T){const [a,b]=tw(s),L=life(T,a,b,.5,.4);if(!L)return;const img=PIMG[s.img],[x,y]=s.xy??[520,470],w=s.w??640,cr=s.crop??[0,0,1,1],sw=img.width*(cr[2]-cr[0]),sh=img.height*(cr[3]-cr[1]),h=w*sh/sw,e=S5((T-a)/.6),fr=12;
 fx.save();fx.globalAlpha=clamp((T-a)/.15)*L.o;fx.translate(x+(1-e)*(s.from??-140),y+(1-e)*30);fx.rotate((s.rot??-2.5)*Math.PI/180*(1+(1-e)));const sc=(1+.04*(T-a)/(b-a))*(1+.06*(1-e));fx.scale(sc,sc);
 fx.shadowColor='rgba(0,0,0,.6)';fx.shadowBlur=40;fx.shadowOffsetY=14;fx.fillStyle='#f2efe8';fx.fillRect(-w/2-fr,-h/2-fr,w+fr*2,h+fr*2+(s.caption?(s.csize??40)*1.7:0));fx.shadowColor='transparent';
 fx.filter=s.filter??'grayscale(1) contrast(1.08)';fx.drawImage(img,img.width*cr[0],img.height*cr[1],sw,sh,-w/2,-h/2,w,h);fx.filter='none';
 if(s.caption)mtext(s.caption,0,h/2+(s.csize??40)*.95,s.csize??40,{color:'#16181c',weight:800,shadow:'transparent',ls:3,alpha:clamp((T-a-.35)/.3)});fx.restore()},
});

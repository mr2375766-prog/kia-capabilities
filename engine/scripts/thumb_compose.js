// Thumbnail compositor: map still + cut-out + big text -> 1280x720 jpg. usage: THUMB_TMP=dir node thumb_compose.js spec.json (spec: list of {name,font,out,bg:{img,x,y,s},shade?,cut?,tags?,lines})
const {chromium}=require('playwright'),fs=require('fs'),path=require('path');
(async()=>{const S=JSON.parse(fs.readFileSync(process.argv[2]));const b=await chromium.launch();
for(const v of S){const p=await b.newPage({viewport:{width:1280,height:720},deviceScaleFactor:1});
 const url=f=>'file://'+f;
 const html=`<html><head><style>
 @font-face{font-family:M;src:url(${url(S[0].font)});font-weight:100 900}
 html,body{margin:0;width:1280px;height:720px;overflow:hidden;background:#000}
 .bg{position:absolute;left:0;top:0;width:1920px;height:1080px;transform-origin:0 0;transform:translate(${v.bg.x}px,${v.bg.y}px) scale(${v.bg.s*2/3});filter:saturate(${v.bg.sat??1.25}) contrast(${v.bg.con??1.1}) brightness(${v.bg.bri??1})}
 .shade{position:absolute;inset:0;background:${v.shade??'linear-gradient(90deg,rgba(2,5,14,.88) 0%,rgba(2,5,14,.55) 34%,rgba(2,5,14,0) 58%)'}}
 .vig{position:absolute;inset:0;background:radial-gradient(ellipse at 60% 50%,rgba(0,0,0,0) 55%,rgba(0,0,0,.45) 100%)}
 .t{position:absolute;font-family:M;font-weight:900;text-transform:uppercase;line-height:.95;letter-spacing:-1px;white-space:nowrap;
    paint-order:stroke fill;-webkit-text-stroke:14px rgba(0,0,0,.92);text-shadow:0 8px 0 rgba(0,0,0,.55),0 0 34px rgba(0,0,0,.85)}
 .y{color:#ffd21e}.w{color:#fff}.r{color:#ff2a3c}
 .cut{position:absolute;filter:drop-shadow(0 0 0 #fff) drop-shadow(6px 0 0 #fff) drop-shadow(-6px 0 0 #fff) drop-shadow(0 -6px 0 #fff) drop-shadow(0 0 28px rgba(0,0,0,.9))}
 .tag{position:absolute;font-family:M;font-weight:900;color:#fff;background:#e3121f;padding:4px 14px 2px;border-radius:6px;box-shadow:0 6px 18px rgba(0,0,0,.6)}
 </style></head><body>
 <img class="bg" src="${url(v.bg.img)}">
 <div class="shade"></div><div class="vig"></div>
 ${(v.cut||[]).map(c=>`<div style="position:absolute;left:${c.x}px;top:${c.y}px;width:${c.w}px;height:${c.h}px;overflow:hidden"><img class="cut" src="${url(c.img)}" style="position:absolute;left:${-c.cx*c.k}px;top:${-c.cy*c.k}px;width:${c.iw*c.k}px"></div>`).join('')}
 ${(v.tags||[]).map(g=>`<div class="tag" style="left:${g.x}px;top:${g.y}px;font-size:${g.size}px;transform:rotate(${g.rot??-3}deg)">${g.text}</div>`).join('')}
 ${v.lines.map((l,i)=>`<div class="t ${l.c}" id="l${i}" style="left:${l.x}px;top:${l.y}px;font-size:${l.size}px">${l.text}</div>`).join('')}
 </body></html>`;
 const hp=path.join(process.env.THUMB_TMP||require('os').tmpdir(),v.name+'.html');fs.writeFileSync(hp,html);
 await p.goto('file://'+hp);await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(300);
 const w=await p.evaluate(()=>[...document.querySelectorAll('.t')].map(e=>Math.round(e.getBoundingClientRect().right)));console.log(v.name,'text right edges',w.join(','));
 await p.screenshot({path:v.out,type:'jpeg',quality:93});await p.close()}
await b.close()})();

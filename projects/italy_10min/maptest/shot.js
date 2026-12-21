const {chromium}=require('playwright');const http=require('http'),fs=require('fs'),path=require('path');
const dir=__dirname;const srv=http.createServer((q,r)=>{const f=path.join(dir,decodeURIComponent(q.url.split('?')[0]));fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);r.end();return}
 const m={'.js':'text/javascript','.html':'text/html','.jpg':'image/jpeg','.json':'application/json','.ttf':'font/ttf'}[path.extname(f)]||'application/octet-stream';r.writeHead(200,{'Content-Type':m});r.end(d)})}).listen(0,async()=>{
 const port=srv.address().port;const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 for(const [shot,ts] of [['europe',[1.5]],['alaska',[0.3,2.2,3.6]]]){const p=await b.newPage({viewport:{width:1920,height:1080}});p.on('pageerror',e=>console.log('ERR',e.message));p.on('console',m=>m.type()==='error'&&console.log('con',m.text()));
  await p.goto(`http://localhost:${port}/index.html?shot=${shot}`);await p.waitForFunction('window.ready',null,{timeout:120000});
  for(const t of ts){await p.evaluate(t=>window.frame(t),t);
   // composite webgl + overlay
   const data=await p.evaluate(()=>{const c=document.createElement('canvas');c.width=1920;c.height=1080;const x=c.getContext('2d');x.drawImage(document.querySelector('canvas'),0,0);x.drawImage(document.querySelectorAll('canvas')[1],0,0);return c.toDataURL('image/png')});
   fs.writeFileSync(`${shot}_${t}.png`,Buffer.from(data.split(',')[1],'base64'));console.log('wrote',shot,t)}await p.close()}
 await b.close();srv.close()});

// node render.js outDir start end [fps]  -> JPEG frames. Serves the italy_10min folder.
const {chromium}=require('playwright');const http=require('http'),fs=require('fs'),path=require('path');
const [,,out,s0,s1,fpsA]=process.argv,fps=+fpsA||30;fs.mkdirSync(out,{recursive:true});const root=path.resolve(__dirname,'..');
const srv=http.createServer((q,r)=>{const f=path.join(root,decodeURIComponent(q.url.split('?')[0]));fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);r.end();return}
 const m={'.js':'text/javascript','.html':'text/html','.jpg':'image/jpeg','.png':'image/png','.json':'application/json','.ttf':'font/ttf'}[path.extname(f)]||'application/octet-stream';r.writeHead(200,{'Content-Type':m});r.end(d)})}).listen(0,async()=>{
 const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const p=await b.newPage({viewport:{width:1920,height:1080}});
 p.on('pageerror',e=>console.log('ERR',e.message));p.on('console',m=>m.type()==='error'&&console.log('con',m.text()));
 await p.goto(`http://localhost:${srv.address().port}/maptest/hook.html`);await p.waitForFunction('window.ready',null,{timeout:180000});
 for(let n=+s0;n<+s1;n++){const d=await p.evaluate(t=>{window.frame(t);return document.querySelector('canvas').toDataURL('image/jpeg',.92)},n/fps);fs.writeFileSync(`${out}/f${String(n).padStart(5,'0')}.jpg`,Buffer.from(d.split(',')[1],'base64'))}
 console.log('done',s0,s1);await b.close();srv.close()});

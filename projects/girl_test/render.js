const {chromium}=require('playwright');const fs=require('fs');const {spawn}=require('child_process');
(async()=>{const mode=process.argv[2];const T=JSON.parse(fs.readFileSync('timing.json'));
const b=await chromium.launch({args:['--no-sandbox']});const p=await b.newPage({viewport:{width:1920,height:1080}});
p.on('pageerror',e=>console.log('ERR',e.message));p.on('console',m=>{if(m.type()==='error')console.log('CON',m.text())});
await p.goto('file://'+process.cwd()+'/puppet.html');await p.evaluate(t=>window.setup(t),T);
if(mode==='stills'){const ts=process.argv.slice(3).map(Number);for(const t of ts){await p.evaluate(t=>window.frame(t),t);await p.locator('#c').screenshot({path:`st_${t.toFixed(2)}.jpg`,type:'jpeg',quality:88})}}
else{const N=Math.round((T[T.length-1][1]+.7)*30);const ff=spawn('ffmpeg',['-y','-loglevel','error','-f','image2pipe','-framerate','30','-vcodec','mjpeg','-i','-','-c:v','libx264','-preset','fast','-crf','16','-pix_fmt','yuv420p','v_silent.mp4']);
for(let i=0;i<N;i++){await p.evaluate(t=>window.frame(t),i/30);const buf=await p.locator('#c').screenshot({type:'jpeg',quality:93});if(!ff.stdin.write(buf))await new Promise(r=>ff.stdin.once('drain',r))}
ff.stdin.end();await new Promise(r=>ff.on('close',r))}
await b.close()})();

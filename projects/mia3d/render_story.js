// node render_story.js W START END OUT   |  node render_story.js W stills "t1,t2,.." prefix
const {chromium}=require('playwright');const {spawn}=require('child_process');
const W=+process.argv[2]||1280,A=process.argv[3],B=process.argv[4],OUT=process.argv[5]||'part.mp4';
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
  const p=await b.newPage({viewport:{width:W,height:Math.round(W*9/16)}});
  p.on('pageerror',e=>console.log('ERR',e.message));p.on('console',m=>{if(m.type()==='error')console.log('CON',m.text())});
  await p.goto('http://localhost:8124/'+(process.env.PAGE||'story.html')+((process.env.PAGE||'').includes('?')?'&':'?')+'w='+W);await p.waitForFunction('window.ready===true',{timeout:120000});
  if(A==='stills'){for(const t of B.split(',')){await p.evaluate(t=>window.frame(t),+t);await p.screenshot({path:`${OUT}_${t}.jpg`,type:'jpeg',quality:85});}await b.close();return;}
  if(A==='dur'){console.log(await p.evaluate('window.DUR'));await b.close();return;}
  const f0=Math.round(+A*30),f1=Math.round(+B*30);
  const ff=spawn('ffmpeg',['-y','-loglevel','error','-f','image2pipe','-framerate','30','-c:v','mjpeg','-i','-','-c:v','libx264','-crf','17','-pix_fmt','yuv420p',OUT],{stdio:['pipe','inherit','inherit']});
  const t0=Date.now();
  for(let i=f0;i<f1;i++){await p.evaluate(t=>window.frame(t),i/30);const buf=await p.screenshot({type:'jpeg',quality:93});
    if(!ff.stdin.write(buf))await new Promise(r=>ff.stdin.once('drain',r));if((i-f0)%150==0)console.log(OUT,'frame',i-f0,'/',f1-f0,((Date.now()-t0)/1000|0)+'s');}
  ff.stdin.end();await new Promise(r=>ff.on('close',r));await b.close();console.log('done',OUT,((Date.now()-t0)/1000|0)+'s');})();

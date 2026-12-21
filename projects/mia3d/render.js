const {chromium}=require('playwright');
const {spawn}=require('child_process');
const W=+process.argv[2]||1280, SEC=+process.argv[3]||10, OUT=process.argv[4]||'out.mp4', ONLY=process.argv[5];
(async()=>{
  const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
  const p=await b.newPage({viewport:{width:W,height:Math.round(W*9/16)}});
  p.on('pageerror',e=>console.log('ERR',e.message));p.on('console',m=>{if(m.type()==='error')console.log('CON',m.text())});
  const TM=require('fs').readFileSync('timing.json','utf8').trim();await p.goto('http://localhost:8124/index.html?w='+W+'&tm='+encodeURIComponent(TM));
  await p.waitForFunction('window.ready===true',{timeout:60000});
  const H=Math.round(W*9/16);
  if(ONLY){ // still frames
    for(const t of ONLY.split(',')){const t0=Date.now();await p.evaluate(t=>window.frame(t),+t);
      await p.screenshot({path:`still_${t}.jpg`,type:'jpeg',quality:90});console.log('still',t,Date.now()-t0,'ms');}
    await b.close();return;}
  const N=SEC*30;
  const ff=spawn('ffmpeg',['-y','-f','image2pipe','-framerate','30','-c:v','mjpeg','-i','-','-c:v','libx264','-crf','17','-pix_fmt','yuv420p',OUT],{stdio:['pipe','inherit','inherit']});
  const t0=Date.now();
  for(let i=0;i<N;i++){
    await p.evaluate(t=>window.frame(t),i/30);
    const buf=await p.screenshot({type:'jpeg',quality:93});
    if(!ff.stdin.write(buf))await new Promise(r=>ff.stdin.once('drain',r));
    if(i%30==0)console.log('frame',i,'/',N,((Date.now()-t0)/1000).toFixed(0)+'s');
  }
  ff.stdin.end();await new Promise(r=>ff.on('close',r));await b.close();
  console.log('done',((Date.now()-t0)/1000).toFixed(0)+'s');
})();

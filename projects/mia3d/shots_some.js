const {chromium}=require('playwright');
(async()=>{const [W,list,out,tl]=process.argv.slice(2);const br=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 const p=await br.newPage({viewport:{width:+W,height:Math.round(W*9/16)}});p.on('pageerror',e=>console.log('ERR',e.message));
 await p.goto(`http://localhost:8124/story4.html?w=${W}&tl=${tl||'timing4_est.json'}`);await p.waitForFunction('window.ready===true',{timeout:180000});
 for(const i of list.split(',').map(Number)){const t=await p.evaluate(i=>{const S=window.SH;const t1=i+1<S.length?S[i+1].t0:window.DUR;const t=S[i].t0*0.4+t1*0.6;window.frame(t);return t;},i);
  await p.screenshot({path:`${out}/x${String(i).padStart(3,'0')}.jpg`,type:'jpeg',quality:80});}
 const info=await p.evaluate(()=>{const v=new (window.V3||Object)();return 0;});await br.close();})();

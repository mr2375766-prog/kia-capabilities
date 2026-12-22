const {chromium}=require('playwright');
(async()=>{const br=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});const p=await br.newPage({viewport:{width:320,height:180}});p.on('pageerror',e=>console.log('ERR',e.message));
 await p.goto(`http://localhost:8124/story4.html?w=320&tl=${process.argv[2]||'timing4_est.json'}`);await p.waitForFunction('window.ready===true',{timeout:180000});
 const r=await p.evaluate(()=>window.SH.map((s,i)=>{const L=window.TLx;let li=0;while(li<L.length-1&&L[li+1].s<=s.t0+0.01)li++;return i+' '+s.t0.toFixed(1)+' L'+li+' '+s.room+' '+(s.cam&&s.cam.type||'fn');}));console.log(r.join('\n'));await br.close();})();

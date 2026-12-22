// render the middle frame of shots [a,b) into a contact sheet folder; prints page errors
const {chromium}=require('playwright');
(async()=>{const [W,a,b,out,tl]=process.argv.slice(2);const br=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 const p=await br.newPage({viewport:{width:+W,height:Math.round(W*9/16)}});p.on('pageerror',e=>console.log('ERR',e.message));p.on('console',m=>{if(m.type()==='error')console.log('CON',m.text());});
 await p.goto(`http://localhost:8124/story4.html?w=${W}&tl=${tl||'timing4_est.json'}`);await p.waitForFunction('window.ready===true',{timeout:180000});
 const ts=await p.evaluate(([a,b])=>{const S=window.SH;const r=[];for(let i=+a;i<Math.min(+b,S.length);i++){const t1=i+1<S.length?S[i+1].t0:window.DUR;r.push([i,(S[i].t0*0.4+t1*0.6)]);}return r;},[a,b]);
 for(const [i,t] of ts){await p.evaluate(t=>window.frame(t),t);await p.screenshot({path:`${out}/s${String(i).padStart(3,'0')}.jpg`,type:'jpeg',quality:80});}
 console.log('shots',ts.length);await br.close();})();

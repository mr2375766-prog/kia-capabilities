const {chromium}=require('playwright');
(async()=>{const [out,opt]=process.argv.slice(2);const br=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 const p=await br.newPage({viewport:{width:1280,height:720}});p.on('pageerror',e=>console.log('ERR',e.message));
 await p.goto(`http://localhost:8124/story4.html?w=1280&tl=timing4_est.json`);await p.waitForFunction('window.ready===true',{timeout:180000});
 const r=await p.evaluate(o=>window.thumb(JSON.parse(o||'{}')),opt);console.log(JSON.stringify(r));
 await p.screenshot({path:out,type:'png'});await br.close();})();

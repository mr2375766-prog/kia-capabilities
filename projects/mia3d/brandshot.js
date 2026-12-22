const {chromium}=require('playwright');
(async()=>{const br=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 const p=await br.newPage({viewport:{width:1920,height:1080}});p.on('pageerror',e=>console.log('ERR',e.message));
 await p.goto('http://localhost:8124/brand4.html?w=1920');await p.waitForFunction('window.ready===true',{timeout:240000});
 for(const n of ['logo','banner']){await p.evaluate(n=>window.brand(n),n);await p.screenshot({path:`brand/v2_${n}_raw.png`});console.log(n);}
 await br.close();})();

const {chromium}=require('playwright');(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});const p=await b.newPage();
p.on('console',m=>{if(!m.text().includes('GL Driver'))console.log(m.text())});p.on('pageerror',e=>console.log('ERR',e.message));
await p.goto('http://localhost:8124/'+(process.argv[2]||"studio_test.html?w=640"));await p.waitForFunction('window.ready===true',{timeout:120000});await b.close()})();

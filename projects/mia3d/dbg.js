const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const p=await b.newPage({viewport:{width:640,height:360}});p.on('pageerror',e=>console.log('ERR',e.message));
await p.goto('http://localhost:8124/index.html?w=640');await p.waitForFunction('window.ready===true');
for(const t of process.argv.slice(2)){console.log(t,JSON.stringify(await p.evaluate(t=>{window.frame(t);return window.dbg},+t)));}
await b.close();})();

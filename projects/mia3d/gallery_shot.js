const {chromium}=require('playwright');const fs=require('fs');
(async()=>{const [dir,out,max]=process.argv.slice(2);let fl=fs.readdirSync(dir).filter(f=>f.endsWith('.glb')||f.endsWith('.gltf')).sort();
 const step=Math.max(1,Math.ceil(fl.length/(+max||64)));fl=fl.filter((_,i)=>i%step==0).slice(0,+max||64);
 const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});const p=await b.newPage({viewport:{width:1600,height:1800}});
 p.on('console',m=>console.log(m.text()));await p.goto('http://localhost:8124/gallery.html');await p.waitForFunction('window.ready');
 await p.evaluate(f=>window.sheet(f),fl.map(f=>dir+'/'+f));await p.locator('#c').screenshot({path:out});fs.writeFileSync(out+'.txt',fl.join('\n'));await b.close()})();

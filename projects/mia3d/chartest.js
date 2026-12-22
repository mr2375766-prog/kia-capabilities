const {chromium}=require('playwright');(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const p=await b.newPage({viewport:{width:1600,height:900}});p.on('pageerror',e=>console.log('ERR',e.message));p.on('console',m=>console.log('CON',m.text()));
await p.goto('http://localhost:8124/chartest.html');await p.waitForFunction('window.ready===true',{timeout:60000});
const out=process.argv[2];await p.evaluate(()=>shot('line'));await p.screenshot({path:out+'_line.jpg',quality:85,type:'jpeg'});
const F=[['mia','open','sm'],['mia','half','flat'],['mia','panic','grin','sweat'],['mia','worried','wavy'],['mia','sad','frown','tear1'],['mia','happy','big'],['mia','squint','small'],['mia','wide','o'],['jess','open','open2'],['tara','happy','big'],['grant','half','flat'],['mom','open','sm']];
for(let i=0;i<F.length;i++){await p.evaluate(a=>shot('face',a),F[i]);await p.screenshot({path:`${out}_f${String(i).padStart(2,'0')}.jpg`,quality:85,type:'jpeg'});}
await b.close();})();

// renders stills of each room of home.js with free cameras: node tour.js
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const p=await b.newPage({viewport:{width:960,height:540}});p.on('pageerror',e=>console.log('ERR',e.message));
await p.goto('http://localhost:8124/index.html?w=960');await p.waitForFunction('window.ready===true',{timeout:60000});
const shots=JSON.parse(process.argv[2]);
for(const [name,room,pos,look,fov] of shots){await p.evaluate(([room,pos,look,fov])=>window.peek(room,pos,look,fov),[room,pos,look,fov]);await p.screenshot({path:`tour_${name}.jpg`,type:'jpeg',quality:85});console.log(name);}
await b.close();})();

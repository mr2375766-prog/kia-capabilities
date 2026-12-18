// dump projected outlines (1920x1080 px) of zones at time T: node projdump.js T OUT.json name...
const {chromium}=require('playwright'),fs=require('fs'),path=require('path');
(async()=>{const dir=process.cwd(),[T,out,...names]=process.argv.slice(2);
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const p=await b.newPage({viewport:{width:1920,height:1080}});
const types={html:'text/html',js:'text/javascript',json:'application/json',jpg:'image/jpeg',png:'image/png',ttf:'font/ttf',woff2:'font/woff2'};
await p.route('http://l/**',r=>{const f=path.join(dir,new URL(r.request().url()).pathname);fs.existsSync(f)?r.fulfill({body:fs.readFileSync(f),contentType:types[f.split('.').pop()]}):r.fulfill({status:404,body:''})});
await p.goto('http://l/index.html');for(let i=0;!(await p.evaluate('!!window.ready'));i++)await p.waitForTimeout(100);
const z=await p.evaluate(([T,n])=>window.projZones(+T,n),[T,names]);const o={};names.forEach((n,i)=>o[n]=z[i]);fs.writeFileSync(out,JSON.stringify(o));await b.close()})();

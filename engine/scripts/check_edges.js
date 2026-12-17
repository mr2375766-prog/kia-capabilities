// QA: list the times where the camera would show the edge of the map region.
// usage (inside a build folder):  node check_edges.js [STEP=0.2] [MARGIN_DEG=0.3]
const {chromium}=require('playwright'),fs=require('fs'),path=require('path');
(async()=>{const dir=process.cwd(),step=+(process.argv[2]??.2),mg=+(process.argv[3]??.3),P=JSON.parse(fs.readFileSync('project.json'));
const [L0,L1]=P.region.lon,[B0,B1]=P.region.lat,dur=P.duration??P.cam2?.end??620;
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p=await b.newPage({viewport:{width:1920,height:1080}});
const types={html:'text/html',js:'text/javascript',json:'application/json',jpg:'image/jpeg',png:'image/png',ttf:'font/ttf',woff2:'font/woff2'};
await p.route('http://l/**',r=>{const f=path.join(dir,new URL(r.request().url()).pathname);fs.existsSync(f)?r.fulfill({body:fs.readFileSync(f),contentType:types[f.split('.').pop()]}):r.fulfill({status:404,body:''})});
await p.goto('http://l/index.html');
for(let i=0;!(await p.evaluate('!!window.ready'));i++){if(i>1800){console.log('scene did not start');process.exit(1)}await p.waitForTimeout(100)}
const ts=[];for(let t=0;t<=dur;t+=step)ts.push(+t.toFixed(2));
const res=await p.evaluate(ts=>ts.map(t=>[t,window.camFootprint(t)]),ts);
let bad=[];for(const [t,c] of res){if(!c)continue;const w=[];c.forEach((q,i)=>{if(!q){w.push('horizon@'+i);return}
 if(q[0]<L0+mg)w.push('W'+q[0].toFixed(1));if(q[0]>L1-mg)w.push('E'+q[0].toFixed(1));if(q[1]<B0+mg)w.push('S'+q[1].toFixed(1));if(q[1]>B1-mg)w.push('N'+q[1].toFixed(1))});
 if(w.length)bad.push(t.toFixed(2)+' '+[...new Set(w)].join(','))}
console.log(bad.length?bad.join('\n'):'no edges visible');await b.close()})();

// usage (run inside a project build folder):
//   node render.js test 0.2 1.5 8.9      -> test_00.20.jpg ...  (ALWAYS test stills before a full render)
//   node render.js seg 0 150             -> seg_00000.mp4 (frames 0..149)
const {chromium}=require('playwright'),fs=require('fs'),{spawn}=require('child_process'),path=require('path');
(async()=>{const dir=process.cwd(),b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p=await b.newPage({viewport:{width:1920,height:1080}});let failed=null;
p.on('pageerror',e=>{failed=e.message;console.log('PAGE ERROR',e.message)});p.on('console',m=>m.type()=='error'&&console.log(m.text()));
const types={html:'text/html',js:'text/javascript',json:'application/json',jpg:'image/jpeg',png:'image/png',ttf:'font/ttf',woff2:'font/woff2'};
await p.route('http://l/**',r=>{const f=path.join(dir,new URL(r.request().url()).pathname);fs.existsSync(f)?r.fulfill({body:fs.readFileSync(f),contentType:types[f.split('.').pop()]}):r.fulfill({status:404,body:''})});
await p.goto('http://l/index.html');
for(let i=0;!(await p.evaluate('!!window.ready'));i++){if(failed||i>1800){console.log('scene did not start');process.exit(1)}await p.waitForTimeout(100)}
const fps=JSON.parse(fs.readFileSync('project.json')).fps||30,cdp=await p.context().newCDPSession(p);
const shot=async t=>{await p.evaluate(t=>window.frame(t),t);return Buffer.from((await cdp.send('Page.captureScreenshot',{format:'jpeg',quality:94})).data,'base64')};
if(process.argv[2]=='clean')await p.evaluate('window.noText=true');
if(process.argv[2]=='test'||process.argv[2]=='clean'){for(const t of process.argv.slice(3).map(Number))fs.writeFileSync(`${process.argv[2]}_${t.toFixed(2).padStart(5,'0')}.jpg`,await shot(t));}
else{const a=+process.argv[3],z=+process.argv[4],out=`seg_${String(a).padStart(5,'0')}.mp4`;
 const f=spawn('ffmpeg',['-y','-v','error','-f','image2pipe','-c:v','mjpeg','-framerate',String(fps),'-i','-','-c:v','libx264','-crf','18','-preset','veryfast','-pix_fmt','yuv420p',out+'.tmp.mp4'],{stdio:['pipe','inherit','inherit']});
 for(let n=a;n<z;n++){if(!f.stdin.write(await shot(n/fps)))await new Promise(r=>f.stdin.once('drain',r))}
 f.stdin.end();await new Promise(r=>f.on('close',r));fs.renameSync(out+'.tmp.mp4',out);console.log(out,'done')}
await b.close()})();

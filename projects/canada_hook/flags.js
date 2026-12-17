const {chromium}=require('playwright'),fs=require('fs');
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:1200,height:900}});
for(const c of process.argv.slice(3)){const svg=fs.readFileSync(`${process.argv[2]}/flags/flags/4x3/${c}.svg`).toString('base64');
await p.setContent(`<style>body{margin:0}img{width:1200px;height:900px;display:block}</style><img src="data:image/svg+xml;base64,${svg}">`);
await p.waitForFunction('document.images[0].complete');await p.screenshot({path:`flags/${c}.png`})}await b.close()})();

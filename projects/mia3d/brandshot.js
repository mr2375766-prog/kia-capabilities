const {chromium}=require('playwright');
(async()=>{const br=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 const p=await br.newPage({viewport:{width:+(process.env.BW||1920),height:Math.round((process.env.BW||1920)*9/16)}});p.on('pageerror',e=>console.log('ERR',e.message));
 await p.goto('http://localhost:8124/brand4.html?w='+(process.env.BW||1920)+'');await p.waitForFunction('window.ready===true',{timeout:240000});
 for(const n of (process.env.SHOTS||'logo,banner').split(',')){await p.evaluate(n=>window.brand(n),n);await p.screenshot({path:`brand/v2_${n}_raw.png`});console.log(n);}
 await br.close();})();

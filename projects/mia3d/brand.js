// renders raw character art for the channel logo, banner and thumbnail
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const p=await b.newPage({viewport:{width:1920,height:1080}});p.on('pageerror',e=>console.log('ERR',e.message));
await p.goto('http://localhost:8124/story.html?w=1920');await p.waitForFunction('window.ready===true',{timeout:180000});
const shots={
 logo:`portrait({bg:'#b99cf2',chars:[[CH.mia,0,0,0,'happy']],p:[0,2.02,2.3],l:[0,1.98,0],fov:30})`,
 thumb:`portrait({bg:'#ff9fc4',chars:[[CH.mia,0.55,0,-0.25,'shock']],arms:()=>{CH.mia.armL.rotation.set(-2.3,0,-0.6);CH.mia.armL.el.rotation.set(-1.6,0,0);CH.mia.armR.rotation.set(-2.3,0,0.6);CH.mia.armR.el.rotation.set(-1.6,0,0);},p:[0,1.85,3.2],l:[0,1.85,0],fov:34})`,
 banner:`portrait({bg:'#c9b3f0',chars:[[CH.mia,-0.55,0,0.15,'happy'],[CH.mom,0.55,0.05,-0.15,'laugh'],[CH.cat,1.35,0.4,-0.4,'smug']],arms:()=>{CH.mia.armL.rotation.set(-0.3,0,-2.5);CH.mia.armL.el.rotation.set(-0.6,0,0);},p:[0,1.45,6.2],l:[0,1.35,0],fov:30})`,
};
for(const [n,js] of Object.entries(shots)){await p.evaluate(js);await p.screenshot({path:`brand/${n}_raw.png`});console.log(n);}
await b.close();})();

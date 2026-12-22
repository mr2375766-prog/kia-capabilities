// Studio set builder: loads CC0 glTF assets (Kenney, Quaternius) and converts them to the toon look of our characters.
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
export function initSets({THREE,toon,S}){
  const L=new GLTFLoader(),cache={};
  const KIT={f:'lib3d/kenney/furniture-kit/',food:'lib3d/kenney/food-kit/',sub:'lib3d/kenney/city-kit-suburban/',com:'lib3d/kenney/city-kit-commercial/',
    road:'lib3d/kenney/city-kit-roads/',car:'lib3d/kenney/car-kit/',nat:'lib3d/kenney/nature-kit/',hol:'lib3d/kenney/holiday-kit/',shop:'lib3d/kenney/mini-shop/',
    bld:'lib3d/kenney/building-kit/',mod:'lib3d/kenney/modular-buildings/',urb:'lib3d/kenney/retro-urban-kit/',surv:'lib3d/kenney/survival-kit/',vil:'lib3d/quat_village/glTF/'};
  const path=n=>{const [k,f]=n.split(':');return KIT[k]+f+(f.includes('.')?'':'.glb');};
  async function load(n){if(!cache[n])cache[n]=L.loadAsync(path(n)).then(g=>{g.scene.traverse(o=>{if(o.isMesh){
      const ms=Array.isArray(o.material)?o.material:[o.material];
      const tm=ms.map(m=>{const t=toon('#ffffff');if(m.color)t.color.copy(m.color);if(m.map){t.map=m.map;}if(m.transparent){t.transparent=true;t.opacity=m.opacity;}t.side=m.side;t.userData.base=t.color.clone();return t;});
      o.material=Array.isArray(o.material)?tm:tm[0];o.castShadow=true;o.receiveShadow=true;}});return g.scene;});
    return (await cache[n]).clone(true);}
  // place(name,[x,y,z],rotY,scale,{tint:{matIndex|'all':color}, h:targetHeight})
  async function place(n,p=[0,0,0],ry=0,sc=1,o={}){const g=await load(n);g.position.set(...p);g.rotation.y=ry;
    if(o.h){const b=new THREE.Box3().setFromObject(g);sc=o.h/Math.max(1e-4,b.max.y-b.min.y);}
    g.scale.setScalar(sc);if(o.sx)g.scale.x*=o.sx;
    if(o.tint){g.traverse(m=>{if(m.isMesh){const ar=Array.isArray(m.material)?m.material:[m.material];
      m.material=Array.isArray(m.material)?ar.map(x=>x.clone()):ar[0].clone();const a2=Array.isArray(m.material)?m.material:[m.material];
      a2.forEach(x=>{const key=x.userData.base?.getHexString();const c=o.tint[key]||o.tint.all;if(c)x.color.set(c);});}});}
    (o.parent||S).add(g);return g;}
  async function many(list,parent){return Promise.all(list.map(a=>place(a[0],a[1],a[2]||0,a[3]||1,Object.assign({parent},a[4]||{}))));}
  return {load,place,many,KIT};
}

// REDRAWN 3D test: low-poly toon RED tells the story on a full-screen relief map, then a 3D cartoon diorama.
import * as THREE from './three.module.js';
const VO = await (await fetch('vo.json')).json();
const CHILE = await (await fetch('chile.json')).json();
const W = 1920, H = 1080;
const R = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
R.setSize(W, H); R.setPixelRatio(1); document.body.prepend(R.domElement);
R.outputColorSpace = THREE.SRGBColorSpace; R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap;
const ov = document.createElement('canvas'); ov.width = W; ov.height = H; ov.style.cssText = 'position:absolute;left:0;top:0';
document.body.append(ov); const g2 = ov.getContext('2d');
const font = new FontFace('Anton', 'url(anton.woff2)'); await font.load(); document.fonts.add(font);

// ---------- helpers ----------
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const ss = x => { x = cl(x); return x * x * (3 - 2 * x); };
const lerp = (a, b, k) => a + (b - a) * k;
const seg = k => VO.seg.find(s => s.k === k);
const lipAt = t => VO.lip[Math.min(VO.lip.length - 1, Math.max(0, Math.round(t * VO.fps)))] || 0;
const grad = (() => { const d = new Uint8Array([90, 170, 255]); const t = new THREE.DataTexture(d, 3, 1, THREE.RedFormat); t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return t; })();
const toon = c => new THREE.MeshToonMaterial({ color: c, gradientMap: grad });
const INK = new THREE.MeshBasicMaterial({ color: 0x15100c, side: THREE.BackSide });
// part with ink outline (inverted hull)
function part(geo, color, outline = .035) {
  const m = new THREE.Mesh(geo, toon(color)); m.castShadow = true;
  if (outline) { const o = new THREE.Mesh(geo, INK); o.scale.setScalar(1 + outline / Math.max(.05, geo.boundingSphere?.radius || (geo.computeBoundingSphere(), geo.boundingSphere.radius))); m.add(o); }
  return m;
}
const ico = (r, d = 1) => { const g = new THREE.IcosahedronGeometry(r, d); g.computeBoundingSphere(); return g; };
const cyl = (a, b, h, s = 7) => { const g = new THREE.CylinderGeometry(a, b, h, s); g.computeBoundingSphere(); return g; };
const box = (x, y, z) => { const g = new THREE.BoxGeometry(x, y, z); g.computeBoundingSphere(); return g; };

// ---------- character factory (one rig for every cast member) ----------
// o: {skin, body, legs, hat:'beret'|'morion'|'band', hatCol, glasses, beard, cape, prop:'marker'|'flag'|'spear', poncho}
function makeChar(o) {
  const C = new THREE.Group(), root = new THREE.Group(); C.add(root);
  const hips = new THREE.Group(); hips.position.y = .95; root.add(hips);
  const torso = part(cyl(.30, .36, .62, 8), o.body); torso.position.y = .33; hips.add(torso);
  if (o.poncho) { const p = part(cyl(.18, .55, .5, 8), o.poncho, .03); p.position.y = .4; hips.add(p);
    const band = part(cyl(.505, .53, .08, 8), o.poncho2, 0); band.position.y = .25; hips.add(band); }
  if (o.armor) { const a = part(ico(.33, 1), o.armor, .02); a.scale.set(1, 1.05, .8); a.position.set(0, .42, .04); hips.add(a); }
  if (o.scarf) { const s = part(new THREE.TorusGeometry(.2, .07, 6, 10), o.scarf, .02); s.rotation.x = Math.PI / 2; s.position.y = .66; hips.add(s); }
  const neck = new THREE.Group(); neck.position.y = .72; hips.add(neck);
  const head = new THREE.Group(); head.position.y = .3; neck.add(head);
  const skull = part(ico(.32, 2), o.skin); head.add(skull);
  const nose = part(ico(.07, 1), o.nose || o.skin, .015); nose.position.set(0, -.02, .32); head.add(nose);
  const eyes = [];
  for (const sx of [-1, 1]) {
    const w = new THREE.Mesh(ico(.075, 1), new THREE.MeshBasicMaterial({ color: 0xffffff })); w.position.set(sx * .12, .07, .27); w.scale.z = .5; head.add(w);
    const p = new THREE.Mesh(ico(.04, 1), new THREE.MeshBasicMaterial({ color: 0x111111 })); p.position.set(0, 0, .06); w.add(p); eyes.push(w);
    const brow = new THREE.Mesh(box(.12, .025, .02), new THREE.MeshBasicMaterial({ color: 0x2a1a10 })); brow.position.set(sx * .12, .17, .29); head.add(brow); eyes.push(brow);
    if (o.glasses) { const r = new THREE.Mesh(new THREE.TorusGeometry(.095, .016, 5, 14), new THREE.MeshBasicMaterial({ color: 0x1a1a1a })); r.position.set(sx * .12, .07, .31); head.add(r); }
  }
  const mouth = new THREE.Mesh(ico(.07, 1), new THREE.MeshBasicMaterial({ color: 0x4a1414 })); mouth.position.set(0, -.13, .285); mouth.scale.set(1.1, .25, .4); head.add(mouth);
  if (o.beard) { const b = part(ico(.2, 1), o.beard, .02); b.scale.set(1.1, .9, .7); b.position.set(0, -.22, .14); head.add(b);
    const m2 = part(box(.22, .05, .06), o.beard, .01); m2.position.set(0, -.07, .3); head.add(m2); }
  if (o.hair) { const h = part(ico(.33, 1), o.hair, .02); h.scale.set(1, .7, 1); h.position.set(0, .1, -.06); head.add(h); }
  if (o.hat === 'beret') { const h = part(cyl(.36, .33, .12, 12), o.hatCol, .03); h.position.set(.04, .27, 0); h.rotation.z = -.22; head.add(h);
    const nub = part(ico(.04, 0), o.hatCol, 0); nub.position.set(.06, .35, 0); head.add(nub); }
  if (o.hat === 'morion') { const h = part(ico(.36, 1), o.hatCol, .03); h.scale.set(1, .75, 1.1); h.position.y = .17; head.add(h);
    const brim = part(cyl(.5, .5, .04, 12), o.hatCol, .02); brim.scale.z = .65; brim.position.y = .1; head.add(brim);
    const crest = part(box(.04, .2, .5), o.hatCol, .015); crest.position.y = .38; head.add(crest); }
  if (o.hat === 'band') { const h = part(new THREE.TorusGeometry(.31, .05, 6, 14), o.hatCol, .015); h.rotation.x = Math.PI / 2; h.position.y = .12; head.add(h); }
  if (o.cape) { const c = part(box(.62, .8, .05), o.cape, .02); c.position.set(0, .2, -.32); c.rotation.x = .12; hips.add(c); }
  // arms: shoulder -> elbow -> hand
  const arm = sx => {
    const sh = new THREE.Group(); sh.position.set(sx * .38, .58, 0); hips.add(sh);
    const up = part(cyl(.085, .075, .38, 6), o.sleeve || o.body, .02); up.position.y = -.19; sh.add(up);
    const el = new THREE.Group(); el.position.y = -.38; sh.add(el);
    const lo = part(cyl(.075, .065, .34, 6), o.sleeve || o.body, .02); lo.position.y = -.17; el.add(lo);
    const hand = part(ico(.1, 1), o.glove || o.skin, .02); hand.position.y = -.38; el.add(hand);
    return { sh, el, hand };
  };
  const L = arm(-1), Rr = arm(1);
  if (o.prop === 'marker') { const m = new THREE.Group(); const b = part(cyl(.07, .07, .9, 8), 0xd62f2a, .02); m.add(b);
    const cap = part(cyl(.072, .072, .2, 8), 0xf2efe6, .015); cap.position.y = -.4; m.add(cap);
    const tip = part(cyl(.02, .06, .12, 8), 0x8a1010, .01); tip.position.y = .51; m.add(tip);
    m.position.set(0, -.05, .05); m.rotation.x = Math.PI / 2; Rr.hand.add(m); }
  if (o.prop === 'flag') { const f = new THREE.Group(); const pole = part(cyl(.025, .025, 2.2, 6), 0x6b4a2a, .01); pole.position.y = .7; f.add(pole);
    const cv = document.createElement('canvas'); cv.width = 128; cv.height = 96; const x = cv.getContext('2d'); x.fillStyle = '#f4efe2'; x.fillRect(0, 0, 128, 96);
    x.strokeStyle = '#b3201c'; x.lineWidth = 14; x.lineCap = 'round'; x.beginPath(); x.moveTo(14, 10); x.lineTo(114, 86); x.moveTo(114, 10); x.lineTo(14, 86); x.stroke();
    const cloth = new THREE.Mesh(new THREE.PlaneGeometry(.9, .65, 8, 1), new THREE.MeshToonMaterial({ map: new THREE.CanvasTexture(cv), gradientMap: grad, side: THREE.DoubleSide }));
    cloth.position.set(.46, 1.45, 0); f.add(cloth); f.userData.cloth = cloth; f.position.set(0, -.05, .05); Rr.hand.add(f); C.userData.flag = cloth; }
  if (o.prop === 'spear') { const s = new THREE.Group(); const sh = part(cyl(.025, .025, 2.6, 6), 0x9b7a4a, .01); s.add(sh);
    const tip = part(new THREE.ConeGeometry(.06, .25, 5), 0xc9ccd2, .01); tip.position.y = 1.4; s.add(tip); s.position.set(0, -.05, .05); Rr.hand.add(s); }
  const leg = sx => { const hp = new THREE.Group(); hp.position.set(sx * .16, 0, 0); hips.add(hp);
    const th = part(cyl(.11, .1, .5, 6), o.legs, .02); th.position.y = -.25; hp.add(th);
    const kn = new THREE.Group(); kn.position.y = -.48; hp.add(kn);
    const sn = part(cyl(.1, .09, .42, 6), o.legs, .02); sn.position.y = -.21; kn.add(sn);
    const ft = part(box(.17, .1, .3), o.shoe || 0x2b2018, .015); ft.position.set(0, -.44, .07); kn.add(ft); return { hp, kn }; };
  const LL = leg(-1), RL = leg(1);
  C.rig = { root, hips, torso, neck, head, eyes, mouth, L, R: Rr, LL, RL };
  C.traverse(m => { if (m.isMesh) m.castShadow = true; });
  return C;
}

// pose library: [shoulder x, shoulder z, elbow x] per arm. +z on the right arm raises it sideways (mirrored on left).
const POSES = {
  idle:   { R: [0, .18, -.15], L: [0, .18, -.15] },
  wave:   { R: [0, 2.5, -.2], L: [0, .2, -.2] },
  point:  { R: [-1.45, .35, -.05], L: [.1, .25, -.3] },
  wide:   { R: [0, 1.45, -.05], L: [0, 1.45, -.05] },
  narrow: { R: [-1.3, -.12, -.25], L: [-1.3, -.12, -.25] },
  shrug:  { R: [-.2, .95, -1.9], L: [-.2, .95, -1.9] },
  present:{ R: [-.9, 1.05, -.2], L: [0, .2, -.3] },
  halt:   { R: [-1.6, .2, -1.2], L: [-.2, .3, -.3] },
  spear:  { R: [-.25, .25, -1.0], L: [-.3, .25, -.6] },
  raise:  { R: [-.4, 2.6, -.1], L: [-.5, .5, -.6] },
};
function setPose(C, a, b, k) {
  const r = C.rig, A = POSES[a], B = POSES[b];
  for (const s of ['R', 'L']) { const m = s === 'R' ? 1 : -1, arm = r[s];
    arm.sh.rotation.x = lerp(A[s][0], B[s][0], k); arm.sh.rotation.z = m * lerp(A[s][1], B[s][1], k); arm.el.rotation.x = lerp(A[s][2], B[s][2], k); }
}
// poses over time: [[t, pose], ...] -> blend 0.35 s into each new pose
function poseAt(C, keys, t) {
  let i = 0; while (i + 1 < keys.length && keys[i + 1][0] <= t) i++;
  const cur = keys[i], prev = keys[Math.max(0, i - 1)];
  setPose(C, prev[1], cur[1], i === 0 ? 1 : ss((t - cur[0]) / .35));
}
function face(C, t, talk, seed = 0) {
  const r = C.rig, l = talk ? lipAt(t) : 0;
  r.mouth.scale.y = .2 + l * 1.1; r.mouth.scale.x = 1.1 - l * .25;
  r.head.rotation.x = -.04 + l * .08 * Math.sin(t * 7 + seed); r.head.rotation.z = .05 * Math.sin(t * 1.3 + seed);
  const blink = ((t + seed) % 3.4) < .12 ? .1 : 1; r.eyes.forEach((e, i) => { if (i % 2 === 0) e.scale.y = blink; });
  r.hips.position.y = .95 + .015 * Math.sin(t * 2.2 + seed) + (talk ? l * .02 : 0);
}
function walk(C, t, speed = 1, amp = 1) {
  const r = C.rig, p = t * 6 * speed;
  r.LL.hp.rotation.x = .55 * amp * Math.sin(p); r.RL.hp.rotation.x = -.55 * amp * Math.sin(p);
  r.LL.kn.rotation.x = .6 * amp * Math.max(0, -Math.sin(p)); r.RL.kn.rotation.x = .6 * amp * Math.max(0, Math.sin(p));
  r.hips.position.y += .05 * amp * Math.abs(Math.cos(p));
}
function stand(C) { const r = C.rig; for (const l of [r.LL, r.RL]) { l.hp.rotation.x = 0; l.kn.rotation.x = 0; } }

// ---------- world A: the relief map (whole screen is earth; plane is far larger than any view) ----------
const L0 = -140, L1 = -5, B0 = -85, B1 = 15, KX = 1;   // 1 unit = 1 degree (x = lon+71, z = -(lat+36))
const X = lon => lon + 71, Z = lat => -(lat + 36);
const loader = new THREE.TextureLoader();
const [gtex, htex] = await Promise.all(['ground.jpg', 'height.png'].map(f => loader.loadAsync(f)));
gtex.colorSpace = THREE.SRGBColorSpace; gtex.anisotropy = 8;
const hc = document.createElement('canvas'); hc.width = htex.image.width; hc.height = htex.image.height;
const hx = hc.getContext('2d'); hx.drawImage(htex.image, 0, 0); const hd = hx.getImageData(0, 0, hc.width, hc.height).data;
const hAt = (lon, lat) => { const u = cl((lon - L0) / (L1 - L0)), v = cl((B1 - lat) / (B1 - B0));
  const i = (Math.round(v * (hc.height - 1)) * hc.width + Math.round(u * (hc.width - 1))) * 4; return hd[i] / 255; };
const ELEV = 2.2;
const SA = new THREE.Scene(); SA.background = new THREE.Color(0x0b1a2c);
{ const gw = L1 - L0, gh = B1 - B0, g = new THREE.PlaneGeometry(gw, gh, 675, 500); g.rotateX(-Math.PI / 2);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const lon = p.getX(i) + (L0 + L1) / 2, lat = -p.getZ(i) + (B0 + B1) / 2; p.setY(i, hAt(lon, lat) * ELEV); }
  g.computeVertexNormals(); g.translate(X((L0 + L1) / 2), 0, Z((B0 + B1) / 2));
  const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ map: gtex, roughness: .95 })); m.receiveShadow = true; SA.add(m); }
SA.add(new THREE.HemisphereLight(0xdfe9ff, 0x2a2010, 1.1));
const sunA = new THREE.DirectionalLight(0xfff1dc, 2.2); sunA.position.set(-30, 40, 25); sunA.castShadow = true;
sunA.shadow.mapSize.set(2048, 2048); Object.assign(sunA.shadow.camera, { left: -12, right: 12, top: 12, bottom: -12, near: 1, far: 120 }); SA.add(sunA); SA.add(sunA.target);

// Chile outline: glowing red ribbon drawn progressively
const outline = (() => { const ring = CHILE[0], pts = ring.map(([lon, lat]) => new THREE.Vector3(X(lon), hAt(lon, lat) * ELEV + .06, Z(lat)));
  const g = new THREE.BufferGeometry().setFromPoints(pts); const mat = new THREE.LineBasicMaterial({ color: 0xff2a2a, transparent: true });
  const line = new THREE.Line(g, mat); SA.add(line);
  // thick version: tube for the glow
  const curve = new THREE.CatmullRomCurve3(pts.filter((_, i) => i % 3 === 0), true);
  const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 1800, .07, 5, true), new THREE.MeshBasicMaterial({ color: 0xff2a2a, transparent: true, opacity: .95 }));
  SA.add(tube); const fill = []; return { line, tube, n: 1800 * 5 * 6, pts }; })();
const REDA = makeChar({ skin: 0xf3c6a0, body: 0x1f3b63, legs: 0x3a2c22, hat: 'beret', hatCol: 0xd62f2a, hair: 0x5a3a22, glasses: true, prop: 'marker', scarf: 0xd62f2a, nose: 0xeab08a });
REDA.scale.setScalar(2.4); REDA.position.set(X(-80), hAt(-80, -33) * ELEV, Z(-33)); SA.add(REDA);
sunA.target.position.copy(REDA.position);

// ---------- world B: 3D cartoon diorama (Biobío, 1540s) ----------
const SB = new THREE.Scene();
{ const sky = new THREE.Mesh(new THREE.SphereGeometry(400, 24, 12), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false,
    vertexShader: 'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: 'varying vec3 p;void main(){float h=normalize(p).y;gl_FragColor=vec4(mix(vec3(1.,.83,.62),vec3(.36,.62,.9),smoothstep(-.02,.35,h)),1.);}' }));
  SB.add(sky); }
SB.fog = new THREE.Fog(0xf2d7b0, 40, 160);
SB.add(new THREE.HemisphereLight(0xfff4e0, 0x6a5a40, 1.3));
const sunB = new THREE.DirectionalLight(0xffe2b8, 2.4); sunB.position.set(-20, 30, 18); sunB.castShadow = true; sunB.shadow.mapSize.set(2048, 2048);
Object.assign(sunB.shadow.camera, { left: -20, right: 20, top: 20, bottom: -20, near: 1, far: 100 }); SB.add(sunB);
const noise = (x, z) => Math.sin(x * .21) * Math.cos(z * .17) * 1.2 + Math.sin(x * .07 + z * .05) * 2 + Math.sin(x * .5 + z * .43) * .25;
const RIVER_Z = -6;
const groundH = (x, z) => { const d = Math.abs(z - RIVER_Z), r = d < 2.2 ? -.6 * (1 - d / 2.2) : 0; return (Math.abs(x) < 25 && Math.abs(z) < 25 ? .25 : 1) * noise(x, z) * .35 + r; };
{ const g = new THREE.PlaneGeometry(300, 300, 150, 150); g.rotateX(-Math.PI / 2); const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); p.setY(i, groundH(x, z) + (z < -45 ? Math.pow((-z - 45) / 20, 2) * 2 : 0)); }
  const g2 = g.toNonIndexed(); g2.computeVertexNormals();
  const col = [], pp = g2.attributes.position, c = new THREE.Color();
  for (let i = 0; i < pp.count; i += 3) { const y = (pp.getY(i) + pp.getY(i + 1) + pp.getY(i + 2)) / 3, z = (pp.getZ(i) + pp.getZ(i + 1) + pp.getZ(i + 2)) / 3;
    const k = (Math.sin(i * 12.9898) * 43758.5453 % 1 + 1) % 1; c.setHSL(.25 + k * .04, .45, .36 + k * .06 + y * .02); for (let j = 0; j < 3; j++) col.push(c.r, c.g, c.b); }
  g2.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  const m = new THREE.Mesh(g2, new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true })); m.receiveShadow = true; SB.add(m);
  const water = new THREE.Mesh(new THREE.PlaneGeometry(300, 3.6), new THREE.MeshPhongMaterial({ color: 0x3b8fd0, shininess: 80, transparent: true, opacity: .92 }));
  water.rotation.x = -Math.PI / 2; water.position.set(0, -.12, RIVER_Z); SB.add(water); SB.userData.water = water;
  // Andes on the horizon (east is +x; camera looks south, so the Andes stand on the left)
  for (let i = 0; i < 26; i++) { const h = 14 + (i * 7.3 % 9) * 2.4, x = -70 - (i * 13.7 % 30), z = -110 + i * 9;
    const mt = new THREE.Mesh(new THREE.ConeGeometry(h * .7, h, 5), new THREE.MeshLambertMaterial({ color: 0x7a7f8f, flatShading: true })); mt.position.set(x, h / 2 - 2, z); SB.add(mt);
    const cap = new THREE.Mesh(new THREE.ConeGeometry(h * .7 * .32, h * .32, 5), new THREE.MeshLambertMaterial({ color: 0xf6f8fb, flatShading: true })); cap.position.set(x, h - 2 - h * .16 + .02, z); SB.add(cap); }
  for (let i = 0; i < 90; i++) { const x = ((i * 37.1) % 120) - 60, z = ((i * 53.7) % 110) - 70; if (x > -6 && x < 20 && z > -14 && z < 24) continue; if (Math.abs(z - RIVER_Z) < 3) continue;
    const t = new THREE.Group(); const tr = part(cyl(.12, .16, .9, 5), 0x6b4a2a, .02); tr.position.y = .45; t.add(tr);
    const cr = part(new THREE.ConeGeometry(.9 + (i % 3) * .2, 2.2, 6), [0x2f6b3a, 0x3c7d3f, 0x2a5c34][i % 3], .03); cr.position.y = 1.9; t.add(cr);
    t.position.set(x, groundH(x, z), z); t.scale.setScalar(.8 + (i % 5) * .12); SB.add(t); }
}
const VAL = makeChar({ skin: 0xf0c4a0, body: 0x7a2420, legs: 0x3d3a44, armor: 0xb8bec8, hat: 'morion', hatCol: 0xc4cad3, beard: 0x3b2518, prop: 'flag', cape: 0x8e1f1a, sleeve: 0x7a2420, shoe: 0x2b2018 });
const SOLD = [0, 1, 2].map(i => makeChar({ skin: 0xe9bc96, body: 0x5a4a3a, legs: 0x3d3a44, armor: 0xa8aeb8, hat: 'morion', hatCol: 0xb4bac3, beard: i === 1 ? 0x2a1a10 : null, prop: 'spear', sleeve: 0x5a4a3a }));
const MAP = [0, 1, 2, 3, 4, 5].map(i => makeChar({ skin: 0xc58c62, body: 0x2c2a3a, legs: 0x2c2a3a, poncho: [0x3d4a7a, 0x6a3a2e, 0x3d4a7a, 0x2e5f5a, 0x6a3a2e, 0x4a3d6a][i], poncho2: 0xb8322a, hat: 'band', hatCol: 0xc0392b, hair: 0x15110f, prop: 'spear', shoe: 0x3a2a1c }));
[VAL, ...SOLD, ...MAP].forEach(c => SB.add(c));
const REDB = makeChar({ skin: 0xf3c6a0, body: 0x1f3b63, legs: 0x3a2c22, hat: 'beret', hatCol: 0xd62f2a, hair: 0x5a3a22, glasses: true, prop: 'marker', scarf: 0xd62f2a, nose: 0xeab08a });
SB.add(REDB);

// ---------- camera paths ----------
const cam = new THREE.PerspectiveCamera(34, 16 / 9, .1, 900);
const V = (x, y, z) => new THREE.Vector3(x, y, z);
function camPath(keys, t) { let i = 0; while (i + 1 < keys.length && keys[i + 1][0] <= t) i++;
  const a = keys[i], b = keys[Math.min(i + 1, keys.length - 1)], k = b === a ? 0 : ss((t - a[0]) / (b[0] - a[0]));
  cam.position.lerpVectors(a[1], b[1], k); const look = a[2].clone().lerp(b[2], k); cam.lookAt(look); cam.fov = lerp(a[3] || 34, b[3] || 34, k); cam.updateProjectionMatrix(); }
const S = { hello: seg('hello'), long: seg('long'), thin: seg('thin'), shrug: seg('shrug'), march: seg('march'), block: seg('block') };
const CUT = S.march.t - .15;           // hard cut to the diorama on "The answer starts..."
const rp = REDA.position;
const CAM_A = [
  [0, V(rp.x + 6, rp.y + 11, rp.z + 10), V(rp.x + 1.5, rp.y + 3.4, rp.z), 34],
  [S.hello.e, V(rp.x + 5.5, rp.y + 10.5, rp.z + 9), V(rp.x + 2.5, rp.y + 3.2, rp.z), 34],
  [S.long.t + .2, V(X(-71), 50, Z(-37) + 16), V(X(-71), 0, Z(-37) - 1), 34],
  [S.thin.t + .6, V(X(-71), 46, Z(-37) + 14), V(X(-71), 0, Z(-37) - 1), 34],
  [S.thin.t + 1.6, V(X(-70.5), 9, Z(-33) + 7.5), V(X(-70.8), 0, Z(-33)), 34],
  [S.shrug.t - .1, V(X(-70.5), 9, Z(-33) + 7.5), V(X(-70.8), 0, Z(-33)), 34],
  [S.shrug.t + .7, V(rp.x + 4.5, rp.y + 9.5, rp.z + 8), V(rp.x + 1, rp.y + 3.6, rp.z), 34],
  [CUT, V(rp.x + 4, rp.y + 9, rp.z + 7), V(rp.x + .8, rp.y + 3.8, rp.z), 34],
];
const CAM_B = [
  [CUT, V(14, 6, 16), V(0, 1.4, 6), 36],
  [S.block.t, V(13, 5.5, 8), V(0, 1.3, -1), 36],
  [S.block.t + 1.4, V(11, 4.6, 4), V(0, 1.3, -3.5), 36],
  [VO.dur + 1, V(10.5, 4.4, 3.5), V(0, 1.3, -4), 36],
];

// ---------- 2D overlay: labels with dark outline, measuring arrows ----------
function label(txt, x, y, size, a, col = '#fff') { if (a <= 0) return; g2.save(); g2.globalAlpha = cl(a); g2.font = `${size}px Anton`; g2.textAlign = 'center'; g2.textBaseline = 'middle';
  g2.lineJoin = 'round'; g2.lineWidth = size * .18; g2.strokeStyle = '#120d0a'; g2.strokeText(txt, x, y); g2.fillStyle = col; g2.fillText(txt, x, y); g2.restore(); }
const scr = v => { const p = v.clone().project(cam); return [(p.x + 1) / 2 * W, (1 - p.y) / 2 * H]; };
function arrow(a, b, k, col) { const [x0, y0] = a, [x1, y1] = b; const xe = lerp(x0, x1, k), ye = lerp(y0, y1, k);
  g2.save(); g2.lineCap = 'round'; for (const [w, c] of [[14, '#120d0a'], [7, col]]) { g2.strokeStyle = c; g2.lineWidth = w; g2.beginPath(); g2.moveTo(x0, y0); g2.lineTo(xe, ye); g2.stroke();
    const ang = Math.atan2(ye - y0, xe - x0); for (const [px, py, s] of [[xe, ye, 1], [x0, y0, -1]]) { g2.beginPath(); g2.moveTo(px, py);
      g2.lineTo(px - s * 26 * Math.cos(ang - .5), py - s * 26 * Math.sin(ang - .5)); g2.moveTo(px, py); g2.lineTo(px - s * 26 * Math.cos(ang + .5), py - s * 26 * Math.sin(ang + .5)); g2.stroke(); } }
  g2.restore(); }

// ---------- frame ----------
window.frame = t => {
  g2.clearRect(0, 0, W, H);
  if (t < CUT) {
    camPath(CAM_A, t);
    // RED: storyteller on the map; turns toward Chile when he points
    const toChile = t > S.hello.e - .2 && t < S.shrug.t + .3;
    REDA.rotation.y = lerp(REDA.rotation.y, toChile ? .9 : .35, 1); // set directly (deterministic)
    REDA.rotation.y = toChile ? lerp(.35, 1.0, ss((t - (S.hello.e - .2)) / .5)) * (1 - ss((t - S.shrug.t) / .5)) + .35 * ss((t - S.shrug.t) / .5) : .35;
    poseAt(REDA, [[0, 'idle'], [S.hello.t - .1, 'wave'], [S.hello.e - .1, 'point'], [S.long.t + .3, 'wide'], [S.thin.t + .4, 'narrow'], [S.shrug.t + .2, 'shrug'], [S.shrug.e - .3, 'idle']], t);
    if (t > S.hello.t && t < S.hello.e) REDA.rig.R.el.rotation.z = .5 * Math.sin(t * 14);
    else REDA.rig.R.el.rotation.z = 0;
    face(REDA, t, true); stand(REDA);
    // outline grows from north to south while "long" is said, then stays
    const k = ss((t - S.long.t + .1) / (S.long.e - S.long.t + .4));
    outline.tube.geometry.setDrawRange(0, Math.floor(outline.tube.geometry.index.count * k / 3) * 3);
    outline.line.visible = false; outline.tube.material.opacity = .95;
    R.render(SA, cam);
    // labels
    const n = scr(V(X(-69.5), 0, Z(-18))), s = scr(V(X(-68.5), 0, Z(-55.5)));
    const aLen = ss((t - S.long.t - .8) / .4) * (1 - ss((t - S.thin.t - .9) / .3));
    if (aLen > 0) { const ax = Math.max(n[0], s[0]) + 90; arrow([ax, n[1]], [ax, s[1]], aLen, '#ff3b30'); label('4,270 KM', ax + 120, (n[1] + s[1]) / 2, 78, aLen); }
    const aWid = ss((t - S.thin.t - 1.7) / .4) * (1 - ss((t - S.shrug.t + .2) / .3));
    if (aWid > 0) { const a = scr(V(X(-71.6), hAt(-71.6, -33) * ELEV + .2, Z(-33))), b = scr(V(X(-70), hAt(-70, -33) * ELEV + .2, Z(-33)));
      arrow(a, b, aWid, '#ffd23f'); label('~177 KM WIDE', (a[0] + b[0]) / 2 + 40, Math.min(a[1], b[1]) - 110, 74, aWid); }
    const aT = ss((t - .2) / .3) * (1 - ss((t - S.long.t) / .3)); const c = scr(V(X(-70), 0, Z(-26)));
    label('CHILE', c[0] + 160, c[1], 92, aT, '#ff3b30');
    const q = ss((t - S.shrug.t - .3) / .3); if (q > 0) label('A COUNTRY SHAPED LIKE A RIBBON?', W / 2, H - 120, 70, q);
  } else {
    const tb = t - CUT;
    SB.userData.water.position.x = (tb * .6) % 3;
    // Valdivia + soldiers march south (toward -z) until the Mapuche rise, then stop
    const stopT = S.block.t + .3 - CUT; const mt = Math.min(tb, stopT), slow = 1 - ss((tb - stopT) / .5);
    const z0 = 12 - mt * 1.25 - (tb > stopT ? (1 - Math.exp(-(tb - stopT) * 2)) * .3 : 0);
    VAL.position.set(0, groundH(0, z0), z0);
    { const k = ss((tb - (S.block.t - CUT) + .2) / 1.4); cam.position.set(lerp(11, 19, k), lerp(4.4, 7, k), lerp(z0 + 1, -1.5, k)); cam.lookAt(0, 1.1, lerp(z0 - 3.5, -1.8, k)); cam.fov = lerp(38, 44, k); cam.updateProjectionMatrix(); }
    VAL.rotation.y = Math.PI; face(VAL, t, false, 1);
    poseAt(VAL, [[0, 'raise'], [stopT + CUT, 'halt']], t); stand(VAL); walk(VAL, tb, 1, slow);
    if (VAL.userData.flag) { const p = VAL.userData.flag.geometry.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i) + .45; p.setZ(i, Math.sin(x * 5 - t * 6) * .07 * x); } p.needsUpdate = true; }
    SOLD.forEach((s, i) => { const zz = z0 + 2.2 + i * 1.3, xx = (i - 1) * 1.1; s.position.set(xx, groundH(xx, zz), zz); s.rotation.y = Math.PI;
      face(s, t, false, i * 2); poseAt(s, [[0, 'spear']], t); stand(s); walk(s, tb + i * .3, 1, slow); });
    // Mapuche warriors rise from behind the river bank on "refused"
    MAP.forEach((m, i) => { const rise = ss((tb - (S.block.t - CUT) - .25 - i * .12) / .45); const xx = (i - 2.5) * 1.6, zz = RIVER_Z - 3 - (i % 2) * .8;
      m.position.set(xx, groundH(xx, zz) - 2.4 * (1 - rise), zz); m.rotation.y = 0; face(m, t, false, i * 3);
      poseAt(m, [[0, 'spear'], [S.block.t + .8 + i * .1, 'raise'], [S.block.t + 1.6 + i * .1, 'spear']], t); stand(m); });
    // RED stands at the side of the diorama and presents it to the viewer
    const rz = z0 + .6; REDB.position.set(3.2, groundH(3.2, rz), rz); REDB.rotation.y = 1.1; stand(REDB); if (tb < S.block.t - CUT) walk(REDB, tb, 1, slow);
    poseAt(REDB, [[0, 'present'], [S.block.t + .2, 'point'], [S.block.e, 'shrug']], t); face(REDB, t, true, 5);
    R.render(SB, cam);
    label('1541', 170, 110, 96, ss(tb / .4), '#ffd23f');
    const rv = scr(V(2, 0, RIVER_Z)); label('BIOBÍO RIVER', rv[0], rv[1] + 70, 60, ss((tb - (S.block.t - CUT) - 1) / .4) * .95);
  }
};
window.ready = true;

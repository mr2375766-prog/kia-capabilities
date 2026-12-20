"""Build engine/scene.js from engine/scene_base.js (v1) plus engine/v2.js and switch the frame loop to the v2 compositor.

Run once after editing v2.js:  python3 engine/scripts/patch_v2.py
scene.js keeps a marked block (// >>> v2 ... // <<< v2) so the script can be re-run.
"""
import os, re
here = os.path.dirname(os.path.abspath(__file__))
eng = os.path.join(here, '..', 'engine')
src = open(os.path.join(eng, 'scene_base.js')).read()   # v1 engine; scene.js is generated, do not edit it by hand
v2 = open(os.path.join(eng, 'v2.js')).read()
v3 = open(os.path.join(eng, 'v3.js')).read()   # style guide v2 presets
v4 = open(os.path.join(eng, 'v4.js')).read()   # look 3: glossy fills, cracks, neon names, odometer, donut, Ken Burns, silhouettes, scrawl
v5 = open(os.path.join(eng, 'v5.js')).read()   # cartoon layer: RED mascot, toon rig, skits, tpin
# v3 goes before the motion-blur section of v2 (that section reads P.scenes types, the draw functions must exist first)
mb = '// ---------- motion blur'
assert mb in v2
v2 = v2.replace(mb, v3 + '\n' + v4 + '\n' + v5 + '\n' + mb, 1)

# 1. (re)insert the v2 block before the blur/frame section
src = re.sub(r'// >>> v2\n.*?// <<< v2\n', '', src, flags=re.S)
anchor = "const blurK=one('blur');"
assert anchor in src
src = src.replace(anchor, '// >>> v2\n' + v2 + '\n// <<< v2\n' + anchor, 1)

# 2. flags drawn in map-plane coordinates (they tilt and turn with the map)
A="mb.forEach(b=>flagCover(s.flag,b,T));if(s.to&&T>s.to.t){fx.globalAlpha=out*al*ss((T-s.to.t)/.5);mb.forEach(b=>flagCover(s.to.flag,b,T))}"
if A in src:
    src = src.replace(A, "const FL=f=>s.screen?mb.forEach(b=>flagCover(f,b,T)):(s.sep?s.names.forEach(n=>flagLL(f,[n],T,s.full)):flagLL(f,s.names,T,s.full));FL(s.flag);if(s.to&&T>s.to.t){fx.globalAlpha=out*al*ss((T-s.to.t)/.5);FL(s.to.flag)}")
else:
    assert 'const FL=f=>' in src

# 3. new frame loop
start = src.index('window.frame=T=>{')
end = src.index('R.render(S,cam);};', start) + len('R.render(S,cam);};')
old = src[start:end]
body = old[len('window.frame=T=>{'):-len('R.render(S,cam);};')]
cam_old = re.search(r" const K=P\.camera.*?cam\.updateMatrixWorld\(\);\n", body, re.S).group(0)
body = body.replace(cam_old, " if(camAt)setCam(camAt(T));else{" + cam_old.strip() + "}\n")
body = re.sub(r" if\(blurK\)\{.*?\n", "", body)
notext = '"pin"]'
body = body.replace(notext, '"pin","title","nslam","rtag","count","pills","leader","lower3","maptext","stamp","measure"]')
new = ("const VIG=(()=>{const c=document.createElement('canvas');c.width=1920;c.height=1080;const g=c.getContext('2d'),q=g.createRadialGradient(960,540,250,960,540,1150);"
       "q.addColorStop(0,'rgba(0,0,0,0)');q.addColorStop(.55,'rgba(0,0,0,0)');q.addColorStop(1,'rgba(0,0,0,.45)');g.fillStyle=q;g.fillRect(0,0,1920,1080);return c})();\n"
       "function renderAt(T,gl=true){" + body + " if(gl){if(globeOn(T)){globeCam(T);R.render(GS,gcam)}else R.render(S,cam)}}\n"
       "const BASEC=document.createElement('canvas');BASEC.width=1920;BASEC.height=1080;const BASE=BASEC.getContext('2d');\n"
       "const blurAt=(t,bk)=>{let bl=0;if(blurK)for(const [a,b,px] of blurK.spans)bl=Math.max(bl,px*Math.sin(Math.PI*clamp((t-a)/(b-a))));return bl+bk*7};\n"
       "const mapTo=(t,bk)=>{const bl=blurAt(t,bk),gf=gradeFX(t);BASE.fillStyle='#000';BASE.fillRect(0,0,1920,1080);BASE.filter=bl>.2||bk>0||gf?`blur(${bl.toFixed(1)}px) brightness(${(1-.4*bk).toFixed(3)}) ${gf}`:'none';BASE.drawImage(R.domElement,0,0);BASE.filter='none';BASE.drawImage(VIG,0,0)};\n"
       "// camera nearly still: draw the 3D map once and motion-blur only the overlays (much faster in software GL)\n"
       "window.frame=T=>{TC=T;const mN=mapSamplesAt(T),n=Math.max(mN,fxSamplesAt(T)),bk=bgFX(T),shared=mN==1;\n"
       " if(shared){renderAt(T,true);mapTo(T,bk)}\n"
       " for(let k=0;k<n;k++){const t=n>1?T+(k/(n-1)-.5)*SH:T;if(!shared){renderAt(t,true);mapTo(t,bk)}else if(n>1)renderAt(t,false);\n"
       "  TMP.drawImage(BASEC,0,0);TMP.drawImage(fxc,0,0);OUT.globalAlpha=1/(k+1);OUT.drawImage(TMPC,0,0)}\n"
       " OUT.globalAlpha=1;window.lastSamples=n;window.lastMapSamples=mN};")
src = src[:start] + new + src[end:]

# 4. fonts
src = src.replace("await document.fonts.load('800 40px M');await document.fonts.load('40px B');",
                  "await document.fonts.load('800 40px M');await document.fonts.load('900 40px M');await document.fonts.load('40px B');await document.fonts.load('40px I','home');await document.fonts.load('40px A');await document.fonts.load('700 40px H');")
open(os.path.join(eng, 'scene.js'), 'w').write(src)
print('patched scene.js', len(src))

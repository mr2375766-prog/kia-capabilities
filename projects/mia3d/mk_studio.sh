python3 - <<'P'
import os;os.chdir('/home/user/kia-capabilities/projects/mia3d')
h=open('story4_head.html').read();b=open('story4_body.js').read()
pre=h[:h.index('const TL=await')].replace("import {buildHome} from './home.js';","import {initSets} from './sets.js';")
post=h[h.index('// ---------- post:'):]+'\n'+b.split('const A=initAnim')[0]
open('studio_test.html','w').write(pre+post+open(os.environ.get('SB','studio_street.js')).read())
P

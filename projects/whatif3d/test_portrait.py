import sys;sys.path.insert(0,'/home/user/kia-capabilities/projects/whatif3d')
from wi_core import *;import wi_char as W
sc=reset();sky();sun((55,0,-30),3.2)
area((-2,-4,3),(0,0,1.4),4,300,'#ffe8d0');area((3,-2,2.5),(0,0,1.4),3,120,'#d8e4ff')
fl=rbox((12,12,0.1),(0,0,-0.05),0.01);fl.data.materials.append(mat('floor','#cfd8e6',0.8))
mia=W.make('mia');W.rest(mia);W.idle(mia,0.3);mia['root'].rotation_euler.z=0.25
W.R(mia['shR'],-0.3,0.25,0);W.R(mia['elR'],-1.2,0,0)
W.set_face(mia,'open','smile','up',lk=(0.2,0.1))
camera((0.7,-6.2,1.5),(0,0,1.15),42)
render('/tmp/claude-0/s/039555878654/scratchpad/bl5/mia_p.png')

import sys;sys.path.insert(0,'.')
from wi_core import *;import wi_char as W
sc=reset();mia=W.make('mia');f=mia['facecap']
uv=f.data.uv_layers.active.data;us=[l.uv[0] for l in uv];vs=[l.uv[1] for l in uv]
print('UV',min(us),max(us),min(vs),max(vs),len(f.data.vertices),f.data.uv_layers.keys())
im=bpy.data.materials[f['mat']].node_tree.nodes[f['tex']].image;print('IMG',im.name,im.size[:],im.colorspace_settings.name)

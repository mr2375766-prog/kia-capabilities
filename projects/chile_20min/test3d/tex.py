# crop color + height for the test terrain: lon -115..-25, lat -72..5
import sys,os,numpy as np
from PIL import Image,ImageFilter,ImageEnhance;Image.MAX_IMAGE_PIXELS=None
L0,L1,B0,B1=-140,-5,-85,15
def crop(f,size):
    im=Image.open(f);W,H=im.size
    box=((L0+180)/360*W,(90-B1)/180*H,(L1+180)/360*W,(90-B0)/180*H)
    return im.crop(tuple(int(round(v)) for v in box)).resize(size,Image.LANCZOS)
bm='/root/mapsrc/bm/bm_jun.png'
src=bm if os.path.exists(bm) else '/root/mapsrc/three/examples/textures/planets/earth_day_4096.jpg'
c=crop(src,(8192,6068)).convert('RGB')
c=ImageEnhance.Color(c).enhance(1.12);c=ImageEnhance.Contrast(c).enhance(1.05)
c.save('ground.jpg',quality=92)
h=crop('/root/mapsrc/globe/example/img/earth-topology.png',(768,569)).filter(ImageFilter.GaussianBlur(1.2))
h.save('height.png');print('src',src)

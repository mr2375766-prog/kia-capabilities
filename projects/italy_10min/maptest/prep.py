# Crop NASA Blue Marble (topo+bathy, public domain) into a low-res world texture and regional patches (lon may exceed 180).
import sys,json,numpy as np
from PIL import Image
Image.MAX_IMAGE_PIXELS=None
bm=Image.open('/root/mapsrc/bm/bm_jun.png').convert('RGB'); W,H=bm.size
def crop(l0,l1,b0,b1,size):
    # l1>180 wraps over the antimeridian
    y0,y1=int((90-b1)/180*H),int((90-b0)/180*H)
    def part(a,b): return bm.crop((int((a+180)/360*W),y0,int((b+180)/360*W),y1))
    if l1<=180: im=part(l0,l1)
    else:
        a,b=part(l0,180),part(-180,l1-360); im=Image.new('RGB',(a.width+b.width,a.height)); im.paste(a,(0,0)); im.paste(b,(a.width,0))
    return im.resize(size,Image.LANCZOS)
pass
R={'europe':(-115,125,-8,88),'bering':(115,265,26,88),'italy':(-5,30,32,52)}
for k,(l0,l1,b0,b1) in R.items():
    w=8192; h=int(w*(b1-b0)/(l1-l0)); h=min(h,8192)
    crop(l0,l1,b0,b1,(w,h)).save(f'{k}.jpg',quality=93); print(k,w,h)

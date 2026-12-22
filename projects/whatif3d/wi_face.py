# Face decal drawn in 2D (PIL) and projected on the front of the head; expressions change by redrawing.
from PIL import Image, ImageDraw
import numpy as np, bpy, math
S=1024
EYES={'open':0.12,'calm':0.32,'half':0.45,'tired':0.55,'closed':1.0,'wide':0.0,'happy':-1,'squint':0.5}
def draw(e='open',m='smile',brow='neutral',iris='#6b4aa8',skin='#f6d7c3',lk=(0,0),blush=0.5,tear=False):
    im=Image.new('RGBA',(S,S),(0,0,0,0));d=ImageDraw.Draw(im);INK=(43,29,78,255)
    sk=tuple(int(skin[i:i+2],16) for i in (1,3,5))+(255,)
    cx,cy=S/2,S*0.50;ex=150;ew,eh=92,118
    lid=EYES.get(e,0.12)
    for side in (-1,1):
        x=cx+side*ex;y=cy
        if lid<0:  # happy closed arcs
            d.arc([x-ew,y-eh*0.5,x+ew,y+eh*0.9],200,340,fill=INK,width=22);continue
        if lid>=1:
            d.line([x-ew*0.9,y+10,x+ew*0.9,y+10],fill=INK,width=20);continue
        d.ellipse([x-ew,y-eh,x+ew,y+eh],fill=(255,255,255,255),outline=INK,width=14)
        ix,iy=x+lk[0]*40,y+lk[1]*40+10;ir=70
        ic=tuple(int(iris[i:i+2],16) for i in (1,3,5))+(255,)
        d.ellipse([ix-ir,iy-ir*1.12,ix+ir,iy+ir*1.12],fill=ic)
        d.ellipse([ix-38,iy-44,ix+38,iy+44],fill=(30,18,50,255))
        d.ellipse([ix-34,iy-56,ix-6,iy-28],fill=(255,255,255,255));d.ellipse([ix+18,iy+18,ix+32,iy+32],fill=(255,255,255,230))
        # re-clip to the eye white: paint outside the eye ellipse transparent is complex; instead redraw ring
        mask=Image.new('L',(S,S),0);ImageDraw.Draw(mask).ellipse([x-ew+6,y-eh+6,x+ew-6,y+eh-6],fill=255)
        if lid>0:
            ly=y-eh+lid*2*eh
            lm=Image.new('L',(S,S),0);ImageDraw.Draw(lm).rectangle([x-ew-20,y-eh-20,x+ew+20,ly],fill=255)
            lm=Image.fromarray((np.array(lm)&np.array(mask)).astype(np.uint8))
            im.paste(Image.new('RGBA',(S,S),sk),(0,0),lm)
            # lid line clipped to eye
            ll=Image.new('L',(S,S),0);ImageDraw.Draw(ll).rectangle([x-ew,ly-9,x+ew,ly+9],fill=255)
            ll=Image.fromarray((np.array(ll)&np.array(mask)).astype(np.uint8));im.paste(Image.new('RGBA',(S,S),INK),(0,0),ll)
        d=ImageDraw.Draw(im)
        d.ellipse([x-ew,y-eh,x+ew,y+eh],outline=INK,width=14)
        # lashes
        for k in (0,1):
            a=math.radians(-150+k*22) if side<0 else math.radians(-30-k*22)
            px,py=x+math.cos(a)*ew*1.0,y+math.sin(a)*eh*0.98+ (lid*eh*0.0)
            d.line([px,py,px+math.cos(a)*26,py+math.sin(a)*26],fill=INK,width=12)
    # brows
    by=cy-eh-48
    for side in (-1,1):
        x=cx+side*ex;tilt={'neutral':0,'up':-18,'worried':28,'angry':-30,'sad':30}.get(brow,0)
        y1=by+(tilt if side<0 else 0)*0+(-tilt*0.5 if brow in('worried','sad') else 0);
        inner=by+(tilt*side*-1 if brow in('angry',) else (-tilt if brow in('worried','sad') else tilt))
        outer=by
        xi,xo=x-side*60,x+side*70
        d.line([xi,inner,x,by-12,xo,outer+6],fill=INK,width=18,joint='curve')
    # mouth
    my=cy+eh+95
    if m=='smile':d.arc([cx-70,my-60,cx+70,my+30],20,160,fill=INK,width=16)
    elif m=='grin':
        d.chord([cx-90,my-50,cx+90,my+70],0,180,fill=(120,40,60,255),outline=INK,width=14);d.rectangle([cx-70,my+8,cx+70,my+22],fill=(255,255,255,255))
    elif m=='open':d.ellipse([cx-42,my-30,cx+42,my+50],fill=(120,40,60,255),outline=INK,width=14)
    elif m=='o':d.ellipse([cx-26,my-20,cx+26,my+30],fill=(120,40,60,255),outline=INK,width=12)
    elif m=='frown':d.arc([cx-60,my+10,cx+60,my+80],200,340,fill=INK,width=16)
    elif m=='flat':d.line([cx-45,my+10,cx+45,my+10],fill=INK,width=16)
    elif m=='wobbly':d.line([cx-60,my+15,cx-30,my+5,cx,my+15,cx+30,my+5,cx+60,my+15],fill=INK,width=14,joint='curve')
    if blush>0:
        for side in (-1,1):
            x=cx+side*230;b=Image.new('RGBA',(S,S),(0,0,0,0));ImageDraw.Draw(b).ellipse([x-62,my-70,x+62,my-30],fill=(255,120,140,int(110*blush)));im=Image.alpha_composite(im,b)
    if tear:
        d=ImageDraw.Draw(im);d.ellipse([cx+ex-20,cy+eh+5,cx+ex+20,cy+eh+60],fill=(140,200,255,230))
    return im
_IMG={}
def face_image(key,**kw):
    if key in _IMG:return _IMG[key]
    im=draw(**kw).transpose(Image.FLIP_TOP_BOTTOM);a=np.asarray(im,dtype=np.float32)/255.0
    a[...,:3]=np.where(a[...,:3]<=0.04045,a[...,:3]/12.92,((a[...,:3]+0.055)/1.055)**2.4)
    img=bpy.data.images.new('face_'+key,S,S,alpha=True);img.colorspace_settings.name='Linear Rec.709' if 'Linear Rec.709' in [x for x in ['Linear Rec.709']] else 'Linear'
    img.pixels.foreach_set(a.ravel());img.pack();_IMG[key]=img;return img

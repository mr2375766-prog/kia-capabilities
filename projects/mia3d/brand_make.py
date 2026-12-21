# composes logo, banner and thumbnail from brand/*_raw.png (rendered by brand.js)
from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageEnhance
import numpy as np, math
B='brand/';FB='/usr/share/fonts/opentype/inter/InterDisplay-Black.otf';CAV='assets/caveat.ttf'
INK=(43,29,78)
def cutout(path):
    im=Image.open(path).convert('RGB');a=np.asarray(im).astype(int);bg=a[5,5];d=np.sqrt(((a-bg)**2).sum(2))
    al=np.clip((d-10)*20,0,255).astype(np.uint8);o=im.convert('RGBA');o.putalpha(Image.fromarray(al))
    o=ImageEnhance.Color(o).enhance(1.25);return o.crop(o.getbbox())
def grad(w,h,c0,c1,radial=False):
    y,x=np.mgrid[0:h,0:w];t=(np.sqrt(((x-w*.6)/w)**2+((y-h*.45)/h)**2)*1.4) if radial else y/h;t=np.clip(t,0,1)[...,None]
    return Image.fromarray((np.array(c0)*(1-t)+np.array(c1)*t).astype(np.uint8))
def outlined(d,xy,txt,font,fill,stroke=INK,sw=10,anchor='la'):d.text(xy,txt,font=font,fill=fill,stroke_width=sw,stroke_fill=stroke,anchor=anchor)
def bubble(text,w,fs=64,dark=False):
    f=ImageFont.truetype(CAV,fs);h=int(w*.55);im=Image.new('RGBA',(w,h+int(w*.12)));d=ImageDraw.Draw(im)
    bl=[(.5,.45,.42,.36),(.24,.45,.2,.26),(.76,.42,.22,.28),(.38,.24,.2,.2),(.63,.24,.2,.2),(.5,.62,.33,.2)]
    for col,g in ((INK,10),((255,255,255),0)):
        for cx,cy,rx,ry in bl:d.ellipse([(cx-rx)*w-g,(cy-ry)*h-g,(cx+rx)*w+g,(cy+ry)*h+g],fill=col)
        for cx,cy,r in((.3,.95,.045),(.2,1.07,.025)):d.ellipse([cx*w-r*w-g,cy*h-r*w-g,cx*w+r*w+g,cy*h+r*w+g],fill=col)
    lines=[];cur=''
    for word in text.split():
        t=(cur+' '+word).strip()
        if d.textlength(t,font=f)>w*.72 and cur:lines.append(cur);cur=word
        else:cur=t
    lines.append(cur)
    for i,l in enumerate(lines):d.text((w/2,h*.45+(i-(len(lines)-1)/2)*fs*1.0),l,font=f,fill=(58,42,99),anchor='mm')
    return im
def sparkles(img,n,seed=1,col=(255,255,255,170)):
    r=np.random.default_rng(seed);d=ImageDraw.Draw(img,'RGBA');W,H=img.size
    for _ in range(n):x,y,s=r.random()*W,r.random()*H,4+r.random()*10;d.polygon([(x,y-s*2),(x+s*.5,y-s*.5),(x+s*2,y),(x+s*.5,y+s*.5),(x,y+s*2),(x-s*.5,y+s*.5),(x-s*2,y),(x-s*.5,y-s*.5)],fill=col)
NAME='WHAT IF, MIA?'
# ---------- logo 800x800 ----------
L=grad(800,800,(214,190,255),(150,110,230),True).convert('RGBA');sparkles(L,14,3)
mia=cutout(B+'logo_raw.png');s=640/mia.width;mia=mia.resize((int(mia.width*s),int(mia.height*s)),Image.LANCZOS);L.alpha_composite(mia,((800-mia.width)//2,120))
mask=Image.new('L',(800,800));ImageDraw.Draw(mask).ellipse([0,0,799,799],fill=255);out=Image.new('RGBA',(800,800));out.paste(L,(0,0),mask)
ImageDraw.Draw(out).ellipse([6,6,793,793],outline=(255,255,255),width=14);out.save(B+'logo.png')
# ---------- banner 2560x1440 (safe area 1546x423 in the middle) ----------
BN=grad(2560,1440,(236,222,255),(196,170,245)).convert('RGBA');sparkles(BN,60,5)
d=ImageDraw.Draw(BN,'RGBA')
for i in range(9):x=140+i*300;d.ellipse([x,1050+(i%2)*40,x+260,1300],fill=(255,255,255,60))
grp=cutout(B+'banner_raw.png');s=470/grp.height;grp=grp.resize((int(grp.width*s),int(grp.height*s)),Image.LANCZOS)
BN.alpha_composite(grp,(560,500))
f1=ImageFont.truetype(FB,150);f2=ImageFont.truetype(FB,50)
x0=560+grp.width+60;outlined(d,(x0,560),NAME,f1,(255,255,255),sw=14)
d.text((x0+6,760),'Funny 3D "what if" stories',font=f2,fill=INK);d.text((x0+6,830),'New story every week',font=f2,fill=(140,90,210))
bb=bubble('Wait... I can hear that?!',380,56);BN.alpha_composite(bb,(150,560))
BN.convert('RGB').save(B+'banner.jpg',quality=92)
# ---------- thumbnail 1280x720 ----------
TH=grad(1280,720,(255,214,236),(255,120,170),True).convert('RGBA')
d=ImageDraw.Draw(TH,'RGBA')
for i in range(16):a=i/16*2*math.pi;d.polygon([(860,380),(860+1400*math.cos(a),380+1400*math.sin(a)),(860+1400*math.cos(a+.1),380+1400*math.sin(a+.1))],fill=(255,255,255,40))
m=cutout(B+'thumb_raw.png');s=800/m.height;m=m.resize((int(m.width*s),int(m.height*s)),Image.LANCZOS)
sh=Image.new('RGBA',m.size,(0,0,0,0));sh.putalpha(m.split()[3].filter(ImageFilter.GaussianBlur(14)).point(lambda v:v*0.45))
TH.alpha_composite(sh,(650,60));TH.alpha_composite(m,(630,50))
for txt,w,xy in(("She burned them. AGAIN.",330,(940,10)),("Feed me, human.",300,(985,360))):TH.alpha_composite(bubble(txt,w,int(w*.13)),xy)
f=ImageFont.truetype(FB,118);outlined(d,(48,120),'I HEAR',f,(255,255,255),sw=12);outlined(d,(48,250),'YOUR',f,(255,255,255),sw=12);outlined(d,(48,380),'THOUGHTS',f,(255,236,90),sw=12)
TH.convert('RGB').save(B+'thumbnail.jpg',quality=93)
print('ok')

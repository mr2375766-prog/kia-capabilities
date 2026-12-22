# clean TOI / IF Nation style thumbnail: big Mia on a sunburst, 3 words, a few YES stickers
import sys,math
import numpy as np
from PIL import Image,ImageDraw,ImageFont,ImageFilter
src,out=sys.argv[1],sys.argv[2]
S=2;W,H=1280*S,720*S
# key Mia off the green render
im=Image.open(src).convert('RGB');a=np.asarray(im).astype(int);r,g,b=a[...,0],a[...,1],a[...,2]
al=np.clip((g-np.maximum(r,b)-35)*6,0,255);al=255-al
a[...,1]=np.minimum(g,np.maximum(r,b)+10)  # remove green spill on edges
mia=Image.fromarray(a.astype('uint8'));m=Image.fromarray(al.astype('uint8')).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(0.8))
mia.putalpha(m);bb=m.getbbox();mia=mia.crop(bb)
sc=H*1.08/mia.height;mia=mia.resize((int(mia.width*sc),int(mia.height*sc)),Image.LANCZOS)
# sunburst background, warm pink to yellow centre
bg=Image.new('RGB',(W,H),(255,120,170));d=ImageDraw.Draw(bg)
cx,cy=W*0.70,H*0.42
for i in range(28):
    a0=i*2*math.pi/28;a1=a0+math.pi/28
    if i%2==0:d.polygon([(cx,cy),(cx+math.cos(a0)*4000,cy+math.sin(a0)*4000),(cx+math.cos(a1)*4000,cy+math.sin(a1)*4000)],fill=(255,150,190))
gl=Image.new('L',(W,H),0);ImageDraw.Draw(gl).ellipse((cx-700*S/2,cy-700*S/2,cx+700*S/2,cy+700*S/2),fill=255);gl=gl.filter(ImageFilter.GaussianBlur(120*S))
bg=Image.composite(Image.new('RGB',(W,H),(255,236,150)),bg,gl)
# shadow then Mia
x=int(W*0.70-mia.width/2);y=int(H-mia.height+40*S)
sh=Image.new('RGBA',mia.size,(40,10,60,0));sh.putalpha(mia.getchannel('A').point(lambda v:v*0.45));sh=sh.filter(ImageFilter.GaussianBlur(14*S))
bg=bg.convert('RGBA');bg.alpha_composite(sh,(x+18*S,y+14*S));bg.alpha_composite(mia,(x,y))
d=ImageDraw.Draw(bg)
F=lambda s:ImageFont.truetype('assets/luckiest.ttf',int(s*S))
def burst(cx,cy,r,txt,rot):
    L=Image.new('RGBA',(int(r*2.6),int(r*2.6)),(0,0,0,0));q=ImageDraw.Draw(L);c=L.width/2;n=12
    pts=[(c+math.cos(i*math.pi/n)*(r if i%2==0 else r*0.7),c+math.sin(i*math.pi/n)*(r if i%2==0 else r*0.7)) for i in range(2*n)]
    q.polygon([(px+5*S,py+7*S) for px,py in pts],fill=(40,10,60,160));q.polygon(pts,fill=(255,220,40),outline=(30,15,50),width=6*S)
    q.text((c,c+3*S),txt,font=F(r*0.52/S),fill=(235,40,70),stroke_width=4*S,stroke_fill=(30,15,50),anchor='mm')
    L=L.rotate(rot,resample=Image.BICUBIC);bg.alpha_composite(L,(int(cx-L.width/2),int(cy-L.height/2)))
burst(W*0.93,H*0.18,95*S,'YES!',-12);burst(W*0.46,H*0.17,70*S,'YES!',14);burst(W*0.95,H*0.70,62*S,'YES!',10)
def otext(xy,txt,size,fill,anchor='ls'):
    f=F(size);x,y=xy
    d.text((x+6*S,y+9*S),txt,font=f,fill=(40,10,60),stroke_width=14*S,stroke_fill=(40,10,60),anchor=anchor)
    d.text((x,y),txt,font=f,fill=fill,stroke_width=14*S,stroke_fill=(35,20,60),anchor=anchor)
otext((60*S,280*S),"I CAN'T",150,(255,255,255))
otext((60*S,455*S),"SAY",150,(255,255,255))
f=F(210);otext((60*S,665*S),"NO",210,(255,60,80))
wno=d.textlength("NO",font=f);cx0,cy0=60*S+wno/2,665*S-95*S
d.line((cx0-wno*0.62,cy0+70*S,cx0+wno*0.62,cy0-70*S),fill=(35,20,60),width=34*S);d.line((cx0-wno*0.62,cy0+70*S,cx0+wno*0.62,cy0-70*S),fill=(255,255,255),width=18*S)
for (x,y,k) in [(1112,228,1.0),(1140,300,0.6)]:
    x*=S;y*=S;r=26*S*k
    d.polygon([(x,y-r*2.3),(x-r*0.95,y-r*0.2),(x+r*0.95,y-r*0.2)],fill=(110,200,255),outline=(30,15,50),width=5*S);d.ellipse((x-r,y-r,x+r,y+r),fill=(110,200,255),outline=(30,15,50),width=5*S)
    d.polygon([(x,y-r*2.1),(x-r*0.8,y-r*0.3),(x+r*0.8,y-r*0.3)],fill=(110,200,255));d.ellipse((x-r*0.45,y-r*0.5,x,y),fill=(235,250,255))
bg.convert('RGB').resize((1280,720),Image.LANCZOS).save(out,quality=95)

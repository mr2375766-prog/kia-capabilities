# TOI-style thumbnail overlay on the 3D render: saturated look, comic bubbles, YES burst, counter, big bottom title
import sys,math
from PIL import Image,ImageDraw,ImageFont,ImageEnhance,ImageFilter
src,out=sys.argv[1],sys.argv[2]
S=2;W,H=1280*S,720*S
im=Image.open(src).convert('RGB').resize((W,H),Image.LANCZOS)
im=ImageEnhance.Color(im).enhance(1.45);im=ImageEnhance.Contrast(im).enhance(1.12);im=ImageEnhance.Brightness(im).enhance(1.03)
# warm vignette like TOI's bright centre
vg=Image.new('L',(W,H),0);dv=ImageDraw.Draw(vg);dv.ellipse((-W*0.25,-H*0.3,W*1.25,H*1.3),fill=255);vg=vg.filter(ImageFilter.GaussianBlur(160*S))
dark=ImageEnhance.Brightness(im).enhance(0.72);im=Image.composite(im,dark,vg)
d=ImageDraw.Draw(im)
F=lambda s:ImageFont.truetype('assets/luckiest.ttf',int(s*S))
def otext(xy,txt,font,fill,stroke=10,anchor='la',sh=True):
    x,y=xy
    if sh: d.text((x+5*S,y+7*S),txt,font=font,fill=(0,0,0),stroke_width=stroke*S,stroke_fill=(0,0,0),anchor=anchor)
    d.text((x,y),txt,font=font,fill=fill,stroke_width=stroke*S,stroke_fill=(15,10,30),anchor=anchor)
def bubble(cx,cy,txt,tail,size=34,col=(255,255,255),tc=(25,20,40)):
    f=F(size);bb=d.textbbox((0,0),txt,font=f);tw,th=bb[2]-bb[0],bb[3]-bb[1]
    px,py=22*S,16*S;x0,y0,x1,y1=cx-tw/2-px,cy-th/2-py,cx+tw/2+px,cy+th/2+py
    tx,ty=tail
    for wdt,c in((7*S,(15,10,30)),(0,col)):
        d.polygon([(cx-14*S,y1-4*S),(cx+14*S,y1-4*S),(tx,ty)],fill=c,outline=(15,10,30),width=wdt if wdt else 1)
        d.rounded_rectangle((x0-wdt/2,y0-wdt/2,x1+wdt/2,y1+wdt/2),radius=26*S,fill=(15,10,30) if wdt else col)
    d.polygon([(cx-10*S,y1-8*S),(cx+10*S,y1-8*S),(tx+(cx-tx)*0.12,ty-(ty-y1)*0.14)],fill=col)
    d.text((cx,cy+2*S),txt,font=f,fill=tc,anchor='mm')
def burst(cx,cy,r,n=14,fill=(255,214,40)):
    pts=[];[pts.append((cx+math.cos(i*math.pi/n)*(r if i%2==0 else r*0.68),cy+math.sin(i*math.pi/n)*(r if i%2==0 else r*0.68))) for i in range(2*n)]
    d.polygon([(x+6*S,y+8*S) for x,y in pts],fill=(0,0,0));d.polygon(pts,fill=fill,outline=(15,10,30),width=7*S)
P=lambda x,y:((x+1)/2*W,(1-y)/2*H)
mia=P(-0.48,0.19)
# requests from everyone (speech bubbles)
bubble(640*S,70*S,'DO MY DISHES?',(600*S,165*S),30)
bubble(905*S,40*S,'WATER MY PLANTS?',(800*S,128*S),28)
bubble(1045*S,135*S,'WORK SATURDAY?',(960*S,200*S),28,col=(255,236,140))
bubble(1170*S,250*S,'CAN I\nMOVE IN?',(1120*S,300*S),26) if False else bubble(1160*S,250*S,'MOVE IN?',(1110*S,285*S),28)
# Mia's forced YES burst
burst(150*S,190*S,105*S)
d.text((150*S,195*S),'YES!',font=F(64),fill=(230,40,60),stroke_width=6*S,stroke_fill=(15,10,30),anchor='mm')
# sweat drops + shock lines next to Mia's head
for (x,y,s) in [(478,265,1.15),(505,318,0.8)]:
    x*=S;y*=S;r=14*S*s
    d.polygon([(x,y-r*2.2),(x-r,y),(x+r,y)],fill=(120,200,255),outline=(15,10,30),width=4*S);d.ellipse((x-r,y-r,x+r,y+r),fill=(120,200,255),outline=(15,10,30),width=4*S)
    d.ellipse((x-r*0.3,y-r*0.4,x+r*0.1,y),fill=(240,250,255))
# TOI-like counter HUD, top-left
x0,y0=18*S,16*S
d.rounded_rectangle((x0,y0,x0+250*S,y0+62*S),radius=14*S,fill=(20,24,40),outline=(90,200,255),width=4*S)
d.text((x0+18*S,y0+33*S),'NO',font=F(30),fill=(255,90,90),anchor='lm');d.line((x0+80*S,y0+12*S,x0+80*S,y0+50*S),fill=(90,200,255),width=3*S)
d.text((x0+165*S,y0+34*S),'0',font=F(42),fill=(255,60,60),anchor='mm')
# big title at the bottom
f=F(96);t1,t2="I CAN'T SAY ",'NO?!'
w1=d.textlength(t1,font=f);w2=d.textlength(t2,font=f);x=(W-(w1+w2))/2;y=H-40*S
otext((x,y),t1,f,(255,255,255),12,'ls');otext((x+w1,y),t2,f,(255,60,70),12,'ls')
im=im.resize((1280,720),Image.LANCZOS);im.save(out,quality=95)

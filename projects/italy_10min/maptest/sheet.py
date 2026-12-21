from PIL import Image,ImageDraw,ImageFont
import os
F='/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
f=lambda s:ImageFont.truetype(F,s) if os.path.exists(F) else ImageFont.load_default()
eu=Image.open('europe_1.5.png').convert('RGB');ak=Image.open('alaska_3.6.png').convert('RGB')
ours={'Atlantic deep':eu.getpixel((200,950)),'Ocean mid':eu.getpixel((330,700)),'Shelf / shallows':eu.getpixel((760,520)),'Land forest':eu.getpixel((1000,300)),'Land dry':eu.getpixel((1700,330)),'Sahara':eu.getpixel((1250,1010)),'Greenland ice':eu.getpixel((60,330)),'Russia fill':ak.getpixel((400,500)),'Alaska fill':ak.getpixel((1300,640))}
zh={'Atlantic deep':'#011146','Ocean mid':'#03307d','Shelf / shallows':'#184c83','Land forest':'#18260a','Land dry':'#7b622e','Sahara':'#f5c480','Greenland ice':'#d8d8d8','Russia fill':'#933b28','Alaska fill':'#5a4b83'}
hx=lambda c:'#%02x%02x%02x'%c
sheet=Image.new('RGB',(1920,1160),'#101418');d=ImageDraw.Draw(sheet)
sheet.paste(eu.resize((960,540)),(0,60));sheet.paste(ak.resize((960,540)),(0,640))
d.text((10,14),'OURS: Europe test (Blue Marble topo+bathy, graded, tilted)',font=f(24),fill='white')
d.text((10,600),'OURS: Bering Strait / Alaska 1867 test',font=f(24),fill='white')
d.text((980,14),'ZERO HISTORY (owner frames, sampled) vs OURS (sampled)',font=f(24),fill='white')
y=60
for k in ours:
    d.text((980,y+8),k,font=f(22),fill='white')
    d.rectangle((1250,y,1370,y+46),fill=zh[k]);d.text((1250,y+48),'ZH '+zh[k],font=f(16),fill='#cccccc')
    d.rectangle((1500,y,1620,y+46),fill=hx(ours[k]));d.text((1500,y+48),'ours '+hx(ours[k]),font=f(16),fill='#cccccc')
    y+=72
notes=['Matched: full-bleed earth, tilted 3D camera, deep navy ocean with','sea-floor relief, dark green land vs bright Sahara, white ice,','semi-transparent fills over relief, thin white outline,','hand-written white labels; date hand-written top-left (owner rule).','Our storyteller Pip is our own design, not RED.','Open: scissors prop weak, dry land a bit too bright, small dark','corner at the far edge in some frames (fix before the hook).']
for i,t in enumerate(notes):d.text((980,730+i*34),t,font=f(21),fill='#dddddd')
sheet.save('comparison_sheet.png')

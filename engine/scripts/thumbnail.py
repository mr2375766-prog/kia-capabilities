"""1280x720 thumbnail from a clean map still.
usage: python3 thumbnail.py STILL.jpg OUT.jpg --font m.ttf --line "NO RIVERS" --line "35M PEOPLE?" [--yellow 1] [--side left|right] [--zoom 1.15]
--yellow = which line (1-based) is yellow. Text goes on --side; keep the country/person on the other side."""
import argparse
from PIL import Image, ImageDraw, ImageFont, ImageEnhance, ImageFilter
a = argparse.ArgumentParser(); a.add_argument('still'); a.add_argument('out'); a.add_argument('--font', required=True)
a.add_argument('--line', action='append', required=True); a.add_argument('--yellow', type=int, default=1)
a.add_argument('--side', default='left'); a.add_argument('--zoom', type=float, default=1.15); o = a.parse_args()
W, H = 1280, 720
im = Image.open(o.still).convert('RGB'); k = max(W/im.width, H/im.height)*o.zoom
im = im.resize((int(im.width*k), int(im.height*k)), Image.LANCZOS)
x = 0 if o.side == 'left' else im.width - W                      # crop so the subject moves away from the text
im = im.crop((x, (im.height-H)//2, x+W, (im.height-H)//2+H))
im = ImageEnhance.Color(im).enhance(1.3); im = ImageEnhance.Contrast(im).enhance(1.12)
grad = Image.new('L', (W,1)); 
for i in range(W):
    u = i/W if o.side == 'left' else 1 - i/W; grad.putpixel((i,0), int(max(0, 1 - u/.62)*190))
im = Image.composite(Image.new('RGB', (W,H), (3,6,14)), im, grad.resize((W,H)))
def font(size):
    f = ImageFont.truetype(o.font, size)
    try: f.set_variation_by_name('ExtraBold')
    except Exception: pass
    return f
size = 190
while max(font(size).getlength(t) for t in o.line) > W*.56: size -= 4
f = font(size); lh = int(size*1.06); y = (H - lh*len(o.line))//2
txt = Image.new('RGBA', (W,H)); sh = Image.new('RGBA', (W,H)); d, s = ImageDraw.Draw(txt), ImageDraw.Draw(sh)
for i, t in enumerate(o.line):
    tx = 48 if o.side == 'left' else W - 48 - f.getlength(t)
    s.text((tx+6, y+i*lh+10), t, font=f, fill=(0,0,0,230))
    d.text((tx, y+i*lh), t, font=f, fill=(255,214,40,255) if i+1 == o.yellow else (255,255,255,255))
im = Image.alpha_composite(Image.alpha_composite(im.convert('RGBA'), sh.filter(ImageFilter.GaussianBlur(10))), txt)
im.convert('RGB').save(o.out, quality=92); print('saved', o.out)

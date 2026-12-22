# Clean channel logo + banner (v2) from brand/v2_*_raw.png (green-screen renders made by brandshot.js / brand4.html)
from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageChops
import numpy as np
B = 'brand/'; LG = 'assets/luckiest.ttf'; IN = '/usr/share/fonts/opentype/inter/InterDisplay-Black.otf'
NAVY = (36, 24, 70)

def key(path):
    a = np.asarray(Image.open(path).convert('RGB')).astype(np.int16)
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    green = (g - np.maximum(r, b)); mx = np.maximum(r, b)
    alpha = np.where(mx < 70, np.clip(255 - (green - 120) * 2.2, 0, 255), 255).astype(np.uint8)  # only near-pure green is keyed
    a2 = a.copy(); edge = (alpha < 255) & (g > mx); a2[..., 1] = np.where(edge, mx, g)  # despill edge pixels only
    im = Image.fromarray(np.dstack([a2.astype(np.uint8), alpha]), 'RGBA')
    return im.crop(im.getchannel('A').point(lambda v: 255 if v > 30 else 0).getbbox())

def sticker(im, white=14, dark=5):
    pad = white + dark + 4
    out = Image.new('RGBA', (im.width + 2 * pad, im.height + 2 * pad), (0, 0, 0, 0))
    A = Image.new('L', out.size, 0); A.paste(im.getchannel('A'), (pad, pad))
    w = A.filter(ImageFilter.MaxFilter(white * 2 + 1)); d = w.filter(ImageFilter.MaxFilter(dark * 2 + 1))
    def layer(mask, col):
        l = Image.new('RGBA', out.size, col + (255,)); l.putalpha(mask); return l
    out = Image.alpha_composite(out, layer(d, NAVY)); out = Image.alpha_composite(out, layer(w, (255, 255, 255)))
    out.alpha_composite(im, (pad, pad)); return out

def grad(size, c0, c1, radial=False):
    W, H = size; y, x = np.mgrid[0:H, 0:W]
    t = (np.hypot((x - W / 2) / W, (y - H / 2) / H) * 1.6).clip(0, 1) if radial else (y / H)
    c = np.array(c0)[None, None] * (1 - t[..., None]) + np.array(c1)[None, None] * t[..., None]
    return Image.fromarray(c.astype(np.uint8), 'RGB').convert('RGBA')

def shadow(im, off=(0, 18), blur=18, a=90):
    s = Image.new('RGBA', im.size, (0, 0, 0, 0)); m = im.getchannel('A').point(lambda v: a if v > 0 else 0)
    s.putalpha(m.filter(ImageFilter.GaussianBlur(blur))); return s, off

def text_outlined(d, xy, txt, font, fill, stroke=NAVY, sw=10, anchor='la'):
    d.text(xy, txt, font=font, fill=fill, stroke_width=sw, stroke_fill=stroke, anchor=anchor)

# ---------------- LOGO 1024x1024 (YouTube shows it as a circle) ----------------
S = 1024
logo = grad((S, S), (255, 226, 92), (255, 168, 64), radial=True)
d = ImageDraw.Draw(logo)
for r, a in ((430, 60), (330, 50)):  # soft rings behind her head
    ring = Image.new('RGBA', (S, S), (0, 0, 0, 0)); ImageDraw.Draw(ring).ellipse((S/2 - r, S/2 - r - 40, S/2 + r, S/2 + r - 40), fill=(255, 255, 255, a)); logo = Image.alpha_composite(logo, ring)
mia = sticker(key(B + 'v2_logo_raw.png'), 16, 6)
k = 1000 / mia.height * 1.02; mia = mia.resize((int(mia.width * k), int(mia.height * k)), Image.LANCZOS)
x = (S - mia.width) // 2 + 20; y = 70
sh, off = shadow(mia); logo.alpha_composite(sh, (x + off[0], y + off[1])); logo.alpha_composite(mia, (x, y))
logo.convert('RGB').save(B + 'logo_v2.png')
# circle preview as YouTube shows it
prev = logo.copy(); m = Image.new('L', (S, S), 0); ImageDraw.Draw(m).ellipse((0, 0, S, S), fill=255)
circ = Image.new('RGBA', (S, S), (255, 255, 255, 0)); circ.paste(prev, (0, 0), m); circ.save(B + 'logo_v2_circle_preview.png')

# ---------------- BANNER 2560x1440, safe area 1546x423 centred ----------------
BW, BH = 2560, 1440; SX0, SY0, SX1, SY1 = (BW - 1546) // 2, (BH - 423) // 2, (BW + 1546) // 2, (BH + 423) // 2
ban = grad((BW, BH), (120, 200, 255), (190, 232, 255))
cl = Image.new('RGBA', (BW, BH), (0, 0, 0, 0)); dc = ImageDraw.Draw(cl)
def cloud(cx, cy, s):
    for dx, dy, r in ((-1.1, .2, .55), (-.45, -.25, .75), (.35, -.1, .65), (1.0, .25, .5), (0, .3, .6)):
        dc.ellipse((cx + dx * s - r * s, cy + dy * s - r * s, cx + dx * s + r * s, cy + dy * s + r * s), fill=(255, 255, 255, 235))
for cx, cy, s in ((260, 300, 150), (2330, 260, 170), (420, 1180, 190), (2200, 1200, 160), (1280, 170, 120), (1450, 1300, 120)): cloud(cx, cy, s)
ban = Image.alpha_composite(ban, cl.filter(ImageFilter.GaussianBlur(1.5)))
# sun burst behind the characters
burst = Image.new('RGBA', (BW, BH), (0, 0, 0, 0)); db = ImageDraw.Draw(burst); cxb, cyb = SX0 + 250, (SY0 + SY1) // 2
for i in range(16):
    a0 = i * 22.5; db.pieslice((cxb - 900, cyb - 900, cxb + 900, cyb + 900), a0, a0 + 10, fill=(255, 255, 255, 38))
db.ellipse((cxb - 250, cyb - 250, cxb + 250, cyb + 250), fill=(255, 236, 120, 255))
ban = Image.alpha_composite(ban, burst)
gang = sticker(key(B + 'v2_banner_raw.png'), 10, 5)
k = (SY1 - SY0 - 30) / gang.height; gang = gang.resize((int(gang.width * k), int(gang.height * k)), Image.LANCZOS)
gx = SX0 + 250 - gang.width // 2; gy = SY1 - gang.height - 8
sh, off = shadow(gang, (0, 14), 14, 80); ban.alpha_composite(sh, (gx + off[0], gy + off[1])); ban.alpha_composite(gang, (gx, gy))
d = ImageDraw.Draw(ban)
F1 = ImageFont.truetype(LG, 132); F2 = ImageFont.truetype(IN, 36)
tx = SX0 + 540
text_outlined(d, (tx, SY0 + 215), 'WHAT IF,', F1, (255, 255, 255), sw=12, anchor='ls')
w1 = d.textlength('WHAT IF, ', font=F1)
text_outlined(d, (tx + w1, SY0 + 215), 'MIA?', F1, (255, 214, 64), sw=12, anchor='ls')
# tagline pill
tag = 'Funny 3D "what if" stories  \u2022  New story every week'
tw = d.textlength(tag, font=F2); py = SY0 + 262
d.rounded_rectangle((tx - 6, py, tx + tw + 50, py + 74), 37, fill=NAVY)
d.text((tx + 22, py + 37), tag, font=F2, fill=(255, 255, 255), anchor='lm')
ban.convert('RGB').save(B + 'banner_v2.jpg', quality=93)
# previews: TV (full), desktop (2560x423 strip), phone (1546x423 safe area)
desk = ban.crop((0, SY0, BW, SY1)).convert('RGB'); phone = ban.crop((SX0, SY0, SX1, SY1)).convert('RGB')
sheet = Image.new('RGB', (1600, 1150), (245, 245, 245)); sheet.paste(ban.convert('RGB').resize((1024, 576)), (10, 10))
sheet.paste(circ.resize((540, 540)), (1050, 30), circ.resize((540, 540)))
sheet.paste(desk.resize((1580, 261)), (10, 610)); sheet.paste(phone.resize((1000, 274)), (10, 880))
sheet.save(B + 'brand_v2_sheet.jpg', quality=88); print('ok')

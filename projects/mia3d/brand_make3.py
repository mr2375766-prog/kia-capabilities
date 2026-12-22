# Clean logo + banner v3: Mia alone, TOI-style (bright flat background, sticker outline), banner with a big "Subscribe!"
from PIL import Image, ImageDraw, ImageFont, ImageFilter
src = open('brand_make2.py').read().split('# ---------------- LOGO')[0]; exec(src)   # key, sticker, grad, shadow, fonts
CV = 'assets/caveat.ttf'
# ---- logo 1024 ----
S = 1024
logo = grad((S, S), (110, 205, 255), (40, 130, 245), radial=True)
mia = sticker(key(B + 'v2_logo2_raw.png'), 22, 8)
k = 1060 / mia.height; mia = mia.resize((int(mia.width * k), int(mia.height * k)), Image.LANCZOS)
x = (S - mia.width) // 2; y = 40
sh, off = shadow(mia, (0, 16), 16, 80); logo.alpha_composite(sh, (x, y + off[1])); logo.alpha_composite(mia, (x, y))
logo.convert('RGB').save(B + 'logo_v3.png')
m = Image.new('L', (S, S), 0); ImageDraw.Draw(m).ellipse((0, 0, S, S), fill=255)
circ = Image.new('RGBA', (S, S), (0, 0, 0, 0)); circ.paste(logo, (0, 0), m); circ.save(B + 'logo_v3_circle_preview.png')
# ---- banner 2560x1440 ----
BW, BH = 2560, 1440; SX0, SY0, SX1, SY1 = (BW - 1546) // 2, (BH - 423) // 2, (BW + 1546) // 2, (BH + 423) // 2
ban = grad((BW, BH), (196, 222, 255), (232, 214, 255))
sp = Image.new('RGBA', (BW, BH), (0, 0, 0, 0)); ds = ImageDraw.Draw(sp)
import random; random.seed(3)
for i in range(70):
    cx, cy, r = random.randint(0, BW), random.randint(0, BH), random.choice((4, 6, 9, 14))
    if SX0 - 40 < cx < SX1 + 40 and SY0 - 40 < cy < SY1 + 40: continue
    ds.polygon([(cx, cy - r * 2), (cx + r * .5, cy - r * .5), (cx + r * 2, cy), (cx + r * .5, cy + r * .5), (cx, cy + r * 2), (cx - r * .5, cy + r * .5), (cx - r * 2, cy), (cx - r * .5, cy - r * .5)], fill=(255, 255, 255, 200))
ban = Image.alpha_composite(ban, sp)
# round badge: Mia head-and-shoulders inside a blue circle, sticker ring, her pointing hand breaking out of the circle
D = 400; cx0, cy0 = SX0 + 20, (SY0 + SY1) // 2 - D // 2
kb0 = key(B + 'v2_ban2_raw.png'); fig = kb0.crop((0, 0, kb0.width, int(kb0.height * 0.55)))
sc = (D * 0.88) / fig.height; fig = fig.resize((int(fig.width * sc), int(fig.height * sc)), Image.LANCZOS)
badge = Image.new('RGBA', (BW, BH), (0, 0, 0, 0))
disc = grad((D, D), (110, 205, 255), (40, 130, 245), radial=True)
mk = Image.new('L', (D, D), 0); ImageDraw.Draw(mk).ellipse((0, 0, D - 1, D - 1), fill=255)
inner = Image.new('RGBA', (D, D), (0, 0, 0, 0)); inner.paste(disc, (0, 0), mk)
fx = (D - fig.width) // 2 + 30; fy = 45
tmp = Image.new('RGBA', (D, D), (0, 0, 0, 0)); tmp.alpha_composite(fig.crop((max(0, -fx), 0, fig.width, fig.height)), (max(0, fx), fy)) if fy >= 0 else None
tmpm = Image.new('RGBA', (D, D), (0, 0, 0, 0)); tmpm.paste(tmp, (0, 0), Image.composite(tmp.getchannel('A'), Image.new('L', (D, D), 0), mk))
inner.alpha_composite(tmpm)
ring = Image.new('RGBA', (D + 40, D + 40), (0, 0, 0, 0)); dr = ImageDraw.Draw(ring)
dr.ellipse((0, 0, D + 39, D + 39), fill=NAVY); dr.ellipse((7, 7, D + 32, D + 32), fill=(255, 255, 255))
ring.alpha_composite(inner, (20, 20))
sh, off = shadow(ring, (0, 12), 14, 70); ban.alpha_composite(sh, (cx0 - 20, cy0 - 20 + off[1])); ban.alpha_composite(ring, (cx0 - 20, cy0 - 20))
mx, my = cx0 - 20, cy0 - 20; mia = ring
d = ImageDraw.Draw(ban)
F = ImageFont.truetype(CV, 270); F2 = ImageFont.truetype(IN, 46)
tx = mx + mia.width + 30; ty = (SY0 + SY1) // 2 + 20
while d.textlength('Subscribe!', font=F) > SX1 - tx - 30: F = ImageFont.truetype(CV, F.size - 10)
d.text((tx, ty), 'Subscribe!', font=F, fill=NAVY, anchor='ls')
tw = d.textlength('Subscribe!', font=F)
# hand-drawn underline swoosh
pts = [(tx + 10 + i * (tw - 20) / 40, ty + 28 + 10 * __import__('math').sin(i / 40 * 3.14)) for i in range(41)]
d.line(pts, fill=(255, 92, 140), width=12, joint='curve')
F2s = 46
while d.textlength('A new "What if" story with Mia every week', font=ImageFont.truetype(IN, F2s)) > SX1 - tx - 30: F2s -= 2
F2 = ImageFont.truetype(IN, F2s)
d.text((tx + 8, ty + 95), 'A new "What if" story with Mia every week', font=F2, fill=(90, 70, 140), anchor='ls')
ban.convert('RGB').save(B + 'banner_v3.jpg', quality=93)
chk = ban.convert('RGB'); ImageDraw.Draw(chk).rectangle((SX0, SY0, SX1, SY1), outline=(255, 0, 0), width=4)
sheet = Image.new('RGB', (1830, 720), (240, 240, 240)); sheet.paste(chk.resize((1280, 720)), (0, 0))
lp = Image.new('RGBA', (S, S), (240, 240, 240, 255)); lp.alpha_composite(circ); sheet.paste(lp.convert('RGB').resize((520, 520)), (1300, 100))
sheet.save('/tmp/claude-0/s/039555878654/scratchpad/bv3.jpg', quality=88); print('ok', tx + tw, SX1)

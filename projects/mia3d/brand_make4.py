# Banner v4 from the user's AI logo (brand/logo_ai_user.jpg): Mia cut out of the blue background + "Subscribe!" only
from PIL import Image, ImageDraw, ImageFont, ImageFilter
import numpy as np
B = 'brand/'; CV = 'assets/caveat.ttf'; NAVY = (36, 24, 70)
src = np.asarray(Image.open(B + 'logo_ai_user.jpg').convert('RGB')).astype(np.int32)
r, g, b = src[..., 0], src[..., 1], src[..., 2]
blue = (b - r)                                     # sky blue ~190+, Mia's lilac hoodie ~30-60
alpha = np.clip((150 - blue) * 255 / 50, 0, 255).astype(np.uint8)
m = Image.fromarray(alpha).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(0.8))
mia = Image.fromarray(src.astype(np.uint8)).convert('RGBA'); mia.putalpha(m)
mia = mia.crop(m.point(lambda v: 255 if v > 40 else 0).getbbox())
BW, BH = 2560, 1440; SX0, SY0, SX1, SY1 = (BW - 1546) // 2, (BH - 423) // 2, (BW + 1546) // 2, (BH + 423) // 2
y, x = np.mgrid[0:BH, 0:BW]
t = np.clip(np.hypot((x - BW * .55) / BW, (y - BH / 2) / BH) * 1.7, 0, 1)[..., None]
bg = (np.array([95, 200, 255]) * (1 - t) + np.array([28, 150, 245]) * t).astype(np.uint8)
ban = Image.fromarray(bg, 'RGB').convert('RGBA')
# Mia: head + peace signs inside the safe band, hoodie running down to the bottom edge (same blue, so it reads on TV too)
sc = 0.30; mia = mia.resize((int(mia.width * sc), int(mia.height * sc)), Image.LANCZOS)
mx = SX0 + 40; my = SY0 + 8
fa = np.ones(mia.height); n0 = int(mia.height * 0.70); n1 = int(mia.height * 0.86)   # hoodie fades out below the hands
fa[n0:n1] = np.linspace(1, 0, n1 - n0) ** 1.3; fa[n1:] = 0
mia.putalpha(Image.fromarray((np.asarray(mia.getchannel('A')).astype(float) * fa[:, None]).astype(np.uint8)))
sh = Image.new('RGBA', mia.size, (0, 0, 0, 0)); sh.putalpha(mia.getchannel('A').point(lambda v: 70 if v > 0 else 0).filter(ImageFilter.GaussianBlur(14)))
ban.alpha_composite(sh, (mx + 10, my + 10)); ban.alpha_composite(mia, (mx, my))
d = ImageDraw.Draw(ban)
tx = mx + int(mia.width) + 60
size = 330; F = ImageFont.truetype(CV, size)
while d.textlength('Subscribe!', font=F) > SX1 - tx - 20: size -= 10; F = ImageFont.truetype(CV, size)
ty = (SY0 + SY1) // 2 + size * 0.28
d.text((tx + 6, ty + 8), 'Subscribe!', font=F, fill=(20, 60, 140), anchor='ls')        # soft drop shadow
d.text((tx, ty), 'Subscribe!', font=F, fill=(255, 255, 255), anchor='ls', stroke_width=7, stroke_fill=NAVY)
ban.convert('RGB').save(B + 'banner_v4.jpg', quality=93)
chk = ban.convert('RGB'); ImageDraw.Draw(chk).rectangle((SX0, SY0, SX1, SY1), outline=(255, 0, 0), width=4)
chk.resize((1280, 720)).save('/tmp/claude-0/s/039555878654/scratchpad/bv4.jpg', quality=88); print('ok', size)

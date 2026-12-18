"""REDRAWN channel branding in the Red Ink look: banner (2560x1440), profile picture (800x800), watermark (150x150).
Usage: python3 branding.py  (plate: thumb_assets/banner_plate.jpg from mk_banner.py)  -> deliver/branding/"""
import math, os
from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageEnhance
here = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(here, 'deliver', 'branding'); os.makedirs(OUT, exist_ok=True)
F = lambda n, s: ImageFont.truetype(os.path.join(here, 'fonts', n), s)
M = lambda s: ImageFont.truetype('/usr/share/fonts/opentype/inter/Inter-SemiBold.otf', s)
INK, PAPER, GREY = (255, 51, 71), (241, 237, 228), (201, 197, 188)

def pen(d, x0, x1, y, w, amp=1.0, col=INK):
    """the hand-drawn red pen stroke from the end card (a wobbly border line)"""
    n = 60; pts = [(x0 + (x1 - x0) * i / n, y + (math.sin(i * .45) * 10 + math.sin(i * 1.7) * 4) * amp) for i in range(n + 1)]
    d.line(pts, fill=col, width=w, joint='curve'); r = w / 2
    for p in (pts[0], pts[-1]): d.ellipse([p[0] - r, p[1] - r, p[0] + r, p[1] + r], fill=col)

def text_shadow(base, xy, s, font, fill, anchor, blur=14, off=8, alpha=150):
    sh = Image.new('RGBA', base.size, (0, 0, 0, 0)); ImageDraw.Draw(sh).text((xy[0], xy[1] + off), s, font=font, fill=(0, 0, 0, alpha), anchor=anchor)
    base.alpha_composite(sh.filter(ImageFilter.GaussianBlur(blur))); ImageDraw.Draw(base).text(xy, s, font=font, fill=fill, anchor=anchor)

# ---------- banner 2560x1440, safe area 1546x423 centred (x 507-2053, y 508-931) ----------
W, H = 2560, 1440
pl = Image.open(os.path.join(here, 'thumb_assets', 'banner_plate.jpg')).convert('RGB').resize((W, H), Image.LANCZOS)
pl = ImageEnhance.Brightness(pl).enhance(1.12); pl = ImageEnhance.Contrast(pl).enhance(1.1)
B = pl.convert('RGBA')
# dark scrim behind the wordmark (left/centre) so the logo reads, map stays bright on the right; soft fade at the off-map left edge
sc = Image.new('L', (W, H), 0); sd = ImageDraw.Draw(sc)
for x in range(W):
    a = 205 * max(0, min(1, (1500 - x) / 1100)) ** 1.2
    sd.line([(x, 0), (x, H)], fill=int(a))
B.alpha_composite(Image.merge('RGBA', (Image.new('L', (W, H), 14),) * 3 + (sc,)))
d = ImageDraw.Draw(B)
X0 = 590
# small boxed tag (same family as the thumbnail year tags)
tf = F('anton.ttf', 40); tag = 'MAP DOCUMENTARIES'; tw = d.textlength(tag, font=tf)
d.rectangle([X0, 540, X0 + tw + 36, 600], fill=INK); d.text((X0 + 18, 570), tag, font=tf, fill='white', anchor='lm')
text_shadow(B, (X0 - 6, 728), 'REDRAWN', F('bebas.ttf', 262), PAPER, 'lm')
d = ImageDraw.Draw(B); lw = d.textlength('REDRAWN', font=F('bebas.ttf', 262))
pen(d, X0, X0 + lw - 10, 836, 14, 1.0)
d.text((X0, 892), 'How the world\u2019s maps were drawn\u2026 and redrawn', font=M(36), fill=GREY, anchor='ls')
B.convert('RGB').save(os.path.join(OUT, 'banner_2560x1440.jpg'), quality=93)
# previews: what desktop shows (full-width middle band) and phone (safe area only)
B.crop((0, 508, W, 931)).convert('RGB').resize((1280, 212)).save(os.path.join(OUT, 'preview_desktop.jpg'), quality=90)
B.crop((507, 508, 2053, 931)).convert('RGB').resize((773, 212)).save(os.path.join(OUT, 'preview_phone.jpg'), quality=90)

# ---------- profile picture 800x800 (shown as a circle, as small as 98 px) ----------
def mark(S, bg=True):
    im = Image.new('RGBA', (S, S), (0, 0, 0, 0))
    if bg:
        crop = pl.crop((1450, 380, 2450, 1380)).resize((S, S), Image.LANCZOS)
        crop = ImageEnhance.Brightness(crop).enhance(.42).convert('RGBA'); im.alpha_composite(crop)
        v = Image.new('L', (S, S), 0); ImageDraw.Draw(v).ellipse([-S * .2, -S * .2, S * 1.2, S * 1.2], fill=0)
        g = Image.radial_gradient('L').resize((S, S)); im.alpha_composite(Image.merge('RGBA', (Image.new('L', (S, S), 8),) * 3 + (g.point(lambda p: int(p * .85)),)))
    k = S / 800; d = ImageDraw.Draw(im)
    text_shadow(im, (S * .5, S * .47), 'R', F('bebas.ttf', int(560 * k)), PAPER, 'mm', blur=int(16 * k) or 1, off=int(10 * k), alpha=170 if bg else 120)
    d = ImageDraw.Draw(im); pen(d, S * .22, S * .80, S * .80, max(3, int(30 * k)), 1.5 * k)
    return im
pf = mark(800); pf.convert('RGB').save(os.path.join(OUT, 'profile_800.jpg'), quality=95)
circ = Image.new('L', (800, 800), 0); ImageDraw.Draw(circ).ellipse([0, 0, 799, 799], fill=255)
for s in (176, 98, 40):
    c = pf.copy(); c.putalpha(circ); bgw = Image.new('RGBA', (800, 800), (15, 15, 15, 255)); bgw.alpha_composite(c)
    bgw.resize((s, s), Image.LANCZOS).convert('RGB').save(os.path.join(OUT, f'preview_profile_{s}.png'))
# ---------- video watermark 150x150, transparent ----------
mark(600, bg=False).resize((150, 150), Image.LANCZOS).save(os.path.join(OUT, 'watermark_150.png'))
print('wrote', sorted(os.listdir(OUT)))

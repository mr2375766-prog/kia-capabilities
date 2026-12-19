"""REDRAWN thumbnail v6 (19 Dec 2026, user's reference: a breakout WW1-on-a-map thumbnail):
the map fills the frame in bright colours on real shaded relief, the portrait takes only a slice at the
right edge, a short two-line headline sits clean at the bottom-left (white + yellow), white arrows show the move.
usage: LON0=10.6 python3 thumb_v6.py thumb_assets/relief_eu.png OUT.jpg   (painted portrait, v7)
       PORT=pipe LON0=10.6 python3 thumb_v6.py thumb_assets/relief_eu.png OUT.jpg   (user-made figure, v9)
       PORT=photo PC=470 PK=0.96 PX=50 python3 thumb_v6.py thumb_assets/relief_eu.png OUT.jpg   (photo portrait, v6)   (RELIEF: Natural Earth SR_HR crop, lon 0..45, lat 62..40)"""
import sys, json, os, math
from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageChops

relief_path, out = sys.argv[1:3]
HERE = os.path.dirname(os.path.abspath(__file__))
SS = 2
W, H = 1280 * SS, 720 * SS
E = os.environ.get
D = json.load(open(HERE + '/../poland_10min/build/data.json'))
NE = '/root/mapsrc/ne/geojson/ne_10m_admin_0_countries.geojson'

def MS(size, weight=b'Black'):
    f = ImageFont.truetype(HERE + '/fonts/montserrat.ttf', int(size * SS))
    f.set_variation_by_name(weight)
    return f

LON0, LAT0, S = float(E('LON0', 10.0)), float(E('LAT0', 56.4)), float(E('S', 64))
K = math.cos(math.radians(52))
def P(lon, lat):
    return ((lon - LON0) * K * S * SS, (LAT0 - lat) * S * SS)
LON1, LAT1 = LON0 + W / (K * S * SS), LAT0 - H / (S * SS)

# ---------- relief (equirectangular crop resampled to this view)
R = Image.open(relief_path)
rx = lambda lon: (lon - 0) * R.width / 45
ry = lambda lat: (62 - lat) * R.height / 22
rel = R.crop((int(rx(LON0)), int(ry(LAT0)), int(rx(LON1)), int(ry(LAT1)))).resize((W, H), Image.BICUBIC)
rel = rel.filter(ImageFilter.GaussianBlur(1.2 * SS))
def relief_mul(img, strength=1.0, flat=205):
    f = rel.point(lambda v: max(0, min(255, int(255 * (1 + strength * (v / flat - 1))))) if True else v)
    f3 = Image.merge('RGB', (f, f, f))
    base = img.convert('RGB')
    lit = ImageChops.multiply(base, f3)
    hi = rel.point(lambda v: max(0, int((v - flat) * 2.2 * strength)))   # sunlit slopes a bit brighter
    lit = ImageChops.add(lit, Image.merge('RGB', (hi, hi, hi)))
    return lit

# ---------- base colours
SEA = (36, 108, 186)
LAND = (226, 206, 160)
im = Image.new('RGB', (W, H), SEA)
# sea depth: darker away from the coast
sea_shade = Image.linear_gradient('L').resize((W, H)).point(lambda v: int(v * .25))
im = Image.composite(Image.new('RGB', (W, H), (20, 70, 140)), im, sea_shade)

g = json.load(open(NE))
landm = Image.new('L', (W, H), 0); lm = ImageDraw.Draw(landm)
borders = []
for f in g['features']:
    geom = f['geometry']
    polys = geom['coordinates'] if geom['type'] == 'MultiPolygon' else [geom['coordinates']]
    for poly in polys:
        ring = poly[0]
        xs = [p[0] for p in ring]; ys = [p[1] for p in ring]
        if max(xs) < LON0 - 3 or min(xs) > LON1 + 3 or max(ys) < LAT1 - 3 or min(ys) > LAT0 + 3:
            continue
        pts = [P(*p) for p in ring]
        lm.polygon(pts, fill=255)
        borders.append(pts)

def rings(name):
    return [[P(*p) for p in r] for r in D['zones'][name]]
def mask(name):
    m = Image.new('L', (W, H), 0); d = ImageDraw.Draw(m)
    for r in rings(name):
        d.polygon(r, fill=255)
    return m

land = Image.new('RGB', (W, H), LAND)
# the land Poland lost in the east (1938 Poland outside the 1945 borders): strong orange
m38, m45 = mask('pl38'), mask('pl45')
lost = ImageChops.subtract(m38, m45)
land.paste(Image.new('RGB', (W, H), (238, 128, 36)), (0, 0), lost)
# 1945 Poland in its flag
ys = [p[1] for r in rings('pl45') for p in r]
mid = (min(ys) + max(ys)) / 2
flag = Image.new('RGB', (W, H), (214, 22, 46))
ImageDraw.Draw(flag).rectangle((0, 0, W, mid), fill=(250, 250, 250))
land.paste(flag, (0, 0), m45)

land = relief_mul(land, 1.15)
sea = relief_mul(im, .35)
im = Image.composite(land, sea, landm).convert('RGBA')

# coast + borders
bd = ImageDraw.Draw(im)
for pts in borders:
    bd.line(pts + [pts[0]], fill=(80, 62, 40, 150), width=int(1.6 * SS), joint='curve')

# lost land: light hatch + dashed white edge of 1938 Poland
hatch = Image.new('L', (W, H), 0); hd = ImageDraw.Draw(hatch)
for x in range(-H, W, 16 * SS):
    hd.line((x, H, x + H, 0), fill=110, width=3 * SS)
im.alpha_composite(Image.merge('RGBA', (*Image.new('RGB', (W, H), (255, 236, 205)).split(), ImageChops.multiply(hatch, lost))))

def dashed(d, pts, w, col, on=18, off=12):
    acc, draw, L = 0.0, True, on * SS
    for a, b in zip(pts, pts[1:] + pts[:1]):
        seg = math.dist(a, b); t = 0.0
        while t < seg:
            step = min(L - acc, seg - t)
            p0 = (a[0] + (b[0] - a[0]) * t / seg, a[1] + (b[1] - a[1]) * t / seg)
            p1 = (a[0] + (b[0] - a[0]) * (t + step) / seg, a[1] + (b[1] - a[1]) * (t + step) / seg)
            if draw:
                d.line((p0, p1), fill=col, width=w)
            t += step; acc += step
            if acc >= L - 1e-6:
                acc, draw = 0.0, not draw
                L = (on if draw else off) * SS
ov = Image.new('RGBA', (W, H), (0, 0, 0, 0)); od = ImageDraw.Draw(ov)
dashed(od, rings('pl38')[0], 5 * SS, (255, 255, 255, 255))
ov.putalpha(ImageChops.multiply(ov.split()[3], ImageChops.invert(m45.filter(ImageFilter.MaxFilter(5)))))   # no old line inside new Poland
im.alpha_composite(ov)

# 1945 Poland: crisp white edge over a dark line, lifted with a shadow
sh = m45.filter(ImageFilter.GaussianBlur(10 * SS)).point(lambda v: v * .55)
edge = Image.new('RGBA', (W, H), (0, 0, 0, 0)); ed = ImageDraw.Draw(edge)
for r in rings('pl45'):
    ed.line(r + [r[0]], fill=(25, 20, 20, 255), width=8 * SS, joint='curve')
    ed.line(r + [r[0]], fill=(255, 255, 255, 255), width=4 * SS, joint='curve')
im.alpha_composite(edge)

# ---------- white arrows: the whole country pushed west
def bez(a, c, b, n=60):
    return [((1 - u) ** 2 * a[0] + 2 * (1 - u) * u * c[0] + u * u * b[0], (1 - u) ** 2 * a[1] + 2 * (1 - u) * u * c[1] + u * u * b[1]) for u in [i / n for i in range(n + 1)]]
arr = Image.new('RGBA', (W, H), (0, 0, 0, 0)); ad = ImageDraw.Draw(arr)
for (lo0, la0, lo1, la1, bend) in ((28.4, 53.9, 21.6, 53.55, -40), (29.6, 52.0, 22.6, 51.9, -34), (27.6, 50.0, 21.2, 50.35, -30)):
    A, B = P(lo0, la0), P(lo1, la1)
    C = ((A[0] + B[0]) / 2, (A[1] + B[1]) / 2 + bend * SS)
    pts = bez(A, C, B)
    ang = math.atan2(pts[-1][1] - pts[-5][1], pts[-1][0] - pts[-5][0])
    for wd, col in ((19, (20, 20, 24, 255)), (11, (255, 255, 255, 255))):
        ad.line(pts, fill=col, width=wd * SS, joint='curve')
        ext = (wd - 11) * SS * .6
        tip = (pts[-1][0] + (30 * SS + ext) * math.cos(ang), pts[-1][1] + (30 * SS + ext) * math.sin(ang))
        side = [(pts[-1][0] + (24 * SS + ext) * math.cos(ang + s), pts[-1][1] + (24 * SS + ext) * math.sin(ang + s)) for s in (1.85, -1.85)]
        ad.polygon([tip] + side, fill=col)
ash = arr.split()[3].filter(ImageFilter.GaussianBlur(6 * SS)).point(lambda v: v * .55)
im.alpha_composite(Image.merge('RGBA', (*Image.new('RGB', (W, H), (0, 0, 0)).split(), ash)), (3 * SS, 7 * SS))
im.alpha_composite(arr)

# ---------- portrait
if E('PORT', 'paint') == 'pipe':
    # the user's waist-up painted figure (made by the user in a free image app), cut out locally, on the right
    cut = Image.open(HERE + '/thumb_assets/stalin_pipe_cut.png').convert('RGBA')
    k = float(E('PK', .40)) * SS
    cut = cut.resize((int(cut.width * k), int(cut.height * k)), Image.LANCZOS)
    px = int(float(E('PX', 790)) * SS) - int(170 * k); py = int(float(E('PY', 40)) * SS) - int(170 * k)
    # soft warm glow behind the head so he pops off the map
    hx, hy = px + int(760 * k), py + int(700 * k)
    gw = Image.new('L', (W, H), 0); gd = ImageDraw.Draw(gw)
    R0 = int(float(E('GR', 380)) * SS)
    for i in range(60, 0, -1):
        r = R0 * i / 60
        gd.ellipse((hx - r * 1.1, hy - r, hx + r * 1.1, hy + r), fill=int(float(E('GA', 150)) * (1 - i / 60) ** 1.1))
    gw = gw.filter(ImageFilter.GaussianBlur(30 * SS))
    im.alpha_composite(Image.merge('RGBA', (*Image.new('RGB', (W, H), (235, 110, 40)).split(), gw)))
    fig = Image.new('RGBA', (W, H), (0, 0, 0, 0)); fig.paste(cut, (px, py))
    sh = fig.split()[3].filter(ImageFilter.GaussianBlur(16 * SS)).point(lambda v: v * .65)
    im.alpha_composite(Image.merge('RGBA', (*Image.new('RGB', (W, H), (0, 0, 0)).split(), sh)), (-12 * SS, 6 * SS))
    im.alpha_composite(fig)
elif E('PORT', 'paint') == 'paint':
    # painted portrait (ElevenLabs, Recraft): its smoky ember backdrop fades in toward the right edge,
    # then the cut-out figure sits on top, fully opaque, head in the upper right
    k = float(E('PK', .78)) * SS
    src = Image.open(HERE + '/thumb_assets/stalin_painted.jpg').convert('RGB')
    src = src.resize((int(src.width * k), int(src.height * k)), Image.LANCZOS)
    cut = Image.open(HERE + '/thumb_assets/stalin_painted_cut.png').convert('RGBA').resize(src.size, Image.LANCZOS)
    px = int(float(E('PX', 512)) * SS); py = int(float(E('PY', -12)) * SS)   # cap's flat top goes past the frame top
    yb0, yb1 = py + src.height - int(150 * SS), py + src.height   # the painting's bottom fades into dark smoke
    vf = Image.new('L', src.size, 255)
    vf.paste(Image.linear_gradient('L').transpose(Image.FLIP_TOP_BOTTOM).resize((src.width, yb1 - yb0)), (0, src.height - (yb1 - yb0)))
    cut.putalpha(ImageChops.multiply(cut.split()[3], vf))
    # backdrop: the painting's own smoke, only on the right, soft edge
    bx0, bx1 = int(float(E('B0', 700)) * SS), int(float(E('B1', 1000)) * SS)
    if E('BACK', 'smoke') == 'glow':
        # clean look: no painted backdrop, only a soft ember glow behind the head and a dark corner for the coat
        hx, hy = px + int(640 * k), py + int(330 * k)
        gw = Image.new('L', (W, H), 0); gd = ImageDraw.Draw(gw)
        R0 = int(430 * SS)
        for i in range(60, 0, -1):
            r = R0 * i / 60
            gd.ellipse((hx - r * 1.1, hy - r, hx + r * 1.1, hy + r), fill=int(165 * (1 - i / 60) ** 1.1))
        gw = gw.filter(ImageFilter.GaussianBlur(30 * SS))
        im.alpha_composite(Image.merge('RGBA', (*Image.new('RGB', (W, H), (235, 110, 40)).split(), gw)))
        cn = Image.new('L', (W, H), 0); cd = ImageDraw.Draw(cn)
        cd.ellipse((px + int(120 * SS), yb0 - int(40 * SS), W + int(260 * SS), H + int(360 * SS)), fill=235)
        cn = cn.filter(ImageFilter.GaussianBlur(45 * SS))
        im.alpha_composite(Image.merge('RGBA', (*Image.new('RGB', (W, H), (22, 20, 22)).split(), cn)))
    else:
        back = Image.new('RGBA', (W, H), (34, 30, 30, 255))
        sp = src.convert('RGBA'); sp.putalpha(vf)
        back.alpha_composite(sp, (max(px, 0), py) if py >= 0 else (px, 0), (0, 0 if py >= 0 else -py))
        ramp = Image.linear_gradient('L').rotate(90, expand=True).resize((bx1 - bx0, H)).point(lambda v: int(235 * (v / 255) ** 1.2))
        m = Image.new('L', (W, H), 0); m.paste(ramp, (bx0, 0)); m.paste(235, (bx1, 0, W, H))
        back.putalpha(ImageChops.multiply(back.split()[3], m))
        im.alpha_composite(back)
    fig = Image.new('RGBA', (W, H), (0, 0, 0, 0)); fig.paste(cut, (px, py))
    pad = fig.split()[3].filter(ImageFilter.GaussianBlur(18 * SS)).point(lambda v: v * .6)
    im.alpha_composite(Image.merge('RGBA', (*Image.new('RGB', (W, H), (0, 0, 0)).split(), pad)), (-14 * SS, 6 * SS))
    im.alpha_composite(fig)
else:
    p = Image.open(HERE + '/thumb_assets/stalin_ai_portrait.png').convert('RGBA').transpose(Image.FLIP_LEFT_RIGHT)
    p = p.crop((int(E('PC', 430)), 0, 1536, 1536))
    k = H * float(E('PK', 1.0)) / 1536
    p = p.resize((int(p.width * k), int(p.height * k)), Image.LANCZOS)
    px, py = W - p.width + int(float(E('PX', 20)) * SS), H - p.height
    fw = int(90 * SS)   # soft left edge only where the crop cuts the shoulder (below the face)
    hz = Image.linear_gradient('L').rotate(90, expand=True).resize((fw, p.height))
    vt = Image.linear_gradient('L').resize((fw, p.height)).point(lambda v: 255 if v < 150 else max(0, 255 - (v - 150) * 6))
    fade = ImageChops.lighter(hz, vt)
    a = p.getchannel('A'); a.paste(ImageChops.multiply(a.crop((0, 0, fw, p.height)), fade), (0, 0)); p.putalpha(a)
    x0 = px - 260 * SS     # smooth darkening toward the right edge so the face pops (no visible box)
    gl = Image.linear_gradient('L').rotate(90, expand=True).resize((W - x0, H))
    gl = gl.point(lambda v: int(120 * (v / 255) ** 1.4))
    dark = Image.new('L', (W, H), 0); dark.paste(gl, (x0, 0))
    im.alpha_composite(Image.merge('RGBA', (*Image.new('RGB', (W, H), (8, 10, 16)).split(), dark)))
    pad = 80 * SS
    al = Image.new('L', (p.width + 2 * pad, p.height + 2 * pad), 0); al.paste(p.split()[3], (pad, pad))
    ds = al.filter(ImageFilter.GaussianBlur(20 * SS)).point(lambda v: v * .75)
    sh_l = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    sh_l.paste(Image.merge('RGBA', (*Image.new('RGB', al.size, (0, 0, 0)).split(), ds)), (px - 18 * SS - pad, py + 6 * SS - pad))
    im.alpha_composite(sh_l)
    im.alpha_composite(p, (px, py))


# ---------- headline: clean, bottom-left, white + yellow
bot = Image.new('L', (W, H), 0); bd2 = ImageDraw.Draw(bot)
for i in range(60):
    bd2.rectangle((0, H - 300 * SS + i * 5 * SS, W, H), fill=int(140 * (i / 60) ** 1.6))
im.alpha_composite(Image.merge('RGBA', (*Image.new('RGB', (W, H), (5, 8, 14)).split(), bot.filter(ImageFilter.GaussianBlur(20 * SS)))))

def line(text, size, fill, x, y):
    f = MS(size)
    st = int(size * .085 * SS)
    b = f.getbbox(text, stroke_width=st)
    gg = Image.new('RGBA', (b[2] - b[0] + 40 * SS, b[3] - b[1] + 40 * SS), (0, 0, 0, 0))
    ImageDraw.Draw(gg).text((20 * SS - b[0], 20 * SS - b[1]), text, font=f, fill=fill, stroke_width=st, stroke_fill=(12, 12, 16))
    s = gg.split()[3].filter(ImageFilter.GaussianBlur(6 * SS)).point(lambda v: v * .9)
    im.alpha_composite(Image.merge('RGBA', (*Image.new('RGB', gg.size, (0, 0, 0)).split(), s)), (int(x * SS) + 4 * SS, int(y * SS) + 7 * SS))
    im.alpha_composite(gg, (int(x * SS), int(y * SS)))
    return (b[3] - b[1]) / SS

T1, T2 = E('T1', 'HOW STALIN'), E('T2', 'MOVED POLAND?')
FS = float(E('FS', 74))
h1 = line(T1, FS, (255, 255, 255, 255), 22, 720 - 2 * FS * 1.12 - 34)
line(T2, FS, (255, 210, 30, 255), 22, 720 - FS * 1.12 - 34)

o = im.convert('RGB').resize((1280, 720), Image.LANCZOS)
o.save(out, quality=95)
o.resize((320, 180), Image.LANCZOS).save(out.replace('.jpg', '_phone.jpg'), quality=92)
print('wrote', out)

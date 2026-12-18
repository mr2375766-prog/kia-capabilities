"""Timeline checker for REDRAWN videos (style guide v2, references/STYLE_GUIDE_V2.md).
Runs on project.json before rendering; optionally on the mixer's sound-event list.
usage: python3 lint.py project.json [sfx_events.json]   (exit code 1 if any FAIL)

Text sizes are the smallest text each scene draws, taken from the engine's draw code
(rtag second line = size2 or 0.92*size, count label = lsize or 0.33*size, leader sub-line = ssize or 0.62*size, lower3 sub-line = 0.62*size,
icon label = lsize or 36). Map labels (maptext) scale with the camera, so they are only counted here."""
import json, sys, collections

P = json.load(open(sys.argv[1]))
EV = json.load(open(sys.argv[2])) if len(sys.argv) > 2 else None
DUR = P.get('duration') or 1
MIN = DUR / 60
t0 = lambda s: s['t'][0] if isinstance(s['t'], list) else s['t']
SC = sorted([s for s in P['scenes'] if 't' in s], key=t0)          # blur spans and subtitle lists have no single time
rows = []                      # (status, check, detail)
def add(ok, check, detail, warn=False): rows.append(('PASS' if ok else ('WARN' if warn else 'FAIL'), check, detail))
def per_min_window(times, w=60):
    times = sorted(times); best = 0; j = 0
    for i, t in enumerate(times):
        while times[j] < t - w: j += 1
        best = max(best, i - j + 1)
    return best

# --- technique budgets --------------------------------------------------------------------
flags = [t0(s) for s in SC if (s['type'] == 'zflag' and not s.get('cont') and (s.get('alpha') or 1) >= .8)
         or (s['type'] == 'zflag2' and s.get('reveal', 'circle') != 'cut' and (s.get('alpha') or .82) >= .8)]
add(len(flags) / max(MIN, 1) <= 2 and per_min_window(flags) <= 2, 'flag reveals <= 2/min', f'{len(flags)} in {DUR/60:.1f} min = {len(flags)/MIN:.1f}/min, worst 60 s: {per_min_window(flags)}')
icons = [t0(s) for s in SC if s['type'] == 'icon']
add(len(icons) / MIN <= 1, 'icons <= 1/min', f'{len(icons)} = {len(icons)/MIN:.1f}/min')
fl = [t0(s) for s in SC if s['type'] == 'flash']
add(len(fl) <= 3, 'white flashes <= 3 per video', f'{len(fl)}')

# --- text ------------------------------------------------------------------------------------
def smallest(s):
    t, z = s['type'], s.get('size')
    if t == 'rtag': z = z or 60; return min(z, s.get('size2') or z * .92)
    if t == 'count': z = z or 170; return s.get('lsize') or z * .33 if s.get('label') else z
    if t == 'leader': z = z or 46; return min(z, s.get('ssize') or z * .62) if s.get('sub') else z
    if t == 'lower3': z = z or 50; return z * .62 if s.get('sub') else z
    if t == 'icon': return (s.get('lsize') or 36) if s.get('label') else None
    if t == 'title': return min(l[1] for l in s['lines'] if isinstance(l, list) and len(l) > 1)
    if t in ('nslam', 'bubble', 'measure'): return z or {'nslam': 150, 'bubble': 46, 'measure': 56}[t]
    if t == 'ytag': z = z or 58; return z * .66 if s.get('label') else z
    if t == 'rename': return min(s.get('osize') or 52, z or 78, (s.get('ssize') or 40) if s.get('sub') else 999)
    if t == 'photo': return (s.get('csize') or 40) if s.get('caption') or s.get('names') else None
    if t == 'shift': return (z or 72) if s.get('label') else None
    if t == 'flow': return (s['label'].get('size') or 44) if s.get('label') else None
    if t == 'bigyear': return z or 170
    if t == 'xcard': return z or 52
    if t == 'crowd': return min([(g['label'].get('size') or 42) for g in s.get('groups', []) if g.get('label')] or [None]) if any(g.get('label') for g in s.get('groups', [])) else None
    if t == 'flapcard': return min((s.get('plate') or 84) * .62, (s.get('plate2') or 60) * .62 if s.get('old2') else 999)
    if t == 'citybadge': return min(z or 58, s.get('ssize') or 38)
    if t == 'fchip': return min(z or 50, s.get('ssize') or 38) if s.get('text') else None
    if t == 'ptile': return min((s.get('size') or 240) * .115, s.get('ssize') or 40)
    return None
TEXT = ('nslam', 'maptext', 'leader', 'rtag', 'count', 'lower3', 'title', 'stamp', 'bubble', 'pills', 'measure', 'icon', 'ytag', 'rename', 'photo', 'shift', 'flow', 'mapswap',
        'bigyear', 'xcard', 'crowd', 'flapcard', 'citybadge', 'ptile', 'fchip')
small = [(t0(s), s['type'], round(smallest(s))) for s in SC if s['type'] in TEXT and smallest(s) and smallest(s) < 36]
add(not small, 'all text >= 36 px', f'{len(small)} scenes under 36 px' + (': ' + ', '.join(f'{t:.0f}s {k} {z}px' for t, k, z in small[:8]) + (' ...' if len(small) > 8 else '') if small else ''))
txt = [s for s in SC if s['type'] in TEXT and s['type'] != 'icon' and not s.get('yeartag') and s['type'] != 'ytag' and (smallest(s) is not None or s['type'] in ('nslam', 'title', 'count', 'rtag', 'maptext', 'mapswap'))]
# labels of one beat that share a 'grp' id (e.g. three river names, a pair of dates) count as one text event
_seen, _t = set(), []
for s in txt:
    g = s.get('grp')
    if g is None or g not in _seen: _t.append(s)
    if g is not None: _seen.add(g)
txt = _t
rep = [(t0(b), b['type']) for a, b in zip(txt, txt[1:]) if a['type'] == b['type'] and t0(b) - t0(a) < 20]
add(len(rep) <= len(txt) * .1, 'same text preset not repeated within 20 s', f'{len(rep)} repeats of {len(txt)} text events' + (': ' + ', '.join(f'{t:.0f}s {k}' for t, k in rep[:8]) + (' ...' if len(rep) > 8 else '') if rep else ''))
add(len(txt) / MIN <= 12, 'text events <= 12/min (key points only)', f'{len(txt)} = {len(txt)/MIN:.1f}/min', warn=True)

# --- camera ----------------------------------------------------------------------------------
C = P.get('cam2') or {}
st = C.get('start', {}); pit, hd = st.get('pitch', 70), st.get('head', 0)
cls = lambda p: 'wide' if p >= 75 else 'oblique' if p >= 55 else 'low' if p >= 30 else 'horizon'
moves = []
for m in C.get('moves', []):
    p2, h2 = m.get('pitch', pit), m.get('head', hd)
    moves.append((m['t'], cls(p2) if abs(h2 - hd) < 25 else 'orbit', p2, h2, abs(p2 - pit) < 6 and abs(h2 - hd) < 8))
    pit, hd = p2, h2
if moves:
    heads = [m[3] for m in moves]
    add(max(heads) - min(heads) >= 60, 'camera heading range >= 60 deg', f'{min(heads):.0f} .. {max(heads):.0f} deg')
    same = sum(1 for a, b in zip(moves, moves[1:]) if a[1] == b[1] and b[4])
    add(same <= len(moves) * .25, 'consecutive moves not at the same angle', f'{same} of {len(moves)} moves keep the same shot type and angle')
    bad = []
    for k in range(int(DUR // 60)):
        kinds = {m[1] for m in moves if k * 60 <= m[0] < (k + 1) * 60}
        if len(kinds) < 3: bad.append(f'{k}:{"/".join(sorted(kinds)) or "-"}')
    add(not bad, '>= 3 shot types per minute', f'{len(bad)} of {int(DUR // 60)} minutes fail' + (': ' + ', '.join(bad[:6]) + (' ...' if len(bad) > 6 else '') if bad else ''))
    use = collections.Counter(m[1] for m in moves)
    rows.append(('INFO', 'shot types used', ', '.join(f'{k} {v}' for k, v in use.most_common())))

# --- sound -----------------------------------------------------------------------------------
if EV is not None:
    ev = EV if isinstance(EV, list) else EV.get('events', [])
    ts = [e[0] if isinstance(e, list) else e.get('t') for e in ev]
    add(len(ts) / MIN <= 25, 'sound effects <= 25/min', f'{len(ts)} = {len(ts)/MIN:.0f}/min, worst 60 s: {per_min_window(ts)}')
    names = collections.Counter(e[1] if isinstance(e, list) else e.get('name') for e in ev)
    rows.append(('INFO', 'most used sounds', ', '.join(f'{k} {v}' for k, v in names.most_common(6))))

w = max(len(r[1]) for r in rows)
for s, c, d in rows: print(f'{s:4s}  {c:<{w}}  {d}')
fails = sum(r[0] == 'FAIL' for r in rows)
print(f'\n{fails} FAIL, {sum(r[0] == "WARN" for r in rows)} WARN')
sys.exit(1 if fails else 0)

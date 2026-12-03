#!/usr/bin/env python3
"""Redraws the streets so they read like the real neighborhood: every street a clean, even ribbon down its own centre line,
as wide as its kind of street, with its sidewalks; the main road, the through avenues and the quiet side streets told
apart; houses turned to face their own street; and the real shops, churches, schools and gas stations found and given
invented names. Writes src/streets.js, which replaces MAPDATA's traced streets when the game loads.

    python3 tools/streets.py area.json south.json fit.json

area.json, south.json: OpenStreetMap data for the area (the same files osmgen.py and osmextend.py read). fit.json: the
fit from latitude/longitude to screenshot pixels. Only pixel shapes, street kinds and invented names are written: no
coordinates and no real names leave this script. Needs pillow, numpy, scipy."""
import sys, json, math, pathlib, re
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as ndi
from collections import Counter, defaultdict

root = pathlib.Path(__file__).resolve().parent.parent
def js(name):
    s = (root / 'src' / name).read_text(); i = s.index('{'); return json.JSONDecoder().raw_decode(s[i:])[0]
D, E = js('mapdata.js'), js('mapext.js')
# the town as the game builds it: the south strip added, then everything moved down for the north side of the main road
NYV = 0
MAPDATA_H0 = D['h']; MAPDATA_EXTRA = {k: list(D.get(k, [])) for k in ('court', 'dirt')}
if (root / 'src/mapnorth.js').exists():
    NN = js('mapnorth.js'); NYV = NN['h']
    def sh4(L):
        for i in range(1, len(L), 4): L[i] += NYV
    for k in ('road', 'walk', 'lot', 'park', 'houses', 'blocks'):
        D[k] = D[k] + E[k]; sh4(D[k]); D[k] += NN.get(k, [])
    D['faces'] = D['faces'] + E['faces'] + NN['faces']
    D['nodes'] = [[n[0], n[1] + NYV] for n in D['nodes'] + E['nodes']] + NN['nodes']
    D['edges'] = [e[:3] + [[v + (NYV if j % 2 else 0) for j, v in enumerate(e[3])]] + e[4:] for e in D['edges'] + E['edges']] + NN['edges']
    D['h'] += E['h'] + NYV
    E = {'h': 0, 'road': [], 'walk': [], 'lot': [], 'park': [], 'houses': [], 'blocks': [], 'faces': [], 'nodes': [], 'edges': [],
         'streets': [[s_[0], s_[1], s_[2] + NYV, s_[3], s_[4] + NYV] for s_ in E['streets']]}
F = json.load(open(sys.argv[3]))
els = {}
for f in sys.argv[1:3]:
    for e in json.load(open(f))['elements']: els[(e['type'], e['id'])] = e
N = {i: (e['lat'], e['lon']) for (t, i), e in els.items() if t == 'node' and 'lat' in e}
def proj(lat, lon):
    u = (lon - F['lon0']) * F['sc']; v = (F['lat0'] - lat) * F['sc'] * F['K']; c, s_ = math.cos(F['rot']), math.sin(F['rot'])
    return F['tx'] + c * u - s_ * v, F['ty'] + s_ * u + c * v + NYV
W, H = D['w'], D['h'] + E['h']
def rects_mask(*Ls):
    m = np.zeros((H, W), bool)
    for L in Ls:
        for i in range(0, len(L), 4):
            x, y, w, h = L[i:i + 4]; m[max(0, y):y + h, max(0, x):x + w] = True
    return m
def to_rects(m):
    """the mask as rectangles x,y,w,h (rows of runs merged downward), small to store"""
    out, open_ = [], {}
    for y in range(H):
        row = m[y]; runs = []
        if row.any():
            d = np.diff(np.concatenate([[0], row.view(np.int8), [0]])); s = np.where(d == 1)[0]; e = np.where(d == -1)[0]; runs = list(zip(s, e))
        nxt = {}
        for a, b in runs:
            k = (int(a), int(b))
            if k in open_: nxt[k] = open_[k]; nxt[k][3] += 1
            else: nxt[k] = [int(a), y, int(b - a), 1]
        for k, r in open_.items():
            if k not in nxt: out.extend(r)
        open_ = nxt
    for r in open_.values(): out.extend(r)
    return out

road0 = rects_mask(D['road'], E['road'])
bldg = rects_mask(D['houses'], E['houses'], D['blocks'], E['blocks'])
lotm = rects_mask(D['lot'], E['lot'])
nodes = D['nodes'] + E['nodes']; edges = D['edges'] + E['edges']

# ---------------- the real streets, by kind ----------------
KIND = {'primary': 3, 'primary_link': 3, 'secondary': 3, 'secondary_link': 3, 'trunk': 3, 'trunk_link': 3, 'tertiary': 2, 'tertiary_link': 2,
        'residential': 1, 'unclassified': 1, 'living_street': 1, 'motorway': 4, 'motorway_link': 4}
lab = np.zeros((H, W), np.int32); dl = Image.new('I', (W, H), 0); dd = ImageDraw.Draw(dl); ways = [None]
service = []
for (t, i), e in els.items():
    if t != 'way': continue
    tg = e.get('tags', {}); h = tg.get('highway')
    p = [proj(*N[n]) for n in e['nodes'] if n in N]
    if len(p) < 2: continue
    if h == 'service' and tg.get('service') in (None, 'alley', 'parking_aisle', 'drive-through'): service.append(p)
    if h not in KIND: continue
    ways.append((KIND[h], tg.get('name', '') or ('#%d' % i)))
    dd.line(p, fill=len(ways) - 1, width=1)
lab = np.array(dl, np.int32)
dist_way, (iy, ix) = ndi.distance_transform_edt(lab == 0, return_indices=True)

def samples(poly, step=2.0):
    out = []
    for a, b in zip(poly, poly[1:]):
        n = max(1, int(math.hypot(b[0] - a[0], b[1] - a[1]) / step))
        for k in range(n): out.append((a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n))
    out.append(poly[-1]); return out
def dp(poly, eps):
    if len(poly) < 3: return poly
    a, b = np.array(poly[0]), np.array(poly[-1]); ab = b - a; L = np.hypot(*ab) or 1e-9; best, bi = -1, 0
    for k in range(1, len(poly) - 1):
        q = np.array(poly[k]) - a; d = abs(ab[0] * q[1] - ab[1] * q[0]) / L
        if d > best: best, bi = d, k
    if best <= eps: return [poly[0], poly[-1]]
    return dp(poly[:bi + 1], eps)[:-1] + dp(poly[bi:], eps)

clear = ndi.distance_transform_edt(~bldg)
HW = {1: 4.5, 2: 5.5, 3: 7.0}
info = []
for ei, e in enumerate(edges):
    poly = [(e[3][k], e[3][k + 1]) for k in range(0, len(e[3]), 2)]
    S = samples(poly); votes = Counter(); names = Counter()
    for x, y in S:
        xi, yi = int(min(W - 1, max(0, x))), int(min(H - 1, max(0, y)))
        if dist_way[yi, xi] <= 9:
            w = ways[lab[iy[yi, xi], ix[yi, xi]]]; votes[w[0]] += 1; names[w[1]] += 1
    fast = len(e) > 4 and e[4] == 'm'
    k = 4 if fast else (votes.most_common(1)[0][0] if votes and sum(votes.values()) > len(S) * .4 else 1)
    nm = names.most_common(1)[0][0] if names and sum(names.values()) > len(S) * .4 else ''
    sm = dp(poly, 1.1)
    if k == 4: hw = e[2]
    else:
        room = min(clear[int(min(H - 1, max(0, y))), int(min(W - 1, max(0, x)))] for x, y in samples(sm, 3)[2:-2] or S) if len(S) > 4 else 99
        hw = max(min(HW[k], room - 2.2), min(e[2], HW[k]), 3.2)
    info.append({'a': e[0], 'b': e[1], 'p': sm, 'k': k, 'hw': round(float(hw), 2), 'name': nm, 'old': e[2]})
deg = Counter()
for e in info: deg[e['a']] += 1; deg[e['b']] += 1
# a street that stops just short of the side or bottom of the map runs on to it (the data ran out, the street did not)
for e in info:
    for end in ('a', 'b'):
        if deg[e[end]] != 1 or len(e['p']) < 2: continue
        P = e['p']; (ax, ay), (bx, by) = (P[0], P[1]) if end == 'a' else (P[-1], P[-2])
        dx, dy = ax - bx, ay - by; l = math.hypot(dx, dy) or 1; dx, dy = dx / l, dy / l; t = None
        if ax > W - 30 and dx > .3: t = (W + 2 - ax) / dx
        elif ax < 30 and dx < -.3: t = (-2 - ax) / dx
        elif ay > H - 30 and dy > .3: t = (H + 2 - ay) / dy
        if t is None or t > 220: continue
        q = (ax + dx * t, ay + dy * t)
        # a long way on only where the trace (or the strip's own data) has pavement all along it
        if t > 40:
            sm_ = [(ax + dx * u, ay + dy * u) for u in np.arange(4, t - 2, 3)]
            on = sum(1 for x_, y_ in sm_ if 0 <= int(y_) < H and 0 <= int(x_) < W and road0[int(y_), int(x_)])
            if on < len(sm_) * .8: continue
        if end == 'a': e['p'] = [q] + P
        else: e['p'] = P + [q]

# ---------------- the road surface ----------------
SS = 4
img = Image.new('L', (W * SS, H * SS), 0); kimg = Image.new('L', (W * SS, H * SS), 0)
di, dk = ImageDraw.Draw(img), ImageDraw.Draw(kimg)
def stroke(d, p, hw, v):
    q = [(x * SS, y * SS) for x, y in p]; d.line(q, fill=v, width=max(1, int(round(hw * 2 * SS))))
    for x, y in q: d.ellipse([x - hw * SS, y - hw * SS, x + hw * SS, y + hw * SS], fill=v)
for e in sorted(info, key=lambda e: 0 if e['k'] == 4 else e['k']):        # the highway first: a street crossing it is a bridge over it
    stroke(di, e['p'], e['hw'], 255); stroke(dk, e['p'], e['hw'], e['k'])
# dead ends: where the trace has a round turnaround, keep it round
dt0 = ndi.distance_transform_edt(road0)
for e in info:
    for end, (x, y) in ((e['a'], e['p'][0]), (e['b'], e['p'][-1])):
        if deg[end] != 1 or e['k'] == 4: continue
        x0, y0 = int(x), int(y); win = dt0[max(0, y0 - 8):y0 + 9, max(0, x0 - 8):x0 + 9]
        r = float(win.max()) if win.size else 0
        if r > e['hw'] + 1.5:
            # a round turnaround centred on the end of the street (not on the trace's lumpy middle), as wide as there is room for
            cx, cy = x, y; r = min(r, e['hw'] * 2.1, max(e['hw'] + 1.5, float(clear[int(min(H - 1, cy)), int(min(W - 1, cx))]) - 3))
            di.ellipse([(cx - r) * SS, (cy - r) * SS, (cx + r) * SS, (cy + r) * SS], fill=255); dk.ellipse([(cx - r) * SS, (cy - r) * SS, (cx + r) * SS, (cy + r) * SS], fill=e['k'])
road = np.array(img.resize((W, H), Image.BOX)) >= 128
kind = np.array(kimg.resize((W, H), Image.NEAREST))
# traced pavement no street explains (parking entrances, the odd wide apron) stays, as lot
dnew = ndi.distance_transform_edt(~road)
left = road0 & (dnew > 2) & ~road
labl, n = ndi.label(left); sz = ndi.sum(left, labl, range(1, n + 1)); keep = np.zeros_like(left)
for i, s_ in enumerate(sz):
    if s_ >= 40: keep |= labl == i + 1
print('streets', len(info), 'kinds', Counter(e['k'] for e in info), 'leftover pavement kept as lot', int(keep.sum()), 'dropped', int(left.sum() - keep.sum()))
# long thin leftovers are bits of street the network lost (a street end at the map side, the highway's last stretch):
# street again, of the kind they run into
labl2, n2 = ndi.label(keep); strip_ = np.zeros_like(keep); kfix = np.zeros((H, W), np.uint8)
for i in range(1, n2 + 1):
    m_ = labl2 == i; ys, xs = np.where(m_); L_ = max(xs.max() - xs.min(), ys.max() - ys.min()) + 1
    if L_ >= 25 and m_.sum() / L_ <= 16:
        strip_ |= m_; near_ = kind[ndi.binary_dilation(m_, iterations=3) & road]
        kfix[m_] = 4 if (near_ == 4).any() else Counter(near_.tolist()).most_common(1)[0][0] if len(near_) else 1
print('lost bits of street put back', int(strip_.sum()), 'px')
road |= strip_; keep &= ~strip_; kind = np.where(strip_, kfix, kind)
road &= ~bldg
kind = np.where(road, np.where(kind == 0, 1, kind), 0).astype(np.uint8)

# ---------------- sidewalks: a strip two steps wide along both sides of every street but the highway ----------------
fastm = np.zeros((H, W), bool); fi = Image.new('L', (W, H), 0); fd = ImageDraw.Draw(fi)
for e in info:
    if e['k'] == 4: fd.line(e['p'], fill=255, width=int(e['hw'] * 2 + 7))
fastm = np.array(fi) > 0
walk = (dnew > 0) & (dnew <= 2.3) & ~road & ~bldg & ~lotm & ~keep & ~fastm
print('road px', int(road.sum()), 'was', int(road0.sum()), 'walk px', int(walk.sum()))

# ---------------- houses along the empty street fronts of the parts made from OpenStreetMap (north and south strips) ----------------
# OSM maps few houses there; real streets are lined with them. The traced middle of town is left exactly as traced.
def jsraw(name):
    t = (root / 'src' / name).read_text(); i = t.index('{'); return json.JSONDecoder().raw_decode(t[i:])[0]
O = jsraw('osmdata.js'); keepout = np.zeros((H, W), bool)
for k in ('water', 'wood', 'trail'):
    L = O[k]
    for i in range(0, len(L), 4):
        x, y, w, h = L[i:i + 4]; keepout[max(0, y + NYV):y + NYV + h, max(0, x):x + w] = True
for L, dy in ((D['park'], 0), ([v for k in ('court', 'dirt') for v in MAPDATA_EXTRA.get(k, [])], NYV)):
    for i in range(0, len(L), 4):
        x, y, w, h = L[i:i + 4]; keepout[max(0, y + dy):y + dy + h, max(0, x):x + w] = True
for pt in O['pitches']: cx, cy = pt['c']; keepout[max(0, int(cy + NYV - 40)):int(cy + NYV + 40), max(0, int(cx - 40)):int(cx + 40)] = True
for q in O['plays'] + O['shelters']: keepout[max(0, int(q[1] + NYV - 10)):int(q[1] + NYV + q[3] + 10), max(0, int(q[0] - 10)):int(q[0] + q[2] + 10)] = True
if NYV: keepout[:NYV] |= ~(np.arange(NYV)[:, None] >= np.interp(np.arange(W), np.arange(0, W, 8)[:len(NN['edge'])], NN['edge'])[None, :] + 6)
ytrace0, ytrace1 = NYV, NYV + MAPDATA_H0                       # the traced rows: untouched
busy = ndi.binary_dilation(road | walk | bldg | lotm | keep | keepout, iterations=2)
busy[ytrace0:ytrace1] = True
xh, xf = [], []
for e in info:
    if e['k'] not in (1, 2): continue
    P = e['p']; hw = e['hw']
    for k in range(1, len(P)):
        (ax, ay), (bx, by) = P[k - 1], P[k]; l = math.hypot(bx - ax, by - ay)
        if l < 8: continue
        tx, ty = (bx - ax) / l, (by - ay) / l; nx, ny = -ty, tx; s_ = 9.0
        while s_ < l - 6:
            for sd in (-1, 1):
                horiz = abs(tx) > abs(ty); hwid, hdep = (16, 13) if horiz else (13, 16)
                off = hw + 2.3 + 5 + (hwid * abs(nx) + hdep * abs(ny)) / 2   # the house's half-size across the street's line
                cx, cy = ax + tx * s_ + nx * sd * off, ay + ty * s_ + ny * sd * off
                x0, y0 = int(cx - hwid / 2), int(cy - hdep / 2)
                if x0 < 2 or y0 < 2 or x0 + hwid > W - 2 or y0 + hdep > H - 2: continue
                if busy[y0 - 1:y0 + hdep + 1, x0 - 1:x0 + hwid + 1].any(): continue
                xh += [x0, y0, hwid, hdep]; busy[y0 - 4:y0 + hdep + 4, x0 - 4:x0 + hwid + 4] = True
                vx, vy = -nx * sd, -ny * sd                       # the street is back the way we came
                xf.append((0 if vy > 0 else 1) if abs(vy) >= abs(vx) else (2 if vx > 0 else 3))
            s_ += 20
print('houses added along empty street fronts', len(xf), 'busy share south', round(float(busy[NYV+MAPDATA_H0:].mean()),2), 'keepout share', round(float(keepout[NYV+MAPDATA_H0:].mean()),2))

# ---------------- houses face their own street ----------------
dr, (ry, rx) = ndi.distance_transform_edt(~road, return_indices=True)
HS = D['houses'] + E['houses']; faces = []; changed = 0; old = D['faces'] + E['faces']
for i in range(0, len(HS), 4):
    x, y, w, h = HS[i:i + 4]
    # straight out of which side is a street soonest (a front walk runs straight out); if none is close, the nearest one any way
    best = None
    for (px, py, dx, dy, f) in ((x + w / 2, y + h, 0, 1, 0), (x + w / 2, y, 0, -1, 1), (x + w, y + h / 2, 1, 0, 2), (x, y + h / 2, -1, 0, 3)):
        for t in range(1, 40):
            xi, yi = int(px + dx * t), int(py + dy * t)
            if not (0 <= xi < W and 0 <= yi < H): break
            if road[yi, xi]:
                if best is None or t < best[0] - .5: best = (t, f)
                break
    if best is None:
        for (px, py, f) in ((x + w / 2, y + h, 0), (x + w / 2, y - 1, 1), (x + w, y + h / 2, 2), (x - 1, y + h / 2, 3)):
            xi, yi = int(min(W - 1, max(0, px))), int(min(H - 1, max(0, py))); d = dr[yi, xi]
            if best is None or d < best[0] - .5: best = (d, f)
    faces.append(best[1]); changed += best[1] != old[i // 4]
print('houses', len(faces), 'turned to their street', changed)

# ---------------- names: keep the invented names the town already has, invent the rest ----------------
src = (root / 'src/world.js').read_text()
m = re.search(r'const STREETS=(\[.*?\]\]);', src, re.S); OLD = [[o[0], o[1], o[2] + NYV, o[3], o[4] + NYV] for o in json.loads(m.group(1).replace("'", '"'))] + E['streets']
def seg_d(px, py, s):
    vx, vy = s[3] - s[1], s[4] - s[2]; L = vx * vx + vy * vy or 1; t = max(0, min(1, ((px - s[1]) * vx + (py - s[2]) * vy) / L))
    return math.hypot(px - s[1] - vx * t, py - s[2] - vy * t)
groups = defaultdict(list)
for k, e in enumerate(info):
    if e['name']: groups[e['name']].append(k)
    else: groups['#e%d' % k].append(k)
POOL = ['BUTTERCUP LN', 'THISTLE WAY', 'MOTH AVE', 'PURR ST', 'NAPTIME CT', 'BIRDBATH RD', 'TUNA TER', 'CATNIP LN', 'MOUSER ST',
        'KIBBLE CT', 'TWINE ST', 'SUNSPOT AVE', 'YARN DR', 'BELL ST', 'GINGER AVE', 'WILLOW DR', 'FERN ST', 'CLOVER CT', 'BRAMBLE LN',
        'POPPY ST', 'ACORN DR', 'HAZEL AVE', 'LILAC LN', 'TULIP CT', 'MINNOW ST', 'WREN AVE', 'FINCH ST', 'PEBBLE LN', 'MEADOW DR',
        'HONEYBEE ST', 'DANDELION AVE', 'NUTMEG CT', 'PAWPRINT LN', 'COTTONTAIL DR', 'FIREFLY ST', 'BLUEJAY AVE', 'HOLLOW LN', 'RIDGE CT']
base = lambda n: n.split()[0]
POOL = [p for p in POOL if base(p) not in set(base(o[0]) for o in OLD)]
used = set(); names = {}
order = sorted(groups, key=lambda g: -sum(len(samples(info[k]['p'], 4)) for k in groups[g]))
for g in order:
    pts = [pt for k in groups[g] for pt in samples(info[k]['p'], 4)]
    if len(pts) < 8 and g.startswith('#e'): names[g] = ''; continue
    v = Counter()
    for px, py in pts:
        b = min(OLD, key=lambda s: seg_d(px, py, s));
        if seg_d(px, py, b) < 9: v[b[0]] += 1
    pick = next((nm for nm, c in v.most_common() if c > len(pts) * .3 and nm not in used), None)
    if not pick: pick = next(p for p in POOL if p not in used)
    used.add(pick); names[g] = pick
NAMES = sorted(set(n for n in names.values() if n)); NI = {n: i for i, n in enumerate(NAMES)}
print('street names', len(NAMES), 'kept', len(used & set(s[0] for s in OLD)))

# ---------------- shops, churches, schools: real places, invented names ----------------
POI = {'supermarket': ('grocery', 'GREENLEAF GROCERY'), 'convenience': ('corner', 'THE CORNER MART'), 'variety_store': ('dollar', 'BARGAIN BIN'),
       'charity': ('thrift', 'THE THRIFT STORE'), 'pet': ('pet', 'WHISKERS PET SUPPLY'), 'pet_grooming': ('groom', 'FLUFF & BUFF GROOMING'),
       'hairdresser': ('salon', 'SNIP SALON'), 'money_lender': ('office', 'QUICK CASH'), 'fast_food': ('food', 'THE BURGER SHACK'),
       'restaurant': ('food', 'MAMA RIGATONI'), 'pub': ('food', 'THE TIPSY OWL'), 'bank': ('bank', 'FIRST ACORN BANK'), 'fuel': ('gas', 'FILL-UP GAS'),
       'place_of_worship': ('church', 'GROVE CHAPEL'), 'school': ('school', 'THE SCHOOL'), 'post_office': ('post', 'THE POST OFFICE'),
       'dentist': ('office', 'BRIGHT SMILE DENTAL')}
EXTRA = {'food': ['THE BURGER SHACK', 'TACO TRUCK STOP', 'PIZZA PALACE', 'MAMA RIGATONI', 'THE TIPSY OWL'], 'salon': ['SNIP SALON', 'CURL UP & DYE', 'THE MANE EVENT'],
         'church': ['GROVE CHAPEL', 'ST. FRANCIS CHURCH'], 'gas': ['FILL-UP GAS', 'GAS & GO'], 'school': ['THE SCHOOL', 'FAIRLOOK ELEMENTARY']}
shops = []; seenk = Counter()
for (t, i), e in els.items():
    tg = e.get('tags', {}); key = tg.get('shop') or tg.get('amenity')
    if key not in POI: continue
    if t == 'node':
        if i not in N: continue
        x, y = proj(*N[i]); fp = None
    elif t == 'way':
        p = [proj(*N[n]) for n in e['nodes'] if n in N]
        if not p: continue
        x = sum(a for a, b in p) / len(p); y = sum(b for a, b in p) / len(p); fp = p
    else: continue
    if not (0 <= x < W and 0 <= y < H): continue
    kd, nm = POI[key]
    if kd in EXTRA: L = EXTRA[kd]; nm = L[seenk[kd] % len(L)]
    seenk[kd] += 1
    shops.append([nm, kd, round(x, 1), round(y, 1)])
# a shop on the map sits on the traced building nearest its spot
BL = D['blocks'] + E['blocks']; HB = HS
def near_blds(x, y):
    out = []
    for L, t in ((BL, 'b'), (HB, 'h')):
        for i in range(0, len(L), 4):
            bx, by, bw, bh = L[i:i + 4]; d = math.hypot(max(bx - x, 0, x - bx - bw), max(by - y, 0, y - by - bh))
            if d <= 25: out.append((d, t, i // 4, bx + bw / 2, by + bh / 2))
    return sorted(out)
out_shops = []; taken = set()
for nm, kd, x, y in shops:
    if kd == 'food' and math.hypot(x - 46, y - 312 - NYV) < 70: continue      # the game's own drive-thru stands for this one
    if any(o[0] == nm for o in out_shops): continue
    c = next((c for c in near_blds(x, y) if (c[1], c[2]) not in taken), None)   # a shop already there: the next building over
    if not c: continue
    d, t, i, bx, by = c; taken.add((t, i)); out_shops.append([nm, kd, t, i, round(bx, 1), round(by, 1)])
print('shops placed', len(out_shops), Counter(s[1] for s in out_shops))

# ---------------- write ----------------
R = lambda v: round(float(v), 1)
outE = [[e['a'], e['b'], e['hw'], [R(c) for pt in e['p'] for c in pt], 'm' if e['k'] == 4 else '', e['k'],
         NI.get(names.get(e['name'] or '#e%d' % k, ''), -1)] for k, e in enumerate(info)]
kr = {str(k): to_rects(kind == k) for k in (1, 2, 3, 4)}
data = {'road': to_rects(road), 'walk': to_rects(walk), 'lot': to_rects(keep & ~bldg), 'kind': kr, 'edges': outE, 'faces': faces, 'names': NAMES, 'shops': out_shops, 'xhouses': xh, 'xfaces': xf}
txt = ('/* Generated by tools/streets.py from OpenStreetMap (c) OpenStreetMap contributors, ODbL - do not edit by hand.\n'
       '   The streets as clean ribbons down their centre lines, each as wide as its kind (1 side street, 2 avenue, 3 main road,\n'
       '   4 highway), sidewalks along them, which way each house faces, invented street names, and the shops and other real\n'
       '   places (invented names) on the buildings they are in. Replaces the traced streets in MAPDATA. */\n'
       "'use strict';\nconst STREETMAP=" + json.dumps(data, separators=(',', ':')) + ';\n'
       '(()=>{const D=MAPDATA,S=STREETMAP;D.road=S.road;D.walk=S.walk;D.lot=D.lot.concat(S.lot);D.edges=S.edges;D.faces=S.faces;D.houses.push(...S.xhouses);D.faces.push(...S.xfaces)})();\n')
(root / 'src/streets.js').write_text(txt); print('wrote src/streets.js', len(txt), 'bytes')
# a picture to check by eye (kept out of the repo)
if len(sys.argv) > 4:
    im = np.zeros((H, W, 3), np.uint8); im[:] = (40, 70, 40); im[walk] = (170, 168, 158); im[keep] = (90, 90, 100)
    for k, c in ((1, (95, 95, 102)), (2, (70, 70, 80)), (3, (40, 40, 48)), (4, (60, 30, 60))): im[kind == k] = c
    im[bldg] = (200, 150, 120)
    Image.fromarray(im).save(sys.argv[4])

#!/usr/bin/env python3
"""Builds out the north side of the main road, from public OpenStreetMap data: the strip north of the screenshot, up to
the shops along the north side of the main road, where the town ends in a line of woods (the side streets that go on
north stop there). Writes src/mapnorth.js, which at load moves the rest of the town down to make room and adds the strip.

    python3 tools/osmnorth.py area.json fit.json [rows] [front]

rows: how tall the strip is in screenshot pixels (default 500); front: how deep the shops on the north side of the main
road go (default 80). Everything south of the main road in the strip is built in full: streets (widths by kind),
sidewalks, parking and shop lots, the mapped buildings, and houses along the residential streets wherever the ground is
free. Real names are never kept. Then run tools/streets.py, which reads this file too. Needs pillow, numpy, scipy."""
import sys, json, math, pathlib
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as ndi
src, fitf = sys.argv[1], sys.argv[2]
NY = int(sys.argv[3]) if len(sys.argv) > 3 else 500
FRONT = float(sys.argv[4]) if len(sys.argv) > 4 else 80
F = json.load(open(fitf)); root = pathlib.Path(__file__).resolve().parent.parent
def js(name):
    s = (root / 'src' / name).read_text(); i = s.index('{'); return json.JSONDecoder().raw_decode(s[i:])[0]
D, E = js('mapdata.js'), js('mapext.js'); W = D['w']
d = json.load(open(src)); N = {e['id']: (e['lat'], e['lon']) for e in d['elements'] if e['type'] == 'node'}
def proj(lat, lon):
    u = (lon - F['lon0']) * F['sc']; v = (F['lat0'] - lat) * F['sc'] * F['K']; c, s_ = math.cos(F['rot']), math.sin(F['rot'])
    return F['tx'] + c * u - s_ * v, F['ty'] + s_ * u + c * v + NY          # in the strip's rows: the old top edge is row NY
ways = [w for w in d['elements'] if w['type'] == 'way']
def pts(w): return [proj(*N[n]) for n in w['nodes'] if n in N]
HW = {'primary': 6, 'secondary': 5.5, 'tertiary': 5, 'unclassified': 4.5, 'residential': 4.5, 'living_street': 4, 'primary_link': 4.5, 'tertiary_link': 4.5, 'service': 3}
HOUSY = ('residential', 'unclassified', 'living_street', 'tertiary')

# ---------------- where the main road runs, column by column, and so where the town ends ----------------
TALL = NY + 700
pm = Image.new('L', (W, TALL), 0); ImageDraw.Draw(pm)
dpm = ImageDraw.Draw(pm)
for w in ways:
    if w.get('tags', {}).get('highway') == 'primary':
        p = pts(w)
        if len(p) > 1: dpm.line(p, fill=255, width=3)
pm = np.array(pm) > 0
roadY = np.full(W, np.nan)
for x in range(W):
    ys = np.where(pm[:, x])[0]
    if len(ys): roadY[x] = ys.mean()
ok = ~np.isnan(roadY); roadY = np.interp(np.arange(W), np.arange(W)[ok], roadY[ok])
roadY = ndi.uniform_filter1d(roadY, 9)
edgeY = roadY - FRONT                                        # the north edge of the shops on the north side
Y = np.arange(NY)[:, None]; inside = Y >= edgeY[None, :]     # the part of the strip that is town
south = Y >= (roadY[None, :] + 8)                            # south of the main road: houses go here too
print('main road enters the strip at x =', int(np.argmax(roadY < NY)), ', leaves the top at', 'x=%d' % W if roadY[-1] < 0 else 'y=%d' % roadY[-1])

mk = lambda: Image.new('L', (W, NY), 0)
road, walk, lot, park, block = mk(), mk(), mk(), mk(), mk()
dr, dw, dl, dp, db = (ImageDraw.Draw(m) for m in (road, walk, lot, park, block))
bigb, houses = [], []
def area(L):
    q = np.array(L); return 0.5 * abs(np.dot(q[:, 0], np.roll(q[:, 1], 1)) - np.dot(q[:, 1], np.roll(q[:, 0], 1)))
def ins(x, y): return 0 <= x < W and 0 <= y < NY and inside[int(y), int(x)]
for w in ways:
    t = w.get('tags', {}); p = pts(w)
    if len(p) < 2 or not any(-20 <= y < NY + 20 for x, y in p): continue
    closed = w['nodes'][0] == w['nodes'][-1] and len(p) >= 4
    if (t.get('amenity') == 'parking' or t.get('landuse') in ('commercial', 'retail')) and closed: dl.polygon(p, fill=255)
    elif t.get('leisure') in ('park', 'playground', 'garden') and closed: dp.polygon(p, fill=255)
    if 'building' in t and closed:
        q = np.array(p); x0, y0 = q.min(0); x1, y1 = q.max(0); a = (x1 - x0) * (y1 - y0)
        if y0 >= NY - 1 or x0 < 1 or x1 > W - 1 or y0 < 3: continue
        if not ins((x0 + x1) / 2, min(NY - 1, (y0 + y1) / 2)): continue
        if a > 700:
            # its own shape, as strips of rows (only the part north of the old top edge: the trace has the rest), so a
            # building across the old edge is whole again and a slanted one gets slanted walls
            m = Image.new('L', (W, NY), 0); ImageDraw.Draw(m).polygon(p, fill=255); m = np.array(m) > 0
            if m.sum() < 12: continue
            bigb.append(m); db.polygon(p, fill=255)
        elif a > 40 and y1 <= NY - 1: houses.append([x0, y0, x1 - x0, y1 - y0]); db.rectangle([x0, y0, x1, y1], fill=255)
    hw = HW.get(t.get('highway'))
    if hw and t.get('area') != 'yes' and (t['highway'] != 'service' or t.get('service') in (None, 'alley')):
        dw.line(p, fill=255, width=int(2 * (hw + 2.5)))
        dr.line(p, fill=255, width=int(2 * hw))
        for x, y in p: dr.ellipse([x - hw, y - hw, x + hw, y + hw], fill=255)
RO, WA, LO, PA, BL = (np.array(m) > 0 for m in (road, walk, lot, park, block))
RO &= inside; WA &= inside & ~RO; LO &= inside & ~RO & ~WA; PA &= inside & ~RO & ~WA & ~LO
# the old top edge already has its own ground below row NY; nothing to add there
# houses along the residential streets south of the main road, wherever the ground is free
busy = ndi.binary_dilation(RO | WA | LO | PA | BL | ~south, iterations=2)
for w in ways:
    t = w.get('tags', {})
    if t.get('highway') not in HOUSY: continue
    L = pts(w); hw = HW[t['highway']]
    for k in range(1, len(L)):
        (ax, ay), (bx, by) = L[k - 1], L[k]; l = math.hypot(bx - ax, by - ay)
        if l < 1: continue
        tx, ty = (bx - ax) / l, (by - ay) / l; nx, ny = -ty, tx; s_ = 10.0
        while s_ < l - 6:
            for sd in (-1, 1):
                off = hw + 2.5 + 3 + 8; cx, cy = ax + tx * s_ + nx * sd * off, ay + ty * s_ + ny * sd * off
                hwid, hdep = (15, 12) if abs(tx) > abs(ty) else (12, 15)
                x0, y0 = int(cx - hwid / 2), int(cy - hdep / 2)
                if x0 < 2 or y0 < 3 or x0 + hwid > W - 2 or y0 + hdep > NY - 4: continue
                if busy[y0 - 1:y0 + hdep + 1, x0 - 1:x0 + hwid + 1].any(): continue
                houses.append([x0, y0, hwid, hdep]); busy[y0 - 3:y0 + hdep + 3, x0 - 3:x0 + hwid + 3] = True
            s_ += 21
dist, (iy, ix) = ndi.distance_transform_edt(~RO, return_indices=True)
faces = []
for x0, y0, w_, h_ in houses:
    cx, cy = int(min(W - 1, x0 + w_ / 2)), int(min(NY - 1, y0 + h_ / 2)); vx, vy = ix[cy, cx] - cx, iy[cy, cx] - cy
    faces.append((0 if vy > 0 else 1) if abs(vy) >= abs(vx) else (2 if vx > 0 else 3))
def greedy(m, mx=64):
    m = m.copy(); out = []; rows, cols = m.shape
    for r in range(rows):
        c = 0
        while c < cols:
            if not m[r, c]: c += 1; continue
            w_ = 1
            while c + w_ < cols and w_ < mx and m[r, c + w_]: w_ += 1
            h_ = 1
            while r + h_ < rows and h_ < mx and m[r + h_, c:c + w_].all(): h_ += 1
            m[r:r + h_, c:c + w_] = False; out += [c, r, w_, h_]; c += w_
    return out
# the woods where the town ends: thick along the edge, thinner further out
WO = ~inside
rng = np.random.default_rng(7); trees = []
for x in range(4, W - 4, 9):
    for k, dd in enumerate((6, 16, 28)):
        y = edgeY[x] - dd + rng.uniform(-3, 3); xx = x + rng.uniform(-3, 3) + (k % 2) * 4
        if 3 < y < NY - 2: trees += [round(float(xx), 1), round(float(y), 1)]
for _ in range(2600):
    x, y = rng.uniform(4, W - 4), rng.uniform(4, NY - 4)
    if y < edgeY[int(x)] - 40 and rng.random() < .1: trees += [round(float(x), 1), round(float(y), 1)]
print('trees', len(trees) // 2)

# ---------------- the streets in the strip, joined to the traced street ends at the old top edge ----------------
use, keep = {}, []
for w in ways:
    t = w.get('tags', {}); hw = HW.get(t.get('highway'))
    if not hw or t.get('area') == 'yes' or t['highway'] == 'service': continue
    P = [(n, proj(*N[n])) for n in w['nodes'] if n in N]
    IN = lambda x, y: -5 <= x <= W + 5 and 0 <= y < NY and inside[int(y), int(min(W - 1, max(0, x)))]
    seg, cur = [], []
    for k, (n, (x, y)) in enumerate(P):
        if IN(x, y):
            if not cur and k > 0 and P[k - 1][1][1] >= NY:     # coming up out of the old town: start right on the old top edge
                (px, py) = P[k - 1][1]; u = (py - NY) / (py - y); cur.append((('e', w['id'], k), (px + (x - px) * u, float(NY))))
            cur.append((n, (x, y)))
        else:
            if cur and (x > W or x < 0):                          # off the east or west side: run right to the edge
                (px, py) = cur[-1][1]; ex = W + 2 if x > W else -2; u = (ex - px) / (x - px); cur.append((('x', w['id'], k), (float(ex), py + (y - py) * u)))
            elif cur and y >= NY:                                 # going down into the old town: end on the old top edge
                (px, py) = cur[-1][1]; u = (NY - py) / (y - py); cur.append((('e', w['id'], k), (px + (x - px) * u, float(NY))))
            if len(cur) > 1: seg.append(cur)
            cur = []
    if len(cur) > 1: seg.append(cur)
    for sgm in seg:
        # a street whose mapped nodes stop just short of the east or west side runs on to it
        for end in (0, -1):
            (ax, ay) = sgm[end][1]; (bx, by) = sgm[1 if end == 0 else -2][1]
            if (ax > W - 40 and ax > bx) or (ax < 40 and ax < bx):
                ex = W + 2 if ax > bx else -2; u = (ex - ax) / (ax - bx); pt = (('x', w['id'], end), (float(ex), ay + (ay - by) * u))
                if 0 <= pt[1][1] < NY and inside[int(pt[1][1]), min(W - 1, max(0, int(pt[1][0])))]:
                    if end == 0: sgm.insert(0, pt)
                    else: sgm.append(pt)
        keep.append((sgm, hw, t['highway']))
        for i, (n, _) in enumerate(sgm): use[n] = use.get(n, 0) + (2 if i in (0, len(sgm) - 1) else 1)
OLDN = D['nodes'] + E['nodes']; base = len(OLDN); NODES = []; idx = {}
def node(n, p):
    if n in idx: return idx[n]
    for i, q in enumerate(D['nodes']):                        # a traced street end at the old top edge: use it
        if q[1] < 8 and math.hypot(q[0] - p[0], q[1] + NY - p[1]) < 20: idx[n] = i; return i
    idx[n] = base + len(NODES); NODES.append([round(p[0], 1), round(p[1], 1)]); return idx[n]
EDGES = []
for sgm, hw, kind in keep:
    start = 0
    for i in range(1, len(sgm)):
        if i == len(sgm) - 1 or use.get(sgm[i][0], 0) >= 2:
            part = sgm[start:i + 1]
            if len(part) >= 2:
                a, b = node(*part[0]), node(*part[-1])
                if a != b: EDGES.append([a, b, hw, [round(v, 1) for _, p in part for v in p]])
            start = i
# keep only what joins the town
par = list(range(base + len(NODES)))
def fnd(i):
    while par[i] != i: par[i] = par[par[i]]; i = par[i]
    return i
for e in D['edges'] + E['edges'] + EDGES: par[fnd(e[0])] = fnd(e[1])
root_ = fnd(D['edges'][0][0])
EDGES = [e for e in EDGES if fnd(e[0]) == root_]
used = sorted(set(i for e in EDGES for i in e[:2] if i >= base)); remap = {o: base + k for k, o in enumerate(used)}
NODES = [NODES[o - base] for o in used]; EDGES = [[remap.get(e[0], e[0]), remap.get(e[1], e[1])] + e[2:] for e in EDGES]
print('streets', len(EDGES), 'nodes', len(NODES), 'houses', len(houses), 'big buildings', len(bigb))
blocks, bstart = [], []
for m in bigb:
    bstart.append(len(blocks) // 4)
    blocks += [int(v) for v in greedy(m, 40)]
out = {'h': NY, 'road': greedy(RO), 'walk': greedy(WA), 'lot': greedy(LO), 'park': greedy(PA), 'wood': greedy(WO),
       'houses': [round(float(v)) for hs in houses for v in hs], 'faces': faces, 'blocks': blocks, 'bstart': bstart,
       'nodes': NODES, 'edges': EDGES, 'trees': trees, 'edge': [round(float(v), 1) for v in edgeY[::8]]}
hdr = ("/* Generated by tools/osmnorth.py from OpenStreetMap (c) OpenStreetMap contributors, ODbL - do not edit by hand.\n"
       "   The north side of the main road: the strip north of the screenshot, up to the shops along the main road's north\n"
       "   side, where the town ends in woods. At load it moves the rest of the town (MAPDATA, MAPEXT, OSMDATA) down by its\n"
       "   height and adds itself on top. */\n'use strict';\n")
loader = '''
(()=>{const D=MAPDATA,N=MAPNORTH,S=N.h,sh4=L=>{for(let i=1;i<L.length;i+=4)L[i]+=S};
 for(const k of['road','walk','park','lot','court','dirt','trail','grass','houses','blocks','courts','dirts'])if(D[k])sh4(D[k]);
 D.home[1]+=S;for(const n of D.nodes)n[1]+=S;for(const e of D.edges)for(let k=1;k<e[3].length;k+=2)e[3][k]+=S;D.h+=S;
 for(const k of['road','walk','lot','park'])D[k].push(...N[k]);const b0=D.blocks.length/4;D.houses.push(...N.houses);D.faces.push(...N.faces);
 D.blocks.push(...N.blocks);D.bstart.push(...N.bstart.map(i=>i+b0));D.nodes.push(...N.nodes);D.edges.push(...N.edges);
 if(typeof MAPEXT!=='undefined'){MAPEXT.y0+=S;for(const p of MAPEXT.places){p[2]+=S;p[4]+=S}for(const s of MAPEXT.streets){s[2]+=S;s[4]+=S}}
 if(typeof OSMDATA!=='undefined'){const O=OSMDATA;for(const k of['water','wood','lot','trail'])sh4(O[k]);for(const p of O.pitches)p.c[1]+=S;
  for(const p of O.plays)p[1]+=S;for(const p of O.shelters)p[1]+=S;for(const L of O.streams)for(let k=1;k<L.length;k+=2)L[k]+=S}})();
'''
(root / 'src/mapnorth.js').write_text(hdr + 'const MAPNORTH=' + json.dumps(out, separators=(',', ':')) + ';' + loader)
print('mapnorth.js written')
if len(sys.argv) > 5:
    im = np.zeros((NY, W, 3), np.uint8); im[:] = (40, 70, 40); im[WO] = (20, 50, 25); im[PA] = (60, 130, 60); im[LO] = (90, 90, 100); im[WA] = (170, 168, 158); im[RO] = (60, 60, 68); im[BL] = (160, 120, 200)
    for x0, y0, w_, h_ in houses: im[int(y0):int(y0 + h_), int(x0):int(x0 + w_)] = (200, 150, 120)
    Image.fromarray(im).save(sys.argv[5])

#!/usr/bin/env python3
"""Extends the neighborhood south of Will's screenshot, from public OpenStreetMap data, down past the highway.
Writes src/mapext.js, which adds itself to MAPDATA when the game loads (so re-tracing the screenshot with mapgen.py
never loses it).

    python3 tools/osmextend.py south.json fit.json [lat_cut]

south.json: the OSM API's /api/0.6/map.json for the strip south of the screenshot. fit.json: the same fit osmgen.py
uses (latitude/longitude to screenshot pixels). lat_cut: how far south to go (default 41.4212, just past the
highway). Then run osmgen.py with both area files so the creek, woods and paths reach the new part too.

What comes from OSM: the streets (widths by kind), the highway, parking and shop lots, parks, the buildings that are
mapped. Most houses here are not mapped in OSM, so houses are put along the real residential streets at a house's
spacing wherever the ground is free. Real names are never kept: streets and places get invented ones.
Needs pillow, numpy, scipy."""
import sys, json, pathlib, math
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as ndi
src, fitf = sys.argv[1], sys.argv[2]
LAT_CUT = float(sys.argv[3]) if len(sys.argv) > 3 else 41.4212
F = json.load(open(fitf)); root = pathlib.Path(__file__).parent.parent
s = (root / 'src/mapdata.js').read_text(); D = json.loads(s[s.index('{'):s.rindex('}') + 1]); W, H0 = D['w'], D['h']
d = json.load(open(src)); N = {e['id']: (e['lat'], e['lon']) for e in d['elements'] if e['type'] == 'node'}
def proj(lat, lon):
    u = (lon - F['lon0']) * F['sc']; v = (F['lat0'] - lat) * F['sc'] * F['K']; c, s_ = math.cos(F['rot']), math.sin(F['rot'])
    return F['tx'] + c * u - s_ * v, F['ty'] + s_ * u + c * v
EH = int(math.ceil(proj(LAT_CUT, F['lon0'])[1] - H0)); print('extension rows', EH)
ways = [w for w in d['elements'] if w['type'] == 'way']
def pts(w): return [proj(*N[n]) for n in w['nodes'] if n in N]
loc = lambda p: [(x, y - H0) for x, y in p]          # into the extension's own pixel rows
HW = {'motorway': 7, 'trunk': 7, 'primary': 6, 'secondary': 5.5, 'tertiary': 5, 'unclassified': 4.5, 'residential': 4.5, 'living_street': 4,
      'motorway_link': 4.5, 'trunk_link': 4.5, 'primary_link': 4.5}
HOUSY = ('residential', 'unclassified', 'living_street', 'tertiary')
mk = lambda: Image.new('L', (W, EH), 0)
road, walk, lot, park, block, wet = mk(), mk(), mk(), mk(), mk(), mk()
dr, dw, dl, dp, db, dx = (ImageDraw.Draw(m) for m in (road, walk, lot, park, block, wet))
bigb, houses, named, places = [], [], {}, []
def area(L):
    q = np.array(L); return 0.5 * abs(np.dot(q[:, 0], np.roll(q[:, 1], 1)) - np.dot(q[:, 1], np.roll(q[:, 0], 1)))
for w in ways:
    t = w.get('tags', {}); p = pts(w)
    if len(p) < 2: continue
    closed = w['nodes'][0] == w['nodes'][-1] and len(p) >= 4; L = loc(p)
    if not any(-30 <= y < EH + 30 and -30 <= x < W + 30 for x, y in L): continue
    if closed and (t.get('natural') in ('water', 'wetland', 'wood', 'scrub') or t.get('landuse') in ('industrial',)): dx.polygon(L, fill=255)
    if t.get('waterway') in ('river', 'stream', 'drain'): dx.line(L, fill=255, width=10 if t['waterway'] == 'river' else 5)
    if t.get('amenity') == 'parking' and closed: dl.polygon(L, fill=255)
    elif t.get('landuse') in ('commercial', 'retail', 'industrial') and closed:
        dl.polygon(L, fill=255)
        if area(L) > 3000: places.append(('shops', L))
    elif (t.get('leisure') in ('park', 'playground', 'garden', 'recreation_ground', 'pitch') or t.get('landuse') in ('recreation_ground', 'meadow')) and closed:
        dp.polygon(L, fill=255)
        if t.get('leisure') == 'park': places.append(('park', L))
    elif t.get('landuse') == 'grass' and closed and area(L) > 900: dp.polygon(L, fill=255)
    if t.get('amenity') in ('fuel', 'post_office', 'school') and closed: places.append((t['amenity'], L))
    if 'building' in t and closed:
        q = np.array(L); x0, y0 = q.min(0); x1, y1 = q.max(0); a = (x1 - x0) * (y1 - y0)
        if y0 < 3 or y1 > EH - 1 or x0 < 1 or x1 > W - 1: continue
        if a > 700: bigb.append([x0, y0, x1 - x0, y1 - y0]); db.polygon(L, fill=255)
        elif a > 40: houses.append([x0, y0, x1 - x0, y1 - y0]); db.rectangle([x0, y0, x1, y1], fill=255)
    hw = HW.get(t.get('highway'))
    if hw and t.get('area') != 'yes':
        if not t['highway'].startswith('motorway') and t['highway'] != 'trunk': dw.line(L, fill=255, width=int(2 * (hw + 2.5)))
        dr.line(L, fill=255, width=int(2 * hw))
        for x, y in L: dr.ellipse([x - hw, y - hw, x + hw, y + hw], fill=255)
        if t.get('name'): named.setdefault((t['highway'], t['name']), []).append(L)
RO, WA, LO, PA, BL, WE = (np.array(m) > 0 for m in (road, walk, lot, park, block, wet))
WA &= ~RO; LO &= ~RO & ~WA; PA &= ~RO & ~WA & ~LO
# houses along the residential streets, wherever the ground is free
busy = RO | WA | LO | PA | BL | WE
busy = ndi.binary_dilation(busy, iterations=2)
for w in ways:
    t = w.get('tags', {})
    if t.get('highway') not in HOUSY: continue
    L = loc(pts(w)); hw = HW[t['highway']]
    for k in range(1, len(L)):
        (ax, ay), (bx, by) = L[k - 1], L[k]; l = math.hypot(bx - ax, by - ay)
        if l < 1: continue
        tx, ty = (bx - ax) / l, (by - ay) / l; nx, ny = -ty, tx
        s_ = 10.0
        while s_ < l - 6:
            for sd in (-1, 1):
                off = hw + 2.5 + 3 + 8; cx, cy = ax + tx * s_ + nx * sd * off, ay + ty * s_ + ny * sd * off
                hwid, hdep = (15, 12) if abs(tx) > abs(ty) else (12, 15)
                x0, y0 = int(cx - hwid / 2), int(cy - hdep / 2)
                if x0 < 2 or y0 < 3 or x0 + hwid > W - 2 or y0 + hdep > EH - 2: continue
                if busy[y0 - 1:y0 + hdep + 1, x0 - 1:x0 + hwid + 1].any(): continue
                houses.append([x0, y0, hwid, hdep]); busy[y0 - 3:y0 + hdep + 3, x0 - 3:x0 + hwid + 3] = True
            s_ += 21
# each house faces the street nearest its front
dist, (iy, ix) = ndi.distance_transform_edt(~RO, return_indices=True)
faces = []
for x0, y0, w_, h_ in houses:
    cx, cy = int(min(W - 1, x0 + w_ / 2)), int(min(EH - 1, y0 + h_ / 2)); vx, vy = ix[cy, cx] - cx, iy[cy, cx] - cy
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
            m[r:r + h_, c:c + w_] = False; out += [c, r + H0, w_, h_]; c += w_
    return out
# the street network: OSM's own ways, split where they meet, joined to the traced streets at the old bottom edge
use = {}
keep = []
for w in ways:
    t = w.get('tags', {}); hw = HW.get(t.get('highway'))
    if not hw or t.get('area') == 'yes': continue
    P = [(n, proj(*N[n])) for n in w['nodes'] if n in N]
    # clip to the new strip (and a little over the old edge, to meet the traced street ends)
    seg, cur = [], []
    for n, (x, y) in P:
        if H0 - 3 <= y <= H0 + EH - 2 and -5 <= x <= W + 5: cur.append((n, (x, y)))
        else:
            if len(cur) > 1: seg.append(cur)
            cur = []
    if len(cur) > 1: seg.append(cur)
    for sgm in seg:
        keep.append((sgm, hw, t['highway']))
        for i, (n, _) in enumerate(sgm): use[n] = use.get(n, 0) + (2 if i in (0, len(sgm) - 1) else 1)
NODES = [list(map(float, n)) for n in D['nodes']]; base = len(NODES); idx = {}
def node(n, p):
    if n in idx: return idx[n]
    # a traced street end right here: use it
    for i in range(base):
        if abs(NODES[i][1] - p[1]) < 14 and math.hypot(NODES[i][0] - p[0], NODES[i][1] - p[1]) < 14: idx[n] = i; return i
    idx[n] = len(NODES); NODES.append([round(p[0], 1), round(p[1], 1)]); return idx[n]
EDGES = []
for sgm, hw, kind in keep:
    start = 0
    for i in range(1, len(sgm)):
        if i == len(sgm) - 1 or use.get(sgm[i][0], 0) >= 2:
            part = sgm[start:i + 1]
            if len(part) >= 2:
                a, b = node(*part[0]), node(*part[-1]); flat = [round(v, 1) for _, p in part for v in p]
                e = [a, b, hw, flat]
                if kind.startswith('motorway') or kind == 'trunk': e.append('m')
                EDGES.append(e)
            start = i
# drop pieces of street that are not joined to the town (the highway is kept: cars pass along it and off the map)
par = list(range(len(NODES)))
def fnd(i):
    while par[i] != i: par[i] = par[par[i]]; i = par[i]
    return i
for e in D['edges'] + EDGES: par[fnd(e[0])] = fnd(e[1])
mainroot = fnd(D['edges'][0][0]) if D['edges'] else 0
sizes = {}
for i in range(len(NODES)): sizes[fnd(i)] = sizes.get(fnd(i), 0) + 1
mainroot = max(sizes, key=sizes.get)
before = len(EDGES); EDGES = [e for e in EDGES if fnd(e[0]) == mainroot or (len(e) > 4 and e[4] == 'm')]
print('street pieces dropped (not joined to the town):', before - len(EDGES))
used_n = set(i for e in EDGES for i in e[:2]); old_to_new = {}
NEW = NODES[:base]
for i in range(base, len(NODES)):
    if i in used_n: old_to_new[i] = len(NEW); NEW.append(NODES[i])
remap = lambda i: i if i < base else old_to_new[i]
EDGES = [[remap(e[0]), remap(e[1])] + e[2:] for e in EDGES]; NODES = NEW
# invented names: the highway, the big road, and one per real street name
FAKE = ['OWL CREEK DR', 'BARN OWL AVE', 'WILLOW BEND', 'FOXGLOVE ST', 'KITTEN LN', 'HAYLOFT AVE', 'CATTAIL CT', 'THISTLE WAY', 'PUMPKIN PATCH RD', 'MOTH LANE', 'BRAMBLE ST', 'TUMBLE AVE', 'WHISKER WAY', 'BEACON ST']
streets, fi = [], 0
for (kind, name), Ls in sorted(named.items(), key=lambda kv: kv[0][0]):
    nm = 'THE HIGHWAY' if kind.startswith('motorway') or kind == 'trunk' else 'RIVERBEND RD' if kind == 'primary' else None
    if nm is None: nm = FAKE[fi % len(FAKE)]; fi += 1
    for L in Ls:
        for k in range(1, len(L)):
            (ax, ay), (bx, by) = L[k - 1], L[k]
            if max(ay, by) < 0: continue
            streets.append([nm, round(ax, 1), round(ay + H0, 1), round(bx, 1), round(by + H0, 1)])
PN = {'fuel': 'THE GAS STATION', 'post_office': 'THE POST OFFICE', 'school': 'THE SCHOOL', 'park': 'OWL CREEK PARK', 'shops': 'RIVERBEND SHOPS'}
plc, seen = [], set()
for kind, L in sorted(places, key=lambda kv: -area(kv[1])):
    if kind in seen and kind != 'shops': continue
    seen.add(kind); q = np.array(L); x0, y0 = q.min(0); x1, y1 = q.max(0)
    plc.append([PN[kind] if kind != 'shops' or 'shops' not in [p[0] for p in plc] else 'THE STRIP MALL', round(float(x0)), round(float(y0) + H0), round(float(x1)), round(float(y1) + H0), 0])
blocks, bstart = [], []
for b in bigb: bstart.append(len(blocks) // 4); blocks += [round(v) for v in (b[0], b[1] + H0, b[2], b[3])]
out = {'y0': H0, 'h': EH, 'road': greedy(RO), 'walk': greedy(WA), 'lot': greedy(LO), 'park': greedy(PA),
       'houses': [round(v) for hs in houses for v in (hs[0], hs[1] + H0, hs[2], hs[3])], 'faces': faces, 'blocks': blocks, 'bstart': bstart,
       'nodes': NODES[base:], 'nbase': base, 'edges': EDGES, 'streets': streets, 'places': plc}
print({k: (len(v) if isinstance(v, list) else v) for k, v in out.items()})
hdr = ("/* Generated by tools/osmextend.py from OpenStreetMap (c) OpenStreetMap contributors, ODbL - do not edit by hand.\n"
       "   The neighborhood south of the screenshot, down past the highway, in the same pixels as MAPDATA. Adds itself\n"
       "   to MAPDATA here. Names are invented. */\n'use strict';\n")
js = hdr + 'const MAPEXT=' + json.dumps(out, separators=(',', ':')) + ''';
(()=>{const D=MAPDATA,X=MAPEXT;D.h+=X.h;for(const k of['road','walk','lot','park'])D[k].push(...X[k]);
 const b0=D.blocks.length/4;D.houses.push(...X.houses);D.faces.push(...X.faces);D.blocks.push(...X.blocks);D.bstart.push(...X.bstart.map(i=>i+b0));
 D.nodes.push(...X.nodes);D.edges.push(...X.edges)})();
'''
(root / 'src/mapext.js').write_text(js); print('mapext.js written')

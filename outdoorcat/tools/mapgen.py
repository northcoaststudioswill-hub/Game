#!/usr/bin/env python3
"""Traces a dark-mode map screenshot into src/mapdata.js: the ground (streets, sidewalks, parks, shop
lots) as merged rectangles and every building footprint. The screenshot itself is not kept in the repo.

    python3 tools/mapgen.py /path/to/screenshot.png [debug.png]

Tuned for the one screenshot Will sent (1320 x 2868): the crop, the palette and the bits hidden by the
blue dot are specific to it. Needs pillow, numpy, scipy."""
import sys, json, pathlib
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as ndi
from scipy.signal import fftconvolve
src = sys.argv[1]; dbg = sys.argv[2] if len(sys.argv) > 2 else None
Y0, Y1 = 300, 1700                      # rows of the screenshot that become the game map (Lantern Rd .. Owl Dr)
UNIT = 6                                # game units per screenshot pixel (3.5 at first: the street was half size next to the cars)
CELL = 1                                # ground cells are 1 screenshot pixel (6 units): diagonal streets step finely
a = np.array(Image.open(src).convert('RGB')).astype(int)[Y0:Y1]
H, W = a.shape[:2]
BG, PARK, BLD, ROAD, COMM, UNK, COURT, DIRT = 0, 1, 2, 3, 4, 5, 6, 7
# the map's colours: plain ground, park, building, street, shop lot, (5 = unknown), courts and park shelters, playground dirt
pal = np.array([(55, 68, 87), (36, 86, 85), (75, 90, 122), (100, 115, 138), (68, 68, 100), (0, 0, 0), (45, 85, 102), (78, 77, 64)])
d = ((a[:, :, None, :] - pal[None, None]) ** 2).sum(-1); d[:, :, UNK] = 1 << 30; cls = d.argmin(-1); cls[d.min(-1) > 900] = UNK
# the two park pins (a tree in a circle) sit on the parks: forget them, the park fills in under them
_yy, _xx = np.mgrid[0:H, 0:W]
for px_, py_ in ((307, 930), (1225, 803)): cls[((_xx - px_) ** 2 + (_yy - (py_ - Y0)) ** 2 < 28 ** 2) & (cls != ROAD)] = UNK
# ...and the park's name printed across it (box in screenshot pixels)
cls[(_xx > 80) & (_xx < 300) & (_yy > 905 - Y0) & (_yy < 958 - Y0) & (cls != ROAD) & (cls != COURT)] = UNK
# the shopping centre's pin and name, and the drive-thru's pin, sit on the lots: the lot fills in under them
for px_, py_ in ((781, 375), (54, 605)): cls[((_xx - px_) ** 2 + (_yy - (py_ - Y0)) ** 2 < 34 ** 2) & (cls != ROAD) & (cls != BLD)] = COMM
cls[(_xx > 800) & (_xx < 1070) & (_yy > 355 - Y0) & (_yy < 397 - Y0) & (cls != ROAD) & (cls != BLD)] = COMM
# courts / shelters and dirt are only themselves when the colour is close; otherwise they were something else
cls[(cls == COURT) & (d[:, :, COURT] > 160)] = PARK; cls[(cls == DIRT) & (d[:, :, DIRT] > 140)] = UNK
# the blue dot: where home is
blue = (a[:, :, 2] > 200) & (a[:, :, 0] < 120) & (a[:, :, 1] > 90) & (a[:, :, 1] < 190)
ys, xs = np.nonzero(blue); hx, hy = int(xs.mean()), int(ys.mean()); print('home dot at', hx, hy, 'of', W, H)
yy, xx = np.mgrid[0:H, 0:W]
# the dot and its heading cone hide what is under them: forget those pixels (the street is redrawn below)
hide = ((xx - hx) ** 2 + (yy - hy) ** 2 < 42 ** 2) | ((xx > hx - 95) & (xx < hx + 8) & (yy > hy - 125) & (yy < hy - 18) & (cls != ROAD) & (cls != BG))
cls[hide & (cls != ROAD)] = UNK
# --- streets: labels and icons sit on top of them. Bridge each hidden stretch between the road ends that touch it.
R = ndi.binary_opening(cls == ROAD, structure=np.ones((3, 3)))   # the soft edges of white lettering read as street colour: too thin to be one
# a label hides a stretch of street. For each hidden patch, find the street ends that touch it, work out which
# way each street was running, and join two ends only when they line up with each other. An end left over
# carries straight on until it meets another street (a side street ending at a main road under a label).
blobs, nb = ndi.label(ndi.binary_dilation(cls == UNK, iterations=7))
BRIDGES = []
img = Image.fromarray((R * 255).astype(np.uint8)); dr = ImageDraw.Draw(img)
ANG = np.deg2rad(np.arange(0, 360, 4))
def direction(px, py, blob_g, along=None):
    """Which way the street runs from this end: the angle along which it stays street the longest, going away
    from the label. Cross streets near an end do not fool it, since the street itself is the longest straight run.
    Returns the direction pointing INTO the hidden patch."""
    best, bv = 0, None
    for a in ANG:
        c, s_ = np.cos(a), np.sin(a); t = 2
        while t < 48:
            qx, qy = int(round(px + c * t)), int(round(py + s_ * t))
            if not (0 <= qx < W and 0 <= qy < H) or not R[qy, qx] or blob_g[qy, qx]: break
            t += 1
        sc = t if along is None or t < 18 else 100 + abs(c * along[0] + s_ * along[1])   # on a label, prefer the way the label runs
        if sc > best: best, bv = sc, np.array([-c, -s_])
    return bv if best >= 9 else None
for i, sl in enumerate(ndi.find_objects(blobs), 1):
    y0, y1, x0, x1 = max(0, sl[0].start - 6), min(H, sl[0].stop + 6), max(0, sl[1].start - 6), min(W, sl[1].stop + 6)
    blob = blobs[y0:y1, x0:x1] == i; con = ndi.binary_dilation(blob, iterations=4) & ~blob & R[y0:y1, x0:x1]
    cl, nc = ndi.label(con, structure=np.ones((3, 3)))
    if nc < 1: continue
    blob_g = np.zeros((H, W), bool); blob_g[y0:y1, x0:x1] = blob
    bp = np.argwhere(blob)[:, ::-1].astype(float); mu = bp.mean(0); _, sv, vt = np.linalg.svd(bp - mu, full_matrices=False)
    axis = vt[0]; spread = np.ptp((bp - mu) @ vt[1]); labelish = spread < 48 and np.ptp((bp - mu) @ axis) > 1.6 * spread
    ends = []
    for c in ndi.center_of_mass(con, cl, range(1, nc + 1)):
        ex, ey = c[1] + x0, c[0] + y0; d = direction(ex, ey, blob_g, axis if labelish else None)
        if d is not None: ends.append((ex, ey, d))
    pairs = []
    for p in range(len(ends)):
        for q in range(p + 1, len(ends)):
            (ax_, ay_, da), (bx, by, db) = ends[p], ends[q]; v = np.array([bx - ax_, by - ay_]); L = np.hypot(*v)
            if L < 3 or L > 320: continue
            v /= L; sa, sb = v @ da, -(v @ db)                        # each end must point at the other
            mx, my = int((ax_ + bx) / 2), int((ay_ + by) / 2)
            if sa > .88 and sb > .88 and blob_g[my, mx]: pairs.append((min(sa, sb), p, q))
    used = set(); pm = Image.new('L', (W, H)); pdr = ImageDraw.Draw(pm)
    for sc, p, q in sorted(pairs, reverse=True):
        if p in used or q in used: continue
        used |= {p, q}; (ax_, ay_, _), (bx, by, _) = ends[p], ends[q]
        dr.line([ax_, ay_, bx, by], fill=255, width=6); pdr.line([ax_, ay_, bx, by], fill=255, width=6); BRIDGES.append((i, ax_, ay_, bx, by))
    # what is left on a label: join neighbours along the label (a curving street, where the ends do not point at each other)
    if labelish:
        left = sorted([k for k in range(len(ends)) if k not in used and abs(ends[k][2] @ axis) > .7], key=lambda k: np.array(ends[k][:2]) @ axis)
        for p, q in zip(left[:-1], left[1:]):
            (ax_, ay_, _), (bx, by, _) = ends[p], ends[q]; v = np.array([bx - ax_, by - ay_]); L = np.hypot(*v)
            mx, my = int((ax_ + bx) / 2), int((ay_ + by) / 2)
            if 3 < L < 320 and abs(v @ axis) / L > .9 and blob_g[my, mx] and p not in used and q not in used:
                used |= {p, q}; dr.line([ax_, ay_, bx, by], fill=255, width=6); pdr.line([ax_, ay_, bx, by], fill=255, width=6); BRIDGES.append((i, ax_, ay_, bx, by))
    for k, (ex, ey, d) in enumerate(ends):
        if k in used: continue
        cur = np.array(img) > 0; pmk = np.array(pm) > 0; last = 0; met = False
        for t in range(6, 260):
            qx, qy = int(round(ex + d[0] * t)), int(round(ey + d[1] * t))
            if not (0 <= qx < W and 0 <= qy < H): break
            inb = blob_g[qy, qx]
            if inb: last = t
            hit = (pmk if inb else cur)[max(0, qy - 2):qy + 3, max(0, qx - 2):qx + 3].any()
            if t > 12 and hit:
                dr.line([ex, ey, qx, qy], fill=255, width=6); BRIDGES.append((i, ex, ey, qx, qy)); met = True; break
            if not inb and t > last + 14: break
        if not met and last > 20 and labelish:                 # nothing on the far side: the label covered the rest of the street
            qx, qy = ex + d[0] * (last - 6), ey + d[1] * (last - 6); dr.line([ex, ey, qx, qy], fill=255, width=6); BRIDGES.append((i, ex, ey, qx, qy))
R = np.array(img) > 0
# two things the colours cannot give: Lantern Rd is drawn as a main road (near white, so it reads as lettering),
# and the heading cone of the blue dot hides the middle of Peppermint Ave. Both are straight; draw them.
for (x0, y0), (x1, y1), wd in (((-10, 328), (590, -1), 13), ((596, 600), (782, 605), 6)): dr.line([x0, y0, x1, y1], fill=255, width=wd)
R = np.array(img) > 0
# under the blue dot the gap is wider: carry home's street straight through it
ry = [int(np.nonzero(R[hy:hy + 60, x])[0].mean()) + hy for x in (hx - 50, hx + 50)]
img = Image.fromarray((R * 255).astype(np.uint8)); ImageDraw.Draw(img).line([hx - 52, ry[0], hx + 52, ry[1]], fill=255, width=6); R = np.array(img) > 0
lab, n = ndi.label(R, structure=np.ones((3, 3))); sizes = ndi.sum(R, lab, range(1, n + 1)); R = np.isin(lab, [i + 1 for i, s in enumerate(sizes) if s >= 160])
# --- the road network, for traffic: the streets' centre lines as a graph. Nodes are crossings and dead ends,
# edges are polylines with the street's half-width, so lanes and sidewalks can be offset from them.
from skimage.morphology import skeletonize
sk = skeletonize(ndi.binary_closing(R, iterations=2))
hwmap = ndi.distance_transform_edt(R)
K8 = np.ones((3, 3), int); K8[1, 1] = 0
def nbrs(y, x): return [(y + dy, x + dx) for dy in (-1, 0, 1) for dx in (-1, 0, 1) if (dy or dx) and 0 <= y + dy < H and 0 <= x + dx < W and sk[y + dy, x + dx]]
for _ in range(3):                                   # trim the little spurs skeletons grow at corners
    deg = ndi.convolve(sk.astype(int), K8, mode='constant') * sk
    ends = list(zip(*np.nonzero(deg == 1))); degall = ndi.convolve(sk.astype(int), K8, mode='constant')
    for (y, x) in ends:
        path = [(y, x)]; cy_, cx_ = y, x; prev = None
        while len(path) < 10:
            n = [q for q in nbrs(cy_, cx_) if q != prev and q not in path]
            if len(n) != 1: break
            prev = (cy_, cx_); cy_, cx_ = n[0]
            if degall[cy_, cx_] > 2: break
            path.append(n[0])
        edge_of_map = y < 3 or x < 3 or y > H - 4 or x > W - 4
        if len(path) < 10 and not edge_of_map:
            for q in path: sk[q] = False
deg = ndi.convolve(sk.astype(int), K8, mode='constant') * sk
isnode = sk & (deg != 2)
nl, nn = ndi.label(isnode, structure=np.ones((3, 3)))
NODES = [[round(float(c[1]), 1), round(float(c[0]), 1)] for c in ndi.center_of_mass(isnode, nl, range(1, nn + 1))]
seen_px = set(); EDGES = []
def rdp(pts, eps):
    if len(pts) < 3: return pts
    a_, b_ = np.array(pts[0], float), np.array(pts[-1], float); ab = b_ - a_; L = np.hypot(*ab) or 1
    d = [abs(ab[0] * (p_[1] - a_[1]) - ab[1] * (p_[0] - a_[0])) / L for p_ in pts]
    i = int(np.argmax(d))
    if d[i] > eps: return rdp(pts[:i + 1], eps)[:-1] + rdp(pts[i:], eps)
    return [pts[0], pts[-1]]
for (y, x) in zip(*np.nonzero(isnode)):
    a_id = nl[y, x] - 1
    for q in nbrs(y, x):
        if isnode[q] or (q in seen_px): continue
        path = [(y, x), q]; prev = (y, x); cur = q
        while True:
            seen_px.add(cur)
            n = [r for r in nbrs(*cur) if r != prev and r not in path[-3:]]
            nodes_next = [r for r in n if isnode[r] and nl[r] - 1 != a_id or (isnode[r] and len(path) > 4)]
            if nodes_next: path.append(nodes_next[0]); break
            n = [r for r in n if not isnode[r] and r not in seen_px]
            if not n: path = None; break
            prev = cur; cur = n[0]; path.append(cur)
        if not path: continue
        b_id = nl[path[-1]] - 1
        pts = [(p_[1], p_[0]) for p_ in path]; L = sum(np.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]) for i in range(len(pts) - 1))
        if L < 4: continue
        hw = float(np.median([hwmap[p_] for p_ in path]))
        sp_ = rdp(pts, 1.2); sp_[0] = tuple(NODES[a_id]); sp_[-1] = tuple(NODES[b_id])
        EDGES.append([int(a_id), int(b_id), round(hw, 1), [round(float(v), 1) for p_ in sp_ for v in p_]])
print('road network:', len(NODES), 'crossings and ends,', len(EDGES), 'streets')
# --- everything else hidden by a label takes the nearest plain ground (never a building)
known = np.isin(cls, (BG, PARK, COMM, COURT, DIRT)) & ~R
idx = ndi.distance_transform_edt(~known, return_distances=False, return_indices=True)
ground = cls[idx[0], idx[1]]; ground[cls == BLD] = BG
# parks are whole: icons and names printed on them are not holes. Shop lots lose their specks.
pk = ndi.binary_fill_holes(ndi.binary_closing(ground == PARK, iterations=6)); pk = ndi.binary_opening(pk, iterations=2)
cm = ndi.binary_opening(ndi.binary_closing(ground == COMM, iterations=4), iterations=4)
lab, n = ndi.label(cm); sizes = ndi.sum(cm, lab, range(1, n + 1)); cm = np.isin(lab, [i + 1 for i, s in enumerate(sizes) if s >= 1500])
cm = ndi.binary_fill_holes(cm) & ~pk   # a hole in a lot (a pin, a label, a building) is lot underneath
# inside a park: courts and shelters (one colour on the map), playground dirt, and the thin paths
inpk = ndi.binary_dilation(pk, iterations=4)
ct = ndi.binary_opening(ground == COURT, iterations=1) & inpk; lab, n = ndi.label(ct); sizes = ndi.sum(ct, lab, range(1, n + 1)); ct = np.isin(lab, [i + 1 for i, s in enumerate(sizes) if s >= 100])
dt_ = ndi.binary_opening(ground == DIRT, iterations=1) & inpk; lab, n = ndi.label(dt_); sizes = ndi.sum(dt_, lab, range(1, n + 1)); dt_ = np.isin(lab, [i + 1 for i, s in enumerate(sizes) if s >= 60])
trail = (cls == ROAD) & pk & ~ndi.binary_dilation(R, iterations=3); lab, n = ndi.label(trail, structure=np.ones((3, 3))); sizes = ndi.sum(trail, lab, range(1, n + 1))
trail = ndi.binary_dilation(np.isin(lab, [i + 1 for i, s in enumerate(sizes) if s >= 40]), iterations=1)
# the path through the west park runs on under its pin, and a playground sat beside the pin: put both back
_t = Image.fromarray((trail * 255).astype(np.uint8)); ImageDraw.Draw(_t).line([302, 545, 302, 690], fill=255, width=3); trail = (np.array(_t) > 0) & pk
_d = Image.fromarray((dt_ * 255).astype(np.uint8)); ImageDraw.Draw(_d).rectangle([270, 609, 290, 622], fill=255); dt_ = np.array(_d) > 0
COURTS = []
lab, n = ndi.label(ct)
for i, sl in enumerate(ndi.find_objects(lab), 1): COURTS += [sl[1].start, sl[0].start, sl[1].stop - sl[1].start, sl[0].stop - sl[0].start]
DIRTS = []
lab, n = ndi.label(dt_)
for i, sl in enumerate(ndi.find_objects(lab), 1): DIRTS += [sl[1].start, sl[0].start, sl[1].stop - sl[1].start, sl[0].stop - sl[0].start]
print('courts/shelters', len(COURTS) // 4, 'playgrounds', len(DIRTS) // 4, 'trail px', int(trail.sum()))
ground[:] = BG; ground[cm] = COMM; ground[pk] = PARK
B = (cls == BLD) & ~ndi.binary_dilation(R, iterations=1)
B = ndi.binary_opening(B, iterations=1)
# houses the dot and cone were covering: the row keeps its rhythm
def addhouse(cx, cy, w=14, h=13):
    x0, y0 = cx - w // 2, cy - h // 2
    if B[y0 - 3:y0 + h + 3, x0 - 3:x0 + w + 3].any() or R[y0:y0 + h, x0:x0 + w].any(): return False
    B[y0:y0 + h, x0:x0 + w] = True; return True
print('home', addhouse(hx, hy - 2)); print('marcus', addhouse(hx + 21, hy - 2), 'west', addhouse(hx - 21, hy - 2))
for cx in (hx - 70, hx - 48, hx - 26, hx - 4): addhouse(cx, hy - 62)
# --- ground cells
def cells(m, thr=.5): return m[:H // CELL * CELL, :W // CELL * CELL].reshape(H // CELL, CELL, W // CELL, CELL).mean((1, 3)) >= thr
road = cells(ndi.binary_dilation(R, iterations=2)); walk = cells(ndi.binary_dilation(R, iterations=5)) & ~road
court = cells(ct) & ~road & ~walk; dirt = cells(dt_) & ~road & ~walk & ~court; trl = cells(trail) & ~road & ~walk & ~court & ~dirt
park = cells(ground == PARK) & ~road & ~walk & ~court & ~dirt & ~trl; lot = cells(ground == COMM) & ~road & ~walk
def greedy(m, mx=48):
    m = m.copy(); out = []; rows, cols = m.shape
    for r in range(rows):
        c = 0
        while c < cols:
            if not m[r, c]: c += 1; continue
            w = 1
            while c + w < cols and w < mx and m[r, c + w]: w += 1
            h = 1
            while r + h < rows and h < mx and m[r + h, c:c + w].all(): h += 1
            m[r:r + h, c:c + w] = False; out += [c, r, w, h]; c += w
    return out
G = {k: greedy(v) for k, v in (('road', road), ('walk', walk), ('park', park), ('lot', lot), ('court', court), ('dirt', dirt), ('trail', trl), ('grass', ~(road | walk | park | lot | court | dirt | trl)))}
# --- buildings: a small tidy one is a house (one box); anything else is cut into boxes
lab, n = ndi.label(B); houses = []; blocks = []; BC = []   # BC: where each shop building's strips start
for i, sl in enumerate(ndi.find_objects(lab), 1):
    comp = lab[sl] == i; area = int(comp.sum()); h, w = comp.shape
    if area < 14: continue                      # small ones are sheds and garages, and are kept
    x0, y0 = sl[1].start, sl[0].start
    if w <= 36 and h <= 36: houses += [x0, y0, w, h]
    else:
        BC.append(len(blocks) // 4)
        pad = np.zeros(((h + 1) // 2 * 2, (w + 1) // 2 * 2), bool); pad[:h, :w] = comp
        g = greedy(pad.reshape(pad.shape[0] // 2, 2, pad.shape[1] // 2, 2).mean((1, 3)) >= .5, 200)
        for j in range(0, len(g), 4):
            if g[j + 2] * g[j + 3] >= 6: blocks += [x0 + g[j] * 2, y0 + g[j + 1] * 2, g[j + 2] * 2, g[j + 3] * 2]
# houses hidden under labels: a row of houses broken by a patch of lettering carries on through it,
# at the row's own spacing, wherever the ground is clear
hid = ndi.binary_dilation(cls == UNK, iterations=3); Rw = ndi.binary_dilation(R, iterations=4); added = 0
HS = [houses[j:j + 4] for j in range(0, len(houses), 4)]
def clear(x, y, w, h):
    if x < 0 or y < 0 or x + w >= W or y + h >= H: return False
    if Rw[y:y + h, x:x + w].any() or not hid[y:y + h, x:x + w].any() or (ground[y:y + h, x:x + w] != BG).any() or hide[y:y + h, x:x + w].any(): return False
    return not any(x < q[0] + q[2] + 3 and q[0] < x + w + 3 and y < q[1] + q[3] + 3 and q[1] < y + h + 3 for q in HS)
for k in (0, 1):                                    # rows across, then rows down
    for a_ in list(HS):
        best = None
        for b_ in HS:
            if b_ is a_: continue
            ga = b_[k] - (a_[k] + a_[k + 2])            # gap along the row
            if not (24 < ga < 170) or abs((b_[1 - k] + b_[3 - k] / 2) - (a_[1 - k] + a_[3 - k] / 2)) > 6: continue
            if best is None or ga < best[0]: best = (ga, b_)
        if not best: continue
        ga, b_ = best; sz = (a_[2] + b_[2]) // 2, (a_[3] + b_[3]) // 2; step = sz[k] + 8
        mid = (a_[1 - k] + a_[3 - k] / 2 + b_[1 - k] + b_[3 - k] / 2) / 2
        n = int((ga - 4) // step)
        if n < 1: continue
        pad = (ga - n * step + 8) / 2
        for m in range(n):
            pos = int(a_[k] + a_[k + 2] + pad + m * step)
            x, y = (pos, int(mid - sz[1] / 2)) if k == 0 else (int(mid - sz[0] / 2), pos)
            if clear(x, y, sz[0], sz[1]): q = [x, y, sz[0], sz[1]]; HS.append(q); houses += q; added += 1
print('houses filled in under labels:', added)
# which way each house faces: toward the nearest street (0 south, 1 north, 2 east, 3 west, as the map is drawn)
_, nr = ndi.distance_transform_edt(~R, return_indices=True); faces = []
for j in range(0, len(houses), 4):
    cx, cy = min(W - 1, houses[j] + houses[j + 2] // 2), min(H - 1, houses[j + 1] + houses[j + 3] // 2); ry_, rx_ = nr[0][cy, cx], nr[1][cy, cx]
    dx, dy = rx_ - cx, ry_ - cy; faces.append((0 if dy > 0 else 1) if abs(dy) >= abs(dx) else (2 if dx > 0 else 3))
print({k: len(v) // 4 for k, v in G.items()}, 'houses', len(houses) // 4, 'blocks', len(blocks) // 4)
out = 'const MAPDATA=' + json.dumps({'unit': UNIT, 'cell': CELL, 'w': W, 'h': H, 'home': [hx, hy - 2], **G, 'houses': houses, 'faces': faces, 'blocks': blocks, 'bstart': BC, 'courts': COURTS, 'dirts': DIRTS, 'nodes': NODES, 'edges': EDGES}, separators=(',', ':')) + ';\n'
hdr = "/* Generated by tools/mapgen.py from Will's map screenshot - do not edit by hand.\n   Ground rectangles are [x,y,w,h] in cells; buildings are [x,y,w,h] in screenshot pixels. */\n'use strict';\n"
pathlib.Path(__file__).parent.parent.joinpath('src/mapdata.js').write_text(hdr + out); print('mapdata.js', len(out), 'bytes')
if dbg:
    ov = Image.open(src).convert('RGB').crop((0, Y0, W, Y1)); od = ImageDraw.Draw(ov, 'RGBA')
    for j in range(0, len(houses), 4): od.rectangle([houses[j], houses[j + 1], houses[j] + houses[j + 2] - 1, houses[j + 1] + houses[j + 3] - 1], outline=(255, 220, 120, 255))
    for (i, ax_, ay_, bx, by) in BRIDGES: od.line([ax_, ay_, bx, by], fill=(255, 40, 40, 255), width=5); od.text(((ax_ + bx) / 2 + 4, (ay_ + by) / 2), str(i), fill=(255, 255, 0, 255))
    for e in EDGES:
        pts = e[3]; od.line([(pts[i], pts[i + 1]) for i in range(0, len(pts), 2)], fill=(255, 200, 0, 255), width=2)
    for n_ in NODES: od.ellipse([n_[0] - 3, n_[1] - 3, n_[0] + 3, n_[1] + 3], fill=(255, 60, 200, 255))
    ov.save(dbg.replace('.png', '-over.png'))
    o = np.zeros((H, W, 3), np.uint8); o[:] = (40, 70, 40); up = lambda m: np.kron(m, np.ones((CELL, CELL), bool))
    for m, c in ((park, (60, 140, 70)), (lot, (90, 90, 100)), (walk, (150, 150, 140)), (road, (50, 50, 60)), (court, (70, 150, 170)), (dirt, (150, 110, 70)), (trl, (200, 190, 160))): o[up(m)] = c
    im = Image.fromarray(o); d2 = ImageDraw.Draw(im)
    for L, c in ((houses, (230, 200, 150)), (blocks, (200, 120, 200))):
        for j in range(0, len(L), 4): d2.rectangle([L[j], L[j + 1], L[j] + L[j + 2] - 1, L[j + 1] + L[j + 3] - 1], fill=c)
    d2.ellipse([hx - 4, hy - 6, hx + 4, hy + 2], fill=(255, 60, 60)); im.save(dbg)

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
Y0, Y1 = 300, 1700                      # rows of the screenshot that become the game map (Lorain Rd .. Overlook Dr)
UNIT = 3.5                              # game units per screenshot pixel
CELL = 2                                # ground cells are 2 x 2 pixels
a = np.array(Image.open(src).convert('RGB')).astype(int)[Y0:Y1]
H, W = a.shape[:2]
BG, PARK, BLD, ROAD, COMM, UNK = range(6)
pal = np.array([(55, 68, 87), (36, 86, 85), (75, 90, 122), (100, 115, 138), (68, 68, 100)])
d = ((a[:, :, None, :] - pal[None, None]) ** 2).sum(-1); cls = d.argmin(-1); cls[d.min(-1) > 900] = UNK
# the blue dot: where home is
blue = (a[:, :, 2] > 200) & (a[:, :, 0] < 120) & (a[:, :, 1] > 90) & (a[:, :, 1] < 190)
ys, xs = np.nonzero(blue); hx, hy = int(xs.mean()), int(ys.mean()); print('home dot at', hx, hy, 'of', W, H)
yy, xx = np.mgrid[0:H, 0:W]
# the dot and its heading cone hide what is under them: forget those pixels (the street is redrawn below)
hide = ((xx - hx) ** 2 + (yy - hy) ** 2 < 42 ** 2) | ((xx > hx - 95) & (xx < hx + 8) & (yy > hy - 125) & (yy < hy - 18) & (cls != ROAD) & (cls != BG))
cls[hide & (cls != ROAD)] = UNK
# --- streets: labels and icons sit on top of them. Bridge each hidden stretch between the road ends that touch it.
R = ndi.binary_opening(cls == ROAD, structure=np.ones((3, 3)))   # the soft edges of white lettering read as street colour: too thin to be one
# a label hides a stretch of street. For each hidden patch, find the street ends that touch it and join them
# in order along the direction they run.
blobs, nb = ndi.label(ndi.binary_dilation(cls == UNK, iterations=7))
img = Image.fromarray((R * 255).astype(np.uint8)); dr = ImageDraw.Draw(img)
for i, sl in enumerate(ndi.find_objects(blobs), 1):
    y0, y1, x0, x1 = max(0, sl[0].start - 6), min(H, sl[0].stop + 6), max(0, sl[1].start - 6), min(W, sl[1].stop + 6)
    blob = blobs[y0:y1, x0:x1] == i; con = ndi.binary_dilation(blob, iterations=4) & ~blob & R[y0:y1, x0:x1]
    cl, nc = ndi.label(con, structure=np.ones((3, 3)))
    if nc < 2: continue
    cen = np.array([(c[1], c[0]) for c in ndi.center_of_mass(con, cl, range(1, nc + 1))])
    pts = np.argwhere(con)[:, ::-1].astype(float); ax = np.linalg.svd(pts - pts.mean(0), full_matrices=False)[2][0]
    order = np.argsort(cen @ ax)
    for p, q in zip(order[:-1], order[1:]):
        (ax_, ay_), (bx, by) = cen[p], cen[q]; mx, my = int((ax_ + bx) / 2), int((ay_ + by) / 2)
        if blob[my, mx] and np.hypot(bx - ax_, by - ay_) < 320: dr.line([ax_ + x0, ay_ + y0, bx + x0, by + y0], fill=255, width=6)
# two things the colours cannot give: Lorain Rd is drawn as a main road (near white, so it reads as lettering),
# and the heading cone of the blue dot hides the middle of Parkdale Ave. Both are straight; draw them.
for (x0, y0), (x1, y1), wd in (((-10, 328), (590, -1), 13), ((596, 600), (782, 605), 6)): dr.line([x0, y0, x1, y1], fill=255, width=wd)
R = np.array(img) > 0
# under the blue dot the gap is wider: carry home's street straight through it
ry = [int(np.nonzero(R[hy:hy + 60, x])[0].mean()) + hy for x in (hx - 50, hx + 50)]
img = Image.fromarray((R * 255).astype(np.uint8)); ImageDraw.Draw(img).line([hx - 52, ry[0], hx + 52, ry[1]], fill=255, width=6); R = np.array(img) > 0
lab, n = ndi.label(R, structure=np.ones((3, 3))); sizes = ndi.sum(R, lab, range(1, n + 1)); R = np.isin(lab, [i + 1 for i, s in enumerate(sizes) if s >= 60])
# --- everything else hidden by a label takes the nearest plain ground (never a building)
known = np.isin(cls, (BG, PARK, COMM)) & ~R
idx = ndi.distance_transform_edt(~known, return_distances=False, return_indices=True)
ground = cls[idx[0], idx[1]]; ground[cls == BLD] = BG
# parks are whole: icons and names printed on them are not holes. Shop lots lose their specks.
pk = ndi.binary_fill_holes(ndi.binary_closing(ground == PARK, iterations=6)); pk = ndi.binary_opening(pk, iterations=2)
cm = ndi.binary_opening(ndi.binary_closing(ground == COMM, iterations=4), iterations=4)
lab, n = ndi.label(cm); sizes = ndi.sum(cm, lab, range(1, n + 1)); cm = np.isin(lab, [i + 1 for i, s in enumerate(sizes) if s >= 1500])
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
park = cells(ground == PARK) & ~road & ~walk; lot = cells(ground == COMM) & ~road & ~walk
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
G = {k: greedy(v) for k, v in (('road', road), ('walk', walk), ('park', park), ('lot', lot), ('grass', ~(road | walk | park | lot)))}
# --- buildings: a small tidy one is a house (one box); anything else is cut into boxes
lab, n = ndi.label(B); houses = []; blocks = []
for i, sl in enumerate(ndi.find_objects(lab), 1):
    comp = lab[sl] == i; area = int(comp.sum()); h, w = comp.shape
    if area < 40: continue
    x0, y0 = sl[1].start, sl[0].start
    if w <= 36 and h <= 36: houses += [x0, y0, w, h]
    else:
        pad = np.zeros(((h + 1) // 2 * 2, (w + 1) // 2 * 2), bool); pad[:h, :w] = comp
        g = greedy(pad.reshape(pad.shape[0] // 2, 2, pad.shape[1] // 2, 2).mean((1, 3)) >= .5, 200)
        for j in range(0, len(g), 4):
            if g[j + 2] * g[j + 3] >= 6: blocks += [x0 + g[j] * 2, y0 + g[j + 1] * 2, g[j + 2] * 2, g[j + 3] * 2]
print({k: len(v) // 4 for k, v in G.items()}, 'houses', len(houses) // 4, 'blocks', len(blocks) // 4)
out = 'const MAPDATA=' + json.dumps({'unit': UNIT, 'cell': CELL, 'w': W, 'h': H, 'home': [hx, hy - 2], **G, 'houses': houses, 'blocks': blocks}, separators=(',', ':')) + ';\n'
hdr = "/* Generated by tools/mapgen.py from Will's map screenshot - do not edit by hand.\n   Ground rectangles are [x,y,w,h] in cells; buildings are [x,y,w,h] in screenshot pixels. */\n'use strict';\n"
pathlib.Path(__file__).parent.parent.joinpath('src/mapdata.js').write_text(hdr + out); print('mapdata.js', len(out), 'bytes')
if dbg:
    o = np.zeros((H, W, 3), np.uint8); o[:] = (40, 70, 40); up = lambda m: np.kron(m, np.ones((CELL, CELL), bool))
    for m, c in ((park, (60, 140, 70)), (lot, (90, 90, 100)), (walk, (150, 150, 140)), (road, (50, 50, 60))): o[up(m)] = c
    im = Image.fromarray(o); d2 = ImageDraw.Draw(im)
    for L, c in ((houses, (230, 200, 150)), (blocks, (200, 120, 200))):
        for j in range(0, len(L), 4): d2.rectangle([L[j], L[j + 1], L[j] + L[j + 2] - 1, L[j + 1] + L[j + 3] - 1], fill=c)
    d2.ellipse([hx - 4, hy - 6, hx + 4, hy + 2], fill=(255, 60, 60)); im.save(dbg)

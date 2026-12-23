# The pictures of pad buttons, drawn here from strokes and made into a very small font (src/shippads.woff2), so that wherever the game
# writes the name of a button it can write a picture of it instead. Only needed again if a shape changes:
#   pip install fonttools brotli skia-pathops && python3 tools/padfont.py [proof.svg]
# U+E000 + 32 * maker + button. Makers: 0 the letters A B X Y, 1 four shapes, 2 the letters the other way about, 3 only where it is.
# Buttons are numbered as browsers number them (0 to 16), then 17 and 18 for the sticks. src/input.js knows the same numbers.
import sys, math
import pathops
from pathops import Path, op, PathOp, LineCap, LineJoin
from fontTools.fontBuilder import FontBuilder
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.pens.cu2quPen import Cu2QuPen
from fontTools.pens.svgPathPen import SVGPathPen

CX, CY, R = 470, 330, 430  # a button sits a little under the line, the way a capital in a circle does

def line(pts, w, close=False, cap=LineCap.ROUND_CAP):
    p = Path()
    p.moveTo(*pts[0])
    for q in pts[1:]:
        p.lineTo(*q)
    if close:
        p.close()
    p.stroke(w, cap, LineJoin.ROUND_JOIN, 4)
    p.convertConicsToQuads()
    p.simplify()
    return p

def arc(cx, cy, rx, ry, a0, a1, w, n=28):
    return line([(cx + rx * math.cos(math.radians(a0 + (a1 - a0) * i / n)), cy + ry * math.sin(math.radians(a0 + (a1 - a0) * i / n))) for i in range(n + 1)], w)

def oval(cx, cy, rx, ry=None):
    ry = ry or rx
    p, k = Path(), 0.5522848
    p.moveTo(cx + rx, cy)
    p.cubicTo(cx + rx, cy + k * ry, cx + k * rx, cy + ry, cx, cy + ry)
    p.cubicTo(cx - k * rx, cy + ry, cx - rx, cy + k * ry, cx - rx, cy)
    p.cubicTo(cx - rx, cy - k * ry, cx - k * rx, cy - ry, cx, cy - ry)
    p.cubicTo(cx + k * rx, cy - ry, cx + rx, cy - k * ry, cx + rx, cy)
    p.close()
    return p

def poly(pts):
    p = Path()
    p.moveTo(*pts[0])
    for q in pts[1:]:
        p.lineTo(*q)
    p.close()
    return p

def box(x0, y0, x1, y1, r):  # r: how round each corner is: bottom left, bottom right, top right, top left
    out = Path()
    k = 0.45
    a, b, c, d = r
    out.moveTo(x0 + a, y0)
    out.lineTo(x1 - b, y0)
    out.cubicTo(x1 - b * k, y0, x1, y0 + b * k, x1, y0 + b)
    out.lineTo(x1, y1 - c)
    out.cubicTo(x1, y1 - c * k, x1 - c * k, y1, x1 - c, y1)
    out.lineTo(x0 + d, y1)
    out.cubicTo(x0 + d * k, y1, x0, y1 - d * k, x0, y1 - d)
    out.lineTo(x0, y0 + a)
    out.cubicTo(x0, y0 + a * k, x0 + a * k, y0, x0 + a, y0)
    out.close()
    return out

def join(*P):
    o = Path()
    for p in P:
        o = op(o, p, PathOp.UNION)
    return o

def cut(a, *P):
    for p in P:
        a = op(a, p, PathOp.DIFFERENCE)
    return a

# ---- letters, as strokes in a box one wide and one high
def letter(c, x, y, w, h, s):
    X, Y = (lambda u: x + u * w), (lambda v: y + v * h)
    L = lambda *p, close=False: line([(X(u), Y(v)) for u, v in p], s, close)
    A = lambda cx, cy, rx, ry, a, b: arc(X(cx), Y(cy), rx * w, ry * h, a, b, s)
    return {
        'A': lambda: join(L((0, 0), (0.5, 1), (1, 0)), L((0.2, 0.32), (0.8, 0.32))),
        'B': lambda: join(L((0.06, 0), (0.06, 1), (0.5, 1)), A(0.5, 0.76, 0.36, 0.24, 90, -90), L((0.5, 0.52), (0.06, 0.52)), A(0.52, 0.26, 0.42, 0.26, 90, -90), L((0.52, 0), (0.06, 0))),
        'X': lambda: join(L((0, 0), (1, 1)), L((0, 1), (1, 0))),
        'Y': lambda: join(L((0, 1), (0.5, 0.48), (1, 1)), L((0.5, 0.48), (0.5, 0))),
        'L': lambda: L((0.08, 1), (0.08, 0), (0.92, 0)),
        'R': lambda: join(L((0.06, 0), (0.06, 1), (0.5, 1)), A(0.5, 0.74, 0.4, 0.26, 90, -90), L((0.5, 0.48), (0.06, 0.48)), L((0.5, 0.48), (0.94, 0))),
        'T': lambda: join(L((0, 1), (1, 1)), L((0.5, 1), (0.5, 0))),
        'Z': lambda: L((0.04, 1), (0.96, 1), (0.04, 0), (0.96, 0)),
        '1': lambda: L((0.2, 0.78), (0.56, 1), (0.56, 0)),
        '2': lambda: join(A(0.48, 0.7, 0.42, 0.3, 165, -28), L((0.86, 0.56), (0.06, 0), (0.94, 0))),
        '3': lambda: join(A(0.46, 0.76, 0.4, 0.24, 150, -90), A(0.46, 0.26, 0.44, 0.26, 90, -150)),
    }[c]()

def word(s, cx, cy, h, w, st, gap=0.42):
    n = len(s)
    W = n * w + (n - 1) * w * gap
    return join(*[letter(c, cx - W / 2 + i * w * (1 + gap), cy - h / 2, w, h, st) for i, c in enumerate(s)])

disc = lambda: oval(CX, CY, R)
face = lambda c: cut(disc(), word(c, CX, CY, 420, 340, 104))
WIDE = 1180
def bumper(s, side):
    b = box(40, 30, WIDE - 40, 640, (90, 90, 330 if side else 110, 110 if side else 330))
    return cut(b, word(s, WIDE / 2, 325, 330, 270, 92))
def trigger(s, side):
    b = box(110, -90, WIDE - 110, 740, (300 if not side else 120, 300 if side else 120, 210, 210))
    return cut(b, word(s, WIDE / 2, 330, 330, 250, 88))
def stick(s, push):
    ring = cut(oval(CX, CY, R), oval(CX, CY, R - 74))
    if push:
        return cut(join(oval(CX, CY, R)), word(s, CX, CY, 330, 220, 84))
    return join(ring, cut(oval(CX, CY, 262), letter(s, CX - 70, CY - 105, 150, 210, 70)))
def dpad(d):
    a, L = 150, 420
    cross = join(box(CX - a, CY - L, CX + a, CY + L, (50,) * 4), box(CX - L, CY - a, CX + L, CY + a, (50,) * 4))
    dx, dy = [(0, 1), (0, -1), (-1, 0), (1, 0)][d]
    hollow = cut(cross, box(CX - a + 62, CY - L + 62, CX + a - 62, CY + L - 62, (20,) * 4), box(CX - L + 62, CY - a + 62, CX + L - 62, CY + a - 62, (20,) * 4))
    arm = box(CX + dx * 285 - (150 if dx == 0 else 135), CY + dy * 285 - (150 if dy == 0 else 135), CX + dx * 285 + (150 if dx == 0 else 135), CY + dy * 285 + (150 if dy == 0 else 135), (50,) * 4)
    return join(hollow, arm)
def bars():
    return cut(disc(), *[line([(CX - 170, CY + y), (CX + 170, CY + y)], 74) for y in (130, 0, -130)])
def panes():  # two windows, one behind the other
    a = line([(CX - 200, CY - 30), (CX - 200, CY + 180), (CX + 60, CY + 180)], 70)
    b = line([(CX - 80, CY + 60), (CX + 190, CY + 60), (CX + 190, CY - 170), (CX - 80, CY - 170)], 70, True)
    return cut(disc(), a, b)
def plus(v):
    p = [line([(CX - 200, CY), (CX + 200, CY)], 104)]
    if v:
        p.append(line([(CX, CY - 200), (CX, CY + 200)], 104))
    return cut(disc(), *p)
def rays():  # three short strokes going up and out
    return cut(disc(), *[line([(CX + 120 * math.sin(a), CY - 120 + 120 * math.cos(a)), (CX + 330 * math.sin(a), CY - 120 + 330 * math.cos(a))], 74) for a in (-0.6, 0, 0.6)])
def shape(k):
    s = 90
    if k == 'cross':
        q = [line([(CX - 165, CY - 165), (CX + 165, CY + 165)], s), line([(CX - 165, CY + 165), (CX + 165, CY - 165)], s)]
    if k == 'ring':
        q = [cut(oval(CX, CY, 238), oval(CX, CY, 238 - s))]
    if k == 'square':
        q = [line([(CX - 165, CY - 165), (CX + 165, CY - 165), (CX + 165, CY + 165), (CX - 165, CY + 165)], s, True)]
    if k == 'tri':
        q = [line([(CX - 200, CY - 130), (CX + 200, CY - 130), (CX, CY + 215)], s, True)]
    return cut(disc(), *q)
def where(i):  # four buttons, and this is the one
    P = [(0, -1), (1, 0), (-1, 0), (0, 1)]
    out = []
    for j, (x, y) in enumerate(P):
        o = oval(CX + x * 262, CY + y * 262, 178)
        out.append(o if j == i else cut(o, oval(CX + x * 262, CY + y * 262, 178 - 58)))
    return join(*out)
def home():
    return cut(disc(), oval(CX, CY, 170))

N, W = 940, WIDE
common = {12: (dpad(0), N), 13: (dpad(1), N), 14: (dpad(2), N), 15: (dpad(3), N), 16: (home(), N), 17: (stick('L', 0), N), 18: (stick('R', 0), N)}
SETS = [
    {0: (face('A'), N), 1: (face('B'), N), 2: (face('X'), N), 3: (face('Y'), N), 4: (bumper('LB', 0), W), 5: (bumper('RB', 1), W), 6: (trigger('LT', 0), W), 7: (trigger('RT', 1), W), 8: (panes(), N), 9: (bars(), N), 10: (stick("L3", 1), N), 11: (stick("R3", 1), N)},
    {0: (shape('cross'), N), 1: (shape('ring'), N), 2: (shape('square'), N), 3: (shape('tri'), N), 4: (bumper('L1', 0), W), 5: (bumper('R1', 1), W), 6: (trigger('L2', 0), W), 7: (trigger('R2', 1), W), 8: (rays(), N), 9: (bars(), N), 10: (stick('L3', 1), N), 11: (stick('R3', 1), N)},
    {0: (face('B'), N), 1: (face('A'), N), 2: (face('Y'), N), 3: (face('X'), N), 4: (bumper('L', 0), W), 5: (bumper('R', 1), W), 6: (trigger('ZL', 0), W), 7: (trigger('ZR', 1), W), 8: (plus(0), N), 9: (plus(1), N), 10: (stick('L3', 1), N), 11: (stick('R3', 1), N)},
    {0: (where(0), N), 1: (where(1), N), 2: (where(2), N), 3: (where(3), N), 4: (bumper('L1', 0), W), 5: (bumper('R1', 1), W), 6: (trigger('L2', 0), W), 7: (trigger('R2', 1), W), 8: (panes(), N), 9: (bars(), N), 10: (stick('L3', 1), N), 11: (stick('R3', 1), N)},
]

glyphs, metrics, cmap, order = {}, {}, {}, ['.notdef']
glyphs['.notdef'] = TTGlyphPen(None).glyph()
metrics['.notdef'] = (N, 0)
proof = []
for m, S in enumerate(SETS):
    for i, (p, w) in sorted({**S, **common}.items()):
        n = f'p{m}_{i}'
        code = 0xE000 + 32 * m + i
        if m and i in common:
            cmap[code] = f'p0_{i}'
            continue
        p.simplify()
        t = TTGlyphPen(None)
        p.draw(Cu2QuPen(t, 1.2, reverse_direction=True))
        glyphs[n] = t.glyph()
        metrics[n] = (w, 0)
        cmap[code] = n
        order.append(n)
        sv = SVGPathPen(None)
        p.draw(sv)
        proof.append((m, i, w, sv.getCommands()))
f = FontBuilder(1000, isTTF=True)
f.setupGlyphOrder(order)
f.setupCharacterMap(cmap)
f.setupGlyf(glyphs)
f.setupHorizontalMetrics({n: (w, f.font['glyf'][n].xMin if hasattr(f.font['glyf'][n], 'xMin') else 0) for n, (w, _) in metrics.items()})
f.setupHorizontalHeader(ascent=800, descent=-200)
f.setupNameTable({'familyName': 'Swordmasters Pads', 'styleName': 'Regular'})
f.setupOS2(sTypoAscender=800, sTypoDescender=-200, usWinAscent=800, usWinDescent=200)
f.setupPost(keepGlyphNames=False)
f.font.flavor = 'woff2'
f.font.save('src/shippads.woff2')
if len(sys.argv) > 1:
    out = ''.join(f'<g transform="translate({i * 1250},{m * 1100 + 900}) scale(1,-1)"><path d="{d}"/></g>' for m, i, w, d in proof)
    open(sys.argv[1], 'w').write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24000 4500" width="1900"><rect width="24000" height="4500" fill="#fff4dc"/>{out}</svg>')

#!/usr/bin/env python3
"""The Palm Court band. One waltz in four stems that play in step: 0 polite, 1 warm, 2 rowdy, 3 riot; plus the cup's version. python3 tools/audio/music.py [band|cup] (Echo)"""
import sys, json; from functools import lru_cache; from dsp import *
N = dict(C=0, D=2, E=4, F=5, G=7, A=9, B=11)
def m(s): a = 1 if '#' in s else -1 if s[1] == 'b' else 0; return N[s[0]] + a + 12 * (int(s[-1]) + 1)
hz = lambda n: 440 * 2 ** ((n - 69) / 12)
def adsr(t, d, a, r): return np.minimum(1, t / a) * np.clip((d + r - t) / r, 0, 1)
BODY = [(60, .2), (200, .7), (290, 1), (450, .75), (700, .6), (1000, .5), (1700, .45), (2600, .6), (3400, .45), (5000, .15), (9000, .03)]
def bowed(n, d, vib=.006, a=.05, r=.09, bright=1.0, bite=.25):
    t = T(d + r); f = hz(n) * (1 + vib * np.sin(TAU * 5.6 * t + U(0, 6)) * np.minimum(1, t / .22)) * (1 - .012 * np.exp(-t / .03)); ph = TAU * np.cumsum(f) / SR; H = int(min(26, 12000 / hz(n))); x = sum(np.sin(ph * h + U(0, 6)) / h ** (1.15 / bright) for h in range(1, H)); x = x + bite * filt(rng.standard_normal(len(t)), 1200, 7000, 1) * np.exp(-t / .03) * 2; return shape(x, BODY) * adsr(t, d, a, r) * .22
def ens(n, d, **k): return sum(bowed(n + c / 100, d, **k)[:int((d + .09) * SR)] for c in (-9, 1, 8)) * .55
def pizz(n, d=.6, bright=1.0): t = T(d); f = hz(n); return shape(sum(np.sin(TAU * f * h * t) * np.exp(-t * (5.5 + 2.4 * h / bright + f / 160)) * abs(np.sin(np.pi * h * .23)) / h ** .8 for h in range(1, 16)), BODY) * np.minimum(1, t / .0015) * .8
def bass(n, d=.75): t = T(d); f = hz(n); return sum(np.sin(TAU * f * h * t) * np.exp(-t * (3 + 1.7 * h)) * a for h, a in ((1, 1), (2, .7), (3, .35), (4, .22), (5, .1), (6, .06))) * np.minimum(1, t / .003) + filt(noise(d), 300, 1500, 2) * np.exp(-t / .006) * .3
def box(n, d): t = T(d + .06); f = hz(n); return sum((np.sin(TAU * f * h * t * 1.0035) + np.sin(TAU * f * h * t * .9965)) * a for h, a in ((1, .6), (2, .5), (3, .42), (4, .2), (5, .22), (6, .1), (7, .09), (9, .04))) * adsr(t, d, .02, .06) * .16
def clar(n, d): t = T(d + .07); f = hz(n) * (1 + .003 * np.sin(TAU * 5 * t)); ph = TAU * np.cumsum(f) / SR; return sum(np.sin(ph * h) * a for h, a in ((1, 1), (2, .05), (3, .42), (4, .05), (5, .2), (6, .05), (7, .11), (9, .05))) * adsr(t, d, .03, .07) * .38
def tuba(n, d): t = T(d + .08); f = hz(n) * (1 - .03 * np.exp(-t / .02)); ph = TAU * np.cumsum(f) / SR; b = 1.1 + .6 * np.exp(-t / .1); return sum(np.sin(ph * h) * np.exp(-h / (2.8 * b)) for h in range(1, 11)) * adsr(t, d, .018, .08) * .75
def bone(n, d, slide=-2): t = T(d + .07); f = hz(n + slide * np.exp(-t / .045)) * (1 + .004 * np.sin(TAU * 5.5 * t)); ph = TAU * np.cumsum(f) / SR; return sat(sum(np.sin(ph * h) * np.exp(-h / 5.5) for h in range(1, 18)) * .35, 1.4) * adsr(t, d, .025, .07) * .6
def xylo(n): t = T(.32); f = hz(n); return (np.sin(TAU * f * t) * np.exp(-t * 17) + .45 * np.sin(TAU * f * 3 * t) * np.exp(-t * 38) + .2 * np.sin(TAU * f * 6.1 * t) * np.exp(-t * 70)) + filt(noise(.32), 2000, 9000, 1) * np.exp(-t / .0025) * .25
def celesta(n, d=1.6): t = T(d); f = hz(n); return np.sin(TAU * f * t) * np.exp(-t * 3) + .22 * np.sin(TAU * f * 4 * t) * np.exp(-t * 9) + .06 * np.sin(TAU * f * 10.2 * t) * np.exp(-t * 30)
def banjo(n): t = T(.4); f = hz(n); return shape(sum(np.sin(TAU * f * h * t) * np.exp(-t * (7 + 1.4 * h)) * abs(np.sin(np.pi * h * .13)) / h ** .45 for h in range(1, 20)), [(100, .2), (500, .7), (1200, 1), (3000, .8), (7000, .2)]) * .5
def snare(g=1): t = T(.18); return (filt(noise(.18), 1200, 9000, 1) * np.exp(-t / .035) + np.sin(TAU * 190 * t) * np.exp(-t / .03) * .5) * .4 * g
def brush(g=1): t = T(.2); return filt(noise(.2), 2500, 9000, 2) * np.minimum(1, t / .03) * np.exp(-t / .05) * .3 * g
def block(f): t = T(.12); return (np.sin(TAU * f * t) + .5 * np.sin(TAU * f * 1.52 * t)) * np.exp(-t / .016) * .7
def bd(): t = T(.4); return np.sin(TAU * np.cumsum(48 + 70 * np.exp(-t / .02)) / SR) * np.exp(-t / .1)
def crash(): t = T(1.6); return filt(noise(1.6), 3000, 14000, 1) * np.exp(-t / .38) * .35
CH = {'G': (43, [59, 62, 67]), 'G7': (43, [59, 62, 65]), 'D7': (38, [60, 62, 66]), 'C': (36, [60, 64, 67]), 'Am': (45, [57, 60, 64]), 'Em': (40, [59, 64, 67]), 'B7': (47, [57, 59, 63]), 'A7': (45, [61, 64, 67]), 'E7': (40, [59, 62, 68])}
A = 'G G D7 D7 D7 D7 G G G G7 C C Am D7 G G'.split(); B = 'Em Em B7 B7 B7 B7 Em Em C C G G A7 A7 D7 D7'.split()
MA = 'D5:2 G5:2 B5:2 | A5:1 G5:1 F#5:1 G5:1 D5:2 | C5:2 F#5:2 A5:2 | G5:1 F#5:1 E5:1 F#5:1 D5:2 | C5:2 D5:2 F#5:2 | A5:2 C6:2 A5:2 | B5:4 A5:1 B5:1 | G5:4 -:2 | D5:2 G5:2 B5:2 | D6:1 C6:1 B5:1 A5:1 G5:1 F5:1 | E5:2 G5:2 C6:2 | E6:3 D6:1 C6:2 | B5:1 C6:1 A5:2 E5:2 | F#5:1 G5:1 A5:2 F#5:2 | G5:2 B5:1 A5:1 F#5:2 | G5:4 -:2'
MB = 'E5:4 F#5:1 G5:1 | B5:4 A5:1 G5:1 | F#5:3 G5:1 A5:2 | D#5:6 | F#5:4 G5:1 A5:1 | C6:4 B5:1 A5:1 | G5:3 A5:1 B5:2 | E5:6 | C6:2 E6:2 C6:2 | G5:2 C6:2 E6:2 | D6:3 C6:1 B5:2 | G5:4 B5:2 | C#6:2 E6:2 G6:2 | F#6:1 E6:1 C#6:2 A5:2 | D6:2 A5:1 B5:1 C6:1 C#6:1 | D6:4 -:2'
CA = 'B4:6 | B4:6 | A4:6 | A4:4 C5:2 | F#4:6 | F#4:4 C5:2 | D5:6 | B4:2 C5:2 D5:2 | B4:6 | B4:4 D5:2 | C5:6 | G4:4 G5:2 | E5:6 | C5:4 A4:2 | B4:2 D5:2 C5:2 | B4:6'
CB = 'G4:6 | E4:6 | A4:6 | F#4:2 A4:2 B4:2 | D#4:6 | A4:6 | B4:6 | G4:2 F#4:2 E4:2 | E5:6 | C5:6 | B4:6 | D5:6 | A4:6 | G4:6 | F#4:6 | A4:2 C5:2 D5:2'
def line(s):
    t = 0; o = []
    for w in s.split():
        if w == '|': continue
        n, k = w.split(':'); 
        if n != '-': o.append((t, int(k), m(n)))
        t += int(k)
    return o, t
def render(name, sec, plan, reverb=(.9, .2), wrap=True):  # plan: list of (time, sample, gain, pan). mixes with a room and folds the tail back to the start so it loops
    L = int(round(sec * SR)); n = L + int(3 * SR); l, r = np.zeros(n), np.zeros(n)
    for t, x, g, p in plan: i = max(0, int(t * SR)); k = min(len(x), n - i); a = (p + 1) * np.pi / 4; l[i:i + k] += x[:k] * g * np.cos(a); r[i:i + k] += x[:k] * g * np.sin(a)
    l = room(l, reverb[0], reverb[1], 4200, .012)[:n]; r = room(r, reverb[0], reverb[1], 4200, .017)[:n]; y = np.stack([l, r], 1); y = np.apply_along_axis(lambda c: filt(c, 45, 12000, 2), 0, y)
    if wrap: y[:n - L] += y[L:].copy(); y = y[:L]
    return y
def band():
    bpm = 178; q = 60 / bpm; e = q / 2; bars = A + B + A; BAR = 3 * q; total = len(bars) * BAR; mel = [(MA, 0, 0), (MB, 16, 0), (MA, 32, 0)]; ctr = [(CA, 0), (CB, 16), (CA, 32)]
    ln = lru_cache(None)(lambda f, *a: f(*a)); st = [[] for _ in range(4)]; hum = lambda s=.006: float(rng.normal(0, s)); put = lambda k, t, x, g, p=0: st[k].append((max(0, t + hum()), x, g * float(U(.9, 1.08)), p))
    for i, c in enumerate(bars):
        t = i * BAR; root, tri = CH[c]; fifth = root + 7 if root < 41 else root - 5; lift = 1.12 if i >= 32 else 1
        put(0, t, ln(bass, root if i % 2 == 0 else fifth), .62, -.1)
        for b in (1, 2):
            for j, n in enumerate(tri): put(0, t + b * q, ln(pizz, n, .5), .2, -.35 + .3 * j)
            put(1, t + b * q, ln(brush), .5, .3); [put(1, t + b * q, ln(box, n, q * .42), .17, .4) for n in tri]
        # 2: rowdy. tuba oom, banjo off-beats, trotting blocks, snare that gallops at the end of every fourth bar
        put(2, t, ln(tuba, root - (12 if root > 43 else 0) + (0 if i % 2 == 0 else (7 if root < 41 else -5)), q * .8), .55, 0); put(2, t, ln(bd), .5)
        for b in (1, 2): [put(2, t + b * q, ln(banjo, n + 12), .3, .5) for n in tri]; put(2, t + b * q, ln(snare), .55, .15)
        for k in range(3): put(2, t + k * q, ln(block, 720), .3, -.55); put(2, t + k * q + e, ln(block, 980), .2, -.45); put(2, t + k * q + e * 1.5, ln(block, 980), .16, -.4)
        if i % 4 == 3: [put(2, t + k * q / 3, ln(snare), .2 + .05 * k, .1) for k in range(9)]; put(2, t + 2 * q, ln(bone, tri[2] - 12, q * .9, -4), .5, -.3)
        elif i % 2 == 1: put(2, t + q, ln(bone, tri[0] - 12 if tri[0] > 55 else tri[0], q * 1.4, -2), .4, -.3)
        # 3: riot. fiddle runs in sixteenths, crashes, extra bass drum
        arp = [tri[0] + 12, tri[1] + 12, tri[2] + 12, tri[0] + 24, tri[2] + 12, tri[1] + 12]; [put(3, t + k * e / 2, ln(bowed, arp[(k + i) % 6] + (12 if k % 6 == 5 else 0), e * .4, 0, .008, .03, 1.2, .6), .3, .35) for k in range(12)]
        for k in range(6): put(3, t + k * e, ln(bd), .28 if k % 2 else .42); put(3, t + k * e, ln(snare), .22 if k % 2 == 0 else .34, -.2)
        if i % 4 == 0: put(3, t, ln(crash), .8, .1)
    for s, b0, _ in mel:
        for a, k, n in line(s)[0]:
            t = b0 * BAR + a * e; d = k * e; put(0, t, ln(bowed, n, d * .86, .007, .03, .07), .62 if b0 < 32 else .7, .12); put(1, t, ln(ens, n - 12, d * .9), .55, -.2); put(1, t, ln(ens, n, d * .9), .4, .25)
            put(3, t, ln(xylo, n + 12), .5, -.4); put(3, t, ln(clar, n + 12, d * .7), .32, -.15)
            if k >= 2 and n: put(3, t + d / 2, ln(xylo, n + 12), .3, -.4)
    for s, b0 in ctr:
        for a, k, n in line(s)[0]: t = b0 * BAR + a * e; put(1, t, ln(clar, n, k * e * .9), .42, -.45); put(2, t, ln(bone, n - 12, k * e * .8, -1), .22, -.35)
    ys = [render(f'band{k}', total, st[k]) for k in range(4)]; return ys, dict(sec=total, beat=q, bars=len(bars))
def toyp(n): t = T(.7); f = hz(n); return (np.sin(TAU * f * t) * np.exp(-t * 7) + .5 * np.sin(TAU * f * 2.92 * t) * np.exp(-t * 14) + .25 * np.sin(TAU * f * 5.4 * t) * np.exp(-t * 26)) * .8
def flute(n, d): t = T(d + .08); f = hz(n) * (1 + .006 * np.sin(TAU * 5.2 * t) * np.minimum(1, t / .2)); ph = TAU * np.cumsum(f) / SR; return (np.sin(ph) + .22 * np.sin(2 * ph) + .07 * np.sin(3 * ph) + .12 * filt(rng.standard_normal(len(t)), 1500, 6000, 1) * np.exp(-t / .05)) * adsr(t, d, .035, .08) * .5
def harpsi(n, d=.9): t = T(d); f = hz(n); return shape(sum(np.sin(TAU * f * h * t) * np.exp(-t * (4 + .5 * h)) / h ** .35 for h in range(1, 24) if f * h < 14000), [(100, .3), (900, .7), (2500, 1), (6000, .7), (12000, .2)]) * .22
def chime(n): t = T(2.2); f = hz(n); return sum(np.sin(TAU * f * h * t) * a * np.exp(-t * c) for h, a, c in ((1, .8, 1.6), (2.0, .5, 2.4), (2.76, .35, 3.5), (5.4, .12, 8))) * .6
def ticktock(hi): t = T(.05); return (np.sin(TAU * (2300 if hi else 1700) * t) + .5 * noise(.05)) * np.exp(-t / .006) * .6
def colour(k):  # one extra player per floor, in step with the band: plates, toy piano, flute and birds, clocks and chimes, harpsichord
    bpm = 178; q = 60 / bpm; e = q / 2; bars = A + B + A; BAR = 3 * q; total = len(bars) * BAR; P = []; ln = lru_cache(None)(lambda f, *a: f(*a)); mel = [(a + b * 6, d, n) for s, b in ((MA, 0), (MB, 16), (MA, 32)) for a, d, n in line(s)[0]]
    ctr = [(a + b * 6, d, n) for s, b in ((CA, 0), (CB, 16), (CA, 32)) for a, d, n in line(s)[0]]; put = lambda t, x, g, p=0: P.append((max(0, t + float(rng.normal(0, .004))), x, g, p))
    if k == 0:  # spoons on teacups
        for i in range(len(bars)):
            for b, f in ((1, 2350), (1.5, 3100), (2, 2700)): put(i * BAR + b * q, modes2(f * float(U(.98, 1.02))), .32 if b != 1.5 else .16, .3 - .3 * b)
            if i % 4 == 3: [put(i * BAR + j * q / 2, modes2(1900 + 260 * j), .2, -.5 + .2 * j) for j in range(6)]
    if k == 1:
        for a, d, n in mel: put(a * e, ln(toyp, n + 12), .5, .25); 
        for i in range(len(bars)): put(i * BAR, ln(block, 1250), .3, -.4); put(i * BAR + 1.5 * q, ln(block, 1600), .2, -.4); put(i * BAR + 2 * q, ln(snare, .5), .4, -.2)
    if k == 2:
        for a, d, n in ctr:
            if d >= 4: put(a * e, ln(flute, n + 12, 2 * e), .5, -.2); up = sorted(x + o for x in CH[bars[a // 6]][1] for o in (0, 12, 24, 36) if x + o > n + 13)[:2]; put((a + 2) * e, ln(flute, up[0], e * .8), .38, -.2); put((a + 3) * e, ln(flute, up[1], (d - 3) * e * .9), .42, -.2)
            else: put(a * e, ln(flute, n + 12, d * e * .9), .5, -.2)
    if k == 3:
        for i, c in enumerate(bars):
            for b in range(3): put((i * 3 + b) * q, ln(ticktock, b == 0), .5 if b == 0 else .3, .5 if b % 2 else -.5); put((i * 3 + b) * q + e, ln(ticktock, False), .16, 0)
            if i % 2 == 0: put(i * BAR, ln(chime, CH[c][1][2] + 12), .3, .2)
            if i % 8 == 7: put(i * BAR + q, ln(chime, CH[c][1][1] + 12), .3, -.3); put(i * BAR + 2 * q, ln(chime, CH[c][1][0] + 12), .3, .3)
    if k == 4:
        for i, c in enumerate(bars):
            tri = CH[c][1]; seq = [tri[0], tri[1], tri[2], tri[1] + 12, tri[2], tri[1]]; [put(i * BAR + j * e, ln(harpsi, n + 12), .3 if j else .42, -.3 + .1 * j) for j, n in enumerate(seq)]
        for a, d, n in mel: 
            if a % 6 == 0: put(a * e, ln(harpsi, n + 12), .5, .3)
    return render('c', total, P, (1.0, .22))
def modes2(f): t = T(.22); return (np.sin(TAU * f * t) * np.exp(-t * 26) + .4 * np.sin(TAU * f * 2.63 * t) * np.exp(-t * 40)) * .7
def flourish():  # the band takes a bow when a centrepiece goes
    P = []; q = .15; [P.append((i * q * .5, bowed(n, .1, 0, .01, .04, 1.3, .6), .5, .2)) for i, n in enumerate((67, 71, 74, 79, 83, 86))]; t = 3.2 * q
    for n in (43, 55, 59, 62, 67, 71, 74, 79): P.append((t, bowed(n, .75, .01, .02, .3, 1.2, .5), .42, float(U(-.5, .5)))); 
    P += [(t, tuba(31, .5), .8, 0), (t, crash(), 1, 0), (t, bd(), 1, 0), (t - .22, bone(55, .2, -7), .7, -.3), (t, bone(59, .7, -1), .6, -.3), (t, xylo(91), .6, .4)]; t += .95; [P.append((t, bowed(n, .16, 0, .008, .1, 1.3, .7), .5, .1)) for n in (55, 62, 67, 71)]; P += [(t, tuba(31, .2), .9, 0), (t, bd(), 1, 0), (t, crash(), .6, 0)]; return render('f', 3.2, P, (1.0, .25), wrap=False)
def cup():  # the same tune holding its breath: half speed, celesta and one plucked string, long gaps
    bpm = 84; q = 60 / bpm; e = q / 2; bars = A[:8] + B[:8]; BAR = 3 * q; total = len(bars) * BAR; P = []
    for i, c in enumerate(bars):
        root, tri = CH[c]; t = i * BAR; P.append((t, bass(root, 1.4), .26, 0)); 
        if i % 2 == 0: P.append((t + q, pizz(tri[1], .9), .16, -.3)); P.append((t + 2 * q, pizz(tri[2], .9), .13, .3))
        if i % 4 == 0: [P.append((t, bowed(n, BAR * 3.6, .004, 1.2, 1.5, .7, 0), .07, p)) for n, p in zip(tri, (-.4, 0, .4))]
    for s, b0 in ((MA.split('|')[:8], 0), (MB.split('|')[:8], 8)):
        for a, k, n in line(' | '.join(s))[0]:
            if a % 6 == 0 or k > 1: P.append((b0 * BAR + a * e + float(U(0, .03)), celesta(n + 12), .3, .15))
    return render('cup', total, P, (2.2, .4)), dict(sec=total, beat=q, bars=len(bars))
def chase():  # the dragon: the waltz in the minor, low strings and a drum that will not wait. Leaves room for the cup's tinks
    bpm = 196; q = 60 / bpm; e = q / 2; bars = 'Em Em Am Am B7 B7 Em Em C C Am Am B7 B7 Em B7'.split() * 2; BAR = 3 * q; total = len(bars) * BAR; P = []; ln = lru_cache(None)(lambda f, *a: f(*a))
    low = 'E3:2 G3:2 B3:2 | A#3:1 B3:1 G3:2 E3:2 | A3:2 C4:2 E4:2 | D#4:1 E4:1 C4:2 A3:2 | B3:2 D#4:2 F#4:2 | F4:1 F#4:1 D#4:2 B3:2 | E4:2 B3:2 G3:2 | E3:4 D#3:2 | C4:2 E4:2 G4:2 | F#4:1 G4:1 E4:2 C4:2 | A3:2 C4:2 E4:2 | D#4:1 E4:1 C4:2 A3:2 | B3:2 A3:2 F#3:2 | D#3:2 F#3:2 A3:2 | G3:2 E3:2 B2:2 | D#3:2 F#3:2 B3:2'
    for i, c in enumerate(bars):
        root, tri = CH[c]; t = i * BAR; P.append((t, ln(tuba, root - (12 if root > 43 else 0), q * .8), .5, 0)); P.append((t, ln(bd), .8, 0)); P.append((t + 1.5 * q, ln(bd), .45, 0)); P.append((t + 2.5 * q, ln(bd), .5, 0))
        for k in range(6): P.append((t + k * e, ln(bowed, tri[k % 3] - 12, e * .55, 0, .01, .04, .9, .5), .34, -.4 + .16 * k))
        if i % 4 == 3: P += [(t + k * q / 2, ln(block, 420 + 60 * k), .35, .3) for k in range(6)]
    for r in (0, 16):
        for a, k, n in line(low)[0]: t = r * BAR + a * e; P.append((t, ln(ens, n, k * e * .85), .6 if r else .4, .1)); P.append((t, ln(bone, n, k * e * .7, -1), .42 if r else .28, -.25))
    return render('chase', total, P, (1.1, .24)), dict(sec=total, beat=q, bars=len(bars))
def farm():  # home: one fiddle, a harmonium, all the time in the world
    bpm = 92; q = 60 / bpm; e = q / 2; bars = A + ['G', 'D7', 'G', 'G']; BAR = 3 * q; total = len(bars) * BAR; P = []
    for i, c in enumerate(bars): root, tri = CH[c]; t = i * BAR; [P.append((t, box(n, BAR * .97), .3, p)) for n, p in zip(tri, (-.25, 0, .25))]; P.append((t, box(root, BAR * .97), .26, 0)); P.append((t, pizz(root, 1.1), .3, -.1))
    for a, k, n in line(MA)[0]: P.append((a * e + float(U(0, .04)), bowed(n - 12, k * e * .95, .008, .07, .12, .9), .85, .1))
    P.append((16 * BAR, bowed(m('D5'), 2 * BAR, .006, .3, .8, .8, .1), .6, .1)); P.append((18 * BAR, bowed(m('G4'), 1.8 * BAR, .006, .3, 1, .8, .1), .6, .1)); return render('farm', total, P, (1.6, .28)), dict(sec=total, beat=q, bars=len(bars))
def bed(sec, f):  # an ambience that loops: computed long, tail folded in
    n = int((sec + 1.5) * SR); x = f(sec + 1.5)[:n]; L = int(sec * SR); k = n - L; w = np.sqrt(np.linspace(0, 1, k)); y = x[:L].copy(); y[:k] = x[:k] * w[:, None] + x[L:L + k] * w[::-1][:, None]; return y
def st2(l, r): return np.stack([l, r], 1)
def garden(sec):
    b = [filt(noise(sec), 300, 2500, 1) * .02 * (1 + .5 * np.sin(TAU * T(sec) / 7 + i)) + filt(noise(sec), 1500, 7000, 1) * .03 * (.5 + .5 * (filt(noise(sec), None, 9, 2) * 30).clip(-1, 1)) for i in range(2)]
    for _ in range(int(sec * 1.1)):
        at = U(0, sec - 1); p = U(0, 1); f0 = U(2300, 4600); k = rng.integers(2, 7); 
        for j in range(k): d = U(.05, .13); t = T(d); x = np.sin(TAU * np.cumsum(f0 * (1 + U(-.12, .2) * t / d + .02 * np.sin(TAU * 40 * t))) / SR) * np.sin(np.pi * t / d) * U(.04, .1); add(b[0], x, at + j * U(.09, .15), 1 - p); add(b[1], x, at + j * .12, p)
    return st2(*b)
def clocks(sec):
    b = [np.zeros(int(sec * SR)) for _ in range(2)]
    for i in range(11):
        per = [1, .5, .75, .5, 1.5, .6, 1, .5, .75, 1, .375][i]; f = 700 + 330 * i ** 1.1; p = U(0, 1); g = U(.05, .16); at = U(0, per); k = 0
        while at < sec - .1: x = (np.sin(TAU * f * (1 if k % 2 else .86) * T(.04)) + .4 * noise(.04)) * np.exp(-T(.04) / .006) * g; add(b[0], x, at, 1 - p); add(b[1], x, at, p); at += per; k += 1
    for at, n in ((2.2, 67), (2.2 + .8, 64), (8.4, 60)): x = sum(np.sin(TAU * hz(n) * h * T(2.5)) * a * np.exp(-T(2.5) * 2 * h ** .5) for h, a in ((1, 1), (2.76, .4), (5.4, .15))) * .05; add(b[0], x, at, .8); add(b[1], x, at, .5)
    return st2(*b)
def lufs(x):
    import re; o = subprocess.run(['ffmpeg', '-hide_banner', '-f', 'f32le', '-ar', '44100', '-ac', '2', '-i', '-', '-af', 'ebur128', '-f', 'null', '-'], input=(x * .2).astype(np.float32).tobytes(), capture_output=True).stderr.decode(); return float(re.findall(r'I:\s+(-?[\d.]+) LUFS', o)[-1]) + 13.98
def loop(name, y, kb): PRE, POST = int(.1 * SR), int(.5 * SR); save(name, np.concatenate([y[-PRE:], y, y[:POST]]).ravel(), kb, 2, raw=True)
if __name__ == '__main__':
    J = os.path.join(OUT, 'music.json'); meta = json.load(open(J)) if os.path.exists(J) else {}; want = sys.argv[1:] or ['band', 'cup', 'chase', 'farm', 'amb', 'colour']
    if 'band' in want:
        ys, info = band(); target = [-19, -17, -15.5, -14]; mix = 0; gains = []
        for k, y in enumerate(ys):  # each layer is set so the running mix climbs in even steps
            lo, hi = .01, 20
            for _ in range(11): g = (lo * hi) ** .5; lo, hi = (g, hi) if lufs(mix + y * g) < target[k] else (lo, g)
            mix = mix + y * g; gains.append(g); print('band', k, 'mix', round(lufs(mix), 1), 'LUFS, peak', round(float(abs(mix).max()), 2))
        pk = max(float(abs(y * g).max()) for y, g in zip(ys, gains)); s = min(1, .95 / pk)
        for k, y in enumerate(ys): loop(f'band{k}', y * gains[k] * s, 80)
        meta['band'] = {**info, 'stems': 4, 'gain': 1 / s}
    if 'cup' in want: y, info = cup(); g = 10 ** ((-25 - lufs(y)) / 20); loop('cup', y * g, 72); meta['cup'] = {**info, 'stems': 1, 'gain': 1}; print('cup', round(lufs(y * g), 1), 'peak', round(float(abs(y * g).max()), 2))
    for n, f, tg in (('chase', chase, -18), ('farm', farm, -19)):
        if n in want: y, info = f(); y = y * 10 ** ((tg - lufs(y)) / 20); loop(n, y, 80); meta[n] = {**info, 'stems': 1, 'gain': 1}; print(n, round(lufs(y), 1), 'peak', round(float(abs(y).max()), 2))
    if 'amb' in want:
        for n, f, sec, tg in (('amb_garden', garden, 15, -34), ('amb_clocks', clocks, 12, -36)): y = bed(sec, f); y = y * 10 ** ((tg - lufs(y)) / 20); loop(n, y, 64); meta[n] = dict(sec=sec); print(n, round(lufs(y), 1), 'peak', round(float(abs(y).max()), 2))
    if 'colour' in want:
        for k in range(5): y = colour(k); y = y * 10 ** ((-24 - lufs(y)) / 20); mono = y.mean(1); PRE, POST = int(.1 * SR), int(.5 * SR); save(f'colour{k}', np.concatenate([mono[-PRE:], mono, mono[:POST]]), 48, 1, raw=True); print('colour', k, round(lufs(y), 1), 'peak', round(float(abs(mono).max()), 2))
        y = flourish(); y = y * 10 ** ((-14 - lufs(y)) / 20); y = y[:int(3.4 * SR)] if len(y) > 3.4 * SR else y; y = y * min(1, .95 / abs(y).max()); save('flourish', y.ravel(), 80, 2, raw=True); print('flourish', round(lufs(y), 1))
    json.dump(meta, open(J, 'w')); print(meta)

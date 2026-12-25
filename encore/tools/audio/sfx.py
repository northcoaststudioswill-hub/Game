#!/usr/bin/env python3
"""China Shop sound effects. python3 tools/audio/sfx.py [name ...]"""
import sys; from dsp import *
# ---- breakages: a crack, then a scatter of fragments. Each fragment is a few inharmonic modes that ring and bounce.
def burst(sec, n, flo, fhi, dec, crack=(1500, 9000, .012, .8), body=None, spread=.22, bounce=.35, bright=1.0, dull=None):
    b = np.zeros(int(sec * SR)); c = filt(noise(.09), crack[0], crack[1], 2) * np.exp(-T(.09) / crack[2]); add(b, norm(c), 0, crack[3])
    if body: [add(b, ping(f * U(.97, 1.03), d, a=a), 0, .9) for f, d, a in body]
    for i in range(n):
        at = abs(rng.exponential(spread)) if i > n * .25 else U(0, .018); 
        if at > sec - .08: continue
        size = U(0, 1) ** 1.6; f = flo * (fhi / flo) ** (1 - size * .9); g = (.25 + .75 * size) * np.exp(-at / (sec * .34)) * .5
        def hit(at, g):
            for r in (1, U(1.45, 1.9), U(2.2, 3.1)): 
                if f * r < 17000: add(b, ping(f * r, dec * U(.4, 1.3) / r ** .7, a=g / r ** (1.3 / bright)), at)
            add(b, filt(noise(.006), 3000, None, 1) * np.linspace(1, 0, int(.006 * SR)), at, g * .12)
        hit(at, g)
        k = at; gg = g; step = U(.05, .11)
        while rng.random() < bounce and k + step < sec - .05: k += step; step *= .62; gg *= .5; hit(k, gg)
    if dull: b = filt(b, None, dull, 1.5)
    return b
def wood(f, d=.12, click=.5): 
    t = max(.16, d * 1.4); b = np.zeros(int(t * SR)); [add(b, ping(f * r * U(.98, 1.02), d / r ** .5, a=a)) for r, a in ((1, 1), (1.58, .5), (2.24, .35), (2.92, .2), (4.1, .1))]; add(b, filt(noise(.02), 800, 5000, 2) * np.exp(-T(.02) / .003), 0, click); return b
def splinter(sec, n): 
    b = np.zeros(int(sec * SR))
    for i in range(n): at = rng.exponential(sec * .22); add(b, wood(U(180, 900), U(.03, .1), .9), at, U(.2, 1) * np.exp(-at / sec * 2))
    return b
def thump(f0, f1, d, a=1): t = T(d * 1.6); return a * np.sin(TAU * np.cumsum(f1 + (f0 - f1) * np.exp(-t / (d * .12))) / SR) * np.exp(-6.9 * t / (d * 1.6)) * np.minimum(1, t / .001)
def spring(f, d): t = T(d); return np.sin(TAU * f * t + 6 * np.sin(TAU * 27 * t) * np.exp(-t * 6)) * np.exp(-5 * t / d)
def glideNoise(sec, f0, f1, q=6, a=.02):  # resonant sweep
    n = noise(sec); t = T(sec); f = f0 * (f1 / f0) ** (t / sec); ph = TAU * np.cumsum(f) / SR; lp = filt(n, None, f0 / q + 60, 2); lq = filt(noise(sec), None, f0 / q + 60, 2); return (lp * np.cos(ph) + lq * np.sin(ph)) * np.minimum(1, t / a) * np.minimum(1, (sec - t) / (sec * .5))
def reed(freqs, sec, forms, vib=0, buzz=1.1):  # formant voice: freqs is an array of pitch per sample
    ph = TAU * np.cumsum(freqs) / SR; x = sum(np.sin(ph * h) / h ** buzz for h in range(1, 26)); return x
def babble(seed, n=9, base=250):  # the tannoy "voice": a prim muted-trumpet mumble, never words
    global rng; import dsp; dsp.rng = np.random.default_rng(seed); r = dsp.rng; out = []; pitch = base
    for i in range(n):
        d = r.uniform(.07, .15) * (1.9 if i == n - 1 else 1); t = T(d); p0 = pitch * r.uniform(.94, 1.1); p1 = p0 * (.8 if i == n - 1 else r.uniform(.94, 1.1)); f = p0 + (p1 - p0) * t / d; x = reed(f, d, None); f1, f2 = r.choice([300, 420, 560, 680]), r.choice([900, 1300, 1700, 2100]); f1b = r.choice([300, 450, 620]); 
        y0 = shape(x, [(100, .05), (f1 * .7, .3), (f1, 1), (f1 * 1.4, .3), (f2 * .8, .15), (f2, .6), (f2 * 1.2, .12), (3200, .1), (6000, .02)]); y1 = shape(x, [(100, .05), (f1b * .7, .3), (f1b, 1), (f1b * 1.4, .3), (1500, .4), (3000, .08), (6000, .02)]); m = np.linspace(0, 1, len(t)); env = np.minimum(1, t / .012) * np.minimum(1, (d - t) / .025); out += [(y0 * (1 - m) + y1 * m) * env, np.zeros(int(r.uniform(.008, .05) * SR))]; 
        if r.random() < .22: out.append(np.zeros(int(.07 * SR)))
    x = np.concatenate(out); return sat(filt(norm(x), 380, 2900, 3), 2.2)
def modes(*m):
    b = np.zeros(int(max(x[1] for x in m) * SR) + 1); [add(b, ping(f, d, a=a, att=(r[0] if r else .0004))) for f, d, a, *r in m]; return b
S = {}
def d(name, kb=64, peak=.85):
    def w(f): S[name] = (f, kb, peak); return f
    return w
for v in range(3):
    d(f'china_s{v}')(lambda: burst(.42, 9, 2300, 7800, .10, spread=.09))
    d(f'china_m{v}')(lambda: burst(.8, 26, 1500, 7600, .14, body=[(1150, .07, .6), (1830, .05, .4)], spread=.15))
    d(f'china_l{v}', 80)(lambda: burst(1.5, 70, 900, 7800, .19, crack=(700, 9000, .02, 1), body=[(420, .1, .8), (760, .08, .5)], spread=.27))
for v in range(2):
    d(f'glass_{v}', 80)(lambda: burst(1.0, 46, 3200, 12000, .2, crack=(3000, 14000, .008, .8), spread=.2, bright=1.5))
    d(f'terracotta_{v}')(lambda: burst(.8, 24, 420, 2100, .06, crack=(400, 3500, .02, 1), body=[(240, .09, 1), (390, .07, .6)], spread=.13, dull=4200))
    d(f'wood_{v}')(lambda: add(splinter(.9, 26), thump(130, 60, .18), 0, .9))
    d(f'tin_{v}')(lambda: add(add(np.zeros(int(.9 * SR)), modes(*[(f, U(.12, .45), U(.3, 1)) for f in (610, 978, 1520, 2210, 3130, 4380)])), burst(.6, 8, 1200, 5200, .16, crack=(1500, 7000, .006, .5), spread=.14, bounce=.6), 0, .6))
    d(f'stone_{v}', 80)(lambda: add(burst(1.4, 34, 260, 1700, .05, crack=(120, 2500, .05, 1), spread=.25, dull=3000), thump(95, 34, .45), 0, 1.3))
    d(f'doll_{v}')(lambda: add(burst(.6, 16, 1700, 5200, .08, spread=.1), glideNoise(.22, 900, 1700, 14) * 2.5, .02, .5))
@d('clock', 80)
def _(): b = add(splinter(2.2, 30), thump(110, 45, .3), 0, 1); [add(b, spring(U(240, 700), U(.5, 1.2)), U(.02, .5), U(.12, .3)) for _ in range(6)]; [add(b, ping(f, 2.2, a=a), .04) for f, a in ((196, .5), (311, .4), (523, .35), (784, .2))]; return add(b, burst(1, 24, 3000, 10000, .15), .02, .5)
@d('chandelier', 80)
def _(): return add(burst(3.0, 190, 2600, 11500, .3, crack=(1500, 12000, .02, 1), spread=.55, bright=1.5), thump(120, 50, .3), 0, .9)
@d('cascade', 96)   # a centrepiece: thousands of pieces coming down in waves
def _():
    b = np.zeros(int(5.2 * SR)); add(b, thump(80, 28, .9), .05, 1.6)
    for i in range(26): at = min(4, abs(rng.normal(.9, .85))) if i else 0; add(b, S[['china_l0', 'china_m1', 'china_l1', 'glass_0'][i % 4]][0](), at, U(.35, 1) * np.exp(-at / 3))
    return b
@d('trickle')   # the last bits settling, played after a big chain
def _(): return burst(1.8, 20, 2200, 6500, .15, crack=(1500, 9000, .002, .02), spread=.6, bounce=.5)
for v in range(3):
    d(f'hoof_wood{v}')(lambda: add(wood(U(165, 200), .11, .55), thump(120, 70, .06), 0, .6))
    d(f'hoof_marble{v}')(lambda: hoofM())
    d(f'hoof_carpet{v}')(lambda: add(thump(105, 58, .09), filt(noise(.08), 150, 900, 2) * np.exp(-T(.08) / .02), 0, .35))
def hoofM(): b = np.zeros(int(.17 * SR)); add(b, ping(U(1120, 1300), .06)); add(b, ping(U(2250, 2600), .04, a=.6)); add(b, ping(U(560, 640), .07, a=.7)); add(b, filt(noise(.03), 900, 6000, 2) * np.exp(-T(.03) / .004), 0, .3); return b
d('hoof_glass0')(lambda: burst(.2, 5, 2600, 7000, .06, spread=.03)); d('hoof_grass0')(lambda: filt(noise(.12), 300, 2600, 2) * np.exp(-T(.12) / .03)); d('hoof_metal0')(lambda: add(np.pad(hoofM(), (0, 9000)), ping(830, .3, a=.4)))
@d('clonk')
def _(): b = np.zeros(int(1.1 * SR)); add(b, wood(148, .3, .9), 0, 1.2); add(b, thump(110, 52, .22), 0, 1); [add(b, ping(f, 1.0, a=a)) for f, a in ((392, .35), (1012, .22), (1571, .12))]; add(b, spring(310, .7), .03, .25); return b
@d('butt')
def _(): return add(thump(170, 75, .14), filt(noise(.1), 200, 1800, 2) * np.exp(-T(.1) / .02), 0, .5)
@d('leap')
def _(): b = np.zeros(int(.4 * SR)); add(b, wood(150, .07, .4), 0, .8); add(b, glideNoise(.34, 260, 700, 3) * 3, .02, .7); return b
@d('land')
def _(): b = np.zeros(int(.5 * SR)); [add(b, wood(U(110, 150), .12, .4) , at, g) for at, g in ((0, .9), (.018, .7), (.05, 1), (.07, .6))]; return add(b, thump(95, 42, .22), .02, 1.2)
@d('stomp', 80)
def _(): b = np.zeros(int(1.5 * SR)); add(b, thump(120, 30, .55), 0, 1.6); [add(b, wood(U(80, 120), .2, .6), at) for at in (0, .012, .026, .04)]; add(b, burst(1.3, 30, 2200, 6500, .1, crack=(1500, 6000, .001, .01), spread=.34, bounce=.6), .06, .42); return b
@d('snort')
def _(): b = np.zeros(int(.75 * SR)); [add(b, shape(noise(l), [(80, .3), (260, 1), (700, .5), (1500, .8), (2600, .25), (7000, .05)]) * np.sin(np.pi * T(l) / l) ** .6 * (1 + .5 * np.sin(TAU * 38 * T(l))), at, g) for at, l, g in ((0, .24, .8), (.3, .4, 1))]; return b
@d('bellow', 80)
def _(): t = T(1.35); f = 92 + 46 * np.sin(np.pi * np.minimum(1, t / 1.2)) ** 1.3 + 2.5 * np.sin(TAU * 7 * t); x = reed(f, 1.35, None, buzz=.75) + .25 * filt(noise(1.35), 200, 1800, 2); y = shape(x, [(60, .5), (240, 1), (420, .9), (640, .35), (980, .6), (1500, .15), (2600, .16), (6000, .02)]); return sat(norm(y * np.minimum(1, t / .09) * np.minimum(1, (1.35 - t) / .3)), 2)
@d('squeal')   # hooves sideways on polish, loops
def _():
    s = 1.6; t = T(s + .3); f = 930 + 55 * np.sin(TAU * 5 * t / s * 2) + 28 * np.sin(TAU * 11 * t / s); f *= 1 + .02 * filt(noise(s + .3), None, 40, 2); x = np.sin(TAU * np.cumsum(f) / SR) + .5 * np.sin(TAU * np.cumsum(f * 1.52) / SR) + .3 * np.sin(TAU * np.cumsum(f * 2.03) / SR); x = x * (.7 + .3 * np.sin(TAU * 31 * t)) + .8 * filt(noise(s + .3), 700, 4500, 2); n = int(.3 * SR); L = int(s * SR); y = x[:L].copy(); w = np.sqrt(np.linspace(0, 1, n)); y[:n] = x[:n] * w + x[L:L + n] * w[::-1]; return np.concatenate([y, y[:int(.2 * SR)]])
@d('fire')   # the horns come out of a drift
def _(): b = np.zeros(int(.6 * SR)); add(b, glideNoise(.5, 300, 1500, 3, .01) * 3, 0, 1); return add(b, thump(150, 60, .2), 0, .9)
# ---- porcelain guards
@d('foe_scrape')
def _(): s = .62; t = T(s); return shape(noise(s) * (.5 + .5 * np.sign(np.sin(TAU * np.cumsum(38 + 60 * t / s) / SR))), [(300, .02), (1600, .3), (2900, 1), (3500, .4), (5200, .8), (9000, .1)]) * np.minimum(1, t / .05) * np.minimum(1, (s - t) / .06) + .25 * np.sin(TAU * np.cumsum(2100 + 900 * t / s) / SR) * np.minimum(1, t / .2) * np.minimum(1, (s - t) / .05)
d('foe_step0')(lambda: burst(.14, 3, 2100, 4300, .05, crack=(1500, 6000, .002, .25), spread=.02)); d('foe_step1')(lambda: burst(.14, 3, 2400, 4700, .05, crack=(1500, 6000, .002, .25), spread=.02))
@d('foe_crack')
def _(): return burst(.4, 6, 1300, 5200, .12, crack=(1200, 8000, .006, 1), spread=.05)
@d('foe_block')
def _(): b = np.zeros(int(.9 * SR)); [add(b, ping(f, dd, a=a)) for f, dd, a in ((640, .5, .8), (1090, .4, .6), (1710, .3, .5), (2600, .2, .3))]; add(b, thump(140, 60, .16), 0, 1); return add(b, filt(noise(.04), 1500, 8000, 2) * np.exp(-T(.04) / .005), 0, .7)
@d('swoosh')
def _(): return glideNoise(.28, 500, 1900, 4, .03) * 3
# ---- shop
@d('till')
def _(): b = np.zeros(int(.8 * SR)); add(b, wood(420, .05, .9), 0, .5); add(b, tick(), .035, .5); [add(b, ping(f, 1.0, a=a), .07) for f, a in ((2093, .7), (4180, .3), (5620, .16))]; return b
def tick(): return modes((1900, .03, 1), (3100, .02, 1))
d('tilltick')(lambda: wood(U(880, 940), .03, .8)[:int(.07 * SR)])
@d('tannoy_on')
def _(): b = np.zeros(int(1.7 * SR)); [add(b, modes(*[(f * r, 1.3 / r ** .6, a) for r, a in ((1, 1), (2, .35), (3, .18), (4.2, .08))]), at) for f, at in ((659.3, 0), (523.3, .42))]; return filt(b, 300, 3600, 2)
for v in range(5): d(f'tannoy_{v}')(lambda v=v: babble(11 + v * 7, [7, 9, 11, 13, 10][v], [262, 240, 275, 250, 285][v]))
@d('carpet')
def _(): b = np.zeros(int(1.0 * SR)); [add(b, modes(*[(f * r, .8 / r, a) for r, a in ((1, 1), (3.9, .2))]), at, .8) for f, at in ((392, 0), (587.3, .09))]; return add(b, filt(noise(.3), 100, 700, 2) * np.exp(-T(.3) / .07), 0, .3)
@d('gate')
def _(): b = np.zeros(int(2.0 * SR)); add(b, wood(190, .1, 1), 0); add(b, wood(140, .16, 1), .13); add(b, glideNoise(.8, 180, 240, 12, .1) * 4, .16, .4); [add(b, modes(*[(f * r, 1.1 / r, a) for r, a in ((1, 1), (2.7, .3), (5.1, .12))]), at, .5) for f, at in ((1318, .5), (1568, .62), (2093, .74))]; return b
@d('doorbell')
def _(): b = np.zeros(int(1.4 * SR)); [add(b, modes(*[(f * r, 1.0 / r ** .7, a) for r, a in ((1, 1), (2.76, .4), (5.4, .2))]), at, g) for f, at, g in ((1760, 0, .8), (2217, .05, .6), (1760, .16, .5), (2217, .23, .4), (1760, .37, .25))]; return b
@d('bell_ching')
def _(): return S['till'][0]()
@d('groan', 80)   # a stage or a floor about to go
def _(): t = T(1.9); f = 62 + 46 * (t / 1.9) ** 2 + 5 * filt(noise(1.9), None, 9, 2) * 40; stick = (np.sin(TAU * np.cumsum(f) / SR) > .82).astype(float); b = shape(stick * (.6 + .4 * noise(1.9)), [(60, .3), (170, 1), (310, .6), (620, .9), (1100, .4), (2400, .2), (6000, .03)]) * np.sin(np.pi * t / 1.9) ** .7; [add(b, wood(U(200, 500), .08, .9), at, .9) for at in (.7, 1.15, 1.5, 1.62, 1.7)]; return b
@d('shutter')
def _(): b = np.zeros(int(1.5 * SR)); [add(b, modes((U(700, 900), .06, .6), (U(1700, 2300), .04, .5), (U(3200, 4100), .03, .3)), k * .034, .3 + .02 * k) for k in range(26)]; add(b, thump(120, 50, .25), .92, 1.3); return add(b, modes((410, .5, .6), (930, .4, .5), (1660, .3, .3)), .92, .9)
@d('pour')   # tea into a cup: a stream whose pitch climbs as it fills
def _():
    sec = 1.9; t = T(sec); b = shape(noise(sec), [(200, .1), (900, .5), (2400, 1), (6000, .4), (12000, .05)]) * .12
    for i in range(150): at = U(0, sec - .1); f = (520 + 900 * at / sec) * U(.8, 1.5); d = U(.015, .05); q = T(d); add(b, np.sin(TAU * f * (1 + .5 * q / d) * q) * np.sin(np.pi * q / d), at, U(.1, .5))
    return b * np.minimum(1, t / .15) * np.minimum(1, (sec - t) / .3)
@d('sip')
def _(): t = T(.5); return glideNoise(.5, 900, 2600, 5, .1) * 3 * np.sin(np.pi * t / .5)
@d('van', 80)   # a small tradesman's van, and its horn
def _():
    sec = 3.4; t = T(sec); f = 46 + 10 * np.sin(np.pi * t / sec) + 2 * np.sin(TAU * 9 * t); ph = TAU * np.cumsum(f) / SR; x = sum(np.sin(ph * h + h) / h ** .6 for h in range(1, 14)) * (.7 + .3 * np.sin(ph / 2)); b = shape(x + .5 * noise(sec), [(40, .6), (110, 1), (300, .6), (900, .3), (2500, .08), (6000, .02)]) * np.minimum(1, t / 1.2) * .5
    for at in (1.5, 1.85): w = T(.24); add(b, sat(sum(np.sin(TAU * 415 * h * w) / h ** .7 + np.sin(TAU * 494 * h * w) / h ** .7 for h in range(1, 9)) * .25, 1.5) * np.minimum(1, w / .01) * np.minimum(1, (.24 - w) / .04), at, 1.1)
    return b
@d('van_door')
def _(): b = np.zeros(int(1.2 * SR)); add(b, modes((310, .2, .6), (720, .12, .4), (1330, .08, .3))); add(b, thump(130, 60, .14), .02, 1); add(b, modes((290, .22, .7), (690, .12, .4)), .55); return add(b, thump(120, 52, .18), .57, 1.2)
for v in range(3):   # a shopper startled: a slide whistle that thinks it is a person
    def _(v=v):
        sec = .42 + .1 * v; t = T(sec); f = (620 + 130 * v) * (1 + 1.1 * np.sin(np.pi * np.minimum(1, t / sec * 1.15)) ** .8) * (1 + .025 * np.sin(TAU * 13 * t)); ph = TAU * np.cumsum(f) / SR; return shape(np.sin(ph) + .35 * np.sin(2 * ph) + .2 * np.sin(3 * ph) + .05 * noise(sec), [(300, .3), (900, 1), (1800, .8), (3200, .5), (7000, .05)]) * np.minimum(1, t / .02) * np.minimum(1, (sec - t) / .09)
    d(f'shriek{v}')(_)
@d('lot')   # something of hers: three low, warm, wooden notes, like a hand put down on a table
def _(): b = np.zeros(int(2.6 * SR)); [add(b, modes((f, 2.2, .7, .02), (f * 2, 1.2, .25, .02), (f * 3.01, .6, .1, .02), (f * 1.004, 2.2, .5, .03)), at, g) for f, at, g in ((196, 0, .8), (246.9, .34, .7), (293.7, .68, .7))]; return add(b, wood(170, .1, .15), 0, .3)
@d('spring')
def _(): b = np.zeros(int(.9 * SR)); add(b, spring(210, .8), 0, .9); return add(b, thump(150, 70, .1), 0, .6)
@d('drum')
def _(): b = np.zeros(int(.6 * SR)); add(b, thump(190, 95, .22)); return add(b, filt(noise(.12), 800, 5000, 1) * np.exp(-T(.12) / .025), 0, .4)
@d('winch')   # a brass pawl running out over its teeth, then the chain goes
def _():
    b = np.zeros(int(1.5 * SR)); at = 0
    for i in range(26): add(b, modes((U(1500, 1900), .05, .7), (U(2800, 3400), .03, .4), (U(600, 700), .05, .5)), at, .5); at += .075 * .93 ** i + .012
    return add(b, slither(.8, 60, 1.3), .5, .6)
@d('train', 80)   # a tin train at full tilt: wheels, a bell and a whistle
def _():
    b = np.zeros(int(3.0 * SR)); 
    for i in range(22): add(b, modes((U(900, 1300), .06, .6), (U(2100, 2700), .04, .4)), i * .125 + (.035 if i % 2 else 0), .5 * np.sin(np.pi * (i + 1) / 23))
    w = T(.75); [add(b, np.sin(TAU * f * w * (1 + .004 * np.sin(TAU * 7 * w))) * np.minimum(1, w / .04) * np.minimum(1, (.75 - w) / .15), .15, g) for f, g in ((1175, .5), (1480, .45), (1760, .3))]; return b
@d('whistle')
def _(): w = T(.8); return sum(np.sin(TAU * f * w) * g for f, g in ((1175, .5), (1480, .45), (1760, .3))) * np.minimum(1, w / .04) * np.minimum(1, (.8 - w) / .2)
# ---- the dragon: ninety metres of porcelain scales sliding over each other
def slither(sec, rate, bright=1.0):
    b = np.zeros(int(sec * SR)); n = int(sec * rate)
    for i in range(n): at = (i + U(-.3, .3)) / rate; f = U(1300, 3400) * bright; env = np.sin(np.pi * min(.99, max(.01, at / sec))) ** .6; add(b, modes((f, U(.03, .09), 1), (f * U(1.5, 1.9), .04, .5), (f * 2.7, .02, .25)), max(0, at), U(.15, .6) * env)
    return add(b, shape(noise(sec), [(200, .1), (900, .5), (2600, 1), (6000, .3), (11000, .05)]) * np.sin(np.pi * T(sec) / sec) ** .8 * .1)
def breath(sec, f0, f1): t = T(sec); x = reed(f0 + (f1 - f0) * t / sec + 3 * np.sin(TAU * 23 * t), sec, None, buzz=.6); return shape(x + 2.5 * noise(sec), [(50, .5), (160, 1), (420, .6), (900, .7), (1800, .25), (4000, .15), (9000, .03)]) * np.sin(np.pi * t / sec) ** .5
@d('dragon_wake', 80)
def _(): b = np.zeros(int(4.2 * SR)); add(b, norm(slither(3.2, 34)), 0, .7); add(b, norm(breath(2.2, 38, 62)), 1.7, .8); return add(b, modes((98, 3, .6), (147, 2.6, .4), (233, 2, .3)), 1.7, .9)
@d('dragon_strike', 80)
def _(): b = np.zeros(int(2.0 * SR)); add(b, norm(breath(.6, 90, 45)), 0, .8); add(b, norm(slither(.7, 60, 1.2)), 0, .5); add(b, thump(100, 28, .8), .5, 1.6); return add(b, norm(burst(1.4, 60, 500, 5200, .1, crack=(200, 6000, .04, 1), spread=.25)), .5, .8)
@d('dragon_hiss')
def _(): b = np.zeros(int(1.4 * SR)); add(b, norm(slither(1.3, 26)), 0, .5); return add(b, norm(shape(noise(1.3), [(500, .02), (2500, .5), (5200, 1), (9000, .4)]) * np.sin(np.pi * T(1.3) / 1.3) ** 1.5), 0, .45)
# ---- the cup
for v in range(3): d(f'cup_tink{v}')(lambda: modes((U(2050, 2250), .34, 1), (U(5300, 5700), .2, .35), (U(3650, 3900), .24, .25)))
@d('cup_crack')
def _(): b = np.zeros(int(1.4 * SR)); add(b, filt(noise(.05), 2500, 11000, 2) * np.exp(-T(.05) / .003), 0, 1); add(b, filt(noise(.04), 3500, 11000, 2) * np.exp(-T(.04) / .002), .06, .5); [add(b, ping(f, 1.2, a=a), .002) for f, a in ((1870, .6), (1985, .45), (4720, .2))]; return b
@d('cup_break')
def _(): return burst(1.8, 16, 1900, 6800, .24, crack=(2000, 10000, .008, .8), spread=.3, bounce=.62)
@d('cup_mend')
def _(): b = np.zeros(int(2.4 * SR)); [add(b, modes((f, 1.9, .5, .03), (f * 1.003, 1.9, .5, .03)), i * .13, .7) for i, f in enumerate((784, 987.8, 1174.7, 1568))]; return b
@d('cup_take')
def _(): b = np.zeros(int(3 * SR)); [add(b, modes((f, 2.6, .5, .05), (f * 2.003, 1.2, .15, .05)), i * .2, .8) for i, f in enumerate((587.3, 740, 880, 1174.7))]; return b
# ---- small things
d('ui_move')(lambda: wood(720, .04, .5)); d('ui_ok')(lambda: add(np.concatenate([wood(560, .05, .5), np.zeros(4000)]), wood(840, .06, .5), .06)); d('ui_back')(lambda: wood(410, .06, .4)); d('stamp')(lambda: add(thump(190, 70, .1), filt(noise(.09), 300, 3000, 2) * np.exp(-T(.09) / .012), 0, .8)); d('paper')(lambda: filt(noise(.35), 1800, 9000, 2) * (np.abs(filt(noise(.35), None, 45, 2)) * 60) * np.hanning(int(.35 * SR)))
@d('hurt')
def _(): b = np.zeros(int(.7 * SR)); add(b, thump(150, 55, .2), 0, 1); add(b, S['snort'][0]()[:int(.3 * SR)], .06, .5); return add(b, foe(), 0, .4)
def foe(): return burst(.3, 4, 1300, 4200, .1, spread=.04)
@d('down')
def _(): b = np.zeros(int(1.6 * SR)); [add(b, wood(f, .22, .5), at) for f, at in ((196, 0), (165, .16), (131, .34), (98, .56))]; return add(b, thump(80, 32, .5), .56, 1.2)
if __name__ == '__main__':
    import dsp
    for n, (f, kb, pk) in S.items():
        if len(sys.argv) > 1 and n not in sys.argv[1:]: continue
        dsp.rng = rng_ = np.random.default_rng(sum(map(ord, n)) * 31); globals()['rng'] = rng_
        try: x = np.asarray(f(), float)
        except Exception as e: print('FAIL', n, repr(e)); continue
        x = fade(filt(x, 28, None, 3)); w = 0 if n.startswith(('squeal', 'ui_', 'hoof', 'tannoy', 'tilltick')) else .14; x = room(x, .55, w) if w else x; save(n, x, kb, peak=pk); k = int(.05 * SR); e = np.sqrt((x[:len(x) // k * k].reshape(-1, k) ** 2).mean(1)); print(f'{n:15} {len(x)/SR:5.2f}s  loudest 50 ms {20*np.log10(e.max()/np.abs(x).max()*pk+1e-9):6.1f} dB')

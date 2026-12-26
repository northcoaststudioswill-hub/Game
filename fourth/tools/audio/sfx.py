#!/usr/bin/env python3
"""Mine!: rubber, cloth, brass and a town square. Everything computed. python3 tools/audio/sfx.py [name ...] (Echo)"""
import sys, dsp; from dsp import *
def env(t, a, d): return np.minimum(1, t / a) * np.exp(-6.9 * t / d)
def sweep(f0, f1, d, k=1.0): u = np.linspace(0, 1, int(d * SR)) ** k; return TAU * np.cumsum(f0 * (f1 / f0) ** u) / SR
def thump(f0, f1, d, a=1): t = T(d * 1.6); return a * np.sin(TAU * np.cumsum(f1 + (f0 - f1) * np.exp(-t / (d * .15))) / SR) * np.exp(-6.9 * t / (d * 1.6)) * np.minimum(1, t / .002)
def modes(*m): b = np.zeros(int(max(x[1] for x in m) * SR) + 1); [add(b, ping(f, d, a=a)) for f, d, a in m]; return b
def buf(s): return np.zeros(int(s * SR))
def loopfold(x, sec, f=.4): L = int(sec * SR); k = int(f * SR); w = np.sqrt(np.linspace(0, 1, k)); y = x[:L].copy(); y[:k] = x[:k] * w + x[L:L + k] * w[::-1]; return np.concatenate([y[-int(.1 * SR):], y, y[:int(.3 * SR)]])
def twang(f0, f1, d, wob=9, a=1.0):   # a stretched band let go: pitch falls, wobbles, buzzes against itself
    t = T(d); f = f1 + (f0 - f1) * np.exp(-t * 7 / d); f = f * (1 + .10 * np.exp(-t * 4 / d) * np.sin(TAU * wob * t)); p = TAU * np.cumsum(f) / SR; return a * sat(np.sin(p) + .5 * np.sin(2 * p + .4) + .3 * np.sin(3 * p) + .12 * np.sin(5.02 * p), 1.6) * env(t, .002, d)
# voices: a buzzing throat through three formants
VOW = {'a': ((800, 1), (1200, .6), (2600, .25)), 'o': ((450, 1), (850, .5), (2500, .1)), 'e': ((420, 1), (2000, .5), (2700, .25)), 'i': ((290, 1), (2300, .4), (3100, .25)), 'u': ((330, 1), (750, .35), (2300, .06))}
def voice(f0, v0, v1, d, a=.05, r=.15, br=.12):
    t = T(d); f0 = np.asarray(f0) if np.ndim(f0) else np.full(len(t), float(f0)); f = np.interp(np.linspace(0, 1, len(t)), np.linspace(0, 1, len(f0)), f0) * (1 + .012 * np.sin(TAU * U(4.5, 6.5) * t + U(0, 6)) + .006 * filt(rng.standard_normal(len(t)), None, 8, 2) * 40)
    src = 2 * ((np.cumsum(f) / SR) % 1) - 1; src = filt(src, None, 3500, 1) + br * noise(d)[:len(t)]; q = rng.uniform(.9, 1.13); w = np.linspace(0, 1, len(t)); out = 0
    for i in range(3): out = out + filt(src, VOW[v0][i][0] * q * .86, VOW[v0][i][0] * q * 1.16, 3) * VOW[v0][i][1] * (1 - w) + filt(src, VOW[v1][i][0] * q * .86, VOW[v1][i][0] * q * 1.16, 3) * VOW[v1][i][1] * w
    return out * np.minimum(1, t / a) * np.minimum(1, (d - t) / r).clip(0, 1)
def crowd(n, d, spread, mk): b = buf(d + 1); [add(b, mk(i), abs(U(0, 1)) ** 1.5 * spread, U(.35, 1)) for i in range(n)]; return b
def claps(n, d, rate=5): b = buf(d); [add(b, shape(noise(.03), [(300, .1), (900, .6), (U(1300, 2200), 1), (5000, .3), (12000, .05)]) * np.exp(-T(.03) * 170), at + U(-.03, .03) if at > .05 else at, U(.2, .8)) for _ in range(n) for at in np.arange(U(0, .5), d - .1, 1 / U(rate * .8, rate * 1.2))]; return b
def f0(): return U(110, 180) if rng.random() < .5 else U(210, 330)
S = {}
def d(name, kb=64, peak=.85, loop=0, wet=.1):
    def w(f): S[name] = (f, kb, peak, loop, wet); return f
    return w
# ---- the arm
@d('creak', 64, .6, 3.0)      # rubber under strain: stick, slip, stick, slip. The game bends its pitch
def _():
    s = 3.5; t = T(s); r = 27 * (1 + .25 * filt(noise(s), None, 3, 2) * 60).clip(.5, 1.7); ph = np.cumsum(r) / SR; k = ph % 1; e = np.exp(-k * 5) * np.minimum(1, k * 25); f = 330 * (1 + .22 * np.exp(-k * 6)) * (1 + .05 * np.sin(TAU * t / 1.5)); p = TAU * np.cumsum(f) / SR
    return shape(sat(np.sin(p) + .7 * np.sin(2.01 * p) + .5 * np.sin(3.02 * p) + .3 * np.sin(4.9 * p), 2) * e + noise(s) * e * .12, [(100, .2), (350, 1), (900, .9), (2200, .7), (5000, .12), (12000, .01)])
@d('creak_up', 64, .6)
def _(): dd = .8; p = sweep(260, 900, dd, 1.4); r = np.cumsum(np.linspace(24, 60, len(p))) / SR % 1; return shape(sat(np.sin(p) + .6 * np.sin(2 * p) + .3 * np.sin(3 * p), 2) * np.exp(-r * 4), [(150, .3), (500, 1), (2500, .6), (7000, .05)]) * np.minimum(1, T(dd) / .05)
@d('hum', 64, .5, 2.0)        # tug of war: the arm so thin it sings
def _(): s = 2.5; t = T(s); return sum(np.sin(TAU * f * t + i) * a * (1 + .5 * np.sin(TAU * r * t)) for i, (f, a, r) in enumerate(((196, .7, 11), (392, .5, 11), (588.5, .4, 7), (1177, .2, 13), (1961, .1, 6)))) + shape(noise(s), [(800, .02), (2500, .12), (8000, .02)])
@d('snap', 80, .95)
def _(): b = buf(.9); add(b, noise(.004), 0, 1.2); add(b, thump(420, 90, .16), 0, 1); add(b, twang(620, 118, .75, 11), .004, .8); return b
@d('throw', 80, .9)           # let go: twang, and the air goes with it
def _(): b = buf(1.0); add(b, twang(230, 95, .6, 14), 0, .8); t = T(.7); add(b, shape(noise(.7), [(200, .1), (700, 1), (2200, .5), (8000, .08)]) * np.sin(np.pi * (t / .7) ** .5) ** 2, .02, .55); p = sweep(420, 1250, .34, .7); add(b, (np.sin(p) + .2 * np.sin(2 * p)) * np.sin(np.pi * T(.34)[:len(p)] / .34) ** .7, .04, .30); return b
@d('whirl', 64, .5, 2.0)      # somebody going round you: one breath of wind per turn, the game sets the speed
def _(): s = 2.5; t = T(s); return shape(noise(s), [(120, .3), (400, 1), (1300, .5), (4000, .08)]) * (.35 + .65 * (.5 + .5 * np.sin(TAU * t * 2)) ** 2)
@d('catch', 80, .95)          # slap! two hands find each other
def _(): b = buf(.5); add(b, shape(noise(.09), [(200, .2), (900, 1), (2400, .8), (7000, .3), (14000, .05)]) * np.exp(-T(.09) * 60), 0, 1.4); add(b, thump(190, 95, .09), 0, .6); add(b, twang(160, 240, .3, 16), .015, .3); return b
# ---- feet
for i in range(3):
    @d(f'step{i}', 48, .5, 0, .04)
    def _(i=i): b = buf(.12); add(b, shape(noise(.03), [(300, .4), (1100 + i * 250, 1), (4000, .3), (10000, .05)]) * np.exp(-T(.03) * 150)); add(b, thump(210 + 20 * i, 110, .04), 0, .5); return b
@d('hop', 64, .6)
def _(): p = sweep(260, 620, .13, .8); return (np.sin(p) + .25 * np.sin(2 * p)) * np.sin(np.pi * np.linspace(0, 1, len(p))) ** .6
@d('plant', 80, .85)          # two feet nailed down: stamp, and a rubber sole that grips
def _(): b = buf(.35); add(b, thump(170, 62, .13), 0, 1); add(b, shape(noise(.04), [(200, 1), (900, .8), (3000, .3), (9000, .04)]) * np.exp(-T(.04) * 110), 0, .7); p = sweep(520, 300, .09); add(b, sat(np.sin(p) + .5 * np.sin(2 * p), 2) * np.sin(np.pi * np.linspace(0, 1, len(p))), .035, .28); return b
@d('land', 64, .75)
def _(): b = buf(.3); add(b, thump(150, 70, .1)); add(b, shape(noise(.08), [(200, .8), (800, 1), (3000, .25), (9000, .03)]) * np.exp(-T(.08) * 60), 0, .5); return b
@d('tumble', 80, .85)         # bad landing: bump, bump, ba-dump, and an 'oof' that is a trombone
def _(): b = buf(1.0); [add(b, thump(180 - 20 * i, 75, .08), at, g) for i, (at, g) in enumerate(((0, 1), (.13, .8), (.24, .6), (.31, .7)))]; p = sweep(233, 146, .3); add(b, sat(sum(np.sin(p * h) / h for h in range(1, 7)), 1.5) * np.sin(np.pi * np.linspace(0, 1, len(p))) ** .5, .36, .33); return b
# ---- the town as a trampoline
@d('awning', 80, .9)
def _(): b = buf(.8); add(b, thump(120, 230, .12), 0, .8); add(b, shape(noise(.12), [(150, .6), (500, 1), (1800, .3), (6000, .05)]) * np.exp(-T(.12) * 35), 0, .9); p = sweep(150, 520, .34, .55); add(b, (np.sin(p) + .3 * np.sin(2 * p)) * np.exp(-T(.34)[:len(p)] * 5), .03, .7); return b
@d('line', 64, .85)
def _(): b = buf(.9); [add(b, twang(f, f * .92, .7, 18), 0, g) for f, g in ((196, .7), (294, .5), (392, .3))]; add(b, shape(noise(.3), [(300, .1), (900, .5), (3000, .3), (9000, .05)]) * (.5 + .5 * np.sin(TAU * 19 * T(.3))) * np.exp(-T(.3) * 9), .05, .5); return b
@d('splash', 80, .95, 0, .15)
def _(): b = buf(1.7); add(b, thump(130, 40, .3), 0, 1); add(b, shape(noise(1.4), [(150, .4), (600, 1), (2500, .8), (8000, .35), (15000, .08)]) * np.minimum(1, T(1.4) / .012) * np.exp(-T(1.4) * 4.2), 0, 1); [add(b, np.sin(sweep(f, f * 2.2, .05)) * np.exp(-T(.05) * 45)[:len(sweep(f, f * 2.2, .05))], U(.25, 1.4), U(.05, .2)) for f in U(350, 1400, 26)]; return b
@d('spit', 80, .9)            # and the harbour gives you back
def _(): b = buf(.9); p = sweep(70, 310, .3, 1.5); add(b, sat(np.sin(p) + .4 * np.sin(2 * p), 1.8) * np.linspace(.2, 1, len(p)), 0, .8); add(b, thump(400, 120, .08), .29, 1); add(b, shape(noise(.6), [(400, .4), (1500, 1), (6000, .5), (13000, .1)]) * np.exp(-T(.6) * 8), .29, .6); return b
# ---- having things
@d('loot', 80, .8)            # mine! a cork, and three notes going up
def _(): b = buf(.75); p = sweep(300, 900, .035); add(b, np.sin(p) * np.exp(-T(.035)[:len(p)] * 60), 0, 1); [add(b, modes((f, .4, .5), (f * 4, .12, .16), (f * 9.2, .04, .07)), .03 + i * .065, .55) for i, f in enumerate((698.5, 880, 1046.5))]; return b
@d('cloth', 64, .6)
def _(): t = T(.22); return shape(noise(.22), [(300, .1), (900, 1), (3500, .5), (9000, .1)]) * np.sin(np.pi * t / .22) ** 1.5 * (1 + .5 * np.sin(TAU * 31 * t))
@d('ours', 96, .95, 0, .18)   # the big one: a piano lands on the arm, F major by accident
def _():
    b = buf(2.6); add(b, thump(95, 38, .4), 0, 1); add(b, shape(noise(.15), [(120, 1), (500, .7), (2000, .3), (7000, .05)]) * np.exp(-T(.15) * 30), 0, .7)
    for i, m in enumerate((29, 41, 48, 53, 57, 60, 65, 69, 72, 77)): f = 440 * 2 ** ((m - 69) / 12); add(b, modes(*[(f * h * (1 + .0004 * h * h), 2.4 / h ** .6, 1 / h ** 1.25) for h in range(1, 9) if f * h < 9000]), .012 * i, .2)
    return b
@d('ta_da', 96, .9, 0, .15)
def _():
    b = buf(1.6)
    for at, L, ms in ((0, .13, (65, 69, 72)), (.17, 1.0, (65, 69, 72, 77))):
        for m in ms: f = 440 * 2 ** ((m - 69) / 12); t = T(L + .15); p = TAU * f * np.cumsum(1 + .004 * np.sin(TAU * 5.5 * t) * np.minimum(1, t / .4)) / SR; x = sum(np.sin(p * h) * np.exp(-h / (2 + 5 * np.minimum(1, t / .05))) for h in range(1, 14)); add(b, x * np.minimum(1, t / .02) * np.clip((L + .15 - t) / .15, 0, 1), at, .25)
    return b
# ---- stewards
@d('whistle', 64, .75)
def _(): t = T(.62); f = 2350 * (1 + .035 * np.sign(np.sin(TAU * 27 * t))); p = TAU * np.cumsum(f) / SR; g = np.minimum(1, t / .02) * np.clip((.62 - t) / .06, 0, 1) * (1 - .9 * ((t > .16) & (t < .22))); return (np.sin(p) + .25 * np.sin(2 * p) + .08 * noise(.62)) * g
@d('pin', 80, .95)            # bowling: a wooden clonk and a small surprised 'oh'
def _(): b = buf(.8); [add(b, modes((f, .09, 1), (f * 2.4, .05, .5), (f * 4.1, .03, .3)), at, g) for f, at, g in ((520, 0, 1), (610, .03, .8), (470, .08, .6), (690, .15, .4))]; add(b, voice((310, 420, 260), 'o', 'o', .32), .05, 1.4); return b
@d('grabbed', 64, .8)
def _(): b = buf(.8); [add(b, voice((q * .8, q, q * 1.15), 'e', 'a', .19, .02, .06), i * .22, 1) for i, q in enumerate((300, 340, 390))]; return b
@d('freed', 80, .85)
def _(): b = buf(1.1); add(b, twang(300, 130, .5, 13), 0, .7); [add(b, modes((f, .35, .6), (f * 3, .1, .2)), .1 + i * .07, .5) for i, f in enumerate((523, 698.5, 880, 1046.5))]; return b
@d('drop', 64, .75)
def _(): b = buf(.6); [add(b, modes((f, .15, .8), (f * 2.7, .06, .4)), at, g) for f, at, g in ((800, 0, 1), (760, .12, .6), (830, .2, .4), (790, .25, .25))]; return b
# ---- people
@d('murmur', 80, .5, 6.0)
def _():
    b = buf(7)
    for _ in range(46):
        q = f0(); at = U(-.5, 6.2)
        for _ in range(int(U(2, 7))): L = U(.09, .24); at += L * U(.8, 1.3); v = 'aoeiu'[int(U(0, 5))]; (0 < at < 6.7) and add(b, voice((q * U(.9, 1.2), q * U(.8, 1.1)), v, 'aoeiu'[int(U(0, 5))], L, .03, .06), at, U(.1, .5))
    return b
@d('cheer_s', 80, .8, 0, .15)
def _(): return crowd(9, 1.1, .16, lambda i: (lambda q: voice((q, q * 1.45, q * 1.2), 'e', 'a', U(.5, .85), .04, .25))(f0()))
@d('cheer_m', 80, .85, 0, .2)
def _(): return crowd(26, 1.8, .3, lambda i: (lambda q: voice((q, q * 1.5, q * 1.5, q * 1.1), 'e', 'a', U(.8, 1.5), .06, .5))(f0())) + .5 * claps(9, 2.8)
@d('cheer_l', 96, .9, 0, .25)
def _(): return crowd(60, 3.2, .45, lambda i: (lambda q: voice((q, q * 1.6, q * 1.7, q * 1.4, q), 'a' if i % 3 else 'o', 'a', U(1.5, 2.9), .08, 1.1))(f0())) + .8 * claps(26, 4.2)
@d('oooh', 80, .75, 0, .2)    # somebody is up there a very long time
def _(): return crowd(30, 1.8, .25, lambda i: (lambda q: voice((q * .8, q * 1.0, q * 1.35), 'u', 'o', U(1.2, 1.7), .2, .3))(f0()))
@d('laugh', 64, .75, 0, .12)
def _():
    b = buf(1.6)
    for q, s, g in ((230, 0, 1), (145, .12, .8), (300, .25, .7)): [add(b, voice((q * (1.25 - i * .06), q * (1.05 - i * .06)), 'a', 'a', .1, .012, .05, .3), s + i * .15, g * (1 - i * .09)) for i in range(7)]
    return b
# ---- toys
@d('cannon', 96, .95, 0, .3)
def _(): b = buf(1.8); add(b, noise(.01), 0, 1.2); add(b, sat(thump(130, 32, .5), 2.5), 0, 1); add(b, shape(noise(1.4), [(40, 1), (200, .8), (900, .3), (5000, .05)]) * np.exp(-T(1.4) * 5), 0, 1); return b
@d('fuse', 64, .5)
def _(): t = T(.9); return shape(noise(.9), [(1500, .1), (4000, .8), (9000, 1), (15000, .3)]) * (.4 + .6 * (rng.random(len(t)) > .996).astype(float) + .3 * np.sin(TAU * 31 * t)) * np.minimum(1, t / .05)
@d('honk', 64, .8)
def _(): b = buf(.55); [add(b, sat(sum(np.sin(TAU * f * h * T(L)) / h for f in (370, 466) for h in range(1, 7)), 1.5) * np.minimum(1, T(L) / .01) * np.clip((L - T(L)) / .03, 0, 1), at, .5) for at, L in ((0, .12), (.17, .3))]; return b
@d('crank', 64, .55, 2.0)     # merry-go-round, crane, funicular: cogs, and somebody holding the handle
def _():
    b = buf(2.5)
    for i in range(20): add(b, modes((1250 + 90 * (i % 3), .05, 1), (2900, .03, .4), (430, .06, .5)), i * .125 + .02, .7 + .3 * (i % 2))
    return b
@d('bang', 80, .85)           # a piano meets a bathtub
def _(): b = buf(.9); add(b, thump(140, 60, .12), 0, 1); [add(b, modes((f, .7, .5), (f * 2.01, .4, .25)), .004 * i, .4) for i, f in enumerate((174.6, 185, 311, 415, 622))]; return b
@d('perfect', 80, .85, 0, .2)   # the right moment: one clear high chord, like sun on a glass
def _(): b = buf(1.3); [add(b, modes((f, 1.0, .5), (f * 2.76, .4, .14), (f * 5.4, .15, .05)), .012 * i, .5) for i, f in enumerate((1046.5, 1318.5, 1568, 2093))]; add(b, shape(noise(.5), [(3000, .05), (8000, 1), (15000, .3)]) * np.exp(-T(.5) * 9), 0, .18); return b
@d('combo', 64, .7)             # goes up a step with every one, the game sets the pitch
def _(): return modes((523.3, .3, .8), (1046.5, .2, .4), (2093, .1, .2), (4800, .03, .15))
# ---- the two themselves. No words: the round one low, the thin one high
def who(i): return (128, .92) if i == 0 else (318, 1.14)
def big(f, v0, v1, d, a=.03, r=.2, br=.08): return sat(voice(f, v0, v1, d, a, r, br) * 2.2, 1.4)
for i in (0, 1):
    q = who(i)[0]
    @d(f'yell{i}a', 64, .85, 0, .16)      # waaAAAH
    def _(q=q): return big((q, q * 1.9, q * 2.15, q * 2.0, q * 1.5), 'u', 'a', 1.15, .05, .35)
    @d(f'yell{i}b', 64, .85, 0, .16)      # wheeee
    def _(q=q): return big((q * 1.2, q * 2.3, q * 2.45, q * 2.2), 'u', 'i', .95, .05, .3)
    @d(f'yell{i}c', 64, .85, 0, .16)      # wo-oh-oah
    def _(q=q): b = buf(1.2); [add(b, big((q * m, q * m * 1.25, q * m * .9), 'o', 'a', L, .03, .1), at, 1) for m, L, at in ((1.3, .28, 0), (1.6, .28, .24), (1.9, .6, .48))]; return b
    @d(f'grunt{i}a', 64, .7)              # hup: feet nailed down
    def _(q=q): return big((q * 1.25, q * .85), 'u', 'o', .16, .008, .07, .2)
    @d(f'grunt{i}b', 64, .7)
    def _(q=q): return big((q * 1.0, q * 1.2, q * .8), 'e', 'u', .24, .01, .1, .2)
    @d(f'gasp{i}', 64, .6)                # breath drawn in
    def _(q=q): n = noise(.34); t = T(.34); return (filt(n, 700 * who(i)[1], 1500 * who(i)[1], 2) + .6 * filt(n, 2200, 3600, 2)) * np.sin(np.pi * (t / .34) ** 1.4) ** 1.5 + .35 * voice((q * 1.6, q * 2.4), 'a', 'i', .34, .08, .08, .5)
    @d(f'ouch{i}', 64, .75)
    def _(q=q): return big((q * 1.9, q * 1.5, q * .9), 'a', 'u', .34, .008, .12)
    @d(f'laugh{i}', 64, .8, 0, .1)
    def _(q=q): b = buf(1.5); [add(b, big((q * (1.75 - k * .09), q * (1.35 - k * .08)), 'a', 'a', .105, .01, .05, .35), .02 + k * .148 + U(-.012, .012), 1 - .09 * k) for k in range(7)]; return b
for i in (0, 1):
    q = who(i)[0]
    @d(f'snore{i}', 64, .6, 0, .08)       # in: a saw. Out: a little whistle
    def _(q=q): b = buf(2.4); t = T(1.0); add(b, filt(noise(1.0) * np.exp(-((np.cumsum(np.full(len(t), 26 + q * .02)) / SR) % 1) * 4), 180, 1100, 2) * np.sin(np.pi * t) ** .8, 0, 1.6); p2 = sweep(q * 5, q * 3.4, .7); add(b, np.sin(p2) * np.sin(np.pi * np.linspace(0, 1, len(p2))) * .10, 1.25); return b
    @d(f'nag{i}', 64, .75, 0, .1)         # a quarrel without a single word
    def _(q=q):
        b = buf(1.5); at = 0
        for k in range(6): L = U(.1, .2); add(b, big((q * U(1.3, 1.9), q * U(1.5, 2.3), q * U(1.1, 1.6)), 'aeoau'[k % 5], 'eoaie'[k % 5], L, .012, .04), at, U(.7, 1)); at += L * U(.95, 1.25)
        return b
# ---- the Baron, tiny, through his nose; the Baroness, who sings everything
def nose(x): return shape(x, [(150, .25), (500, .35), (900, .8), (1400, 1), (2600, .75), (3600, .3), (8000, .03)])
def diva(f, v0, v1, d): t = np.linspace(0, 1, 60); g = np.interp(t, np.linspace(0, 1, len(f)), f) * (1 + .035 * np.sin(TAU * 5.8 * d * t) * np.minimum(1, t * 3)); return big(g, v0, v1, d, .06, .16, .03)
@d('barcall0', 64, .8, 0, .12)   # a-HAAA!
def _(): b = buf(.9); add(b, nose(big((210, 230), 'a', 'a', .12, .01, .03)), 0, .8); add(b, nose(big((330, 390, 370, 300), 'a', 'e', .52, .015, .14)), .17); return b
@d('barcall1', 64, .8, 0, .22)   # mmm-MIIIINE, in E flat
def _(): b = buf(1.3); add(b, diva((330, 392), 'u', 'e', .24), 0, .7); add(b, diva((587, 784, 784, 740), 'a', 'i', .85), .24); return b
@d('barlaugh0', 64, .75, 0, .1)  # hnf hnf hnf
def _(): b = buf(1.1); [add(b, nose(big((290 - 12 * k, 250 - 12 * k), 'e', 'e', .08, .008, .03, .4)), k * .14, 1 - .08 * k) for k in range(6)]; return b
@d('barlaugh1', 64, .75, 0, .22) # ha ha ha HAAA, down the stairs and up again
def _(): b = buf(1.7); [add(b, diva((f * .97, f), 'a', 'a', L), at, 1) for f, at, L in ((784, 0, .13), (698, .16, .13), (587, .32, .13), (523, .48, .13), (698, .66, .7))]; return b
@d('barhit0', 64, .85, 0, .1)    # the end of his dignity
def _(): return nose(big((520, 640, 420, 230), 'a', 'o', .6, .008, .15))
@d('barhit1', 64, .85, 0, .22)
def _(): return diva((880, 1046, 988, 523), 'i', 'a', .95)
@d('pearls', 80, .75, 0, .12)    # thirty of them, on stone
def _():
    b = buf(2.2)
    for _ in range(30):
        at = abs(rng.exponential(.12)); gap = U(.16, .3); f = U(2300, 4200)
        for k in range(6): add(b, modes((f, .05, 1), (f * 2.3, .025, .4)), min(at, 2.0), U(.4, 1) * .62 ** k); at += gap; gap *= .62
    return b
@d('clap', 64, .75, 0, .15)      # forty people, nearly together
def _(): b = buf(.4); [add(b, shape(noise(.03), [(300, .1), (900, .6), (U(1200, 2300), 1), (5000, .3), (12000, .05)]) * np.exp(-T(.03) * 170), abs(rng.normal(0, .011)), U(.3, 1)) for _ in range(40)]; return b
@d('carpet', 64, .8)             # a grandmother and a carpet
def _(): b = buf(.5); add(b, thump(120, 55, .12), 0, 1); add(b, shape(noise(.25), [(120, .8), (400, 1), (1500, .3), (5000, .08)]) * np.exp(-T(.25) * 22), 0, .8); return b
# ---- the yacht, the photograph, the menus
@d('horn', 80, .85, 0, .3)
def _(): t = T(2.2); return sum(sat(sum(np.sin(TAU * f * h * t * (1 + .001 * np.sin(TAU * 3 * t)) + h) / h ** .8 for h in range(1, 10)), 1.3) for f in (87.3, 110, 130.8)) * np.minimum(1, t / .12) * np.clip((2.2 - t) / .4, 0, 1)
@d('flash', 80, .95, 0, .12)  # magnesium, then the shutter
def _(): b = buf(1.1); add(b, noise(.5) * np.exp(-T(.5) * 14), 0, 1); add(b, thump(160, 50, .15), 0, .8); [add(b, modes((f, .03, 1), (f * 2.3, .02, .5)), at, .6) for f, at in ((1900, .34), (1450, .42))]; return b
@d('print', 64, .6)
def _(): b = buf(.5); add(b, shape(noise(.16), [(300, .3), (1500, 1), (6000, .4), (13000, .05)]) * np.sin(np.pi * T(.16) / .16), 0, .6); add(b, thump(140, 90, .06), .15, 1); return b
@d('page', 64, .5)
def _(): t = T(.28); return shape(noise(.28), [(400, .2), (2000, 1), (6000, .7), (13000, .1)]) * np.sin(np.pi * t / .28) ** 2 * (1 + .6 * np.sin(TAU * 23 * t))
@d('join', 80, .85)
def _(): b = buf(.6); add(b, thump(190, 80, .1), 0, 1); add(b, twang(200, 330, .4, 12), .02, .5); return b
@d('ours_line', 80, .85, 0, .12)
def _(): b = buf(1.0); [add(b, modes((f, .6, .5), (f * 4, .15, .12)), .05 * i, .6) for i, f in enumerate((349.2, 440, 523.3, 698.5))]; return b
@d('words', 64, .6)
def _(): b = buf(.3); add(b, modes((698.5, .22, .6), (2794, .07, .15))); add(b, modes((880, .22, .6), (3520, .07, .15)), .07, .8); return b
@d('ui_move', 48, .4, 0, 0)
def _(): return modes((880, .06, .6), (1760, .03, .2))
@d('ui_ok', 48, .55, 0, 0)
def _(): b = buf(.2); add(b, thump(300, 200, .05), 0, .7); add(b, modes((1046.5, .12, .5)), .02, .7); return b
@d('ui_back', 48, .5, 0, 0)
def _(): b = buf(.2); add(b, modes((698.5, .1, .6))); add(b, modes((523.3, .12, .6)), .05); return b
if __name__ == '__main__':
    for n, (f, kb, pk, lp, wet) in S.items():
        if len(sys.argv) > 1 and n not in sys.argv[1:]: continue
        r = np.random.default_rng(sum(map(ord, n)) * 17); dsp.rng = r; globals()['rng'] = r
        try: x = np.asarray(f(), float)
        except Exception as e: print('FAIL', n, repr(e)); continue
        x = filt(x, 28, None, 3)
        if lp: x = loopfold(x, lp); save(n, x, kb, peak=pk)
        else: x = fade(x, .0005, .05); x = room(x, .6, wet, 4500) if wet else x; x = fade(x, .0002, .05); save(n, x, kb, peak=pk)
        k = int(.05 * SR); e = np.sqrt((x[:len(x) // k * k].reshape(-1, k) ** 2).mean(1)); print(f'{n:10}{len(x)/SR:6.2f}s{" loop" if lp else "     "} loudest 50 ms {20*np.log10(e.max()/np.abs(x).max()*pk+1e-9):6.1f} dB')

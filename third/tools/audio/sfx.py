#!/usr/bin/env python3
"""Salt: every effect, computed. python3 tools/audio/sfx.py [name ...] (Echo)"""
import sys, dsp; from dsp import *
def thump(f0, f1, d, a=1): t = T(d * 1.6); return a * np.sin(TAU * np.cumsum(f1 + (f0 - f1) * np.exp(-t / (d * .15))) / SR) * np.exp(-6.9 * t / (d * 1.6)) * np.minimum(1, t / .002)
def modes(*m): b = np.zeros(int(max(x[1] for x in m) * SR) + 1); [add(b, ping(f, d, a=a, att=(r[0] if r else .0004))) for f, d, a, *r in m]; return b
def crystals(sec, n, flo=1800, fhi=9000, dec=.03, spread=None, g=1.0):  # salt breaking: many tiny dry clicks, hardly any ring
    b = np.zeros(int(sec * SR))
    for i in range(n):
        at = min(sec - .06, rng.exponential(spread) if spread else U(0, sec - .06)); f = flo * (fhi / flo) ** U(0, 1); a = U(.1, 1) ** 2 * g
        x = ping(f, dec * U(.4, 1.6), a=a); add(b, x, at); add(b, filt(noise(.004), 2500, None, 1)[:int(.004 * SR)] * a * .5, at)
    return b
def grind(sec, rate, lo, hi):  # stick and slip: slabs moving against each other
    t = T(sec); f = rate * (1 + .35 * filt(noise(sec), None, 6, 2) * 45).clip(.3, 2); ph = np.cumsum(f) / SR; saw = (ph % 1); e = np.exp(-saw * 7); return filt(noise(sec) * e, lo, hi, 2)
def gate(x, a, r): t = np.arange(len(x)) / SR; s = len(x) / SR; return x * np.minimum(1, t / a) * np.minimum(1, (s - t) / r)
def loopfold(x, sec, f=.4): L = int(sec * SR); k = int(f * SR); w = np.sqrt(np.linspace(0, 1, k)); y = x[:L].copy(); y[:k] = x[:k] * w + x[L:L + k] * w[::-1]; return np.concatenate([y[-int(.1 * SR):], y, y[:int(.3 * SR)]])
S = {}
def d(name, kb=64, peak=.85, loop=0, wet=.1):
    def w(f): S[name] = (f, kb, peak, loop, wet); return f
    return w
# ---- the blade on the crust: three loops, crossfaded by speed and lean
@d('blade_slow', 64, .5, 3.0)
def _(): s = 3.5; return shape(noise(s), [(200, .02), (1500, .2), (3600, 1), (5200, .5), (9000, .25), (14000, .05)]) * (1 + .4 * filt(noise(s), None, 18, 2) * 25).clip(.2, 2) * .5 + crystals(s, 150, 2500, 9000, .012, None, .5)
@d('blade_fast', 64, .5, 3.0)
def _(): s = 3.5; t = T(s); w = 1 + .006 * filt(noise(s), None, 5, 2) * 50; ph = TAU * np.cumsum(2350 * w) / SR; sing = (np.sin(ph) + .5 * np.sin(1.51 * ph) + .25 * np.sin(2.76 * ph)) * .035 * (1 + .6 * filt(noise(s), None, 9, 2) * 35).clip(0, 2.5); return shape(noise(s), [(200, .03), (1200, .25), (4200, 1), (7500, .8), (12000, .3)]) * .5 + sing + crystals(s, 420, 3000, 11000, .008, None, .35)
@d('blade_carve', 64, .5, 3.0)
def _(): s = 3.5; return grind(s, 95, 700, 6500) * 1.1 + shape(noise(s), [(300, .1), (900, .6), (2200, 1), (5000, .6), (11000, .1)]) * .4 + crystals(s, 260, 1200, 6000, .02, None, .6)
@d('wire', 48, .5, 3.0)    # the line about to close: a wire drawn tight
def _(): s = 3.5; t = T(s); return sum(np.sin(TAU * f * t + i) * a * (1 + .3 * np.sin(TAU * r * t)) for i, (f, a, r) in enumerate(((440, .6, 2 / 3), (442.67, .5, 1), (881.3, .25, 1 / 3), (1323, .12, 1), (2207, .05, 4 / 3))))
@d('tremble', 64, .6, 2.0)
def _(): s = 2.5; return grind(s, 23, 60, 900) * 2 + grind(s, 31, 500, 3500) * .5 + crystals(s, 160, 1500, 7000, .02, None, .4)
@d('wind_low', 64, .5, 9.0)
def _(): s = 9.5; return shape(noise(s), [(40, .3), (110, 1), (260, .6), (600, .18), (1500, .05), (5000, .01)]) * (1 + .7 * np.sin(TAU * T(s) / 9 * 2 + 1) * .6 + .5 * np.sin(TAU * T(s) / 9 * 5))
@d('wind_high', 64, .5, 9.0)
def _(): s = 9.5; t = T(s); m = .5 + .5 * np.sin(TAU * t / 9 * 3) * np.sin(TAU * t / 9 + 1); f = 620 + 180 * m; ph = TAU * np.cumsum(f) / SR; n1, n2 = filt(noise(s), None, 45, 2), filt(noise(s), None, 45, 2); return (n1 * np.cos(ph) + n2 * np.sin(ph)) * 14 * (.3 + m) + shape(noise(s), [(500, .02), (2500, .2), (7000, .12), (12000, .03)]) * (.2 + m) * .5
@d('fire', 64, .6, 4.0)
def _(): s = 4.5; return shape(noise(s), [(40, .4), (120, 1), (400, .5), (1500, .12), (6000, .05)]) * (1 + .5 * filt(noise(s), None, 7, 2) * 40).clip(.2, 2) * .6 + crystals(s, 60, 700, 5000, .02, None, 1.3)
@d('rake', 64, .6, 3.0)     # the scuffer: iron teeth, never hurrying
def _():
    s = 3.5; t = T(s); m = np.maximum(0, np.sin(TAU * t / 1.5)) ** .5; return grind(s, 60, 900, 5200) * m * 1.2 + shape(noise(s), [(400, .1), (1700, 1), (2900, .4), (3700, .8), (9000, .1)]) * m * .35 + np.sin(TAU * 1730 * t) * m * .02
# ---- strokes and landings. Hers are the same files, later.
for v in range(4):
    d(f'push{v}', 64, .8, 0, 0)(lambda: add(gate(shape(noise(.3), [(300, .1), (1400, .6), (3800, 1), (8000, .4), (13000, .05)]), .05, .2) * .8, crystals(.24, 14, 1500, 7000, .015, .04), 0, .9))
    d(f'step{v}', 64, .85, 0, 0)(lambda: add(add(crystals(.3, 34, 900, 6500, .02, .045), thump(105, 62, .07), 0, .8), shape(noise(.07), [(150, .3), (700, 1), (2500, .5), (8000, .1)]) * np.exp(-T(.07) / .018), 0, .5))
d('jump', 64, .7, 0, .05)(lambda: add(crystals(.35, 26, 1500, 8000, .015, .05), thump(130, 75, .06), 0, .5))
for v in range(2): d(f'land{v}', 64, .85, 0, .05)(lambda: add(add(crystals(.6, 70, 900, 7000, .02, .09), thump(110, 45, .16), 0, 1.2), shape(noise(.16), [(100, .5), (500, 1), (2500, .4), (8000, .1)]) * np.exp(-T(.16) / .035), 0, .7))
d('land_hard', 80, .9, 0, .1)(lambda: add(add(crystals(1.0, 150, 500, 6000, .03, .16), thump(95, 34, .34), 0, 1.7), grind(.6, 40, 200, 2500) * np.exp(-T(.6) / .14), .01, 1))
d('lift', 48, .5, 0, .1)(lambda: modes((2350, .7, .6), (3550, .5, .35), (6480, .25, .15)))      # the heel comes up: the steel rings, once, softly
d('lower', 48, .5, 0, 0)(lambda: add(crystals(.2, 12, 2000, 8000, .01, .03), modes((2350, .1, .4))))
# ---- a loop closing. The tenth of silence is made in the engine; these start with the blow.
def crack(sec, low, n, w): 
    b = np.zeros(int(sec * SR)); add(b, filt(noise(.05), 900, None, 1) * np.exp(-T(.05) / .0025), 0, 2.4); add(b, filt(noise(.12), 200, 6000, 1) * np.exp(-T(.12) / .016), .003, 1.6); add(b, thump(low * 3, low, w), .002, 1.8)
    for k in range(int(6 + n / 30)): at = rng.exponential(sec * .12); add(b, filt(noise(.03), 1200, 9000, 1) * np.exp(-T(.03) / .002), at, U(.2, .9) * np.exp(-at * 3))   # the crack running away through the crust
    return add(b, crystals(sec, n, 700, 8000, .025, sec * .2), .01, .7)
d('crack_s', 80, .9, 0, .12)(lambda: crack(.9, 60, 60, .2)); d('crack_m', 80, .92, 0, .16)(lambda: crack(1.6, 42, 140, .4)); d('crack_l', 96, .95, 0, .22)(lambda: crack(3.0, 29, 320, .9))
@d('rise', 80, .85, 0, .12)
def _(): s = 2.4; t = T(s); b = grind(s, 34, 50, 700) * 2.4 + grind(s, 52, 400, 3800) * .7 + sat(np.sin(TAU * np.cumsum(34 + 30 * t / s) / SR), 2) * .7; return add(gate(b, .02, .6) * (1 - .35 * t / s), crystals(s, 240, 900, 7000, .02, .6), 0, .7)
@d('drop', 80, .9, 0, .25)
def _(): b = np.zeros(int(2.6 * SR)); add(b, gate(grind(.8, 48, 80, 2500), .01, .3) * 1.4); add(b, sat(thump(100, 34, .8), 2.5), .32, 1.7); add(b, crystals(2.1, 260, 500, 6000, .03, .4), .3, .9); t = T(1.4); return add(b, shape(noise(1.4), [(40, .5), (90, 1), (220, .3), (900, .05)]) * np.exp(-t / .35), .3, 1.6)
# ---- salt taking hold of cloth
@d('touch', 80, .9, 0, .15)
def _(): b = np.zeros(int(2.4 * SR)); add(b, crystals(2.2, 420, 2600, 12000, .05, .35), 0, .8); add(b, gate(shape(noise(1.1), [(300, .2), (900, .7), (1700, 1), (3300, .4), (8000, .1)]), .3, .7), 0, .4); add(b, thump(90, 48, .3), 0, 1.1); return add(b, modes((3100, 2.0, .2, .1), (3117, 2.0, .2, .1), (4660, 1.5, .12, .1)), .05, .9)
@d('statue', 96, .9, 0, .3)
def _(): b = np.zeros(int(5.5 * SR)); add(b, crystals(4.6, 900, 1800, 12000, .06, 1.1), 0, .7); add(b, grind(2.2, 14, 60, 1200) * np.exp(-T(2.2) / .9), 0, 1.6); [add(b, modes((f, 4.5, .22, .4), (f * 1.006, 4.5, .2, .5)), .2) for f in (146.8, 220, 233.1)]; return add(b, filt(noise(.06), 700, None, 1) * np.exp(-T(.06) / .004), 2.3, 1.6)
@d('warm', 64, .7, 0, .1)
def _(): b = np.zeros(int(2.6 * SR)); add(b, gate(shape(noise(2.2), [(50, .6), (160, 1), (500, .5), (2000, .1), (7000, .03)]), .25, 1.5), 0, 1); add(b, crystals(1.8, 60, 600, 5000, .03, .5), .05, .8); [add(b, modes((f, 2.2, .3, .3)), at, .6) for f, at in ((146.8, .1), (220, .35), (293.7, .7))]; return b
# ---- walkers: something that weighs as much as a town putting a foot down
@d('walker_step', 96, .95, 0, .35)
def _():   # driven hard, so a small speaker still gets the overtones of something it cannot play
    b = np.zeros(int(3.6 * SR)); add(b, sat(thump(52, 27, 1.5), 3.5), 0, 1.7); add(b, sat(thump(120, 48, .5), 2.5), .02, 1.0); add(b, shape(noise(2.4), [(25, 1), (60, .8), (160, .3), (500, .06), (2000, .01)]) * np.exp(-T(2.4) / .6), 0, 1.5); add(b, filt(sat(thump(150, 60, .45), 5), 140, 900, 2), .015, 2.6); return add(b, crystals(3.0, 160, 500, 5000, .03, .7), .12, .6)
@d('walker_groan', 96, .9, 0, .4)
def _(): s = 4.5; t = T(s); f = 41 * (1 + .2 * np.sin(TAU * t / s * 1.5)) + 1.6 * filt(noise(s), None, 5, 2) * 60; ph = TAU * np.cumsum(f) / SR; x = sum(np.sin(ph * h + .3 * h) / h ** .75 for h in range(1, 22)) * (.55 + .45 * np.sin(ph * .25)); return gate(shape(x, [(30, .6), (85, 1), (190, .5), (380, .8), (700, .25), (1600, .06)]), .7, 1.4) + gate(grind(s, 9, 90, 1500), .4, 1.5) * .8
@d('walker_fall', 96, .95, 0, .4)
def _():
    b = np.zeros(int(9 * SR)); add(b, S['walker_groan'][0](), 0, .8)
    for at, g in ((1.6, .7), (2.5, .8), (3.7, 1.3)): add(b, sat(thump(70, 26, 1.9), 3), at, 2 * g); add(b, shape(noise(3.4), [(25, 1), (70, .9), (240, .4), (900, .12), (3000, .03)]) * np.exp(-T(3.4) / .9), at, 1.6 * g)
    return add(b, crystals(5, 700, 400, 6000, .03, 1.2), 3.7, .8)
# ---- the small ones
d('hopper', 64, .8, 0, .1)(lambda: add(add(np.zeros(int(.3 * SR)), modes((610, .12, 1), (1490, .07, .5), (2380, .04, .3))), modes((560, .1, .6), (1380, .06, .3)), .055, .8))
d('starer', 64, .8, 0, .15)(lambda: gate(grind(.5, 21, 120, 1800), .01, .12) * 1.5)
@d('hopper_tell', 64, .7, 0, .1)
def _(): b = np.zeros(int(.7 * SR)); [add(b, modes((610 + 40 * i, .06, 1), (1500, .03, .4)), i * (.13 - .014 * i), .4 + .1 * i) for i in range(6)]; return b
d('caught', 80, .9, 0, .2)(lambda: add(crystals(1.6, 260, 600, 7000, .04, .3), thump(120, 30, .5), 0, 1.4))
# ---- hers, when she leaves the line and walks
for v in range(3): d(f'walk{v}', 64, .85, 0, .05)(lambda: add(crystals(.55, 60, 700, 5200, .03, .11), thump(88, 55, .09), .01, .7))
@d('she_turns', 64, .8, 0, .25)     # her head coming round: dry salt, one long creak
def _(): s = 1.5; t = T(s); f = 70 + 160 * (t / s) ** 2; st = (np.sin(TAU * np.cumsum(f) / SR) > .9).astype(float); return gate(shape(st * (.5 + .5 * noise(s)), [(200, .1), (700, .8), (1500, 1), (3000, .5), (8000, .05)]), .1, .3)
@d('breath', 64, .6, 0, .02)
def _(): b = np.zeros(int(1.9 * SR)); add(b, gate(shape(noise(.6), [(300, .05), (1100, .5), (2300, 1), (4200, .5), (9000, .1)]), .3, .15), 0, .5); return add(b, gate(shape(noise(1.0), [(200, .1), (700, 1), (1500, .6), (3000, .2), (8000, .05)]), .12, .8), .75, .7)
@d('hand', 80, .8, 0, .3)          # the last thing: two dry palms, then everything lets go
def _(): b = np.zeros(int(6 * SR)); add(b, crystals(.4, 20, 900, 4000, .02, .06), 0, .5); add(b, shape(noise(5), [(25, 1), (60, .7), (150, .2), (600, .03)]) * np.sin(np.pi * T(5) / 5) ** 1.5, .5, 1.1); return add(b, crystals(4.5, 260, 1500, 9000, .05, 1.8), .8, .35)
@d('sink', 96, .85, 0, .3)          # the last circle: the whole plain lets its breath out
def _(): b = np.zeros(int(8 * SR)); t = T(7); add(b, sat(np.sin(TAU * np.cumsum(58 - 24 * t / 7) / SR) * np.sin(np.pi * t / 7) ** .8, 2.2), 0, .8); add(b, shape(noise(7), [(30, .8), (90, 1), (220, .5), (700, .12), (3000, .02)]) * np.sin(np.pi * t / 7) ** 1.2, 0, 1.3); return add(b, crystals(7, 300, 1200, 8000, .06, 2.4), .6, .3)
@d('found', 64, .7, 0, .1)          # something of hers, small and warm
def _(): b = np.zeros(int(2.6 * SR)); [add(b, modes((f, 2.2, .5, .03), (f * 2, 1.3, .16, .03), (f * 3, .7, .05, .02)), at, g) for f, at, g in ((220, 0, .7), (293.7, .28, .6), (261.6, .62, .5))]; return add(b, shape(noise(.5), [(200, .5), (700, 1), (2500, .2), (7000, .02)]) * np.sin(np.pi * T(.5) / .5), 0, .25)
d('ui_move', 48, .5, 0, 0)(lambda: crystals(.09, 5, 2500, 6000, .012, .01)); d('ui_ok', 48, .7, 0, .1)(lambda: crack(.35, 90, 14, .06)); d('ui_back', 48, .5, 0, 0)(lambda: crystals(.14, 9, 1200, 3500, .02, .03)); d('wood', 64, .8, 0, .05)(lambda: modes((190, .12, 1), (310, .08, .5), (560, .05, .3))); d('rail', 64, .7, 0, .1)(lambda: modes((1240, .5, .6), (2010, .4, .4), (3370, .25, .25), (560, .3, .5)))
if __name__ == '__main__':
    for n, (f, kb, pk, lp, wet) in S.items():
        if len(sys.argv) > 1 and n not in sys.argv[1:]: continue
        r = np.random.default_rng(sum(map(ord, n)) * 17); dsp.rng = r; globals()['rng'] = r
        try: x = np.asarray(f(), float)
        except Exception as e: print('FAIL', n, repr(e)); continue
        x = filt(x, 22, None, 3)
        if lp: x = loopfold(x, lp); save(n, x, kb, peak=pk)
        else: x = fade(x, .0005, .05); x = room(x, 1.1, wet, 3200) if wet else x; x = fade(x, .0002, .05); save(n, x, kb, peak=pk)
        k = int(.05 * SR); e = np.sqrt((x[:len(x) // k * k].reshape(-1, k) ** 2).mean(1)); print(f'{n:13}{len(x)/SR:6.2f}s{" loop" if lp else "     "} loudest 50 ms {20*np.log10(e.max()/np.abs(x).max()*pk+1e-9):6.1f} dB')

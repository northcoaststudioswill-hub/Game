#!/usr/bin/env python3
"""Dead Stick: wind, wire, canvas, an engine that stops. Everything computed. python3 tools/audio/sfx.py [name ...] (Echo)"""
import sys, dsp; from dsp import *
def thump(f0, f1, d, a=1): t = T(d * 1.6); return a * np.sin(TAU * np.cumsum(f1 + (f0 - f1) * np.exp(-t / (d * .15))) / SR) * np.exp(-6.9 * t / (d * 1.6)) * np.minimum(1, t / .002)
def modes(*m): b = np.zeros(int(max(x[1] for x in m) * SR) + 1); [add(b, ping(f, d, a=a)) for f, d, a in m]; return b
def buf(s): return np.zeros(int(s * SR))
def slow(s, hz, k=1.0): x = filt(noise(s + 2), None, hz, 3)[int(SR):]; x = x[:int(s * SR)]; return x / (x.std() + 1e-9) * k
def loopfold(x, sec, f=.5): L = int(sec * SR); k = int(f * SR); w = np.sqrt(np.linspace(0, 1, k)); y = x[:L].copy(); y[:k] = x[:k] * w + x[L:L + k] * w[::-1]; return np.concatenate([y[-int(.1 * SR):], y, y[:int(.3 * SR)]])
S = {}
def d(name, kb=64, peak=.85, loop=0, wet=.06):
    def w(f): S[name] = (f, kb, peak, loop, wet); return f
    return w
# ---- the wind: five layers the game mixes by speed and height
@d('wind_body', 80, .7, 7.0)
def _(): s = 8; g = (1 + .28 * slow(s, 1.6)).clip(.35, 1.8) * (1 + .22 * slow(s, 9)).clip(.4, 1.7); return shape(noise(s), [(25, .5), (70, 1), (180, .75), (420, .3), (1000, .08), (4000, .012)]) * g
@d('wind_rush', 80, .6, 6.0)
def _(): s = 7; g = (1 + .2 * slow(s, 3)).clip(.4, 1.7); return shape(noise(s), [(150, .08), (450, .6), (1100, 1), (2400, .55), (5000, .16), (11000, .03)]) * g
@d('wind_hiss', 64, .45, 5.0)
def _(): s = 6; return shape(noise(s), [(1200, .03), (3200, .5), (6500, 1), (10000, .6), (15000, .12)]) * (1 + .15 * slow(s, 5)).clip(.5, 1.6)
@d('wires', 64, .5, 6.0)      # flying wires between the wings: they sing, four of them, never quite in tune
def _():
    s = 7; t = T(s); b = 0
    for f, a in ((311, .8), (415.8, 1), (466.4, .5), (622.6, .5), (831, .25)): w = 1 + .004 * slow(s, 2.2) + .0015 * np.sin(TAU * U(.3, .9) * t); p = TAU * np.cumsum(f * w) / SR; b = b + a * (np.sin(p) + .35 * np.sin(2 * p) + .12 * np.sin(3 * p)) * (1 + .45 * slow(s, 1.1)).clip(.1, 2)
    return b + .25 * filt(noise(s), 280, 900, 2)
@d('flutter', 64, .6, 4.0)    # canvas at the trailing edge
def _(): s = 5; r = np.cumsum(23 * (1 + .18 * slow(s, 3)).clip(.5, 1.6)) / SR % 1; return shape(noise(s) * np.exp(-r * 6), [(70, .6), (220, 1), (700, .5), (2200, .16), (7000, .02)]) + .4 * np.sin(TAU * np.cumsum(64 + 0 * r) / SR) * np.exp(-r * 5)
# ---- what is left when it goes quiet: the thing you are near
@d('near_wheat', 80, .6, 4.0)  # ears brushing cloth, thousands
def _():
    s = 5; b = shape(noise(s), [(900, .05), (2600, .7), (5200, 1), (9000, .5), (14000, .1)]) * (.35 + .65 * np.abs(slow(s, 26))).clip(0, 2.2) * .5
    for _ in range(420): at = U(0, s - .05); add(b, shape(noise(.02), [(1500, .2), (4200, 1), (9000, .4)]) * np.exp(-T(.02) * 220), at, U(.2, 1.1))
    return b
@d('near_rock', 80, .6, 4.0)   # your own wind thrown back by a wall
def _(): s = 5; x = noise(s); y = x + .8 * np.roll(x, 190) + .6 * np.roll(x, 431); return shape(y, [(120, .2), (380, .8), (900, 1), (2200, .5), (6000, .1)]) * (1 + .3 * slow(s, 12)).clip(.3, 1.9)
@d('near_water', 80, .6, 5.0)
def _():
    s = 6; b = shape(noise(s), [(200, .1), (700, .5), (1800, .8), (4500, .6), (10000, .25)]) * (.5 + .4 * slow(s, 2.4)).clip(.05, 1.8) * .6
    for _ in range(160): f = U(500, 2200); q = T(.05); add(b, np.sin(TAU * f * (q + 5 * q * q)) * np.exp(-q * 70), U(0, s - .1), U(.05, .3))
    return b
@d('near_leaf', 64, .55, 4.0)
def _(): s = 5; return shape(noise(s), [(400, .1), (1600, .7), (3600, 1), (8000, .4), (13000, .08)]) * (.4 + .6 * np.abs(slow(s, 14))).clip(0, 2)
@d('hold', 64, .5, 6.0)       # seven centimetres: a held breath, more felt than heard
def _(): s = 7; t = T(s); return sum(np.sin(TAU * f * t + i) * a * (1 + .3 * np.sin(TAU * r * t + i)) for i, (f, a, r) in enumerate(((55, 1, 1 / 6), (55.5, .8, 1 / 3), (110.16, .3, 1 / 2), (165, .1, 1 / 6)))) + .05 * filt(noise(s), 90, 400, 2)
@d('roar', 112, .97, 0, .12)  # the world coming back
def _():
    s = 3.4; t = T(s); e = np.minimum(1, t / .035) * np.exp(-t * 1.55); b = shape(noise(s), [(28, .8), (75, 1), (200, .8), (520, .6), (1300, .45), (3200, .2), (8000, .05)]) * e * (1 + .3 * slow(s, 11)).clip(.4, 1.8); add(b, thump(95, 34, .5), 0, 1.3 * np.abs(b).max()); return sat(norm(b, 1), 1.7)
@d('whoosh', 80, .85)         # a tower, a tree, a bridge going by
def _(): s = .75; t = T(s); u = t / s; e = np.exp(-((u - .42) / .15) ** 2); lo = shape(noise(s), [(90, .7), (350, 1), (1100, .5), (4000, .08)]); hi = shape(noise(s), [(600, .1), (1800, 1), (5000, .5), (11000, .1)]); return (hi * (1 - u) + lo * (.35 + u)) * e
# ---- wood, wire, canvas
for i in range(4):
    @d(f'creak{i}', 48, .5)
    def _(i=i):
        s = .5; b = buf(s)
        for at in np.cumsum(U(.012, .05, int(8 + 4 * i))):
            if at < s - .05: add(b, modes((U(330, 420) + 60 * i, .035, 1), (U(800, 1000), .02, .5), (U(1700, 2100), .01, .25)), at, U(.4, 1))
        return b
@d('fold', 80, .9)            # two cables, two wings, canvas slaps
def _(): b = buf(.9); add(b, shape(noise(.35), [(200, .3), (900, 1), (3200, .5), (9000, .08)]) * np.linspace(.15, 1, int(.35 * SR)) ** 2, 0, .5); add(b, thump(150, 55, .16), .33, 1); add(b, shape(noise(.12), [(150, .6), (600, 1), (2200, .4), (7000, .08)]) * np.exp(-T(.12) * 40), .33, 1); add(b, modes((830, .25, .3), (1244, .2, .2), (2070, .1, .1)), .34, .5); return b
@d('unfold', 80, .9)
def _(): b = buf(.8); add(b, thump(110, 70, .12), 0, .7); add(b, shape(noise(.3), [(120, .8), (420, 1), (1500, .4), (5000, .05)]) * np.exp(-T(.3) * 16), .02, 1.1); add(b, thump(190, 90, .07), .16, .5); return b
@d('caught', 80, .95)         # rising air under the whole wing: whump
def _(): b = buf(1.5); add(b, thump(80, 38, .4), 0, 1); add(b, shape(noise(1.2), [(50, 1), (200, .8), (700, .35), (2500, .1)]) * np.minimum(1, T(1.2) / .05) * np.exp(-T(1.2) * 3.4), 0, .8); add(b, modes((311, .5, .2), (466, .5, .2)), .05, .5); return b
@d('bounce', 80, .95)
def _(): b = buf(.8); add(b, thump(130, 45, .16)); add(b, shape(noise(.12), [(100, .8), (500, 1), (2000, .3), (6000, .05)]) * np.exp(-T(.12) * 35), 0, .8); add(b, modes((415, .3, .3), (640, .2, .2), (1240, .12, .1)), .02, .7); add(b, thump(180, 90, .05), .11, .4); return b
@d('roll', 80, .6, 3.0)       # wheels in a field
def _(): s = 4; b = shape(noise(s), [(40, .8), (120, 1), (400, .4), (1500, .15), (5000, .06)]) * (1 + .5 * slow(s, 9)).clip(.1, 2.2); [add(b, thump(U(70, 120), 45, .05), U(0, s - .1), U(.2, 1.2) * b.std() * 3) for _ in range(44)]; return b
@d('rest', 80, .8)
def _(): b = buf(1.8); add(b, thump(90, 48, .12), 0, .8); [add(b, modes((f, .05, 1), (f * 2.4, .03, .4)), at, g) for f, at, g in ((370, .3, .3), (340, .42, .4), (420, .75, .2), (300, 1.15, .2))]; add(b, modes((622, .9, .12), (415, .9, .12)), .02, 1); return b
@d('brake', 64, .6, 3.0)
def _(): s = 4; return shape(noise(s), [(60, .5), (240, 1), (700, .7), (2000, .3), (6000, .05)]) * (1 + .6 * np.sin(TAU * np.cumsum(17 * (1 + .1 * slow(s, 2)).clip(.6, 1.4)) / SR)).clip(.1, 2)
# ---- the engine, once
@d('engine', 112, .8, 4.0)     # five cylinders, one of them unhappy
def _():
    s = 5; r = 1 + .012 * slow(s, 1.5); ph = np.cumsum(47.5 * r) / SR; b = np.zeros(len(ph)); k = ph % 1; c = np.floor(ph).astype(int) % 5; a = np.array([1, .86, .95, .7, .9])[c]; e = np.exp(-k * 7) * np.minimum(1, k * 60) * a; body = np.sin(TAU * ph * 2) * .7 + np.sin(TAU * ph * 3 + 1) * .5 + np.sin(TAU * ph * 5) * .3; b = body * e + shape(noise(s), [(90, .7), (300, 1), (900, .5), (2600, .2), (7000, .04)]) * e * .9; prop = .22 * shape(noise(s), [(100, .5), (300, 1), (900, .3)]) * (1 + np.sin(TAU * np.cumsum(47.5 * .8 * r) / SR)); tap = shape(noise(s), [(2500, .3), (4500, 1), (8000, .4)]) * np.exp(-((ph * 1.0 + .3) % 1) * 30) * .16; return sat(b + prop + tap, 1.4)
@d('cough', 96, .9)
def _():
    b = buf(.75)
    for at, g, f in ((0, 1, 52), (.09, .5, 48), (.21, .9, 45), (.4, .35, 40)): q = T(.12); add(b, (np.sin(TAU * f * 2 * q) + .6 * np.sin(TAU * f * 3.1 * q)) * np.exp(-q * 32) + .9 * shape(noise(.12), [(90, .8), (400, 1), (1500, .4), (6000, .06)]) * np.exp(-q * 45), at, g)
    return b
@d('stop', 96, .85)
def _():
    b = buf(2.2); at = 0
    for i in range(9): gap = .05 * 1.28 ** i; q = T(.1); add(b, (np.sin(TAU * (90 - 5 * i) * q) * np.exp(-q * 38) + .5 * shape(noise(.1), [(100, .8), (500, 1), (2000, .2)]) * np.exp(-q * 50)), at, .95 ** i * .9); at += gap
    add(b, modes((620, .35, .4), (1480, .2, .25), (2900, .08, .1)), at + .03, .7); return b
# ---- people, weather, evening
@d('crickets', 64, .4, 5.0)
def _():
    s = 6; b = buf(s)
    for f, r, g in ((4300, .52, 1), (4650, .61, .6), (3950, .47, .5), (5100, .7, .3)):
        for at in np.arange(U(0, r), s - .2, r):
            for k in range(3): q = T(.022); add(b, np.sin(TAU * f * q) * np.sin(np.pi * q / .022), at + k * .034, g * U(.7, 1))
    return b
@d('fire', 64, .6, 5.0)
def _(): s = 6; b = shape(noise(s), [(60, .6), (200, 1), (700, .3), (2500, .1)]) * (.5 + .2 * slow(s, 2)).clip(.1, 1) * .5; [add(b, shape(noise(.012), [(800, .3), (2500, 1), (7000, .5)]) * np.exp(-T(.012) * 380), rng.uniform(0, s - .1), U(.2, 1) ** 2 * 3) for _ in range(120)]; return b
@d('train', 96, .7, 3.2)      # rail joints: da-dum, da-dum
def _(): s = 4; b = shape(noise(s), [(35, .8), (110, 1), (350, .4), (1500, .1), (5000, .03)]) * .6; [(add(b, thump(105, 48, .07), at, 2.2), add(b, modes((1750, .05, .5), (2600, .03, .3)), at, .7)) for k in np.arange(0, s, .8) for at in (k + .05, k + .19) if at < s - .2]; return b
@d('thunder', 96, .95, 0, .3)
def _(): s = 5; t = T(s); b = shape(noise(s), [(22, 1), (60, .9), (160, .5), (500, .12), (1800, .02)]) * (np.minimum(1, t / .03) * np.exp(-t * .9)) * (1 + .7 * slow(s, 4)).clip(.1, 2.6); add(b, shape(noise(.3), [(200, .4), (900, 1), (3500, .4)]) * np.exp(-T(.3) * 16), 0, .5); return b
@d('rain', 64, .5, 4.0)
def _(): s = 5; return shape(noise(s), [(300, .1), (1200, .5), (4000, 1), (9000, .7), (15000, .2)]) * (1 + .2 * slow(s, 2)).clip(.4, 1.6)
@d('storks', 64, .6)          # beaks, not voices
def _(): b = buf(1.3); at = .02; [(add(b, modes((1150, .03, 1), (1900, .02, .6), (3100, .01, .3)), at, .3 + .7 * np.sin(np.pi * k / 26)), None) for k, at in enumerate(np.cumsum(np.concatenate([np.linspace(.085, .035, 13), np.linspace(.035, .07, 13)])))]; return b
@d('trainwhistle', 80, .8, 0, .35)   # three steam pipes, a long one and a longing one
def _():
    b = buf(3.4)
    for at, L in ((0, .55), (.8, 1.9)):
        t = T(L); e = np.minimum(1, t / .07) * np.clip((L - t) / .25, 0, 1); bend = 1 - .05 * np.exp(-t * 9) - .035 * np.clip((t - L + .4) / .4, 0, 1)
        for f, g in ((392, 1), (493.9, .8), (587.3, .7)): p = TAU * np.cumsum(f * bend) / SR; add(b, (np.sin(p) + .35 * np.sin(2 * p) + .12 * np.sin(3 * p)) * e * g + .16 * g * filt(noise(L)[:len(t)], f * .9, f * 3, 2) * e, at)
    return b
@d('match', 48, .6)
def _(): t = T(.7); return shape(noise(.7), [(700, .2), (2500, 1), (7000, .7), (14000, .2)]) * np.minimum(1, t / .02) * (np.exp(-t * 11) + .15 * np.exp(-t * 3))
@d('ui_move', 48, .35, 0, 0)
def _(): return modes((1244, .035, .7), (2600, .015, .3))
@d('ui_ok', 48, .5, 0, 0)
def _(): b = buf(.16); add(b, thump(240, 150, .04), 0, .8); add(b, modes((830, .07, .5), (1660, .04, .2)), .008); return b
@d('ui_back', 48, .45, 0, 0)
def _(): b = buf(.16); add(b, thump(190, 110, .05), 0, .8); add(b, modes((622, .06, .4)), .01); return b
@d('paper', 64, .55, 0, .04)
def _(): t = T(.4); return shape(noise(.4), [(500, .3), (2200, 1), (6000, .7), (13000, .12)]) * (np.sin(np.pi * t / .4) ** 2) * (1 + .7 * slow(.4, 30)).clip(0, 2.4)
if __name__ == '__main__':
    for n, (f, kb, pk, lp, wet) in S.items():
        if len(sys.argv) > 1 and n not in sys.argv[1:]: continue
        r = np.random.default_rng(sum(map(ord, n)) * 17); dsp.rng = r; globals()['rng'] = r
        try: x = np.asarray(f(), float)
        except Exception as e: print('FAIL', n, repr(e)); continue
        x = filt(x, 24, None, 3)
        if lp: x = loopfold(x, lp); save(n, x, kb, peak=pk)
        else: x = fade(x, .0003, min(.05, len(x) / SR / 3)); x = room(x, .9, wet, 4000) if wet else x; x = fade(x, .0002, min(.05, len(x) / SR / 3)); save(n, x, kb, peak=pk)
        k = min(int(.05 * SR), len(x)); e = np.sqrt((x[:len(x) // k * k].reshape(-1, k) ** 2).mean(1)); print(f'{n:11}{len(x)/SR:6.2f}s{" loop" if lp else "     "} loudest 50 ms {20*np.log10(e.max()/np.abs(x).max()*pk+1e-9):6.1f} dB')

# YOU ARE THE BAND: single notes for the waltz the player plays by flying. One file per instrument, notes in slots of 2.3 s, 60 ms of silence before each (the game looks for the onset itself). python3 tools/audio/band.py (Echo)
import sys, numpy as np, dsp, music
from dsp import *
from music import *
SLOT, PRE = 2.3, .06
ANCHOR = (58, 62, 66, 69, 73)
def sprite(name, xs, lufsish=.5, kb=72):
    b = np.zeros(int(SLOT * SR) * len(xs))
    for i, x in enumerate(xs):
        x = np.asarray(x)[:int((SLOT - PRE - .05) * SR)].copy(); n = int(.03 * SR); x[-n:] *= np.linspace(1, 0, n); r = np.sqrt((x[:int(.6 * SR)] ** 2).mean()); x *= .17 / max(r, 1e-6)   # every note equally loud
        o = int((i * SLOT + PRE) * SR); b[o:o + len(x)] += x
    pk = np.abs(b).max(); print(f'{name}: {len(b) / SR:.1f} s, peak {pk:.2f}'); save(name, np.tanh(b * .9), kb, peak=min(.85, pk))
def wood(f, d=1.4): t = T(d); return sum(np.sin(TAU * f * q * t) * g * np.exp(-t * k) for q, g, k in ((1, 1, 5), (3.93, .35, 14), (9.2, .12, 40))) * np.minimum(1, t / .002)
def bell(f, d=2.0): t = T(d); return sum(np.sin(TAU * f * q * t + q) * g * np.exp(-t * k) for q, g, k in ((1, 1, 1.8), (2.0, .5, 2.4), (2.76, .3, 3.5), (5.4, .16, 6))) * np.minimum(1, t / .002)
def glass(f, d=2.0): t = T(d); return (np.sin(TAU * f * t) * (1 + .15 * np.sin(TAU * 4.6 * t)) + .25 * np.sin(TAU * f * 3 * t) * np.exp(-t * 3)) * np.minimum(1, t / .03) * np.exp(-t * 1.6)
if __name__ == '__main__':
    dsp.rng = np.random.default_rng(1931)
    for n, f, s in (('accordion', accordion, 0), ('zither', zither, 12), ('harmonica', harmonica, 0), ('fiddle', fiddle, 12)): sprite('b_' + n, [f(hz(m + s), 2.0) for m in ANCHOR])
    def strum(c): b = np.zeros(int(1.3 * SR)); [np.add.at(b, np.arange(int(.013 * i * SR), int(.013 * i * SR) + len(x)), x) for i, x in enumerate(pluck(hz(m), 1.1, .5, 2.2) for m in c[1:])]; return b
    sprite('b_guitar', [pluck(hz(V[k][0]), 2.1, .4, 1.3) for k in ('D', 'G', 'A', 'Bm')] + [strum(V[k]) for k in ('D', 'G', 'A', 'Bm')])
    sprite('b_ping', [wood(hz(74)), pluck(hz(74), 1.8, .7, 1.6), bell(hz(74)), glass(hz(74))])

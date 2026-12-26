#!/usr/bin/env python3
"""Dead Stick: one waltz. Whistled over an engine until it stops, then at four fires on four instruments, then by all of them at the sea. python3 tools/audio/music.py [name ...] (Echo)"""
import sys, subprocess, dsp
from dsp import *
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
B = 60 / 100; BAR = 3 * B; ONE = 16 * BAR
TUNE = '69:2 71:1|69:1 66:2|67:2 69:1|66:3|71:2 73:1|74:1 71:2|69:1 71:1 73:1|69:3|74:2 73:1|71:1 66:2|67:1 69:1 71:1|69:2 66:1|71:2 69:1|67:1 66:1 64:1|62:3|0:3'.split('|')
CH = 'D D G D Bm G A A D Bm G D G A D D'.split()
V = {'D': (38, 50, 54, 57), 'G': (43, 50, 55, 59), 'A': (45, 52, 57, 61), 'Bm': (47, 50, 54, 59)}

def at(b, x, t, g=1.0, p=0.0):
    i = int(t * SR); L = b.shape[1]; j = np.arange(i, i + len(x)) % L
    np.add.at(b[0], j, x * g * np.sqrt((1 - p) / 2)); np.add.at(b[1], j, x * g * np.sqrt((1 + p) / 2))
def notes(shift=0):
    o = []; t = 0
    for bar in TUNE:
        for k in bar.split():
            m, L = k.split(':'); L = float(L) * B
            if int(m): o.append((t, int(m) + shift, L))
            t += L
    return o
def env(t, d, a, r): return np.minimum(1, t / a) * np.clip((d + r - t) / r, 0, 1)

def pluck(f, d, br=.5, dec=2.0):
    t = T(d); x = sum(np.sin(TAU * f * h * np.sqrt(1 + 6e-5 * h * h) * t + h) * abs(np.sin(np.pi * h * .19)) / h ** (1.4 - br * .5) * np.exp(-t * (dec + h * (1.5 - br))) for h in range(1, 16) if f * h < 9000)
    return x * np.minimum(1, t / .0015) * np.clip((d - t) / (d * .3), 0, 1)
def accordion(f, d, a=.05, r=.12):
    t = T(d + r); return env(t, d, a, r) * sum(np.sin(TAU * f * q * h * t + h) * g for q in (1, 1.006) for h, g in ((1, .55), (2, .5), (3, .38), (4, .26), (5, .2), (6, .12), (8, .07)) if f * h < 9000)
def harmonica(f, d, a=.04, r=.12):
    t = T(d + r); hand = 1 + .32 * np.sin(TAU * 5.2 * t) * np.clip((t - .35) / .4, 0, 1); p = TAU * np.cumsum(f * (1 - .03 * np.exp(-t * 11))) / SR
    return env(t, d, a, r) * hand * sum(np.sin(p * h + h) * g for h, g in ((1, .5), (2, .75), (3, .5), (4, .32), (5, .3), (6, .14), (7, .1), (9, .05)) if f * h < 9000)
def fiddle(f, d, a=.07, r=.16):
    t = T(d + r); p = TAU * np.cumsum(f * (1 + .006 * np.sin(TAU * 5.4 * t) * np.clip((t - .15) / .3, 0, 1))) / SR; x = sum(np.sin(p * h + h * h) / h ** .95 for h in range(1, 22) if f * h < 10000)
    return (shape(x, [(180, .6), (300, 1), (460, .8), (700, .6), (1200, .45), (2600, .6), (4200, .3), (8000, .08)]) + .05 * filt(noise(d + r)[:len(t)], 1500, 6000, 2)) * env(t, d, a, r)
def whistle(f, d, a=.05, r=.09):
    t = T(d + r); p = TAU * np.cumsum(f * (1 - .035 * np.exp(-t * 16)) * (1 + .009 * np.sin(TAU * 5.6 * t) * np.clip((t - .2) / .3, 0, 1))) / SR
    return env(t, d, a, r) * (np.sin(p) + .06 * np.sin(2 * p) + .10 * filt(noise(d + r)[:len(t)], f * .8, f * 1.5, 2))
def zither(f, d): return pluck(f, max(d, .9), .85, 1.0)

def guitar(b, t0, g=.5, pan=-.25):
    for i, n in enumerate(CH):
        c = V[n]; t = t0 + i * BAR; at(b, pluck(hz(c[0]), 1.7, .35, 1.4), t, g * 1.1, pan)
        for k in (1, 2):
            for s, m in enumerate(c[1:]): at(b, pluck(hz(m), .8, .45, 2.6), t + k * B + .012 * s + abs(rng.normal(0, .004)), g * .42, pan)
def lead(b, f, t0, shift, g, pan, leg=.96):
    for t, m, L in notes(shift): at(b, f(hz(m), L * leg), t0 + t, g * rng.uniform(.88, 1.08), pan)

def master(b, name, lufs, loop, kb=96, wet=.18, rt=1.6):
    L = b.shape[1]; n = int(rt * SR); r = np.random.default_rng(5); X = np.fft.rfft(b); y = b.copy()
    for c in (0, 1):
        ir = r.standard_normal(n) * np.exp(-6.9 * np.arange(n) / n); ir = filt(ir, 220, 4200, 2); ir /= np.sqrt((ir ** 2).sum()); y[c] += wet * np.fft.irfft(X[c] * np.fft.rfft(ir, L), L)
    y = np.array([filt(c, 32, 14000, 3) for c in y]); y /= np.abs(y).max() / .8; pcm = lambda v: v.T.astype(np.float32).tobytes(); raw = ['-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-']
    o = subprocess.run(['ffmpeg', '-hide_banner', *raw, '-af', 'ebur128', '-f', 'null', '-'], input=pcm(y), capture_output=True).stderr.decode(); I = float(o.split('I:')[-1].split('LUFS')[0])
    y *= 10 ** ((lufs - I) / 20); pk = np.abs(y).max(); y = np.tanh(y / .9) * .9 if pk > .9 else y
    if loop: p = int(.1 * SR); y = np.concatenate([y[:, -p:], y, y[:, :p]], 1)
    subprocess.run(['ffmpeg', '-y', '-v', 'error', *raw, '-b:a', f'{kb}k', OUT + 'm_' + name + '.mp3'], input=pcm(y), check=True); print(f'{name}: {L / SR:.2f} s {lufs} LUFS peak {pk:.2f}')
new = lambda s: np.zeros((2, int(round(s * SR))))

def fire(f, shift, g, pan=.2):   # once alone, once with a second voice, then only the guitar and the fire
    b = new(ONE * 3)
    for k in range(3): guitar(b, k * ONE, .5 if k < 2 else .4)
    lead(b, f, 0, shift, g, pan); lead(b, f, ONE, shift, g * .9, pan)
    for t, m, L in notes(shift - 12): at(b, f(hz(m), L * .95), ONE + t, g * .38, -pan)
    return b
def whist(): b = new(ONE); lead(b, whistle, .5, 12, .5, .1, .9); return b
def black():   # noon without a sky: glasses and very far voices, nothing moves
    s = 48; b = new(s)
    for i, m in enumerate((38, 45, 50, 57, 62, 66, 69, 74)):
        t = T(s); x = sum(np.sin(TAU * hz(m) * h * t * (1 + dt) + h + i) * g for h, g, dt in ((1, 1, 0), (1, .8, .0011), (2, .22, 0), (3, .07, .0004))) * (.5 + .5 * np.sin(TAU * (1 + i % 3) * t / s + i * 1.7)) ** 2; at(b, x, 0, .16 / (1 + i * .22), np.sin(i * 2.2) * .7)
    for k, (t, m) in enumerate(((4, 81), (12, 78), (19, 86), (28, 83), (36, 81), (42, 90))): at(b, ping(hz(m), 6, a=1, att=.02), t, .10, (-1) ** k * .5)
    return b
def sea():     # everybody
    b = new(ONE * 2 + 5); guitar(b, 0); guitar(b, ONE); lead(b, fiddle, 0, 12, .26, .3); lead(b, harmonica, 0, 0, .13, -.4); lead(b, fiddle, ONE, 12, .26, .3); lead(b, accordion, ONE, 0, .13, -.35); lead(b, harmonica, ONE, 0, .11, .5); lead(b, zither, ONE, 12, .3, -.55)
    for m in (38, 50, 57, 62, 66, 69, 74): at(b, pluck(hz(m), 5, .5, .7), ONE * 2, .5)
    return b
def seaof(kind):   # the last fire in five layers of the same length: a guitar, and everybody you met
    b = new(ONE * 2 + 5)
    if kind == 'guitar':
        guitar(b, 0); guitar(b, ONE)
        for m in (38, 50, 57, 62, 66, 69, 74): at(b, pluck(hz(m), 5, .5, .7), ONE * 2, .5)
        lead(b, whistle, 0, 12, .16, 0); return b
    f, s, g, pan = {'accordion': (accordion, 0, .15, -.4), 'zither': (zither, 12, .42, .5), 'harmonica': (harmonica, 0, .15, .25), 'fiddle': (fiddle, 12, .26, -.15)}[kind]
    lead(b, f, 0, s, g, pan); lead(b, f, ONE, s, g, pan)
    third = {71: 67, 69: 66, 66: 62, 67: 64, 73: 69, 74: 71, 64: 61, 62: 57}   # second time round each finds a second voice of their own
    if kind in ('accordion', 'fiddle'):
        for t_, m, L in notes(0): at(b, f(hz(third[m] + s), L * .95), ONE + t_, g * .55, -pan)
    if kind == 'zither':
        for i, n in enumerate(CH):
            for k, m in enumerate(V[n] + V[n][1:3]): at(b, pluck(hz(m + 12), 1.0, .8, 1.6), ONE + i * BAR + k * B / 2, g * .38, pan)
    return b
def sing(m):   # the voice of rising air: a breath with a little glass in it
    x = whistle(hz(m), 1.5, .012, .5); t = np.arange(len(x)) / SR; p = ping(hz(m) * 2.76, .5); x = x * np.exp(-t * 2.2); x[:len(p)] += .3 * p; return x

if __name__ == '__main__':
    want = sys.argv[1:]; W = lambda n: not want or n in want
    for n, f, l, lp in (('whistle', whist, -19, 0), ('wheat', lambda: fire(accordion, 0, .16), -20, 1), ('wall', lambda: fire(zither, 12, .5), -20, 1), ('front', lambda: fire(harmonica, 0, .17), -20, 1), ('coast', lambda: fire(fiddle, 12, .26), -20, 1), ('black', black, -24, 1), *[('sea_' + k, (lambda k=k: seaof(k)), l, 0) for k, l in (('guitar', -23), ('accordion', -24), ('zither', -24), ('harmonica', -24), ('fiddle', -23))]):
        if W(n): dsp.rng = globals()['rng'] = np.random.default_rng(1931); master(f(), n, l, lp)
    if W('sing'):
        dsp.rng = globals()['rng'] = np.random.default_rng(7)
        for m in (62, 69, 76, 83): save(f'sing{m}', fade(sing(m), .001, .1), 64, peak=.7)
        print('sing')

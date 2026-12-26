#!/usr/bin/env python3
"""Mine!: the beach band. 32 bars, 132 a minute, F major. The band plays no melody: that belongs to the player in the air. python3 tools/audio/music.py [name] (Echo)"""
import sys, dsp, subprocess, json; from dsp import *
BPM = 132; B = 60 / BPM; BAR = 4 * B; SEC = 32 * BAR; hz = lambda m: 440 * 2 ** ((m - 69) / 12)
A8 = [('F6', 41, (57, 60, 62, 65)), ('D7', 38, (54, 60, 62, 66)), ('Gm7', 43, (55, 58, 62, 65)), ('C7', 36, (55, 58, 60, 64)), ('F6', 41, (57, 60, 62, 65)), ('D7', 38, (54, 60, 62, 66)), ('Gm7', 43, (55, 58, 62, 65)), ('F6', 41, (57, 60, 62, 65))]
BR = [('Bb', 46, (58, 62, 65, 67)), ('Bbm6', 46, (58, 61, 65, 67)), ('F6', 41, (57, 60, 65, 69)), ('D7', 38, (54, 60, 62, 66)), ('G7', 43, (55, 59, 62, 65)), ('G7', 43, (55, 59, 62, 65)), ('C7', 36, (55, 58, 60, 64)), ('C7', 36, (55, 58, 60, 64))]
FORM = A8 + A8 + BR + A8
def sw(beat): b = np.floor(beat); f = beat - b; return (b + (f * 1.24 if f <= .5 else .62 + (f - .5) * .76)) * B   # swung eighths
def at(buf, x, t, g=1.0, p=0.0):
    i = int(t * SR); L = buf.shape[1]; n = len(x); j = np.arange(i, i + n) % L; np.add.at(buf[0], j, x * g * np.sqrt((1 - p) / 2)); np.add.at(buf[1], j, x * g * np.sqrt((1 + p) / 2))
def pluck(f, d, bright=.5, body=1.0, damp=.35):   # one string, harmonics that die at their own speed
    t = T(d); x = sum(np.sin(TAU * f * h * np.sqrt(1 + 7e-5 * h * h) * t + h) * abs(np.sin(np.pi * h * .17)) / h ** (1.35 - bright * .5) * np.exp(-t * (2.2 + h * (1.6 - bright))) for h in range(1, 16) if f * h < 9000); return x * np.minimum(1, t / .0015) * np.clip((d - t) / (d * damp), 0, 1) * body
def brass(f, d, a=.03, r=.07, blow=1.0, mute=0, vib=.005):
    t = T(d + r); e = np.minimum(1, t / a) * np.clip((d + r - t) / r, 0, 1) * (1 + .35 * np.exp(-t * 14)); fr = f * (1 - .02 * np.exp(-t * 45)) * (1 + vib * np.sin(TAU * 5.4 * t) * np.minimum(1, t / .35)); p = TAU * np.cumsum(fr) / SR; c = 2.2 + 7 * blow * e
    x = sum(np.sin(p * h + h * .3) * np.exp(-h / c) for h in range(1, 24) if f * h < 11000) * e; return shape(x, [(100, .4), (400, .5), (1500, 1), (3200, .7), (6000, .15)]) if mute else x
def reed(f, d, a=.028, r=.07, vib=.004):   # clarinet: odd harmonics, a little air
    t = T(d + r); e = np.minimum(1, t / a) * np.clip((d + r - t) / r, 0, 1); p = TAU * np.cumsum(f * (1 - .012 * np.exp(-t * 40)) * (1 + vib * np.sin(TAU * 5 * t) * np.minimum(1, t / .4))) / SR
    x = sum(np.sin(p * h) * g for h, g in ((1, 1), (2, .05), (3, .55), (4, .07), (5, .32), (6, .06), (7, .16), (8, .05), (9, .1), (11, .05), (13, .03)) if f * h < 11000); return (x + .05 * filt(noise(d + r)[:len(t)], f * 1.5, 7000, 2)) * e
def hit(d, lo, hi, dec): t = T(d); return filt(noise(d), lo, hi, 2) * np.exp(-t * dec)
def master(x, name, lufs, kb=112, wet=.1):
    L = x.shape[1]; n = int(1.2 * SR); r = np.random.default_rng(3); X = np.fft.rfft(x); y = x.copy()
    for c in (0, 1): ir = r.standard_normal(n) * np.exp(-6.9 * np.arange(n) / n); ir = filt(ir, 250, 5500, 2); ir /= np.sqrt((ir ** 2).sum()); y[c] += wet * np.fft.irfft(X[c] * np.fft.rfft(ir, L), L)
    y = np.array([filt(c, 32, 15000, 3) for c in y]); y = y / np.abs(y).max() * .8; pcm = lambda v: v.T.astype(np.float32).tobytes(); o = subprocess.run(['ffmpeg', '-hide_banner', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', '-af', 'ebur128', '-f', 'null', '-'], input=pcm(y), capture_output=True).stderr.decode(); I = float(o.split('I:')[-1].split('LUFS')[0])
    y *= 10 ** ((lufs - I) / 20); pk = np.abs(y).max(); y = np.tanh(y / .9) * .9 if pk > .9 else y; pre = int(.1 * SR); y = np.concatenate([y[:, -pre:], y, y[:, :pre]], 1); subprocess.run(['ffmpeg', '-y', '-v', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', '-b:a', f'{kb}k', OUT + 'band_' + name + '.mp3'], input=pcm(y), check=True); print(f'{name}: {SEC:.3f} s, {lufs} LUFS, peak {pk:.2f}')
def new(): return np.zeros((2, int(round(SEC * SR))))
def rhythm():   # two guitars that go chum-CHA and a string bass with a sense of humour
    x = new()
    for b, (n, root, ch) in enumerate(FORM):
        t = b * BAR; nxt = FORM[(b + 1) % 32][1]; fifth = root + 7 if root < 42 else root - 5; walk = (root, fifth, root + 12 if root < 40 else root, nxt + (1 if b % 2 else -1)) if b % 4 == 3 else (root, None, fifth, None)
        for k, m in enumerate(walk):
            if m: at(x, pluck(hz(m), B * (.95 if b % 4 == 3 else 1.7), .22, 1, .3), t + k * B, .95, -.08)
        for k in range(4):
            for g, pan in ((0, -.45), (1, .5)):
                for s, m in enumerate(ch[1 if k % 2 == 0 else 0:]): at(x, pluck(hz(m + (12 if g and s == 3 else 0)), .34 if k % 2 == 0 else .13, .75, 1, .5), t + k * B + s * .007 + g * .006 + rng.normal(0, .003), (.17 if k % 2 == 0 else .25) * (1 if not g else .8), pan)
            if k % 2: at(x, hit(.035, 900, 6000, 110), t + k * B, .10, .1)
    return x
def drums():   # brushes: a swirl, a tap on two and four, a foot on the hat
    x = new()
    for b in range(32):
        t = b * BAR
        for k in range(4):
            s = T(B * 1.1); at(x, filt(noise(B * 1.1), 1800, 9000, 1)[:len(s)] * np.sin(np.pi * s / (B * 1.1)) ** 1.5, t + k * B, .045, .15); k % 2 == 0 and at(x, np.sin(TAU * np.cumsum(48 + 60 * np.exp(-T(.2) * 40)) / SR) * np.exp(-T(.2) * 16), t + k * B, .42)
            if k % 2: at(x, hit(.14, 700, 9500, 38), t + k * B, .34, .12); at(x, hit(.05, 6500, 14000, 90), t + k * B, .14, -.3)
            at(x, hit(.09, 5500, 13500, 45), t + sw(k + .5), .10 if k % 2 else .05, -.3)
        if b % 8 == 7: [at(x, hit(.1, 500, 7000, 45), t + sw(2 + i * .5), .2 + .07 * i, -.2 + .15 * i) for i in range(4)]
    return x
def horns():   # when the square is on your side: stabs, and a saxophone cushion
    x = new(); pat = ([0, 1.5], [.5, 1, 3.5], [0, 1.5], [1.5, 2, 2.5, 3])
    for b, (n, root, ch) in enumerate(FORM):
        t = b * BAR
        for q in pat[b % 4]:
            L = .11 if q != 1.5 else .3
            for i, m in enumerate(ch[-3:]): at(x, brass(hz(m + 12), L, .012, .05, .9, i == 2), t + sw(q), .11, -.35 + .3 * i)
        for i, m in enumerate(ch[:2]): at(x, brass(hz(m), BAR * .92, .16, .2, .25), t, .07, .5 - .9 * i)
    return x
MEL = """72:1 74:.5 72:.5 69:1 65:1|66:1 69:.5 72:.5 74:2|70:1 74:.5 70:.5 67:1 69:1|70:1 76:.5 74:.5 72:2|72:1 77:.5 76:.5 74:1 72:1|69:.5 70:.5 72:.5 74:.5 78:1 74:1|79:1 77:.5 74:.5 76:1 72:1|77:2 0:2
72:1 74:.5 72:.5 69:1 65:1|66:1 69:.5 72:.5 74:2|70:1 74:.5 70:.5 67:1 69:1|70:1 76:.5 74:.5 72:2|72:1 77:.5 76:.5 74:1 72:1|69:.5 70:.5 72:.5 74:.5 78:1 74:1|79:1 77:.5 74:.5 76:1 72:1|77:1 0:1 72:1 75:1
74:1.5 77:.5 82:2|73:1.5 77:.5 79:2|72:1.5 77:.5 81:2|78:1 74:1 72:1 69:1|71:1 74:1 79:1 77:1|74:.5 77:.5 74:.5 71:.5 67:2|72:.5 74:.5 76:.5 79:.5 82:1 79:1|76:1 74:1 72:1 70:1
72:1 74:.5 72:.5 69:1 65:1|66:1 69:.5 72:.5 74:2|70:1 74:.5 70:.5 67:1 69:1|70:1 76:.5 74:.5 72:2|72:1 77:.5 76:.5 74:1 72:1|69:.5 70:.5 72:.5 74:.5 78:1 74:1|79:1 77:.5 74:.5 76:1 72:1|77:2 0:2""".replace('\n', '|').split('|')
def tune():   # for the game: [beat (swung), midi, length in beats], and one long note per bar for whoever is planted
    out = []; hold = []
    for b, bar in enumerate(MEL):
        q = 0
        for tok in bar.split():
            m, L = tok.split(':'); m = int(m); L = float(L)
            if m: out.append([round(b * 4 + sw(q) / B, 3), m, L])
            q += L
        assert abs(q - 4) < 1e-6, (b, bar, q); hold.append({'F6': 57, 'D7': 54, 'Gm7': 58, 'C7': 58, 'Bb': 58, 'Bbm6': 61, 'G7': 59}[FORM[b][0]])
    return {'bpm': BPM, 'bars': 32, 'sec': SEC, 'mel': out, 'hold': hold}
if __name__ == '__main__':
    want = sys.argv[1:]; dsp.rng = globals()['rng'] = np.random.default_rng(1962)
    for n, f, l in (('rhythm', rhythm, -20), ('drums', drums, -25), ('horns', horns, -23)):
        if not want or n in want: master(f(), n, l)
    if not want or 'notes' in want:
        for m in (45, 50, 55, 60, 65): save(f'bone{m}', fade(brass(hz(m), 2.0, .035, .12, .75), .001, .05), 64, peak=.7)
        for m in (62, 67, 72, 77, 82): save(f'reed{m}', fade(reed(hz(m), 2.0), .001, .05), 64, peak=.7)
        open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../game/src/audio/tune.js'), 'w').write('// Written by tools/audio/music.py. mel: [beat, midi, beats long]; hold: one note a bar for whoever is planted. (Echo)\nexport default ' + json.dumps(tune(), separators=(',', ':')) + ';\n'); print('notes')

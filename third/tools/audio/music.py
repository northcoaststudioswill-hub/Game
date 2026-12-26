#!/usr/bin/env python3
"""The score: bowed, low, mostly air. drone (always), pulse (when she is near), high (places, climbs), and the song at the end, which is the same six notes finished. (Echo)"""
import sys, re; from dsp import *
N = dict(C=0, D=2, E=4, F=5, G=7, A=9, B=11)
def m(s): return N[s[0]] + (1 if '#' in s else -1 if s[1] == 'b' else 0) + 12 * (int(s[-1]) + 1)
hz = lambda n: 440 * 2 ** ((n - 69) / 12)
CELLO = [(40, .3), (110, .8), (220, 1), (420, .7), (650, .45), (1200, .4), (2300, .3), (4200, .1), (9000, .01)]; VIOLA = [(100, .2), (230, .8), (360, 1), (800, .6), (1500, .5), (2900, .4), (5200, .12), (10000, .02)]
def bow(n, d, a=1.5, r=2.0, vib=.003, body=CELLO, bright=.8, air=.5, scrape=0):  # a real bow is never steady: pressure wanders, pitch leans, hair hisses
    t = T(d + r); w = filt(noise(d + r), None, 2.2, 2) * 90; f = hz(n) * (1 + vib * np.sin(TAU * 5.1 * t + U(0, 6)) * np.clip((t - .5) / 1.5, 0, 1) + .0012 * w); ph = TAU * np.cumsum(f) / SR; H = int(min(22, 7000 / hz(n))); pr = 1 + .22 * filt(noise(d + r), None, 1.4, 2) * 110
    x = sum(np.sin(ph * h + U(0, 6)) / h ** (1.2 / bright) for h in range(1, H)); h = shape(noise(d + r), [(200, .05), (900, .5), (2600, 1), (5000, .4), (10000, .05)]) * .16 * air
    x = shape(x, body) * .25 + h * (1 + scrape * (np.sin(ph * .5) > .6)); return x * pr.clip(.3, 1.8) * np.minimum(1, t / a) ** 1.4 * np.clip((d + r - t) / r, 0, 1) ** 1.4
def flaut(n, d, a=.8, r=1.6): return bow(n, d, a, r, .004, VIOLA, .55, 1.5)  # over the fingerboard: half breath
def legno(n, g=1): t = T(.5); f = hz(n); return (sum(np.sin(TAU * f * h * t) * np.exp(-t * (13 + 5 * h)) / h ** .7 for h in range(1, 9)) * .5 + filt(noise(.5), 700, 5000, 1) * np.exp(-t / .004) * .7) * g
def voice(n, d, who, a=.35, r=.9):   # two women humming with their mouths nearly closed
    t = T(d + r); F = [(250, 1), (700, .22), (1150, .1), (2700, .05)] if who == 0 else [(270, 1), (640, .3), (1300, .08), (2900, .06)]; f = hz(n) * (1 + .0055 * np.sin(TAU * (5.2 + .4 * who) * t + who) * np.clip((t - .4) / .8, 0, 1) - .02 * np.exp(-t / .07) + .0012 * filt(noise(d + r), None, 3, 2) * 80); ph = TAU * np.cumsum(f) / SR
    x = sum(np.sin(ph * h) / h ** 1.5 for h in range(1, 16)); cur = [(80, .1)] + [p for c, g in F for p in ((c * .75, g * .35), (c, g), (c * 1.3, g * .3))] + [(5000, .01), (11000, .002)]; return (shape(x, sorted(cur)) * .8 + shape(noise(d + r), [(300, .02), (1200, .1), (4000, .06), (9000, .01)]) * .12) * np.minimum(1, t / a) * np.clip((d + r - t) / r, 0, 1) ** 1.2
def mix(P, sec, wrap=True, wet=.3, rt=3.4):
    L = int(sec * SR); n = L + int(9 * SR); l, r = np.zeros(n), np.zeros(n)
    for t, x, g, p in P: i = max(0, int(t * SR)); k = min(len(x), n - i); a = (p + 1) * np.pi / 4; l[i:i + k] += x[:k] * g * np.cos(a); r[i:i + k] += x[:k] * g * np.sin(a)
    l = room(l, rt, wet, 2600, .03)[:n]; r = room(r, rt, wet, 2600, .041)[:n]; y = np.stack([filt(l, 32, 11000, 2), filt(r, 32, 11000, 2)], 1)
    if wrap: k = n - L; y[:k] += y[L:].copy(); y = y[:L]
    return y
SEG = [('D2 A2 D3', 0), ('D2 A2 E3', 0), ('C2 G2 D3', 0), ('D2 A2 F3', 0), ('Bb1 F2 D3', 0), ('D2 G2 E3', 0), ('A1 E2 B2', 0), ('D2 A2 D3', 0)]
def drone():
    P = []
    for i, (c, _) in enumerate(SEG):
        for j, n in enumerate(c.split()): P.append((i * 12 + U(0, 1.5) + j * .8, bow(m(n), U(9, 11.5), U(2.5, 4), U(3, 4.5)), (.9, .62, .4)[j], (0, -.45, .5)[j]))
        if i % 2: P.append((i * 12 + 5 + U(0, 2), bow(m(c.split()[0]) + 24 + (0, 7)[i % 4 > 1], 4.5, 2.2, 2.5, .002, VIOLA, .4, 1.8), .16, U(-.7, .7)))
    return mix(P, 96)
def pulse():
    P = []; e = .25; pat = [1, 0, 0, .55, 0, .8, 0, 0, .55, 0, .7, .35]
    for i in range(384):
        g = pat[i % 12]; seg = SEG[int(i * e // 12)][0].split()
        if g: P.append((i * e + float(rng.normal(0, .006)), legno(m(seg[0]) + (0 if i % 12 < 8 else 12)), .75 * g * U(.8, 1.1), U(-.2, .2)))
        if i % 24 == 20: P.append((i * e, bow(m(seg[1]) + 1, .5, .08, .5, .0, CELLO, 1.2, .8, 1), .38, .4))   # one short wrong note, a half step off
    for i in range(8): P.append((i * 12 + 6, bow(m(SEG[i][0].split()[0]) + 13, 5, 4.4, .5, .0, CELLO, 1.0, 1.2, .6), .3, -.5))
    return mix(P, 96, wet=.16, rt=1.8)
SONG = 'D4:3 F4:1.5 E4:1.5 A3:4.5 -:1.5 | D4:3 F4:1.5 G4:1.5 A4:4.5 -:1.5 | Bb4:3 A4:1.5 F4:1.5 G4:3 E4:1.5 C4:1.5 | D4:3 E4:1.5 C4:1.5 D4:6'
def notes(s, beat): 
    t = 0; o = []
    for w in s.replace('|', ' ').split(): n, k = w.split(':'); k = float(k) * beat; (n != '-') and o.append((t, k, m(n))); t += k
    return o, t
def high():   # the song, but she never gets past the second line
    P = []; o, _ = notes(SONG, .62); a = o[:4]; b = o[:7]
    for at, line, tr in ((6, a, 12), (30, b, 12), (56, a, 0), (74, b[4:], 12)):
        for t, k, n in line: P.append((at + t, flaut(n + tr, k * .95, .5, 1.5), .5, .25)); P.append((at + t + .05, bow(n + tr - 12, k * .9, .6, 1.4, .003, VIOLA, .6, 1), .16, -.4))
    for i in range(8): P.append((i * 12 + 2, bow(m(SEG[i][0].split()[2]) + 24, 7, 3, 3.5, .001, VIOLA, .3, 2.2), .12, U(-.8, .8)))
    return mix(P, 96)
def high_n(n):   # the tune while you play: one line more for every walker that lies down, and after the third it lacks only its last note
    lines = [notes(x, .66)[0] for x in SONG.split('|')]; P = []; whole = lines[:n + 1]
    if n == 3: whole = lines[:3] + [lines[3][:-1]]
    starts = {0: (8, 56), 1: (6, 54), 2: (5, 56), 3: (4,)}[n]
    for r, at in enumerate(starts):
        t0 = at
        for ln in whole:
            for t, k, m_ in ln: P.append((t0 + t, flaut(m_ + 12, k * .95, .5, 1.5), .5, .25)); P.append((t0 + t + .05, bow(m_ - (0 if r else 12) + (0 if r else 12), k * .9, .6, 1.4, .003, VIOLA, .6, 1), .16, -.4))
            t0 += notes(SONG.split('|')[0], .66)[1] + 1.2
    for i in range(8): P.append((i * 12 + 2, bow(m(SEG[i][0].split()[2]) + 24, 7, 3, 3.5, .001, VIOLA, .3, 2.2), .12, U(-.8, .8)))
    return mix(P, 96)
def reedorgan(n, d, a=2, r=3): t = T(d + r); f = hz(n); w = 1 + .0015 * filt(noise(d + r), None, 1.2, 2) * 100; ph = TAU * np.cumsum(f * w) / SR; return shape(sum(np.sin(ph * h * dt + h) * g for h, g in ((1, .5), (2, .6), (3, .45), (4, .3), (5, .28), (6, .14), (7, .12), (8, .08)) for dt in (1, 1.0028)), [(60, .4), (300, 1), (900, .6), (2500, .25), (6000, .05)]) * .16 * np.minimum(1, t / a) * np.clip((d + r - t) / r, 0, 1)
def place_table():   # a chapel on its back: a harmonium with nobody at it, breathing out of time with the feet
    P = []; 
    for i, c in enumerate(('D3 A3', 'D3 F3 A3', 'C3 G3', 'Bb2 F3 D4', 'A2 E3', 'D3 A3 E4')): [P.append((i * 8 + j * .7, reedorgan(m(n), 6), .5, -.3 + .3 * j)) for j, n in enumerate(c.split())]; P.append((i * 8 + 4, bow(m(c.split()[0]) - 12, 2.5, .3, 2, 0, CELLO, .9, .6), .5, 0))
    return mix(P, 48, wet=.4, rt=4)
def place_heron():   # two notes, very far apart, very slowly changing legs
    P = []; pairs = (('A2', 'E6'), ('D3', 'F6'), ('G2', 'D6'), ('A2', 'B5'), ('F2', 'C6'), ('D3', 'E6'))
    for i, (lo, hi) in enumerate(pairs): P.append((i * 8, bow(m(lo), 2.6, .5, 1.8, .0, CELLO, .8, .7), .55, -.5)); P.append((i * 8 + 4, flaut(m(hi), 2.6, .9, 2.2), .42, .55)); P.append((i * 8 + 4.02, bow(m(hi) - 12, 2.2, 1.2, 2, .002, VIOLA, .3, 2.5), .14, .3))
    return mix(P, 48, wet=.45, rt=4.5)
def place_rib():   # thirty legs: tapping that runs round your head in a ring and never quite closes
    P = []; n = 30; step = .1; 
    for i in range(480): k = i % 31; a = k / 31 * TAU; g = .3 + .7 * (k % 5 == 0); P.append((i * step + float(rng.normal(0, .008)), legno(m('D3') + (0, 0, 7, 0, 1)[k % 5] + (12 if k == 30 else 0), .42 * g), 1, np.sin(a) * .85))
    for i in range(6): P.append((i * 8 + 1, bow(m('D2') + (0, 1, 0, -2, 0, 1)[i], 6, 2.5, 1.5, 0, CELLO, 1.1, 1, .7), .5, .6 * (-1) ** i))
    return mix(P, 48, wet=.22, rt=2)
def song():   # both of them, to the end
    beat = .78; o, L = notes(SONG, beat); P = []; chords = ['D2 A2 F3', 'D2 A2 F3', 'Bb1 F2 D3', 'D2 A2 F#3']; line = L / 4
    for v in range(3):
        for t, k, n in o:
            at = v * L + t; 
            if v < 2 or t < L * .5: P.append((at, voice(n, k * .93, 0), .62 if v else .5, -.22))
            if v >= 1: P.append((at + .04, voice(n - (12 if v == 1 else 0) + (3 if v == 2 and n % 12 in (2, 9) else 4 if v == 2 and n % 12 in (5, 0, 10) else 0) * 0, k * .93, 1), .5, .25))
            if v == 2: P.append((at, flaut(n + 12, k, .5, 1.4), .3, .4))
        for i, c in enumerate(chords):
            if v == 0 and i < 2: continue
            for j, n in enumerate(c.split()): P.append((v * L + i * line, bow(m(n) + (0 if v < 2 or j else 0), line * .95, 1.4, 2.6), (.5, .4, .34)[j], (0, -.5, .5)[j]))
    for j, n in enumerate('D2 A2 D3 F#3 A3 D4'.split()): P.append((3 * L, bow(m(n), 7, 1.2, 6), .4, (0, -.5, .5, -.3, .3, 0)[j]))
    P.append((3 * L + 1, voice(m('D4'), 5, 0, 1, 3), .3, -.2)); P.append((3 * L + 1, voice(m('A3'), 5, 1, 1, 3), .28, .2)); return mix(P, 3 * L + 14, wrap=False)
def lufs(x): o = subprocess.run(['ffmpeg', '-hide_banner', '-f', 'f32le', '-ar', '44100', '-ac', '2', '-i', '-', '-af', 'ebur128', '-f', 'null', '-'], input=(x * .2).astype(np.float32).tobytes(), capture_output=True).stderr.decode(); return float(re.findall(r'I:\s+(-?[\d.]+) LUFS', o)[-1]) + 13.98
if __name__ == '__main__':
    for n, f, tg, lp in (('drone', drone, -24, 1), ('pulse', pulse, -23, 1), ('high0', lambda: high_n(0), -25, 1), ('high1', lambda: high_n(1), -25, 1), ('high2', lambda: high_n(2), -24.5, 1), ('high3', lambda: high_n(3), -24, 1), ('table', place_table, -26, 1), ('heron', place_heron, -26, 1), ('rib', place_rib, -26, 1), ('song', song, -19, 0)):
        if len(sys.argv) > 1 and n not in sys.argv[1:]: continue
        y = f(); g = 10 ** ((tg - lufs(y)) / 20); g = min(g, .95 / abs(y).max()); y = y * g; print(n, round(len(y) / SR, 2), 's', round(lufs(y), 1), 'LUFS peak', round(float(abs(y).max()), 2)); z = np.concatenate([y[-int(.1 * SR):], y, y[:int(.5 * SR)]]) if lp else y; save('score_' + n, z.ravel(), 72 if lp else 88, 2, raw=True)

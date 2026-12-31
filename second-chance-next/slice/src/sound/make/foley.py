"""Everything on Ferry Street that is not the band. Made here from noise, sines and struck things; the wood, skin and iron in it are recordings (Swirly Drums, CC0).
Each function gives one take, never the same twice."""
from kit import *
SW = ''
def rec(pat, st=0, pick=None): fs = sorted(glob.glob(SW + pat)); return rs(load(fs[int(rng.integers(len(fs))) if pick is None else pick % len(fs)]), st)
# ---------------------------------------------------------------- feet
def heel(f, d, k): return k * nz(.06, f * .6, f * 2., dec=d)
def grit(secs, n, lo=2500, hi=8000): o = np.zeros(int(secs * SR)); [ring(o, int(abs(N(secs * .3)) * SR), nz(.006, lo * R(.7, 1.3), hi, dec=.0012) * R(.1, .5)) for _ in range(n)]; return o
def splash(d=.2, g=1.): return g * mix(d + .15, (0, .5, nz(d, 2200, 9000, att=.012, dec=d * .28)), (.004, .5, nz(d, 900, 3600, att=.006, dec=d * .18)), *[(.01 + abs(N(.045)), R(.12, .45), bubble(R(650, 2600), R(.004, .012), R(.05, .3))) for _ in range(int(rng.integers(3, 8)))])
def step(s):
    toe = R(.068, .092); body = rec('cajon_kick_vl[25]_rr*_front.wav', R(2, 6)); body = norm(cut(body, .12, .06))
    if s == 'road': L = [(0, .95, heel(420, .012, 1)), (0, .5, lp(body, 420)), (toe, .42, nz(.05, 420, 1700, dec=.011)), (.006, R(.26, .4), splash(.16)), (toe + .015, R(.12, .22), splash(.22)), (0, .22, grit(.12, 7))]
    if s == 'pave': L = [(0, 1, heel(620, .008, 1)), (0, .4, nz(.012, 2400, 7000, dec=.0022)), (0, .4, lp(body, 520)), (toe, .5, nz(.04, 700, 3200, dec=.009)), (toe, .16, grit(.1, 9)), (.01, .1, splash(.09))]
    if s == 'roof': L = [(0, .8, heel(260, .018, 1)), (0, .5, lp(body, 300)), (0, .55, grit(.16, 34, 1400, 6500)), (toe, .5, grit(.12, 26, 1600, 7000)), (toe, .3, nz(.06, 260, 1100, dec=.014)), (.02, .1, splash(.1))]
    if s == 'iron':
        b = rec('cowbell_vl[258]_rr*.wav', R(-17, -14)); L = [(0, .6, heel(900, .006, 1)), (0, .5, lp(norm(cut(b, .5, .3)), 2600)), (0, .3, modes(.6, (233, 412, 811, 1290, 2210), (.16, .11, .07, .05, .03), (1, .7, .5, .4, .2))), (toe, .3, nz(.03, 1200, 5000, dec=.006)), (toe, .16, modes(.4, (412, 1290, 2900), (.08, .05, .02), (1, .5, .3)))]
    if s == 'wood': L = [(0, .7, heel(300, .014, 1)), (0, 1., norm(cut(rec('cajon_kick_vl[58]_rr*_front.wav', R(-3, 1)), .22, .12))), (toe, .4, nz(.05, 400, 1700, dec=.01)), (toe + .03, .12 * (R(0, 1) < .3), nz(.09, 420, 900, att=.03, dec=.03))]
    if s == 'cloth': L = [(0, .9, lp(norm(cut(rec('djembe_vl[36]_rr*.wav', R(-9, -5)), .3, .2)), 700)), (.01, .3, nz(.18, 900, 4200, att=.02, dec=.05)), (.03, .14, splash(.16))]
    # the same shoes where nothing else makes a sound: closer, dryer, the leather and the breath of water under it
    if s == 'hush': L = [(0, .8, heel(380, .013, 1)), (0, .6, lp(body, 460)), (.004, .22, nz(.09, 1600, 5200, att=.012, dec=.022)), (toe, .5, nz(.06, 380, 1500, dec=.014)), (toe - .02, .10, nz(.09, 2400, 6400, att=.03, dec=.022)), (.02, .13, bubble(R(700, 1500), .011)), (toe + .04, .1, bubble(R(900, 2100), .009)), (0, .10, grit(.12, 6))]
    a = mix(.42, *L); return norm(cut(a, .42, .1), .8)
def scrape(): d = R(.34, .46); a = bp(rec('stir_dl4_rr[234].wav')[int(R(.2, 3) * SR):][:int(d * SR)], 500, 5200); a = norm(a) * np.sin(np.linspace(0, np.pi, len(a))) ** .7; return norm(cut(mix(d + .12, (0, .7, a), (0, .5, nz(d, 380, 1500, att=.08, dec=.16)), (.03, .3, grit(d, 40, 1500, 6000)), (d * .8, .35, heel(320, .012, 1))), d + .12, .06), .7)
def rung(): return norm(cut(mix(.5, (0, .5, nz(.03, 500, 2400, dec=.007)), (0, .45, lp(norm(cut(rec('cowbell_vl[25]_rr*.wav', R(-13, -9)), .45, .3)), 3200)), (0, .4, modes(.5, (318, 640, 1105, 1890), (.13, .09, .05, .03), (1, .6, .45, .2))), (R(.05, .08), .28, nz(.04, 300, 1200, dec=.01))), .5, .15), .7)
def land(hard): return norm(cut(mix(.8, (0, 1, drive(norm(cut(rec('tom_floor_vl12_rr*.wav', -5 if hard else -2), .4, .3)), 2.4)), (0, .7, heel(300, .02, 1)), (.012, .5, heel(420, .014, 1)), (.01, .45, splash(.26)), (.05, .3, cloth(.3)), (.09, .3 * hard, heel(700, .01, 1))), .8, .3), .9)
def skid(): return norm(cut(mix(.4, (0, .8, nz(.24, 700, 3800, att=.02, dec=.07)), (0, .4, grit(.2, 50, 1400, 7000)), (.02, .4, splash(.2)), (.16, .5, heel(380, .012, 1))), .4, .1), .7)
# ---------------------------------------------------------------- cloth, hands, small things
def cloth(d=.26, lo=500, hi=3600): n = int(d * SR); x = nz(d, lo, hi, att=d * .25, dec=d); w = np.abs(np.interp(np.arange(n), np.linspace(0, n, 14), rng.random(14))) ** 1.6; return norm(x * w * np.sin(np.linspace(0, np.pi, n)))
def grab(): return norm(cut(mix(.4, (0, .8, cloth(.2, 400, 2600)), (0, .8, lp(norm(cut(rec('djembe_vl[69]_rr*.wav', -7), .2, .14)), 900)), (.09, .4, cloth(.24))), .4, .1), .8)
def swish(a=1.): d = R(.2, .27); n = int(d * SR); x = rng.standard_normal(n + 4000); t = np.linspace(0, 1, n); lo, hi = bp(x, 300, 900)[4000:], bp(x, 1100, 3200)[4000:]; e = np.exp(-((t - .55) / .17) ** 2); return norm(cut(mix(d + .05, (0, 1, lo / rms(lo) * e), (0, .7 * a, hi / rms(hi) * e ** 2), (.02, .5, cloth(d * .9) * 2)), d + .05, .04), .6)
def past(): d = .34; n = int(d * SR); x = rng.standard_normal(n + 4000); t = np.linspace(0, 1, n); a = bp(x, 900, 5200)[4000:]; b = bp(x, 200, 700)[4000:]; return norm(a / rms(a) * np.exp(-((t - .4) / .1) ** 2) + b / rms(b) * np.exp(-((t - .46) / .16) ** 2) * .8 + np.pad(cloth(.3, 1500, 7000), (0, n))[:n] * 2, .8)
def tear(): d = .3; o = np.zeros(int((d + .1) * SR)); [ring(o, int((k / 60 * d + abs(N(.002))) * SR), nz(.012, 1400, 7000, dec=.0025) * R(.2, 1)) for k in range(60)]; return norm(cut(mix(.42, (0, .8, o), (0, .5, cloth(.3))), .42, .08), .7)
def paper(): d = R(.16, .3); o = np.zeros(int((d + .1) * SR)); [ring(o, int(R(0, d) * SR), nz(.01, 1800, 9000, dec=.002) * R(.05, 1) ** 2) for _ in range(34)]; return norm(cut(mix(d + .1, (0, .8, o), (0, .3, nz(d, 1500, 6000, att=.04, dec=d * .5))), d + .1, .05), .5)
def coin(): return norm(cut(mix(.5, (0, .5, modes(.5, (2380, 5120, 7900), (.09, .05, .02), (1, .7, .3))), (0, .5, nz(.01, 2500, 8000, dec=.002)), (.1, .3, modes(.3, (2380, 5120), (.05, .03), (1, .5)))), .5, .2), .4)
# ---------------------------------------------------------------- blows. The weight is driven until it grows a middle, because a phone has no bottom
def weight(d, hi, lo, dec, k=5):
    x = drive(tone(d, hi * R(.93, 1.07), lo, dec, fall=.024) + .3 * nz(d, 90, 620, dec=dec * .7), k * 1.6); mid = bp(drive(x + .35, 3), 170, 900); return norm(.62 * lp(x, 170) + 1.15 * mid / (np.abs(mid).max() + 1e-9)) * np.linspace(1, 0, int(d * SR))
def blow(kind):
    K = dict(jab=(.6, .9, .55, .32, 0, 0), heavy=(.75, 1., .8, .7, .15, 0), counter=(.8, 1., 1.05, 1.25, .75, 1), dull=(.12, .75, 1., .9, 0, 0), struck=(.25, .7, 1.1, 1.1, 0, .4), elbow=(.35, .6, .9, .7, .2, 0))[kind]; snap, slap, meat, thump, crack, tail = K
    skin = norm(cut(rec('djembe_vl12_rr*.wav', R(-10, -7)), .3, .2)); side = norm(cut(rec('snare_dig_vl6_rr*_top.wav', R(-8, -5)), .22, .12))
    L = [(0, .75 * snap, nz(.014, 2400, 9000, dec=.0035)), (abs(N(.0015)), 1.25 * slap, nz(.1, 620 * R(.88, 1.12), 2300 * R(.88, 1.12), dec=.022)), (.002, .75 * meat, drive(nz(.13, 340 * R(.9, 1.1), 980, dec=.034), 3)), (.002, .45 * meat, skin), (.001, .5 * slap, lp(side, 3800)),
         (.002, .62 * thump, weight(.34, 190, 62, .07)), (.045 + abs(N(.01)), .1, cloth(.18))]
    if crack: L += [(.001, crack * .8, nz(.022, 1100, 5200, dec=.0045)), (.011, crack * .55, nz(.03, 800, 3400, dec=.006)), (.0, crack * .5, norm(cut(rec('snare_edge_vl8_rr*_top.wav', -6), .12, .08)))]
    if tail: L += [(.0, .42 * tail, weight(.9, 120, 46, .16, 6))]
    a = mix(1. if tail else .5, *L); a = lp(a, 1700) * 1.5 if kind == 'struck' else lp(a, 2200) if kind == 'dull' else a; return norm(cut(drive(norm(a), 1.9), len(a) / SR, .15), .95)
def block(): return norm(cut(mix(.3, (0, .9, lp(norm(cut(rec('djembe_vl[69]_rr*.wav', R(-6, -3)), .2, .14)), 1300)), (0, .7, nz(.07, 320, 1200, dec=.018)), (.004, .35, weight(.2, 170, 90, .04, 3)), (.02, .35, cloth(.16))), .3, .1), .8)
def wall(): return norm(cut(mix(1.1, (0, .9, weight(.5, 150, 48, .13, 5)), (0, .8, norm(cut(rec('tom_floor_vl12_rr*.wav', -7), .8, .5))), (0, .5, nz(.09, 420, 1700, dec=.02)), (.035, .5, nz(.12, 300, 1300, dec=.03)), (.05, .4, grit(.5, 46, 1200, 6000)), (.08, .3, cloth(.3))), 1.1, .4), .95)
def crates():
    L = [(0, .9, norm(cut(rec('cajon_kick_vl11_rr*_front.wav', -4), .4, .2)))]
    for _ in range(9): t = abs(N(.13)); L += [(t, R(.25, .8), modes(.16, (R(280, 700), R(800, 1500), R(1700, 2900)), (.03, .018, .008), (1, .6, .4))), (t, R(.2, .7), nz(.02, 900, 6000, dec=.003))]
    return norm(cut(mix(.9, *L, (.2, .4, norm(cut(rec('cajon_kick_vl5_rr*_front.wav', 2), .3, .2)))), .9, .3), .9)
def glass(big=1):
    L = [(0, .8, nz(.03, 2800, 12000, dec=.005))]
    for _ in range(34 if big else 12): f = R(2300, 8200); t = abs(N(.09)) + (R(.1, .7) if R(0, 1) < .35 else 0); L.append((t, R(.04, .4) * (1 - t * .7), modes(.3, (f, f * 1.47, f * 2.13), (R(.01, .06), .02, .01), (1, .6, .3))))
    L.append((0, .5, modes(.2, (1150, 1980, 3300), (.03, .03, .02), (1, .8, .5)))); return norm(cut(mix(1., *L), 1., .3), .8)
def filament(): return norm(cut(mix(.9, (0, .6, nz(.02, 3000, 10000, dec=.003)), (.0, .5, modes(.9, (2093, 3322, 5210), (.22, .12, .05), (1, .5, .3))), (.03, .2, nz(.3, 4000, 9000, dec=.05)), (0, .3, tone(.2, 120, 60, .05))), .9, .3), .5)
def bottle(): return norm(cut(mix(.4, (0, .8, modes(.4, (1180, 2240, 3890), (.05, .035, .02), (1, .5, .4))), (0, .4, nz(.02, 1500, 6000, dec=.004)), (.07, .3, modes(.3, (1180, 2240), (.04, .02), (1, .4)))), .4, .15), .5)
def match(): d = .7; n = int(d * SR); x = bp(rng.standard_normal(n + 3000), 1800, 9000)[3000:]; t = np.arange(n) / SR; e = np.exp(-((t - .05) / .035) ** 2) + 1.3 * np.exp(-((t - .15) / .03) ** 2) + .35 * np.clip((t - .13) / .02, 0, 1) * np.exp(-(t - .13).clip(0) / .2); return norm(cut(x / rms(x) * e * (1 + .5 * rng.standard_normal(n)), d, .2), .6)
def fall(): return norm(cut(mix(1., (0, .7, cloth(.24)), (.12, 1, weight(.4, 140, 52, .11, 4)), (.12, .8, norm(cut(rec('tom_floor_vl9_rr*.wav', -6), .6, .4))), (.13, .55, splash(.34)), (.2, .45, block()), (.3, .3, cloth(.3))), 1., .3), .9)
def hat(): return norm(cut(mix(.3, (0, .8, lp(norm(cut(rec('djembe_vl3_rr*.wav', -3), .12, .08)), 900)), (.03, .3, splash(.1)), (.09, .3, lp(nz(.05, 300, 900, dec=.012), 900))), .3, .1), .4)
def windup(): d = .42; n = int(d * SR); x = rng.standard_normal(n + 4000); t = np.linspace(0, 1, n); a = bp(x, 260, 900)[4000:]; b = bp(x, 900, 2400)[4000:]; return norm(cut(a / rms(a) * t ** 1.6 * .8 + b / rms(b) * t ** 2.6 * .5 + np.pad(cloth(.36, 350, 2600), (0, n))[:n] * 1.6 + np.pad(scrape()[: int(.3 * SR)], (0, n))[:n] * .8, d, .05), .6)
# ---------------------------------------------------------------- the shot, doors, lamps, paper, the handset
def shot(n):
    crack = drive(nz(.05, 700, 9000, att=.0002, dec=.009), 3); L = [(0, 1.3, crack), (0, .8, weight(.6, 210, 48, .1, 8)), (.001, 1.2, drive(nz(.3, 260, 1900, dec=.05), 3)), (.004, .6, drive(nz(.2, 900, 4200, dec=.03), 2))]
    for d, g in ((.031, .5), (.058, .42), (.083, .34), (.121, .28), (.19, .2), (.27, .15), (.41, .1)): L.append((d * R(.97, 1.03), g, lp(nz(.2, 240, 3000 - d * 4500, dec=.05 + d * .12), 3200 - d * 4000)))
    L.append((.05, .3, lp(nz(2.2, 90, 1500, att=.05, dec=.42), 1100))); return norm(cut(drive(norm(mix(2.3, *L)), 2.6), 2.3, .8), .98)
def bolt(): return norm(cut(mix(.6, (0, .5, scrape()[: int(.14 * SR)]), (0, .3, modes(.3, (610, 1420, 2730), (.05, .03, .02), (1, .7, .5))), (.13, 1, modes(.4, (290, 740, 1530, 2850), (.09, .06, .035, .02), (1, .8, .6, .3))), (.13, .8, nz(.03, 600, 3800, dec=.006)), (.13, .5, norm(cut(rec('cajon_kick_vl5_rr*_front.wav', -2), .2, .1)))), .6, .25), .7)
def latch(): return norm(cut(mix(.4, (0, .6, nz(.012, 1400, 6000, dec=.0025)), (0, .4, modes(.2, (880, 1910), (.02, .015), (1, .6))), (.085, .9, nz(.02, 700, 3800, dec=.005)), (.085, .5, modes(.25, (520, 1310), (.03, .02), (1, .6))), (.085, .6, norm(cut(rec('cajon_kick_vl2_rr*_front.wav', 1), .16, .1)))), .4, .15), .6)
def door(): return norm(cut(mix(.9, (0, .35, nz(.5, 380, 1100, att=.12, dec=.2) * (1 + .7 * np.sin(2 * np.pi * 31 * T(.5) ** .9))), (.42, .9, norm(cut(rec('cajon_kick_vl8_rr*_front.wav', -5), .4, .2))), (.43, .6, latch())), .9, .25), .7)
def click(f=1900): return norm(cut(mix(.12, (0, 1, nz(.006, f, f * 3, dec=.0013)), (.012, .5, nz(.006, f * .7, f * 2, dec=.0016)), (0, .3, modes(.08, (f * .6,), (.01,), (1,)))), .12, .05), .5)
def ham(): d = .3; n = int(d * SR); x = bp(rng.standard_normal(n + 2000), 500, 2800)[2000:]; return norm(mix(d, (0, .7, click(1500)), (.01, .25, x / rms(x) * .3 * env(n, .005, .09))), .5)
def stamp(): return norm(cut(mix(.9, (0, 1, norm(cut(rec('cajon_kick_vl11_rr*_front.wav', -7), .5, .3))), (0, .7, weight(.5, 130, 55, .11, 4)), (0, .4, nz(.03, 600, 3000, dec=.006)), (.16, .22, paper())), .9, .4), .9)
def nib(): d = R(.05, .13); o = np.zeros(int((d + .03) * SR)); [ring(o, int(k / 240 * SR + abs(N(.0006)) * SR), nz(.004, 2600, 8000, dec=.0008) * R(.3, 1)) for k in range(int(d * 240))]; e = np.sin(np.linspace(0, np.pi, len(o))) ** .6; return norm(cut(mix(d + .05, (0, .8, o * e), (0, .35, bp(o * e, 700, 1600) * 2), (0, .3, nz(.006, 1500, 5000, dec=.001))), d + .05, .02), .5)
def chalk(): d = R(.09, .2); o = np.zeros(int((d + .03) * SR)); [ring(o, int(k / 170 * SR + abs(N(.0012)) * SR), nz(.006, 1500, 6500, dec=.0012) * R(.2, 1)) for k in range(int(d * 170))]; return norm(cut(mix(d + .06, (0, 1, o), (0, .7, lp(nz(.02, 400, 1700, dec=.005), 2000)), (0, .5, norm(cut(rec('cajon_kick_vl2_rr*_front.wav', 9), .08, .05)))), d + .06, .03), .6)
# ---------------------------------------------------------------- that minute
def hung():
    """a drop that was hanging, and you walked through it"""
    f = R(1900, 4300); return norm(cut(mix(.5, (0, .8, modes(.5, (f, f * 1.504, f * 2.76), (R(.05, .13), .05, .02), (1, .35, .15))), (0, .3, bubble(f * .5, .008))), .5, .2), .3)
def plip(): f = R(700, 2500); return norm(mix(.14, (0, .5, nz(.008, 2500, 9000, dec=.0014)), (.003, 1, bubble(f, R(.006, .016), R(.05, .35)))), .5)
def lids(): return norm(cut(mix(.16, (0, .7, lp(norm(cut(rec('djembe_vl3_rr*.wav', -5), .12, .08)), 500)), (.0, .2, nz(.04, 500, 1500, att=.01, dec=.01))), .16, .06), .4)
def down():
    """the rain that was hanging falls, all of it at once"""
    d = 1.7; o = np.zeros(int(d * SR)); n = 2600
    for _ in range(n): t = abs(N(.16)) + .05 + (R(0, 1.2) if R(0, 1) < .25 else 0); ring(o, int(min(t, d - .05) * SR), nz(.008, R(900, 3000), R(4000, 11000), dec=.0015) * R(.05, .5))
    return norm(cut(mix(d, (0, 1, norm(o)), (.03, .5, nz(1.4, 300, 2600, att=.05, dec=.2)), (.04, .5, weight(.6, 90, 45, .14, 3))), d, .5), .85)
def snuff():
    """an account goes out: a wick between two wet fingers, and the room it was holding up"""
    return norm(cut(mix(1.5, (0, .5, nz(.05, 2500, 9000, dec=.01)), (.012, .5, nz(.5, 3200, 9500, att=.004, dec=.075)), (.05, .55, tone(1.4, 196, 98, .34, fall=.35, att=.03)), (.05, .25, tone(1.2, 393, 190, .2, fall=.3, att=.03)), (0, .5, lids())), 1.5, .6), .7)
def lit():
    """an answer becomes a light: a big bulb, a long way up a wire"""
    n = int(1.8 * SR); t = T(1.8); hum = sum(np.sin(2 * np.pi * 98 * k * t + k) / k ** 1.3 for k in (1, 2, 3, 4, 6)); e = np.clip(t / .5, 0, 1) ** 2 * np.exp(-(t - .5).clip(0) / .5); return norm(cut(mix(1.8, (0, .6, click(1200)), (.02, .35, hum * e), (.25, .2, modes(1.5, (1568, 2349, 3136), (.5, .4, .25), (1, .7, .4)) * np.clip(T(1.5) / .2, 0, 1)), (0, .3, lp(norm(cut(rec('cajon_kick_vl2_rr*_front.wav', -6), .3, .2)), 500))), 1.8, .6), .6)
def dip(way): n = int(1.3 * SR); t = T(1.3); f = 74 * (1 - .45 * (t / 1.3)) if way else 40 * (1 + .8 * (t / 1.3)); x = drive(np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * np.clip(t / 1.25, 0, 1)) ** 1.4 + .3, 4); x = .6 * lp(hp(x, 30), 160) + 1.4 * bp(x, 160, 700); a = bp(rng.standard_normal(n + 3000), 160, 700)[3000:]; return norm(cut(x * .8 + a / rms(a) * .1 * np.sin(np.pi * t / 1.3) ** 2, 1.3, .3), .8)
def title(): return norm(cut(mix(3.2, (0, 1, norm(cut(rec('tom_floor_vl12_rr*.wav', -9), 2.4, 1.5))), (0, .7, weight(1.6, 98, 33, .42, 4)), (.02, .10, lp(nz(2.6, 300, 1900, att=.3, dec=.5), 1500))), 3.2, 1.), .9)
# ---------------------------------------------------------------- what the witnesses heard
def hears(which):
    def feet(k, fade=1): return [(t0 + dt, g * fade ** i, a) for i, t0 in enumerate([1.18 * j for j in range(k)]) for dt, g, a in ((0, .8, step('road')), (.5, .55, scrape()))]
    if which == 'own_1':  # Nell, small, in the handset. The rhythm of five words, and no words
        t = T(2.0); f0 = 232 + 26 * np.sin(t * 4.1) - 20 * t; ph = np.cumsum(f0) / SR; src = sg.sawtooth(2 * np.pi * ph, .2) + .1 * rng.standard_normal(len(t)); o = np.zeros(len(t))
        for a, d, f1, f2, g in ((.05, .13, 700, 1700, .8), (.2, .1, 500, 1500, .5), (.32, .3, 480, 900, 1), (.66, .26, 520, 1850, .9)): e = np.exp(-((t - a - d / 2) / (d * .42)) ** 4); o += g * e * (bp(src, f1 * .85, f1 * 1.15, 1) + .7 * bp(src, f2 * .9, f2 * 1.1, 1))
        a = bp(o / rms(o) * .2, 480, 2500) + bp(rng.standard_normal(len(t)), 700, 2600) * .012; return norm(cut(mix(1.6, (0, .5, click(1500)), (.05, 1, a[: int(1.2 * SR)]), (1.25, .5, ham())), 1.6, .1), .5)
    if which == 'own_2': return norm(cut(mix(2.5, *[(k * .275 + N(.008), .8 * (1 - .02 * k), step('road')) for k in range(8)], *[(.32 + k * .19, .28 * (1 - .13 * k), laugh(k)) for k in range(5)]), 2.4, .1), .8)
    if which == 'own_3': return norm(cut(mix(2.8, *feet(2)), 2.8, .3), .6)
    if which == 'otis_1': return norm(cut(mix(2.6, *[(k * .32 + N(.01), .8 if k % 2 == 0 else .55, squeak(k % 2)) for k in range(7)]), 2.6, .2), .35)
    if which == 'otis_2':
        o = []
        for k in range(6): o.append((k * .46 + N(.02), R(.75, 1), mix(.7, (0, .7, modes(.7, (892, 1790, 2985), (.2, .1, .04), (1, .25, .1), jit=.0006)), (0, .4, bubble(1200, .008)), (0, .3, nz(.006, 2500, 8000, dec=.0012)))))
        return norm(cut(mix(3.1, *o), 3.1, .4), .5)
    if which == 'otis_3': return norm(cut(mix(3.8, *feet(3, .8)[:5]), 3.8, .4), .55)
    if which == 'iggy_1': return norm(cut(tin(2.6, 95) * np.clip(T(2.6) / .15, 0, 1), 2.6, .35), .95)
    if which == 'iggy_2':
        n = int(4.2 * SR); t = T(4.2); x = rng.standard_normal(n + 3000); i, o = bp(x, 700, 2000)[3000:], bp(x, 300, 1200)[3000:]; g = lambda c, w: np.exp(-((t - c) / w) ** 2)
        return norm(cut(i / rms(i) * (g(.5, .3) + g(2.6, .32)) * .5 + o / rms(o) * (g(1.4, .34) + g(3.5, .36)) * .75 + np.pad(cloth(.5, 300, 1500), (int(1.9 * SR), n))[:n] * .4, 4.2, .3), .45)
    if which == 'iggy_3':
        L = []
        for k, t in enumerate((0, .44, .92)): L += [(t, .9, lp(weight(.6, 130, 50, .13, 5), 420)), (t, .7, bp(shot(k), 120, 700)), (t + .02, .22, modes(.6, (182, 311, 520), (.15, .1, .06), (1, .7, .4)))]
        return norm(cut(mix(2.6, *L), 2.6, .7), .85)
def laugh(k): d = .13; t = T(d); f = 158 - 9 * k; s = sg.sawtooth(2 * np.pi * f * t * (1 - .1 * t / d), .25) + .35 * rng.standard_normal(len(t)); return norm(bp(s, 500, 780, 1) + .5 * bp(s, 1050, 1500, 1)) * np.sin(np.pi * t / d) ** .7
def buckle(): return norm(cut(mix(.16, (0, .8, nz(.008, 1900, 7000, dec=.0016)), (0, .4, modes(.1, (R(1300, 1700), R(2900, 3600)), (.012, .007), (1, .5))), (R(.04, .07), .6, nz(.01, 1200, 5000, dec=.002)), (0, .25, cloth(.1))), .16, .05), .5)
def rummage(): return norm(cut(mix(.5, (0, .8, cloth(.34, 300, 2400)), (R(.05, .2), .5, paper()), (R(.1, .3), .4, buckle())), .5, .15), .5)
def squeak(up): d = .19; t = T(d); f = (1250 + 500 * t / d) if up else (1620 - 420 * t / d); s = np.sin(2 * np.pi * np.cumsum(f * (1 + .012 * np.sin(2 * np.pi * 95 * t))) / SR); return norm((s + .4 * np.sin(2 * np.pi * np.cumsum(f * 2.01) / SR)) * np.sin(np.pi * t / d) ** .8 + nz(d, 2000, 6000, att=.03, dec=.05) * .25)
# ---------------------------------------------------------------- things that go on. Each joins its own beginning
def grains(secs, per, make, pw=2.5, lo=.1):
    o = np.zeros(int(secs * SR)); G = [make() for _ in range(48)]
    for _ in range(int(secs * per)): ring(o, int(R(0, secs) * SR), G[int(rng.integers(48))] * R(lo, 1) ** pw)
    return o
def rain_road(secs):
    """wide. Near drops on standing water, further ones on stone, and the whole city behind them"""
    ch = []
    for s in (0, 1):
        far = loopnoise(secs, band(700, 5200, 1)) * .030 * slow(secs, 9) ** .4; low = loopnoise(secs, band(110, 420, 1)) * .011
        ch.append(far + low + grains(secs, 420, lambda: nz(.007, R(1500, 4200), R(5000, 11000), dec=R(.0007, .002))) * .30 + grains(secs, 46, plip) * .22 + grains(secs, 60, lambda: nz(.03, R(350, 900), R(1200, 2600), dec=.005)) * .16)
    return np.stack(ch, 1)
def tin(secs, per): return norm(grains(secs, per, lambda: mix(.22, (0, .5, nz(.006, 1800, 8000, dec=.0012)), (0, .8, modes(.22, (R(430, 520), R(1040, 1240), R(1690, 1910), R(2500, 2900), R(3700, 4300)), (.05, .035, .026, .016, .01), (.8, 1, .8, .5, .3), jit=.02))), 1.8, .15), .5)
def rain_tin(secs): return tin(secs, 130) * .8 + loopnoise(secs, band(900, 3000, 1)) * .012
def rain_canvas(secs): return grains(secs, 190, lambda: lp(mix(.09, (0, 1, tone(.09, R(260, 420), R(140, 220), .011)), (0, .5, nz(.02, 350, 1400, dec=.004))), 1300), 1.8, .12) * .22 + loopnoise(secs, band(180, 900, 1)) * .012
def rain_coat(secs): return grains(secs, 60, lambda: mix(.07, (0, .8, nz(.02, 700, 2600, dec=.0032)), (0, .6, tone(.05, R(420, 700), R(260, 380), .007))), 2.2, .1) * .2 + grains(secs, 13, lambda: mix(.09, (0, 1, tone(.09, R(330, 480), R(190, 260), .014)), (0, .5, nz(.012, 900, 3500, dec=.002))), 1.5, .2) * .16
def gutter(secs): return (grains(secs, 210, lambda: bubble(R(380, 1700), R(.005, .02), R(.05, .5)), 2.4, .08) * .16 + loopnoise(secs, band(500, 2600, 1)) * .010) * slow(secs, 12)
def river(secs): return loopnoise(secs, band(70, 300, 1)) * .05 * slow(secs, 4) + grains(secs, 7, lambda: mix(.5, (0, 1, lp(nz(.5, 200, 900, att=.12, dec=.1), 800)), (.1, .4, bubble(R(240, 520), .03, .3)))) * .25
def neon(secs):
    t = np.arange(int(secs * SR)) / SR; a = sum(np.sin(2 * np.pi * 120 * k * t + k * k) / k ** 1.15 for k in range(1, 9)); pulse = np.clip(np.sin(2 * np.pi * 120 * t), 0, 1) ** 6; fz = loopnoise(secs, band(2600, 7500, 1)) * pulse; o = a * .07 + fz * .05
    for _ in range(7): i = R(0, secs); ring(o, int(i * SR), nz(.05, 1800, 9000, dec=.006) * R(.1, .35)); 
    return o
def kitchen(secs):
    """behind Otis: the stove, a pot that is nearly boiling, and a clock"""
    o = loopnoise(secs, band(90, 380, 1)) * .035 * slow(secs, 7) + grains(secs, 24, lambda: bubble(R(190, 520), R(.012, .03), R(.1, .4)), 1.7, .1) * .16 + loopnoise(secs, band(2500, 6000, 1)) * .0035
    for k in range(int(secs)): ring(o, int((k + (.012 if k % 2 else 0)) * SR), nz(.012, 1500 if k % 2 else 1900, 5200, dec=.0018) * .1 + np.pad(modes(.012, (980,), (.004,), (.06,)), (0, 0)))
    return o
def hiss(secs): return loopnoise(secs, band(700, 2600, 2)) * .03 * slow(secs, 14) + grains(secs, 5, lambda: nz(.004, 900, 3200, dec=.0008)) * .12
def far(secs):
    """the rest of the city: nothing you could name"""
    return np.stack([loopnoise(secs, band(38, 150, 1)) * .05 * slow(secs, 5) + loopnoise(secs, band(250, 700, 2)) * .0045 * slow(secs, 3) for _ in (0, 1)], 1)

"""Makes everything in assets/sound from recordings anybody may use, and from nothing.
     python3 -I make.py <folder with VSCO-2-CE, karoryfer.meatbass, virtuosity_drums> <folder with the swirly drums, flat> [only foley.mp3 ...]
   (run it from this folder; needs numpy, scipy and ffmpeg). The recordings are not in the repository: slice/CREDITS.md says where each came from.
   Many short sounds are packed one after another into a few mp3 files, with bank.json saying where each begins. Every file begins with one click: browsers do not
   agree how much silence an mp3 has at its front, so the game finds the click and counts from there."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import json, wave
import foley as F
from kit import *
import kit
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../../assets/sound'); LEAD, GAP, OVER = .3, .07, .2
class Atlas:
    def __init__(s, name, ch=1, rate='88k'): s.name, s.ch, s.rate, s.parts, s.t, s.index = name, ch, rate, [], int(LEAD * SR), {}; c = np.zeros((s.t, ch)); c[int(.05 * SR): int(.05 * SR) + 3] = .9; s.parts.append(c)
    def add(s, name, a, extra=None, loop=False):
        a = a if a.ndim == 2 else a[:, None]; a = np.repeat(a, s.ch, 1) if a.shape[1] < s.ch else a; n = len(a)
        if loop: k = int(OVER * SR); a = np.concatenate([a[-k:], a, a[:k]]); at = s.t + k
        else: at = s.t
        s.index.setdefault(name, []).append([round(at / SR, 5), round(n / SR, 5)] + (extra or [])); s.parts += [a, np.zeros((int(GAP * SR), s.ch))]; s.t += len(a) + int(GAP * SR)
    def save(s):
        a = np.concatenate(s.parts); p = np.abs(a).max(); assert p < 1.001, (s.name, p); w = '/tmp/_scn_%d.wav' % os.getpid()
        with wave.open(w, 'wb') as f: f.setnchannels(s.ch); f.setsampwidth(2); f.setframerate(SR); f.writeframes((np.clip(a, -1, 1) * 32767).astype('<i2').tobytes())
        out = os.path.join(OUT, s.name); subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', w, '-c:a', 'libmp3lame', '-b:a', s.rate, '-map_metadata', '-1', '-id3v2_version', '0', out], check=True); os.unlink(w); print('%-10s %6.1f s  %.2f MB  %d sounds' % (s.name, s.t / SR, os.path.getsize(out) / 1e6, sum(map(len, s.index.values()))))
NOTE = dict(C=0, D=2, E=4, F=5, G=7, A=9, B=11)
def midi(s): m = re.match(r'([A-Ga-g])(b|#?)(-?\d)', s); return NOTE[m[1].upper()] + {'#': 1, 'b': -1, '': 0}[m[2]] + 12 * (int(m[3]) + 1)
def loud(a, target, d=.5): a = norm(a, 1); k = target / rms(a[: int(d * SR)]); return a * min(k, .92)
def even(a, m):
    """a harmon mute eats the bottom of the high notes and the top of the low ones. Half of that is put back, so that a tune is one man all the way up"""
    f0 = 440 * 2 ** ((m - 69) / 12); X = np.fft.rfft(a); f = np.fft.rfftfreq(len(a), 1 / SR); n = np.round(f / f0); near = np.abs(f - n * f0) < .06 * f0; E = [np.sqrt((np.abs(X[near & (n == k)]) ** 2).sum()) + 1e-9 for k in range(1, 14)]; top = max(E); want = [1, .62, .5, .55, .5, .42, .34, .3, .26, .2, .16, .13, .1]; g = [float(np.clip((top * w / e) ** .6, .5, 5)) for w, e in zip(want, E)]
    return np.fft.irfft(X * np.interp(f / f0, np.arange(14), [g[0]] + g), len(a))
def prompt(a, k=.4): e = np.abs(sg.hilbert(a)); e = lp(e, 30); i = np.nonzero(e > k * np.median(e[: 2 * SR]))[0][0]; a = a[max(0, i - 300):].copy(); a[:300] *= np.linspace(0, 1, 300); return a
def instruments(S, SW):
    low, high = Atlas('low.mp3'), Atlas('high.mp3', rate='96k'); V = S + '/VSCO-2-CE/'
    # upright bass. A little of its own growl is brought up, because a phone plays nothing under 200
    for n, m in (('c1', 24), ('eb1', 27), ('gb1', 30), ('a1', 33), ('c2', 36), ('eb2', 39), ('gb2', 42), ('a2', 45), ('c3', 48), ('eb3', 51), ('gb3', 54)):
        for tag, vl, rrs, d in (('bass', 3, (1, 2), 2.3), ('bass_hard', 4, (1,), 1.2)):
            for r in rrs: a = load(S + '/karoryfer.meatbass/Samples/pizz/%s_vl%d_rr%d.wav' % (n, vl, r)); a = a + 1.5 * bp(drive(norm(bp(a, 45, 700)) + .25, 5), 190, 1500) * np.abs(a).max() * np.exp(-np.arange(len(a)) / SR / .9); low.add(tag, cut(loud(a, .2), d, .5), [m])
    # brushes on a snare: the stir as it was played, to be cut into strokes; the taps; the foot on the hi-hat; a kick nobody should notice; the floor tom
    k = lambda p, r=0: sorted(glob.glob(SW + p))[r]
    for r in (1,): a = load(k('stir_dl2_rr%d.wav' % r)); low.add('stir', norm(hp(a[int(.4 * SR):], 160), .8)[: int(6.5 * SR)])
    low.add('stir_hard', norm(hp(load(k('stir_dl4_rr2.wav'))[int(.4 * SR):], 160), .8)[: int(4 * SR)])
    for tag, v, rs_ in (('tap', 5, (1, 2, 3)), ('slap', 8, (1, 2, 3))):
        for r in rs_: a = load(k('snare_hit_vl%d_rr%d_top.wav' % (v, r))); b = load(k('snare_hit_vl%d_rr%d_btm.wav' % (v, r))); n = min(len(a), len(b)); low.add(tag, cut(norm(norm(a[:n]) + .6 * norm(b[:n]), .85), .5, .3))
    for r in (1, 2): low.add('rim', cut(norm(load(k('snare_edge_vl8_rr%d_top.wav' % r)), .8), .4, .2))
    for r in (1, 2, 3): low.add('foot', cut(norm(load(k('hh_foot_vl4_rr%d.wav' % r)), .7), .4, .25))
    for v, tag in ((5, 'ride'), (9, 'ride_hard')):
        for r in (1, 2, 3): low.add(tag, cut(norm(load(k('ride_vl%d_rr%d.wav' % (v, r))), .7), 2.2, 1.6))
    for r in (1, 2): low.add('kick', cut(norm(lp(load(sorted(glob.glob(S + '/virtuosity_drums/Samples/oh/kick/*'))[r]), 1800), .8), .5, .3))
    for r in (1, 2): low.add('tom', cut(norm(load(k('tom_floor_vl6_rr%d.wav' % r)), .85), 1.1, .7))
    for r in (1, 2): low.add('tom_hard', cut(norm(load(k('tom_floor_vl12_rr%d.wav' % r)), .9), 1.2, .8))
    low.add('crash', cut(norm(load(k('crash_vl7_rr1.wav')), .7), 3., 2.4)); low.add('flutter', cut(norm(load(k('flutter_rr1.wav')), .7), 2.5, .5))
    # an upright piano: quiet all the way up, and played properly from the left hand to the top of the tune
    for n in ('C2', 'G2', 'C3', 'G3', 'C4', 'G4', 'C5', 'G5', 'C6'): high.add('piano', cut(loud(load(V + 'Keys/Upright_Nr1/UR1_%s_pp_RR1.wav' % n), .16, .8), 3.6 if n[1] < '5' else 2.6, 1.6), [midi(n)])
    for n in ('C2', 'G2', 'C3', 'G3', 'C4', 'G4', 'C5', 'G5'): high.add('piano_hard', cut(loud(load(V + 'Keys/Upright_Nr1/UR1_%s_f_RR1.wav' % n), .2, .5), 2.2, 1.2), [midi(n)])
    # a trumpet with a harmon mute in it, and a clarinet
    for v, tag, d in ((1, 'horn', 3.6), (3, 'horn_hard', 3.)):
        for n in ('A#2', 'D#3', 'G#3', 'A#3', 'D4', 'F4', 'A4'): p = V + 'Brass/Trumpet/harmonM-sus/Sum_SHTrumpet_harmonM-sus_%s_v%d_rr1.wav' % (n, v); a = even(load(p, 1), midi(n) + 12); high.add(tag, cut(loud(hp(a, 110), .17, 3), d, .25), [midi(n) + 12])
    for n in ('A#2', 'D3', 'F3', 'A#3', 'D4', 'F4', 'A#4'): high.add('clar', cut(loud(hp(prompt(load(V + 'Woodwinds/Clarinet/susLong/DCClar_susLong_%s_v%d_rr1_sum.wav' % (n, 1 if n != 'D4' else 2))), 90), .17, 3), 3., .25), [midi(n) + 12])
    return low, high
def feet(A):
    F.seed_(11)
    for s, n in (('road', 9), ('pave', 7), ('roof', 7), ('iron', 6), ('wood', 6), ('cloth', 3), ('hush', 9)): [A.add('step.' + s, F.step(s)) for _ in range(n)]
    for name, f, n in (('scrape', F.scrape, 4), ('rung', F.rung, 5), ('land', lambda: F.land(0), 3), ('land.hard', lambda: F.land(1), 2), ('skid', F.skid, 3), ('cloth', F.cloth, 5), ('grab', F.grab, 3), ('swish', F.swish, 5), ('past', F.past, 3), ('tear', F.tear, 2), ('paper', F.paper, 4), ('coin', F.coin, 2),
        ('jab', lambda: F.blow('jab'), 5), ('heavy', lambda: F.blow('heavy'), 4), ('counter', lambda: F.blow('counter'), 3), ('dull', lambda: F.blow('dull'), 3), ('struck', lambda: F.blow('struck'), 4), ('elbow', lambda: F.blow('elbow'), 3), ('block', F.block, 4), ('wall', F.wall, 3), ('crates', F.crates, 3), ('glass', F.glass, 2), ('glass.small', lambda: F.glass(0), 1),
        ('filament', F.filament, 2), ('bottle', F.bottle, 2), ('match', F.match, 2), ('fall', F.fall, 3), ('hat', F.hat, 2), ('windup', F.windup, 4), ('bolt', F.bolt, 1), ('latch', F.latch, 2), ('door', F.door, 1), ('click', F.click, 3), ('ham', F.ham, 3), ('stamp', F.stamp, 1), ('nib', F.nib, 9), ('chalk', F.chalk, 6), ('hung', F.hung, 5), ('plip', F.plip, 14), ('lids', F.lids, 2), ('down', F.down, 1), ('snuff', F.snuff, 1), ('lit', F.lit, 1), ('dip.in', lambda: F.dip(1), 1), ('dip.out', lambda: F.dip(0), 1), ('title', F.title, 1)): [A.add(name, f()) for _ in range(n)]
    for n in range(3): A.add('shot', F.shot(n))
    for k in range(6): A.add('squeak', F.squeak(k % 2) * .4)
    for _ in range(4): A.add('buckle', F.buckle()); A.add('rummage', F.rummage())
    for w in 'own_1 own_2 own_3 otis_1 otis_2 otis_3 iggy_1 iggy_2 iggy_3'.split(): A.add('hear.' + w, F.hears(w))
def going_on(M, W, S, SW):
    F.seed_(23); g = lambda a, r, pk=.95: a * min(r / rms(a), pk / np.abs(a).max())
    for n, f, d, r in (('tin', F.rain_tin, 9.1, .09), ('canvas', F.rain_canvas, 8.3, .1), ('coat', F.rain_coat, 7.4, .07), ('gutter', F.gutter, 8.9, .08), ('river', F.river, 11.3, .1), ('neon', F.neon, 4.7, .09), ('kitchen', F.kitchen, 10., .08), ('hiss', F.hiss, 3.7, .07)): M.add(n, g(f(d), r), loop=True)
    # one sound for each light: the breath of the horn, the piano with its lid down, wet glass. None of them is sour and none is sweeter than another
    V = S + '/VSCO-2-CE/'; horn = load(V + 'Brass/Trumpet/harmonM-sus/Sum_SHTrumpet_harmonM-sus_G#3_v1_rr1.wav'); pno = load(V + 'Keys/Upright_Nr1/UR1_G3_pp_RR1.wav')[int(.25 * SR):]; cym = load(V + 'Percussion/susCymb1-bow-2.wav')
    M.add('light.own', g(stretch(horn[int(.4 * SR): int(4 * SR)], 9.4, .3, -1), .09), loop=True); M.add('light.otis', g(lp(stretch(pno[: 4 * SR], 10.3, .4, 5), 2600), .09), loop=True); M.add('light.iggy', g(hp(stretch(cym[int(.5 * SR): int(4 * SR)], 8.6, .25), 300), .07), loop=True)
    b = load(S + '/karoryfer.meatbass/Samples/pizz/c2_vl3_rr1.wav')[int(.12 * SR): int(1.9 * SR)]; low = [stretch(b, 12.6, .5) for _ in (0, 1)]; W.add('low', g(np.stack([l + 1.6 * bp(drive(l * 5 + .3, 3) * .1, 150, 700) for l in low], 1), .12), loop=True)
    W.add('rain', g(F.rain_road(13.7), .09), loop=True); W.add('far', g(F.far(12.1), .1), loop=True)
if __name__ == '__main__':
    S, SW, only = sys.argv[1], sys.argv[2].rstrip('/') + '/', sys.argv[3:]; F.SW = SW
    def seed_(n): kit.rng = F.rng = np.random.default_rng(n)
    F.seed_ = seed_; os.makedirs(OUT, exist_ok=True); p = os.path.join(OUT, 'bank.json'); bank = json.load(open(p)) if os.path.exists(p) else {}
    want = lambda *n: not only or any(x in only for x in n)
    done = []
    if want('low.mp3', 'high.mp3'): seed_(5); done += instruments(S, SW)
    if want('foley.mp3'): f = Atlas('foley.mp3', rate='88k'); feet(f); done.append(f)
    if want('loops.mp3', 'wide.mp3'): m, w = Atlas('loops.mp3', rate='80k'), Atlas('wide.mp3', 2, '128k'); going_on(m, w, S, SW); done += [m, w]
    for a in done: a.save(); bank[a.name] = a.index
    json.dump(bank, open(p, 'w'), separators=(',', ':')); print('bank.json %d bytes' % os.path.getsize(p))

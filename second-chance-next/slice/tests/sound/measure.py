"""python3 tests/sound/measure.py <folder> [scene ...]   what record.mjs made: how loud, how wide, what is left of it on a phone, how soon it comes round again; and a picture of each (needs numpy, ffmpeg)."""
import sys, os, re, json, subprocess, struct, zlib, wave, numpy as np
def png(p, a):
    h, w, _ = a.shape; raw = b''.join(b'\0' + a[y].tobytes() for y in range(h)); c = lambda t, d: struct.pack('>I', len(d)) + t + d + struct.pack('>I', zlib.crc32(t + d))
    open(p, 'wb').write(b'\x89PNG\r\n\x1a\n' + c(b'IHDR', struct.pack('>IIBBBBB', w, h, 8, 2, 0, 0, 0)) + c(b'IDAT', zlib.compress(raw, 6)) + c(b'IEND', b''))
def spec(x, SR, marks=(), w=1700, h=230, lo=40, hi=14000, rng=72):
    n = 4096; hop = max(1, len(x) // w); W = np.hanning(n); xp = np.pad(x, (n // 2, n)); im = np.zeros((h, w)); e = np.geomspace(lo * .99, hi * 1.01, h + 1) * n / SR; a = np.floor(e[:-1]).astype(int); z = np.maximum(np.ceil(e[1:]).astype(int), a + 1)
    for k in range(w): X = np.abs(np.fft.rfft(xp[k * hop:k * hop + n] * W)) / n * 4; c = np.concatenate([[0], np.cumsum(X ** 2)]); im[:, k] = np.sqrt((c[z] - c[a]) / (z - a))
    d = np.clip((20 * np.log10(im + 1e-9) + rng + 14) / rng, 0, 1)[::-1]; o = (np.stack([np.clip(d * 2.2 - .2, 0, 1), np.clip(d * 2 - .9, 0, 1), np.clip(np.where(d < .5, d * 1.1, 1.1 - d * 1.1) + np.clip(d * 4 - 3.2, 0, 1), 0, 1)], 2) * 255).astype(np.uint8)
    for ff in (100, 1000, 10000): o[h - 1 - int(np.log(ff / lo) / np.log(hi / lo) * h), ::6] = 110
    L = np.zeros((60, w, 3), np.uint8) + 12
    for k in range(w): s = x[k * hop:(k + 1) * hop + 1]; v = 20 * np.log10(np.sqrt((s ** 2).mean()) + 1e-9); p = 20 * np.log10(np.abs(s).max() + 1e-9); y = lambda q: int(np.clip(-q, 0, 59)); L[y(v):, k] = (70, 110, 120); L[y(p), k] = (240, 220, 120)
    for t in marks: L[:, int(np.clip(t * SR / hop, 0, w - 1))] = (230, 70, 50)
    return np.concatenate([o, L])
def lufs(p, f=''): r = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-i', p, '-af', f + 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True).stderr; g = lambda k: float(re.findall(k + r':\s+(-?[\d.]+|-inf)', r)[-1]); return g('I'), g('LRA'), g('Peak')
def band(x, SR, lo, hi): X = np.abs(np.fft.rfft(x)) ** 2; f = np.fft.rfftfreq(len(x), 1 / SR); return X[(f >= lo) & (f < hi)].sum() / X.sum()
def again(x, SR):
    """how alike the music is to itself later on: features of every beat-sized slice against every other. 1 is a loop"""
    n = SR // 4; m = len(x) // n; F = []
    e = np.geomspace(110, 6000, 41) * n / SR
    for i in range(m): X = np.abs(np.fft.rfft(x[i * n:(i + 1) * n] * np.hanning(n))); F.append([np.log(X[int(a):max(int(b), int(a) + 1)].mean() + 1e-4) for a, b in zip(e[:-1], e[1:])])
    F = np.array(F); F -= F.mean(0); F /= F.std(0) + 1e-6; best = (0, 0)
    for lag in range(24, m // 2 * 1): a, b = F[:-lag].ravel(), F[lag:].ravel(); c = float((a * b).mean()); best = max(best, (c, lag / 4))
    return best
if __name__ == '__main__':
    d = sys.argv[1]; names = sys.argv[2:] or sorted(f[:-4] for f in os.listdir(d) if f.endswith('.wav'))
    print('%-9s %6s %7s %6s %6s %7s %7s %6s %s' % ('', 'secs', 'LUFS', 'LRA', 'peak', 'width', '<120Hz', 'phone', 'most like itself'))
    for n in names:
        p = os.path.join(d, n + '.wav'); w = wave.open(p); SR = w.getframerate(); a = np.frombuffer(w.readframes(w.getnframes()), '<i2').reshape(-1, 2) / 32768.; m = a.mean(1); s = (a[:, 0] - a[:, 1]) / 2; I, R, P = lufs(p); q, _, _ = lufs(p, 'highpass=f=350,highpass=f=350,'); c, lag = again(m, SR) if len(m) > SR * 50 else (0, 0)
        print('%-9s %6.1f %7.1f %6.1f %6.1f %6.1f%% %6.0f%% %6.1f %s' % (n, len(m) / SR, I, R, P, 100 * (s ** 2).mean() / ((m ** 2).mean() + (s ** 2).mean() + 1e-12), 100 * band(m, SR, 20, 120), q - I, '%.2f at %.1f s' % (c, lag) if lag else ''))
        j = os.path.join(d, n + '.json'); marks = [t for t, _ in json.load(open(j))['arrs']] if os.path.exists(j) else []; row = 30 if len(m) > 90 * SR else 20 if len(m) > 25 * SR else 10; k = row * SR; out = []
        for i in range(0, min(len(m), k * 6), k): x = m[i:i + k]; out += [spec(np.pad(x, (0, k - len(x))), SR, [t - i / SR for t in marks if i / SR <= t < i / SR + row]), np.zeros((6, 1700, 3), np.uint8)]
        png(os.path.join(d, n + '.png'), np.concatenate(out))

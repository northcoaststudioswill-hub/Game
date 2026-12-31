"""Small tools for making sounds: loading, filtering, pitching, mixing. Mono float arrays at 44100 unless it says otherwise."""
import numpy as np, subprocess, glob, os, re
from scipy import signal as sg
SR = 44100
rng = np.random.default_rng(1147)
def seed(n): global rng; rng = np.random.default_rng(n)
def R(a, b): return float(rng.uniform(a, b))
def N(s): return float(rng.normal(0, s))
_c = {}
def load(p, ch=0):
    """one channel of a recording, from its first sound"""
    if (p, ch) not in _c:
        r = subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-'], capture_output=True).stdout
        a = np.frombuffer(r, np.float32).reshape(-1, 2)[:, ch].astype(np.float64); e = np.abs(a); i = np.nonzero(e > e.max() * .02)[0][0]; _c[(p, ch)] = a[max(0, i - 60):].copy()
    return _c[(p, ch)].copy()
def norm(a, pk=1.): return a * (pk / (np.abs(a).max() + 1e-12))
def rms(a): return float(np.sqrt((a ** 2).mean()) + 1e-12)
def lp(a, f, o=2): return sg.sosfilt(sg.butter(o, min(f, SR * .49), 'low', fs=SR, output='sos'), a, axis=0)
def hp(a, f, o=2): return sg.sosfilt(sg.butter(o, f, 'high', fs=SR, output='sos'), a, axis=0)
def bp(a, lo, hi, o=2): return hp(lp(a, hi, o), lo, o)
def T(d): return np.arange(int(d * SR)) / SR
def env(n, att, dec): t = np.arange(n) / SR; return np.clip(t / max(att, 1e-4), 0, 1) * np.exp(-t / dec)
def nz(d, lo, hi, att=.0008, dec=None):
    """a burst of filtered noise"""
    n = int(d * SR); x = bp(rng.standard_normal(n + 2000), lo, hi)[2000:]; return x / np.abs(x).max() * env(n, att, dec or d / 5)
def tone(d, f0, f1, dec, fall=.03, att=.0015):
    t = T(d); f = f1 + (f0 - f1) * np.exp(-t / fall); return np.sin(2 * np.pi * np.cumsum(f) / SR) * env(len(t), att, dec)
def modes(d, fs, decs, gs, att=.0005, jit=.004):
    t = T(d); o = 0
    for f, q, g in zip(fs, decs, gs): o = o + g * np.sin(2 * np.pi * f * (1 + N(jit)) * t + R(0, 6.28)) * np.exp(-t / q)
    return o * np.clip(t / att, 0, 1)
def bubble(f, dec, rise=.12): t = T(dec * 6); return np.sin(2 * np.pi * (f * t + f * rise * t * t / dec / 2)) * env(len(t), .0006, dec)
def rs(a, st):
    """play it faster or slower: semitones"""
    k = 2 ** (st / 12); p = np.arange(int(len(a) / k) - 1) * k; return np.interp(p, np.arange(len(a)), a)
def cut(a, d, out=.03):
    a = a[:int(d * SR)].copy(); k = min(len(a), int(out * SR)); a[-k:] *= np.cos(np.linspace(0, np.pi / 2, k)) ** 2; return a
def mix(secs, *L):
    """(when, how loud, what) ..."""
    o = np.zeros(int(secs * SR))
    for t, g, a in L:
        i = max(0, int(t * SR)); k = min(len(a), len(o) - i)
        if k > 0: o[i:i + k] += g * a[:k]
    return o
def drive(a, k): return np.tanh(a * k) / np.tanh(k)
def ring(buf, i, a):
    """add to a loop: what runs over the end comes in at the beginning"""
    n = len(buf); i %= n; k = 0
    while k < len(a): m = min(len(a) - k, n - i); buf[i:i + m] += a[k:k + m]; k += m; i = 0
def loopnoise(secs, shape):
    """noise with a given spectrum (a function of frequency) that joins its own beginning"""
    n = int(secs * SR); X = np.fft.rfft(rng.standard_normal(n)); f = np.fft.rfftfreq(n, 1 / SR); x = np.fft.irfft(X * shape(f), n); return x / rms(x)
def band(lo, hi, o=2): return lambda f: (f / lo) ** o / np.sqrt(1 + (f / lo) ** (2 * o)) / np.sqrt(1 + (f / hi) ** (2 * o))
def slow(secs, n):
    """a smooth wander around 1 that joins its own beginning"""
    m = int(secs * SR); t = np.arange(m) / m; o = np.ones(m)
    for k in range(1, n + 1): o += .28 / k ** .5 * np.sin(2 * np.pi * k * t + R(0, 6.28))
    return np.clip(o, .15, 2.2)
def stretch(a, secs, win=.35, st=0):
    """hold one moment of a recording for ever: many overlapping windows with their phases shaken loose. Joins its own beginning"""
    a = rs(a, st) if st else a; w = int(win * SR) // 2 * 2; h = w // 4; m = int(secs * SR) // h; n = m * h; o = np.zeros(n); W = np.hanning(w); span = max(1, len(a) - w)
    for k in range(m):
        s = int((.5 - .5 * np.cos(2 * np.pi * k / m)) * span); X = np.abs(np.fft.rfft(a[s:s + w] * W)); ring(o, k * h, np.fft.irfft(X * np.exp(2j * np.pi * rng.random(len(X))), w) * W)
    return o / rms(o) * .1

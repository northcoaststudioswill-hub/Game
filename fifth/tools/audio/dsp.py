"""Shared synthesis helpers for Dead Stick. Everything you hear is computed here; no recordings, no services. (Echo)"""
import numpy as np, subprocess, os
SR = 44100; TAU = 2 * np.pi; OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../game/assets/audio/')
rng = np.random.default_rng(7)
def T(sec): return np.arange(int(sec * SR)) / SR
def U(a, b, n=None): return rng.uniform(a, b, n)
def filt(x, lo=None, hi=None, slope=4):
    n = 1 << int(np.ceil(np.log2(len(x) + 2048))); X = np.fft.rfft(x, n); f = np.maximum(np.fft.rfftfreq(n, 1 / SR), 1); H = np.ones_like(f)
    if lo: H /= np.sqrt(1 + (lo / f) ** (2 * slope))
    if hi: H /= np.sqrt(1 + (f / hi) ** (2 * slope))
    return np.fft.irfft(X * H, n)[:len(x)]
def shape(x, curve):  # arbitrary frequency response: [(hz, gain), ...]
    n = 1 << int(np.ceil(np.log2(len(x) + 2048))); f = np.fft.rfftfreq(n, 1 / SR); fx, g = zip(*curve); H = np.interp(np.log(np.maximum(f, 1)), np.log(fx), g); return np.fft.irfft(np.fft.rfft(x, n) * H, n)[:len(x)]
def noise(sec): return rng.standard_normal(int(sec * SR))
def ping(f, d, sec=None, a=1.0, att=.0004):  # one decaying mode, d = seconds to -60 dB
    t = T(min(sec or d, d)); return a * np.sin(TAU * f * t + U(0, 6)) * np.exp(-6.9 * t / d) * np.minimum(1, t / att)
def add(buf, x, at=0.0, g=1.0):
    i = int(at * SR); n = min(len(x), len(buf) - i)
    if n > 0 and i >= 0: buf[i:i + n] += x[:n] * g
    return buf
def fade(x, a=.002, r=.03):
    n, m = int(a * SR), int(r * SR); x = x.copy(); x[:n] *= np.linspace(0, 1, n); x[-m:] *= np.linspace(1, 0, m) ** 2; return x
def norm(x, p=.85): return x * (p / (np.abs(x).max() + 1e-9))
def sat(x, k=1.5): return np.tanh(x * k) / np.tanh(k)
def room(x, sec=.5, wet=.18, tone=5000, pre=.008):
    n = int(sec * SR); ir = rng.standard_normal(n) * np.exp(-6.9 * np.arange(n) / n); ir = filt(ir, 200, tone, 2); ir /= np.sqrt((ir ** 2).sum()); y = np.zeros(len(x) + n + int(pre * SR)); y[:len(x)] = x; N = 1 << int(np.ceil(np.log2(len(y) + n))); r = np.fft.irfft(np.fft.rfft(x, N) * np.fft.rfft(ir, N), N); p = int(pre * SR); y[p:] += wet * r[:len(y) - p]; return y
def save(name, x, kb=64, ch=1, peak=.85, raw=False):
    x = np.asarray(x); x = x if raw else x * (peak / (np.abs(x).max() + 1e-9)); subprocess.run(['ffmpeg', '-y', '-v', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', str(ch), '-i', '-', '-b:a', f'{kb}k', OUT + name + '.mp3'], input=x.astype(np.float32).tobytes(), check=True)

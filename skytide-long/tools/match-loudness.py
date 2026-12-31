#!/usr/bin/env python3
"""Measures every music loop with ffmpeg's EBU R128 meter and writes per-loop gains into src/audio/stems.js:
calm at -18 LUFS, calm + hot at -15 LUFS, one-off pieces at their own target. No re-encoding. Run after render-music.mjs."""
import json, os, re, subprocess, numpy as np
G = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../game/'); SF = G + 'src/audio/stems.js'
def dec(n): return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', G + f'assets/audio/{n}.mp3', '-ac', '2', '-ar', '44100', '-f', 'f32le', '-'], capture_output=True, check=True).stdout, np.float32).reshape(-1, 2)
def lufs(x):
    e = subprocess.run(['ffmpeg', '-hide_banner', '-f', 'f32le', '-ar', '44100', '-ac', '2', '-i', '-', '-af', 'ebur128', '-f', 'null', '-'], input=(x * .25).astype(np.float32).tobytes(), capture_output=True).stderr.decode()
    return float(re.findall(r'I:\s+(-?[\d.]+) LUFS', e)[-1]) + 12.04
T = json.loads(re.sub(r'^[^{]*', '', open(SF).read()).rstrip().rstrip(';')); T.pop('mesas', None); db = lambda g: 20 * np.log10(g)
SOLO = {'ending': -16.5, 'title': -18, 'breach': -18}
for k, t in T.items():
    c = dec(f'mus_{k}_calm'); a = lufs(c); gc = 10 ** ((SOLO.get(k, -18) - a) / 20); t['gain'] = [round(float(gc), 3)]; line = f'{k:10} calm {a:6.1f} -> {lufs(c * gc):6.1f}'
    if 'hot' in t['stems']:
        h = dec(f'mus_{k}_hot'); n = min(len(c), len(h)); lo, hi = 0.05, 8.0
        for _ in range(9): m = (lo * hi) ** .5; lo, hi = (m, hi) if lufs(c[:n] * gc + h[:n] * m) < -15 else (lo, m)
        gh = (lo * hi) ** .5; t['gain'].append(round(float(gh), 3)); mix = c[:n] * gc + h[:n] * gh; line += f'   calm+hot -> {lufs(mix):6.1f} peak {abs(mix).max():.2f}'
    print(line, t['gain'])
m = dec('mus_mesas'); a = lufs(m); T['mesas'] = {'gain': [round(float(10 ** ((-17 - a) / 20)), 3)]}; print(f'mesas      {a:6.1f} -> -17.0 (one full mix, no hot layer)', T['mesas']['gain'])
open(SF + '.tmp', 'w').write('// Written by tools/render-music.mjs and tools/match-loudness.py. Loops run from .1 s to .1 + sec. gain = [calm, hot].\nexport default ' + json.dumps(T, indent=1) + ';\n'); os.replace(SF + '.tmp', SF)

#!/usr/bin/env python3
"""How loud every recorded line is, and how far to turn it so the whole cast sits together. Writes levels.json (id -> dB).

Run from assay/gar after adding or replacing clips, then run gen_voice.py. Each person is brought to one level; within a
person most of the difference between lines is taken out but some is kept, so a whisper is still quieter than a shout.
"""
import json, glob, re, subprocess, statistics as st
from concurrent.futures import ThreadPoolExecutor
TARGET, KEEP, SPAN, PEAK = -18.0, 0.35, 2.5, 4.0   # LUFS; share of a line's own difference kept; its limit, dB; the voice bus limits peaks, so a line may pass full scale by this much, dB
def lufs(f):
  # a clip shorter than the meter's window reads as silence: play it round a few times
  o = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-stream_loop', '3', '-i', f, '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True).stderr[-700:]
  return float(re.search(r'I:\s+(-?[\d.]+) LUFS', o)[1]), float(re.search(r'Peak:\s+(-?[\d.]+) dBFS', o)[1])
fs = sorted(glob.glob('voice/kael/*.mp3') + glob.glob('voice/cast/*/*.mp3'))
with ThreadPoolExecutor(4) as ex: L = dict(zip(fs, ex.map(lufs, fs)))
who = lambda f: ('kael/' + f.split('/')[-1][0]) if '/kael/' in f else f.split('/')[2]
by = {}
for f in fs: by.setdefault(who(f), []).append(L[f][0])
mid = {k: st.median(v) for k, v in by.items()}
out = {}
for f in fs:
  l, pk = L[f]; own = max(-SPAN, min(SPAN, (l - mid[who(f)]) * KEEP))
  g = min(TARGET + own - l, PEAK - pk, 14)
  out[f[6:-4]] = round(g, 1)
json.dump(out, open('voice/gen/levels.json', 'w'), separators=(',', ':'))
print(len(out), 'lines;', 'people before:', ' '.join(f'{k} {v:.0f}' for k, v in sorted(mid.items(), key=lambda x: x[1])))
af = [L[f][0] + out[f[6:-4]] for f in fs]; bf = [L[f][0] for f in fs]
print(f'spread before {min(bf):.1f}..{max(bf):.1f} sd {st.pstdev(bf):.1f}; after {min(af):.1f}..{max(af):.1f} sd {st.pstdev(af):.1f}')

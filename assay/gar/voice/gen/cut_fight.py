#!/usr/bin/env python3
"""Cuts make_fight.py's readings into lines and files them with the rest: Kael's thoughts from T399, what he calls out from K65,
Thorne after his others. Run from assay/gar: cut_fight.py <dir>, then levels.py and gen_voice.py."""
import json, sys, glob, re, subprocess
D = sys.argv[1]; F = json.load(open('voice/gen/fight_lines.json')); TAKE = {'kael': 'b', 'said': 'b', 'thorne': 'a'}
T = json.load(open('voice/gen/thoughts.json')); C = json.load(open('voice/gen/cast.json'))
T = [s for s in T if s['scene'] != 'In the thick of a fight']; C['Cassel Thorne'] = [x for x in C['Cassel Thorne'] if x['src'] != 'fists']
paste = open('voice/kael-paste.txt').read().strip().split('\n\n')[:64]; strip = lambda t: re.sub(r'\[[^\]]*\] ', '', t); new = []
for who, L in F.items():
  at = {}
  for j in sorted(glob.glob(f'{D}/{who}-{TAKE[who]}-*.json')):
    q = json.load(open(j))
    for n, (i, a, b) in enumerate(q): at[i] = (j[:-4] + 'mp3', max(0, a - 0.06, (q[n - 1][2] + a) / 2 if n else 0), min(b + 0.3, (b + q[n + 1][1]) / 2 if n + 1 < len(q) else 1e9))
  for i, (kind, src, t) in enumerate(L):
    f, a, b = at[i]; w = strip(t); tag = re.search(r'\[([^\]]*)\]', t)[1]
    if who == 'kael': o = f'voice/kael/T{399 + i:03d}.mp3'; new.append({'id': f'T{399 + i:03d}', 'src': f'fightsay.js {kind} ({src})', 't': w, 'orig': w.upper(), 'tag': tag, 'part': 14})
    elif who == 'said': o = f'voice/kael/K{65 + i:02d}.mp3'; paste.append(f'[{tag}] {w}')
    else: C['Cassel Thorne'].append({'t': w, 'src': 'fists', 'shout': kind == 'wild'}); o = f"voice/cast/thorne/{len(C['Cassel Thorne']):02d}.mp3"
    d = b - a if b < 1e8 else None
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', f'{a:.3f}', *(['-t', f'{d:.3f}'] if d else []), '-i', f, '-af', f'afade=t=in:d=0.02' + (f',afade=t=out:st={d - 0.06:.3f}:d=0.06' if d else ''), '-ac', '1', '-ar', '44100', '-b:a', '64k', o], check=True)
T.append({'scene': 'In the thick of a fight', 'lines': new})
json.dump(T, open('voice/gen/thoughts.json', 'w'), ensure_ascii=False, indent=0); json.dump(C, open('voice/gen/cast.json', 'w'), indent=1); open('voice/kael-paste.txt', 'w').write('\n\n'.join(paste) + '\n')

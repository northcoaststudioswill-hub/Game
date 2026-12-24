#!/usr/bin/env python3
"""Cuts make_rest.py's readings into lines and files them with the rest: Kael's thoughts from T439, what he says aloud from K68, Corin after
his others. Run from assay/gar: cut_rest.py <dir>, then levels.py and gen_voice.py. Safe to run again."""
import json, sys, re, subprocess
D = sys.argv[1]; G = json.load(open('voice/gen/rest_lines.json')); T = json.load(open('voice/gen/thoughts.json')); C = json.load(open('voice/gen/cast.json'))
T = [s for s in T if int(s['lines'][0]['id'][1:]) < 439]; C['Corin Ashby'] = [x for x in C['Corin Ashby'] if x['src'] != 'rest']
paste = open('voice/kael-paste.txt').read().strip().split('\n\n')[:67]; n = 439; strip = lambda t: re.sub(r'^\[[^\]]*\] ', '', t)
PART = {'table': 16, 'gloves': 16, 'knife': 16, 'fire': 17, 'line': 17, 'seren': 17, 'orin': 17, 'lift': 18, 'bell': 18}   # a pack for the runs, and one for each two or three memories
for g in G:
  f, q, new = f"{D}/{g['id']}.mp3", json.load(open(f"{D}/{g['id']}.json")), []
  for i, (l, (a, b)) in enumerate(zip(g['lines'], q)):
    s = max(0, a - 0.06, (q[i - 1][1] + a) / 2 if i else 0); e = min(b + 0.3, (b + q[i + 1][0]) / 2) if i + 1 < len(q) else None; w = strip(l['t'])
    if g['id'] == 'said': paste.append(f"[{g['tag']}] {w}"); o = f'voice/kael/K{len(paste):02d}.mp3'
    elif g['id'] == 'corin': C['Corin Ashby'].append({'t': l['orig'], 'src': 'rest', 'shout': False}); o = f"voice/cast/corin/{len(C['Corin Ashby']):02d}.mp3"
    else: o = f'voice/kael/T{n}.mp3'; new.append({'id': f'T{n}', 'src': f"rest_lines.json {g['id']}", 't': w, 'orig': l['orig'], 'tag': g['tag'], 'part': PART.get(g['id'], 15)}); n += 1
    d = e and e - s
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', f'{s:.3f}', *(['-t', f'{d:.3f}'] if d else []), '-i', f, '-af', 'afade=t=in:d=0.02' + (f',afade=t=out:st={d - 0.06:.3f}:d=0.06' if d else ''), '-ac', '1', '-ar', '44100', '-b:a', '64k', o], check=True)
  if new: T.append({'scene': g['scene'], 'lines': new})
json.dump(T, open('voice/gen/thoughts.json', 'w'), ensure_ascii=False, indent=0); json.dump(C, open('voice/gen/cast.json', 'w'), indent=1); open('voice/kael-paste.txt', 'w').write('\n\n'.join(paste) + '\n'); print('thoughts to', n - 1, 'said', len(paste))

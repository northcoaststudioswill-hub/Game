#!/usr/bin/env python3
"""Records voice/gen/fight_lines.json (what is said in the middle of a fight). Run from assay/gar: make_fight.py <out dir> <who> [take].
One long reading per person, with the time of every letter asked for as well, so it is cut between lines exactly.
The key is never here: requests carry a placeholder and the environment's network secret replaces it."""
import json, sys, re, subprocess, base64, urllib.request, os
# Kael's own recordings were made with the older model, which takes no [stage directions]: his are left out and his temper set instead
SET = {'kael': {'stability': 0.35, 'similarity_boost': 0.9, 'style': 0.35}, 'said': {'stability': 0.2, 'similarity_boost': 0.9, 'style': 0.6}}
VOICE = {'kael': 'fkURd5xZP06ANOjkJO0v', 'said': 'fkURd5xZP06ANOjkJO0v', 'thorne': 'YAQlfS9OK3T3xyPqFqTk'}
out, who = sys.argv[1:3]; take = sys.argv[3] if len(sys.argv) > 3 else 'a'
only = [int(x) for x in sys.argv[4].split(',')] if len(sys.argv) > 4 else None
L = json.load(open('voice/gen/fight_lines.json'))[who]; idx = only or list(range(len(L))); os.makedirs(out, exist_ok=True)
for c in range(0, len(idx), 20):
  part = idx[c:c + 20]; say = {i: re.sub(r'\[[^\]]*\] ', '', L[i][2]) if who in SET else L[i][2] for i in part}; text = '\n\n'.join(say.values())
  rq = urllib.request.Request(f'https://api.elevenlabs.io/v1/text-to-speech/{VOICE[who]}/with-timestamps?output_format=mp3_44100_128', json.dumps({'text': text, 'model_id': 'eleven_multilingual_v2', 'voice_settings': SET[who]} if who in SET else {'text': text, 'model_id': 'eleven_v3'}).encode(), {'xi-api-key': os.environ.get('ELEVENLABS_API_KEY') or 'placeholder', 'content-type': 'application/json'})
  d = json.load(urllib.request.urlopen(rq, timeout=110)); f = f'{out}/{who}-{take}-{c}.mp3'; open(f, 'wb').write(base64.b64decode(d['audio_base64']))
  A = d['alignment']; ch = ''.join(A['characters']); s, e = A['character_start_times_seconds'], A['character_end_times_seconds']; at = 0; T = []
  for i in part:
    w = say[i]; k = ch.index(w, at); a = k + (w.index('] ') + 2 if w[0] == '[' else 0); T.append((i, s[a], e[k + len(w) - 1])); at = k + len(w)
  json.dump(T, open(f[:-3] + 'json', 'w')); print(f, len(text), 'letters', [f'{b - a:.1f}' for _, a, b in T])

#!/usr/bin/env python3
"""Records the lines that voice/lines-without-voice.md listed as text only. Run from assay/gar: make_rest.py <out dir> [group ...]
voice/gen/rest_lines.json holds them in groups, one reading per group, so a scene is read in one breath and cut between lines by
the time of every letter. A group read before is not paid for again. The key is never here: the environment's secret goes in instead."""
import json, sys, subprocess, base64, urllib.request, urllib.error, os
VOICE = {'kael': 'fkURd5xZP06ANOjkJO0v', 'corin': 'j0fO1ADzKny8VI0SdVT1', 'lucan': 'HZ7NRl6qhE2CZ20Swktb'}
G = json.load(open('voice/gen/rest_lines.json')); out = sys.argv[1]; os.makedirs(out, exist_ok=True)
for g in G:
  if sys.argv[2:] and g['id'] not in sys.argv[2:]: continue
  f = f"{out}/{g['id']}"
  if os.path.exists(f + '.json'): print(g['id'], 'have it'); continue
  text = '\n\n'.join(l['t'] for l in g['lines']); b = {'text': text, 'model_id': g.get('model', 'eleven_multilingual_v2')}
  if g.get('set'): b['voice_settings'] = g['set']
  if g.get('before'): b['previous_text'] = g['before']
  rq = urllib.request.Request(f"https://api.elevenlabs.io/v1/text-to-speech/{VOICE[g['voice']]}/with-timestamps?output_format=mp3_44100_128", json.dumps(b).encode(), {'xi-api-key': 'placeholder', 'content-type': 'application/json'})
  try: r = urllib.request.urlopen(rq, timeout=110)
  except urllib.error.HTTPError as e: print(g['id'], 'REFUSED', e.code, e.read()[:300]); break
  cost = r.headers.get('character-cost'); d = json.load(r); open(f + '.mp3', 'wb').write(base64.b64decode(d['audio_base64']))
  A = d['alignment']; ch = ''.join(A['characters']); s, e = A['character_start_times_seconds'], A['character_end_times_seconds']; at = 0; T = []
  for l in g['lines']:
    w = l['t']; k = ch.index(w, at); a = k + (w.index('] ') + 2 if w[0] == '[' else 0); T.append((s[a], e[k + len(w) - 1])); at = k + len(w)
  json.dump(T, open(f + '.json', 'w')); print(g['id'], len(text), 'letters, cost', cost, [f'{b - a:.1f}' for a, b in T], flush=True)

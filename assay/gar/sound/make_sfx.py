#!/usr/bin/env python3
"""Make the game's recorded sounds with ElevenLabs Sound Effects, then write src/game/sfxlist.js.

Run from assay/gar:  python3 sound/make_sfx.py        (skips files that already exist)
Needs: network access to api.elevenlabs.io with the key supplied by the session's network secret
(the header below is a placeholder that the proxy replaces), and ffmpeg. The key needs the Sound Effects permission.
The pipe's knocks and the heartbeat are not here either: they are cues, and a recording that low is silent on a phone.
Music and the score's stings are not here on purpose: they stay as the game makes them.
Each sound only replaces the synth sound of the same name; anything missing falls back to the synth.
"""
import json, os, subprocess, sys, tempfile
from concurrent.futures import ThreadPoolExecutor

# name: (prompt, seconds, takes, loudness in game, pitch spread)
# the loudness was set by measuring: within about 6 dB of the synth sound it replaces, life well under the music (about -34 dB to its -28)
FX = {
  'swing':     ('Thin blade swishing fast through air, bright airy whoosh, no bass, no impact', 0.5, 2, 0.237, 0.1),
  'swingBig':  ('Heavy blade swung hard, deep whoosh through air, no impact', 0.7, 2, 0.389, 0.08),
  'kick':      ('Quick leg kick whoosh, cloth and leather, no impact', 0.5, 2, 0.157, 0.1),
  'cut':       ('Sword slash hitting a body through cloth and leather, short slice impact', 0.5, 3, 0.462, 0.08),
  'hit':       ('Loud slap of a leather glove hitting leather armor, crisp smack, no bass', 0.5, 3, 0.841, 0.08),
  'heavy':     ('Brutal heavy weapon impact on armored body, deep crunch with metal rattle', 0.8, 2, 0.871, 0.06),
  'punch':     ('Bare knuckle punch landing on a jaw, dry fleshy smack, close, no voice, no bass', 0.5, 3, 0.8, 0.09),
  'punchBig':  ('Huge bare fist punch to the face, meaty crack and thud, film fight, no voice', 0.6, 2, 0.95, 0.06),
  'slap':      ('Forearm blocking a punch, quick leather sleeve slap, light', 0.5, 2, 0.5, 0.1),
  'block':     ('Two steel swords clashing, short metallic clang', 0.6, 3, 0.278, 0.08),
  'parry':     ('Bright ringing sword parry, steel on steel, shimmering ring', 1.2, 2, 0.91, 0.05),
  'break':     ('Sword knocked aside violently, metal scrape and a heavy stagger', 0.8, 2, 0.881, 0.06),
  'down':      ('Body in armor falling onto dirt and grass, heavy thump', 0.8, 2, 0.668, 0.06),
  'dash':      ('Quick cloth and leather whoosh, someone lunging fast', 0.5, 2, 0.142, 0.1),
  'jump':      ('Boots pushing off gravel, light scuff', 0.5, 2, 0.151, 0.1),
  'land':      ('Boots landing hard on dirt and gravel', 0.5, 2, 0.146, 0.08),
  'hook':      ('Heavy chain thrown fast, rattling through the air', 0.7, 1, 0.203, 0.06),
  'hooked':    ('Metal hook biting into armor, chain snapping taut', 0.6, 1, 0.319, 0.06),
  'ram':       ('Heavy iron arm brace slamming into armor, metallic crunch', 0.8, 2, 0.841, 0.05),
  'hurt':      ('Crisp smack on a leather jacket with a rattle of buckles, no bass, no voice', 0.5, 2, 0.308, 0.08),
  'thunder':   ('Close lightning strike, sharp crack then long rolling thunder', 6, 2, 1.175, 0.04),
  'thunderFar':('Distant rolling thunder over hills, low rumble', 6, 1, 0.9, 0.04),
  'flint':     ('Flint striking steel, single sharp scrape and spark', 0.5, 2, 0.203, 0.1),
  'catch':     ('Kindling catching fire, soft whoomph then crackling flames growing', 3, 1, 0.775, 0.02),
  'breath':    ('Someone blowing softly and steadily onto embers, no voice', 1.5, 1, 0.842, 0.04),
  'wheel':     ('Heavy rusty iron valve wheel turning one notch, ratchet clunk', 0.6, 2, 0.315, 0.08),
  'water':     ('Old hand pump coughing then water gushing into a bucket', 3, 1, 0.705, 0.02),
  'bell':      ('Single large iron bell struck once inside a stone tower, deep, long decay', 6, 1, 0.477, 0.0),
  'stamp':     ('Office rubber stamp pressed hard onto paper on a wooden desk, clunk and wood knock', 0.7, 1, 0.683, 0.06),
  'tally':     ('Chalk scratching a single quick mark on slate', 0.5, 2, 0.41, 0.1),
  'page':      ('Thick paper page turning in an old ledger', 0.7, 2, 0.177, 0.08),
  'line':      ('Steel nib pen scratching one quick line on paper', 0.6, 1, 0.334, 0.08),
  # life: heard now and then around the player (see LIFE in audio.js)
  'bird':      ('A single small songbird chirping briefly in a meadow, close, nothing else', 1.0, 3, 0.075, 0.1),
  'warble':    ('A songbird warbling a short phrase in a tree, outdoors, nothing else', 1.5, 2, 0.085, 0.06),
  'fly':       ('A single fly buzzing past close to the ear, outdoors', 1.5, 2, 0.045, 0.08),
  'frog':      ('A single frog croaking a few times by a river at night', 1.2, 2, 0.072, 0.08),
  'cricket':   ('A single cricket chirping close by at night, nothing else', 1.0, 2, 0.05, 0.06),
  'owl':       ('A distant owl hooting softly at night in a forest', 2.0, 1, 0.228, 0.03),
  'twig':      ('Campfire wood popping, one crackling snap', 0.6, 2, 0.088, 0.1),
  'drip':      ('A single water drip falling into a puddle in a stone room, echo', 0.7, 3, 0.057, 0.1),
  'tick':      ('Metal pipe ticking as it cools, single small tick', 0.5, 2, 0.042, 0.1),
  'clank':     ('Distant heavy metal clank echoing in a huge industrial space', 1.2, 2, 0.071, 0.06),
  'steam':     ('Steam hissing out of a pipe valve, short burst', 1.5, 2, 0.077, 0.06),
}
# loops: (prompt, loudness)
AMB = {
  'amb-river':   ('Shallow river running over stones, steady and wide, gentle splashing, outdoors, no birds, no voices', 0.55),
  'amb-fire':    ('Small campfire crackling and popping, close, wood shifting, no voices', 0.5),
  'amb-wind':    ('Cold wind over an open hillside, gusting softly through long grass, no rain', 0.45),
  'amb-furnace': ('Furnace fire roaring behind an iron door, bright flames, hissing steam pipes, ticking metal, steady, no deep bass', 0.5),
  'bed-birds':   ('Meadow by a river in daytime, many distant songbirds, insects humming softly, no water, no voices', 0.3),
  'bed-crickets':('Night field, many crickets chirping, distant frogs, no wind, no voices', 0.3),
  'bed-grass':   ('Wind through tall grass, soft insects, lonely open hill', 0.25),
}

def make(text, secs, out, loop=False):
  body = {'text': text, 'duration_seconds': secs, 'prompt_influence': 0.5}
  if loop: body['loop'] = True
  for a in range(4):
    r = subprocess.run(['curl', '-s', '-o', out, '-w', '%{http_code}', '-H', 'xi-api-key: placeholder', '-H', 'Content-Type: application/json',
                        'https://api.elevenlabs.io/v1/sound-generation', '-d', json.dumps(body)], capture_output=True, text=True).stdout
    if r == '200': return True
    print('  retry', out, r, open(out, errors='ignore').read()[:160] if os.path.exists(out) else '', flush=True)
    if r in ('401', '403'): return False
    __import__('time').sleep(4 * (a + 1))
  return False

LOOP, WRAP = 19.4, 0.2   # seconds: audio.js loops [WRAP, WRAP + LOOP]
def clean(src, out, loop=False, hp=None):
  # numpy, not loudnorm (which misjudges clips under half a second): cut the rumble a phone cannot play, trim, level by the
  # loudest tenth of a second, keep the peak under full scale
  import numpy as np
  hp = hp or (120 if loop else 70)
  x = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', src, '-af', f'highpass=f={hp},highpass=f={hp}', '-f', 'f32le', '-ac', '1', '-ar', '44100', '-'],
                    capture_output=True).stdout, np.float32).copy()
  if len(x) < 2000 or abs(x).max() < 0.003: return False
  if loop:
    # the end is faded over the start, and the join carried a little past both ends, so an mp3's padding never lands on it
    N, M = int(LOOP * 44100), int(0.4 * 44100); W = int(WRAP * 44100); y = x[:N].copy(); t = np.linspace(0, np.pi / 2, M)
    tail = x[N:N + M]; y[:len(tail)] = y[:len(tail)] * np.sin(t[:len(tail)]) + tail * np.cos(t[:len(tail)])
    x = np.concatenate([y[-W:], y, y[:W]]); g = 10 ** (-25 / 20) / np.sqrt((x * x).mean())
  else:
    a = np.where(abs(x) > abs(x).max() * 0.02)[0]; x = x[max(0, a[0] - 130):a[-1] + 400]
    w = np.convolve(x * x, np.ones(4410) / 4410, 'same' if len(x) > 4410 else 'full'); g = 10 ** (-13 / 20) / np.sqrt(w.max())
    n = min(1300, len(x) // 3); x[:80] *= np.linspace(0, 1, 80); x[-n:] *= np.linspace(1, 0, n)
  x = x * g; pk = 0.89
  if loop or abs(x).max() > pk * 2: x = x * min(1, pk * (1 if loop else 2) / abs(x).max())
  if abs(x).max() > pk: x = np.where(abs(x) > 0.6, np.sign(x) * (0.6 + (pk - 0.6) * np.tanh((abs(x) - 0.6) / (pk - 0.6))), x)   # round the tips off
  return subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', '44100', '-ac', '1', '-i', '-', '-b:a', '64k' if loop else '96k', out],
                        input=x.astype(np.float32).tobytes()).returncode == 0

def job(j):
  kind, name, i = j
  if kind == 'fx':
    out = f'sound/fx/{name}-{i}.mp3'
    if os.path.exists(out): return
    p, secs = FX[name][0], FX[name][1]
    with tempfile.NamedTemporaryFile(suffix='.mp3') as t:
      if not make(p, secs, t.name): return
      if not clean(t.name, out): print('EMPTY', out, flush=True); return
  else:
    out = f'sound/amb/{name}.mp3'
    if os.path.exists(out): return
    with tempfile.NamedTemporaryFile(suffix='.mp3') as t:
      if not make(AMB[name][0], 20, t.name, loop=True): return
      clean(t.name, out, True)
  print('ok', out, flush=True)

os.makedirs('sound/fx', exist_ok=True); os.makedirs('sound/amb', exist_ok=True)
jobs = [('fx', n, i) for n in FX for i in range(FX[n][2])] + [('amb', n, 0) for n in AMB]
only = sys.argv[1:]
if only: jobs = [j for j in jobs if j[1] in only]
with ThreadPoolExecutor(3) as ex: list(ex.map(job, jobs))

rec = {n: [sum(os.path.exists(f'sound/fx/{n}-{i}.mp3') for i in range(FX[n][2])), FX[n][3], FX[n][4]] for n in FX}
rec = {n: v for n, v in rec.items() if v[0] and all(os.path.exists(f'sound/fx/{n}-{i}.mp3') for i in range(v[0]))}
amb = {n: AMB[n][1] for n in AMB if os.path.exists(f'sound/amb/{n}.mp3')}
open('src/game/sfxlist.js', 'w').write('// Recorded sounds that exist (written by sound/make_sfx.py). REC: name -> [takes, loudness, pitch spread]. AMB: loop -> loudness.\n'
  '// Anything not listed plays the game\'s own synth sound.\n'
  f'export const REC = {json.dumps(rec)};\nexport const AMB = {json.dumps(amb)};\n')
print('recorded', len(rec), 'sounds,', len(amb), 'loops')

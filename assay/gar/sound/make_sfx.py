#!/usr/bin/env python3
"""Make the game's recorded sounds with ElevenLabs Sound Effects, then write src/game/sfxlist.js.

Run from assay/gar:  python3 sound/make_sfx.py        (skips files that already exist)
Needs: network access to api.elevenlabs.io with the key supplied by the session's network secret
(the header below is a placeholder that the proxy replaces), and ffmpeg. The key needs the Sound Effects permission.
Music and the score's stings are not here on purpose: they stay as the game makes them.
Each sound only replaces the synth sound of the same name; anything missing falls back to the synth.
"""
import json, os, subprocess, sys, tempfile
from concurrent.futures import ThreadPoolExecutor

# name: (prompt, seconds, takes, loudness in game, pitch spread)
FX = {
  'swing':     ('Fast sword swing whoosh through air, short and sharp, no impact', 0.5, 3, 0.9, 0.1),
  'swingBig':  ('Heavy blade swung hard, deep whoosh through air, no impact', 0.7, 2, 1.0, 0.08),
  'kick':      ('Quick leg kick whoosh, cloth and leather, no impact', 0.5, 2, 0.7, 0.1),
  'cut':       ('Sword slash hitting a body through cloth and leather, short slice impact', 0.5, 3, 1.0, 0.08),
  'hit':       ('Hard punch landing on a body through leather armor, dull thud', 0.5, 3, 1.0, 0.08),
  'heavy':     ('Brutal heavy weapon impact on armored body, deep crunch with metal rattle', 0.8, 2, 1.0, 0.06),
  'block':     ('Two steel swords clashing, short metallic clang', 0.6, 3, 0.9, 0.08),
  'parry':     ('Bright ringing sword parry, steel on steel, shimmering ring', 1.2, 2, 0.9, 0.05),
  'break':     ('Sword knocked aside violently, metal scrape and a heavy stagger', 0.8, 2, 1.0, 0.06),
  'down':      ('Body in armor falling onto dirt and grass, heavy thump', 0.8, 2, 1.0, 0.06),
  'dash':      ('Quick cloth and leather whoosh, someone lunging fast', 0.5, 2, 0.8, 0.1),
  'jump':      ('Boots pushing off gravel, light scuff', 0.5, 2, 0.6, 0.1),
  'land':      ('Boots landing hard on dirt and gravel', 0.5, 2, 0.8, 0.08),
  'hook':      ('Heavy chain thrown fast, rattling through the air', 0.7, 1, 0.8, 0.06),
  'hooked':    ('Metal hook biting into armor, chain snapping taut', 0.6, 1, 0.9, 0.06),
  'ram':       ('Heavy iron arm brace slamming into armor, metallic crunch', 0.8, 2, 1.0, 0.05),
  'hurt':      ('Blunt blow to a body, muffled impact, no voice', 0.5, 2, 0.8, 0.08),
  'thunder':   ('Close lightning strike, sharp crack then long rolling thunder', 6, 2, 1.0, 0.04),
  'thunderFar':('Distant rolling thunder over hills, low rumble', 6, 1, 0.9, 0.04),
  'flint':     ('Flint striking steel, single sharp scrape and spark', 0.5, 2, 0.8, 0.1),
  'catch':     ('Kindling catching fire, soft whoomph then crackling flames growing', 3, 1, 0.9, 0.02),
  'breath':    ('Someone blowing softly and steadily onto embers, no voice', 1.5, 1, 0.7, 0.04),
  'wheel':     ('Heavy rusty iron valve wheel turning one notch, ratchet clunk', 0.6, 2, 0.8, 0.08),
  'water':     ('Old hand pump coughing then water gushing into a bucket', 3, 1, 0.8, 0.02),
  'bell':      ('Single large iron bell struck once inside a stone tower, deep, long decay', 6, 1, 0.8, 0.0),
  'stamp':     ('Heavy rubber stamp thumped onto paper on a wooden desk', 0.5, 1, 0.9, 0.06),
  'tally':     ('Chalk scratching a single quick mark on slate', 0.5, 2, 0.6, 0.1),
  'page':      ('Thick paper page turning in an old ledger', 0.7, 2, 0.6, 0.08),
  'line':      ('Steel nib pen scratching one quick line on paper', 0.6, 1, 0.5, 0.08),
  'pulse':     ('Single dull knock felt through a big iron pipe, low', 0.5, 1, 0.9, 0.03),
  'hitch':     ('Single dull knock through an iron pipe with a faint metallic hiccup', 0.5, 1, 0.9, 0.03),
  'heart':     ('One heavy heartbeat, deep and muffled', 0.8, 1, 1.0, 0.02),
  # life: heard now and then around the player (see LIFE in audio.js)
  'bird':      ('A single small songbird chirping briefly in a meadow, close, nothing else', 1.0, 3, 0.5, 0.1),
  'warble':    ('A songbird warbling a short phrase in a tree, outdoors, nothing else', 1.5, 2, 0.45, 0.06),
  'fly':       ('A single fly buzzing past close to the ear, outdoors', 1.5, 2, 0.4, 0.08),
  'frog':      ('A single frog croaking a few times by a river at night', 1.2, 2, 0.5, 0.08),
  'cricket':   ('A single cricket chirping close by at night, nothing else', 1.0, 2, 0.45, 0.06),
  'owl':       ('A distant owl hooting softly at night in a forest', 2.0, 1, 0.45, 0.03),
  'twig':      ('A twig snapping in a campfire, small pop', 0.5, 2, 0.5, 0.1),
  'drip':      ('A single water drip falling into a puddle in a stone room, echo', 0.7, 3, 0.5, 0.1),
  'tick':      ('Metal pipe ticking as it cools, single small tick', 0.5, 2, 0.4, 0.1),
  'clank':     ('Distant heavy metal clank echoing in a huge industrial space', 1.2, 2, 0.5, 0.06),
  'steam':     ('Steam hissing out of a pipe valve, short burst', 1.5, 2, 0.5, 0.06),
}
# loops: (prompt, loudness)
AMB = {
  'amb-river':   ('Shallow river running over stones, steady and wide, gentle splashing, outdoors, no birds, no voices', 0.55),
  'amb-fire':    ('Small campfire crackling and popping, close, wood shifting, no voices', 0.5),
  'amb-wind':    ('Cold wind over an open hillside, gusting softly through long grass, no rain', 0.45),
  'amb-hum':     ('Deep steady industrial hum inside a vast stone tower, distant ventilation, faint pipes, very low', 0.5),
  'amb-furnace': ('Huge industrial furnace roaring behind iron doors, deep rumble, hissing steam pipes, metal creaks', 0.5),
  'amb-room':    ('Quiet stone room tone, faint air, very still', 0.35),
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

def job(j):
  kind, name, i = j
  if kind == 'fx':
    out = f'sound/fx/{name}-{i}.mp3'
    if os.path.exists(out): return
    p, secs = FX[name][0], FX[name][1]
    with tempfile.NamedTemporaryFile(suffix='.mp3') as t:
      if not make(p, secs, t.name): return
      # trim the silence before it, level it, mono
      subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', t.name, '-af', 'silenceremove=start_periods=1:start_threshold=-50dB,areverse,silenceremove=start_periods=1:start_threshold=-60dB,areverse,afade=t=in:d=0.004,loudnorm=I=-16:TP=-2',
                      '-ac', '1', '-ar', '44100', '-b:a', '96k', out])
  else:
    out = f'sound/amb/{name}.mp3'
    if os.path.exists(out): return
    with tempfile.NamedTemporaryFile(suffix='.mp3') as t:
      if not make(AMB[name][0], 20, t.name, loop=True): return
      subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', t.name, '-af', 'loudnorm=I=-24:TP=-3', '-ac', '1', '-ar', '44100', '-b:a', '64k', out])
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

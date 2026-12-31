#!/usr/bin/env python3
"""Generates the recorded sounds. Hard caps: 35 effects, 6 music tracks (every API call that returns audio counts and is logged in ledger.json).
usage: gen-audio.py sfx|music name [name...]   (skips names that already exist)"""
import json, os, subprocess, sys, datetime, fcntl
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); A = os.path.join(R, 'game/assets/audio'); RAW = os.path.join(R, 'tools/audio-raw')
os.makedirs(RAW, exist_ok=True); LED = os.path.join(RAW, 'ledger.json')
CAP = {'sfx': 35, 'music': 6}
SFX = {  # name: (seconds, loop, prompt)
 'bell': (3.5, 0, "Single clean strike of one small bronze hand bell, one clear pitched note, bright attack, warm long pure ring, dry close recording, no other sounds"),
 'chime': (4, 0, "Single strike of one orchestral tubular bell chime, note A4 440 Hz, mid register, soft felt mallet, warm, rich, clear pitch, long smooth decay, dry studio recording"),
 'greatbell': (7, 0, "One strike of an enormous deep cathedral bell, very low powerful hum, long majestic decay, close and overwhelming"),
 'clank': (0.9, 0, "Dull metal clank against a thick closed clam shell, short, dead, no ring"),
 'shellbreak': (1.1, 0, "Big seashell shattering into pieces, satisfying crunchy crack with ceramic shards scattering"),
 'slam': (1.5, 0, "Heavy brass bell slamming mouth-down into sand, huge low thump, short metallic boom, sand spraying"),
 'step_sand': (0.6, 0, "One single small boot footstep on dry sand, soft crunch, close"),
 'step_stone': (0.5, 0, "One single small boot footstep on stone, crisp light tap, close"),
 'step_wood': (0.5, 0, "One single small boot footstep on hollow old ship deck planks, woody knock, close"),
 'throw': (0.7, 0, "Quick whip of a rope being thrown with a light metal jingle, fast airy whoosh"),
 'zip': (0.6, 0, "Very fast rope zip whoosh rising in pitch, tight and snappy"),
 'splash': (1.4, 0, "Body bursting upward through a water surface, big bright splash with droplets"),
 'column': (1.6, 0, "Pressurised water geyser bursting up out of the ground, whooshing bubbles"),
 'whale': (7, 0, "Distant gentle whale song call, one long rising and falling note, deep underwater reverb, beautiful"),
 'tell_snapper': (0.7, 0, "Giant clam shell creaking open quickly, rattling warning, cartoon tension"),
 'tell_charger': (0.8, 0, "Metal cooking pot scraping on stone twice then a snort, small angry crab about to charge"),
 'tell_spitter': (0.7, 0, "Wet gurgling suction building up quickly, creature about to spit, cartoon"),
 'tell_drifter': (0.8, 0, "Glassy electric jellyfish hum swelling up quickly, warning"),
 'tell_puffer': (0.7, 0, "Rubbery balloon inflating very fast with a squeak"),
 'spit': (0.6, 0, "Wet popping spit of a water bubble projectile, cartoon"),
 'hurt': (0.9, 0, "Small cracked bell hit with a dull painful thunk, off-key rattle, short"),
 'boss_step': (1.8, 0, "Colossal crab leg stomping into stone floor, earth shaking low boom, rubble falling"),
 'boss_roar': (3.5, 0, "Colossal ancient crab creature groaning roar, chitin clicking, resonating inside a giant bronze bell"),
 'boss_crack': (2.2, 0, "Giant bronze bell cracking, loud splitting metal crack with groaning resonance"),
 'floodrise': (8, 1, "Rushing water rising fast inside a stone tower, roaring turbulent flood, seamless loop"),
 'seareturn': (9, 0, "An entire ocean falling and rushing back home, immense gentle roar swelling then washing into calm waves"),
 'amb_mesas': (10, 1, "Calm dry seabed ambience, soft warm wind over sand, faint water lapping far overhead, tiny shell chimes, seamless loop"),
 'amb_wrecks': (10, 1, "Wooden shipwreck ambience, slow creaking hull timbers, swaying chains, low wind, seamless loop"),
 'amb_cathedral': (10, 1, "Vast flooded cathedral ambience, slow water drips with long echo, soft kelp rustle, deep hum, seamless loop"),
}
MUSIC = {  # name: (ms, prompt)
 'mesas': (88000, "Instrumental adventure game music, D major pentatonic, 112 BPM, joyful and curious exploration. Marimba and kalimba ostinato, plucked upright bass, hand drums and shakers, warm clarinet melody, small bronze bells, light strings swelling in the second half. Bouncy, sunlit, wonder. Steady tempo, no intro, no fade out, loopable. No vocals."),
 'wrecks': (88000, "Instrumental adventure game music, D minor pentatonic, 104 BPM, a graveyard of shipwrecks at violet dusk. Bowed cello melody, concertina, creaking wood percussion, deep tom groove, plucked bouzouki ostinato, distant bronze bells. Mysterious but driving, sea shanty shadows. Steady tempo, no intro, no fade out, loopable. No vocals."),
 'cathedral': (88000, "Instrumental adventure game music, A minor pentatonic, 120 BPM, climbing a sunken cathedral in a giant kelp forest. Harp arpeggios, pipe organ, pulsing low strings, taiko, celesta, rising melody that keeps climbing, awe and urgency. Steady tempo, no intro, no fade out, loopable. No vocals."),
 'hermit': (88000, "Instrumental boss battle music, D minor, 140 BPM, colossal crab wearing a cathedral bell. Pounding taiko and metal percussion, tolling great bell on downbeats, aggressive low brass, frantic strings and marimba. Thrilling, heavy, playful menace. Steady tempo, no intro, no fade out, loopable. No vocals."),
 'breach': (60000, "Instrumental ambient music, D major, very slow and weightless, swimming in a sunlit ocean above the sky. Glass harmonica, soft piano, warm strings, harp glissando, distant whale-like cello. Blissful, tender, spacious, no drums, loopable, no vocals."),
 'ending': (88000, "Instrumental finale for an adventure game, D major, 92 BPM, begins with solo music box and quiet piano, grows with clarinet and strings to a full joyful orchestra with ringing bronze bells and hand drums, the sea has come home, tears of happiness, then settles gently to a music box ending. No vocals."),
}
def ledger(add=None):
    with open(LED, 'a+') as f:
        fcntl.flock(f, fcntl.LOCK_EX); f.seek(0); s = f.read(); L = json.loads(s) if s else []
        if add:
            if sum(e['kind'] == add['kind'] for e in L) >= CAP[add['kind']]: sys.exit('CAP REACHED for ' + add['kind'])
            L.append(add); f.seek(0); f.truncate(); f.write(json.dumps(L, indent=1))
        return L
def gen(kind, n):
    raw = os.path.join(RAW, f'{n}.mp3')
    if os.path.exists(raw): return print('have', n)
    if kind == 'sfx':
        s, loop, p = SFX[n]; body = {'text': p, 'duration_seconds': s, 'prompt_influence': 0.55}
        if loop: body.update(loop=True, model_id='eleven_text_to_sound_v2')
        url = 'https://api.elevenlabs.io/v1/sound-generation?output_format=mp3_44100_128'
    else:
        ms, p = MUSIC[n]; body = {'prompt': p, 'music_length_ms': ms, 'force_instrumental': True, 'model_id': 'music_v1'}; url = 'https://api.elevenlabs.io/v1/music?output_format=mp3_44100_128'
    ledger({'kind': kind, 'name': n, 'at': datetime.datetime.now(datetime.UTC).isoformat(timespec='seconds'), 'prompt': p, 'seconds': body.get('duration_seconds') or body['music_length_ms'] / 1000})  # reserve before spending
    r = subprocess.run(['curl', '-sS', '-m', '280', '-X', 'POST', url, '-H', 'content-type: application/json', '-d', json.dumps(body), '-o', raw + '.part', '-w', '%{http_code} %{content_type}'], capture_output=True, text=True)
    if r.stdout.startswith('200') and 'audio' in r.stdout: os.rename(raw + '.part', raw); print('ok', n, os.path.getsize(raw))
    else: print('FAIL', n, r.stdout, r.stderr[:200], open(raw + '.part', 'rb').read(400) if os.path.exists(raw + '.part') else '')
if __name__ == '__main__':
    sys.exit('Stopped 2026-12-25 21:15 UTC: the client account is nearly out of credits (724 left). Do not generate more without asking the Leader.')
    for n in sys.argv[2:]: gen(sys.argv[1], n)

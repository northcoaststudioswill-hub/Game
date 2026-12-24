#!/usr/bin/env python3
"""Turns recorded effects and music into what the game loads: sound/fx.mp3 (every effect, trimmed and levelled, end to end),
sound/<name>.mp3 (each place's music) and src/sound_index.js. Usage: sound_pack.py RAW_DIR   (needs all of the recordings)"""
import sys, re, json, pathlib, subprocess
sys.path.insert(0, str(pathlib.Path(__file__).parent)); from sound_make import FX, MUSIC
HERE = pathlib.Path(__file__).resolve().parent.parent; RAW = pathlib.Path(sys.argv[1]); OUT = HERE / 'sound'; OUT.mkdir(exist_ok=True); T = RAW / 'small'; T.mkdir(exist_ok=True)
VOL = {'ui': .35, 'step-snow': .3, 'step-stone': .28, 'step-grass': .25, 'step-sand': .25, 'step-wood': .3, 'step-glass': .22, 'swing': .5, 'roll': .4, 'draw': .35, 'creak': .25, 'growl': .5, 'yip': .35, 'howl': .4, 'gust': .3, 'bell': .22, 'caw': .15, 'owl': .15, 'chirp': .12, 'crackle': .15, 'pop': .15, 'page': .15, 'tick': .08, 'clink': .12, 'murmur': .1, 'chime': .5, 'word': .55, 'stair': .55, 'ward': .5, 'rumble': .7, 'slam': .9, 'stomp': .6}   # how loud each is meant to be, beside a sword's blow
ff = lambda *a: subprocess.run(['ffmpeg', '-v', 'error', '-y', *map(str, a)], check=True)
def vol(f, k): return float(re.search(k + r'_volume: (-?[\d.]+)', subprocess.run(['ffmpeg', '-i', str(f), '-af', 'volumedetect', '-f', 'null', '-'], capture_output=True, text=True).stderr).group(1))
fx, pack = {}, bytearray()
for n, q in FX.items():
    for k in range(q[0]):
        f = RAW / f'{n}.{k}.mp3'
        if not f.exists(): continue
        t = T / f.name; ff('-i', f, '-af', f'silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.004,volume={-1.5 - vol(f, "max"):.2f}dB,areverse,silenceremove=start_periods=1:start_threshold=-50dB,afade=t=in:d=0.03,areverse', '-ac', 1, '-ar', 44100, '-b:a', '80k', '-write_xing', 0, '-id3v2_version', 0, '-map_metadata', -1, t)
        b = t.read_bytes(); fx.setdefault(n, []).append([len(pack), len(b)]); pack += b
if pack: (OUT / 'fx.mp3').write_bytes(pack)
music = {}
for n in MUSIC:
    f = RAW / f'{n}.mp3'
    if f.exists(): ff('-i', f, '-af', f'volume={-19 - vol(f, "mean"):.2f}dB,alimiter=limit=0.9', '-ac', 2, '-ar', 44100, '-b:a', '96k', '-write_xing', 0, '-id3v2_version', 0, '-map_metadata', -1, OUT / f'{n}.mp3'); music[n] = [f'{n}.mp3', .6]
(HERE / 'src/sound_index.js').write_text("'use strict';\n// Made by tools/sound_pack.py: where each recorded sound is. fx: name: [[where it starts, how long in bytes], ...]; music: name: [file, how loud]\nwindow.SH.SOUNDS = " + json.dumps({'fx': fx, 'vol': VOL, 'music': music}, separators=(',', ':')) + ';\n')
print(len(fx), 'effects,', sum(map(len, fx.values())), 'takes,', round(len(pack) / 1e6, 2), 'MB;', len(music), 'pieces of music')

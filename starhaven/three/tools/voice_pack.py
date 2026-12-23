#!/usr/bin/env python3
"""Turns the recorded lines into what the game loads: each trimmed, levelled, made small, and laid end to end in the order of
the story in packs of about a megabyte (voice/00.mp3 ...), with an index of where each one is (src/voice_index.js).
Usage: voice_pack.py RAW_DIR"""
import sys, re, json, math, pathlib, subprocess, concurrent.futures as cf
sys.path.insert(0, str(pathlib.Path(__file__).parent)); import voice_lines
HERE = pathlib.Path(__file__).resolve().parent.parent; RAW = pathlib.Path(sys.argv[1]); TMP = RAW.parent / 'small'; TMP.mkdir(exist_ok=True)
def h53(s):   # the same sum as S.voice.key in voice.js
    M = 0xffffffff; a, b = 0xdeadbeef, 0x41c6ce57; u = s.encode('utf-16-le')
    for i in range(0, len(u), 2): c = u[i] | u[i + 1] << 8; a = (a ^ c) * 2654435761 & M; b = (b ^ c) * 1597334677 & M
    a = ((a ^ a >> 16) * 2246822507 & M) ^ ((b ^ b >> 13) * 3266489909 & M); b = ((b ^ b >> 16) * 2246822507 & M) ^ ((a ^ a >> 13) * 3266489909 & M)
    n = (2097151 & b) * 4294967296 + a; d = '0123456789abcdefghijklmnopqrstuvwxyz'; o = ''
    while n: n, r = divmod(n, 36); o = d[r] + o
    return o or '0'
def small(q):
    src, dst = RAW / (q['k'] + '.mp3'), TMP / (q['k'] + '.mp3')
    if not src.exists(): return None
    if not dst.exists() or dst.stat().st_mtime < src.stat().st_mtime:
        trim = 'silenceremove=start_periods=1:start_threshold=-46dB:start_silence=0.04,areverse,silenceremove=start_periods=1:start_threshold=-46dB:start_silence=0.12,areverse'
        p = subprocess.run(['ffmpeg', '-v', 'info', '-i', src, '-af', trim + ',volumedetect', '-f', 'null', '-'], capture_output=True, text=True).stderr
        mean, peak = (float(re.search(n + r': (-?[\d.]+) dB', p).group(1)) for n in ('mean_volume', 'max_volume')); g = max(-12, min(14, -20.5 - mean)); over = peak + g + 1.2   # everyone as loud as everyone else
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', src, '-af', f'{trim},volume={g:.2f}dB' + (',alimiter=limit=0.87:attack=2:release=60' if over > 0 else ''), '-ac', '1', '-ar', '44100', '-b:a', '64k', '-write_xing', '0', '-id3v2_version', '0', '-map_metadata', '-1', dst], check=True)
    d = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', dst], capture_output=True, text=True).stdout); return q, dst.read_bytes(), round(d, 2)
L = voice_lines.lines()
with cf.ThreadPoolExecutor(4) as ex: got = [g for g in ex.map(small, L) if g]
out = HERE / 'voice'; out.mkdir(exist_ok=True); [f.unlink() for f in out.glob('*.mp3')]; idx, pack, no, starts = {}, bytearray(), 0, []
for q, b, d in got:
    if len(pack) + len(b) > 1_000_000: (out / f'{no:02d}.mp3').write_bytes(pack); pack = bytearray(); no += 1
    if q['file'] == 'story': starts.append((q['line'], no))
    idx[h53(q['who'] + '|' + q['text'])] = [no, len(pack), len(b), d]; pack += b
(out / f'{no:02d}.mp3').write_bytes(pack)
s = (HERE / 'src/story.js').read_text(); first = {}   # which pack each part of the story begins in, to have it ready
for m in re.finditer(r'St\.(jump\w+) = \(\) => run\((?:async \(\) => \{.*?|)(\w+)', s):
    f = re.search(r'async function ' + m.group(2) + r'\b', s); at = s.count('\n', 0, f.start() if f else m.start()) + 1; first[m.group(1)] = next((n for l, n in starts if l >= at), 0)
first['begin'] = next((n for l, n in starts if l >= 80), 0)
(HERE / 'src/voice_index.js').write_text("'use strict';\n// Made by tools/voice_pack.py: where each spoken line is. key: [pack, where it starts, how long in bytes, in seconds]\nwindow.SH.VOICE = " + json.dumps({'first': first, 'packs': no + 1, 'at': idx}, separators=(',', ':')) + ';\n')
print(len(got), 'of', len(L), 'lines,', no + 1, 'packs,', round(sum(len(b) for _, b, _ in got) / 1e6, 1), 'MB,', round(sum(d for _, _, d in got) / 60, 1), 'minutes; begins', first)

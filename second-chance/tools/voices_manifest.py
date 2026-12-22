#!/usr/bin/env python3
"""Lists the recorded lines in second-chance/voices/ for the game: writes voices/manifest.json.

A recording is any audio file named after a line's ID (see voices/SCRIPT.md), e.g. voices/fri.open.01.mp3.
    python3 second-chance/tools/voices_manifest.py
"""
import json, os, sys
here = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'voices')
known = {l['id'] for l in json.load(open(os.path.join(here, 'lines.json')))}
files, unknown = {}, []
for f in sorted(os.listdir(here)):
    stem, ext = os.path.splitext(f)
    if ext.lower() not in ('.mp3', '.ogg', '.wav', '.m4a', '.opus', '.webm'):
        continue
    (files.__setitem__(stem, f) if stem in known else unknown.append(f))
json.dump({'lines': files}, open(os.path.join(here, 'manifest.json'), 'w'), indent=1)
print('voices/manifest.json: %d of %d lines recorded' % (len(files), len(known)))
for f in unknown:
    print('  not a line ID, left out: ' + f, file=sys.stderr)

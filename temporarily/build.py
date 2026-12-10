#!/usr/bin/env python3
"""Builds index.html: src/game.html with the show's line data (ref/data.json) dropped in.
Rebuild the data from the sitcom source with: node ref/extract.js"""
import pathlib
root = pathlib.Path(__file__).parent
s = (root / 'src/game.html').read_text(encoding='utf8')
d = (root / 'ref/data.json').read_text(encoding='utf8').replace('</', '<\\/')
assert s.count('/*@DATA*/null') == 1
(root / 'index.html').write_text(s.replace('/*@DATA*/null', d), encoding='utf8')
print('index.html', len(s) + len(d), 'bytes')

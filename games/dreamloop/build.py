#!/usr/bin/env python3
"""DREAMLOOP build: joins the modules in src/ (in the order listed in src/ORDER) into game.js.

    python3 build.py

Plain three.js (vendor/three.min.js) and WebGL, no engine: game.js is the whole game
One file per system,
joined into one script that opens from disk."""
import pathlib
root = pathlib.Path(__file__).parent
order = [l.strip() for l in (root / 'src' / 'ORDER').read_text().splitlines() if l.strip() and not l.startswith('#')]
out = ''.join((root / 'src' / name).read_text(encoding='utf8') for name in order)
(root / 'game.js').write_text(out, encoding='utf8')
print('game.js:', len(order), 'modules,', out.count('\n') + 1, 'lines')

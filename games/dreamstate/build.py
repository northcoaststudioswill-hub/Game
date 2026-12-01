#!/usr/bin/env python3
"""DREAMSTATE build: joins the dream modules in src/ (in the order listed in src/ORDER) into game.js.

    python3 build.py

The game is a Greybox 2 game: greybox.js (its own copy of the engine) boots first, then game.js runs the dream layer
on top of window.greybox (gb phases, level solids, input, hero movement). Same rule as the engine: one file per system,
joined into one script that opens from disk. Nothing in greybox.js is edited."""
import pathlib
root = pathlib.Path(__file__).parent
order = [l.strip() for l in (root / 'src' / 'ORDER').read_text().splitlines() if l.strip() and not l.startswith('#')]
out = ''.join((root / 'src' / name).read_text(encoding='utf8') for name in order)
(root / 'game.js').write_text(out, encoding='utf8')
print('game.js:', len(order), 'dream modules,', out.count('\n') + 1, 'lines')

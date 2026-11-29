#!/usr/bin/env python3
"""Greybox kit build: joins the module files in src/ (in the order listed in src/ORDER) into greybox.js.

    python3 build.py

Every module is plain code inside one shared closure, so the order matters for anything that runs at load time
(building the level, spawning creatures). Turning modules on and off is done at run time in greybox.config.js,
not here, so every game gets the same greybox.js."""
import pathlib
root = pathlib.Path(__file__).parent
order = [l.strip() for l in (root / 'src' / 'ORDER').read_text().splitlines() if l.strip()]
out = ''.join((root / 'src' / name).read_text(encoding='utf8') for name in order)
(root / 'greybox.js').write_text(out, encoding='utf8')
print('greybox.js:', len(order), 'modules,', out.count('\n') + 1, 'lines')

#!/usr/bin/env python3
"""Start a new game from the greybox kit.

    python3 new_game.py my-game              -> ../games/my-game/
    python3 new_game.py my-game --dest PATH  -> PATH/my-game/

Copies the built kit (greybox.js, creatures.js, vendor/, examples/) and the page, then adds the template's
greybox.config.js, game.js and README.md. The game keeps its own copy of the kit, so later kit changes
never alter it."""
import argparse, pathlib, re, shutil, sys
kit = pathlib.Path(__file__).resolve().parent
ap = argparse.ArgumentParser()
ap.add_argument('name')
ap.add_argument('--dest', default=str(kit.parent / 'games'))
a = ap.parse_args()
if not re.fullmatch(r'[A-Za-z0-9][A-Za-z0-9._-]*', a.name):
    sys.exit('Use letters, numbers, dots, dashes or underscores for the name.')
out = pathlib.Path(a.dest) / a.name
if out.exists():
    sys.exit(f'{out} already exists; pick another name.')
out.mkdir(parents=True)
for f in ['greybox.js', 'creatures.js']:
    shutil.copy2(kit / f, out / f)
shutil.copytree(kit / 'vendor', out / 'vendor')
shutil.copytree(kit / 'examples', out / 'examples')   # test models for the asset swap path
(out / 'models').mkdir()
(out / 'sounds').mkdir()
for f in ['greybox.config.js', 'game.js', 'README.md']:
    shutil.copy2(kit / 'templates' / 'new-game' / f, out / f)
page = (kit / 'index.html').read_text(encoding='utf8')
page = page.replace('<script src="greybox.js"></script>', '<script src="greybox.js"></script>\n<script src="game.js"></script>')
title = a.name.replace('-', ' ').replace('_', ' ').title()
page = re.sub(r'<title>.*?</title>', f'<title>{title}</title>', page)
(out / 'index.html').write_text(page, encoding='utf8')
cfg = (out / 'greybox.config.js').read_text(encoding='utf8').replace("title: 'New Game'", f"title: '{title}'")
(out / 'greybox.config.js').write_text(cfg, encoding='utf8')
print(f'New game at {out}. Open {out / "index.html"} in a browser.')

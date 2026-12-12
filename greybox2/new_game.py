#!/usr/bin/env python3
"""Start a new game on greybox 2.

    python3 new_game.py my-game                     -> ../games/my-game/
    python3 new_game.py my-game --dest PATH         -> PATH/my-game/
    python3 new_game.py my-game --from game.greybox.js   start from another game's file (its hero, cast and world)

Copies the built engine (greybox.js, vendor/) and the page, then adds the template's game.greybox.js (the game file:
title, hero, cast, world, settings), game.js (the game's own code) and README.md. The game keeps its own copy of the
engine, so later engine changes never alter it; its game file says which format it is, so a newer engine opens it."""
import argparse, json, pathlib, re, shutil, sys
kit = pathlib.Path(__file__).resolve().parent
ap = argparse.ArgumentParser()
ap.add_argument('name')
ap.add_argument('--dest', default=str(kit.parent / 'games'))
ap.add_argument('--from', dest='src', help="another game's game.greybox.js to start from")
a = ap.parse_args()
if not re.fullmatch(r'[A-Za-z0-9][A-Za-z0-9._-]*', a.name):
    sys.exit('Use letters, numbers, dots, dashes or underscores for the name.')
out = pathlib.Path(a.dest) / a.name
if out.exists():
    sys.exit(f'{out} already exists; pick another name.')
title = a.name.replace('-', ' ').replace('_', ' ').title()
out.mkdir(parents=True)
shutil.copy2(kit / 'greybox.js', out / 'greybox.js')
shutil.copytree(kit / 'vendor', out / 'vendor')
for d in ['models', 'sounds']:
    (out / d).mkdir()
for f in ['game.js', 'README.md', 'CLAUDE.md']:
    shutil.copy2(kit / 'templates' / 'new-game' / f, out / f)
shutil.copy2(kit / 'KITS.md', out / 'KITS.md')   # the engine's kit reference, for whoever works on the game
shutil.copy2(kit / 'tools' / 'ship.py', out / 'ship.py')   # python3 ship.py . -> artifact.html, ready to publish as a Claude artifact
shutil.copy2(kit / 'tools' / 'find.js', out / 'find.js')   # node find.js "wooden floor" -> the tools for it, offline
if (kit / 'catalogue' / 'index.json').exists(): shutil.copy2(kit / 'catalogue' / 'index.json', out / 'greybox-index.json')
if (kit / 'catalogue' / 'api.json').exists(): shutil.copy2(kit / 'catalogue' / 'api.json', out / 'greybox-api.json')   # node find.js --api <kit>
shutil.copy2(kit / 'CATALOG.md', out / 'CATALOG.md')   # every piece there is to place
page = (kit / 'index.html').read_text(encoding='utf8')
page = re.sub(r'<title>.*?</title>', f'<title>{title}</title>', page)
(out / 'index.html').write_text(page, encoding='utf8')


def read_game(path):
    text = pathlib.Path(path).read_text(encoding='utf8')
    m = re.search(r'window\.GREYBOX_GAME\s*=\s*(\{[\s\S]*\})\s*;?\s*$', text)
    if not m:
        sys.exit(f'{path}: not a game file (window.GREYBOX_GAME = {{ ... }})')
    return json.loads(m.group(1))


game = read_game(a.src) if a.src else read_game(kit / 'templates' / 'new-game' / 'game.greybox.js')
game['title'] = title
head = '/* The game file: everything about this game that an app can edit (title, hero, cast, world, settings). Plain data,\n' \
       '   so it opens from disk. The character builder (Character, or B) saves into it; kit.gameFile() gives it back as text. */\n'
(out / 'game.greybox.js').write_text(head + 'window.GREYBOX_GAME = ' + json.dumps(game, indent=1) + ';\n', encoding='utf8')
print(f'New game at {out}. Open {out / "index.html"} in a browser.')

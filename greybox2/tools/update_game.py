#!/usr/bin/env python3
"""Bring a game made earlier up to the current engine, without touching the game itself.

    python3 tools/update_game.py <game folder>

Copies in the newest greybox.js, vendor/, KITS.md, CATALOG.md, ship.py, find.js and the search index. The game file
(game.greybox.js), game.js, index.html and the game's own files are left alone. It then says which new things the
game could switch on (the textured look, a floor) and runs the artifact check."""
import json, pathlib, re, shutil, subprocess, sys
kit = pathlib.Path(__file__).resolve().parent.parent
if len(sys.argv) < 2: print(__doc__); sys.exit(2)
game = pathlib.Path(sys.argv[1]).resolve()
if not (game / 'greybox.js').exists(): sys.exit(str(game) + ' does not look like a Greybox game (no greybox.js)')
old = (game / 'greybox.js').read_text(errors='ignore')
was = re.search(r"const ENGINE = '([^']+)'", old)
shutil.copy2(kit / 'greybox.js', game / 'greybox.js')
if (game / 'vendor').exists(): shutil.rmtree(game / 'vendor')
shutil.copytree(kit / 'vendor', game / 'vendor')
for src, dst in (('KITS.md', 'KITS.md'), ('CATALOG.md', 'CATALOG.md'), ('tools/ship.py', 'ship.py'), ('tools/find.js', 'find.js'), ('catalogue/index.json', 'greybox-index.json'), ('catalogue/api.json', 'greybox-api.json')):
    if (kit / src).exists(): shutil.copy2(kit / src, game / dst)
print('updated', game.name, 'to the current engine' + (' (was ' + was.group(1) + ')' if was else ''))
gf = game / 'game.greybox.js'
if gf.exists():
    m = re.search(r'window\.GREYBOX_GAME\s*=\s*(\{.*\})\s*;?\s*$', gf.read_text(), re.S)
    g = json.loads(m.group(1)) if m else {}
    tips = []
    if g.get('look') != 'textured': tips.append('add "look": "textured" to the game file for floors and textures on everything ("grey" keeps the plain grid)')
    if not g.get('floor'): tips.append('add "floor": "grass" (or sand, stone, planks, tiles, asphalt, snow ...) for the ground')
    for t in tips: print('  could:', t)
subprocess.run([sys.executable, str(game / 'ship.py'), str(game), '--out', str(game / 'artifact.html')])

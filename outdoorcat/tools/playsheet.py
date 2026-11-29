#!/usr/bin/env python3
"""Builds docs/playsheet/index.html: the Outdoor Cat play sheet, one file with its pictures inside.
usage: python3 tools/playsheet.py [extra shot dir]   (shots come from test/shots, made by the tests)"""
import base64, io, pathlib, sys
from PIL import Image
root = pathlib.Path(__file__).resolve().parent.parent
dirs = [root / 'test' / 'shots', root / 'docs' / 'playsheet' / 'shots'] + [pathlib.Path(p) for p in sys.argv[1:]]
def shot(name, w=720):
    for d in dirs:
        for p in (d / name, d / name.replace('.png', '.jpg')):
            if p.exists():
                im = Image.open(p).convert('RGB'); h = int(im.height * w / im.width); im = im.resize((w, h))
                b = io.BytesIO(); im.save(b, 'JPEG', quality=78); return 'data:image/jpeg;base64,' + base64.b64encode(b.getvalue()).decode()
    raise SystemExit('missing shot: ' + name)
S = {k: shot(v) for k, v in {
 'hero': 'hero.png', 'colony': 'wilds-colony.png', 'wild': 'cine-wild.png', 'night': 'night-junk.png', 'meadow': 'night-meadow.png',
 'den': 'den-inside-built.png', 'deco': 'denlook-room.png', 'craft': 'craft.png', 'finds': 'wilds-finds.png', 'yard': 'ux-yard.png',
 'haul': 'cine-haul.png', 'map': 'map-zoom2.png', 'street': 'after-cc-street.png', 'zoo': 'after-zoo.png'}.items()}
html = open(root / 'tools' / 'playsheet.html', encoding='utf8').read()
for k, v in S.items(): html = html.replace('{{' + k + '}}', v)
out = root / 'docs' / 'playsheet' / 'index.html'; out.write_text(html, encoding='utf8'); print(out, len(html), 'bytes')

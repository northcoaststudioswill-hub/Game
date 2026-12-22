#!/usr/bin/env python3
"""Build the New Horizon pages.

Inlines data/roster.js and the images in src/assets into each page in src/,
writing self-contained HTML files next to this script:
  deck-plans.html, flood-test.html, manifest.html
Run:  python3 build.py
"""
import base64, pathlib, re

ROOT = pathlib.Path(__file__).parent
roster = (ROOT / 'data' / 'roster.js').read_text()
people = (ROOT / 'src' / 'people.js').read_text()

def b64(name):
    return base64.b64encode((ROOT / 'src' / 'assets' / name).read_bytes()).decode()

# realistic characters (Rocketbox, MIT): data/avatars/<id>.json, converted by tests/avatar-convert
import json
_avs = {p.stem: json.loads(p.read_text()) for p in sorted((ROOT / 'data' / 'avatars').glob('*.json'))} if (ROOT / 'data' / 'avatars').exists() else {}
# only the pages that show people up close carry the realistic models (about 2 MB each extra on the others)
AVATAR_PAGES = {'opening', 'flood-test', 'gallery'}
AVATARS = ('\n<script>window.NH_AVATARS = ' + json.dumps(_avs, separators=(',', ':')) + ';</script>') if _avs else ''

# the crowd's realistic bodies: one file loaded in the background by the sinking (data/crowd/<base>.json)
_crowd = {p.stem: json.loads(p.read_text()) for p in sorted((ROOT / 'data' / 'crowd').glob('*.json'))} if (ROOT / 'data' / 'crowd').exists() else {}
if _crowd:
    (ROOT / 'crowd-avatars.js').write_text('window.NH_CROWD_DATA = ' + json.dumps(_crowd, separators=(',', ':')) + ';\nif (window.NH_CROWD_READY) window.NH_CROWD_READY();\n')
    print('built crowd-avatars.js', (ROOT / 'crowd-avatars.js').stat().st_size // 1024, 'KB')
for src in sorted((ROOT / 'src').glob('*.src.html')):
    html = src.read_text()
    html = html.replace('<!--ROSTER-->', '<script>\n' + roster + '\n</script>')
    html = html.replace('<!--PEOPLE-->', '<script>\n' + (ROOT / 'src' / 'greybox-moves.js').read_text() + '\n' + (ROOT / 'src' / 'rig.js').read_text() + '\n' + (ROOT / 'src' / 'post.js').read_text() + '\n</script>\n<script>\n' + people + '\n' + (ROOT / 'src' / 'anim.js').read_text() + '\n' + (ROOT / 'src' / 'avatar.js').read_text() + '\n</script>' + (AVATARS if src.name.split('.')[0] in AVATAR_PAGES else ''))
    html = html.replace('<!--AUDIO-->', '<script>\n' + (ROOT / 'src' / 'audio.js').read_text() + '\n</script>')  # procedural sound engine (NH_AUDIO)
    html = html.replace('HERO_B64', b64('hero.jpg'))
    html = re.sub(r'TH_([a-z]+)', lambda m: b64('thumb-%s.jpg' % m.group(1)), html)
    out = ROOT / src.name.replace('.src.html', '.html')
    # every page takes an Xbox controller (src/pad.js), added last so the page's NH_PADCFG is already set
    pad = (ROOT / 'src' / 'pad.js').read_text()
    html = html + '\n<script>\n' + pad + '\n</script>\n'
    # every page stands on its own (the hosted build serves supporting pages as written): doctype, charset, viewport
    if not html.lstrip().lower().startswith('<!doctype'):
        html = '<!doctype html>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n' + html
    out.write_text(html)
    print('built', out.name, len(html) // 1024, 'KB')

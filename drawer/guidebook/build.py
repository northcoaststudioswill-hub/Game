#!/usr/bin/env python3
"""Builds the Drawerbound guide book (drawer/GUIDEBOOK.html), an interactive old-magazine-style manual.
Inputs: guidebook/template.html, guidebook/data.json (pulled from the game by guidebook/extract.js),
CHARACTER-BIBLE.md (the roster text), and the pictures in guidebook/img/."""
import json, re, base64, pathlib
root = pathlib.Path(__file__).parent
drawer = root.parent
data = json.loads((root / 'data.json').read_text())

# ---- the roster text from the character bible ----
bible = (drawer / 'CHARACTER-BIBLE.md').read_text()
names = {c['name']: c['id'] for c in data['cast']}
roster = {}
for m in re.finditer(r'^## ([^\n]+?): "([^\n]+?)"\n(.*?)(?=^## |\Z)', bible, re.S | re.M):
    name, nick, body = m.group(1), m.group(2), m.group(3)
    if name not in names: continue
    f = {}
    for line in body.split('\n'):
        mm = re.match(r'- \*\*(.+?)(?: [✅🟡❓])?:\*\* (.*)', line)
        if mm: f[mm.group(1).strip()] = re.sub(r'\s*[✅🟡❓]', '', mm.group(2)).strip()
    roster[names[name]] = {'nick': nick, **f}
# the personality-layer table (eyes, sparkle, idle routines, naps)
layer = {}
tm = re.search(r'\| Toy \| Eyes \| Sparkle \| Idle routines \| Nods off\? \|\n\|[-| ]+\|\n((?:\|.*\n)+)', bible)
if tm:
    for row in tm.group(1).strip().split('\n'):
        c = [x.strip() for x in row.strip('|').split('|')]
        if c[0] in names: layer[names[c[0]]] = {'eyes': c[1], 'sparkle': c[2], 'idles': c[3], 'naps': c[4]}
# the basis table (who each toy borrows from)
basis = {}
glance = bible[bible.index('## The 12 at a glance'):bible.index('\n## ', bible.index('## The 12 at a glance') + 5)]
for row in re.findall(r'^\| (.+?) \| (.+?) \| (.+?) \| (.+?) \| (.+?) \|$', glance, re.M):
    if row[0] in names: basis[names[row[0]]] = {'basis': row[1], 'role': row[2], 'diff': row[3]}
data['roster'] = roster; data['layer'] = layer; data['basis'] = basis
data['lore'] = (drawer / 'LORE-BIBLE.md').read_text()

# ---- pictures, embedded ----
imgs = {}
for p in sorted((root / 'img').glob('*.jpg')):
    imgs[p.stem] = 'data:image/jpeg;base64,' + base64.b64encode(p.read_bytes()).decode()
data['img'] = imgs

page = (root / 'template.html').read_text()
page = page.replace('/*@DATA*/null', json.dumps(data, ensure_ascii=False).replace('</', '<\\/'))
(drawer / 'GUIDEBOOK.html').write_text(page)
print('drawer/GUIDEBOOK.html', len(page) // 1024, 'KB', len(roster), 'toys in the bible')

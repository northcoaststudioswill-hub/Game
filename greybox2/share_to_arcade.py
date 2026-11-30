#!/usr/bin/env python3
"""Share a greybox game to the North Coast Arcade: package it the way the arcade keeps games, with a cover and its
catalog entry. It writes files; it does not publish (publish the arcade afterwards, as you normally would).

    python3 share_to_arcade.py ../games/my-game --arcade path/to/arcade     add or update it in a copy of the arcade
    python3 share_to_arcade.py ../games/my-game --out arcade-ready/          just the files, to add by hand
    python3 share_to_arcade.py .                                             this kit's own playground (Greybox 2)

The arcade's layout: games/<id>/ (the game's own files), hub/covers/<id>.jpg (a 16:9 cover) and an entry in
hub/catalog.js (title, tagline, description, how to play, shelves). The entry comes from the game file's "arcade":

    "arcade": { "id": "my-game", "tagline": "...", "desc": "...", "status": "...", "play": "...",
                "shelves": ["action", "phone", "prototypes"], "facts": [["Controls", "..."]] }

or from the options (--id, --tagline, --desc ...); the title is the game file's. Options:
    --cover-at "x,y,z"    stand the hero there for the cover (default: where the game starts)
    --no-cover            skip the cover (keeps an existing one)
    --dry-run             say what it would do
Needs python3; the cover needs Playwright with Chromium (cd tests && npm install), as the tests do. """
import argparse, datetime, json, pathlib, re, shutil, subprocess, sys, tempfile

KIT = pathlib.Path(__file__).resolve().parent
ap = argparse.ArgumentParser()
ap.add_argument('game', help='a game folder (made by new_game.py), or . for this kit')
ap.add_argument('--arcade', help="the arcade's files (games/, hub/catalog.js, hub/covers/)")
ap.add_argument('--out', help='write an arcade-ready bundle here instead')
for k in ['id', 'tagline', 'desc', 'status', 'play']:
    ap.add_argument('--' + k)
ap.add_argument('--shelves', help='comma-separated shelf ids (default from the game file, else action,phone,prototypes)')
ap.add_argument('--cover-at')
ap.add_argument('--no-cover', action='store_true')
ap.add_argument('--dry-run', action='store_true')
a = ap.parse_args()
if bool(a.arcade) == bool(a.out):
    sys.exit('Give --arcade (a copy of the arcade to update) or --out (a folder for the files), one of them.')

src = pathlib.Path(a.game).resolve()
if not (src / 'index.html').exists() or not (src / 'greybox.js').exists():
    sys.exit(f'{src}: not a greybox game (index.html and greybox.js are missing)')


def read_game(path):
    if not path.exists():
        return {}
    m = re.search(r'window\.GREYBOX_GAME\s*=\s*(\{[\s\S]*\})\s*;?\s*$', path.read_text(encoding='utf8'))
    return json.loads(m.group(1)) if m else {}


game = read_game(src / 'game.greybox.js')
meta = dict(game.get('arcade') or {})
for k in ['id', 'tagline', 'desc', 'status', 'play']:
    if getattr(a, k):
        meta[k] = getattr(a, k)
title = game.get('title') or src.name.replace('-', ' ').title()
gid = meta.get('id') or re.sub(r'[^a-z0-9]+', '-', title.lower()).strip('-')
if not re.fullmatch(r'[a-z0-9][a-z0-9-]*', gid):
    sys.exit(f'{gid}: an arcade id is lower-case letters, numbers and dashes')
shelves = (a.shelves.split(',') if a.shelves else meta.get('shelves')) or ['action', 'phone', 'prototypes']
modules = [k for k, v in (game.get('modules') or {}).items() if v]
entry = {
    'id': gid, 'title': title, 'kind': 'game', 'prototype': True,
    'tagline': meta.get('tagline') or 'A greybox game.',
    'desc': meta.get('desc') or (title + ' on the greybox engine' + (' (' + ', '.join(modules) + ')' if modules else '') + '.'),
    'path': f'games/{gid}/index.html', 'status': meta.get('status') or 'Greybox prototype',
    'updated': datetime.date.today().isoformat(),
    'play': meta.get('play') or 'Phone, keyboard and mouse, or Xbox controller',
}
if meta.get('facts'):
    entry['facts'] = meta['facts']

root = pathlib.Path(a.arcade or a.out).resolve()
dest = root / 'games' / gid
cover = root / 'hub' / 'covers' / (gid + '.jpg')
print(f'{title} -> {dest.relative_to(root.parent) if root.parent in dest.parents else dest}')
if a.dry_run:
    print(json.dumps(entry, indent=1)); print('shelves:', ', '.join(shelves)); sys.exit(0)

# ---- the game's files (only what it runs on)
if dest.exists():
    shutil.rmtree(dest)
dest.mkdir(parents=True)
for f in ['index.html', 'greybox.js', 'game.greybox.js', 'game.js', 'world.png']:
    if (src / f).exists():
        shutil.copy2(src / f, dest / f)
for d in ['vendor', 'models', 'sounds']:
    if (src / d).is_dir() and any((src / d).iterdir()):
        shutil.copytree(src / d, dest / d)
size = sum(p.stat().st_size for p in dest.rglob('*') if p.is_file())
print(f'  files: {sum(1 for p in dest.rglob("*") if p.is_file())} ({size / 1e6:.1f} MB)')

# ---- the cover: the game itself, at 16:9, from where it starts (or --cover-at)
if not a.no_cover:
    cover.parent.mkdir(parents=True, exist_ok=True)
    at = [float(v) for v in a.cover_at.split(',')] if a.cover_at else None
    script = """
const path = require('path');
let chromium;
try { ({ chromium } = require('playwright')); } catch (e) { ({ chromium } = require(path.join(%(kit)s, 'tests', 'node_modules', 'playwright'))); }
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: 1280, height: 720 } });
  await p.goto('file://' + %(page)s);
  await p.waitForFunction(() => window.greybox && window.greybox.test, null, { timeout: 30000 });
  await p.evaluate((at) => {
    greybox.test.hold(true);
    if (at) greybox.kit.teleport(at[0], at[1], at[2]);
    for (const id of ['info', 'tools', 'touch', 'prompt', 'toast']) { const el = document.getElementById(id); if (el) el.style.visibility = 'hidden'; }
    greybox.test.step(90, { render: true });
  }, %(at)s);
  await p.screenshot({ path: %(out)s, type: 'jpeg', quality: 82 });
  await b.close();
})().catch((e) => { console.error(e); process.exit(1); });
""" % {'kit': json.dumps(str(KIT)), 'page': json.dumps(str(dest / 'index.html')), 'at': json.dumps(at), 'out': json.dumps(str(cover))}
    with tempfile.NamedTemporaryFile('w', suffix='.js', delete=False) as tf:
        tf.write(script)
    r = subprocess.run(['node', tf.name], capture_output=True, text=True, cwd=str(KIT / 'tests'))
    pathlib.Path(tf.name).unlink()
    print('  cover: ' + (str(cover) if r.returncode == 0 else 'could not make one (' + (r.stderr.strip().splitlines() or ['?'])[-1][:120] + ')'))

# ---- the catalog entry
def js(v):
    return json.dumps(v, ensure_ascii=False)


item = '  { ' + ', '.join(f'{k}: {js(v)}' for k, v in entry.items()) + ' },\n'
if a.out:
    (root / 'catalog-entry.js').write_text('// Add to ITEMS in hub/catalog.js, and the id to these shelves: ' + ', '.join(shelves) + '\n' + item, encoding='utf8')
    print('  catalog entry: ' + str(root / 'catalog-entry.js'))
    sys.exit(0)
cat_path = root / 'hub' / 'catalog.js'
if not cat_path.exists():
    sys.exit(f'{cat_path}: no catalog (is --arcade the arcade\'s folder?)')
cat = cat_path.read_text(encoding='utf8')


def item_span(text, ident):   # where an item { id: 'x', ... } starts and ends (brace counting, strings skipped)
    m = re.search(r"\n(\s*)\{\s*id:\s*['\"]" + re.escape(ident) + r"['\"]", text)
    if not m:
        return None
    i, depth, quote = m.start() + 1, 0, None
    j = text.index('{', i)
    while j < len(text):
        ch = text[j]
        if quote:
            if ch == '\\':
                j += 1
            elif ch == quote:
                quote = None
        elif ch in '\'"`':
            quote = ch
        elif ch == '{':
            depth += 1
        elif ch == '}':
            depth -= 1
            if depth == 0:
                end = j + 1
                if text[end:end + 1] == ',':
                    end += 1
                if text[end:end + 1] == '\n':
                    end += 1
                return i, end
        j += 1
    return None


span = item_span(cat, gid)
if span:   # update only what was given (and the date); the rest of the entry stays as it was
    given = {k: entry[k] for k in ['tagline', 'desc', 'status', 'play'] if meta.get(k)}
    given.update(updated=entry['updated'], path=entry['path'], title=entry['title'])
    if meta.get('facts'):
        given['facts'] = entry['facts']
    old = cat[span[0]:span[1]]
    text = old
    for k, v in given.items():
        m = re.search(r'(\b' + k + r":\s*)(['\"`])(?:\\.|(?!\2).)*\2", text, re.S) if k != 'facts' else None
        if m:
            text = text[:m.start()] + m.group(1) + js(v) + text[m.end():]
        elif not re.search(r'\b' + k + r':', text):
            close = text.rstrip().rstrip(',').rstrip().rfind('}')
            text = text[:close].rstrip() + ', ' + k + ': ' + js(v) + ' ' + text[close:]
    cat = cat[:span[0]] + text + cat[span[1]:]
    print('  catalog: updated ' + gid + ' (' + ', '.join(given) + ')')
else:
    anchor = cat.find('const ITEMS = [')
    if anchor < 0:
        sys.exit('hub/catalog.js: no ITEMS list')
    nl = cat.index('\n', cat.index('// ---', anchor) if '// ---' in cat[anchor:anchor + 400] else anchor) + 1
    cat = cat[:nl] + item + '\n' + cat[nl:]
    print('  catalog: added ' + gid)
for sh in shelves:   # put it on its shelves (first in the row)
    m = re.search(r"\{\s*id:\s*'" + re.escape(sh) + r"',\s*label:[^}]*?games:\s*\[([^\]]*)\]", cat)
    if not m:
        print(f'  (no shelf {sh})'); continue
    ids = [s.strip().strip("'\"") for s in m.group(1).split(',') if s.strip()]
    if gid in ids:
        continue
    new = "'" + gid + "'" + (', ' + m.group(1).strip() if m.group(1).strip() else '')
    cat = cat[:m.start(1)] + new + cat[m.end(1):]
cat_path.write_text(cat, encoding='utf8')
print('Done. Publish the arcade to share it.')

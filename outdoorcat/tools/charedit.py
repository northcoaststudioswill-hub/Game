#!/usr/bin/env python3
"""Rebuilds the character editor, docs/charedit/index.html, from the game's own source.

    python3 tools/charedit.py          (from outdoorcat/)

The page is tools/charedit.html (the editor's own look and code) with the game's engine, rig and
character builders pasted in, so it always draws the characters exactly as the game does. Run it again
after changing any model. The builders are cut out of their files by name (see TAKE below); if one is
renamed or moved, this script says which and stops."""
import re, json, pathlib, sys
root = pathlib.Path(__file__).resolve().parent.parent
src = root / 'src'
eng = root.parent / 'rootdeep64' / 'src'

def read(p): return p.read_text(encoding='utf8')
def strip(s): return s.replace("'use strict';\n", '', 1).rstrip('\n')

def block_end(s, i):
    """index just past the bracket block that opens at s[i] ('{' or '['), skipping strings and comments"""
    depth, n = 0, len(s)
    while i < n:
        c = s[i]
        if c in '\'"`':
            q = c; i += 1
            while i < n and s[i] != q:
                i += 2 if s[i] == '\\' else 1
        elif s.startswith('/*', i):
            i = s.index('*/', i) + 1
        elif s.startswith('//', i) and (i == 0 or s[i - 1] not in ':\\'):
            i = s.index('\n', i)
        elif c in '{[(':
            depth += 1
        elif c in '}])':
            depth -= 1
            if depth == 0:
                return i + 1
        i += 1
    raise ValueError('unbalanced')

def func(s, name, f):
    m = re.search(r'^function ' + name + r'\(', s, re.M)
    if not m: sys.exit('charedit: function %s not found in %s' % (name, f))
    return s[m.start():block_end(s, s.index('{', m.end()))]

def const(s, name, f):
    m = re.search(r'^const ' + name + r'=', s, re.M)
    if not m: sys.exit('charedit: const %s not found in %s' % (name, f))
    e = block_end(s, m.end())
    return s[m.start():e] + ';'

def line(s, start, f):
    m = re.search(r'^' + re.escape(start) + r'.*$', s, re.M)
    if not m: sys.exit('charedit: line "%s" not found in %s' % (start, f))
    return m.group(0)

# what the editor needs from each game file
TAKE = [
    ('data.js', [('const', 'COATS'), ('const', 'COLLARS'), ('const', 'FOES')]),
    ('models.js', [('line', 'const MESH={}'), ('line', "const K="), ('func', 'buildCast'), ('func', 'mkCat'),
                   ('line', 'const CATM={}'), ('func', 'catModel'), ('func', 'buildAnimals')]),
    ('goodcat.js', [('func', 'buildGood')]),
    ('neighbors.js', [('func', 'buildNeighbors')]),
    ('south.js', [('func', 'buildSouth')]),
    ('traffic.js', [('func', 'buildTraffic')]),
    ('teamjobs.js', [('func', 'buildTeam')]),
    ('scenes.js', [('func', 'drawBeast'), ('func', 'catPose')]),
]

def main():
    parts = ['/* ---- Rootdeep 64 engine.js ---- */', strip(read(eng / 'engine.js')),
             '/* ---- Rootdeep 64 anim.js ---- */', strip(read(eng / 'anim.js'))]
    for f, items in TAKE:
        s = read(src / f)
        parts.append('/* ---- outdoorcat/src/%s ---- */' % f)
        for kind, name in items:
            parts.append({'const': const, 'func': func}.get(kind, line)(s, name, f))
    parts += ['/* ---- outdoorcat/src/charmods.js ---- */', strip(read(src / 'charmods.js'))]
    game = '\n'.join(parts)
    # names people know them by: the neighbours' and the animals' own name tags
    nb = read(src / 'neighbors.js')
    names = {k: n for k, n in re.findall(r"^([A-Z]+):\{n:'([^']*)'", nb, re.M)}
    meta = {'nbs': names, 'built': __import__('datetime').date.today().isoformat()}
    page = read(root / 'tools' / 'charedit.html')
    assert page.count('/*@GAME*/') == 1 and page.count('/*@META*/') == 1
    page = page.replace('/*@META*/', 'const META=' + json.dumps(meta).replace('<', '\\u003c') + ';')
    page = page.replace('/*@GAME*/', lambda_safe(game))
    # docs/charedit/index.html opens on its own; --bare PATH also writes the page without the document
    # skeleton, which is the form the claude.ai Artifact publisher wants
    out = root / 'docs' / 'charedit' / 'index.html'
    out.parent.mkdir(parents=True, exist_ok=True)
    head = ('<!doctype html>\n<html lang="en"><head><meta charset="utf-8">'
            '<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"></head><body>\n')
    out.write_text(head + page + '\n</body></html>\n', encoding='utf8')
    print(out.relative_to(root), len(page), 'bytes')
    if '--bare' in sys.argv:
        bare = pathlib.Path(sys.argv[sys.argv.index('--bare') + 1])
        bare.write_text(page, encoding='utf8')
        print(bare, 'written')

def lambda_safe(s):
    assert '</script' not in s.lower()
    return s

if __name__ == '__main__':
    main()

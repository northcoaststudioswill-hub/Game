#!/usr/bin/env python3
"""Build Kip & Moxie: Concrete Kingdom into one self-contained file: rebound.html.

    cd rebound && python3 build.py

The source (index.html + js/ + css/ + vendor/) needs a web server because it uses ES modules.
rebound.html needs nothing: it opens straight from disk, from a phone's Files app, inside an
iframe, or from any host, with three.js, every module and the stylesheet inlined. No CDN.

How: each module becomes a function scope that returns its exports, emitted in dependency order
into one classic <script>. That only works for the plain module style the game uses, so the
build refuses (with the reason) anything else: default exports, export lists, `export let`,
dynamic import(), import.meta, or an import cycle. Fonts still come from Google Fonts when
online; offline the page falls back to system fonts.

Recorded songs (music/*.mp3) and voice lines (voice/*.mp3) are NOT inlined: they stay files next to
rebound.html and must be shipped with it. The build writes which ones exist into the page, so it only
asks for files that are there; with none, the game uses its synthesized music and babble.
"""
import json
import os
import re
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
JS = os.path.join(HERE, 'js')
OUT = os.path.join(HERE, 'rebound.html')

IMPORT = re.compile(r"^import\s+(\{[^}]*\}|\*\s+as\s+[A-Za-z_$][\w$]*|[A-Za-z_$][\w$]*)\s+from\s+'([^']+)';?[ \t]*$", re.M)
EXPORT = re.compile(r"^export\s+(class|const|function|async function)\s+([A-Za-z_$][\w$]*)", re.M)


def fail(msg):
    sys.exit('build.py: ' + msg)


STR = re.compile(r"'(?:\\.|[^'\\\n])*'|\"(?:\\.|[^\"\\\n])*\"|`(?:\\.|[^`\\])*`")
CODE = re.compile(r"\b(?:if|for|while) \(.*\) *(?:\{|\w+[.(=])|; *(?:if|for|const|let|return)\b|\bp\.s\(|\w\(.*\)\.\w+\(.*\);")
def swallowed(name, src):
    """A // comment dropped into the middle of a long line silently switches off the code after it. That has happened
    three times (every passer-by vanished; Kip was pulled into the mall from across the map), so the build refuses it."""
    for n, line in enumerate(src.split('\n'), 1):
        t = STR.sub(lambda m: '_' * len(m.group(0)), line)
        k = re.search(r'(?<!:)//(.*)$', t)
        if k and t[:k.start()].strip() and CODE.search(k.group(1)):
            fail(f'{name}:{n}: there is code after a // comment: {line[k.start():][:120]}')


def read(p):
    with open(p, encoding='utf-8') as f:
        return f.read()


def mod_var(name):
    return '__m_' + re.sub(r'\W', '_', name[:-3])


def convert(name, src):
    """Return (deps, js) for one module: imports become destructuring, exports a returned object."""
    for bad, why in ((r'^export\s+default\b', 'default export'), (r'^export\s*\{', 'export list'),
                     (r'^export\s+(let|var)\b', 'export let/var (live binding)'), (r'^export\s*\*', 'export *'),
                     (r'\bimport\s*\(', 'dynamic import()'), (r'\bimport\.meta\b', 'import.meta')):
        if re.search(bad, src, re.M):
            fail(f'{name}: unsupported module syntax ({why}). Keep to "import {{ a }} from \'./x.js\'" and "export const|function|class".')
    deps, lines = [], []

    def imp(m):
        what, frm = m.group(1), m.group(2)
        if frm in ('three', './three.js'):  # js/three.js fetches three from a CDN; the build inlines vendor/ instead
            target = '__three'
        elif frm.startswith('./') and frm.endswith('.js') and '/' not in frm[2:]:
            deps.append(frm[2:]); target = mod_var(frm[2:])
        else:
            fail(f'{name}: import from {frm!r} is not a sibling module or three')
        if what.startswith('*') or re.match(r'^[A-Za-z_$][\w$]*$', what):
            return f'const {what.split()[-1]} = {target};'
        parts = []
        for p in what.strip('{} \n').split(','):
            p = p.strip()
            if not p:
                continue
            a = re.match(r'^([A-Za-z_$][\w$]*)(?:\s+as\s+([A-Za-z_$][\w$]*))?$', p)
            if not a:
                fail(f'{name}: cannot read import {p!r}')
            parts.append(a.group(1) + (': ' + a.group(2) if a.group(2) else ''))
        return 'const { ' + ', '.join(parts) + ' } = ' + target + ';'

    body = IMPORT.sub(imp, src)
    if re.search(r'^\s*import\s', body, re.M):
        fail(f'{name}: an import statement the build cannot read (one import per line, single quotes)')
    names = [m.group(2) for m in EXPORT.finditer(body)]
    body = EXPORT.sub(lambda m: m.group(1) + ' ' + m.group(2), body)
    if re.search(r'^\s*export\s', body, re.M):
        fail(f'{name}: an export the build cannot read')
    lines.append(f'// ---- js/{name}')
    lines.append(f'const {mod_var(name)} = (function () {{')
    lines.append('"use strict";')
    lines.append(body.rstrip())
    lines.append('return { ' + ', '.join(names) + ' };')
    lines.append('})();')
    return deps, '\n'.join(lines)


def three_js():
    src = read(os.path.join(HERE, 'vendor', 'three.module.min.js'))
    m = re.search(r'export\s*\{([^}]*)\};?\s*$', src)
    if not m or src.count('export{') + src.count('export {') != 1 or re.search(r'\bimport\s*[\s{*(.]', src[:m.start()]):
        fail('vendor/three.module.min.js: expected one trailing export{...} and no imports')
    pairs = []
    for p in m.group(1).split(','):
        a = re.match(r'^\s*([\w$]+)(?:\s+as\s+([\w$]+))?\s*$', p)
        if not a:
            fail(f'three export {p!r}')
        pairs.append(f'{a.group(2) or a.group(1)}: {a.group(1)}')
    lic = re.match(r'\s*/\*\*[\s\S]*?\*/', src)
    head = lic.group(0).strip() + '\n' if lic else ''
    return head + '// ---- vendor/three.module.min.js (MIT, see vendor/THREE_LICENSE)\nconst __three = (function () {\n"use strict";\n' + \
        src[lic.end() if lic else 0:m.start()].strip() + '\nreturn Object.freeze({ ' + ', '.join(pairs) + ' });\n})();'


def bundle():
    order, done, visiting, chunks = [], set(), [], {}

    def visit(name):
        if name in done:
            return
        if name in visiting:
            fail('import cycle: ' + ' -> '.join(visiting[visiting.index(name):] + [name]))
        p = os.path.join(JS, name)
        if not os.path.exists(p):
            fail(f'missing module js/{name}')
        visiting.append(name)
        swallowed(name, read(p)); deps, js = convert(name, read(p))
        for d in deps:
            visit(d)
        visiting.pop(); done.add(name); order.append(name); chunks[name] = js

    visit('main.js')
    return order, '\n\n'.join(chunks[n] for n in order)


def main():
    html = read(os.path.join(HERE, 'index.html'))
    css = read(os.path.join(HERE, 'css', 'style.css'))
    order, app = bundle()
    unused = sorted(set(f for f in os.listdir(JS) if f.endswith('.js')) - set(order) - {'three.js'})
    script = three_js() + '\n\n' + app
    if '</script' in script.lower():
        fail('a module contains "</script", which would end the inline script early')

    def swap(pattern, new, what):
        nonlocal html
        html, n = re.subn(pattern, lambda _m: new, html, flags=re.S)
        if n != 1:
            fail(f'index.html: expected exactly one {what}, found {n}')

    swap(r'<link rel="stylesheet" href="css/style.css">', '<style>\n' + css + '\n</style>', 'stylesheet link')
    swap(r'[ \t]*<!-- three.js r170 comes from a CDN[^\n]*-->\n', '', 'three.js CDN comment')
    swap(r'<script type="module" src="js/main.js"></script>',
         '<script>\n// Kip & Moxie: Concrete Kingdom, single-file build made by build.py from js/. Edit js/, then run python3 build.py.\n'
         + script + '\n</script>', 'main.js module tag')
    html = html.replace('<meta charset="utf-8">', '<meta charset="utf-8">\n<meta name="generator" content="rebound/build.py">', 1)
    # recorded voice lines (VOICE.md): the page only asks for files that exist, so a build with none makes no
    # requests at all. voice/list.json is written too, for the unbuilt page (index.html) to read.
    vdir = os.path.join(HERE, 'voice')
    vids = sorted(f[:-4] for f in os.listdir(vdir) if f.endswith('.mp3')) if os.path.isdir(vdir) else []
    if os.path.isdir(vdir):
        with open(os.path.join(vdir, 'list.json'), 'w', encoding='utf-8') as f:
            json.dump(vids, f)
    if '/*@VOICE_FILES*/null' not in html:
        fail('voice.js lost its /*@VOICE_FILES*/null marker')
    html = html.replace('/*@VOICE_FILES*/null', json.dumps(vids))
    # recorded songs (MUSIC.md), the same way: music/*.mp3 -> the page's list and music/list.json
    mdir = os.path.join(HERE, 'music')
    mids = sorted(f[:-4] for f in os.listdir(mdir) if f.endswith('.mp3')) if os.path.isdir(mdir) else []
    if os.path.isdir(mdir):
        with open(os.path.join(mdir, 'list.json'), 'w', encoding='utf-8') as f:
            json.dump(mids, f)
    if '/*@MUSIC_FILES*/null' not in html:
        fail('audio.js lost its /*@MUSIC_FILES*/null marker')
    html = html.replace('/*@MUSIC_FILES*/null', json.dumps(mids))
    with open(OUT, 'w', encoding='utf-8') as f:
        f.write(html)
    print(json.dumps({'out': os.path.relpath(OUT, HERE), 'bytes': len(html.encode()), 'modules': len(order), 'voice_files': len(vids), 'songs': len(mids),
                      'unused_modules': unused}))


if __name__ == '__main__':
    main()

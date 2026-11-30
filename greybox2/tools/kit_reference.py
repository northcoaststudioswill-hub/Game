#!/usr/bin/env python3
"""Writes KITS.md: one compact reference of every module, made from the modules themselves (the comment at the top of
each file, what it needs, whether it is on, and the kit calls it adds). build.py runs it, so it never goes stale.
    python3 tools/kit_reference.py            -> KITS.md"""
import pathlib, re
root = pathlib.Path(__file__).resolve().parent.parent
LAYERS = ['core', 'body', 'kits', 'content']
out = ['# Greybox 2 kit reference', '',
       'Made by `tools/kit_reference.py` from the modules themselves (each file\'s top comment, its needs and its kit calls). '
       'Do not edit by hand: change the module\'s comment and run `python3 build.py`.', '',
       'Every module: name, layer, on by default or switched on with `"modules": { "<name>": true }`, what it needs, and the `kit` calls it adds '
       '(`window.greybox.kit.<call>`). Game-file sections and things are in the description.', '']
def files():
    for layer in LAYERS:
        base = root / 'src' / layer
        for f in sorted(base.rglob('*.js')):
            yield layer, f
seen = set()
boot = (root / 'src' / 'runtime' / 'boot.js').read_text()
core = sorted(set(re.findall(r'KIT\.([A-Za-z_]\w*)\s*=', boot)), key=str.lower)
out += ['## runtime (always there)', '', '*the boot: things, events, settings, the game file*', '',
        'kit: ' + ', '.join('`' + q + '`' for q in core), '']
for layer, f in files():
    text = f.read_text()
    m = re.search(r"GB\.module\('([\w-]+)',\s*\{([^}]*)\}", text)
    if not m:
        continue
    name, opts = m.group(1), m.group(2)
    if name in seen:   # content split over several files: the first file has the header
        continue
    seen.add(name)
    head = text[:m.start()]
    c = re.search(r'/\*(.*?)\*/', head, re.S)
    desc = re.sub(r'\n\s*', '\n', c.group(1)).strip() if c else ''
    needs = re.search(r"needs:\s*\[([^\]]*)\]", opts)
    uses = re.search(r"uses:\s*\[([^\]]*)\]", opts)
    on = 'off (switch on)' if re.search(r'on:\s*false', opts) else 'on'
    if layer == 'content':
        on = 'off (content pack: switch on)'
    # kit calls: keys of every "kit: {" object in the module's files (its own folder for split content)
    src = text
    if f.parent.name not in LAYERS:   # a split module: all its files
        src = '\n'.join(q.read_text() for q in sorted(f.parent.glob('*.js')))
    calls = set()
    for km in re.finditer(r'\bkit:\s*\{', src):
        i, depth, j = km.end(), 1, km.end()
        while j < len(src) and depth:
            depth += {'{': 1, '}': -1}.get(src[j], 0); j += 1
        body = src[i:j - 1]
        # top-level keys only (nested bodies blanked out)
        depth2, token = 0, ''
        for ch in body:
            if ch in '{([': depth2 += 1
            elif ch in '})]': depth2 -= 1
            if depth2 == 0: token += ch
            elif token and not token.endswith(' '): token += ' '
        for part in token.split(','):
            km2 = re.match(r'\s*(?:get\s+|set\s+)?([A-Za-z_$][\w$]*)\s*(?::|\(|$)', part)
            if km2: calls.add(km2.group(1))
    clean = lambda s: ', '.join(q.strip().strip("'") for q in s.split(',') if q.strip()) if s else ''
    out.append('## ' + name)
    out.append('')
    meta = '*' + layer + ' · ' + on + (' · needs ' + clean(needs.group(1)) if needs and needs.group(1).strip() else '') + \
           (' · uses ' + clean(uses.group(1)) if uses and uses.group(1).strip() else '') + '*'
    out.append(meta)
    out.append('')
    if desc:
        out.append('```')
        out.append(desc)
        out.append('```')
        out.append('')
    if calls:
        out.append('kit: ' + ', '.join('`' + q + '`' for q in sorted(calls, key=str.lower)))
        out.append('')
(root / 'KITS.md').write_text('\n'.join(out))
print('KITS.md:', len(seen), 'modules')

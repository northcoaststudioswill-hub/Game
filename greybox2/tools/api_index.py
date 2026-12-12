#!/usr/bin/env python3
"""Writes catalogue/api.json: every module's interface read from the source, so an agent can use a kit without opening
its file. Per module: file, layer, on/off, needs, uses, the header comment, kit calls with their arguments, the events it
emits (with the arguments it passes) and listens to, the things it defines, the game-file sections it reads, what it
shares with other modules (gb.<name>.<x>), its notes from KIT_NOTES.md and the specs that exercise it.
build.py runs it. Read it with:  node tools/find.js --api <kit> | --event <name> | --call <name> | --kits | --events"""
import pathlib, re, json
root = pathlib.Path(__file__).resolve().parent.parent
LAYERS = ['core', 'body', 'kits', 'content']

def split_top(body):
    """the top-level, comma-separated parts of an object or argument body (nested brackets and strings kept whole)"""
    parts, depth, cur, q, i = [], 0, '', None, 0
    while i < len(body):
        ch = body[i]
        if q:
            cur += ch
            if ch == '\\': cur += body[i + 1:i + 2]; i += 1
            elif ch == q: q = None
        elif ch in '\'"`': q = ch; cur += ch
        elif ch in '{([': depth += 1; cur += ch
        elif ch in '})]': depth -= 1; cur += ch
        elif ch == ',' and depth == 0: parts.append(cur); cur = ''
        else: cur += ch
        i += 1
    if cur.strip(): parts.append(cur)
    return parts

def block(src, start):
    """the text inside the bracket that opens at src[start]"""
    op = src[start]; cl = {'{': '}', '(': ')', '[': ']'}[op]; depth, j, q = 1, start + 1, None
    while j < len(src) and depth:
        ch = src[j]
        if q:
            if ch == '\\': j += 1
            elif ch == q: q = None
        elif ch in '\'"`': q = ch
        elif ch == op: depth += 1
        elif ch == cl: depth -= 1
        j += 1
    return src[start + 1:j - 1]

def sig(part):
    part = re.sub(r'/\*.*?\*/', '', part, flags=re.S); part = re.sub(r'//[^\n]*', '', part).strip()
    m = re.match(r'(?:get\s+|set\s+|async\s+)?([A-Za-z_$][\w$]*)\s*(?::\s*(?:async\s*)?(?:function\s*)?)?(.*)', part, re.S)
    if not m: return None
    name, rest = m.group(1), m.group(2).strip()
    if rest.startswith('('): return name, '(' + re.sub(r'\s+', ' ', block(rest, 0)).strip() + ')'
    a = re.match(r'([A-Za-z_$][\w$]*)\s*=>', rest)
    if a: return name, '(' + a.group(1) + ')'
    return name, ''

notes = {}
nf = root / 'KIT_NOTES.md'
if nf.exists():
    cur = None
    for line in nf.read_text().split('\n'):
        h = re.match(r'## (.+)', line)
        if h: cur = [q.strip() for q in h.group(1).split(',')]; continue
        if cur and line.strip():
            for k in cur: notes.setdefault(k, []).append(line)
specs = {f.name: f.read_text() for f in sorted((root / 'tests' / 'specs').glob('*.js'))}

mods, events = {}, {}
for layer in LAYERS:
    for f in sorted((root / 'src' / layer).rglob('*.js')):
        text = f.read_text()
        m = re.search(r"GB\.module\('([\w-]+)',\s*\{([^}]*)\}", text)
        if not m: continue
        name, opts = m.group(1), m.group(2)
        src = text if f.parent.name in LAYERS else '\n'.join(q.read_text() for q in sorted(f.parent.glob('*.js')))
        if name in mods: continue
        c = re.search(r'/\*(.*?)\*/', text[:m.start()], re.S)
        desc = re.sub(r'\n\s*', '\n', c.group(1)).strip() if c else ''
        lst = lambda k: [q.strip().strip("'") for q in (re.search(k + r":\s*\[([^\]]*)\]", opts) or [None, ''])[1].split(',') if q.strip()]
        calls = {}
        for km in re.finditer(r'\bkit:\s*\{', src):
            for part in split_top(block(src, km.end() - 1)):
                s = sig(part)
                if s: calls[s[0]] = s[1]
        emits = {}
        for em in re.finditer(r"gb\.emit\('(\w+)'", src):
            args = [re.sub(r'\s+', ' ', a).strip() for a in split_top(block(src, src.index('(', em.start())))[1:]]
            a = ', '.join(args)
            if em.group(1) not in emits or len(a) > len(emits[em.group(1)]): emits[em.group(1)] = a[:90]
        listens = {}
        for om in re.finditer(r"gb\.on\('(\w+)',\s*(?:\(([^)]*)\)|(\w+))\s*=>", src):
            listens[om.group(1)] = (om.group(2) if om.group(2) is not None else om.group(3) or '').strip()
        for om in re.finditer(r"gb\.on\('(\w+)',\s*(?![\(\w]+\s*=>|\()", src): listens.setdefault(om.group(1), '')
        shared = []
        rm = [q for q in re.finditer(r'\n  return \{', src)]
        if rm:
            for part in split_top(block(src, rm[-1].end() - 1)):
                s = sig(part)
                if s and s[0] != 'kit': shared.append(s[0] + (s[1] if s[1] else ''))
        used_by = [n for n, t in specs.items() if re.search(r'\bgb\.' + re.escape(name) + r'\b', t) or any(re.search(r'\bkit\.' + re.escape(k) + r'\b', t) for k in calls)]
        mods[name] = {
            'file': str(f.relative_to(root)) if f.parent.name in LAYERS else str(f.parent.relative_to(root)) + '/', 'layer': layer, 'lines': src.count('\n') + 1,
            'on': not (re.search(r'on:\s*false', opts) or layer == 'content'), 'needs': lst('needs'), 'uses': lst('uses'), 'desc': desc,
            'things': sorted(set(re.findall(r"gb\.thing\('([\w-]+)'", src))), 'config': sorted(set(re.findall(r'gb\.config\.([A-Za-z_]\w*)', src))),
            'phases': sorted(set(re.findall(r"gb\.phase\('(\w+)'", src))), 'calls': dict(sorted(calls.items(), key=lambda q: q[0].lower())),
            'emits': emits, 'listens': listens, 'shared': shared, 'notes': notes.get(name, []), 'specs': used_by[:8], 'specCount': len(used_by)
        }
        for e, a in emits.items(): ev = events.setdefault(e, {'args': '', 'from': [], 'to': []}); ev['from'].append(name); ev['args'] = a if len(a) > len(ev['args']) else ev['args']
        for e in listens: events.setdefault(e, {'args': '', 'from': [], 'to': []})['to'].append(name)
boot = (root / 'src' / 'runtime' / 'boot.js').read_text()
for em in re.finditer(r"emit\('(\w+)'", boot): events.setdefault(em.group(1), {'args': '', 'from': [], 'to': []})['from'].append('boot')
out = root / 'catalogue' / 'api.json'
out.write_text(json.dumps({'modules': mods, 'events': dict(sorted(events.items()))}, separators=(',', ':')))
unknown = sorted(k for k in notes if k not in mods)
print('catalogue/api.json:', len(mods), 'modules,', sum(len(m['calls']) for m in mods.values()), 'kit calls,', len(events), 'events' + ((' · KIT_NOTES.md names no module: ' + ', '.join(unknown)) if unknown else ''))

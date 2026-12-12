#!/usr/bin/env python3
"""Greybox 2 build: joins the engine into one greybox.js that opens from disk.

    python3 build.py           build, and stop on any error the checks find
    python3 build.py --report  also print who uses what from whom

Every file in src/core, src/body, src/kits and src/content is one walled module (or a folder, whose files are joined
in name order into one module: the first opens GB.module(...), the last closes it):

    GB.module('name', { needs: ['other'], uses: ['optional'] }, (gb) => {
      ...private code...
      return { what, others, may, use };      // seen by others as gb.name.what
    });

The folder is the module's layer (core < body < kits < content). A module may only need or use modules in its own
layer or below, so the core never names the content. The checks stop the build when:
  - a file is not exactly one GB.module(...) or its name is taken twice
  - a module needs or uses one that does not exist, or one in a higher layer
  - modules need each other in a loop
  - a module mentions another module's private name without going through gb (the old one-scope clashes)
Modules are written out in dependency order (layer first, then needs), after src/runtime/prelude.js and before
src/runtime/boot.js."""
import pathlib, re, sys, subprocess, shutil

ROOT = pathlib.Path(__file__).parent
SRC = ROOT / 'src'
LAYERS = ['core', 'body', 'kits', 'content']
HEAD = re.compile(r"^GB\.module\(\s*'([a-zA-Z][\w]*)'\s*,\s*(\{[^}]*\})\s*,\s*\(gb(?:,\s*me)?\)\s*=>\s*\{", re.M)
TOP = re.compile(r'^  (?:async\s+)?(?:function\*?|const|let|var|class)\s+([A-Za-z_$][\w$]*)', re.M)
ANY_DECL = re.compile(r'(?:\bfunction\*?|\bconst|\blet|\bvar|\bclass)\s+([A-Za-z_$][\w$]*)')
DESTRUCT = re.compile(r'(?:const|let|var)\s+[\[{]([^\]}=]*)[\]}]\s*(?:=|of|in)')
PARAMS = re.compile(r'function\s*\*?\s*[\w$]*\s*\(([^)]*)\)|\(([^()]*)\)\s*=>|([A-Za-z_$][\w$]*)\s*=>|(?<![\w$])(?!if\b|for\b|while\b|switch\b|catch\b)[A-Za-z_$][\w$]*\s*\(([^()]*)\)\s*\{')
PRELUDE_NAMES = {'T', '$', 'clamp', 'lerp', 'damp', 'smooth', 'GB', 'THREE', 'gb', 'me'}
JS_KEYWORDS = set('''break case catch class const continue debugger default delete do else export extends finally for function if
import in instanceof let new return super switch this throw try typeof var void while with yield async await of get set static
true false null undefined NaN Infinity arguments'''.split())
JS_GLOBALS = set('''Math Object Array Number String Boolean Symbol Date RegExp Error TypeError RangeError JSON Set Map WeakMap WeakSet Promise
Function Reflect Proxy BigInt Intl isNaN isFinite parseInt parseFloat encodeURIComponent decodeURIComponent structuredClone
Float32Array Float64Array Int8Array Uint8Array Uint8ClampedArray Int16Array Uint16Array Int32Array Uint32Array ArrayBuffer DataView
window document navigator location history console performance localStorage sessionStorage setTimeout clearTimeout setInterval
clearInterval requestAnimationFrame cancelAnimationFrame innerWidth innerHeight devicePixelRatio matchMedia getComputedStyle
fetch URL URLSearchParams Blob File FileReader Image ImageData HTMLCanvasElement HTMLImageElement OffscreenCanvas createImageBitmap
Event KeyboardEvent PointerEvent MouseEvent CustomEvent AudioContext webkitAudioContext OfflineAudioContext AudioBuffer
TextEncoder TextDecoder atob btoa queueMicrotask alert confirm prompt addEventListener removeEventListener postMessage parent
self top globalThis crypto screen GLTFLoader NCNet'''.split())
RESERVED = {'config', 'game', 'on', 'off', 'emit', 'phase', 'thing', 'things', 'place', 'unplace', 'modules', 'kit', 'test', 'time', 'hold', 'settings', 'layer', 'booted', 'freeze', 'frozen', 'engine', 'placed', 'replace', 'placeHooks'}


def strip(code):
    """Code without comments, strings and regex literals (each string becomes '' and each regex 0), for the name
    checks. Scans left to right as JavaScript does, so a quote inside a regex or a slash inside a string is read right."""
    out, i, n = [], 0, len(code)
    prev = ''   # the last significant character, to tell a regex from a division
    while i < n:
        ch = code[i]
        if code.startswith('//', i):
            j = code.find('\n', i); i = n if j < 0 else j; continue
        if code.startswith('/*', i):
            j = code.find('*/', i + 2); i = n if j < 0 else j + 2; out.append(' '); continue
        if ch in '\'"`':
            j = i + 1
            while j < n and code[j] != ch:
                if code[j] == '\\': j += 1
                elif ch != '`' and code[j] == '\n': break
                j += 1
            out.append("''"); i = j + 1; prev = "'"; continue
        if ch == '/' and (prev == '' or prev in '(,=:[!&|?{};+-*%<>~^' or re.search(r'\b(?:return|typeof|case|in|of)\s*$', ''.join(out[-12:]))):
            j, cls = i + 1, False
            while j < n and code[j] != '\n':
                if code[j] == '\\': j += 2; continue
                if code[j] == '[': cls = True
                elif code[j] == ']': cls = False
                elif code[j] == '/' and not cls: break
                j += 1
            j += 1
            while j < n and code[j].isalpha(): j += 1
            out.append(' 0 '); i = j; prev = '0'; continue
        out.append(ch)
        if not ch.isspace(): prev = ch
        i += 1
    return ''.join(out)


def decl_names(code):
    """Every name declared by const / let / var lists (a, b = 1, { c, d: e }, [f]), at any depth."""
    out = set()
    for m in re.finditer(r'\b(?:const|let|var)\s+', code):
        i, depth, expect = m.end(), 0, True
        while i < len(code):
            ch = code[i]
            if ch in '([{':
                if expect and depth == 0 and ch in '[{':   # a destructuring pattern
                    j, d2 = i, 0
                    while j < len(code):
                        if code[j] in '([{': d2 += 1
                        elif code[j] in ')]}':
                            d2 -= 1
                            if d2 == 0: break
                        j += 1
                    out.update(re.findall(r'(?:^|[,{\[]|\.\.\.)\s*(?:[\w$]+\s*:\s*)?([A-Za-z_$][\w$]*)', code[i + 1:j]))
                    i, expect = j + 1, False
                    continue
                depth += 1
            elif ch in ')]}':
                if depth == 0: break
                depth -= 1
            elif depth == 0 and ch in ';\n' and not expect:
                rest = code[i + 1:i + 40].lstrip()
                if ch == ';' or not rest.startswith(('.', '+', '-', '*', '?', ':', '&&', '||', ',')) : break
            elif depth == 0 and ch == ',':
                expect = True
            elif expect and (ch.isalpha() or ch in '_$'):
                mm = re.match(r'[A-Za-z_$][\w$]*', code[i:])
                if mm.group(0) not in ('of', 'in'):
                    out.add(mm.group(0))
                i += len(mm.group(0)); expect = False
                continue
            i += 1
    return out


def load():
    mods, errors = {}, []
    for li, layer in enumerate(LAYERS):
        for f in sorted((SRC / layer).iterdir()):
            if f.is_dir():   # a module split into parts: the folder's files joined in name order
                parts = sorted(f.glob('*.js'))
                if not parts:
                    continue
                text = ''.join(q.read_text(encoding='utf8') for q in parts)
            elif f.suffix == '.js':
                text = f.read_text(encoding='utf8')
            else:
                continue
            heads = HEAD.findall(text)
            if len(heads) != 1:
                errors.append(f'{f.relative_to(ROOT)}: must hold exactly one GB.module(...) (found {len(heads)})')
                continue
            name, spec = heads[0]
            lists = {k: re.findall(r"'([\w]+)'", (re.search(k + r"\s*:\s*\[([^\]]*)\]", spec) or [None, ''])[1]) for k in ('needs', 'uses')}
            if name in RESERVED:
                errors.append(f'{f.relative_to(ROOT)}: {name!r} is a reserved gb name; pick another module name')
                continue
            if name in mods:
                errors.append(f'{f.relative_to(ROOT)}: module name {name!r} is already used by {mods[name]["file"]}')
                continue
            code = strip(text)
            own = set(ANY_DECL.findall(code)) | decl_names(code) | set(re.findall(r'catch\s*\(\s*([A-Za-z_$][\w$]*)', code))
            for grp in DESTRUCT.findall(code) + [x for t in PARAMS.findall(code) for x in t if x]:
                own.update(re.findall(r'(?:^|,)\s*(?:\.\.\.)?(?:[\w$]+\s*:\s*)?([A-Za-z_$][\w$]*)', grp))
            mods[name] = {'name': name, 'file': str(f.relative_to(ROOT)), 'layer': layer, 'li': li, 'text': text,
                          'needs': lists['needs'], 'uses': lists['uses'], 'own': own, 'top': set(TOP.findall(text))}
    return mods, errors


def check(mods, errors):
    for m in mods.values():
        for kind in ('needs', 'uses'):
            for d in m[kind]:
                if d not in mods:
                    errors.append(f'{m["file"]}: {kind} {d!r}, which does not exist')
                elif mods[d]['li'] > m['li']:
                    errors.append(f'{m["file"]}: a {m["layer"]} module cannot {kind[:-1]} {d!r} ({mods[d]["layer"]}); '
                                  'give it a hook instead (see ARCHITECTURE.md, "Core and body never name the content")')
    # a top-level (private) name of one module mentioned bare in another
    owner = {}
    for m in mods.values():
        for n in m['top']:
            owner.setdefault(n, set()).add(m['name'])
    for m in mods.values():
        body = strip(m['text'])
        methods = set(re.findall(r'(?<![\w$.])([A-Za-z_$][\w$]*)\s*\([^()]*\)\s*\{', body))
        for tok in sorted(set(re.findall(r'(?<![\w$.])([A-Za-z_$][\w$]*)\b(?!\s*:(?!:))', body)) - methods):
            others = owner.get(tok, set()) - {m['name']}
            if others and tok not in m['own'] and tok not in PRELUDE_NAMES:
                o = sorted(others)[0]
                errors.append(f'{m["file"]}: uses {tok!r}, a private name of {o}; reach it through gb.{o}.{tok} '
                              f'(and list {o!r} in needs or uses)')


def undeclared_needs(mods, errors):
    """gb.<module> used without that module in needs or uses: it may not be started yet, or may be off."""
    for m in mods.values():
        body = strip(m['text'])
        for other in sorted(set(re.findall(r'\bgb\.([A-Za-z_]\w*)', body))):
            if other in mods and other != m['name'] and other not in m['needs'] and other not in m['uses']:
                errors.append(f'{m["file"]}: uses gb.{other} without listing {other!r} in needs or uses')


def undeclared(mods, errors):
    """Names a module uses that nothing declares: a link to code that is not there (yet)."""
    for m in mods.values():
        body = strip(m['text'])
        body = re.sub(r'\?\.', '.', body)
        seen = set()
        for mm in re.finditer(r'(?<![\w$.])([A-Za-z_$][\w$]*)\b', body):
            tok = mm.group(1)
            if tok in seen or tok in m['own'] or tok in PRELUDE_NAMES or tok in JS_KEYWORDS or tok in JS_GLOBALS:
                continue
            after = body[mm.end():mm.end() + 300]
            if re.match(r'\s*\([^()]*\)\s*\{', after):
                continue   # a method's name in an object or class ( name(args) { ... } )
            before = body[max(0, mm.start() - 40):mm.start()]
            if re.match(r'\s*:(?!:)', after) and (re.search(r'[{,]\s*$', before) or not re.search(r'\?[^:?]*$', before)):
                continue   # an object key (not the middle of a ternary)
            seen.add(tok)
            line = m['text'][:m['text'].find(tok)].count('\n') + 1 if tok in m['text'] else 0
            errors.append(f'{m["file"]}:{line}: uses {tok!r}, which nothing declares')


def order(mods, errors):
    out, state = [], {}

    def visit(n, path):
        if state.get(n) == 'done':
            return
        if state.get(n) == 'busy':
            errors.append('modules need each other in a loop: ' + ' -> '.join(path + [n]))
            return
        state[n] = 'busy'
        for d in mods[n]['needs'] + mods[n]['uses']:
            if d in mods:
                visit(d, path + [n])
        state[n] = 'done'
        out.append(n)

    for n in sorted(mods, key=lambda k: (mods[k]['li'], mods[k]['file'])):
        visit(n, [])
    return out


def main():
    mods, errors = load()
    check(mods, errors)
    undeclared(mods, errors)
    undeclared_needs(mods, errors)
    seq = order(mods, errors)
    if errors:
        print('greybox build stopped:')
        for e in errors:
            print('  - ' + e)
        sys.exit(1)
    prelude = (SRC / 'runtime' / 'prelude.js').read_text(encoding='utf8')
    boot = (SRC / 'runtime' / 'boot.js').read_text(encoding='utf8')
    net = (ROOT / 'net' / 'ncnet.js').read_text(encoding='utf8')   # online play: plain, engine-free, sets window.NCNet
    net += '\n' + (ROOT / 'net' / 'ncnet-kits.js').read_text(encoding='utf8')   # sports, party, racing, co-op parts on top
    parts = [prelude, '\n// ===== net/ncnet.js  (online play, engine-free)\n' + net]
    for n in seq:
        m = mods[n]
        parts.append(f'\n// ===== {m["layer"]}/{n}  ({m["file"]})\nGB.layer = {m["layer"]!r};\n' + m['text'])
    parts.append('\n' + boot)
    out = ''.join(parts)
    (ROOT / 'greybox.js').write_text(out, encoding='utf8')
    if shutil.which('node'):
        r = subprocess.run(['node', '--check', str(ROOT / 'greybox.js')], capture_output=True, text=True)
        if r.returncode:
            print('greybox.js has a syntax error:\n' + r.stderr)
            sys.exit(1)
    subprocess.run([sys.executable, str(ROOT / 'tools' / 'kit_reference.py')], capture_output=True)   # KITS.md, kept in step
    r = subprocess.run([sys.executable, str(ROOT / 'tools' / 'api_index.py')], capture_output=True, text=True)   # catalogue/api.json: the interface index
    if 'names no module' in (r.stdout or ''): print(r.stdout.strip())
    counts = {l: sum(1 for m in mods.values() if m['layer'] == l) for l in LAYERS}
    print('greybox.js:', len(seq), 'modules (' + ', '.join(f'{v} {k}' for k, v in counts.items()) + '),', out.count('\n') + 1, 'lines')
    if '--report' in sys.argv:
        for n in seq:
            m = mods[n]
            print(f'  {m["layer"]:8s} {n:18s} needs {", ".join(m["needs"]) or "-"}' + (f'; uses {", ".join(m["uses"])}' if m['uses'] else ''))


if __name__ == '__main__':
    main()

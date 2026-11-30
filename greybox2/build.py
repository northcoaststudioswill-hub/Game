#!/usr/bin/env python3
"""Greybox 2 build: joins the engine into one greybox.js that opens from disk.

    python3 build.py           build, and stop on any error the checks find
    python3 build.py --report  also print who uses what from whom

Every file in src/core, src/body, src/kits and src/content is one walled module:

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
RESERVED = {'config', 'game', 'on', 'off', 'emit', 'phase', 'thing', 'things', 'place', 'unplace', 'modules', 'kit', 'test', 'time', 'hold', 'settings', 'layer', 'booted'}


def strip(code):
    """Code without comments and strings, for the name check."""
    code = re.sub(r'/\*[\s\S]*?\*/', ' ', code)
    code = re.sub(r'//[^\n]*', ' ', code)
    code = re.sub(r"'(?:\\.|[^'\\\n])*'|\"(?:\\.|[^\"\\\n])*\"|`(?:\\.|[^`\\])*`", "''", code)
    return code


def load():
    mods, errors = {}, []
    for li, layer in enumerate(LAYERS):
        for f in sorted((SRC / layer).glob('*.js')):
            text = f.read_text(encoding='utf8')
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
            own = set(ANY_DECL.findall(code))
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
        for tok in sorted(set(re.findall(r'(?<![\w$.])([A-Za-z_$][\w$]*)\b(?!\s*:(?!:))', body))):
            others = owner.get(tok, set()) - {m['name']}
            if others and tok not in m['own'] and tok not in PRELUDE_NAMES:
                o = sorted(others)[0]
                errors.append(f'{m["file"]}: uses {tok!r}, a private name of {o}; reach it through gb.{o}.{tok} '
                              f'(and list {o!r} in needs or uses)')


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
    seq = order(mods, errors)
    if errors:
        print('greybox build stopped:')
        for e in errors:
            print('  - ' + e)
        sys.exit(1)
    prelude = (SRC / 'runtime' / 'prelude.js').read_text(encoding='utf8')
    boot = (SRC / 'runtime' / 'boot.js').read_text(encoding='utf8')
    parts = [prelude]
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
    counts = {l: sum(1 for m in mods.values() if m['layer'] == l) for l in LAYERS}
    print('greybox.js:', len(seq), 'modules (' + ', '.join(f'{v} {k}' for k, v in counts.items()) + '),', out.count('\n') + 1, 'lines')
    if '--report' in sys.argv:
        for n in seq:
            m = mods[n]
            print(f'  {m["layer"]:8s} {n:18s} needs {", ".join(m["needs"]) or "-"}' + (f'; uses {", ".join(m["uses"])}' if m['uses'] else ''))


if __name__ == '__main__':
    main()

#!/usr/bin/env python3
"""Every spoken line in the game, in the order it is written: who says it, the words, the mood. Used by voice.py."""
import re, glob, json, pathlib, hashlib
HERE = pathlib.Path(__file__).resolve().parent.parent
STR = r"('(?:[^'\\\n]|\\.)*'|\"(?:[^\"\\\n]|\\.)*\")"
def un(s):
    s = s[1:-1]
    return re.sub(r"\\(u[0-9a-fA-F]{4}|.)", lambda m: chr(int(m.group(1)[1:], 16)) if m.group(1)[0] == 'u' and len(m.group(1)) == 5 else {'n': '\n'}.get(m.group(1), m.group(1)), s)
def key(who, text): return hashlib.sha1((who + '|' + text).encode()).hexdigest()[:10]
def lines():
    names = set(re.findall(r"(?:^|[{,\s])([a-zA-Z]\w*): (?:'|\")", (HERE / 'src/ui.js').read_text().split('U.NAMES = {')[1].split('};')[0]))
    known = names | {'wren', 'mind'}; out, seen = [], set()
    order = ['story', 'side', 'lowtown', 'vault', 'tide', 'siege', 'lamps', 'wall', 'tether']; files = [HERE / f'src/{n}.js' for n in order] + [pathlib.Path(f) for f in sorted(glob.glob(str(HERE / 'src/*.js'))) if pathlib.Path(f).stem not in order]
    for f in files:
        s = f.read_text(); found = []
        for m in re.finditer(r"\[\s*'(\w+)'\s*,\s*" + STR + r"\s*(?:,\s*'(\w+)')?\s*\]", s): found.append((m.start(), m.group(1), un(m.group(2)), m.group(3)))
        for m in re.finditer(r"say\(\s*'(\w+)'\s*,\s*" + STR + r"\s*(?:,\s*'(\w+)')?", s): found.append((m.start(), m.group(1), un(m.group(2)), m.group(3)))
        for m in re.finditer(r"choose\(\[(.*?)\]\)", s, re.S):
            for q in re.finditer(STR, m.group(1)):
                t = un(q.group(1)); w = re.match(r'^["\u201c](.+)["\u201d]$', t)
                if w: found.append((m.start() + q.start(), 'wren', w.group(1), 'choice'))
        for at, who, text, ex in sorted(found):
            if who == 'narr' or who not in known or not re.search(r'[a-zA-Z]', text): continue
            if re.fullmatch(r'[a-z]\w*', text): continue   # a list of names in the code, not speech
            if (who, text) in seen: continue
            seen.add((who, text)); out.append({'k': key(who, text), 'who': who, 'text': text, 'ex': ex, 'file': f.stem, 'line': s.count('\n', 0, at) + 1})
    return out
if __name__ == '__main__': print(json.dumps(lines(), indent=0, ensure_ascii=False))

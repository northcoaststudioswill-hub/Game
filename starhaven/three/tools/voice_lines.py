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
    order = ['story', 'side', 'lowtown', 'vault', 'tide', 'siege', 'lamps', 'wall', 'tether', 'below']; files = [HERE / f'src/{n}.js' for n in order] + [pathlib.Path(f) for f in sorted(glob.glob(str(HERE / 'src/*.js'))) if pathlib.Path(f).stem not in order]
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
def h53(s):   # the same sum as S.voice.key in voice.js
    M = 0xffffffff; a, b = 0xdeadbeef, 0x41c6ce57; u = s.encode('utf-16-le')
    for i in range(0, len(u), 2): c = u[i] | u[i + 1] << 8; a = (a ^ c) * 2654435761 & M; b = (b ^ c) * 1597334677 & M
    a = ((a ^ a >> 16) * 2246822507 & M) ^ ((b ^ b >> 13) * 3266489909 & M); b = ((b ^ b >> 16) * 2246822507 & M) ^ ((a ^ a >> 13) * 3266489909 & M)
    n = (2097151 & b) * 4294967296 + a; d = '0123456789abcdefghijklmnopqrstuvwxyz'; o = ''
    while n: n, r = divmod(n, 36); o = d[r] + o
    return o or '0'
def packed():   # the lines already in the game's packs: {key: (the sound, how long)}
    f = HERE / 'src/voice_index.js'
    if not f.exists(): return {}
    x = json.loads(f.read_text().split('window.SH.VOICE = ')[1].rstrip().rstrip(';')); P = {}
    for n in range(x['packs']):
        q = HERE / f'voice/{n:02d}.mp3'; P[n] = q.read_bytes() if q.exists() else b''
    return {k: (P[n][a:a + b], d) for k, (n, a, b, d) in x['at'].items() if len(P[n]) >= a + b}
if __name__ == '__main__': print(json.dumps(lines(), indent=0, ensure_ascii=False))

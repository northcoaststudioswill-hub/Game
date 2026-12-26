# python3 -I tools/release-diary.py <diary/index.html> <out.html> [width] [quality]   the build diary in one smaller file: every picture inside, smaller; no path of our machines, nothing loaded from outside. (Dov)
import sys, re, json, base64, io
from PIL import Image
src, out = sys.argv[1:3]; W = int(sys.argv[3]) if len(sys.argv) > 3 else 640; Q = int(sys.argv[4]) if len(sys.argv) > 4 else 46
s = open(src, encoding='utf8').read()
# only Skytide: whole messages that talk about the house's other games stay out, and the page says how many
OTHER = re.compile(r"\b(lightfoot|the long line|long line|longlegs|china shop|dead stick|salt|the hill|poke the bear|hold the ladder|friendslop|muse)\b|\bMINE!|\b(third|fourth|fifth|sixth|seventh|eighth|ninth|tenth|eleventh|encore|studio)/|\bTAIL\b", re.I)
i = s.index('{"msgs":'); D, n0 = json.JSONDecoder().raw_decode(s, i); keep = [m for m in D['msgs'] if not OTHER.search(m.get('text', ''))]; gone = len(D['msgs']) - len(keep); D['msgs'] = keep
for k in ('chapters', 'audits', 'gallery'): D[k] = [c for c in D.get(k, []) if not OTHER.search(json.dumps(c))]
if isinstance(D.get('summary'), str): D['summary'] = re.sub(r'[^.]*(?:%s)[^.]*\.' % OTHER.pattern, '', D['summary'], flags=re.I)
s = s[:i] + json.dumps(D, ensure_ascii=False, separators=(',', ':')).replace('<', '\u003c') + s[n0:]; print(gone, 'messages about other games left out,', len(keep), 'kept'); n = [0, 0, 0]; seen = {}
def small(m):
    k = m.group(0)
    if k in seen: return seen[k]
    try:
        im = Image.open(io.BytesIO(base64.b64decode(m.group(2)))).convert('RGB'); im = im.resize((W, round(im.height * W / im.width)), Image.LANCZOS) if im.width > W else im; b = io.BytesIO(); im.save(b, 'WEBP', quality=Q, method=6); r = 'data:image/webp;base64,' + base64.b64encode(b.getvalue()).decode()
    except Exception: r = k
    n[0] += 1; n[1] += len(k); n[2] += len(min(r, k, key=len)); seen[k] = min(r, k, key=len); return seen[k]
s = re.sub(r'data:image/(\w+);base64,([A-Za-z0-9+/=]+)', small, s)
s = re.sub(r'<link[^>]*fonts\.g[^>]*>', '', s); s = re.sub(r'(file://)?/tmp/claude[\w-]*/s/\d+/scratchpad/?', 'scratch/', s); s = re.sub(r'\bscratchpad/', 'scratch/', s); s = re.sub(r'/home/user/Game/platformer/?', '', s); s = re.sub(r'/home/user/Game/?', '', s)
open(out, 'w', encoding='utf8').write(s); print(n[0], 'pictures', round(n[1] / 1e6, 1), '->', round(n[2] / 1e6, 1), 'MB; file', round(len(s) / 1e6, 1), 'MB')

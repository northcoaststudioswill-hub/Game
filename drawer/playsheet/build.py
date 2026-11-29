#!/usr/bin/env python3
"""Builds drawer/PLAYSHEET.html: the magazine-style play sheet, with every picture embedded so it opens anywhere.
{{img:path}} in template.html (path relative to drawer/) becomes an inline JPEG."""
import base64, io, pathlib, re
from PIL import Image

root = pathlib.Path(__file__).resolve().parent.parent
tpl = (root / 'playsheet/template.html').read_text(encoding='utf8')

def embed(m):
    im = Image.open(root / m.group(1)).convert('RGB')
    if im.width > 1100:
        im = im.resize((1100, round(im.height * 1100 / im.width)), Image.LANCZOS)
    buf = io.BytesIO(); im.save(buf, 'JPEG', quality=80, optimize=True)
    return 'data:image/jpeg;base64,' + base64.b64encode(buf.getvalue()).decode()

out = re.sub(r'\{\{img:([^}]+)\}\}', embed, tpl)
(root / 'PLAYSHEET.html').write_text(out, encoding='utf8')
print('drawer/PLAYSHEET.html', len(out) // 1024, 'KB')

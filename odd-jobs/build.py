#!/usr/bin/env python3
"""Builds ODD JOBS into one offline index.html and odd-jobs.zip.
three.module.js (r160) is wrapped in a function so its exports become a local THREE namespace (no network, no modules)."""
import os, re, zipfile, glob
ROOT = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(ROOT, 'src')
def rd(n): return open(os.path.join(SRC, n), encoding='utf-8').read()
three = rd('three.module.js')
m = re.search(r'^export \{([^}]*)\};\s*$', three, re.M)
assert m, 'export block not found'
names = [s.strip() for s in m.group(1).split(',') if s.strip()]
assert not any(' as ' in n for n in names)
three = three[:m.start()] + 'return {' + ', '.join(names) + '};\n' + three[m.end():]
assert 'import ' not in three.split('\n')[0]
parts = ['core.js', 'world.js', 'lore.js', 'actors.js', 'game.js', 'roads.js', 'missions.js', 'levels.js', 'levels3.js', 'polish3.js', 'openworld.js', 'levels4.js', 'style4.js', 'lanterndome.js', 'cast5.js', 'tone5.js', 'detail6.js', 'lore5.js', 'perf6.js', 'pass4.js', 'weapons7.js', 'interiors7.js', 'lore7.js', 'ai8.js', 'life9.js', 'rooms9.js', 'genre10.js', 'odd11.js', 'polish12.js', 'polish13.js', 'polish14.js', 'polish16.js', 'polish17.js', 'polish18.js', 'art19.js', 'town20.js', 'terrain21.js', 'pad22.js', 'scale23.js', 'detail24.js', 'cast25.js']
# map26 (round 22, map overhaul): one file per map area, src/map26_*.js. MAP26=all (default), none, or a comma list of area names (e.g. MAP26=mbnorth).
_m26 = os.environ.get('MAP26', 'all')
_m26f = sorted(os.path.basename(f) for f in glob.glob(os.path.join(SRC, 'map26_*.js'))) if True else []
if _m26 == 'none': _m26f = []
elif _m26 != 'all': _want = {'map26_' + a.strip() + '.js' for a in _m26.split(',')}; _m26f = [f for f in _m26f if f in _want]
# r27 (round 23): src/r27_*.js after the map26 files. R27=all (default), none, or a comma list (e.g. R27=cars).
_r27 = os.environ.get('R27', 'all')
_r27f = sorted(os.path.basename(f) for f in glob.glob(os.path.join(SRC, 'r27_*.js')))
if _r27 == 'none': _r27f = []
elif _r27 != 'all': _w27 = {'r27_' + a.strip() + '.js' for a in _r27.split(',')}; _r27f = [f for f in _r27f if f in _w27]
_r28 = os.environ.get('R28', 'all')
_r28f = sorted(os.path.basename(f) for f in glob.glob(os.path.join(SRC, 'r28_*.js')))
if _r28 == 'none': _r28f = []
elif _r28 != 'all': _w28 = {'r28_' + a.strip() + '.js' for a in _r28.split(',')}; _r28f = [f for f in _r28f if f in _w28]
# r29 (round 25, the wider scope): src/r29_*.js after the r28 files. R29=all (default), none, or a comma list (e.g. R29=market).
_r29 = os.environ.get('R29', 'all')
_r29f = sorted(os.path.basename(f) for f in glob.glob(os.path.join(SRC, 'r29_*.js')))
if _r29 == 'none': _r29f = []
elif _r29 != 'all': _w29 = {'r29_' + a.strip() + '.js' for a in _r29.split(',')}; _r29f = [f for f in _r29f if f in _w29]
_r30 = os.environ.get('R30', 'all')
_r30f = sorted(os.path.basename(f) for f in glob.glob(os.path.join(SRC, 'r30_*.js')))
if _r30 == 'none': _r30f = []
elif _r30 != 'all': _w30 = {'r30_' + a.strip() + '.js' for a in _r30.split(',')}; _r30f = [f for f in _r30f if f in _w30]
parts += _m26f + _r27f + _r28f + _r29f + _r30f + ['fix15.js', 'main.js']
import base64, glob
pt = {os.path.basename(f)[:-5]: 'data:image/webp;base64,' + base64.b64encode(open(f,'rb').read()).decode() for f in sorted(glob.glob(os.path.join(ROOT, 'src', 'portraits', '*.webp')))}
game = 'const PORTRAITS = ' + __import__('json').dumps(pt) + ';\n' + '\n'.join(rd(p) for p in parts)
html = rd('head.html') + '<script>\nconst THREE = (function(){\n' + three + '\n})();\n(function(){\n"use strict";\n' + game + '\n})();\n</script>\n</body>\n</html>\n'
OUT = os.environ.get('OJ_OUT') or os.path.join(ROOT, 'index.html')
open(OUT, 'w', encoding='utf-8').write(html)
print('parts', ' '.join(p for p in parts if p.startswith('r29') or p.startswith('r30')))
print(OUT, len(html.encode()) // 1024, 'KB')
if os.environ.get('OJ_OUT'): raise SystemExit(0)
ZIP_SHOTS = {'25-one-world-aerial.png', '27-art-vs-ingame-1.png', '29-channel-six-bumper.png', '30-king-bibi-south-gate.png', '32-hasbara-desk.png', '33-explosion-wreck.png', '37-landmark-sheds.png', '38-goose-rampage.png', '41-map-two-domes.png', '42-ch4-explaining.png', '45-ch4-derby.png', '48-bait-shack-shore.png'}  # best 12 only; the rest stay in screenshots/ outside the zip
zp = os.path.join(os.path.dirname(ROOT), 'odd-jobs.zip')
with zipfile.ZipFile(zp, 'w', zipfile.ZIP_DEFLATED) as z:
    for base, dirs, files in os.walk(ROOT):
        dirs[:] = [d for d in dirs if d not in ('node_modules', '.cache', 'art_ref')]
        for f in files:
            if os.path.basename(base) == 'screenshots' and f not in ZIP_SHOTS: continue
            p = os.path.join(base, f)
            z.write(p, os.path.join('odd-jobs', os.path.relpath(p, ROOT)))
print('zip', os.path.getsize(zp) // 1024, 'KB')

#!/usr/bin/env python3
"""The build's walls hold: each broken module below must stop the build with its message. Run: python3 tests/build_checks.py"""
import pathlib, shutil, subprocess, sys, tempfile
KIT = pathlib.Path(__file__).resolve().parent.parent
CASES = [
    ('core/bad.js', "GB.module('bad', { needs: ['petdog'] }, (gb) => { return {}; });", "a core module cannot need 'petdog'"),
    ('kits/leak.js', "GB.module('leak', { needs: ['level'] }, (gb) => {\n  const n = solids.length;\n  return {};\n});", "uses 'solids', a private name of level"),
    ('kits/loopa.js', "GB.module('loopa', { needs: ['loopb'] }, (gb) => { return {}; });", 'in a loop'),
    ('kits/ghost.js', "GB.module('ghost', { needs: ['nothere'] }, (gb) => { return {}; });", "needs 'nothere', which does not exist"),
    ('kits/twice.js', "GB.module('level', { needs: [] }, (gb) => { return {}; });", "'level' is already used"),
    ('kits/gone.js', "GB.module('gone', { needs: [] }, (gb) => {\n  if (stretchOn()) return {};\n  return {};\n});", "uses 'stretchOn', which nothing declares"),
    ('kits/sneak.js', "GB.module('sneak', { needs: [] }, (gb) => {\n  gb.level.box(0, 0, 0, 1, 1, 1);\n  return {};\n});", "uses gb.level without listing 'level'"),
    ('kits/config.js', "GB.module('config', { needs: [] }, (gb) => { return {}; });", 'reserved gb name'),
]
fails = 0
for rel, code, want in CASES:
    with tempfile.TemporaryDirectory() as d:
        d = pathlib.Path(d)
        shutil.copytree(KIT / 'src', d / 'src'); shutil.copy(KIT / 'build.py', d)
        extra = [(rel, code)] + ([('kits/loopb.js', "GB.module('loopb', { needs: ['loopa'] }, (gb) => { return {}; });")] if rel == 'kits/loopa.js' else [])
        if rel == 'core/bad.js': extra.append(('content/petdog.js', "GB.module('petdog', { needs: [] }, (gb) => { return {}; });"))
        for r, c in extra:
            (d / 'src' / r).parent.mkdir(parents=True, exist_ok=True); (d / 'src' / r).write_text(c)
        out = subprocess.run([sys.executable, str(d / 'build.py')], capture_output=True, text=True)
        ok = out.returncode != 0 and want in out.stdout
        fails += not ok
        print(('✓ ' if ok else '✗ ') + rel + ': ' + (want if ok else 'expected "' + want + '", got: ' + out.stdout.strip()[:300]))
# share_to_arcade.py makes an arcade-ready bundle (the game's files and a catalog entry)
with tempfile.TemporaryDirectory() as d:
    out = subprocess.run([sys.executable, str(KIT / 'share_to_arcade.py'), str(KIT), '--out', d, '--no-cover', '--id', 'check-game'], capture_output=True, text=True)
    files = [pathlib.Path(d) / 'games' / 'check-game' / f for f in ['index.html', 'greybox.js', 'game.greybox.js']]
    entry = (pathlib.Path(d) / 'catalog-entry.js')
    ok = out.returncode == 0 and all(f.exists() for f in files) and entry.exists() and 'games/check-game/index.html' in entry.read_text()
    fails += not ok
    print(('✓ ' if ok else '✗ ') + 'share_to_arcade.py: an arcade-ready bundle' + ('' if ok else ': ' + out.stdout[-300:] + out.stderr[-300:]))
print(('all build checks hold' if not fails else str(fails) + ' build checks failed'))
sys.exit(1 if fails else 0)

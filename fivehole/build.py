#!/usr/bin/env python3
"""Concatenate src/ into one self-contained index.html (no network, no build tools)."""
import os, sys
here = os.path.dirname(os.path.abspath(__file__))
rd = lambda n: open(os.path.join(here, 'src', n), encoding='utf-8').read()
parts = {n: rd(n) for n in ['engine.js', 'roster.js', 'core.js', 'models.js', 'rink.js', 'world.js', 'sim.js', 'stick.js', 'moves.js', 'ui.js', 'shore.js', 'gear.js', 'road.js', 'bank.js', 'scrap.js', 'loop.js', 'drills.js', 'school.js', 'smarts.js', 'earn.js', 'stars.js', 'hands.js', 'keeper.js', 'drops.js', 'career.js', 'party.js', 'mates.js', 'yard.js', 'boards.js', 'mastery.js', 'net.js', 'couch.js', 'duo.js', 'main.js']}

def patch(name, old, new):
    assert old in parts[name], 'patch target missing in ' + name + ': ' + old[:60]
    parts[name] = parts[name].replace(old, new, 1)

# the fighter's super-scene extras are not part of this game: do not build them
patch('models.js', "for(const k in XCH){XCH[k].id=k;XCH[k].W=WCLS.fist;FM[k]=buildFighter(XCH[k])}", "")

js = '\n'.join(parts[n] for n in ['engine.js', 'roster.js', 'core.js', 'models.js', 'rink.js', 'world.js', 'sim.js', 'stick.js', 'moves.js', 'ui.js', 'shore.js', 'gear.js', 'road.js', 'bank.js', 'scrap.js', 'loop.js', 'drills.js', 'school.js', 'smarts.js', 'earn.js', 'stars.js', 'hands.js', 'keeper.js', 'drops.js', 'career.js', 'party.js', 'mates.js', 'yard.js', 'boards.js', 'mastery.js', 'net.js', 'couch.js', 'duo.js', 'main.js'])
shell = rd('shell.html')
assert '/*BUILD*/' in shell
out = shell.replace('/*BUILD*/', js.replace('</script', '<\\/script'))
open(os.path.join(here, 'index.html'), 'w', encoding='utf-8').write(out)
print('index.html', len(out), 'bytes')

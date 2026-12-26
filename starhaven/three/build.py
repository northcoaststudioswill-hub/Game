#!/usr/bin/env python3
"""Builds Starhaven (3D) into one HTML file: starhaven/three/starhaven3d.html

The 3D adventure: Wren's story told through places, Ocarina-style areas instead of a side-scroller. The source is
small files with one job each (src/*.js), inlined in ORDER with three.js (vendor/three.min.js, r160, from the
North Coast Kit) into index.src.html, so the game is one file to open on a phone or share as a link.
Run from anywhere:  python3 starhaven/three/build.py
"""
import pathlib

HERE = pathlib.Path(__file__).resolve().parent
ORDER = [
    'core.js',       # namespace, maths helpers, tuning numbers
    'faces.js',      # the hand-drawn portraits, shared with the 2D game
    'gfx.js',        # renderer, sky, fog, toon materials and ink outlines, quality
    'post.js',       # bloom, depth of field in staged shots, the anime grade, vignette and grain
    'audio.js',      # synthesized sound and the wind
    'sound_index.js', # where each recorded effect and piece of music is (made by tools/sound_pack.py)
    'sound.js',      # recorded effects and music, over the made ones
    'input.js',      # left thumb moves, right thumb looks, buttons act; keyboard and gamepad
    'body.js',       # the skinned body: anatomical shapes blended into one skin, weighted to the joints
    'hand.js',       # the hands: one modelled hand (a woman's, a man's, an old, a child's), its joints, its poses, how it closes round things
    'head.js',       # the sculpted head: skull, jaw, cheekbones, nose, lips; real eyes and lids; the face bones; the neck
    'mane.js',       # hair that is short, swept or loose (the men, the boys): grown lock by lock along the skull, a style for each
    'rig.js',        # the cast: one walking figure, built and dressed per person, animated in code
    'brig.js',       # the bosses' rig: a real skeleton, poses on springs, a walk with weight, breath, things that hang
    'props.js',      # cottages, pines, the well, the Accord stone, snares, the Stair
    'world.js',      # the ground: Hollowmere and the Winter Wood, collision, rays
    'northwood.js',  # the north of the wood: Father's hut, the Frozen Tarn, deer, the ridge
    'decor.js',      # set dressing: lanterns, bunting, icicles, the stall, birches, berries, crystals, motes, glitter
    'garnish.js',    # what grows and lies about: grass in the wind, flowers, stones, shells, all instanced
    'town.js',       # the rest of the town: houses, streets, lamps and trees beyond the edge of each place in the city
    'starhaven.js',  # Starhaven, the Dusk city: the Lamp Road, its houses, the four dead lamps, the square and its wall
    'sky.js',        # the far world: mountain layers, painted clouds, aurora, tinted by the hour
    'ruin.js',       # the broken place in the Umbra: inlaid floors, railings, the great stair, the lamps, Caelum's spark
    'umbra.js',      # the Umbra: the cell, Caelum's cage, the Weighing's altars, the bridges over the void
    'sungarden.js',  # the Sun Garden east of the Dawnhold's court
    'dawn.js',       # the Dawnhold: built when she first arrives Above; its court, terrace, pavilion, gate; the Eclipse
    'ash.js',
    'lib.js',        # Chapter 2: the Library, three storeys round a well; the lantern, the black glass, Thane
    'ring.js',
    'tether.js',
    'roofs.js',
    'wall.js',
    'wren.js',       # Wren herself: her thoughts, her idle moments, her sketchbook
    'siege.js',      # Chapter 4: the Night of Glass on the Lamp Road: fires, people in the glass, the Glass Herald
    'lamps.js',      # Chapter 4: the Lamplighter: glass over the lamps, the flames painted back, the wall in the square
    'house.js',
    'lowtown.js',    # Chapter 2's city opened up: the Night Market, the Star-Watch, the Lantern Quay, the Wishing Tree
    'side.js',
    'faded.js',      # grey corners she paints the colour back into: rooftops, Vault, bay, city
    'air.js',        # what hangs in the air of each place: dust, embers, petals, fireflies
    'flight.js',     # the flight to Starhaven, played: steering through the sky
    'vault.js',      # Chapter 3: the Hanging Vault, a sky dungeon built from data; the paint palette
    'tide.js',       # Chapter 3: the Tide's Bay, one big open place: Halcyon, the moorings, the Vault on its chains
    'actors.js',     # Wren, the people of Hollowmere, wolves, the low star
    'batch.js',      # still things drawn together; far copies not drawn
    'fx.js',         # slash trails, sparks, hit flashes, slow motion, the wolves' warning ring
    'broll.js',      # what is on the screen while the storyteller speaks: a picture for each thought
    'director.js',   # a shot for every spoken line: over the shoulder, close, both of them; and staged shots kept
    'camera.js',     # third person, always: behind her, eased, climbs instead of crowding, lock-on
    'voice_index.js', # where each recorded line is (made by tools/voice_pack.py)
    'voice.js',      # the voices: packs fetched as the story comes to them
    'ui.js',         # dialogue with portraits, choices, goals, prompts, title, the page between scenes
    'menu.js',       # the tabbed pause menu: where you are, journal, log, settings, accessibility
    'hud.js',        # context buttons with icons, the resting goal, the way-marker, first-time hints
    'story.js',      # the prologue: what happens, in order, and what sets it off
    'cottage.js',    # Chapter 5: the inside of the Hale cottage; door flames, pots and goats for the evening before
    'below.js',      # Chapter 5, The Road Below: home, where nobody can remember her name
    'builder.js',
    'arena.js',      # the studio's fight mode: Wren against anything that fights, slowed, logged, seen from any side
    'studio.js',     # the studio: every character, animal and enemy with sliders; an animator; the maps with pins; requests to Claude    # the character builder: one of the cast on a turntable, their moves, their look, saved to the game
    'dev.js',        # the developer menu: warps, god mode, fly, game speed, the hour held, enemies, wireframe, stats
    'main.js',       # the loop
]


def lint():
    """Catch the one mistake that has bitten more than once: a trailing // comment on a one-line block, which
    silently swallows the code after it on that line. Warn when a // comment's text reads like code."""
    import re
    bad = []
    for name in ORDER:
        for n, line in enumerate((HERE / 'src' / name).read_text().splitlines(), 1):
            i = line.find('//')
            if i < 0 or line[:i].count("'") % 2 or line[:i].count('"') % 2 or line[:i].count('`') % 2 or 'http' in line[i - 6:i + 2]:
                continue
            com = line[i + 2:]
            if re.search(r"\b(\w+\.(position|material|rotation|scale)\b.*=|S\.\w+\.\w+\(|\.add\(|const |let )", com) and re.search(r"[;)]\s*$", com):
                bad.append(f"  src/{name}:{n}: {com.strip()[:110]}")
    if bad:
        raise SystemExit("build stopped: these // comments look like they swallow code:\n" + "\n".join(bad))


def syntax():
    """Every source file must parse (node --check), or the whole page dies with nothing on screen."""
    import shutil, subprocess
    if not shutil.which('node'): return
    for name in ORDER:
        r = subprocess.run(['node', '--check', str(HERE / 'src' / name)], capture_output=True, text=True)
        if r.returncode: raise SystemExit(f"build stopped: src/{name} does not parse:\n{r.stderr.strip()[:600]}")


def small(src):
    """The comments and spaces taken out (a quarter of the page), with esbuild if this machine has it: npx fetches it once.
    Names are kept, so an error in the feedback report still says where it was. Without it (or with --plain) the page is
    built as written: bigger, otherwise the same."""
    import shutil, subprocess, sys
    if '--plain' in sys.argv or not shutil.which('npx'): return src
    try: r = subprocess.run(['npx', '--yes', 'esbuild@0.24.2', '--minify-whitespace', '--charset=utf8', '--log-level=error'], input=src, capture_output=True, text=True, timeout=90)
    except Exception: r = None
    if not r or r.returncode or len(r.stdout) < len(src) * 0.5 or '</script' in r.stdout: print('(built as written: esbuild was not available)'); return src
    return r.stdout


def build():
    lint(); syntax()
    page = (HERE / 'index.src.html').read_text()
    three = (HERE / 'vendor' / 'three.min.js').read_text()
    src = '\n'.join(f'// ==== {name}\n' + (HERE / 'src' / name).read_text() for name in ORDER)
    import datetime, subprocess
    try: rev = subprocess.run(['git', 'rev-parse', '--short', 'HEAD'], cwd=HERE, capture_output=True, text=True).stdout.strip()
    except Exception: rev = ''
    src = f"window.SH_BUILD = '{datetime.date.today().isoformat()} {rev}';\n" + src   # shown in the feedback report
    src = small(src)
    out = page.replace('/*THREE*/', three).replace('/*GAME*/', src)
    dest = HERE / 'starhaven3d.html'
    dest.write_text(out)
    print(f'wrote {dest} ({len(out) // 1024} KB)')
    (HERE / 'studio.html').write_text(out.replace('<script>', '<script>window.SH_STUDIO = true;</script><script>', 1).replace('<title>', '<title>Starhaven Studio</title><!--', 1).replace('</title>', '-->', 1) if '<title>' in out else out)   # the same page again, opened as the studio
    (HERE / 'builder.html').write_text(out.replace('/*BUILDER*/', 'window.SH_BUILDER = true;', 1) if '/*BUILDER*/' in out else out.replace('<script>', '<script>window.SH_BUILDER = true;</script><script>', 1))   # the same page, opened as the builder: always in step with the game


if __name__ == '__main__':
    build()

# DREAMLOOP

A first-person dream built straight on WebGL with three.js, with no game engine underneath. It is the companion to
DREAMSTATE (`../dreamstate/`), but every place is drawn with a different technique, so the dream never settles into
one way of looking. Open `index.html` in a browser (from disk is fine), on a phone, with a keyboard and mouse, or with
an Xbox controller.

| | Keyboard and mouse | Controller | Touch |
| --- | --- | --- | --- |
| Walk / run | WASD, Shift | left stick, RT | drag on the left half, RUN |
| Look | mouse (click to capture it) | right stick | drag on the right half |
| Touch what is in the middle | E or click | X | TOUCH |
| Jump | Space | A | JUMP |
| Wake up on purpose | hold Escape | hold Menu | hold the moon |

## The places, and how each is made

| Place | Technique |
| --- | --- |
| **The folds** | A Menger-fold cathedral repeating to the horizon, sphere-traced in a fragment shader. The shader writes depth, so particles and lights sit inside it. The same distance field runs on the CPU: it is what you stand on and what stops you. |
| **The lantern market** | Thousands of painted cut-outs (trees, stalls, paper lanterns, masked figures, foxes, kites) in one instanced draw, billboarded and lit by the six nearest lanterns. The sprite atlas is painted in code. The ground is a height field that repeats every 150 m, so the path can loop without a seam. |
| **The swarm** | A valley of about a quarter of a million particles where the ground would be, a river of points, islands of points, a tree of points. They shy away as you walk through them. |
| **The dunes** | Endless dunes under an aurora: a grid that travels with you, raised on the CPU and shaded in a shader (ripples, sparkle, drifting lights). Monoliths with moving writing, two hands in the sand, a ladder into the sky. |
| **The house with one lamp** | Nine dark rooms lit only by your torch, one swinging bulb, a bedside lamp, a television and moonlight, with real shadows. The dream starts and ends here. |

Over all of them runs a chain of filters in one post shader: feedback trails, chromatic split, kaleidoscope, swirl,
warp, bloom, edge lines, posterise, scanlines, mirror, invert, tint and grain. The place sets them, mutations change
them, instability bends them, and transitions are made from them (a colour flash, a photograph developing, a fall,
a pixel melt, static, a kaleidoscope, a smear, eyelids closing).

## The beings

Made of particles dense enough to read as figures (thousands of points over capsule bodies, limbs swinging in the
vertex shader, able to blow apart into a cloud and back): **the one who carries a light** (follow it), **the little
choir** (they hum when you come near), **someone walking where you walked** (you, twenty seconds ago), **the stag made
of light** (it runs), **the whale in the sky**, **the tall one far away** (closer each time you look away), **someone
sleeping** (lie down beside them and the dream goes deeper), and **the moths that make a face** when you stand still.

## The dream underneath

The same ideas as DREAMSTATE, rebuilt for this game: a persistent subconscious of ten hidden variables (saved on the
device, never shown as meters), an association engine (symbolic links, motif scoring, memory, each object's hidden
affinity, and sometimes no reason), mutations of places between visits (or exactly the same), 29 anomalies, false
awakenings, dreams inside dreams, deterministic seeds, the dream journal with a map, and developer mode (backquote,
F9, `?dev`, or five taps in the top-left corner). Anomalies that belong to DREAMLOOP: **the dream rewinds** (you are
drawn back along the path you walked), **the world stops when you do**, staring folds the view into a kaleidoscope,
the folds rearrange behind your back, the cut-outs have other faces on their backs, the ground of particles comes
apart under you, a door on the horizon waits for you to stop, things that exist only in the torchlight, a corridor
that goes on for ever.

## Files

`src/` holds one file per system, joined by `python3 build.py` into `game.js` (order in `src/ORDER`):
`00-head` helpers and seeded noise (the same numbers as the shaders), `01-core` renderer, filter chain, input on all
devices and the walker, `02-psyche`, `03-gfx` (shader noise, palettes, sprite atlas and sprite field, sky),
`04-audio`, `05-world` (the place registry and visit container), `06-beings`, `07`-`11` the places, `12-dream`
(mutations, associations, generic anomalies), `13-director`, `14-player`, `15-journal`, `16-dev`.

`artifact.html` (from `python3 make_artifact.py`) is the same page for publishing, with three.js from jsDelivr.

## Tests

    node tests/smoke.js

Checks that every place builds with all its anomalies, touches lead elsewhere, a dream ends in the journal, a seed
replays, the lantern path loops, the walker stands clear of the fractal, behaviour moves the subconscious, and there
are no page errors.

## Not checked yet

Sound was only checked for errors. Real phones and controllers were not tried (touch was checked in an emulated
iPhone). The fractal and the quarter of a million particles are the heaviest parts; on a slow phone, lower the
resolution in developer mode or with `?res=240`.

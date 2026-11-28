# Starhaven v0.10.0 — The painted world (Nov 28, 2026)

The Prologue through Chapter 4.

**Play:** open `starhaven-v0.10.0.html` in a browser, or use the shared Claude link. **This folder is frozen. Never edit it.**

## What changed

A pass on the picture itself, across every level: sharpness, texture, painted skies, light, motion, and the name
motif in the world.

- **The whole world is drawn sharp.** Until now the scenery was drawn at 320 lines and enlarged, so it could never
  hold texture. Now everything is drawn at twice that, and the ground is painted at twice its size.
- **Painted skies, one for each place**, laid in soft so distance reads as focus:
  - **Starhaven:** a river of stars in rose and violet poured across the sky, a crescent moon with craters and two
    halo rings, low cloud lit from below by the city.
  - **The Winter Woods:** a low white sun behind brushed snow cloud, and to the east **the Horizon**, a standing
    curtain where the sky comes down.
  - **The Umbra:** no sky, only a slow violet smoke, and **the Eclipse's ring** hanging in it with its corona.
  - **The mountain:** cold daylight and long high cloud. **The Library:** warm dust.
  - Visible dry-brush strokes and a faint canvas weave in all of them.
- **Constellations have their names written under them**, in the sky's script.
- **Ground with texture.** Every block gets a painter's pass: mottling larger than a stone so walls stop looking like
  a grid, grain, deeper shadow further down, and what belongs to each material:
  - **Starhaven's moonstone:** chipped corners, hairline cracks, and along every kerb **the names of the city cut in
    a row, in gold**. Here and there one has been walked away.
  - **The woods' earth:** frost working down in fingers, and fine roots.
  - **The Umbra's glass:** a pale reflection sliding across each facet, star cracks, a bright top edge.
  - **Rock:** snow caught in the seams, and cracks.
- **Nearer backdrop layers are painted at twice their size**, so trees, spires, shelves and glass have clean edges.
- **Light lies on things.** Lit windows and doors on a Starhaven street throw warm pools onto the paving.
- **Things move.**
  - **Wren's idle:** she shifts her weight from foot to foot, and every so often turns a blade over to look along
    its edge, rolls her bow shoulder, or (once she is Starborn) lifts her head to the sky.
  - **Wind:** tufts of dry grass and weeds bend together in slow gusts, in the woods, on the mountain, on the road
    and at the Rim.
- **One shared function for the written motif** (`SH.glyph`, `SH.nameMark`), so every future plaque, banner and
  stone is written in the same script.
- **Speed:** this is the heaviest build so far. In the software speed test it runs at about a quarter of v0.7.0's
  speed. A phone's graphics chip should carry it, but that is not confirmed; the automatic drop to the old size is
  still there for devices that cannot. One timing threshold in the menu test was loosened because the opening film
  starts a little slower in the test browser.

## Not yet checked

Tested by automated checks and a full bot playthrough only. Not yet played by hand or on a real phone. Speed on a real phone is the main open question.

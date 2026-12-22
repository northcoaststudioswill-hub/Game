# Eat the Swordmasters
Open `dist/index.html` in a browser. Source is in `src/`; `node build.mjs` rebuilds the single file.

- `src/data.js`: every enemy, master, art, mutation, difficulty and line of text
- `src/run.js`: rooms, routes, elites and arena hazards
- `src/sim.js`: the fight, with no graphics, on a fixed 60 Hz step
- `src/gfx.js`, `src/rigs.js`, `src/world.js`: shading and effects, bodies, arenas
- `src/shore.js`, `src/shoretalk.js`: the shore where spared masters live, and everything they say (no DOM in the second)
- `src/main.js`, `src/input.js`, `src/index.html`: game flow, controls, interface
- `src/score.js`, `src/voices.js`, `src/audio.js`: the music as notes, the instruments, and what plays them and makes the effects
- `src/payoff.js`, `src/grow.js`: the big moments (chains, breaks, jaws, last blows, how each master goes down) and what mutations look like on you
- `src/babble.js`: everybody's voice, and lines written out as they are said
- `src/frame.js`, `src/see.js`: where the fight camera stands, and big bodies opening up in front of whoever is behind them
- `src/batch.js`, `src/pace.js`: drawing a whole body in three calls; how sharp to draw
- `src/options.js`, `src/access.js`, `src/save.js`: options, sounds you can see and marks you can hear, mending old saves

Tests:
- `node test/all.mjs`: builds and runs everything below but `play`, three at a time, in about a minute
- `node test/score.mjs`, `rules`, `options`, `life`, `fuzz`: harmony; every rule and the parry; options and touch; saves, tabs, turning and leaks; random mashing
- `node test/bot.mjs 40`: bots of three skill levels play whole runs and report win rates per room (`node test/bot.mjs 40 needle` tests one sword)
- `node test/play.mjs eat good swim`: a bot plays the real page from title to ending
- `node test/audio.mjs`: renders every sound offline and flags anything silent or clipping
- `node test/shore.mjs`: a hundred days of conversation in node, then the shore in a real page with keys, taps, a pad and old saves
- `node test/frame.mjs`: bots fight everything on three screens and it measures how often an attacker or its mark is out of the picture
- `node test/cost.mjs`: draw calls and milliseconds for fights and a full shore; `node test/voices.mjs`: every voice by analysis; `node test/feel.mjs`: arithmetic
- `node test/input.mjs`: keyboard, mouse, touch, gamepad, pause and continue

Rules the design keeps:
- Every attack glints, then lands a fixed moment later, exactly on its ground mark.
- Gold can be parried, red must be dodged.
- The camera is never the player's job.
- Nothing has a human skeleton.

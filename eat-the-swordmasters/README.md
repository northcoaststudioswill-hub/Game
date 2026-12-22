# Eat the Swordmasters
Open `dist/index.html` in a browser. Source is in `src/`; `node build.mjs` rebuilds the single file.

- `src/data.js`: every enemy, master, art, mutation, difficulty and line of text
- `src/forge.js`: builds. Fusions, arts that fork and answer each other, what each sword teaches (rules and words, no DOM)
- `src/growui.js`, `src/growths.js`, `src/forgefx.js`: the cards for those, what they look like on your body, and in a fight
- `src/run.js`: rooms, routes, elites and arena hazards
- `src/sim.js`: the fight, with no graphics, on a fixed 60 Hz step
- `src/gfx.js`, `src/rigs.js`, `src/world.js`: shading and effects, bodies, arenas
- `src/shore.js`, `src/shoretalk.js`: the shore where spared masters live, and everything they say (no DOM in the second)
- `src/main.js`, `src/input.js`, `src/index.html`: game flow, controls, interface
- `src/score.js`, `src/voices.js`, `src/audio.js`: the music as notes, the instruments, and what plays them and makes the effects
- `src/growth.js`: what lasts between hunts: wants, ways to set out, finds, what you wear. Rules only; `src/wants.js` and `src/longtalk.js` hold its tables and words
- `src/homecoming.js`, `src/keepsakes.js`: its screens, and its shapes on the shore and on you
- `src/tides.js`: the eleven tides you can climb at after a first ending, and the one place that sets up a room for the page and the bots
- `src/goals.js`: rooms that are not just waves, their doors and what they give; `src/strangers.js`: who comes back, and what they remember
- `src/below.js`: under the bottom step: the clues, the four rooms, who lives there, every line of it. `src/supper.js` stages it
- `src/deeprigs.js`, `src/underworld.js`: bodies and places for all of that; `src/depths.js`: the glue between it and `main.js`
- `src/payoff.js`, `src/grow.js`: the big moments (chains, breaks, jaws, last blows, how each master goes down) and what mutations look like on you
- `src/babble.js`: everybody's voice, and lines written out as they are said
- `src/frame.js`, `src/see.js`: where the fight camera stands, and big bodies opening up in front of whoever is behind them
- `src/batch.js`, `src/pace.js`: drawing a whole body in three calls; how sharp to draw
- `src/kid.js`: the student you raise: what it learns from watching you, its ages, moods, lessons, wishes, the last duel and what becomes of it. Rules only
- `src/kidfight.js`: the student in a fight, called by the sim; `src/kidrig.js`: its body and every pose; `src/kidtalk.js`: every word
- `src/kidplay.js`: all of that on the page, one object made once in `main.js`; `src/arena.js`: the size of the floor
- `src/options.js`, `src/access.js`, `src/save.js`: options, sounds you can see and marks you can hear, mending old saves

Tests:
- `node test/all.mjs`: builds and runs everything below but `play`, three at a time, in about a minute
- `node test/score.mjs`, `rules`, `options`, `life`, `fuzz`: harmony; every rule and the parry; options and touch; saves, tabs, turning and leaks; random mashing
- `node test/bot.mjs 40`: bots of three skill levels play whole runs and report win rates per room (`node test/bot.mjs 40 needle` tests one sword)
- `node test/builds.mjs 24 styles`: bots draft toward each style and are timed against no plan (also `crowned`, `fusions`, `muts`, `forks`, `duets`, `swords`, `learn`, `chance`, `skill`)
- `node test/forge.mjs`: fusing, a changing art, a sword learning and holding cut, in the real page
- `node test/play.mjs eat good swim`: a bot plays the real page from title to ending
- `node test/growth.mjs`: hundreds of made up lives and real bot hunts through growth.js; `node test/growth.mjs ways 60` is the balance table for the ways to set out
- `node test/home.mjs`: coming home, wanting, dressing up and setting out in the real page
- `node test/play.mjs under good swim`: answers the knock and goes down to the last ending. `TIDE=11 node test/play.mjs mix good swim` plays that tide
- `node test/deep.mjs`, `node test/depths.mjs`: bots climb every tide and go under the step; the same in the page, with old saves and a phone
- `node test/bot.mjs 24 tides 0 11` (`BRIEF=1`, `NEW=1`, `BARE=1`) and `node test/bot.mjs 24 below`: balance past the first ending
- `node test/audio.mjs`: renders every sound offline and flags anything silent or clipping
- `node test/shore.mjs`: a hundred days of conversation in node, then the shore in a real page with keys, taps, a pad and old saves
- `node test/frame.mjs`: bots fight everything on three screens and it measures how often an attacker or its mark is out of the picture
- `node test/cost.mjs`: draw calls and milliseconds for fights and a full shore; `node test/voices.mjs`: every voice by analysis; `node test/feel.mjs`: arithmetic
- `node test/kid.mjs`: two hundred whole lives of a student, every line, and bots who take it along. `lives 40`, `help 24` and `duel 24` print the tables
- `node test/kidpage.mjs`: the same in the page: arriving, every moment and lesson, hunts together, six last duels, old and broken saves, phones
- `node test/input.mjs`: keyboard, mouse, touch, gamepad, pause and continue

Rules the design keeps:
- Every attack glints, then lands a fixed moment later, exactly on its ground mark.
- Gold can be parried, red must be dodged.
- The camera is never the player's job.
- Nothing has a human skeleton.
- Nothing past the first ending shows before it, except as things people say.
- The student never blocks you, never kills, never breaks a stance, and never stands on a mark that is not for it. It can only spend a share of the harm you do, so it is worth 10 to 15% of a room to anybody.
- `MASTERS.kid`, `TECHS.kid` and `LESSONS.kid` exist but do not enumerate, so nothing that lists masters needs to know about them.
- `led.tide` is one object: `best`, `done`, `set`, `heard` (clues), `met` (strangers), `freed`, `open`, `below`. `run.after` turns all of it on.

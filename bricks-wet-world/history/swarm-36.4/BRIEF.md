# Basements as levels: brief (build 36.4 "We Go Deep")

S = /tmp/claude-0/s/082809106407/scratchpad. The base build is `S/work29.html`, which is live build 36.3. Never edit it. Work on copies in your own folder.

## Will's words (verbatim, Dec 18)
"I agree with the basements 100 percent they should be full levels full of reedkin and sludge and not repetitive. Themed after the place it's for its like the levels we were missing from Mario 64s paintings. You can be ultra creative here. Spawns as enemies. Sheckels and Js to collect and more and each job ends with a big payday and you Zeke and June celebrating with a see it and send it! And brick calling Zeke a J and June writing him up."

## What exists now (read the code; this is only a pointer)
- **Six job basements:** `JOBS`, `function job(o)` near line 3864, `buildRoom`, `enterJob` (line 4344) and `updJobs`.
  - Mort's cellar ($150): canon "Come in. Mind the gold. Mind the souls. They bruise."
  - Gas-N-Go basement ($120), Vern: blue slushie gunk, "Fine. Two stars."
  - City Hall basement ($200), Mayor Glenn: TEMPORARY boxes.
  - Gutter Lanes ($160), Coach Lightning.
  - Lucky Dome ($250), Madame Sum.
  - Spin City ($130), Tinfoil Ted.
  - Each is one room at FY=-30, about x 420+n*60: gunk blobs, then a drain to unclog.
- **Motel rooms** (the Gutter, the Boiler Room) reuse the room system through `MROOMS` and `enterMRoom`. Don't break them.
- **Reedkin:** `RK`, `reedIn`, `reedOut`, `ringFork` (G). Stomp the top, the plunger knocks them back, and the fork sinks them.
- **Spawns** (little Lil Cache copies): `SPAWNS`, `fileSpawn`, plus `spawnExtra` and `SPB`/`SPX` for the loose ones. Their look is built as Lil Cache's head on six chrome bug legs.
- **Moves:** jump, double jump, ground pound, the plunger combo (X or left click), the hydro jet (F), the drain snake, the wall kick and ledge grab.
  - Also the sesh: B, `rigPress`, `SE`, `SESHLOG`, `updSesh`, with the canon three-person sesh scenes and the line "Bro. It's time. See one, send one."
  - `callJ` (R) is Brick calling someone a J.
  - J tokens: `JT`, `JSETS`, `getJ`. Cash bills: `CASH` and `cash()`, $10 each, with save ids.
- **Saving:** `saveGame` and `newGame`; JOBS done flags are saved. Don't break old saves: new keys go in new fields, and a missing field means the default.
- **Lore** (read before you design or write any line):
  - /home/user/mb-docs/docs/oops-in-advance/{LORE.md,SCRIPT.md,README.md}. Episode 3 "DRAIN DADDIES" is the sewer episode: sludge, the Reedkin, the Calliope boss, the storm-drain slide, the overflow, the pump station, the old cistern, "Sludge now has momentum."
  - /home/user/mb-docs/docs/mistake-bay/{BIBLE.md,SYSTEMS.md}. June is the town's H.R.: incident reports, write-ups, "per my last email", a file on everyone.
  - /home/user/mb-docs/docs/mistake-motel/motel-rooms-and-cast.md
  - /home/user/bricks-wet-world/LORE-CAST.md (looks and colours)
  - /home/user/bricks-wet-world/VISION.md (everything built so far, and what is canon versus mine)

## The target, in plain words
- Each of the six basements becomes a real level, themed on its place and its client: the paintings Mario 64 never had.
- No two levels share a layout, a gimmick or a set piece.
- **Enemies:** Reedkin (piccolos, striders, springs, bellows, kites) and spawns.
  - Canon gives looks only for the piccolo (a short pipe, which is mine) and the strider (plume, sash, snare drum). Designs for springs, bellows and kites are allowed now. Flag each as **mine**, and make them pink organ pipes that eat sound.
- **Hazard:** sludge, which has momentum (canon patch note).
- **Collect:** bills ($10, Will's "sheckels"; see the naming note), J tokens, and one special collectible per level.
- **Each job ends with:**
  1. A big payday.
  2. Zeke and June walk in, and the three of them do the sesh (see one, send one).
  3. Brick calls Zeke a J.
  4. June writes Brick up: an incident report card on screen, in her canon voice.

## Rules (all of them, always)
- **Lore only.** Make nothing up silently: every invented thing is flagged **mine** in your REPORT.md. Characters' lines must be canon where canon has a line. Where you write a new line, flag it and keep it in that character's canon voice.
- **Mistake Bay characters only.** The North Coast Knockout roster may appear on the phone only. No real people.
- **Banned names:** Will, Erin, Marcus, Derek, Louie, Lil Bottie, King Bibi, Mama, Gas Guy. Scapula is not in the game.
- **Lil Cache is "it".** Diane and Denise are never seen. Mort is only punctuality, "meat" and rudeness.
- **Gary:**
  - Gary says one sentence per episode; everything else he does is a stage direction in brackets.
  - Gary drives the van and doesn't come down to basements, unless canon puts him there. In episode 3 he does hold the mop and the light.
- **Brick:** short and solid. His J greeting is never spelled out.
- **Tone:** TV-MA, crude, not sanitised. No Jewish-stereotype jokes. **Naming (Will, Dec 18):** "sheckels" is fine in Mistake Bay. The money in basement levels is sheckels: $10 each, a gold coin (mine), counted in the same $ total. Town bills stay bills. Will's "See it and send it!" is Will-canon: Brick shouts it to start the celebration sesh.
- Nobody learns anything.

## Engineering rules
- **The seed rule:** `Math.random` is seeded from about line 1234 until `Math.random=_MR` (about line 5885). Anything that draws from it in that stretch reshuffles the whole town. Build the levels **lazily on first entry**, with a level-local seeded PRNG (not Math.random). Put all new code after `_MR`, or at the marker the framework defines.
- **Performance:**
  - Levels are hidden and unbuilt until entered.
  - Merge static geometry (there is an existing merge helper; find it).
  - Aim for at most about 250 draw calls in any level view (renderer.info), and few real-time lights.
  - Phones and the low preset must still work.
- **Saves:** new save fields only, with old saves loading as before. Each level's collectibles have stable ids like `bl:gas:b12` and `bl:gas:j2`.
- **Testing:**
  - Run every browser test under `flock S/bots/browser.lock`. The machine renders at 1–3 fps (swiftshader); `window.__fast` speeds up simulation.
  - Test page: `S/mkgame.py` reads `S/workNN.html` and writes `S/bots/gameNN.html` (with test hooks) and `S/mod_check.mjs` (for `node --check`). Other agents run at the same time, so copy mkgame.py into your folder and change its paths to your own files. Never write into S/bots/ or S/mod_check.mjs.
- Regression scripts are in `S/reg5/` (audit, errp, world2, reach, roadprops, drive, life2, mob3); see `S/runreg31.sh`. The baseline log is `S/reg31.log`.
  - Layout check: `S/swarm/lay.js` with `OUT=... PAGE=...?noopen`. Baseline `S/swarm3/lay29.json`: signs, houses, cash, crates and trees must be identical.
- **Deliverables per agent, in your folder:**
  - `patch.py`: `python3 patch.py in.html out.html`. Exact string replacements, each asserted to match once.
  - `REPORT.md`: what you built, the **mine** list, the checks and their numbers.
  - `shots/`: screenshots at deviceScaleFactor 1, 1280x720, JPEG. Look at each one.

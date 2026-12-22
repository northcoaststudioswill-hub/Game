# Build 36.6: the detail pass. Read this whole file first.

You are one of 5 agents on **Brick's Wet World**, Will's 3D collectathon (one three.js HTML page, 1.77 MB, build 36.5, live).
Will's words today: **"keep working on the game 5 agents detailing the game"**. So: detail. Make each place look finished,
specific and worth walking up to. Each agent owns one part (named in your prompt). Will plays on a phone and a PC and has
complained before about clutter, clipping, floating things and long waits, so quality beats quantity.

D = /tmp/claude-0/s/082809106407/scratchpad/det

## Files
- `D/base.html` = live build 36.5. `D/game_base.html` = the same plus one line of test exports on `window.__bww`
  (scene, world, THREE, renderer, CG, LIFE, YUKON, TRAF, BLDS, CASHI, cashSync). **Never edit either.** Work in `D/<part>/` only:
  `base.html` → your `patch.py` → `work.html`; make `game.html` by adding that same export line (see `../mkgame.py`).
- Maps: /home/user/bricks-wet-world/maps/map_town.png (island) and map_whole.png (everything). Open both.
- History: /home/user/bricks-wet-world/VISION.md (large, grep it), `swarm-36.1` to `swarm-36.5` reports, LORE-CAST.md (cast looks and
  lines). Canon: /home/user/mb-docs/docs/ (mistake-bay/BIBLE.md, oops-in-advance/LORE.md and SCRIPT.md, mistake-motel/).
- Never edit /home/user/bricks-wet-world, never publish, never use git, never message other sessions, start no agents.

## World
+x east, −z north (top of the maps). Island: round at the origin, r≈104. Lake r≈14 in a paved square, park round it, inner ring road
r=40, lazy river r=58, outer ring road r=72, four straight roads. North road becomes the causeway (x=0) to the mainland: Bayfront
boulevard z≈−230, back road z≈−300, Main Street x=0 going north to z≈−480. Country beyond z<−310. In `BLDS`, `HOUSES`, `MARKS`,
`DESTS` you can read every position; since 36.3 Tony's, Spin City, H.O.A., The Gutter and High Tide are on Main Street.

## Fast tools (use these; do not write slower ones)
- `D/kit.js`: `const k=await open('/abs/game.html')` starts the game WITHOUT drawing frames, so it runs about 30 fps instead of 1-3.
  `k.cam(file,[px,py,pz,tx,ty,tz],{at:[x,z]})` puts Brick at `at` and takes a clean world picture through the game's own camera
  (prints draw calls and triangles). `k.shot(file)` is the player's view with HUD. `k.E(fn,arg)` evaluates, `k.W(ms)` waits, `k.errs`.
  Working example: `D/look.js`.
- `D/slot.sh <seconds> node x.js`: **every browser run goes through it** (3 run at once, shared by 5 agents; it waits for a slot and
  kills the job after <seconds>). `export NODE_PATH=$(npm root -g)` first. Loading takes ~30-40 s, so batch 6-12 pictures in one run
  and keep each run under about 90 s. Never start more than 2 of your own at once. Make a contact sheet and Read that.
- `D/reg.sh <your game.html> <outdir>`: the whole town regression, ~3-6 min. Run it once at the end (in the background) and diff with
  `D/reg_base/` (life2 head counts and world2's City Hall 5:30 board vary from run to run; nothing else should).

## How to work
1. **Look** at your whole part at Brick's eye level (camera 1.5-3 m up) before touching anything. List what looks unfinished: blank
   walls, identical twins, bare ground, blank signs or stones, things floating, sinking or clipping.
2. **Pick the 8-15 changes a player notices most**, biggest first. Fix wrong things before adding new ones.
3. Build, look from the same cameras, throw away what doesn't earn its place, repeat.
Aim to hand back within about an hour. Hand back good finished work rather than more of it.

## Rules (all binding)
- **Lore only.** Every sign, name, word and prop with a meaning comes from canon or is already in the game; cite the source in your
  report. New text must be a verbatim canon line or a plain functional label. Placement and how a prop looks are your call: flag
  those **mine**. No new characters, places, businesses or story. Banned names: Will, Erin, Marcus, Derek, Louie, Lil Bottie, King Bibi,
  Mama, Gas Guy. No Scapula. Diane and Denise are never seen. No real people or brands. No Jewish-stereotype jokes. Mort: punctuality,
  "meat" and rudeness only, never says "sheckels". TV-MA tone stays. North Coast Knockout characters only on the phone.
- **Cast-only town:** no car, house or building without a cast member (landmarks and POIs excepted). Add none.
- **Characters keep their look.** Same art style: `vinyl(...)`, `stucco(...)`, existing textures, chunky rounded toy shapes, clean colours.
  Sunshine / Banjo readability, not realism, not clutter. Leave open space for play.
- **Leave alone:** Glenn's 32 identical yard signs (Will is still deciding), pickups, J tokens, missions, map layout, roads.
- **THE SEED.** `Math.random` is seeded from about line 1234 until `Math.random=_MR` (~5885); every THREE object made in between draws
  from it. Change nothing in there. Put everything new after it, as one self-contained `{ ... }` block commented
  `/* 36.6 (<part>): ... */`, using your own small PRNG. All five agents insert their block directly BEFORE the line that starts
  `{const v=document.createElement('div');v.id='bwwVer'` (keep that line intact, so the patches stack). Check how static scenery is
  batched and culled (grep `CG.`, `bake`, `merge`) so your things are included or cheap by themselves.
- **Performance must hold.** Merge your static things (one vertex-coloured mesh per material per area cell of ~40 m) or use
  InstancedMesh. At any one camera your work may add at most **10 draw calls and 25k triangles**. No new lights, no per-frame
  allocation, small canvas textures (≤256 px, shared). Page growth ≤ 60 KB. Report calls and triangles before/after at 3 cameras.
- **Don't break play.** No colliders on roads, walks, doors, driveways, dig spots, job markers, pickups, NPC spots or stages. Solid-looking
  big things get a collider; small things get none. Things must sit on the real ground: use `supportAt(x,z)` / `terrainH`.
- Verify before you claim. Say plainly what you did not get to or could not test.

## Deliverables in D/<part>/
- `patch.py in.html out.html`: exact string replacements, each `assert s.count(old)==1`; must also apply after the other agents' patches.
- `REPORT.md`: what changed and why, sources for anything with meaning, **mine** list, numbers, checks, what is left.
- `shots/`: before/after pairs from the same cameras.
- Final message, under 300 words: the changes a player will notice, numbers, check results, problems, your 3 best pairs' paths.

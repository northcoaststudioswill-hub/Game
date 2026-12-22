# ODD JOBS round 25 (files r29_*): shared rules for every agent

You are one of four agents working in parallel on the game in /home/user/oddjobs/odd-jobs. A coordinator merges the work. Read this whole file first.

## What the game is
ODD JOBS is the owner's (William's) own open-world driving and on-foot comedy game set in his own universe (Mistake Bay under the Dome in the west, Pocket Lantern in the east). One offline HTML file, Three.js r160 inlined, toon look. He plays on an iPhone (touch), sometimes with an Xbox pad. Read README.md and skim HANDOFF.md (the last four "Pass" sections matter most) before you write code.

## How the code is put together
- `src/*.js` are concatenated by `build.py` into ONE function scope (no modules). Order: older files, map26_*, r27_*, r28_*, then r29_* (alphabetical), then fix15.js and main.js. So every top-level function and `let`/`const` from earlier files is visible to you, and you extend the game by wrapping existing functions (see how src/r28_story.js, src/r28_phone.js, src/cast25.js and src/rooms9.js do it). Functions declared in main.js / fix15.js are hoisted too, but their `let`/`const` are not initialised while your file's top level runs, so only touch those at runtime (inside hooks).
- Walk-in rooms: src/interiors7.js (ROOMS7, roomKit7, buildRoom7, enterRoom7, door mats IN7.mats) and src/rooms9.js (how four rooms were added later). Interaction prompts (E / ACT button / pad): `interactables()` and the wrappers around it in weapons7.js, interiors7.js, genre10.js. World building helpers: box, cyl, sph, signMesh, M(), addColl / COLL (boxes {x0,x1,z0,z1}) and CIRC (circles) in world.js and core.js. Terrain height: gH21(x,z) in terrain21.js (things must sit on the ground it returns). Doors must stay unblocked (detail24.js doorBlocked24). Toasts: toast(text, secs). Speech: say(id, text, secs). Talk scenes: talk(lines, done) in game.js (lines are [speakerId, text] pairs). Money: S.coins, addCoins(n). Save: save(); state object S (see freshState in openworld.js).
- Phone draw-call merging lives in src/r28_phone.js. Read how it decides what to merge, and make sure your static scenery is picked up by it (or build it already merged). Anything you animate must not be merged away.

## Your file, your build, your test
- Write ONLY your own source file `src/r29_<name>.js` and your own tests `/home/user/oddjobs/harness/t29<name>*.mjs`. Do not edit any other file in src/, build.py, head.html, the harness's dom.mjs, or another agent's files. If you truly need a change elsewhere, do it by wrapping from your own file; if that is impossible, say so in your final report instead of editing.
- Suffix every top-level name you create with `29<name>` (e.g. `buildDogPark29market`) so nothing collides. Wrap your top-level setup in try/catch that counts into a metrics object, and expose `window.__oj29<name> = { M29<name>, ... }` where `M29<name>.err` must stay 0 and `M29<name>.firstErr` holds the first error text. Per-frame work must sit inside try/catch too (a bug must never stop the frame).
- Build only your own file into your own output: `cd /home/user/oddjobs/odd-jobs && R29=<name> OJ_OUT=/home/user/oddjobs/build/<name>.html python3 build.py`. Never run build.py without OJ_OUT (that would overwrite the shared index.html).
- Test in the headless harness (jsdom + fake WebGL, virtual time; there is no real browser or GPU here, do not try to install one): see /home/user/oddjobs/harness/dom.mjs and smoke.mjs for the API (`makeEnv({touch:true})`, `loadGame(env, path)`, `env.frames(n)`, `env.el(id)`, `env.key(code,down)`, `env.tap(code)`, `env.g.window`, `env.store` for localStorage). Run with `OJ_HTML=/home/user/oddjobs/build/<name>.html node t29<name>.mjs` and again with `--touch`. `env.frames` throws on any page error or `window.__ojErr` entry. Your test must exercise every feature you add (walk there, interact, buy, win, lose, save, reload from `env.store` in a second env) and print `NO ERRORS` as its last line only if everything held. Also run `/home/user/oddjobs/harness/smoke.mjs` against your build in both modes.
- Do not install packages. Do not use the network. Do not call any `mcp__hearthbot__` tool or message anyone; your final message is your report to the coordinator.

## Must keep working
- Existing saves: localStorage key `oddjobs_world_v1`, loaded with `Object.assign(freshState(), saved)`. Put your saved data under ONE new key on S named `S.r29<name>` and create it lazily (`S.r29<name> = S.r29<name> || {...}`) wherever you read it, because old saves and `New Game` won't have it. Never rename or remove existing S fields.
- The 32 story missions, races, gigs, shops, rooms, the tool belt, the Hit & Run chase, touch controls (thumb stick, ACT, GAS/BRAKE = KICK/JUMP on foot), Xbox pad menus, photo mode, the map. While a mission is running (`MS` truthy) or Todd is chasing (`HR.chase`), your new activities must not start and must not put things in the way.
- Any panel or menu you add must close with Escape / B / its own close button, work at 390x844 portrait with thumbs (buttons at least 44 px tall), and be reachable by pad (see pad22.js for how panels get pad navigation: it walks `button, .btn` inside the open panel). Reuse the existing panel (the `#panel` element, opened the way carShop / brickShop / pauseMenu in main.js and game.js open it, closed with `closePanel`) rather than inventing a new overlay.
- Phone speed: keep each new outdoor place under about 12,000 triangles and a couple of dozen draw calls after merging; interiors under about 10,000 triangles. No per-frame allocation in hot loops, no new lights that cast shadows.

## Owner rules (do not break)
- Original universe only: no names, characters, art or places from other games, shows or brands.
- Cartoon violence only, nothing sexual, no slurs.
- The real-person parody characters (King Bibi, the HASBARA/IDF desk, Bobby Screwdriver, Byron Pains, Kyron Strains) and Cousin Dan get NO new lines, no edits and no new roles. Leave them out of your features entirely.
- Diane is never pictured (notes only). Gary only gets stage directions, never spoken lines. Hal and Nigel run Channel Six.
- Tone: dry small-town absurdity, short lines. Read src/lore.js, src/lore5.js, src/tone5.js and the cast files for each character's voice before writing dialogue, and write only for characters who already exist (NPC ids: beef vern june kael glenn brick mort volt todd will erin louie marcus derek bottie merv hank pappy trish zeke soggy cache hal nigel) or for clearly generic new locals.

## Sites reserved this round (checked free of buildings, lots, roads and mission markers)
- Lamp Market: rectangle centre (-5,-27), 30 wide (x) by 26 deep (z), flat. By the gate road (z=0) on the Mistake Bay side. [market agent]
- Dog Park: centre (300,-49), 40 by 30, gentle slope (0 to 1.5 m, follow gH21). Pocket Lantern, east of the x=270 road. A collectible drone floats at (292,-40) and a street lamp and fence prop sit near (277..280,-55..-40): leave them. [market agent]
- Gutter Lanes: centre (-289,-99), 30 by 26, Mistake Bay north-west, west of the x=-260 road. [lanes agent]
- Podcast Studio: centre (-289,81), 30 by 26, Mistake Bay south-west, west of the x=-260 road. [lanes agent]
- H.O.A. Tribunal: centre (-133,149), 30 by 26, Mistake Bay south, east of the x=-160 road. [civic agent]
Stay inside your rectangle (a path or driveway to the nearest road sidewalk is fine). Put the door and the sign on the side facing the nearest road. Register a LANDMARKS entry the same shape as the existing ones (id, name, side 'MB' or 'PL', x, z, door {x,z}, color) so the place shows on the map; look at how world.js builds LANDMARKS and labels, and how lore5.js draws the map image, and make sure your place appears on both the big map and the minimap.
The names 'Gutter Lanes' and 'H.O.A. Headquarters' are currently in a pool of random shopfront names (src/lore7.js line 15). The agent who builds the real place removes that name from the pool at load time from its own file, so there is only one.

## Shared hooks between this round's files (all optional; always guard with `typeof X === 'function'`)
- social agent provides `relBump29social(npcId, delta, why)` (changes how a cast member feels about you, -100..100) and `relGet29social(npcId)`. Other agents may call it at runtime when the player does something a character would like or hate (e.g. wins a ruling for them, wrecks their lawn).
- market agent provides `giftTake29market()` (removes one gift from the player's bag and returns `{ name, value }`, or null when the bag is empty) and `giftCount29market()`. The social agent may use these for giving gifts.
- civic agent provides `fine29civic(amount, reason)` if another file wants to hand out a fine with a paper trail.
Call these only at runtime, never at load time (file order is alphabetical: civic, guide, lanes, market, social).

## Final report (your last message)
Say, in under 250 words: what you built and where, the names of the hooks/functions you wrapped, what your tests cover and their last lines in both modes, triangle and draw-call cost, anything you could not do or are unsure about, and anything the coordinator must check when merging.

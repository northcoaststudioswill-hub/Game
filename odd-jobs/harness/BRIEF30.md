# ODD JOBS round 26 (files r30_*): shared rules for every agent

You are one of three agents working in parallel on the game in /home/user/oddjobs/odd-jobs. A coordinator merges the work. Read this whole file first.

## What the game is
ODD JOBS is the owner's (William's) own open-world driving and on-foot comedy game set in his own universe (Mistake Bay under the Dome in the west, Pocket Lantern in the east). One offline HTML file, Three.js r160 inlined, toon look. He plays on an iPhone (touch), sometimes with an Xbox pad. Read README.md and skim HANDOFF.md (the last four "Pass" sections matter most) before you write code.

## How the code is put together
- `src/*.js` are concatenated by `build.py` into ONE function scope (no modules). Order: older files, map26_*, r27_*, r28_*, then r29_* (alphabetical), then fix15.js and main.js. So every top-level function and `let`/`const` from earlier files is visible to you, and you extend the game by wrapping existing functions (see how src/r28_story.js, src/r28_phone.js, src/cast25.js and src/rooms9.js do it). Functions declared in main.js / fix15.js are hoisted too, but their `let`/`const` are not initialised while your file's top level runs, so only touch those at runtime (inside hooks).
- Walk-in rooms: src/interiors7.js (ROOMS7, roomKit7, buildRoom7, enterRoom7, door mats IN7.mats) and src/rooms9.js (how four rooms were added later). Interaction prompts (E / ACT button / pad): `interactables()` and the wrappers around it in weapons7.js, interiors7.js, genre10.js. World building helpers: box, cyl, sph, signMesh, M(), addColl / COLL (boxes {x0,x1,z0,z1}) and CIRC (circles) in world.js and core.js. Terrain height: gH21(x,z) in terrain21.js (things must sit on the ground it returns). Doors must stay unblocked (detail24.js doorBlocked24). Toasts: toast(text, secs). Speech: say(id, text, secs). Talk scenes: talk(lines, done) in game.js (lines are [speakerId, text] pairs). Money: S.coins, addCoins(n). Save: save(); state object S (see freshState in openworld.js).
- Phone draw-call merging lives in src/r28_phone.js. Read how it decides what to merge, and make sure your static scenery is picked up by it (or build it already merged). Anything you animate must not be merged away.

## Your file, your build, your test
- Write ONLY your own source file `src/r30_<name>.js` and your own tests `/home/user/oddjobs/harness/t30<name>*.mjs`. Do not edit any other file in src/, build.py, head.html, the harness's dom.mjs, or another agent's files. If you truly need a change elsewhere, do it by wrapping from your own file; if that is impossible, say so in your final report instead of editing.
- Suffix every top-level name you create with `30<name>` (e.g. `buildHouse30homes`) so nothing collides. Wrap your top-level setup in try/catch that counts into a metrics object, and expose `window.__oj30<name> = { M30<name>, ... }` where `M30<name>.err` must stay 0 and `M30<name>.firstErr` holds the first error text. Per-frame work must sit inside try/catch too (a bug must never stop the frame).
- Build only your own file into your own output: `cd /home/user/oddjobs/odd-jobs && R30=<name> OJ_OUT=/home/user/oddjobs/build/<name>.html python3 build.py`. Never run build.py without OJ_OUT (that would overwrite the shared index.html).
- Test in the headless harness (jsdom + fake WebGL, virtual time; there is no real browser or GPU here, do not try to install one): see /home/user/oddjobs/harness/dom.mjs and smoke.mjs for the API (`makeEnv({touch:true})`, `loadGame(env, path)`, `env.frames(n)`, `env.el(id)`, `env.key(code,down)`, `env.tap(code)`, `env.g.window`, `env.store` for localStorage). Run with `OJ_HTML=/home/user/oddjobs/build/<name>.html node t30<name>.mjs` and again with `--touch`. `env.frames` throws on any page error or `window.__ojErr` entry. Your test must exercise every feature you add (walk there, interact, buy, win, lose, save, reload from `env.store` in a second env) and print `NO ERRORS` as its last line only if everything held. Also run `/home/user/oddjobs/harness/smoke.mjs` against your build in both modes.
- Do not install packages. Do not use the network. Do not call any `mcp__hearthbot__` tool or message anyone; your final message is your report to the coordinator.

## Must keep working
- Existing saves: localStorage key `oddjobs_world_v1`, loaded with `Object.assign(freshState(), saved)`. Put your saved data under ONE new key on S named `S.r30<name>` and create it lazily (`S.r30<name> = S.r30<name> || {...}`) wherever you read it, because old saves and `New Game` won't have it. Never rename or remove existing S fields.
- The 32 story missions, races, gigs, shops, rooms, the tool belt, the Hit & Run chase, touch controls (thumb stick, ACT, GAS/BRAKE = KICK/JUMP on foot), Xbox pad menus, photo mode, the map. While a mission is running (`MS` truthy) or Todd is chasing (`HR.chase`), your new activities must not start and must not put things in the way.
- Any panel or menu you add must close with Escape / B / its own close button, work at 390x844 portrait with thumbs (buttons at least 44 px tall), and be reachable by pad (see pad22.js for how panels get pad navigation: it walks `button, .btn` inside the open panel). Reuse the existing panel (the `#panel` element, opened the way carShop / brickShop / pauseMenu in main.js and game.js open it, closed with `closePanel`) rather than inventing a new overlay.
- Phone speed: keep each new outdoor place under about 12,000 triangles and a couple of dozen draw calls after merging; interiors under about 10,000 triangles. No per-frame allocation in hot loops, no new lights that cast shadows.

## Owner rules (do not break)
- Original universe only: no names, characters, art or places from other games, shows or brands.
- Cartoon violence only, nothing sexual, no slurs.
- The real-person parody characters (King Bibi, the HASBARA/IDF desk, Bobby Screwdriver, Byron Pains, Kyron Strains) and Cousin Dan get NO new lines, no edits and no new roles. Leave them out of your features entirely.
- Diane is never pictured (notes only). Gary only gets stage directions, never spoken lines. Hal and Nigel run Channel Six.
- Tone: dry small-town absurdity, short lines. Read src/lore.js, src/lore5.js, src/tone5.js and the cast files for each character's voice before writing dialogue, and write only for characters who already exist (NPC ids: beef vern june kael glenn brick mort volt todd will erin louie marcus derek bottie merv hank pappy trish zeke soggy cache hal nigel) or for clearly generic new locals.

## What round 25 added (already in the game; read these files, do not edit them)
src/r29_market.js (Lamp Market at -5,-27 with stalls and gifts; The Dog Park at 300,-49), src/r29_lanes.js (Gutter Lanes at -293,-99 with bowling; The Podcast Studio at -291,81), src/r29_civic.js (The H.O.A. Tribunal at -133,149; damage claims, hearings, disputes), src/r29_social.js (standing with 21 cast, tiers, perks, PEOPLE page), src/r29_guide.js (Town Guide of twelve places, waypoints). Their shared functions exist now and you may call them at runtime, always guarded with typeof: relBump29social(npcId, delta, why), relGet29social(npcId), giftTake29market(), giftCount29market(), fine29civic(amount, reason). The base build to compare against is /home/user/oddjobs/build/all.html; /home/user/oddjobs/harness/t29all.mjs is the round 25 combined test (its build path is hard-coded in the constant HTML; copy it to your own t30<name>_reg.mjs, point the copy at your build and run it in both modes to confirm you broke nothing: every room, all 32 missions, random play, save and reload).

## Sites reserved this round (checked free of buildings, lots, roads and mission markers; rectangles are centre, x width by z depth)
- homes agent: (152,-197) 40 by 30 by Wending Lake; (199,197) 30 by 26 Pocket Lantern south; (-185,-163) 30 by 26 Mistake Bay north; (-265,-127) 30 by 26 Mistake Bay north-west.
- business agent: (-33,109) 30 by 26, between the domes, south.
- jobs agent: no building site; a small job board may stand by an existing door if you verify the spot is free and the door stays clear.
Check your site again yourself at runtime before building (COLL, CIRC, T20.lots, roads, the Dome rims, gH21 slope), stay inside your rectangle, put doors and signs toward the nearest road, and register LANDMARKS entries the way the r29 files do so places show on the big map and minimap.

## Shared hooks between this round's files (optional; guard with typeof; runtime only; file order is business, homes, jobs)
- jobs agent provides jobPay30jobs(amount, why) (pays wages with a payslip toast) and jobRep30jobs() (0..100 work reputation).
- business agent provides bizOwned30business() (true once the player owns the business).
- homes agent provides homeOwned30homes() (number of houses owned) and homeDoor30homes() ({x,z} of the player's main home door, or null).

## Final report (your last message)
Say, in under 250 words: what you built and where, the names of the hooks/functions you wrapped, what your tests cover and their last lines in both modes, triangle and draw-call cost, anything you could not do or are unsure about, and anything the coordinator must check when merging.


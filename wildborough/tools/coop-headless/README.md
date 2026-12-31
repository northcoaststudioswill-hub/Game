# Headless two-player playtest

Boots the real Wildborough game in Node (no browser), with two virtual Xbox controllers, and plays scripted
two-player sessions: walking together and apart (shared view and split screen), going through doors, talking to
residents while the other player waits, sitting on benches, the scooter, phone-sized screens, and a free-play run.

- `dom.mjs`: a small stand-in for the browser (DOM, window size, gamepads, clock).
- `three-headless.mjs`: the real three.js with a renderer that draws nothing but can count what each view would draw.
- `sim.mjs` / `common.mjs`: boot, press buttons, steer a player with the stick (camera-relative, like a person),
  walk with detours, and log every toast, banner, speech balloon and dialogue.
- `t26.mjs`, `t26m.mjs`: the round-26 checks. `run2.mjs` … `run8.mjs`: the playtest scenarios.

Run from this folder: `node --import ./reg.mjs t26.mjs` (scenarios: `PART=talk|bench|drive node --import ./reg.mjs run4.mjs`,
phone: `W=390 H=844 node --import ./reg.mjs run5.mjs`, free play: `SECS=240 node --import ./reg.mjs run8.mjs`).

## Round 27
- `t27.mjs` (11 checks): partner helps a knocked-out player up; the balloon, wayposts and the tennis "play against" option leave out a partner who is busy in a shop or their menu; moving day carried by two; mini-golf prompt safe with no round.
- `run9.mjs`, `run10.mjs`, `run11.mjs`: logged two-player sessions (picnic, tennis, balloon, menus, knock-out, home stove, moving day, wayposts, mini-golf). `PARTS=ko,moving node --import ./reg.mjs run10.mjs` runs a subset.
- The moving-day check passed 7 of 8 runs; the one miss looked like the test bot getting stuck on a corner, not the game.

## Round 28
- `run12.mjs`: driving together (driver + passenger, passenger opens their menu and hops out mid-ride) and fishing side by side (double catches). `run13.mjs` traces car speed with a passenger.
- Fix found: a double catch showed two toasts for the same +◈15.

## Round 29
- `t28.mjs` (8 checks): emote menu with your partner (high five, hug), no hug or high five while either of you is busy (carrying, fishing, mid-match, on a bench, in a menu, taking a photo, in the balloon), picnic for two sits side by side, view bench for two.
- `run14.mjs`: logged hangout session (emotes, dancing, view bench at sunset, photo mode).

## Round 30
- `t29.mjs` (6 checks): Player 2 leaving from Settings while a passenger, mid tennis match, on a view bench or mid balloon ride, then joining again with Start.
- `run15.mjs`: logged version of the same, plus leaving while carrying a moving-day end.
- `run16a.mjs` then `run16b.mjs`: save with Player 2 inside the café, then Continue in a fresh run; both players, funds and packs come back. `setupDom` now takes `opts.store` (saved localStorage entries) for this.
- The moving-day check in t27 missed 2 of 10 runs: the two test bots took different ways round a corner and the dresser slipped, which is the game's own rule for walking too far apart.

## Round 31: button-mash runs

`fuzz.mjs` is a seeded random button-masher for two players. It hops players to building doors, changes the hour, has
Player 2 leave and rejoin, and every 30 s checks that each player can back out of everything with B and walk away.
Settings: `SEED`, `MINS`, `W`, `H`, `MOBILE`, and `DIAG=1` for extra detail when a player looks stuck.
A STUCK line from a single 2 s push can just be a wall in that direction; check the spot by walking all eight ways.

    SEED=4 MINS=6 W=844 H=390 node --import ./reg.mjs fuzz.mjs

What it found and what was fixed:
- a toast, banner or high-five timer for Player 2 after they left threw every frame (toasts now skip anyone who has left; timers are removed before they run)
- after Player 2 left, a bump on their controller took over Player 1's character, so Player 1's own controller stopped working (now it shows a hint to press Start to join)
- a resident working beside the café patio could pin you between a table and a planter (you now squeeze past when there is nowhere to step)

`t30.mjs` covers all three (9 checks).

## Round 32: the shared clock

`fuzz.mjs` now takes `ROOMS=1` to hop both players into random buildings instead of to doors. `spot.mjs x,z ...` walks
eight ways from each spot, to tell a real trap from a wall. Seven more two-player runs (phone landscape and portrait,
1080p, inside every building) gave no errors and no real traps.

Fixed: going to bed (or a nap) skipped the shared clock even while your partner was fishing, driving, mid-match, in the
balloon, carrying, taking a photo or talking. Now the bed tells you to wait and lets your partner know you're ready.
`t31.mjs` covers it, plus the "nod and you're next" when both talk to the same resident (6 checks).

## Round 33: hitches and detail

`PROF=1` on `fuzz.mjs` times every system's update each frame (real clock) and lists frames over 33 ms and each
system's average and worst time. Two timed runs (town and room-hopping) showed no slow frames after start-up; every
system averages well under 1 ms. Rendering isn't measured here (WebGL is stubbed).

Detail pass with existing furniture only: the workshop (wall shelf, clock, pennant, painting, coat rack, basket, stool,
rug, crate shelf) and the three residents' homes (dresser, potted trees, wall shelves, rugs, clocks, a pouf, art).

## Round 34

`t33.mjs` (11 checks): meteor-shower nights. A playtest found that once a shower started (9 pm to 2 am) neither player
could open doors, talk to anyone or get in a car: the "Make a wish" prompt sat on each player at distance 0 and
outscored every other interaction. The wish (and the kite prompt, built the same way) now has priority -4, so it only
shows where nothing else is in reach. Checks doors, residents, a vehicle, a real chat, both players still catching a
star fragment out in the open, the shower ending, and frame times through the night.

`t32.mjs` (15 checks): the new things to buy. Nine indoor pieces the game already drew but never sold (tea station,
bread oven, cake case, flour crock, larder, tall cabinet, oak barrel, wooden crate, chalkboard) and four yard pieces
(mailbox, signpost, washing line, sun parasol). Both players place each one; each costs money, solid ones get colliders,
the chalkboard hangs on a wall, yard pieces refund in full.

`t34.mjs` (8 checks): quiet corners. Benches, lookout telescopes, picnic tables, birdbaths and signposts at the high
meadow, the ruins and cliff lookouts, the lighthouse yard, the forest edge and the old meadow. Benches seat both players,
telescopes show a sight by day and stars at night, and nobody gets wedged among the pieces.
Spots came from `checks/pickspots.mjs` (clear of roads, trees, water and discoveries) and `checks/placeden.mjs`
(props and colliders around each named place).

## Round 35

`t35.mjs` (10 checks): the shared text box (playtest notes, save codes, the playtest report). If your partner opened
one while yours was up, yours was removed without being closed and you stayed frozen for the rest of the session.
Now a partner's box can't be snatched (they get a "try again when they're done" toast), your own old box closes
properly, and a box whose owner leaves the game closes itself.

`d35.mjs`: probe of which prompt wins in front of every door at eight hours of the day. Only a resident's doorstep
chore (a few seconds) ever beats a door; no lasting takeovers like the meteor shower.

`t36.mjs` (11 checks): the top of the beach (sun parasols, deck chairs, a barrel and crate), a bench and signpost on
the coast path, and a bench, birdbath and lookout telescope on the island facing the lighthouse. Deck chairs hold one
each: the other player gets no seat prompt and takes the next chair. Checked with `checks/pickspots2.mjs` and
`checks/hprof.mjs` (a text height map: the beach is all slope, so the chairs sit on the flat at its top).

## Round 36: shared activities when one player walks off or leaves

- `t37.mjs` (12 checks): the music stand and the bandstand share one tune at a time. Joining the band no longer cuts your partner off mid-busk, walking off stage frees it with no stuck "Play" prompt, and a player who leaves mid-tune frees the stand.
- `t38.mjs` (6 checks): a pet agility run is called off when its owner leaves the game, instead of carrying on for whoever is left.
- Also: the pottery wheel is freed if the potter leaves the game.

## Round 37: the deep forest, the old ruins and readable signposts

- `t39.mjs` (7 checks): a woodland rest stop in the deep forest (bench, picnic table, signpost, crate, barrel) and a seat at the old ruins. Every wayside signpost can be read: it names the two nearest places, how far, and which way from where you stand. Signs never take over a nearby prompt, and nobody gets wedged among the new pieces.

## Round 38: every prompt, both players at once

- `sweep.mjs`: for every interaction in the game, Player 1 uses it, Player 2 uses it while Player 1 is still busy (picking the first menu option for each), then both let go and walk away. Reports script errors and anyone left unable to walk.
  - `LOC=all` covers rooms indoors, `DYN=1` covers prompts that move (people, pets, vehicles), `HOUR=22` runs it at night, `START`/`COUNT` pick a slice.
  - Round 38 result: 418 prompts by day and by night, no errors, nobody stuck.
- Also: a stray's prompt does nothing if the stray has just wandered off at nightfall.

## Round 39: cliffs, pier and park; sweep with Player 2 first

- `t40.mjs` (7 checks): a signpost and birdbath at the cliff-top lookout, a signpost and bench at the pier's landward end, and a picnic table, birdbath and signpost on the park lawn between the flower beds. The bench seats two, all 12 signposts read, no sign steals a prompt, nobody gets wedged.
- `sweep.mjs` now takes `SWAP=1` to let Player 2 go first. Result: no errors, nobody stuck, by day and night.
- `d40.mjs`: a probe that watches a few hours of town life and counts residents standing inside each other and residents who hop when stuck.

## Round 40: residents and the valley's own seats and lookouts

- `t41.mjs` (15 checks): the picnic tables out in the valley (meadows, forest, park lawn) now seat four, players and residents alike, with the shared-picnic moment for two players. Residents sit at them too and nobody is thanked for a table that was always there. Deck chairs hold one resident. Residents stop at the lookout telescopes and birdbaths on their walks.
- `sweep.mjs` with the new table prompts: no errors, nobody stuck.

## Round 41: props that sit on the ground

- `floatprobe.mjs` checks every outdoor prop for a corner in the air (over 0.2 m), for digging in (over 0.35 m), for standing on a road, for overlapping another prop and for standing inside a building's box.
- `rotprobe.mjs 47,48` gives a prop's ground spread at its current turn and at the turn facing downhill. Benches on a hillside sit level when they face down the slope.
- `flatspot.mjs 49,68` finds the nearest level spot that is off the road and clear of colliders (env MAXS, DMAX).
- `roaddist.mjs` gives the exact gap between each prop's edge and the paving. Use it instead of the coarse road mask.
- `offroad.mjs 22,23` gives the spot just past the road's edge for each listed prop.
- `spotrender.mjs "x,z,yaw;..."` (env DIST, PITCH) draws close-up views with the software rasterizer. `spotpng.py` turns them into one sheet.
- `t42.mjs` (10 checks):
  - No seat has a leg in the air.
  - Seats, public picnic tables and residents all use the drawn height.
  - Both players sit on the Ridge Overlook bench and get up again.
  - The moved signposts and crates are off the paving.
- `t36.mjs` now finds the beach umbrella at its new spot.

## Round 42: round bases on slopes

- `scenefloat.mjs` (env MIN) lists every grounded piece the running game put in the valley whose footprint hangs over a slope. It catches pieces outside the baked town props.
- `plotcheck.mjs` measures how far each sandcastle plot's rim sits above or below the sand.
- `t43.mjs` (8 checks):
  - The twin-stone plinths, the braziers and the sandcastle plots rest on the ground.
  - Both players stand on the sand at a plot's low edge. Before this round they stood 0.7 m in the air on its walk-on top.
  - The plot's prompt still works.
  - The bench you find together sits on its lowest leg.

## Round 43 (last pass): carrying together

- `t44.mjs` (7 checks):
  - When one of you walks on, the other is pulled along.
  - A sudden stretch warns that it's slipping, and closing up saves it.
  - Pulling apart on purpose still sets it down.
  - One of you can lead it all the way to the door while the other only holds on.
- `t27`'s moving-day carry still fails now and then: a test bot walking straight at its target can get stuck behind a fence. It failed 1 in 6 runs this round, down from 3 in 5.

## Round 44: five hidden places

- `t45.mjs` (52 checks): the Old Windmill, Lantern Tree, Skywatch Tower, Fernwater Springs and Saltwind Camp.
  - Each is found by walking up to it, and the map tab and pin menu follow.
  - No piece floats or is buried on its slope, and the tower stairs meet the ground.
  - Both players can use each place at once and get its together moment. One player alone still can use each.
  - Both climb the tower stairs, the rail holds, and the telescope and bell cannot be used from underneath.
  - Nobody is wedged at 120 spots around the pieces, and no new prompt sits on an older one.
- `sweep.mjs` by day and by night (Player 2 first): no errors, nobody stuck. `fuzz.mjs` seed 44: no errors.
- The camp first sat on a walk-on boulder the site finder had skipped. A software render showed it, and the camp moved 8 m west.
- `poirender.mjs '[["label",x,z,yaw,dist,pitch,lift,[p1x,p1z],[p2x,p2z]],...]'` draws the booted game (players and the hidden places included) with the software rasterizer. `spotpng.py` makes the sheet.

## Round 45: shorter months, nicer rooms, cars and townsfolk

- `t46.mjs`: a month is 7 days, the date matches the weekday, each season's festival comes once a week and never on
  Market Day or the Pet Show, birthdays land on real dates, late seeds are not sold, a year of mornings runs with four
  fairs, and a 28-day save keeps its season. 17 checks.
- `t47.mjs`: all 28 new room pieces build and are placed, every room is dressed, both players walk the length of five
  shops and back out, the three vehicles keep seats, lamps, wheels and outline, and every resident's trade pieces build
  with a matching far copy. 16 checks.
- t26 to t45 all pass. `sweep.mjs` by day and at 10pm with Player 2 first: 141 spots, no errors, nobody frozen.
  `fuzz.mjs` seeds 45 (desktop), 7 and 3 (phone size): no errors. Seed 7 prints one "STUCK?" at (117.5, 43.3) outdoors,
  and it prints the same line on the round 44 code.

## Round 46: the drop-in opening

- `opening.mjs`: two curious players wander a new game, try whatever is near and poke through its menus. `SEED=1 MINS=14 LOG=1`.
  Prints what they did, messages per minute, quiet spells, prompts on screen, dead ends and errors. Its "can't get out of" lines for
  swimming and court matches are the bots (they never swim ashore or walk far enough off court), not the game.
- `camaudit.mjs [building ids]`: stands a player round every building, looks from eight ways and counts views where drawn geometry
  hides them. `VERBOSE=1` names each spot, and `PROPS=cafeTable,stall,streetTree` looks round those instead. Trees out in the wild aren't checked. Give each run a few ids and run them side by side; all at once takes 80 s.
- `t48.mjs` (29 checks): this round's fixes.
- `t41.mjs` fails now and then (5 of 32 runs on the round 45 code): the Mayor can be called away before he sits down.

## Round 47: bodies that fit

- `fitaudit.mjs [filter]`: uses every kind of seat, ride and court, then prints the gap between body and seat and between shoe and
  ground. Ground gaps near 0 are right; a big seat gap on a picnic table only means the bench ends before mid-thigh.
- `t49.mjs` (17 checks): shoes on six surfaces, the swing, the scooter, the deck chair, no broken positions, roof tiles, brass.

## Round 48: roads

- `trafficaudit.mjs [seconds]`: lets the town's own cars drive, then prints how much of the time a wheel is off the road, how far, how
  often they stand still and how often they turn round.
- `roadblocks.mjs`: lists anything solid within a van's width of the middle of a road.
- `moveaudit.mjs [shard of]`: moving day on every route between two homes, one player leading and the other only holding on.
- `t44.mjs` now always uses the hardest route (past the cafe corner); before, which job came up decided whether it passed.

## Round 49: residents' days

- `lifeaudit.mjs [shard of]`: stands near each resident at six hours of the day and prints how much of the time they are working,
  walking, resting, chatting or just standing. Names anyone it finds under water.
- `jobaudit.mjs [shard of]`: walks every resident to every job they have and lists the ones they can't get to, with the reason.
  "taken" means another system (an errand, the bonfire) called them away, which is fine.
- `t50.mjs`: work, meals, personal projects, afternoons off, dry feet, paths.

## Round 50: events

- `eventaudit.mjs [name,name]`: goes to each of the town's events and prints how many residents are there and what they are doing.
- `t51.mjs`: fairs and their results, market, lanterns, bandstand, bonfire, breakdowns.

## Round 51: evenings

- `homeaudit.mjs`: goes into the inn and the three homes at three hours of the evening and prints who is in and what they are doing.
- `t52.mjs`: the inn, suppers, windows, bedtime.

## Round 52: races and sports

- `raceaudit.mjs lay`: every road clear of posts, water and steps. `raceaudit.mjs coast2 car 0.7 5`: runs races and prints who came where, and anyone left behind afterwards.
- `ladderaudit.mjs tennis 2 0.6`: wins per rung.
- `t53.mjs`: races and ladders end to end.

## Round 53: friendships and memory

- `memoryaudit.mjs 56`: weeks of ordinary life; prints how many conversations open with something shared, how old it is, how often lines repeat, and how many squabbles come and go.
- `t54.mjs`: memories, promises, squabbles, hugs, walks and being asked along.

## Round 54: animals and conversation

- `petaudit.mjs pets`: a few days on the plaza; what each resident's pet spends its time on, who plays with whom, thefts.
- `petaudit.mjs herds`: what each herd is doing at five hours of the day, and where they stand in rain.
- `t55.mjs`: pets, thieves, jealousy, the ball, herds, trust and lines.

## Round 55: shop fronts

- `t56.mjs`: every shop dressed, open and shut on time, stock through the day, nothing blocking a door or a counter, level doorsteps, and the inn's regulars indoors.

## Round 56: residents' own plans

- `workaudit.mjs`: every project at every stage and every keepsake: dry, off the road, out of doorways, room to work at it, and none in another's way.
- `t57.mjs`: stages, lending a hand, friends helping, unveilings, the clock, saving.

## Round 57: moods

- `t58.mjs`: bad days, friends coming over, cheering people up, good news, stories that grow, neighbours admiring each other's work.

## Round 58: noticing you, and habits

- `t59.mjs`: reputations, new clothes, joining in with what you're doing, being talked about, every hobby done by two people, the way onto the pier.

## Round 59: walking and running

- `t60.mjs`: no sliding feet, sunken shoes, crossed knees or snapping joints, for everyone at four speeds, and setting off and stopping.

## Round 60: playtest prep

- `t61.mjs`: both players visible either side of every building, the opening goals and mailbox, befriending a Burrowling start to finish.
- `t62.mjs`: road edges, lamplight, wet ground, the ruins (floor, road and arch), room corners and floor tiles, footing shade.
- `t63.mjs`: tide, rock pools, huts, who is on the beach, the ball game, sunset, marshmallows, and the light beams' switches and sources.
- `mv.mjs`, `reachaudit.mjs`, `saveaudit.mjs`, `framecost.mjs`: see the top of each.
- Known flake: `t42` (about 1 in 12: whoever's asked to sit on the pier-side bench has other plans).

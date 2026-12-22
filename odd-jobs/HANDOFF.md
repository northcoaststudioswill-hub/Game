# ODD JOBS: handoff

## Status (pass 5, Dec 14 2026): drenching the world in lore
- **Shop windows on all 18 landmarks** (`src/detail6.js`). Open-structure landmarks get a shed with a painted interior and a name board: SERVER SHED (Data Center), FEED VIEWING BOOTH (the Seep), JUNE'S PRODUCE SHED, MORT'S POTTING SHED, BAIT SHACK (pier), ROAD POST OFFICE (Hank), GUARD BREAK ROOM (Todd's booth), LANTERN GIFT SHOP (Sunkeep). The Gas-N-Go window moved clear of the old dark window. Shot: `screenshots/37-landmark-sheds.png`.
- **Lore vignettes** (`src/lore5.js`): 18 groups of people doing lore things, with their own barks. All of them can be kicked or run over, and they get up swearing (cartoon).
  - **Glenn's dome:** the goose-problem protest at Town Hall, people stuck at the hubcap-key bathroom, HI MOM at Camera Two, haggling at Brick's, lake bucket brigade at the Data Center, Mort's blinking tomato, Zeke's left-turn-only customers.
  - **Bibi's dome:** Relight Night lantern fans, Flow Pros plunger drills, Bottie fans dancing CLANK, Feed scrollers at the Seep, Louie's dug-up petunias, Hank's boulder victims.
  - **Countryside:** the DOME OR BUST hitchhiker, sprout wranglers chasing sock thieves at Sproutwild, Iron Dome tourists, a creek fisher catching boots, and the between-the-domes renters who can hear Byron in their teeth.
- **24 Easter eggs and environmental storytelling** (LOOK prompts, a found counter, $10 each). A few of them:
  - **Glenn's dome:** a LOST GOOSE poster, a goose chalk outline with a crown, the hubcap shrine, Zeke's Department of Explaining basement, Brick's raccoon employee, Diane's recycling note (Diane still unseen), the LAKE (FORMERLY) gauge, the duct-taped TEMPORARY dome patch.
  - **Bibi's dome and the countryside:** Louie's holes, the Flow Pros van, CLANK graffiti, the lantern mailbox of letters returned to King Bibi, the Feed eyeball, the warm-rock plaque, Bibi's COMEBACK TOUR map, VOLT WAS HERE burnouts, TODD'S DOME (PENDING) over an anthill, the sock pile, Byron's energy-drink mountain, Hank's boulders GERALD / GERALD II / NOT GERALD.
- **4 side gigs (GTA-style), each from an ODD JOB BOARD beside its giver:**
  - THE GOOSE PROBLEM rampage (Glenn): shoo 12 geese in 60 s; they chase and honk at you.
  - STALE & UNFIT STANDEES rampage (Byron): smash 10 cardboard Kyron Strains standees across both towns.
  - REPO RUN (Bobby Screwdriver): ram the car marked $ OWES BOBBY until it explodes.
  - BOTTIE'S STREET TEAM: hit 6 rings and posters go up.
  - All of them have a HUD timer, pay, a best score and a Channel Six line.
- **Minimap and map:** both domes are drawn (King Bibi's gold ellipse with its gates), with GLENN'S DOME / KING BIBI'S DOME labels. Shot: `screenshots/41-map-two-domes.png`.
- **Merv's comparison close-up** is reshot in the open, and his model now has the white gloves, white boots and abs from his card.
- **Zip:** only the best 12 screenshots are packed (`ZIP_SHOTS` in `build.py`); the rest stay in `screenshots/`. Zip is ~5.6 MB.
- **Tests:** three timing-sensitive checks (jump, prop smash, escort van) now poll instead of using a fixed wait.

## Status (pass 4, Dec 14 2026): our graphics, two domes, full cast
- **Our graphics (`src/style4.js`):** every character was rebuilt as the voxel chibi from Will's card art. That means a big blocky head, dark pixel eyes with a white shine, rosy cheeks, a toothy grin and fist hands, plus per-character hair, hats, beards, glasses, ties, overalls and signature props (`LOOKS4`).
  - Louie and Beef are blocky Shibas. Lil Bottie and Lil Cache are their robot designs. Big Merv is the giant red bruiser from his card.
  - Dialogue boxes show a 96 px portrait from Will's art (`src/portraits/`, inlined by `build.py`).
  - Comparison sheets: `screenshots/27-art-vs-ingame-1.png`, `28-art-vs-ingame-2.png` (made by `tests/shots_cast.mjs` + `tools_compare.py`).
- **Two domes (`src/lanterndome.js`):** Mayor Glenn's Dome covers Mistake Bay. **King Bibi's Dome** is a gold ellipse (rx 160, rz 200) over Pocket Lantern with a wall that collides.
  - Its west gate faces Glenn's east gate across a strip of countryside on the main drag ("Between the domes").
  - Its south gate drops onto the **Lantern Bypass** (now z=210), which runs from Glenn's South Gate over Seep Creek to Bibi's south gate. Sproutwild and the Iron Dome ruins sit out on the countryside.
  - The HUD zone names show which dome you're under.
- **Channel Six bumper (`src/pass4.js`):** a ~3 s "PROGRAMMING NOTE / NOW STARRING" card with Hal and Nigel, the old lead spinning out, the new lead spinning in, and a jingle on every lead change.
- **Full cast (`src/cast5.js`), per Will's "No exclude no one, full lore, full cast":**
  - **King Bibi** at his south gate, with his desk and a RED LINE painted on the ground. His side job THE KING'S ORDER: a combo meal to go, from Gas-N-Go in the other dome ($75).
  - **Bobby Screwdriver's** podcast booth. His big screen reads YOUR transactions and says how screwed you are.
  - **Byron Pains** at a table between the domes. Three hours, no edits; he gets bigger each time he "wins" and gets argued back down.
  - **The HASBARA desk** by Will & Erin's (IDF / HASBARA / DESK screens). As Will: WHO IS THE BAD GUY?, an INSTALLING NARRATIVE bar, peds stop and stare, and five little King Bibis march through.
  - The **Iron Dome ruins** (a ring of struts on a hill) and street-lore billboards.
- **Fixes:** the "Ask Todd for papers" gag moved away from Todd (the prompts no longer overlap). Traffic wedged at a T-junction now turns around along the road graph, and teleports to mid-road only when off camera.
- **Tone pass (`src/tone5.js`), per Will's "crass, violent, all the lore, edgy humor" note (hard limits kept):**
  - **Wanted stars 1–5:** more chaos during a chase adds stars. Each star adds Todd cruisers (3+ spawn ahead of you), with Todd escalation barks and a HUD star row.
  - **Cars explode:** ramming traffic or cruisers builds damage, then smoke, then a fireball with debris that knocks down nearby peds, leaving a burnt wreck that smokes and collides. A wreck clears off-camera after 45 s and is replaced. Your own car blows up when totaled. Cruiser kills get Todd's "That was a RENTAL!" and a Channel Six line.
  - **Peds fight back or flee:** after a knockdown, ~38% square up, chase you and slap you (a knock-back and "$3 for emotional damages"), and your lead fires back a comeback. Others run away screaming; the rest hurl insults.
  - **Gross-out:** 8 porta-johns ("GARY'S OFFICE", "OUT OF ORDER SINCE DAY 3"). Kick or ram one and it tips with a SPLOOSH, a brown splat and gagging bystanders.
  - **Sarcastic Channel Six ticker items** and **RADIO KDOME 88.1** lore ads while driving (Flow Pros, Brick, Lil Bottie, Gas-N-Go, Glenn, Back Bibi, Bobby, Byron, Mort, Vern, Todd).
  - **5 satirical billboards** on the bypass.
- **Detailing (`src/detail6.js`):** 10 landmarks have a lit storefront window with its own painted interior: Zeke's tool wall and hatchback, the Gas-N-Go shelves and hubcap key, Glenn's goose in the TEMPORARY OFFICE, Brick's HALF OFF shelves, the Channel Six desk, Trish & Diane's cans and a BACK LATER, D. note (Diane is never shown), LIVE LAUGH LOUIE, Flow Pros pipes, Bottie's CLANK studio and Pappy's. Shots: `screenshots/35-storefront-windows.png`, `36-storefront-windows-2.png`.
- **Zip:** `art_ref/` is no longer packed.

## Status (pass 3, Dec 14 2026)
**ONE seamless open world.** Mistake Bay (under the Dome), Pocket Lantern, the gate block party, the Seep, Seep Creek and the Sproutwild meadow are all one map joined by real roads. There is no level select and no teleporting between maps.
- **Story = 3 chapters, 24 missions, 1 save.** Chapter 1 stars Zeke (Mistake Bay), chapter 2 Will (Pocket Lantern), chapter 3 Erin ("All Hands", both sides). The playable lead swaps in place when a chapter finale ends, and their car is dropped on the nearest road. Mission givers for the current chapter get the yellow !.
- **Free roam:** all 21 cards, 30 drones and 24 gags are live everywhere from the start. Race givers open per unlocked chapter: Volt (Mistake Bay), King Soggy (Pocket Lantern), Officer Todd (the gate). Each has 3 races; the 3 bonus races come from the shops.
- **Connections:** the Dome gate on the main drag, plus a new **South Gate** out of the Dome onto the **Lantern Bypass** highway (z=195). The bypass crosses **Seep Creek** on a bridge, has links up into Pocket Lantern's three north-south roads, and runs past the **Sproutwild** meadow (giant sprouts).
- **Save:** a fresh single format, `oddjobs_world_v1` (`v: 2`, `story` 0–24, per-chapter race wins, per-character outfits, global collectible keys). The old per-level save and level-select code is gone. `S.level` and `S.mDone` are now read-only views derived from `story` (see `decorateS` in `src/openworld.js`).

## Milestones this pass
1. **Road AI (`src/roads.js`):** a road graph built from ROADS (nodes at road ends and intersections), routed with Dijkstra.
   - Racers and mission targets route along roads between their checkpoints, keep a lane offset and brake before corners.
   - Todd's cruisers chase directly only with line of sight; otherwise they follow road routes.
   - Traffic wanders the whole graph, keeps right, picks turns at intersections, brakes for corners and queues behind other cars.
2. **Mashup content (`src/levels3.js`), now chapter 3:** Erin's 7 missions + finale, 3 races + a bonus, 7 cards, 10 drones, 8 gags, 4 outfits, 3 new cars, and the block party at the gate.
3. **Polish (`src/polish3.js`):**
   - Car enter/exit animations: walk to the door and duck in; pop out with a hop and sometimes a stretch, wave or shrug.
   - Camera: pulls in and lifts for walls and tree crowns.
   - NPC tags scale down with distance and hide within 11 m. Smoke is lighter and smaller. Beacon columns fade as the camera gets close.
   - Edge-on billboards that stood in the middle of the road moved to the roadside.
4. **Lore and life:** 8 cast conversation pairs that play when you walk near, both-sides barks in chapter 3, new acts (stretch, wave, facepalm, laugh, point), and 6 more billboards. See REFERENCES.md.
5. **Mobile performance:**
   - On phone-tier quality, only character, car and drone outlines draw (world outlines are skipped), and draw distance is shorter.
   - Adaptive resolution scales from 1.0 down to 0.6 under load.
   - Far NPCs skip animation on touch devices.
6. **One world (`src/openworld.js`):** the steering above.

## Owner rules (must keep)
- Take the structure from classic mission-based driving games. Don't use names, art or assets from any existing game.
- **Don't use Plasma Blade at all. No Guttercrown.** Full lore, full cast is now in scope (King Bibi, HASBARA/IDF desk, Bobby Screwdriver, Byron Pains, as the lore docs portray them). STILL OUT: the slur (the "J" line, including "J-lighting"), any slur or hateful stereotyping of a real ethnic or religious group, and anything sexual (Byron's body-count questions are left out). The comedy targets the characters, not peoples. Violence stays cartoon (fireballs, flying peds, slaps; no blood or gore).
- Diane is never pictured (notes and cans only). Gary only gets stage directions. Hal & Nigel run Channel Six.

## Files (concatenated in this order by `build.py`)
`core.js`, `world.js`, `lore.js`, `actors.js`, `game.js`, `roads.js`, `missions.js`, `levels.js` (chapter 2 data + shared shop/rig code), `levels3.js` (chapter 3), `polish3.js`, `openworld.js`, `style4.js` (art-matched rigs, portraits, close-up camera), `lanterndome.js` (King Bibi's Dome), `cast5.js` (full cast), `tone5.js` (rampage, stars, explosions, porta-johns, radio), `detail6.js` (storefront windows, sheds), `lore5.js` (minimap domes, vignettes, Easter eggs, side gigs), `pass4.js` (Channel Six bumper), `main.js`.
Later files deliberately reassign some earlier functions; for example, `openworld.js` replaces save/load/collectibles/progress.

## Tests (Playwright)
`node tests/test.mjs` (chapter 1 + desktop/phone), `node tests/test_l2.mjs` (chapter 2, ramps, damage, phone), `node tests/test_l3.mjs` (chapter 3 missions, one-world checks, South Gate drive, aerial shot), `node tests/test_ai.mjs` (road AI). Plus `node tests/test_p4.mjs` (two domes, bumper, full cast, rampage/stars/wrecks/porta-johns/radio/peds fighting back, prompt overlap). All five report ALL PASS.

## Known issues
- The cast bible flags real-person parodies (King Bibi, Bobby Screwdriver, Byron Pains) as release blockers. Will put them back in scope for this build, but they need his call again before anything public.
- Comparison close-ups are framed by script, so a few are tight or partly blocked (Merv sits by the warm rock).
- The game is `index.html`, about 1.6 MB.
- The pier's BAIT SHACK stands over the lake edge (reads as stilts).
- The extra rigs (vignettes) cost frame time; in headless software rendering some tests needed polling. Untested on a real phone this pass.
- Side gigs don't block story missions, but you can't start one during a mission.
- Wanted stars only ever go up during a chase; losing the cops resets them.

## Next pass
1. Graphics pass against Will's lore art: portraits and palette per character (hair, outfits, faces), landmark silhouettes (Great Lantern, Dome, the Seep), and a character select at home to swap leads freely after the story.
2. More districts on the bypass (a Seep Creek boardwalk, the Sproutwild nursery interior), and a highway race.
3. Static-geometry merging for phones, and pause-on-blur.

## Pass 6 (Dec 14, 2026): performance, Chapter 4 "Lid Night", gigs vs story, reactive lore

### Performance (src/perf6.js, tests/perf.mjs)
- mergeStatic6 merges static toon meshes and outlines by material, 70 m cell and shadow flag: about 2150 meshes become about 335.
- lod6 runs every 0.25 s:
  - Hides vignette rigs past 95 m (HIGH), 70 m (MED) or 55 m (LOW).
  - Hides peds past that distance + 15 m and porta-johns past it + 40 m.
  - Mid-range groups animate every 3rd frame.
- Headless swiftshader, 90 frames per spot. Each cell is avg ms (fps) / draw calls, BEFORE → AFTER:

| Case | Town Hall crowd | Bibi's dome | Between domes |
|---|---|---|---|
| Desktop 1280×800 HIGH | 119.8 (8.3) / 596 → 100 (10) / 476 | 79.2 (12.6) / 1125 → 61.6 (16.2) / 775 | 75.3 (13.3) / 681 → 64.2 (15.6) / 423 |
| Phone 390×844 MED | 27.3 (36.6) / 318 → 22.5 (44.5) / 160 | 22.1 (45.3) / 459 → 20.2 (49.4) / 367 | 21.2 (47.3) / 249 → 19.8 (50.4) / 226 |
| Phone 375×667 LOW | 18.0 (55.6) / 225 → 16.7 (60) / 143 | 17.0 (58.7) / 369 → 16.7 (60) / 276 | 16.7 (60) / 177 → 16.7 (60) / 164 |

- Desktop HIGH in software GL is limited by pixels and shadows, so expect much better on a real GPU.

### Chapter 4 "Lid Night" (src/levels4.js)
- The story now runs to 32 steps and chapterOf returns 4. Outfits are saved per star per chapter (the key gets a '4' suffix).
- The lead rotates by mission: Zeke, Zeke, Will, Will, Erin, Erin, Zeke, Will (finale).
  - The swap happens automatically between missions, with the Channel Six bumper.
  - The getters on LEVELS[4] (star, starName, defCar, outfits) drive the swap.
- Missions, with the new types:
  1. Glenn: Department of Explaining. Zone hold: stop under 4 Feed antennas.
  2. King Bibi: RED LINE. Barrage dodge: paint balloons along the bypass, 6 hits fails.
  3. Bobby Screwdriver: Audit the Campaign. Smash quota: 15 Re-Elect Glenn signs.
  4. Byron: Forty Feet Tall. Growing target: Kyron's float grows over time; ram it 4 times.
  5. Todd: Mediation. Glenn and Bibi in the back seat; the argument meter rises; 3 snack-stop rings, then the neutral table.
  6. Bottie: The Feed Is Hungry. Collect 6 remotes during a forced 3+ star chase.
  7. Marcus: HASBARA HOUR. Derby: wreck 3 of Byron's fans at the Iron Dome ruins.
  - Finale (Erin): Lid Night, at night.
    - Pick up Zeke, which triggers a 4–5 star chase.
    - Get to the Seep and ram The Feed broadcast van off the air.
    - Reach the gate between the domes. Unlocks The Comeback Limo.
- Races (giver Hank), each with a Lantern Bypass leg:
  - Lid to Lid
  - Dome Hopper
  - Countryside Scramble (unlocks Glenn's Lid Lifter)
- Bonus: Lid Night Sprint (giver Derek).
- Also added: 7 cards, 8 drones, 6 gags, 4 outfits per lead, NEWS lines for each mission, and a chapter intro.

### Gigs vs story, plus fixes
- Side gigs work in free roam in every chapter. Starting any story mission or race cancels a running gig cleanly, with the toast "SIDE GIG CANCELLED: story calls".
- The Bait Shack shed now flips to the shore side of the pier (no more floating over the lake).
- signMesh now has a back face, so sign text is no longer mirrored when seen from behind (the same fix applies to every sign).

### Lore drip
- Barks:
  - L4_BARKS for 12 cast members during chapter 4.
  - CHAOS_BARKS once you've caused 3+ explosions or reached 3+ stars (Todd, Glenn, Bibi, Bobby, Vern, Merv, Marcus).
- KDOME 88.1 radio: 55% of ads are now reactive. They cover star level, explosions, bonks, tipped porta-johns (Gary stage direction) and story phase (block party, Lid Night, after the finale).
- The Channel Six ticker adds a reactive line plus CHAPTER n • STORY x/32.

### Tests
- test, test_l2, test_l3 (counts are now 28 cards, 38 drones, 30 gags), test_ai, test_p4 and the new test_l4 (about 37 checks: every ch4 mission, rotation, finale and limo, gig cancel, Bait Shack, reactive radio and ticker) all pass.
- perf.mjs prints the table above. shots_ch4.mjs retakes the ch4 shots.

### Known issues
- The Kyron float reads small at distance.
- RED LINE balloons are hard to catch in a still screenshot.
- Desktop HIGH in headless is about 10–16 fps (software GL).


## Pass 7 (Claude Duet thread): tool belt, walk-in shops, lore polish
- `src/weapons7.js`: the TOOL BELT. Ten cartoon tools, no guns: Brick's Plunger (3-hit combo, 3rd hit FULL FLUSH pulls people in), Marcus's Pipe Wrench (heavy, dents and blows up cars), June's Cast Iron Skillet (CLANG, deflects slaps), Erin's Garden Rake (360 sweep), Drain Snake (15 m yank, "FREE ESTIMATE" coins), Flow Pros Hydro Jet (hold to spray, refills at hydrants, smashed hydrants become geysers, hoses out wreck fires), County Zucchini (lobbed burst), Vern's BLUE Slushie (freezes people in ice, spins out cars and Todd), Will's Selfie Stick (flash dazes people, blinds cops, lowers heat), Gary's Cooler (rapid "A COLD ONE" cans). Comic hit words float up (POW-style words plus ring-out names like TWO STARS, GUTTER BALL). Save: `S.wpn7 {owned, ammo, cur}`.
  - Controls: Q / 1-0 / mouse wheel / pad LB switch, F / click / pad X / touch KICK button use. Touch has a new TOOLS button (#bWpn) above RUN. On foot the KICK button label shows the tool's verb.
  - Pickups (yellow ODD JOBS crates): skillet + zucchini outside June's stand; everything else inside the shops below.
- `src/interiors7.js`: eight walk-in rooms (Gas-N-Go, Zeke's Garage, Brick's Market/Drain Daddies, Town Hall office, Channel Six studio, Will & Erin's, Flow Pros shop, Bottie's studio). Yellow WALK IN mats at each landmark door. Rooms are built lazily at x 1500+ (60 m apart), z 1500, under `scene`, with a cutaway camera, their own collision, hotspot rings, puppet cast, and lore jokes. Entry is blocked during missions and chases; tools can't be used inside. `collideStatic` skips x,z > 1000 so the map edge doesn't fight the rooms.
- `src/lore7.js`: rounded pill labels (labelSprite override), landmark labels shrink with distance and hide on arrival, more storefront names woven into the filler shops, Kevin Two the giant hot dog outside Gas-N-Go, more idle barks, yellow shop squares on the minimap, `window.__oj7` test hooks.
- Not checked: how any of it looks (no browser in that session); everything was exercised in a Node fake-DOM harness only.

## Pass 8 (round 2): the town comes alive (src/ai8.js)
Will asked for more detail and smarter AI before any graphics work. Everything is in `src/ai8.js`, loaded right before main.js.
- **Pedestrians** get states on top of the old sidewalk walk (`p.s8`): chat in pairs (one walks over to the other), phone calls, jaywalking across the road, gathering to film explosions and tipped porta-johns, helping a bonked neighbor up, calling Todd on you (orange minimap dot, adds heat if you don't leave or stop them), and going home at night (half of them, back out in the morning). Heads turn toward you when you walk close. Peds far from you walk back on near you out of view, so the area around you always has people.
- **Regulars:** CARDIO GREG (jogger), DOG GUY with Biscuit (dog on a leash that barks and circles when its owner gets bonked), CLIPZ (streamer who follows and films you), H.O.A. DEBRA (writes a $2 citation if you leave the car on a lawn), a Re-Elect Glenn volunteer with a placard.
- **Drivers:** calm, rusher or nervous. They stop for you or for people in the road and honk with lines, slow down for sirens, say something when you hit them, and sometimes road-rage (red minimap dot): they chase and ram you for about 11 seconds, then calm down and rejoin the roads. Cars far away come back around closer out of sight.
- **Cast:** steps around their spot (not the real-person parodies, Hal, Nigel or Merv), turns toward you when you come close, and reacts with a line when you swing a tool near them.
- Hooks wrapped: animRig, spawnPeds, updatePeds, bonkPed, pedGetUp, boomAt, tipPorta, carCarCollide, updateTraffic, updateHR, drawMinimap. Test hooks are on `window.__oj8`.
- Checked only in the Node fake-DOM harness (desktop and 390x844). Visuals and the real iPhone feel are unchecked.

## Pass 9 (round 3): more cast, crew and lore living in town (src/life9.js)
- **Lore regulars on the sidewalks** (ROLE9): Linda (Pool Supply, pool noodle, "Divorced. Thriving. Hydrated."), a Guardian of the Light (lantern that glows at night), a Slopverse Survivor (DAY 3 badge), a Bessie Watcher (binoculars), a Glimmer & Co. rep. Phone gets 3, desktop 5. Pocket Lantern folk walk Lantern-side roads.
- **Named locals do their bit** (QUIRK9): Triston, Scapula, Big Keith, Kyron Strains, Volt and the new regulars pop a bubble and a line when you are near, react to big air and to tools swung near them. Triston keeps an aura score (toast).
- **Glenn's goose problem**: two flocks (Town Hall lawn, the lake shore by the Pier). They graze, go on alert, one at a time charges you on foot and shoves you, and they scatter or flap up from cars. Glenn comments when you are near the Town Hall flock. Nobody gets hurt.
- **Lore vehicles in traffic**: Flow Pros van, Channel Six van (with dish), Brick's delivery car, Glimmer & Co. courier, Patch Notes print car (phone gets the first 3). Each has its own driver name and honk/hit lines (ai8 reads c.honkL9 / hitL9 / rageL9). Re-decorated automatically if wrecked.
- **Channel Six field crew**: a reporter and camera operator set up near any crowd or explosion for about 24 s and report ("Back to you, Nigel."). Hal and Nigel themselves stay in the studio.
- **Cast visits** (VISITS9): every 28-50 s a cast member walks over to a nearby castmate, has a 3-line exchange, and walks home. Never the next story giver, race giver, shop giver or chapter star, never during a mission.
- **Day and night**: night and morning idle lines for the cast; Mort's clock chimes each in-game hour when you are near.
- More cast pairs in CONVOS (shuffled), 16 more sidewalk chats, 5 more phone lines.
- Fix: a passer-by now gets the chance to help a bonked ped before someone grabs a phone (helpers now trigger).
- Tests: harness t9.mjs (desktop and --touch), plus smoke, t7, t8, t8b, t8c, reg: no errors.

## Pass 9b (round 4): four more walk-in rooms (src/rooms9.js), 12 in all
- **Mort's Cellar** (door at Mort's Garden): shelves of jarred minutes ("4:12 PM, A TUESDAY"), a grandfather clock whose hand follows the game clock, an hourglass that runs up, root vegetables. WIND MORT'S CLOCK moves the time forward 3 hours. Pickup: rake.
- **Hank's Road Post**: stop sign collection, the road log ("car. car. boulder."), Gerald IV indoors in a blanket, wood stove with a flickering fire, rocking chair (+$1), STAY ON THE DIRT. Pickup: wrench.
- **The Pier Shack** (King Soggy): worm fridge, the lost crown display, WANTED: OLD THORNBACK FOR ROCK THEFT, Linda's lake deed, the Bessie log (sightings: 0), the heat lamp reserved for Big Merv. FISH OUT THE WINDOW gives a random catch (20 s cooldown). Pickup: jet.
- **Pappy's Parlor**: photo wall (YEAR ONE, three tents and a dream; THE FIRST DOME (A TENT); the lantern was a candle in a jar), bread box (+$5 once a day), Pappy's radio (Channel Six radio, Lil Bottie on the air). Pickup: skillet.
- Rooms are added to ROOMS7, BUILD7 and ROOM7_KEYS, so mats, the found counter (x/12), minimap doors and t7 pick them up automatically.

## Pass 10 (round 5): genre structure, src/genre10.js
Research notes: /mnt/project-files/odd-jobs/GENRE-RESEARCH.md (Hit & Run and GTA mechanics, what we had, what this pass added, ideas for later).
- Hitch a ride: on foot within 6 m of a traffic car (not your own car nearby, not raging/wrecked/gig target, not during races) -> ACT "HITCH A RIDE". The driver gets out with a line (lore cars use their own hit lines) and walks off. The car leaves TRAFFIC (respawnTraffic keeps the count), and your own car goes home (S.car is unchanged, so saves are fine). The borrowed def is max 29. repairCar on a borrowed car just heals it.
- Hidden rides (VEH clockcar, poolcar, stopcar, porchcar, with DECOR10 roof props via a makeCar wrapper): parked at HIDDEN10 spots, "?" label shown only within 34 m. HOP IN claims it into S.cars and S.hidden10, +$25, and the owner (Mort, Linda, Hank, Pappy) says a line.
- Heat: during a chase, cops need line of sight (lineClear, or within 28 m). Unseen for 1.5 s -> extra drain 7/s, or 16/s once you're 60 m from the last-seen point. A dashed search circle shows on the minimap. Todd lines.
- Car washes WASH10: Pump Four Memorial Car Wash (-84,0, main drag) and Flow Pros Pressure Rinse (270,54). Drive through with heat: $40 respray (new colour, +20 car, chase ends, Todd misreads the colour). Broke: heat is halved. No heat: free +15 rinse. Closed during isEscape missions. Each wash has a 10 s cooldown.
- Odd Rides (taxi-style): while you're driving with no mission, gig, room or chase, every 30 to 45 s a regular waves on a sidewalk 55 to 105 m away (cyan dot, "$ RIDE"). Stop beside them -> drive to a LANDMARKS door before the timer (dist/13+14 s). Pay 25+dist*0.22, a 50% tip if clean and fast, and +$10 per streak step. Crash and chase lines. Getting out or a mission starting ends the ride. FARES10 has 12 regulars.
- Completion % at the top of the progress panel (completion10), plus rows for hidden rides, Odd Rides, hitches and resprays.
- Test: harness/t10.mjs (desktop and --touch).

## Pass 11 (round 6): src/odd11.js
- Tow Calls: in Vern's tow truck (car.type 'tow', $350 at Zeke's garage) with no mission, gig, ride or chase, a call comes every 20 s. It reuses a nearby T5 crash wreck, or spawns a scorched one off the road (orange ring and "TOW ME"). Get under 5 speed within 7 m to hook it; the wreck then trails 6.2 m behind. Drop it at the nearest lot: Vern's lot by the Gas-N-Go (-96,20) or the Flow Pros back lot (236,20). Pay 45+dist*0.2. 75 s to hook, plus travel time after. Vern lines. Fares don't wave down a tow truck.
- Busted citation: after a bust outside missions, Todd reads 3 charges built from S (bonks, props, booms, borrowed car, resprays, geese) with a citation number.
- Card set rewards: completing a chapter's collector cards gives +$200 and a Channel Six line (S.cardSets11; sets already complete on load are marked silently).
- Odd Rides chatter: 2 extra lines per fare (FARE_MORE11), plus airtime and 60+ mph reactions. Airtime with a fare aboard pays +$10 per jump.
- Progress panel row: tows, card sets, citations. Test: harness/t11.mjs (it flushes queued setTimeouts by hand).

## Pass 12 (round 7): polish only, no new content (owner: "Stop adding new content and improve the world and everything that already exists")
src/polish12.js, loaded just before main.js. Everything wraps existing functions:
- building(): plinth band, corner trims, door frame + step, shop awnings, chimneys / rooftop AC units; windows on every floor and side (frames, sills, shutters on Pocket Lantern houses), all instanced. Landmark ground-floor fronts are left to detail6 storefronts.
- Roads: old dashes removed and rebuilt so they stop at junctions; edge lines, crosswalks at all 20 junctions, asphalt patches, manholes. Sidewalks rebuilt wider (6.2 to 10.8 from road center, where walkers actually walk) and cut at crossing roads; curbs.
- Ground patches and tufts, a second offset crown on every tree, gradient sky dome (follows time of day), cloud carousel, far hills ring, 3 km ground plane so the map edge never shows.
- Cars: bumpers, roof panel, wheel pivots that steer and spin (hub plates), blob shadows (only when real shadows are off, i.e. phones), skid marks on drifts and hard braking, headlight pools at night (only on cars being driven).
- Lamp light pools at night (hidden when the lamp is smashed).
- Camera: FOV eases up to +9 degrees with speed and looks ahead along travel; skipped in rooms, cutscenes and aerial view.
- HUD: radio5, gig5 and hud10 move into one #stack12 column, placed below the mission box when it shows; on portrait phones the column sits under the left HUD.
- World RNG for decoration uses its own seed (r12), so layout of buildings, trees and hidden cars is unchanged.
Tests: t12.mjs (features), fuzz12.mjs (random input stress, N env var for length). All earlier tests still pass.

## Pass 13 (round 8): still polish only
src/polish13.js, after polish12.js:
- aiDrive wrapper: TRAFFIC cars stop for the on-foot player or a visible, standing pedestrian 1.5 to 11 m ahead within 2.3 m of their line; after 4 s they move on.
- Per-car tail-light material (clone of TAIL_MAT); glows to 1.8 while braking or handbraking.
- Light exhaust puffs behind the player's car when pulling away under 9 m/s.
- Lake: onBeforeCompile on its Lambert material adds moving ripple bands and a shore foam line (cache key 'lake13'). If the lake ever renders wrong, this is the first place to look.
Test: t13.mjs.

## Pass 14 (round 9): graphics overhaul, no new content
William (Dec 14): "Odd Jobs needs to stop looking like Roblox in Minecraft. It needs a graphical overhaul." Then: borrow the skeleton work from Brick's Wet World. Everything is in `src/polish14.js` (built after polish13).
- **Bevelled boxes:** `box()` now swaps in a cached 44-triangle bevelled box (`bevGeo14`) whose normals interpolate across the bevel, so every edge reads rounded under toon light. `P14.k`/`P14.max` set the bevel (0.14 of the smallest side, max 0.32 m); rigs, cars, dogs and bots use rounder settings. Boxes thinner than ~0.2 m stay plain. Roads, dashes, windows and sidewalks use `geoBox` directly and are untouched.
- **Rounder primitives:** the shared `geoCyl/geoSph/geoCone` data is swapped for 16/16x11/14-segment versions before anything renders.
- **Softer light:** 6-step linear toon ramp; outlines thinner (0.042 / 0.022), softer colour, distance growth capped at 2.6x.
- **One toon shader patch** (prototype `onBeforeCompile`, cache key `toon14`): contact shading on side faces near the ground, soft rim light, and world-space noise for grass (`GRASS14`), dirt (`DIRT14`) and asphalt (`ASPHALT14`) set as material defines on the ground, waste lot, dome lawn, far ground, road and sidewalk colours.
- **Trees:** crowns use lumpy icosphere geometry with smoothed normals; boulders rounder.
- **People:** `makeRig` is rebuilt (`makeRig15`) using Brick's Wet World construction (lathe-turned torso, tapered limbs with rounded ends, superellipsoid soft-cube head, round eyes with a shine, mitten hands, rounded shoes), but in Odd Jobs' toon materials and at the exact joint positions of the style4 chibi rig, so animRig, addAcc accessories, cutscenes and the blob shadow all still line up. Every look key from style4 is handled (hair, hats, beards, glasses, shades, bib, tie, belt, vest, dress, wide, glove, shoe, eyeCol, noEyes, mouth). Brick's own files were only read, never changed.
- Cost: about 0.8M triangles in the whole scene (was ~0.31M), about 7.8k per visible person including outlines. Not measured on a real phone.
- Tests: `t14.mjs` (shader patch order, bevel sanity, new rigs present, walk and drive).

## Pass 15 + 16 (round 10): stability and detail, no new content
- core.js: angWrap no longer loops forever on Infinity/NaN (uses modulo, returns 0 for non-finite). musicTick rejoins the beat after music was off or paused instead of replaying every missed note at once (and caps at 16 notes a tick).
- src/fix15.js (last file before main.js):
  - Every per-frame system (props, peds, traffic, coins, collectibles, mission, chase, interact, ambient cast, car damage, car anim, HUD, time of day, music) runs inside a try/catch (guard15). A bug skips that system for a frame instead of stopping the frame. Errors go to console once per system and into window.__ojErr; harness dom.mjs frame() throws when __ojErr has entries, so tests still fail on them.
  - driveCar, updateFoot, updateCamera: same net plus NaN reset to the last good position. Every frame before render, sane15() resets any car (player or traffic) whose position/velocity/yaw is not finite.
  - Shader fallback: renderer.render wrapper checks renderer.info.programs diagnostics. A failed toon program switches off the pass 14 toon patch (toonOff15) and recompiles plain; a failed lambert program switches off the glass windows (winOff16).
  - Load guard: if frames stay over 45 ms at the lowest resolution step, drop settings.quality by one for the session (at most twice; not saved).
- src/polish16.js (before fix15.js): building walls get a cloned material per colour with SIDING16 (pitched houses) or BRICK16 (flat roofs), drawn in the toon shader from world position, anti-aliased with fwidth and faded out 22 to 55 m. WIN_MAT and WIN_DARK12 get a glass look (sky tint, shine streak, cross glazing bars that stay dark at night) via onBeforeCompile.
- Tests: harness/t15.mjs (safety nets), harness/t16.mjs (detail patch strings, fallbacks). Real GPU compile still unchecked here; the fallbacks cover a failure.

## Pass 17 (round 11): roofs and sidewalks, stuck-state check
- src/polish17.js (before fix15.js): pitched roofs SHINGLE17 (staggered shingle rows), flat roofs ROOFFLAT17 (gravel speckle, tar patches, seams), sidewalk instanced mesh PAVE17 (1.5 m paving slabs). Same approach as pass 16: cloned materials with defines, shader-only, faded with distance.
- fix15.js: lineOf falls back to the speaker id if a cast id is missing, so a conversation can't throw halfway.
- harness/fuzz17.mjs: mashes menu keys, panel buttons, photo mode, talk and car entry; flags menu-without-panel, panel-during-play, photo-overlay-during-play, talk-without-box, and checks Escape/E always gets back to play. Clean on 4 seeds, desktop and phone size.

## Pass 18 (round 12): car paint
- src/polish18.js (before fix15.js): buildCarMesh wrapper swaps the car's body colour to a PAINT18 clone (sky/ground reflection split, highlight stripe, fresnel), cabin/window colours 0x223040, 0x222833, 0x2a3444 to GLASS18, bumpers 0x2a2a30 and hubs 0xc8c8cc to CHROME18. Injected in the toon shader just before the last #include <opaque_fragment> (after pass 14's AO and rim). repaint10 wrapper keeps the gloss after a wash repaint.

## Pass 19 (round 13): the look, rethought
- src/art19.js replaces flat colour boxes with painted canvas textures (brick, clapboard siding, stucco, shingles, asphalt, pavers, grass, dirt, tar) on toon materials, with UVs sized per face so patterns stay the same scale on any building.
- Pitched houses get real gable roofs (two shingle slopes, fascia boards, ridge cap, triangular gable ends with a vent) in place of the old 4-sided cone; chimneys rise out of the slope.
- Flat-roof buildings get a cornice, tar deck, parapet and coping; AC unit and vent sit on the deck.
- Roads, sidewalks (merged, paver texture), curbs, ground, waste lot and dome lawn are textured.
- Cars: extruded side profiles with real wheel arches and a rounded glass cabin (sedans), rounded van, lower truck body; the roof panel now sits on the new cabin.
- A soft screen vignette. perf6's mergeStatic6 now keeps UVs for textured materials.
- Tests: harness t19.mjs; shot19.mjs + rast19.py give an offline flat-shaded preview (no GPU here).

## Pass 20 (round 14): the blocks are no longer empty lawn
- src/town20.js runs inside the original buildWorld (wraps decorateStreets), so polish12/14/16/17/art19 dress its buildings and trees like the old ones.
- Lines the streets with ~63 pitched houses facing the road (front walk, asphalt driveway, picket fence or hedge, bushes with flowers, mailbox, yard tree) and ~11 flat-roof shops with named signs on the main drag (MB: Temporary Hardware, Permit Pending Cafe, H.O.A. Paints...; PL: Wick & Sons, The Dim Bulb, Lantern Laundry...). Then ~70 groves of trees in block interiors.
- Never builds on roads, COLL/CIRC, landmark doors, pickups, props, or any coordinate pair named in source (EXCL20, regenerated by a regex over src/*.js; rerun it if missions move). Old random trees inside a new lot are removed (CIRC, TREE_POS and their instances).
- Decor is merged per material into 80 m chunks (noMerge) so frustum culling still works.
- polish12: houses flagged o.home20 get no shop awning in Mistake Bay.
- Tests: harness t20.mjs, ov20.mjs (no lot overlaps anything created later). Preview: shot20.mjs + rast20.py (instanced meshes, near clipping, fog; aerial with FN/FF env).

## Pass 21 (round 15): parked cars and parks (still town20.js)
- About half the new driveways hold a parked car (buildCarMesh, static, COLL box, not drivable; userData.parked20).
- parks20 finds up to 4 open 26x22 patches inside the towns: paved cross paths, fountain or gazebo (CIRC), four benches, four flower beds, corner trees.

## Pass 22 (round 16): back yards, Mistake Bay parks (town20.js)
- yard20: behind most houses a fenced back yard (board fence on three sides), and now and then a shed, a trampoline or a vegetable patch. Yards are lots (T20.lots, yard: true) so later lots and parks keep clear of them.
- parks20 takes a zone, a quota, a size and a road distance. A first pass puts 2 smaller parks (22x18) inside the Mistake Bay dome before the streets fill in; the second pass adds up to 4 more anywhere. Beds and corner trees scale with the park.
- clearTrees20 now clears trees whose crown reaches into a lot, not only trees centred inside it.

## Pass 23 (round 17): gentle terrain (terrain21.js, plus one line in main.js)
- One 4 m height grid (TR21) covers the ground. Everything built stays at 0: roads plus 17 m (so sidewalks and verges), COLL boxes, larger CIRC, landmarks, pickups, props, every coordinate literal in the source (EXCL20), lots, ramps, drones, cards, gags, phone booths, the Mistake Bay dome, a 7 m band along the Lantern Dome rim, and the lake. The rest rises softly (3 to 8 m, taller toward the map edge, tapering to 0 at the very edge), easing up over 14 m from anything built, so roads get banks.
- The ground planes are rebuilt on the same grid (the dirt plane is now 344 wide so its vertices line up) and use a soft light ramp so hills shade smoothly.
- What already stood in the open is put on the ground: instanced trees per instance, small meshes moved up whole, long flat meshes bent vertex by vertex.
- The car uses the slope through rampAt (so camera and ramps keep working) and leans with side slopes; the player on foot (main.js line 68), people and traffic stand on gH21.
- Tests: t21 (terrain built, roads and sidewalks flat), t21b (car on six hills, walking on a hill, people above ground).

## Pass 24 (round 18): Xbox controller (pad22.js, small edits in main.js and polish12.js)
- readInput is replaced with one Xbox layout. Driving: left stick steer, RT gas, LT brake/reverse, A or B drift, X or L3 horn, Y get out, RB camera. On foot: left stick move, A jump, X use tool/kick, B run, LB next tool, Y talk/enter/act. Both: right stick look, R3 recentre camera, Menu pause, View or D-pad up map, D-pad down ledger, D-pad left photo, D-pad right camera.
- Menus (title and #panel): D-pad or left stick moves a yellow cursor, A selects, B presses the BACK/CLOSE/RESUME button. The cursor returns to where it was when a menu is redrawn or reopened from a submenu.
- While a controller is in use: prompts and tips show pad buttons ([Y] instead of [E]), the touch buttons are hidden (body.pad22), rumble on shakes and crashes (Settings has a rumble switch, saved as oj_pad22_rumble). Controls screen lists the full layout.
- main.js: the A-jump / X-kick interval only acts in play on foot. Car camera follows the ground height on hills (main.js updateCamera ty, polish12 lookAt).
- Test: t22 (fake pad: title, driving, get in/out, pause menu navigation, settings, back, rumble).
- Development paused here at William's request (Dec 14, low on usage).

## Pass 25 (round 19, Dec 15): true scale and more detail on what exists
William: "The doors are too low the scale is off. All existing items and characters need more detail like the cars weapons etc"
- Found: people measured 3.4 m tall with shoes 0.37 m under the ground (rig15 `off` group at y -0.3), as tall as the 3 m doors; the 0.7 m plinth hid the bottom of every door.
- src/scale23.js (new, after pad22): a 'sc23' group under each rig root carries the scale (K 0.66 people, 0.62 dogs) and lifts feet onto the ground, so old code that sets root.scale still works. Name tags 2.75, shotNPC close-ups, freeze block scaled. People step onto the 0.14 m sidewalk slabs (1 m grid SC23.walk, built from ROADS like polish12's sidewalks).
- Detail is merged per body part into one vertex-coloured toon mesh (merge23, vcm23): people get ears, collar, buttons, chest pocket, trouser cuffs, soles, laces; cars get lamp lenses in chrome rings, indicators, grille, plates (canvas), mirrors, seams, handles, rub strip, wipers, exhaust, antenna, fuel flap, hubcaps/lugs/tyre walls (hidden beyond 60 m); wMesh7 is replaced with detailed tools (toolParts23).
- perf6 mergeStatic6 now keeps the colour attribute for vertex-coloured materials (parked cars merge).
- world.js/polish12.js: doors 2.8 tall (houses 1.6 wide, shops 2.2) in front of the plinth; frame, step; doorDetail23 adds panels, brass knob, porch light, house number (houses) or glass, push bar, kick plate (shops).
- main.js foot camera: target 1.35 above feet, distance 6.2, height 2.7.
- Hydrants, mailboxes, bins, gnomes, crates and cones scaled down (PROPK23); props on sidewalks stand on the slabs.
- Tests: harness/t23.mjs (heights, feet, sidewalk step, doors, vertex colours, tools). runall15 now starts with t23.

## Pass 26 (round 20, Dec 15): clear doors, fitted rooms, dressed props
- New src/detail24.js (built after scale23.js, before fix15.js).
- Doors: polish12 doorDetail23 registers userData.door24; doorBlocked24() is checked by town20 free20b, yard20, groves, trees (doorTrees24 runs twice in town20()), lore street furniture and picket posts. House bushes keep a gap at the front path. 42 of 123 doors were blocked; harness door24.mjs now flags only harmless hits.
- Rooms: every BUILD7 builder is wrapped by fitRoom24 (K 0.76). Touching pieces scale as one cluster about a wall-anchored pivot; wall-hung items stay; R.solids are remapped. Mixer keys read userData.y24.
- Faces: lids, lash flicks, second catch-light, nostrils, mouth corners, lower lip (faceDetail24 on makeRig).
- Billboards: billboardDetail24 ('post' lore boards, 'pole' cast5/tone5) adds footings, braces, catwalk, ladder, cap, lamps.
- Porta-johns: portaDetail24 adds skid, ribs, vents, frame, pull, tab, hinges, vent pipe; scaled 1.12/1.38/1.12. Tipped ones sit at y 0.86.
- Tests: t24.mjs added to runall15.sh. All 44 runs, fuzz12, fuzz17 and ov20 (0 overlaps) pass.

## Pass 27 (round 21, Dec 16): Cousin Dan and the camera
- New src/cast25.js (after detail24.js). Cousin Dan (Will's ask, Dec 16): orange hand-knit sweater with a D, bowl cut, freckles, gap-toothed grin, small and boyish; a forty-year-old woman. Stands at "Dan's Corner" in King Bibi's Dome (~206,38) with a lawn chair, cooler, sign and a family photo on an easel. NOWANDER8.
- Her lines run down the town, Mama and Will most. She never speaks to or names Erin: in chapter 3 she talks past Erin; she skips Erin when listing Will's household; the photo has a sticky note over Erin's face. Narration lets the player know. Keep it that way. Mama is talked about, never shown.
- Camera: mouse drag, swipe, right stick and photo mode turned the view the opposite way. lookSign25() in core.js now makes right turn right; Settings has "Camera look: NORMAL / INVERTED" (settings.invCam). On foot, a look you set stays put, and the camera only drifts behind you while walking forward (no more spinning when you walk sideways).
- Tests: t25.mjs (Dan in every chapter, never names Erin, drag and swipe turn right, inverted turns left). All 46 runs, fuzz12, fuzz17, ov20 pass.

## Pass 28 (round 21b, Dec 16) — Cousin Dan revised (supersedes the Dan notes in Pass 27)
Owner asked: "Dan walks around random places and just hates on mama get rid of the will and Erin and Louie connections their house can have the signs and the details".
- Dan is no longer in NOWANDER8. danRoam25 (hooked onto castLife8) moves her every 35–70 s to a random haunt (a spot near another NPC's home, never near Will & Erin's), only while the player is more than 55 m from both spots, in play mode, no mission, not in a room.
- All Will / Erin / Louie lines, the household-skip gag, the Erin talk-past branch and the family photo are gone. Talk = optional town jab + two Mama lines + a closer. t25 fails if any line names Will, Erin or Louie.
- "Their house" was read as Dan's own house. danHouse25 picks the Lantern Dome house nearest (206,38) that is 30+ m from Will & Erin's (currently door at ~186.8,30.5, facing west) and puts in the yard: sign "DAN'S HOUSE / NO FAMILY / (ESPECIALLY MAMA)" with lawn chair and red cooler, and an orange barn mailbox (DAN plate). LOOK: DAN'S MAILBOX describes Mama's letters stamped return to sender.
- Look and camera fix from Pass 27 are unchanged.

## Pass 29 (round 22, Dec 17): map overhaul and completion (six agents, map26_*.js)
Owner asked: "Operation map overhaul and completion. 6 agents. ... This isn't a change but it's a detailing. Polishing. Making sure everything looks right on map."
- One file per area, each hooked on buildCollectibles (after terrain and sidewalks), all names suffixed by area, each exposing window.__oj26<area>.M26<area> (err must stay 0):
  - map26_mbnorth.js: Mistake Bay z<0. Green lawn put back over the wasteland dirt, billboards off sidewalks and houses, Data Center fans seated, dead-end barricades; Zeke's, Town Hall, Channel Six, Data Center dressed.
  - map26_mbsouth.js: Mistake Bay z>=0. Wasteland dirt sunk under the lawn, billboards and June's silo moved, sidewalk props to the curb, shed/van collision fitted, 9 shops given street fronts; Gas-N-Go forecourt, June's farm, Brick's, Mort's, Trish's flat, mall car park, dome maintenance yard.
  - map26_plwest.js: Pocket Lantern x<175. West half of the rim rebuilt with gaps at gates/buildings and end posts, Sunkeep collision made octagonal, 73 sidewalk pickets removed, street-side front doors for Will & Erin's and Pappy's; Todd's booth, Louie's doghouse, Sunkeep plaza, Pappy's porch.
  - map26_pleast.js: Pocket Lantern x>=175. Billboards and pickets fixed, the old mailbox at Cousin Dan's removed, Flow Pros sign/door turned to the street; Flow Pros yard with van, Bottie's, Hank's Road Post rebuilt from a bare cube, the Seep, dead ends.
  - map26_outwest.js: outside, x<40. Rims cut at the gate roads with thresholds, gate posts given collision, Volt egg moved inside the play limit, ragged sand/grass seam; county fence with signs, spare dome panel yard, bus stop, scatter.
  - map26_outeast.js: outside, x>=40, and Wending Lake. Curved shore all round, Merv's rock fixed, the Pier dressed (deck height 0.8), two houses moved off the dome wall, Sproutwild and Iron Dome sign seated, bypass end barrier; reeds, fields, signs.
  - map26_zseams.js (integration): the Lantern rim no longer crosses the Pier deck (cut, with end posts).
- build.py: MAP26=all|none|list picks map26 files; OJ_OUT builds a separate html (no zip). Harness dom.mjs honours OJ_HTML; shot23.mjs honours OUT.
- Scene: about +263k triangles and +81 meshes over MAP26=none (1.66M / 7640 total in the headless count).
- Left as is: two in-dome lot buildings still poke 4–5 m through the Lantern Dome wall (44–53,113–123 and 262–275,151–164; the rim is cut round them); gameplay items on roads (ramps, boulders, some pickups) untouched; Tony's west wall 0.8 m into the sidewalk; vignette at (28,236) past the play limit.

## Pass 30 (round 23, Dec 17): cars, Zeke's Garage, the player's animation (three agents, r27_*.js)
Owner asked: "Keep developing odd jobs. 3 agents. One on cars. One on Zelda garage in and out since that's where you first start. 3rd agent working on animations for controlled character with movement weapons getting in and out of cars etc" ("Zelda" was corrected to "Zekes": Zeke's Garage).
- build.py: R27=all|none|list picks r27 files (they load after the map26 files, before fix15/main). Each exposes window.__oj27<name>.M27<name> (err must stay 0). Tests: t27cars.mjs, t27zeke.mjs, t27anim.mjs (desktop and --touch).
- r27_cars.js: drivable cars get door27 (hinged door that opens for entry/exit), seat27, glass27; interiors (seats, dash, wheel), better wheels, reverse/indicator/hazard lights, body lean on springs, steering limit at speed, dust/smoke/skid marks, nose and tail collision circles. Hatch and van roofs raised 0.2 / 0.32 m and seats lowered so the driver fits.
- r27_zeke.js: outside of Zeke's Garage (roll-up bays, Bay 1 half open, Bay 2 "DEPRECATED", office window and signs, lift with a customer car, tyre display, bench, reserved-hatchback sign); a new-game framed opening shot of the garage that eases back to the follow camera; inside, the workshop and Zeke's desk corner. Interaction spots unchanged. About +3.7k triangles outside, +7.8k inside.
- r27_anim.js: planted-foot walk/jog/sprint, idle fidgets, jump/front flip/land, holds and swings for the ten tools, new enter/exit sequence using door27/seat27 (fast skip, other side when blocked), seated player shown and fitted under the roof.
- Integration fix (in r27_anim.js): the per-foot ground check sampled the mirror side (legL is at the rig's -x, world -(sx,sz)) and only the ankle; it now samples the correct side at seven points heel to toe, allowing for the shoe's tilt with the leg (flat ground still gives 0). Found by the run and touch-walk tests crossing curbs near (-144,-10.5) and (-148.4,-6.55).
- Known limits: seat clearance about 0.06–0.1 m in hatch and van; the held tool hides when entry starts; no knees or elbows; the hatch spawn spot sits half on the curb; a Zeke puppet stands in his own garage in chapter 1. Not checked: real GPU, iPhone frame rate, real Xbox pad.

## Pass 31 (round 24, Dec 17): r28_polish.js, r28_story.js, r28_anim.js, r28_phone.js (see each file's header; build.py R28 switch)

## Pass 32 (round 25, Dec 19): the wider scope, first round (five agents, r29_*.js)
Owner widened the scope on Dec 19: twelve headline places (City Hall, All Gas Plumbing, June's Farm Stand, The Gas-N-Go, Gutter Lanes, The Pier, The Data Center, Mort's Cellar of Gold, The Dog Park, The H.O.A. Tribunal, Lamp Market, The Podcast Studio); drive, buy and furnish houses, jobs and businesses, friendships and rivalries, neighborhood disputes, Rimrush and LBA (later), character storylines (All Gas No Water, The Missing Mayor, Louie's Day Out, Podcast Emergency, The Last Bunt, Data Center Disaster), property damage with consequences, underground competitions. The name may change; no new name given.
- build.py: R29=all|none|list. Each file exposes window.__oj29<name>.M29<name> (err must stay 0). Save keys S.r29civic, S.r29guide, S.r29lanes, S.r29market, S.r29social, all created lazily.
- r29_market.js: Lamp Market (-5,-27; 6 stalls, 9 items, gifts) and The Dog Park (300,-49; fetch game, Louie visits). Provides giftTake29market, giftCount29market, fineCut29market.
- r29_lanes.js: Gutter Lanes (-293,-99; 5-frame bowling; the building straddles the Dome rim, lane four is closed because of it) and The Podcast Studio (-291,81; guest spot on a new show, gear tagged userData.gear29lanes for the later Podcast Emergency mission).
- r29_civic.js: The H.O.A. Tribunal (-133,149), damage claims with a paper trail, summons, community service, hearings, five neighborhood disputes. Provides fine29civic.
- r29_social.js: standing with 21 cast (-100..100, six tiers), CHAT and gifts, perks and pushback, PEOPLE page. Provides relBump29social, relGet29social.
- r29_guide.js: Town Guide of the twelve places (pause menu and map), waypoints, visits. Nothing renamed; brass plaques carry the guide names where they differ (City Hall / Town Hall, All Gas Plumbing / Flow Pros Yard, Mort's Cellar of Gold / Mort's Garden).
- Tests now live in harness/ inside this zip (the old harness folder was lost with an earlier container; dom.mjs was rebuilt on jsdom: `npm install jsdom` in harness/). t29<name>.mjs per file (standalone builds: R29=<name> OJ_OUT=...), t29all.mjs on the full build (places, guide, gift, every room, all 32 missions start and win, random play, save and reload), desktop and --touch. On the full build t29civic and t29guide report a few failures that are standalone assumptions (stubbed relBump, landmarks expected missing).
- Not checked: real GPU look, iPhone frame rate (phone draw calls near the market and dog park went from about 190 to about 315), real Xbox pad. Parody characters and Cousin Dan untouched.
- Build order from here: houses (buy, furnish) and jobs/businesses; then the six character missions; then underground competitions; Rimrush, LBA (and The Last Bunt) and a rename when the owner says.

## Pass 33 (round 26, Dec 19): houses, jobs, a business (three agents, r30_*.js; build.py R30 switch)
- r30_homes.js: four houses for sale (3 Rim Road $650, 12 Dead End Drive $1,900, 9 Wick Lane $3,200, 1 Reclaimed Way $5,500), rooms homedome/homebay/homelantern/homelake (open houses until bought), sleep to 7:00, travel between homes, remembered parking, 39-piece furniture catalog with ghost placement, coziness perks. No buying while S.debt > 0. Provides homeOwned30homes, homeDoor30homes.
- r30_jobs.js: Job Boards at City Hall and the Lamp Market, JOBS page, six shifts (pump attendant, produce runner, plumbing call-out, pin monkey, stall minder, meter reader), ranks, one shift per job per 24 played game hours, pay up to $58-70. Provides jobPay30jobs, jobRep30jobs.
- r30_business.js: lot at (-33,109), lease $400, food cart / car wash / used-everything yard, stock, prices, staff, upgrades, five-day ledger, till capped at $250, five events, stars. Provides bizOwned30business.
- Tests: t30homes, t30jobs, t30business (+ _reg copies) and t30all.mjs on the full build, desktop and --touch, all NO ERRORS. Not checked: real GPU, iPhone, real pad; economy balance by real play (business nets about $75-100 per 20 minutes when run well).
- Next: the six character missions; then underground competitions; Rimrush, LBA, The Last Bunt and a rename when the owner says.

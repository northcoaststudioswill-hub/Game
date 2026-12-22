# ODD JOBS

> **Saved copy: round 26** (source pass 33, December 19, 2026). This folder is the full Odd Jobs source as of that round:
> all 12 town places, friends and rivals, H.O.A. claims and disputes, the Town Guide, four houses to buy and furnish,
> six shift jobs and a leasable business. `HANDOFF.md` has the round-by-round build notes and is newer than the
> description below, which dates from the first chapters. Rebuild `index.html` from `src/` with `python3 build.py`.

A goofy open-world driving comedy set where Mistake Bay (the town under the "temporary" Dome) meets the Pocket Lantern neighborhood. It's structured like a classic mission-based driving game: story levels, talk-then-drive missions, a Hit & Run meter, coins, collector cards and gags. Everything in it is original and uses our own lore.

**Play:** open `index.html` in any modern browser. It's one self-contained offline file (Three.js r160 is inlined, there are no network requests, and it uses system fonts). Progress saves automatically to localStorage.

## Chapter 1: "Patch 0.47", starring Zeke (Mistake Bay)
Story missions: you talk to the cast member with the yellow **!**, then drive.
1. **Pate Is A P0** (Beef): race to the Gas-N-Go, then race home before the timer runs out.
2. **Training Data** (Vern): catch Lil Cache's hover cart and wreck it (it has a damage bar).
3. **Hold The Soup** (June): carry fragile cargo to Channel Six. Crashes and hard cornering spill it.
4. **Tail The Mayor** (Kael): follow Glenn's float without getting spotted or losing him.
5. **Hats With Legs** (Brick): collect 10 spawn hats around town against the clock.
6. **Wheel Of Fortune** (Mort): escape Officer Todd's cruisers for 60 seconds.
7. **Re-Elect Nobody** (Mayor Glenn): smash 12 of Glenn's old campaign signs. Reward: Glenn's float.
8. **FINALE: Oops In Advance** (Beef, at 2:51 A.M.): wreck Lil Cache before she reaches the big red button at the Data Center. Reward: Lil Cache's hover cart.

Also in Chapter 1:
- **3 street races** from Volt, against Trish's Yukon, Vern's tow truck and Volt. Race 3 unlocks the Yukon.
- **Bonus time trial** from Brick ("Brick's Odds"), which unlocks Brick's Market Van.
- **Hit & Run meter:** smashing props, bonking pedestrians (cartoon knockdowns; they get up and complain) and hitting traffic fill it. When it's full, Officer Todd's cruisers chase you. Three bumps or getting boxed in means BUSTED and a fine. Outrunning them drains the meter.
- **Coins** burst out of smashed props, crates, lamps and drones.
- **Shops:** Zeke's Garage sells cars. Brick's Market sells 4 outfits for Zeke, "half up front", with the other half taken from your next coins. Phone booths (4) let you call any car you've unlocked.
- **Collectibles:** 7 collector cards (lore cards), 10 Data Center camera drones to smash, 8 interactive gags (Mort's wheel, pump four, DO NOT PRESS, Air Is Free, the swear jar, Beef's house, Camera Two, Gary's drain), plus 10 patch notes and 6 of Diane's notes.
- **Channel Six news** (Hal & Nigel) after every mission. Day/night cycle. The chaos ledger and broken props persist.

## Map
The west half is Mistake Bay under the Dome: Zeke's Garage, Gas-N-Go, June's Farm Stand and Beef's house, Town Hall, Brick's Market, Mort's Garden, Channel Six, the Data Center, Trish & Diane's flat, and the Dome Guard booth at the gate.
The east half is Pocket Lantern: Will & Erin's, the Flow Pros Yard, Sunkeep (the Great Lantern), Bottie's Studio, the Pier with Big Merv's warm rock, Pappy's Porch, Hank's Road Post, and the Seep drain. The Chapter 2 cast already stands at their spots.

## Controls
- **Keyboard + mouse:** drive with W/S (or the arrows) and steer with A/D. Space drifts. On foot: WASD to move, Shift to run, Space to jump (press again to double-jump), F or click to kick. E talks, gets in or out, and triggers gags. C changes the camera, M opens the map, Esc pauses, H honks, P is photo mode, and dragging the mouse looks around.
- **Gamepad:** left stick, RT gas, LT brake, B drift/run, A/Y act (A jumps on foot), X kick, RB camera, Start pause, Back map.
- **Touch (portrait or landscape):** a stick to steer or move. GAS/BRAKE in a car become KICK/JUMP on foot. ACT, DRIFT/RUN, CAM and a menu button. Swipe the screen to look around.

## Build / test
- `python3 build.py` rebuilds `index.html` and `../odd-jobs.zip`.
- `node tests/test.mjs` runs headless Chromium tests: smoke, offline check, walk/jump/enter car, driving, prop smash and coins, the missions, the Hit & Run chase, races, phone portrait and landscape. It also writes the screenshots.

## Pass 2 additions
- Chapter 2 "Pocket Lantern" starring Will starts in place after the chapter 1 finale (pass 3 removed the level select).
- Toon outlines, ramps and jumps, visible car damage with repairs at the garage ($25), and denser streets full of lore (see REFERENCES.md).
- Tests: node tests/test.mjs and node tests/test_l2.mjs (Playwright).

## Pass 3: one open world
- Everything is one connected map: Mistake Bay under the Dome, Pocket Lantern, the gate block party, the South Gate, the Lantern Bypass highway, the Seep Creek bridge and the Sproutwild meadow. No level select.
- The story runs in 3 chapters (Zeke, then Will, then Erin) with 24 missions. The lead swaps in place after each finale. Races, cards, drones and gags are all out in the world.
- Road-following AI for traffic, racers and cops; car enter/exit animations; mobile adaptive resolution.
- Tests: node tests/test.mjs, test_l2.mjs, test_l3.mjs, test_ai.mjs

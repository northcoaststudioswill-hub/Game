# LUCKY DOME: "THE HOUSE" (Madame Sum) — builder report

Key `dome` · work file `S/work56.html` · patch `S/blv/dome/patch.py` (inserts one `BLV.def('dome',…)` block before
`/* ---------- BLV levels end ---------- */`, asserts the marker exists once and `dome` is not defined yet; touches nothing else).
Source of the block: `S/blv/dome/dome.js` (`mkpatch.py` embeds it into `patch.py`).
Build: `python3 mkpatch.py && python3 patch.py ../base.html ../../work56.html && python3 mkgame.py && node --check mod.mjs`.

## What is built

Everything in LEVELS.md §6. **Nothing is cut** (watch time, phase-3 pedal, seesaws, puzzle 2/loaded die and the east route are all in).

| Area | What's there |
|---|---|
| **D1 The Count Room** (60 × 15.4 m) | The Champ (statue, canon look) at the cellar ladder. A deep sludge moat crossed on 8 TEMPORARY planks (engine fallers: drop 0.5 s after you land, back in 3 s) with a sheckel over each. Two chip carts (movers) shuttle the moat both ways. Slot machines the spawns play; cash carts; 2 striders marching the far bank; a checkpoint. Page s1 hangs under plank 5: you only see it when the plank drops. |
| **D2 The Felt** (10 × 6 cells of 4 m, x 8..48, z 16..40) | **THE HIGH ROLL.** A 4 m die (one RoundedBox, pip atlas, the 5 face is a ledger page). Walk into it for 0.3 s and it tips one cell (0.42 s tween about the bottom edge). Socket A (gate-6, lit) opens the Cage gate; socket B (gate-1, under the catwalk) opens the Crown gate. A one-way sludge channel (3 cells) carries the die one cell past its end and it always lands **1 up** (the loaded die). Two chip stacks block the direct route to B so the channel is the answer. A RE-RACK floor switch sends the die home. 3 springs hop the grid and can tip the die. The sheckel trail runs the die's route. J1 rides on top of the die once the die has opened socket A; page s2 sits on the die's top whenever the 5 is up. |
| **D3 The Chip Towers** (west strip, up to y 26.4) | 11 chip stacks, 3 of them floating TEMPORARY chips (drop 0.5 s after you land, gone 4 s, reset). Sheckels on the tops, page s3 on the highest. The Countess's wheel turns at the foot (decor, but its spokes knock you off); J2 sits in its hub, reached by dropping from a TEMPORARY chip straight above it, through the spokes. 6 kites + a piccolo. |
| **D4 The Cage** (balcony y 12, up to y 24) | Gate-6 opens the cash lift (mover, y 0 → 12). Madame Sum's barred window with her statue; **ledger seesaws** (stand on a pan, the other rises 4 m; stand on the middle cap with the beam level for 2 s → "Balanced."). Seesaw A opens Sum's window (page s4); seesaw B opens **Perc's Book** (secret room, odds board "BRICK TO WIN: ONE FOR FORTY", J3). Ledger ledges with 6 sheckels climb to the catwalk. 2 bellows, 2 piccolos. |
| **D5 The Crown** (y 24, under the glass dome) | **THE CALLIOPE.** 5 × 5 whistle grid (instanced). Bars: die-face pip pattern lights, then steam; stand in an unlit cell (steam −$10 and a launch). After 4 bars it's tired: pipes droop to the floor, mouths open; stomp (3 per phase × 3 phases). Fork ring during a bar cancels it. Phase 2: 4 kites. Phase 3: the High Roll die drops from the dome; tip it onto the glowing pedal and the Calliope is tired at once (5 s). **Watch time** meter: ticks while Brick stands still near it; the more it has, the faster the bars. Sum's challenge: phase 1 without a hit → page s5 flutters down. Defeat: a final bad chord, the Calliope folds into a pipe heap that slides off the drain. |
| **Payday** | `L.end({pay:1250, scene:11})`: card with ATM FEE / FEE FOR THE FEE rows (−$10 each, total adjusted, money adjusted), Sum's lines through rope/sesh, `SD.sesh[11]` ("It's a shed, Brick. Your file is a shed."), Brick calls Zeke a J ("WHO'S THAT J?" / Zeke "Brick, you're a known issue."), June's write-up "Subject: the house." |

Counts: sheckels 40, J 3, pages 5, enemies 20 + 4 boss kites (kite 10, strider 2, spring 3, bellows 2, piccolo 3, spawn 4) + the Calliope.

## Files

- `patch.py` (the deliverable), `dome.js` (the block's source), `mkpatch.py`, `mkgame.py` (own paths → `g56.html`/`mod.mjs`), `hdr.js`.
- Tests: `t1.js` (full playthrough), `ts.js` (views, draw-call sweep, LITE), `t0.js`, `tj.js`, `tb.js` (earlier probes), `runreg56.sh` / `runreg56b.sh` + `reg/` (regression copies).
- `shots/` (12): 01 count room · 02 the Felt · 03 the High Roll push (die mid-tip) · 04 chip towers + the Countess's wheel · 05 the Cage · 06 Perc's Book (secret) · 07 a strider · 08 the Crown · 09 the Calliope's steam bar · 10 the Calliope tired (mouths open) · 11 payday card with the fees · 12 June's write-up.

## Lines

Canon, with sources (from LEVELS.md §6 / canon-index): Champ "Wristband? …We don't have wristbands. Go in." (MOTEL:374);
Sum "Cashier is open. Cashier is always open. Cashier is never happy." (MOTEL:363), "Your winnings have been reviewed. They do not balance." (MOTEL:364),
"Joy is for the common areas. This is not a common area." (MOTEL:367), "The ATM charges a fee for the fee. It is in the bylaws." (MOTEL:365),
"That is not in the bylaws.", "I have a ledger to disappoint.", "Balanced.", "One for forty. Good day.", "{T} is a rounding error.", "Grief is a luxury item, {T}. You will be invoiced.",
"I've reviewed this gathering. It does not balance.", "This entire scene is a violation. I've brought forms." (GAME:2963), "Anger is for equals. Good evening." (MOTEL:359);
Brick "Bro! Welcome to the Lucky Dome, bro. My casino, bro. I supervise, bro." (MOTEL:168), "Tie goes to the house. House rules, bro. I am the house.", "I've got a guy. The guy is me." (GAME:2963),
"Bro. If you break the Calliope, that is a separate invoice." (SCRIPT:647), "WHO'S THAT J?" (GAME:2838); Zeke "{T}, you're a known issue." (GAME:2963);
Hal/Nigel "Roll it, Gerald." (MOTEL:234), "Is that a steam whistle?" / "That's the Calliope, Hal. It's coming up." (SCRIPT:622–623), "We're back, and nothing has improved." / "For those just joining us: it's the same as before." (MOTEL:233, 235), "Flattened." / "That's the boss, Hal. That's what they're for." (SCRIPT:1734–1735);
THE FEED "This one's the Calliope. It has a lot of watch time. Don't take it." (SCRIPT:645); Zeke "It's a steam organ. It gets tired every few bars. That's when I hit it." (SCRIPT:646);
Beef "Woof." (TRANSLATION: 'TEMPORARY planks drop half a second after you land. Do not stand there admiring them.') (SCRIPT:996, shown as the banner); patch notes 0.47.1 (SCRIPT:611), 0.47.2 (SCRIPT:619), 0.47.3 (SCRIPT:766). Job start/end lines, "Drain Daddies…", "See it and send it!", Reed-death booth lines come from the game/engine unchanged.

## **mine** (everything invented here)

- The whole layout and geometry: count room with moat banks, the Hall (felt + towers + cage in one 30 m room), the Crown room, glass dome with gold ribs, columns, neon bands, chandeliers, catwalk; colours and textures (felt, chips, TEMPORARY planks, ledger pages, die atlas).
- The die mechanic details: push-to-tip (0.3 s), sockets A (6) / B (1), the one-way channel that adds one extra cell and the loaded-die rule as code, the chip-stack blockers, the RE-RACK switch, springs tipping the die, J1 on the die, page s2 printed on the 5 face.
- TEMPORARY floating chips on the towers, the wheel-drop chip above J2, the wheel's spokes knocking Brick off.
- Ledger seesaws (pans, cap, balance rule), Sum's barred window gate, Perc's Book room and board look, the cash lift.
- The Calliope fight as built: whistle grid, pip patterns, timings, drooping pipes as ramps, the pedal and the phase-3 die drop, watch-time meter and its HUD, the fork cancel, the fold-and-slide defeat, steam = −$10 + launch.
- All signs and banners: THE COUNT ROOM / "LUCKY DOME · A CASINO. FOR THE ECONOMY." (sub from canon "A casino. For the economy."), THE FELT / HIGH ROLL sub, felt texts ("ROLL THE SIX TO THE CAGE", "THE CROWN TAKES A ONE", "SLUDGE CHANNEL · ONE WAY →"), THE CAGE sub (from Sum's canon line), PERC'S BOOK, THE CALLIOPE sub "IT PLAYS ITSELF. BADLY. DO NOT TAKE ITS WATCH TIME.", every banner text (TEMPORARY translation, SIX, ONE · THE CROWN IS OPEN, RE-RACKED, BALANCED, PERC'S BOOK, SUM'S CHALLENGE, PHASE TWO, THE HIGH ROLL, THE PEDAL, THE TUNING FORK, GARY'S CAN, THE CROWN / THE HOUSE WINS).
- Patch notes "0.47.9: Dice are now three-eighths of an inch over regulation." and "0.47.9: The house now always wins. The house is Brick. (Known issue.)" (both listed as mine in the design).
- Brick: "Bro, it's my casino. I'm robbing myself. That's called a dividend." (design, mine).
- J1 riding on top of the die once it has opened the six socket; the floating wheel-drop chip above J2; the Champ and Sum as baked statues.
- Placements: Zeke's canon Calliope line delivered "ON THE PHONE"; Beef's "Woof." at the planks; Sum's "{T} is a rounding error." with T = Brick; Sum's "Balanced." on each seesaw; "That is not in the bylaws." on the loaded die; the Champ, Sum as statues.
- The payday fee rows (ATM FEE / FEE FOR THE FEE, −$10 each) and June's write-up subject "The house." (design, mine).
- Pay $1,250 (design, mine).

## ENGINE CHANGES

**None.** `base.html` is untouched apart from the inserted block. Things done level-locally from inside the block (no engine edits):
- `callJ` is wrapped once when the level builds; the wrapper calls the original for everything except Zeke during the dome's own celebration (there it plays "WHO'S THAT J?" / "Brick, you're a known issue." with the same buff, cooldown and banner as the original).
- `L.R.blv.fork` is wrapped once (on first entry) so a fork ring during a Calliope bar cancels the bar; otherwise it calls the original.
- During the dome's pay phase two rows are cloned into the engine's `#blvPay` card (ATM FEE / FEE FOR THE FEE), TOTAL is corrected and $20 is taken.
- A small `#domeBoss` HUD div (phase, stomp pips, watch-time bar), hidden whenever the dome is not the active level.
- The two statues (the Champ, Madame Sum: `buildPerson` + bake, about 20–28 ms each) are built one per frame on the level's first two frames, under the entry fade, instead of inside the build. `L._tm` keeps per-section build timings (debug only).

## Checks

All browser runs under `flock S/bots/browser.lock`, headless Chromium (swiftshader), 1280×720, dsf 1. Logs: `runs/final/t1.log` (playthrough), `runs/final/ts.log` (views, budgets, LITE), `reg56.log` (regression); earlier runs in `runs/run1..5`.

| Check | Result |
|---|---|
| `node --check` (mod.mjs from work56) | pass |
| Page load / errors | 0 page errors, 0 console errors in every run (playthrough, views, LITE, regression) |
| Build time | **95–97 ms** (`buildMs`; was 146–259 before moving the two statues out of the build). The statues then cost ~38–50 ms each on frames 1 and 2, under the entry fade. LITE build 94 ms |
| Draw calls | entry 68; area views 35–117 (count room 117 is the worst normal view); boss fight 62; sweep of 13 spots max **193** (looking back from the Crown door over the whole Hall); celebration max 142. LITE 59–96 |
| Colliders | **99** (merged static meshes 39, 35 on LITE); tris 74k (42k LITE) |
| Real playthrough (`t1.js`, final run, 733 s) | Real cellar door: E at the Lucky Dome door ("Take the job: Lucky Dome basement · $250") → level. **Real inputs:** the 8 TEMPORARY planks crossed by 9 real jumps bank → plank → … → far bank (closed-loop W/Space, 9/9); D1 → Hall walked through the door; the die pushed 4 cells into the six socket with W (gate opens); the tower jumps S1→S2→S3→F4→S5 (incl. off a TEMPORARY chip), cap → pan B → L1 ledge (ledge grab + climb), the walk into the Crown (arena starts), the phase-3 die pushed onto the pedal with W, and the plunger at the drain ('C'). **Warp hook / script** for long stretches: moving between areas, tipping the die along the channel route, coin pickups, stomps (placed above the enemy), the WHO'S THAT J? game show the J set triggers (answered with '1'). |
| Every area reachable | D1, Hall/Felt, chip towers to the top (26.4), cash lift → Cage balcony (12), seesaws → L1 → L2 → catwalk (24), Crown door, Crown, drain: all reached in the run |
| Every collectible | Runs 4 and 5: **40/40 sheckels, 3/3 J, 5/5 pages**. Final run: 39/40, 3/3, 5/5 (one tower-top sheckel missed when the test warped onto a TEMPORARY chip that was already dropping). s1 under plank 5 (grabbed as the plank drops), s2 on the die's 5 face, s3 top tower, s4 Sum's window (after seesaw A balance), s5 Sum's challenge (phase 1 without a hit) |
| Puzzles | gate-6 socket → Cage gate + lift; loaded die down the channel lands at (5,5) **1 up** → Crown gate; seesaw A balance → window; seesaw B balance → Perc's Book |
| Boss | 3 phases × 3 stomps; phase 2 kites; one steam hit −$10; phase 3 pedal → tired → stomps → DEFEATED; arena cleared, Crown gate reopens, `L.flag('boss')` saved, heap slides off the drain |
| Payday / celebration | drain, pay, rope, walk, shout, sesh, j, wu, out (46 s sim). Card: JOB $1250 · ATM FEE −$10 · FEE FOR THE FEE −$10 · sheckels · J 3/3 · BRICK'S BOOKS 5/5 · TOTAL, footer "Mr. Brick's books are three-eighths of an inch over regulation." Paid +$1,230 (1,250 − 20). Job `casino` done = true. Save: `ext.blv.got` 49–50 ids, tot [40,3,5] |
| Reload mid-level | warp to start, save, reload → not indoors, 2.30 m from the casino cellar door, job still done |
| LITE (`?lite`) | entry 67 calls, 42k tris, build 94 ms; `finishNow` → write-up → out; money 1230, job done; 0 errors |
| Regression (`runreg56b.sh`: errp, audit, reach, drive, world2, life2 on work56) | identical to `S/reg31.log`: errp [], audit water 0 / npcIn 1 / npcRoad 0 / npcWater 0 / npcFloat 2 (same entries), reach 0, drive all 14 routes stall 0.6 (same waits/offs), life2 []. world2 at MON 5:30 PM lists `hall` closed where reg31 lists it open; the engine's own `engine/reg36.log` (plain base) shows the same, so it's the sampled clock, not this level |

Notes from testing (honest):
- Space has to be held for a frame (`keys.Space` is sampled per frame), so test presses use a 70 ms hold.
- The real seesaw route is low pan → **cap** → pan B → L1 (ledge grab helps). The direct low-pan → cap jump took 1 try in two runs and failed all 7 timings in the final run (Brick clips the cap's side); cap → pan B and pan B → L1 passed every run. A player can also walk up the ledger ledges.
- J2 (wheel hub) needs timing through the spokes: 1–6 drops per run.
- The game's WHO'S THAT J? show (finishing a J set) pauses play; the test answers it.

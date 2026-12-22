# GAS-N-GO BASEMENT · "THE DEEP END" (Vern) · key `gas`

Patch: `blv/gas/patch.py in.html out.html`. It deletes the proving-ground block (`/* ---------- BLV proving ground` … `/* ---------- proving ground end ---------- */`) if it is there, asserts the `/* ---------- BLV levels end ---------- */` marker once, and inserts one `BLV.def('gas',…)` block in front of it. Nothing else is touched, so it applies on top of the other five in any order. Source: `gas.js` (40 KB), packed into patch.py by `build.py`.

## ENGINE CHANGES

None. Everything is level-local: the tide, diving, brain freeze, the roller treadmill, the swim-time lever prompt, the HUD and Pump Four are all in the gas block.

## What is built

Offset (2600, -160). Footprint about 30 × 100 m, 31 m tall. Theme: night-shift gas station gone underwater. Red/yellow Gas-N-Go stripes, chrome, black-and-white checker, a glowing opaque blue slushie, gold premium. Nothing grey-proving-ground about it.

| Area | What it is |
|---|---|
| **Staff stairs** (front room, y 26) | Start. The ladder back up to the cellar door. Sign GAS-N-GO · BASEMENT / "WELCOME. DON'T." s1 sits on top of the tipped shelf by the aisle mouth (a jump). |
| **G1 Aisle Three** | The oil slide: 3 segments of L.slide (oil sludge), about 45 m, dropping 12 m, past tipped shelves with spilled cans, launching over the well's rim into the MID tide. 2 piccolos on the shelves, b01–b08 down the line. A deep oil pit under it, with a service ledge, ladder and catwalk back up for when you fall. |
| **The Well** (24 × 24, 31 m) | The signature: the slushie **tide** with three levers. The tide plane is one mesh whose y the tick drives (and the game's own swimming reads it live). MID ledges (2 striders), y-24 catwalks, the pour from the slushie machine nozzle above. b09–b14 down the dive line to lever L, b29–b36 on the floor, s2 sunk in the deep end. |
| **G3 The Air Line** | 3 free-air pumps up the west wall (bounce pads, ~8 m each) onto ledges at 7.5, 15 and 23. Sunk pumps blow bubbles (free air: they refill brain freeze). b15–b22 at the apexes. s3 on the light fixture over the top (bounce + double jump). |
| **G4 The Roller Bridge** (y 24) | 7 giant hot-dog rollers (instanced) turning in alternate directions: real treadmill colliders (±1.8 m/s). The canoe hot dog rolls back and forth along the bridge carrying J2. 2 piccolos, 2 spawns, b23–b28. The breaker (pound it) at the far end arms the floodgate. |
| **G5 The Stockroom** (secret, y 23) | Behind a shelf that slides open only when the tide passes 21.4 (HIGH). Swim up and jump in. ONE-FOR-TWO crates, J3, s4, patch note 6. |
| **G6 Pump Four's Tank** | Round 24 m tank, door sunk at y 0. The floodgate opens only when the breaker is on **and** the tide is LOW. A ring of spilled premium (4 shallow sludge strips that circulate like a lazy river; in phase 3 they pour inward). Pump Four in the middle, the drain behind it. |

**The tide (signature).** LOW 0.3 / MID 12 / HIGH 22 at 2 m/s. Starts at MID so the slide lands soft. Lever L on the floor (dive 11 m to it), lever M on the east MID ledge, lever H on the west y-23 catwalk. LOW wakes the 2 floor spawns and is the only way into the tank. HIGH opens the stockroom. Rising/falling tide carries a swimmer up and down; j1 sits on the slushie machine's lid (top 16.4), which you ride the tide up to.

**Diving (mine, needed for the design's "dive 10 m to lever L").** Base swimming is surface-only, so the level adds it: hold the pound button (C / B) to dive, let go to float up, jump at depth for a stroke up. The levers also work while swimming (the game's prompts only show on dry ground, so the level draws its own).

**Brain freeze.** 10 s meter while under more than 1.1 m; at 10 Brick is stunned 1.6 s and drifts up. Refilled at the surface and in the bubbles over a sunk air pump. A blue underwater tint and a HUD (tide state + freeze bar) show only in the well.

**Enemies.** Bellows ×7 in the level (well ledges ×4, Air Line ×2, bridge ×1) + 2 on the boss rim. Strider ×2 (MID ledges). Piccolo ×4 (aisle ×2, bridge ×2). Spawn ×4 (bridge ×2, deep-end floor ×2, they wake when it drains) + 3 from the boss. All engine enemies.

**Boss: Pump Four.** 4 m pump with a live $4.47 display counting up and a 28-segment hose. Pattern: wind up, then three hose sweeps (9 m reach; jump it), sprays premium puddles that are slick; then it goes **hot** (glows red, vents steam 2.5 s; touching it hot knocks Brick back) and then **open** for 2.4 s: stomp the nozzle cap. 3 stomps. Phase 2: the 2 rim bellows wake and breathe Brick in toward the hose. Phase 3: the premium ring pours inward and the sweeps speed up (2.3 → 2.8 → 3.4 rad/s). Death: display "0.00", 3 spawns pop out, Vern's canon line, `bl:gas:boss` set, arena cleared, floodgate opens, drain ready.

**Collectibles.** 36 sheckels (b01–b36, $360), 3 Js (j1 lid, j2 canoe hot dog, j3 stockroom), 5 Vern's Stars (s1 shelf top, s2 deep end, s3 light fixture, s4 stockroom, s5 Vern's challenge: stomp all 7 well bellows and it appears over the slushie nozzle). Each star gets a Vern review, counting down; all five gives the canon five-star line.

**Payday.** `L.end({pay:650,…})`. Card: $650, "Gas-N-Go · Air: free.", Vern "Fine. Two stars." (+ "Five stars. Do not tell anyone. I will deny it." with all stars). Then the engine's celebration: Zeke and June come down, Brick "See it and send it!", `SD.sesh[5]` (the "bad with money" scene), Brick calls Zeke a J with the Vern-flavoured burn "Read my reviews, {T}. Then read yours. Oh wait." and Zeke's "Is that a bug or is that just you?" (the level swaps them into J_LINES/J_BACK for the celebration only and restores them after), Vern's cameo line "Two stars. One for each lung.", and June's write-up "Subject: The slushie."

## Cut

Nothing. All five specials are in (brain freeze, canoe hot dog, phase-3 tilt, HIGH mark, raise/lower tide).

Changes from the design (not cuts): the tank door is gated by a breaker on the roller bridge as well as by LOW tide (so the bridge is on the route, as the "order of play" wants); j1 sits on the slushie-machine lid that you ride the tide up to, not a ledge timed to the moving tide; rollers ×7 (not 14) because the bridge spans the 13 m between the catwalks, not 30; the well is 24 × 24 and the tank 24 m across.

## Mine list

Places and things: putting all of this under the station (design); the three-mark tide and its levers (design); the oil pit, service ledge and catwalk under aisle three; the y-24 catwalks; the free-air pump ledges; diving with the pound button and lever pulls underwater; brain freeze (design) and its underwater tint and HUD; the slushie-machine pour; the lid that j1 sits on; the roller treadmill and the canoe hot dog (design); the breaker that arms the floodgate; the shelf door to the stockroom (design); Pump Four's tank, premium ring and pattern (design); its $4.47 display counting up, 28-segment hose, slick puddles, the "PUMP 4" sign; Vern's Stars as gold receipt-printer stars (design) and his counting-down reviews.

Lines and text (mine):
- "Bro, the deep end is just the shallow end with ambition." (design)
- "Brain freeze, Nigel." / "Blue, Hal. Nobody knows what flavour it was." (design)
- "0.47.9: Brain freeze is now a status effect. Blue is still not a flavour." (design)
- Star reviews 2–4: "Adequate." / "Would not recommend." / "I have nothing to say. That is a compliment."
- "Bro. Breaker. I supervised it."
- Signs: "AISLE 3 · OIL. ALSO ON THE FLOOR. SLIDE: FIVE BUCKS."; "THE DEEP END · LOW · MID · HIGH. PULL A LEVER. NOBODY KNOWS WHAT FLAVOR BLUE IS." (second half canon); "STOCKROOM · SECRET · VERN'S IDEA" (canon idea, sign mine).
- Banners: "THE DEEP END · Vern's slushie tide…", "BRAIN FREEZE · Blue. Nobody knows what flavor it was. Surface, or find free air.", "PUMP FOUR · BREAKER ON · The tank door opens when the deep end is LOW.", "THE FLOODGATE · Open. Pump four is through there.", "THE STOCKROOM · A shelf slid open at the high-water mark…", "PHASE TWO · Bellows on the rim. They breathe you in toward the hose.", "PHASE THREE · The premium pours inward. Sludge now has momentum.", "PUMP FOUR · 0.00 · It was a Lil Cache spawn. Of course it was. Its spawns are loose.", HUD labels.
- Pay sub-line "Gas-N-Go · Air: free." (design)
- Write-up subject "The slushie." (design); its body is the design's.
- The celebration J burn and J_BACK are canon lines; using them here is design.

Canon lines used (all from LEVELS.md §3.7 with its sources): Hal/Nigel booth pairs (Gas-N-Go open, aisle three, hot dog roller, pump four); patch notes 1–6 + "Spilled premium is now a swimming pool. Two stars."; Vern: "Welcome to Gas-N-Go. Don't.", "Clean-up on aisle everything.", "Employee of the month. Nineteen ninety-eight.", "Jump on it gently…", "Price just went up while you were talking.", "I reported pump four at 2:14 A.M.…", "Two stars.", "Five stars. Do not tell anyone. I will deny it.", "Fine. Two stars.", "Two stars. One for each lung."; Brick: "All gas, bro.", "You know what this town needs? A lazy river."; signs "AIR IS FREE. EVERYTHING ELSE IS FOUR FORTY-SEVEN.", "0.46.2: PUMP FOUR IS NOW LISTENING.", "ONE-FOR-TWO"; boss rule "Pump Four. Jump on it when it overheats, not before."

## Checks

All browser runs under `flock S/bots/browser.lock`. Page: `S/work53.html` (base + this patch; the proving ground is gone). Test copy with hooks: `gas/g53.html` (built by `mk.py`).

- **node --check** on the module script: pass. Page loads, **0 errors** in every run (t1 ×2, tl LITE, tq, regression).
- **Full playthrough** (`t1.js`, log `t1.log`), cellar door to the end of the celebration, 433 s wall:
  - Real inputs: E at the Gas-N-Go cellar door in town; W down the stairs and the whole oil slide (slide mode, top speed 17 m/s, lands swimming at MID, 5 sheckels); hold C to dive 11.2 m to lever L (all 6 dive-line sheckels), the swim-time prompt shows "E · Pull the lever · LOW TIDE", E drains to LOW; the three Air Line bounces (apexes 9.5 / 16.8 / 24.3, +8 sheckels); jump + double jump to s3; E on lever H (HIGH); swim-jump from the slushie into the stockroom (shelf open at HIGH); hold C on the floor at HIGH until brain freeze stuns him (meter 10.0, BRAIN FREEZE banner + booth lines); dive and E on lever L again; standing on a roller carries him (1.4 m in 1.5 s); W across the roller bridge (+4); pound the breaker (floodgate opens); W through the floodgate into the tank (arena starts, gate shuts); the hose hits him (money -10); 3 real stomps on the open nozzle (hp 3→2→1→0; phase 2 wakes the 2 rim bellows; phase 3 reverses the premium flow); pound the drain; the whole celebration.
  - Warp hook (`BLV.warp`) for: the hops between sections, onto the hot dog (J2), the lid (J1), the s5 star, stomp set-ups on enemies (`stompAll` drops him on each), and the stand-off spot for the boss.
  - Celebration phases: drain, pay, rope, walk, shout, sesh, j, wu (42 s sim). Pay card **$650** job + 36 × $10 + 3/3 J + 5/5 stars, "Fine. Two stars. … Five stars. Do not tell anyone. I will deny it." J line: Brick "Read my reviews, Zeke. Then read yours. Oh wait, bro." / Zeke "Is that a bug or is that just you?". Write-up #9 "SUBJECT: The slushie." After: paid exactly 650, job `vern` done, J_LINES restored (6), save has `bl:gas:pay`, `bl:gas:boss`, 46 ids, tot [36,3,5].
- **Every collectible**: 36/36, 3/3, 5/5. The real run got 31 sheckels, all 3 Js and 3 stars on its own; the rest by script sweep: s6 (the piccolo on the slide knocked him off that coin's line), s7–s8 (in the air over the slide's second lip: they need a jump there, by design), s1 (real W + jump from the landing reached a ledge hang on the shelf; the climb-up was not scripted) and s4 (the test's warp stopped 1.6 m short). **Every area reached** by the run. **Boss beatable**: yes, by real stomps.
- **Reload mid-level** (saved standing on the MID ledge): reloads **outside**, 2.3 m from the Gas-N-Go cellar door, money and done kept; re-entering keeps 36/3/5 and the boss beaten.
- **LITE** (`tl.js`, `?lite`, shadows off): build 73 ms, entry 134 calls, tour max 193; forced-clear drain → full celebration (drain…wu, out), back outside, job done, 0 errors.
- **Budgets**: colliders **171**. Build **68–92 ms**. Draw calls: entry 138, landing looking down the aisle 193 (the max seen), well MID 83, well floor 98, bridge 124, stockroom 72, tank door 96, boss 74, drain 58, celebration 56–101. Merged statics 53. 5 point lights (L.light).
- **Regression** (`runreg53q.sh` → `reg53.log`: audit, errp, world2, reach, drive on work53.html): **identical to S/reg31.log** line for line (audit same 6 + npc lines, errp clean, world2 0/233 same, reach 0, drive same 14 rows, all `[]`).
- Hydro jet: no jet gates in this level, so nothing can block the route.
- `Math.random` is not used while building (all build-time randomness is `L.pick`/`L.r`); it is used only for particles inside ticks.

## Shots (`shots/`, 1280×720, dsf 1)

02 aisle slide · 03 the well at MID · 04 diving to lever L (underwater tint, brain-freeze bar, swim prompt) · 05 the deep end drained to LOW · 06 bouncing the Air Line · 07 the stockroom secret · 08 brain freeze · 09 the roller bridge and the canoe hot dog · 10 Pump Four's hose · 11 Pump Four venting · 12 the J line · 12 the payday card.

Best 3: `09-roller-bridge.jpg`, `04-diving.jpg`, `11-pump-four-vents.jpg`.

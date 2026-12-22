# SPIN CITY · "THE SPIN CYCLE" (Tinfoil Ted) · builder report

Level key `spin`, LEVELS.md §4. Patch: `S/blv/spin/patch.py in.html out.html` (inserts one `BLV.def('spin',…)` block before
`/* ---------- BLV levels end ---------- */`; asserts the marker once; touches nothing else). Source of the block: `spin.js`
(`mkpatch.py` embeds it verbatim into `patch.py`). Test page: `S/work54.html` (= base + this patch), `g54.html`, `mod54.mjs` via `mk.py`.

## ENGINE CHANGES
None. Everything is level-local (`spin.js`), on the documented API plus module-scope helpers.

## What was built

**The signature mechanic: the drums.** Three washer drums, 16 m across, turning on a horizontal axis with gravity still down.
Each runs WASH 8 s (25°/s) → RINSE 3 s (stopped) → SPIN 4 s (90°/s); a dial on the front panel and a HUD pill row show the cycle.
- WASH: the white baffles (moving floor-only colliders) scoop Brick up and carry him round; the lint sloshes against the turn.
- RINSE: the drum stops; porthole doors (glass in chrome, hinged) open only now; Ted's s2 sock shows in the lint only now.
- SPIN: step on the lint and you **surf** it all the way round the drum (Brick flips; steer along the axis; jump to release
  with the drum's tangential speed). J1 and six sheckels sit on the surf arc in Drum One. Brick: "Bro. I'm on spin…" (**mine**).

**Areas (order of play)**
- **S1 Under the Machines** (x 22–56): concrete washer feet, pipes through the ceiling, a quarter chute dripping quarters
  (decor), two deep lint pits with a stepping stone, the **change machine** (spawns 2 every 15 s while you are near; stomp the
  coin slot on top to jam it → s1 drops), signage. **Ted's Corner** (secret): a stack of washers that slides aside only if you
  walk up quietly (Shift); cot, foil radio, Bayfront map with red string, J3, Ted's "Psst. Over here."
- **S2 Drum One**: in through the bottom arch; out through the top porthole onto the lint chute (a slide) down to…
- **S3 The Fold Room**: dark; Gary's light (cone + pool + point light) sweeps a figure-eight from a grate and holds on Brick
  if he stands still 2 s; folding tables and soft towel stacks over deep lint; shelving forces the way round through the dark;
  3 high windows listen. NOISE (hard landing >4 m not on towels, ground pound, running past a window) brings a spawn per window
  (+1 more). Ted's challenge: reach the far floor with no window hearing you → s5 drops from the grate, "(Gary flicks the
  light twice.)". J2 on Ted's high shelf, only drawn while Gary's light is on it. s4 on the tallest towel stack.
- **S4 The Red String** (28 m cork shaft covered in Ted's clippings): 10 red strings spiral up, floor-only tightropes that sag;
  every third one is "in on it" and snaps 1.2 s after you land (back after 4.5 s). 4 piccolos patrol strings. s3 on string 5.
- **S5 Drums Two and Three** (y 24): opposite directions; from a lip high in Drum Two you jump porthole to porthole in
  RINSE (both doors open) to a lip in Drum Three; a missed jump drops through the gap between the drums (retrieval).
- **S6 Dryer Six** (mini-boss, 14 m dryer drum) and **the Drain** room behind it.

**Mini-boss: Dryer Six** (canon object; behaviour **mine**, as designed). LISTEN (slow turn; a VU meter fills with Brick's
noise: landings, jumps, running; walking drains it) → full: **TUMBLE** 6 s at 120°/s (on the floor you get carried round and
dropped, −$10; the brackets are safe). Quiet 9 s → **COOL DOWN**: the lint trap lid opens on the hub → stomp it. 3 stomps,
each spits 2 piccolos. Two bellows on brackets are its "microphones": kill both and it is HALF-DEAF. A fork ring zeroes the
meter. The lid bounces you off while shut. Leaving mid-fight resets it. Defeat: socks of lint burst out, Ted's "I KNEW IT…",
the patch note, the exit gate opens.

**Enemies:** spawn ×14 (change machine 6, Drum One 2, windows 3+1, Drum Two 2), piccolo ×5 + 6 from the trap, bellows ×2,
spring ×2 (Drum Three). Spawns **train on Brick** (**mine**, after canon "It is not stealing. It is training."): one second
after he jumps, every spawn within 12 m hops toward him, so they hop into the lint pits and drown ("IT COPIED YOU").

**Collectibles:** 35 sheckels in 5 trails (quarters trail S1 ×8, Drum One surf arc ×6, fold tables ×6, strings ×8, the RINSE
jump ×7); J ×3; Ted's Lost Socks ×5 (each foil-wrapped, its own colour). **Payday:** `L.end({pay:750})`, scene `SD.sesh[6]`,
June's write-up "Subject: Dryer Six." Brick calls Zeke a J with the fixed burn, Zeke answers "I'm not a J. I'm a developer."
The payday card gets the small print "PAID IN QUARTERS. FOLLOW THEM."

## What was cut or changed from the design
- Nothing in the cut order was cut.
- Layout differs from the §4 map: S1 runs east→west, Drum One is at x 2–16 (axis x), the fold room is south of it, the shaft
  east of the fold room, the drums and Dryer Six run east at y 24, the Drain is at (97,24,44), not (4,24,54).
- Ted is never seen (he is a voice on the PA); he does not physically "leave by the corner" in the celebration.
- Spawn mimicry copies jumps only (not dashes).
- Bellows do not inhale Brick off baffles; they are only the "microphones" (deaf on kill).
- Dryer Six's cool-down is ~4.4 s of open trap inside a 5 s cool phase (design: 3 s).

## The mine list
Placements, rules, layout and look are all **mine** unless a line says canon. Specifically **mine**:
- Every mechanic: the drum cycle (WASH/RINSE/SPIN numbers, baffles that carry, SPIN surf, RINSE-only porthole doors), NOISE and
  its sources, windows bringing spawns, Ted's Corner quiet-approach, the change-machine jam, snapping strings (after canon
  line), the lint chute, the fall gap, Dryer Six's VU/TUMBLE/COOL/lint trap/bellows-microphones/fork, spawn mimicry/drowning.
- Collectible idea "Ted's Lost Socks" (design-flagged mine), sock look (colour + foil band), Ted's challenge (design-flagged).
- Cork-board clipping text (WHO OWNS THE DOME?, BIRDS, FOLLOW THE QUARTERS, DRYER 6 = ???, THEY RECORD, 1500 SOCKS, NOT A
  DRYER, THE WINDOWS), signs: "SPIN CITY · UNDERNEATH / OPEN 24 HOURS. THE WINDOWS LISTEN.", "LINT CHUTE / FIVE BUCKS",
  "FOLD ROOM / I FOLD IN THE DARK. IT'S SAFER." (sub is canon Ted), "CHANGE / REPORTS TO SOMEONE", "DRYER SIX / I'M NOT
  DRYING ANYTHING IN DRYER SIX." (sub is canon), "THE DRAIN / FOLLOW THE QUARTERS." (sub is canon).
- Lines: "Bro. I'm on spin. I've always been on spin." (design-flagged); "The spin cycle, Nigel." (design-flagged; "Somebody
  ring my nan." is canon); "Lost sock count: fourteen ninety-five…" (design-flagged); patch notes "0.47.9: Dryer six is now a
  dryer. (Dryer six is not a dryer.)" and "0.47.9: Socks now come back. Fewer than left." (design-flagged); payday small print
  "PAID IN QUARTERS. FOLLOW THEM." (design-flagged); June's subject "Dryer Six." (design-flagged).
- Banner/tutorial text: THE BAFFLES, THE WINDOWS LISTEN, SHHH, JAMMED, IN ON IT, IT COPIED YOU (quotes canon LORE:97), TED'S
  CHALLENGE, TUMBLE, IT HEARD YOU, COOL DOWN · STOMP THE LINT TRAP, STOMP n OF 3, THE LID IS SHUT, HALF-DEAF, THE TUNING FORK,
  DRYER SIX intro, DRYER SIX IS A DRYER, the HUD ")))NOISE(((".
- Placement of canon lines: Ted's "Who owns the Dome? Follow the quarters." at the quarter trail; "The windows listen. The
  washers record. The change machine reports to someone." (MOTEL) at the change machine; Brick's "every toilet" line in the
  corridor; Ted's "This hat blocks…" after Hal's "We're back…" at the landing; "Brick is a bird." on NOISE (40 s cooldown).

Canon lines used (sources per canon-index.md): Ted J.start/J.end (GAME:3899), "Don't talk near the windows…" (MOTEL:401),
"Dryer six is a listening device…" (MOTEL:405), "Who owns the Dome? Follow the quarters." (MOTEL:406), "I fold in the dark.
It's safer.", "Follow the red string…", "This hat blocks forty percent of thoughts.", "If I go missing, it was the birds.",
"{T} is a bird.", "Psst. Over here…", "That's part of it. That's all part of it.", "I KNEW IT…" (GAME:2963); booth "We're back,
and nothing has improved." (MOTEL:233), "The rinse cycle." / "That's a lot of foam for a man in a hoodie, Hal." (SCRIPT:320–321),
"Lock the doors, Hal…" (MOTEL:249), "Somebody ring my nan." (MOTEL:250); patch notes SCRIPT:63, 319, 533; Gary stage
directions SCRIPT:2080, 2081, 2155; Brick "Every problem is a clog…" (GAME:2963), "I've seen every toilet…" (GAME:4350);
J burn (GAME:2838) and Zeke "I'm not a J. I'm a developer." (SCRIPT:1937); June "That is its own incident." (SCRIPT:1788).
Gary appears only as bracketed stage directions holding the light, and never says a sentence.

## Checks (numbers from the runs; logs in this folder)
- `python3 mk.py` (patch on base.html) + `node --check mod54.mjs`: pass. Page loads with **no errors** in every run (ERRS [] in t0, t1×3, t2, t3, tl).
- **Build** 75–105 ms (swiftshader). **Colliders: 352** level colliders (346 at first; +2 porthole rails, +2 filter steps, gap lint). Merged static meshes 35.
- **Draw calls** (t1, per view): entry 80, S1 east 92, S1 west 55, Ted's Corner 47, Drum One 41–96, fold-room landing 53,
  fold room 96, shaft 46, shaft top 49, Drum Two 49–100, Drum Three 89, Dryer Six 60, drain room 47; celebration 53–153
  (rope phase, engine). Max seen 100 (LITE 101). Tris 65–71k.
- **LITE** (`tl.js`, `?lite`): entry 79 calls / 39k tris, Drum One 95, fold 66, Drum Two 101, Dryer 75; celebration to the
  write-up, back outside, $750 paid, job done, no errors.
- **Full playthrough** (`t1.js`, log `t1b.log`, 632 s): the real cellar door (E prompt "Take the job: Spin City basement ·
  $130") → celebration end → reload. REAL inputs (keyboard, no `__fast`) for: walking in, the running jump over the lint pit,
  the double jump onto the change machine (jams it, s1 drops), the quiet Shift-walk to Ted's Corner (running at it first
  fails, walking opens it), walking into Drum One, the baffle→lip double jump to the top porthole, walking off the lip and
  riding the lint chute into the fold room (FR.in true, no noise), floor→table and table→table hops, towel stack→high shelf
  double jump (J2), floor→string 0 and string 0→string 1 in the shaft, walking into Drum Two, the RINSE porthole-to-porthole
  jump (lands on the Drum Three lip, all 7 RINSE sheckels), walking out of Drum Three and into Dryer Six.
  Warp hook (`BLV.warp`) used for: the long walks between areas, collecting the sheckel/sock/J positions that sit on
  platforms (script check), stomping enemies (placed above them), waiting out drum phases, and the boss stomps in t1.
- **Mechanics proven:** WASH baffle carry from the shell to y 10.85 (t1) / steady ride sampled every 120 ms (t2); SPIN surf
  max y 13.5 with J1 + 6 arc sheckels; s2 only in RINSE; RINSE doors shut in WASH; a missed jump into the gap = retrieval
  (back at the S5 checkpoint, −$20); string 2 snaps after 1.2 s and is back after 4.5 s; s3 on string 5; loud landing near
  the windows wakes 2 window spawns (8→10 awake); quiet route → Ted's challenge drops s5; Gary's light holds on Brick.
- **Every collectible:** 35/35 sheckels, J 3/3, socks 5/5 before the drain (payday card: "$750 · 35 × $10 = $350 · 3/3 ·
  5/5 · TOTAL $1100 · PAID IN QUARTERS. FOLLOW THEM.").
- **Boss:** listen → (hard landing: VU 0→0.21) → bellows stomped → HALF-DEAF → cool → stomp → tumble (ride cost $20) →
  cool → stomp → tumble → cool → stomp → dead; arena cleared, exit gate open, flag `boss` saved (t1 places Brick above the
  trap for the stomps). **REAL inputs onto the lint trap** (`t4.js`, log `t4c.log`, camera yaw held): floor → bracket double
  jump (rises to y 30.2 over the bracket, top 28.6), bracket → filter step (y 30.5), step → open trap = STOMP: hp 3→2 and,
  on a later cool-down, 2→1 (one bracket→step jump in three fell short). Earlier `t3.js` also landed a real bracket→trap
  double jump (hp 3→2).
- **Celebration:** drain, pay, rope, walk, shout ("See it and send it, bro!"), sesh, j (Brick's clogged-drain burn, Zeke "I'm
  not a J. I'm a developer."), wu (June, "Subject: Dryer Six." / "Ted was right. That is its own incident."). After: back
  outside, paid 760, **job done true**, save has 45 basement ids, tot spin [35,3,5].
- **Reload mid-level:** warp in, save (at "spin"), reload → not indoors, 2.30 m from the Spin City cellar door, job still done.
- **Regression** (`runreg54.sh` is the full copy of runreg31 pointed at work54; run here: errp, audit, reach, drive because
  the browser queue was long): see below.
  - errp: no errors (same as reg31: empty).
  - audit: identical to reg31 (the same 3 cash / 1 J / 2 part ground notes, water 0, npcIn 1 gary, npcRoad 0, npcWater 0,
    npcFloat 2, `[]`).
  - reach: 0 (reg31: 0).
  - drive: all 14 destinations identical to reg31 line for line (waits, stalls, offs), `[]`.
  - world2, roadprops, life2, tut2, mob3: not run (browser queue); `runreg54.sh` runs them all.
  (The regression ran on work54 before the last two level-internal tweaks: bracket height/steps in Dryer Six and the VU HUD
  guard. `work54.html` is now regenerated from the final patch.)

## Notes for the merger (engine observations, not changes)
- `L.trigger` tests `py > y0`, so a trigger whose bottom is a floor at exactly y = 0 never fires while Brick stands there. I
  start my floor triggers at y = −0.5. (The proving-ground example `L.trigger(60,0,0,…)` has the same trap.)
- `waterAt2` returns world −99 when a level has no water. Levels sit at oy = −160, so that is level-y 61: anywhere with no
  floor at all below Brick counts as "over water" and he starts swimming up to y ≈ 60. I put lint (deep sludge) under every
  open drop in this level (the chute's sides, the gap between Drums Two and Three) so it never happens here.

## Files
`spin.js` (the level), `mkpatch.py` → `patch.py`, `mk.py` (copy of mkgame.py: work54.html, g54.html, mod54.mjs; optional
output path), `hdr.js`, tests `t0.js` (smoke), `t1.js` (full playthrough; logs `t1.log`, `t1b.log`), `t2.js` (carry/gap
probe), `t3.js`/`t4.js` (Dryer Six jumps + shots), `tl.js` (LITE), `runreg54.sh` + `reg/` (regression copy; `reg54.log`),
`shots/` (10 JPEGs, 1280×720, dsf 1).

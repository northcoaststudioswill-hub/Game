# CITY HALL BASEMENT: "THE RECOUNT" (key `hall`, Mayor Glenn)

Files: `hall.js` (the level), `mkpatch.py` (builds `patch.py`), `patch.py` (the deliverable), `mk.py` (patches base.html into S/work51.html plus a test page), `t2.js` / `t3.js` (playthroughs), `runreg51.sh` + `reg/` (regression), `shots/`.

Apply: `python3 patch.py in.html out.html`. Inserts one `BLV.def('hall',...)` block before `/* ---------- BLV levels end ---------- */`, asserts the marker occurs once and that `hall` is not already defined. Touches nothing else.

## What was built

Everything in LEVELS.md section 1. **Nothing was cut** (chair coalitions move, phase 3 podium slide, ballot-box sledding and the Clerk's office are all in).

**The 35-second election** runs the whole basement. Two administrations: red (A) and blue (B) TEMPORARY boxes, stamped and lettered R / B; the party out of office is a ghost with no collider. An LED election clock (one shared canvas) hangs in every area, plus a HUD chip ("ELECTION IN n · RED/BLUE IN OFFICE · PICCOLO STOMPS THIS TERM n/4"). Boxes about to vanish blink in the last 3 s. At 0 the Recount-O-Matic shouts GLENN!, the sets flip, the chair coalitions walk to their other spot, a landslide rolls down A3, piccolos stop for 2.3 s to vote, and in boss phase 3 the Organ slides its podium.

| Area | What is there |
|---|---|
| A1 The Line (24x16) | Marble checker floor, civic navy walls, walnut wainscot, bunting, VOTE GLENN posters. Stanchion rope queue whose end ropes are red or blue (the line reshuffles every election). 8 sheckels along the queue, 2 piccolos, 2 spawns. The first election is forced at the A2 doorway (clock drops to 5 s, "THE POLLS ARE OPEN"), so every player sees a flip before using one. |
| A2 The Polling Floor (40x24, 14 m high) | 8 booths, the 9 m Recount-O-Matic with an LED GLENN face, a red-then-blue stair to its top (J1), 3 ballot-box bounce pads with a 6-sheckel arc, the absentee stack (S1 via a blue box + double jump), 3 folding-chair coalitions (S2 rides #2), Glenn's 4-stomp prize (S4 pops out of the Recount-O-Matic). 5 piccolos, 2 striders, 2 spawns. |
| A3 The Landslide Ramp (14 wide, 0 to 18 m) | Red-carpet ramp in 6 ledges, a red and a blue shelter box on every ledge (alternating sides). Each election a sludge wave full of ballots rolls down at 8 m/s and shoves Brick downhill unless he is behind the box in office. Two ballot-box sleds wait at the top with a sledding spawn on each; ride one down the landslide and it throws you off the lip to J2. A blue box at the top leads through a hole in the east wall to the Clerk's secret office (desk, one chair, "OFFICE: 1 / COUNTED. E.S.", J3, 2 sheckels). |
| A4 The Records Catwalk (y 18, 67 m) | A filing-cabinet canyon over deep sludge. Four gaps, bridged by red boxes (first two) and blue boxes (last two), with a safe island and a 5-piccolo swarm between. S3 hangs on a lamp above the last blue box (double jump). Ends at the drop chute, a slide down to the Chamber. |
| A5 The Chamber (36x26) | The Grand Organ (pink pipes, keyboard deck at y 9, podium in front). 4 springs, two in office per administration. Drain in front of the podium. |

**Boss: the Grand Organ**, 9 stomps in 3 phases. Bars of 4 notes send pink floor rings (in pairs from phase 2). After a bar it "breathes": 3 pipe-mouths rise on the deck for 4.2 s. Spring up, stomp one, it "abstains" and throws you off. The fork (if Brick has one) opens every mouth for 4 s. Phase 2 drops 2 piccolos; phase 3 slides the podium 6 m at every election ("The Organ voted for itself."). Defeat: Edric's count, Glenn's "As planned. Temporarily.", 0.48 patch note, the Organ sinks and 14 TEMPORARY boxes tumble out, the drain is elected.

**Ending**: `L.end({pay:450, place:'City Hall', line:'Approved. Pending me.', scene:3, seshMax:20, wu:{...}})`: PAYDAY card (+ my "PAID IN CASH. TEMPORARILY." sub-line), Glenn's "EXCELLENT QUESTION. NEXT QUESTION.", Zeke and June down the rope, "See it and send it!", the canon SD.sesh[3] vote-for-Glenn scene, callJ(zeke), June's write-up.

Counts: sheckels 38 (design said 32; the extra 6 are 2 in the office, 4 on the ledges/ring), J 3, specials 5 (I Voted (Again) stickers), piccolos 14, striders 2, spawns 6, boss 1.

## ENGINE CHANGES

None. Everything is in the `BLV.def('hall',...)` block.

Notes for the engine owner:
- `callJ` picks a random canon burn, so the design's fixed burn for Zeke ("your whole vibe is a slow leak") is not forced. A fixed burn would need an engine change; I did not make one.
- `L.trigger` tests `py > y0` strictly, and Brick standing on a floor has `py == y0` exactly, so a trigger whose bottom is the floor never fires. The level works round it with a `trig()` wrapper that reaches 0.5 m below.

## Lines

Canon (sources from LEVELS.md 1.7): Glenn "Citizens. Stay calm. I am." / "Approved. Pending me." (GAME:3879); Brick "Drain Daddies. We go deep. It's on the van, bro.", "I've got a guy. The guy is me.", "All gas, bro." (GAME:2963); Glenn PA "Recount in progress. Please stand behind the line. The line is also being recounted." (SCRIPT:815); "Vote Glenn. Again. And again. I always come back." (SCRIPT:762); Hal/Nigel pairs SCRIPT:760-761, 819-820, 764-765, 854-855; "They cannot hide the chairs, Hal. The chairs are a coalition." (SCRIPT:803); "The polls close in thirty-five seconds, Hal. Again." (SCRIPT:769); Edric "The count is in. Glenn: all of it. The Grand Organ: one. The Organ voted for itself." (SCRIPT:887); Glenn "As planned. Temporarily." (SCRIPT:888); "So decreed. Temporarily.", "Your mayor is here. Temporarily.", "EXCELLENT QUESTION. NEXT QUESTION." (GAME:2963); "Bro, who flushed. BRO. WHO FLUSHED." (SCRIPT:2069); patch notes 0.47.3 x6 (SCRIPT:763, 792, 827, 788, 799, 823) and 0.48 (SCRIPT:853); sign "STOMP THE PINK PIPE-MOUTHS / ON TOP." (LORE:127).

## Mine (invented, flagged)

- Pay $450 and "PAID IN CASH. TEMPORARILY." on the payday card.
- The whole layout and every coordinate; red = A, blue = B; the R/B stamps; the "RED/BLUE ADMINISTRATION" box print; the LED election clock and the HUD chip.
- Stanchion ropes that change party at each election; forcing the first election at the A2 door.
- Piccolos stop 2.3 s to vote at every election; Glenn's prize = 4 piccolo stomps in one term.
- Chair coalition spots; S2 riding coalition 2.
- Landslide behaviour (shove downhill, shelter behind the box in office), the two sleds, the sled launch to J2, the sledding spawns.
- Secret office door through the A3 east wall; "OFFICE: 1 / COUNTED. E.S."; "EDRIC SORREL / CLERK" plate.
- The catwalk's island and box layout; the drop chute sign "TO THE CHAMBER. ONE WAY. TEMPORARILY."; "THE RECORDS / CATWALK · MIND THE GAPS".
- Organ fight pattern: bars, breaths, abstain fling, 9 stomps, springs in office, phase 3 slide, the fork opening every mouth; "THE GRAND ORGAN / REGISTERED VOTER" plate; the box collapse.
- Signs: "CITY HALL · BASEMENT / THE RECOUNT · POLLING PLACE", "THE POLLING FLOOR / ELECTION DAY. FOURTH ONE THIS WEEK." (after canon), "RECOUNT-O-MATIC" plate.
- Brick: "Bro, I voted twice. That's called a coalition, bro." (design), "Bro, this whole floor is temporary. I respect it." (design).
- Patch note "0.47.9: The drain has been elected. It is now a drain for life." (design).
- Write-up subject "The basement. All of it. Especially the Organ." (design) and the line "Brick voted N times. Per my last email, that is N-1 too many and also one too many." (from the design's example, counted from real elections).
- The drain's not-yet text "The Organ is still in office. Vote it out first."
- Banners: THE POLLS ARE OPEN, THE PICCOLOS VOTE, BALLOT BOXES BOUNCE / Votes do not., LANDSLIDE, THE LANDSLIDE RAMP, BALLOT BOX SLED, THE CLERK'S OFFICE, THE RECORDS, THE CHAMBER, THE PIPE-MOUTHS, THE TUNING FORK, ABSTAINED, SECOND TERM, THIRD TERM, THE COUNT IS IN, GLENN'S PRIZE, GARY'S CAN; and Edric's "The Organ voted for itself." toast (shortened canon).

## Checks

All browser runs under `flock S/bots/browser.lock`, swiftshader, 1280x720. `__fast` was used only for walking between test steps, never during a jump. This machine runs the page at 1-3 fps, so elections were forced through the test hook (`BLV.cur.dbg.EL.t = .2`) instead of waiting 35 s each; key presses are held until the game sees them (t3/t5/t6/t7).

- `node --check` on the extracted module: pass. Page errors in every run (t2, t3, t4, t5, t6, LITE): **none** (`ERRS []`).
- Build **85-120 ms** (87 typical). Colliders **375**. Merged static meshes 79.
- Draw calls (renderer.info): entry 56; A2 doorway 157 (worst in play); A2 wide 106; A3 117; office 42; A4 97-104; A5 46-91; boss phase 2 58; celebration 68-191 (crew + sesh; the engine's own celebration). All under 250.
- LITE (`?lite`): flag on, every area loads, calls a1 53 / a2 138 / a3 124 / a4 124 / a5 81, tris roughly halved, no errors.

**Playthrough** (t2.js, one session, fresh save):
1. Walked to City Hall's cellar door and pressed E: entered the level at the ladder (real input). Held W 6 s: walked x 3.1 to 16.1 (real input).
2. A1 sheckels 8/8 (warps along the queue). A real stomp on a piccolo (RK.stomped 1).
3. First election forced by the A2 doorway, shot mid-blink and at the GLENN! flip; Glenn's and Brick's first-election lines queued.
4. A2: real jump off the top blue step lands on the Recount-O-Matic and takes **J1**; ballot box bounce apex **y 8.1** (pad top 1.1 + 7); **S2** taken riding coalition 2; a coalition carried Brick (13,34) to (11.4,30.2) during an election; 4 real piccolo stomps in one term reveal **S4**, taken. A2 sheckels 20/38 so far.
5. A3: the landslide hit Brick on the open ramp (z 40 to 34, shoved downhill); standing behind the box in office it passed with no hit.
6. Office reached (warp to the box, real jump: hang then climb), office sheckels.
7. A4: red boxes at x 32 and 20 solid, blue at x 2 fell through (and the reverse after the flip); real running jump from segment 2 onto red box 20 and on to the island ledge. Wave-4 swarm wakes (5).
8. Walked onto the drop chute: slide mode, arrived in A5 at z 117.
9. Boss: a note ring cost $10; spring apex **y 12.1** (deck top 9); the fork opened every mouth; **9 stomps**, phase 2 at 4 hits, phase 3 at 7, the podium slid -4 to -10 at the next election; arena cleared; **S5** taken. All **38/38 sheckels** collected (warps to each, script check), specials 3/5 and J 1/3 in this run (the rest below).
10. Boss flag saved (`bl:hall:boss`).

**Follow-ups** (t3, t5, t6, t7, fresh saves, real key presses):
- **S1**: real double jump from the blue box onto the absentee stack, taken.
- **S3**: real double jump off the last blue box, taken (a single jump rises 2.97 m, too low).
- **J2**: dropped on the sled's spawn (killed it), stood on the sled, it rode the landslide from z 67 to the lip at z 23 and launched. Thrown forward off the lip (z 22.9 to 17.6, apex y 10.4): **J2 taken** (t7).
- **J3**: stood on the blue box (B in office), a real jump east lands on the office threshold (y 24), walked to the desk: **J3 taken** (t7). The office patch note fires on entry.
- **Drain**: real jump + real ground pound (C) on the drain started the celebration.
- **Celebration** (t5): phases drain, pay, rope, walk, shout, sesh, j, wu, out. Lines in order: Brick "Drain Daddies...", Glenn "Approved. Pending me.", Glenn "EXCELLENT QUESTION. NEXT QUESTION.", Brick "See it and send it, bro!", Brick's J burn on Zeke, Zeke's comeback, June "That's going in the incident report." Card: JOB $450, PAID IN CASH. TEMPORARILY. Money **+$450** (+$10 per sheckel found that visit), Glenn's job **done = true**, flag `bl:hall:pay` set, write-up #9 with my subject, Brick back outside the cellar door (2.30 m).
- **Re-entry** by the real cellar door (E): J.done true; the drain then says "Bro. Done. I already got paid for this one." and no second payday.
- **Reload** mid-level (saved at A2, `ext.blv.at = 'glenn'`): after reload Brick is outside, 2.30 m from City Hall's cellar door, job still done.

**Regression** (`runreg51.sh`, copies of engine/reg, page = work51.html): audit identical to engine/reg36.log and S/reg31.log (same 6 known items, water 0, npcRoad 0); errp clean; reach `0`; drive identical, all 17 destinations same wait/stall/off numbers, `[]`.

## Fixes found by testing

- Triggers whose floor is their bottom never fired (strict `py > y0`); every level trigger now reaches 0.5 m lower.
- Air control ate the sled's launch speed (Brick went straight up at the lip): the launch now uses `P.slv` so he carries forward to J2.
- The Clerk's box raised 0.4 m (clean single jump into the office; still a double jump from the ramp, and impossible when red is in office); J3 moved onto the desk's near edge.
- Math.random in two particle lines replaced with `L.rng`.


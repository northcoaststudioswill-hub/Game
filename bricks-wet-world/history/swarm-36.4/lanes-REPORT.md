# GUTTER LANES, "LANE FOUR" (Coach Lightning): builder report

Key `lanes`, job `lanes`. Files are in `S/blv/lanes/` (S = `/tmp/claude-0/s/082809106407/scratchpad`).

| File | What it is |
|---|---|
| `patch.py` | `python3 patch.py in.html out.html`. Insert only: it asserts the marker `/* ---------- BLV levels end ---------- */` occurs once and that no `BLV.def('lanes'` exists, then puts the level block just before the marker. It applies in any order with the other builders' patches. |
| `lanes.js` | The level source (`patch.py` embeds it; `mkpatch.py` rebuilds `patch.py` from it). |
| `mk.py` | Builds the test page `g55.html` and `mod.mjs` (for `node --check`) from `S/work55.html`. |
| `S/work55.html` | `base.html` + this patch. |
| `t2.js` / `t3.log` | The full playthrough, cellar door to the end of the celebration (`t2a.log` is the run before it, `tb1.log` the boss-and-ending run, `t1a.log` the first run). `tlib.js` holds the helpers. |
| `tg.js` / `tg.log` | Every collectible: stand under it and jump. `tl.js` / `tl.log`: the LITE run. `ts.js`, `tsl.js`: the screenshots. `t0.js`: the first smoke test (draw calls per view). |
| `runreg55.sh` / `reg55.log`, `reg55drive.log` | The regression run against `work55.html`. |
| `shots/` | Screenshots, 1280x720, deviceScaleFactor 1. |

## Team name

The sources disagree. The game (`work29.html`) uses both: the Coach's own talk line says "I coached the **Mistake Bay Minnows**. 0 and 11. They fired me by group text." and the crash/cage pool says "I went 0 and 11 with the **Tiny Tornadoes**." I used **Mistake Bay Minnows**, because it is the Coach's own line and it is the one spoken at Gutter Lanes. It is on the scoreboard monitors ("0 – 11 / MISTAKE BAY MINNOWS") and in the catwalk line.

## What I built

**Signature mechanic: ball form.** Hold slam (C / pad B / Pound) and tap the plunger (X / pad X): Brick tucks into a teal ball with his stache and visor painted on. It rolls with momentum and real friction (carpet, wood, oil), steers by leaning, hops with jump, and goes 16 m/s (20 in a gutter). Tap the plunger again to stand. It bowls over anything 1.4 m or shorter (springs, piccolos, spawn), with pin action (a falling pin takes the pins behind it). It bounces off walls instead of stunning him. A stopped ball stays a ball until you stand. It is built on the engine's slide mode, in the level only. The HUSTLE boards fade when the camera is inside one, so rolling under them never fills the screen.

**Areas (5).**
1. **L1 The Shoe Counter** (carpet with a 90s confetti print, the counter, shoe cubbies that step up the west wall, ball racks, benches, the Coach's office window with the blinds down, a practice lane with three cardboard pins).
2. **L2 Lanes One to Three**, a gimmick each. Lane One "Bend Your Knees": five HUSTLE boards hang to 1.3 m; roll under them; walk into one and it pushes you back. Lane Two "Sweeps": three pinsetter sweep bars drop every 3 s. Lane Three "Oil Pattern": the first 30 m are oiled (no steering, walking is slick), then a dry hook. Gutters are chrome half-pipes of gold gutter sludge that carry you toward the pins; steer into a gutter's outer wall at speed (over 9 m/s) and it launches you up to 4.5 m (J1 floats over lane three's gutter; yellow arrows on the gutter wall mark where to launch).
3. **L3 The Pit** under the pin decks: a trench of deep gutter sludge ("THE GUTTER (YOU ARE IN IT)"), conveyor bridges and a conveyor loop round a gearbox, a crusher press in front of a nook (J2), gears, and the ball-return hood: roll into it in ball form and it fires you up a glass tube to the catwalk.
4. **L4 The Scoreboard Catwalk** (y 10): a long catwalk, then five scoreboard monitors that slide back and forth as moving platforms across the hall, through a gap in the partition, to the lane-four side. Off that landing, **the Coach's film room** (the secret): its door is a scoreboard monitor that only slides aside while it shows "0 – 11" (2.2 s in every 7). Inside: a projector throwing light at a glowing screen, a plywood box with J3 on it, and a label "THE KIDS LOSING".
5. **L5 Lane Four** (boarded up at the approach: "OUT OF ORDER / LANE FOUR. SINCE THE DOME."), reached by dropping from the catwalk. The boss is here; the drain is in the pit behind the machine.

**Boss: the Lane Four Pinsetter.** Three frames. Each frame racks ten spring pins. Roll down the lane under a sweep bar that drops every 2 s; the pins wake when you get within 8 m, so come in fast. Knock seven or more and the machine jams: a ramp drops, and you have 5.5 s to climb it and stomp (or ground-pound) the pink pipe on its crown. Under seven, once every pin is down or after 16 s: RE-RACK. Frame 2 oils lane four from 10 m past the boards. Frame 3 drops two springs off the sweep bar. A tuning-fork ring during a roll counts as a free strike once a frame. On the third stomp: "LANE FOUR IS IN ORDER" flickers back to "OUT OF ORDER".

**Enemies:** springs (18 on lanes 1–3 as pins, 12 in the boss), piccolos ×4 (counter, catwalk), striders ×2 (pit), spawn ×4 (pit, landing), kites ×2 (catwalk; one carries a rental shoe).

**Sludge:** 8 shallow gutter flows (gold, they carry you toward the pins) and the deep trench in the pit (fall in and it costs you, as everywhere).

**Collectibles:** 38 sheckels (practice lane 6; strike showers 12, four per lane, they rain into the pit when you strike; lane three's hook 6; up the ball-return tube 6; catwalk and monitors 8). 3 J tokens (gutter launch, crusher nook, film room). 5 specials, **Rental shoes**: the cubby top, under lane one's last HUSTLE board, riding the conveyor loop, on the kite's back, and the Coach's challenge (strike all three lanes in one visit and it drops on the counter).

**Payday:** `L.end({pay:850,...})`, scene `SD.sesh[4]`, the write-up "Brick is not a ball."

## What I cut

Nothing from the cut order. Two design details changed:
- The design gives the J-call a fixed burn ("Respectfully, {T}, eat my whole ass, bro.") and a Zeke comeback. The engine picks the burn itself and there is no level hook for it, so the engine's pick stands (an engine change would be needed).
- The jam window is 5.5 s, not 3 s: 3 s was not enough to stand up, reach the ramp and climb it (**mine**, tuning).

## Lines (canon, with sources)

- COACH (entry, engine): "HUSTLE! ...Sorry. Welcome to Gutter Lanes." (`J.start`); COACH: "New bowler! Name, shoe size and how badly you want it." BRICK: "Drain Daddies, bro. We go deep, we go hard, and we leave it wetter than we found it. That's the actual warranty."
- HAL (first roll): "Roll it, Gerald." NIGEL (strike, and the jam): "GET IN, Hal." BRICK (strike): "Built different. Plumbed different."
- NIGEL (gutter ball): "Somebody ring my nan." COACH: "That's a rebuilding year."
- NIGEL (boss): "Lock the doors, Hal. Nobody leaves till it's over."
- COACH: "Bend your knees! Not you. Everybody. As a town." (lane one); "I coached the Mistake Bay Minnows. 0 and 11. They fired me by group text." (catwalk); "I've got film to watch. It's the kids losing. I watch it nightly." (film room); "I'm banned from within two hundred yards of this. Bye." (J3); "Shoe rental's two embers. Spray's extra. You want the spray." (first shoe); "Is there a snack table? Legally I need to know where it is." (shoes 2–4); "You want the spray." (all five); "Greatest football mind of this or any century. Hi." (the challenge); "I've cut six-year-olds with more heart. I cut all of them, actually." (every other fall); "THE WISHBONE IS TIMELESS." (boss down); "Huddle up! I don't know what this is, but I can lose it for you." (celebration).
- BRICK (sweep hit): "I'm fine. I'm great. I'm sweating through my coveralls."
- Patch notes (breaking): "0.47.4: Round things now roll. Signs are now round.", "0.47.4: Barriers are now 40% barrier.", "0.47: Removed bugs. Added different bugs."
- Payday: COACH "Gutter ball. That's fine. That's on brand. It's the name of the place." (`J.end`, engine); "See it and send it!" and the J call are the engine's celebration.

## Mine (every new line and invention)

- **mine** BRICK: "Bro, I'm not a ball. I'm a lifestyle that rolls." (from the design, flagged mine there)
- **mine** patch notes: "0.47.9: Lane four is now in order. (Lane four is not in order.)", "0.47.9: Brick now counts as a ball. Legally."
- **mine** write-up subject "Brick is not a ball." and body "Per my last email, Brick is not a ball. Lane four is still out of order. So is Brick." (from the design)
- **mine** payday sub-line "SHOE RENTAL: −2 EMBERS (WAIVED)." and special banner "Rental shoe. Size unknown. Two embers, waived."
- **mine** banners: BALL FORM (the control hint), HUSTLE ("Bend your knees. Roll under."), STRIKE!, GUTTER BALL, PRACTICE STRIKE ("Cardboard. Still counts. It does not count."), BALL RETURN ("Balls only. Tuck in and roll in. Brick counts as a ball. Legally."), LANE FOUR, FRAME n OF 3, IT JAMMED, STOMP n OF 3, IT UN-JAMMED, RE-RACK, THE COACH'S CHALLENGE, the drain's "Lane four is still racking. Beat the pinsetter first.", the arena's "LANE FOUR IS IN ORDER / (It is not.)", the lane-four HUD.
- **mine** signs: "GUTTER LANES / SHOES · LANES · HUSTLE!", "COACH'S OFFICE / KNOCK. THEN HUSTLE.", "OUT OF ORDER / LANE FOUR. SINCE THE DOME.", "THE GUTTER / (YOU ARE IN IT)", "BALL RETURN / BALLS ONLY. BRICK COUNTS.", "THE KIDS LOSING", "LANE FOUR / IN ORDER", the scoreboard screens "HUSTLE! / BEND YOUR KNEES" ("0 – 11" and the team name are canon).
- **mine** inventions: ball form and its physics; every layout and look; the lane gimmicks; gutter launches; strike showers; the practice lane and cardboard pins; the crusher nook; the conveyor loop; the ball-return lift; the monitor platforms; the film-room door timing; the pinsetter boss and its rules; the rental-shoe placements and the Coach's challenge; HUSTLE boards fading when the camera is inside one.

## ENGINE CHANGES

None. Everything is in the level block. The level reads engine internals that are in scope (`P`, `CAM`, `IN`, `BRICK.flip`, `PLACE.slick`, `camera`, `RK.fork`, `supportAt`, `BLV.cel`), adds its own HUD div `#lanesHud`, and wraps `L.R.off` once (to stand Brick up and hide that HUD when he leaves). It exposes `L.dbg` for tests only.

## Checks (numbers)

Every browser run was under `flock S/bots/browser.lock`, at 1280x720, deviceScaleFactor 1, SwiftShader (so the sim runs slower than real time; the scripts wait on game state, not on the clock). `__fast=3` was used only for the catwalk walk and the celebration; never for a jump.

**Syntax and errors.** `node --check mod.mjs` passes. Page errors: none in any run (t1a, tb1, t2a, t3a, t4, tg, tl, ts, tlad, and the regression).

**Full playthrough, cellar door to the end of the celebration (`t2.js`, final run `t4.log`, 937 s).** Real key input throughout; `BLV.warp` only to move between set pieces.
- In through the real cellar door (E). Entry: 75 draw calls, 66k triangles, 118 colliders, build 79–93 ms.
- Practice lane walked: 6/6 sheckels. Lane one rolled in ball form (hold C, tap X, hold W): under all five HUSTLE boards, strike. Standing Brick walked into the first board: pushed back to z 25.1 (board at 26).
- Strikes on all three lanes in one visit; the Coach's challenge shoe dropped on the counter and was picked up from it.
- J1: rolled down lane three's east gutter at 20 m/s, steered into the wall at z 46: launched to y 4.36, J1 collected.
- Pit: the conveyor bridge carried Brick across the deep trench; the crusher was timed (it lifts 2.8–3.8 s of every 4 s) and J2 collected inside the nook; the conveyor shoe collected.
- Ball return: rolled into the hood, rode the tube to the catwalk (y 10), 6/6 tube sheckels.
- Catwalk: 3/3 catwalk sheckels; the kite plungered and its shoe picked up where it fell.
- Monitors: six real run-jumps, each timed to the next moving monitor, C1 to C2, all landed.
- Film room: waited for the door to slide aside (it shows 0 – 11), walked in (x 39.5). In `t3a.log` the same walk also took J3 (here Brick walked past the box on the far side).
- Boss: three frames, each a real roll from the lane-four start (bowled 9, 8, 11), then a real walk up the ramp, jump and ground pound: 3 stomps, "LANE FOUR IS IN ORDER", gate open, flag saved.
- Through the machine into the pit, a real ground pound on the drain. Celebration phases drain, pay, rope, walk, shout, sesh, j, wu, out. Paid $850 (card total $1200 with 35 sheckels). Job saved done. 44 of 46 collectibles saved in one run.
- Reload mid-level (saved at lane two): Brick is outside the cellar door (2.30 m), not indoors, job still done.

**Every collectible gettable.** `tg.js` stands under each one (support from `supportAt`) and jumps: 35/46 directly. The other 11 need a mechanic and were taken in the playthroughs: the 5 tube sheckels (lift, 6/6 in t2a, t3a, t4), the 2 monitor-top sheckels (riding monitors), J1 (gutter launch), the conveyor shoe, the kite shoe (t2a, t3a, t4). The one strike-shower sheckel that landed inside the crusher nook was moved out. Across t3a and t4: 38/38 sheckels, 3/3 J, 5/5 shoes.

**Every area reachable:** L1 to L5, the pit, the catwalk, the monitors, the film room and the lane-four pit, all with real movement (above). Falling behind the machine mid-fight: two service ladders (**mine**) bring Brick back to the machine top: climbed from y -6 to the top at y 4.6 during the fight, no errors (`tlad.log`).

**Boss beatable:** yes, three times with real input (tb1: 3/3; t4: 3/3). Job saved done in both.

**Draw calls and colliders.** Per view (t0 smoke test, normal): entry 70, lanes from the approach 196, lane three 154, pit 65, catwalk 175, C2 58, lane four 158, lane-four pit 55, film room 52. Highest seen in any run: 219 (the pit with strike showers in the air and every enemy awake). Colliders: 118 (the level's `L.cols`). Merged static meshes: 41. Build: 75–93 ms. 

**LITE (`tl.js`, `?lite`).** Entry 73 calls, 33k triangles (half), build 56 ms. Views: lanes 199, catwalk 181, lane four 161, pit 61. Ran the celebration to the end: paid $850, job done, no errors.

**Regression (`runreg55.sh` from `S/runreg31.sh`, against `work55.html`; compared to `S/reg31.log`).** errp: no errors (same as reg31). audit: identical lines (the same 6 cash/J/part notes, npcIn 1, npcFloat 2). reach: 0 (same). drive: identical, all 17 rows. The 30-minute background limit stopped the first run during drive; drive was re-run alone (`reg55drive.log`).

**Screenshots (`shots/`, 11).** 01 shoe counter, 02 ball form under a HUSTLE board, 03 strike, 04 the pit, 06 scoreboard catwalk, 07 film room, 08 kite with the shoe (enemy), 09 lane four racked (boss), 10 it jammed (ramp down, crown), 11 payday card, 12 June's write-up. (05, the lift, is cut: the ball never framed well.)

## Known rough edges

- The celebration camera is the engine's. In the lane-four pit (10 m wide) it sometimes frames the underside of the lane.
- In the tests Brick moved about 1.5 m along +z right after a warp onto the C2 landing; I could not find the cause. It does not happen in normal play (no warps).
- Hitting a frame's crown needs a pound on the machine top near the crown (2.1 m) or a landing on the crown itself.

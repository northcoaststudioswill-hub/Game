# City Hall basement (key `hall`): return jobs 2-4 (build 36.5)

Files in S/blv2/hall/: `patch.py` (the deliverable), `jobs24.js` (the job 2 and 4 source, readable), `mkpatch.py` (builds patch.py), `mk.py` (my mkgame copy: patches S/work32.html into `w33h.html`, writes `game.html` with test exports and `mod.mjs` for node --check), `t1.js` (the jobs test), `all1.js` (S/blv2/final/all6c.js limited to hall, pointed at my page), `shots/`.

Apply: `python3 patch.py S/work32.html out.html`. Six exact replacements, each asserted to occur once **and to sit inside `BLV.def('hall',...)`**; it refuses to run twice. Nothing outside the hall block is touched, so it merges with the other five builders in any order.

## Jobs built

| n | Name (board, HUD, payday) | Goal | Spawn | Pay | Ending |
|---|---|---|---|---|---|
| 1 | THE RECOUNT | the level as built | ladder | 450 | full, SD.sesh[3] (unchanged) |
| 2 | BALLOTS NOW COUNT THEMSELVES | collect 8 ballots, no timer | A2 doorway (12,0,20.2) | 200 | 'now', short scene, Glenn "So decreed. Temporarily." |
| 3 | THE POLLS CLOSE IN THIRTY-FIVE SECONDS | reach the Clerk's office in 105 s (3 terms) | ladder | 250 | 'now', short scene, Glenn "Your mayor is here. Temporarily." (engine's worked example, kept) |
| 4 | ORGANS MAY NOW HOLD OFFICE | defeat the Grand Organ again (9 stomps) | Chamber checkpoint (-18,0,105.6) | 300 | 'drain', full canon scene SD.sesh[7] |

**Job 2.** Eight ballots (folded white card, red or blue stripe, a number badge over it) sit on: an A1 stanchion post, two booth roofs, chair coalition 1 (riding it), a red and a blue shelter box on the landslide ramp, and a red and a blue flip box on the records catwalk. Every election each loose ballot counts one (1, 2, 3, 4); on 4 it hops to its other spot, the box of the other party (or the other post, roof, coalition). Counts are staggered so about two hop per election, and the job HUD warns "N BALLOTS HOP NEXT ELECTION". The Organ's arena is off. Entry: the patch note "0.47.3: Ballots now count themselves. They've counted to four." First pickup: Hal/Nigel "The recount." / "They are recounting the recount, Hal. In the gym."

**Job 3** (engine example, polished):
- The A2 doorway trigger used to force job 1's first election to 5 s. In return jobs it no longer does (the banner still shows), so the TERM n/3 clock and the election board agree.
- The Organ's arena is off ("No Organ" in JOBS.md).

**Job 4.** The arena is re-armed (`J.rearm`, `J.unflag('boss')`), the goal is the arena cleared, the drain ends it. The phase-3 rule runs from the first stomp (the podium slides 6 m at every election) and the notes come in pairs from bar 1. The springs in office are as shipped. Entry: "0.48: Organs may now hold office." and Glenn "The Organ has endorsed me. I have endorsed the Organ. Very bipartisan." The HUD shows STOMPS n/9.

## Changes from the design

- Job 2: JOBS.md places the A2 ballots "on booth roofs" and says each "sits on a box". Booth roofs are always solid, so those two are always reachable; the four box ballots are the ones that need their party in office. A box ballot can still be grabbed mid-jump while its box is a ghost; I left that in as a skill move.
- Job 2: "The Chamber door stays shut and the Organ is not built." I switched the arena off instead of not building the Organ (the Organ is wired into the level's ticks; not building it would mean guarding a dozen references). It stands silent; the fight never starts.
- Job 3: as built by the engine, plus the two fixes above.
- Job 4: the payday line stays job 1's "Approved. Pending me." (JOBS.md gives none for job 4; Edric's count and "As planned. Temporarily." still play at the defeat).

## Mine

- Job 2: the ballot model and its number badge; all 8 spots and their hop partners; the count start values; the hop (canon is only "They've counted to four.", SCRIPT:818); "BALLOTS" as the item name; the banner lines "N still counting." / "That is all of them."; the HUD line "N BALLOTS HOP NEXT ELECTION".
- Job 4: phase 3 and paired notes from the start; the HUD line "STOMPS n/9"; the goal name "THE GRAND ORGAN".
- Jobs 2-4: pay 200 / 250 / 300 and the write-up subjects ("Ballots. Brick returned eight. Seven of them were his.", "Brick ran in a polling place. Per my last email, we walk.", "The Organ. Second term. Same incident."), all from JOBS.md and flagged mine there.
- Job 3's 105 s and brief (JOBS.md, engine example).

Canon used: titles SCRIPT:818, SCRIPT:769, SCRIPT:853; "0.47.3: Ballots now count themselves. They've counted to four." (SCRIPT:818); Hal/Nigel SCRIPT:816-817; "So decreed. Temporarily." and "Your mayor is here. Temporarily." (GAME:2963); "Vote Glenn. Again. And again. I always come back." (SCRIPT:762); "0.48: Organs may now hold office." (SCRIPT:853); Glenn SCRIPT:881; Edric SCRIPT:887; Glenn SCRIPT:888; SD.sesh[7].

## Checks

All browser runs under `flock S/bots/browser.lock`, on my own copies (`game.html`, `mod.mjs`); nothing written to S/bots or S/mod_check.mjs.

- `node --check mod.mjs`: pass. **0 page errors** in t1.js (all three jobs, 604 s) and in all1.js.
- Patch: applies to S/work32.html (6 replacements, all inside the hall block), and refuses a second run.
- **Board** (`BLV.jobs('hall')`): 4 jobs, names, briefs and pay 450/200/250/300 as above.
- **Job 2** (`BLV.job('hall',2)`, spawn (12,0,20.2)):
  - `info().job` = `{n:2, st:'run', of:4, goal:'now', pay:200, goals:['BALLOTS 0/8','2 BALLOTS HOP NEXT ELECTION']}`.
  - Hops checked over two forced elections: after 1, ballots 3 and 5 hop (27.5,38.5 to 3,35; 55.4 to 46.6); after 2, ballots 2, 6 and 8 hop. The coalition ballot rides its chairs (9,24.5 to 9.2,25.1 mid-move).
  - Real walking (W held) picks up the A1 post ballot.
  - The fail restart: `fails 1`, Brick back at the spawn, all 8 ballots back at their home spots with 0/8, election reset to red at 35 s.
  - All 8 collected standing on each spot with its party in office (warps). It wins at 8/8, then the payday card (JOB 200, total 220, "So decreed. Temporarily.") and phases pay, rope, walk, shout, sesh, j, wu, out. Write-up #9 with the job 2 subject. `jobDone('hall',2)` true.
- **Job 3**:
  - TERM 1/3 · 0:35 HUD, 105 s timer.
  - Walking into the A2 doorway trigger leaves the election clock alone (33.9 to 33.5, natural count).
  - Time-out fail: Glenn's "Vote Glenn. Again..." line; restart at the ladder with timer 105 and red in office.
  - Route: up the ramp in term 1; in term 2 (blue) a real jump from the blue box lands in the office and wins.
  - Payday 250 (total 270, "Your mayor is here. Temporarily."), full short ending, done.
  - The route takes about 20 s of running at 9.4 m/s, so terms 2 and 3 both leave time.
- **Job 4** (spawn A5 checkpoint):
  - The arena starts when he walks in. HUD THE GRAND ORGAN · STOMPS n/9.
  - The podium slid at the first election after 1 stomp (-4 to -5.9 to -10, phase 1) and kept sliding (to +2).
  - Notes come in pairs from bar 1 (shot `j4-start-rings`).
  - Fail restart: Brick at the spawn, `BO.st` off, arena unstarted, uncleared.
  - 9 stomps: phases 2 and 3 as shipped, arena cleared, HUD "THE DRAIN IS READY".
  - The drain (`jobPound`) gave phases drain, pay, rope, walk, shout, sesh, j, wu, out. Pay 300, write-up #11 with the job 4 subject. Done.
- **Job 1 still pays** (`all1.js`, a copy of S/blv2/final/all6c.js limited to hall, on my page): `hall calls 80 84 cols 375 build 88 coins [0,38] out true paid 460 done true errs 0`, the same as all6c.log's hall line (paid 460, done).
- Draw calls: job 2 at the A2 doorway 166 (job 1 there: 157). Colliders 375, build 88 ms, unchanged.
- Shots (`shots/`, 10, all looked at): the start, middle and end of each job.

## Engine asks

1. `BLV.jobs(key)` returns undefined, and `BLV.job(key,n)` silently builds job 1, until the level has been built once this session (`JM[key]` is filled at build). A test or a phone page that asks first gets nothing. Building the level on demand there, or returning a message, would help.
2. Rapid pickups queue their banners, so the banner can lag the HUD by several pickups (seen only with warps in the test; at play speed it keeps up).

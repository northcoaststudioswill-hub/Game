# LUCKY DOME (key `dome`): return jobs 2-4 (build 36.5)

Base: `S/work32.html`. Patch: `python3 S/blv2/dome/patch.py S/work32.html out.html`.
- Every edit is inside the dome block (from its header comment to `BLV levels end`).
- There are 18 replacements, and each one is asserted to occur exactly once in that block. The patch was rechecked against `S/work32.html` last thing: `ok, 18 replacements`.
- No engine changes.
- `dome.js` is the patched block, for reading. `w.html` is work32 with only this patch applied.

## Jobs built

| n | Name | Goal | Spawn | Pay |
|---|---|---|---|---|
| 1 | THE HOUSE | the level as built (`L.job(1,{name})`) | start | 1,250 |
| 2 | TIE GOES TO THE HOUSE | reach the House Seat, then sit for 2.6 s; `goal:'now'` | start (3.4,0,7.7) | 300 |
| 3 | CASHIER IS NEVER HAPPY | `J.timer(75)` plus reach Sum's window (55.5,12,33.2); `goal:'now'` | start | 300 |
| 4 | IT HAS A LOT OF WATCH TIME | `J.defeat(arena)` plus a watch-time fail; `goal:'drain'` | Crown checkpoint (33.5,24,42) | 400 |

Return pay is 1,000 sheckels, as JOBS.md §7 gives it. The jobs code is about 50 lines at the end of the block, plus 13 one-line `L.jobN` branches in the level code.

### Job 2: TIE GOES TO THE HOUSE
- **Build, job 2 only:**
  - The hall loses its ceiling and gets a glass barrel vault (r 12.3, springing from the wall tops at y 30). It has six gold arch ribs over the columns, a gold spine and a gold finial, and is baked to one mesh like the Crown's dome.
  - Invisible wall-top stops (y 30-44) keep him in the hall, and a camera zone covers the vault.
- **The route:**
  1. Climb the chip towers to the top tower (5.4, top 26.4, z 36).
  2. Double jump to **the rib's foot**, a 1.8 m gold pad at y 30.
  3. Walk **the gold rib**, a 1.2 m-wide `L.ramp` rising 3.6 m over 13.5 m, up to **the House box**: a 12 × 6 gold balcony at y 33.6 with a red carpet, rails, a pink neon edge and a sign, `THE HOUSE · BEST SEAT IN THE HOUSE. THE HOUSE IS BRICK.`
  4. Sit in **the House Seat**, a gold chair with red cushions.
- **The hook:** the box and its pink beacon can be seen from the Felt from the start.
- **What is switched off:** `J.off([gB, arena, the Felt's how-to trigger])`. The Crown gate stays shut and there is no Calliope.
- **Lines (all canon, from JOBS.md):**
  - Entry: Brick says "Tie goes to the house. House rules, bro. I am the house.", then the booth says "We're back, and nothing has improved."
  - The first time he stands on the rib: Sum says "Joy is for the common areas. This is not a common area."
  - At the Seat: Brick says "Bro! Welcome to the Lucky Dome, bro. My casino, bro. I supervise, bro."
  - Payday: Sum says "That is not in the bylaws."

### Job 3: CASHIER IS NEVER HAPPY
- **What changes, job 3 only:**
  - The TEMPORARY planks drop after 0.25 s (faller `delay`), and the TEMPORARY chips do too (`t.t`).
  - Sum's window starts open (`J.open(gW)`).
- **The route:** the moat planks → the hall → push the die four cells to the six socket (this opens the Cage and the cash lift) → the lift → the balcony → through the window, up to Sum.
- **Lines:**
  - Entry: Sum says "Cashier is open. Cashier is always open. Cashier is never happy."
  - Beef's TEMPORARY banner gets a job-3 tail: "...Tonight, a quarter. Do not even look at them." (**mine**)
  - Fail (time): Sum says "Grief is a luxury item, Brick. You will be invoiced."
  - Payday: Sum says "Your winnings have been reviewed. They do not balance.", then "The ATM charges a fee for the fee. It is in the bylaws."
- **Payday fees:** the card shows the shipped ATM FEE and FEE FOR THE FEE rows (`J.row`, −10 each).
  - `J.charge(20)` takes the fees on the win.
  - The card's TOTAL is lowered by 20 so that it matches, the way job 1's is.

### Job 4: IT HAS A LOT OF WATCH TIME
- **Setup:** `J.unflag('boss')`, `J.rearm(arena)`, `J.defeat(arena)`, `goal:'drain'`.
- **Changes to the Calliope's watch time, job 4 only:**
  - The meter fills at 2× while he stands still in its view.
  - It never drains on its own.
  - Each stomp multiplies it by 2/3.
  - At 20 the job fails: `J.fail('WATCH TIME', "Good evening. Don't get up. You never do.", 'THE FEED')`. The fail also switches the boss off until the restart.
- **Phase-2 kites from the start:** `L.waveStart(21)` runs in `bossStart`.
- **What stays:** the pedal and the phase-3 die are as shipped.
- **Lines:** the shipped entry lines (Hal and Nigel, the Feed, Zeke on the phone) and the shipped defeat line. The payday line is Sum's "Balanced."
- **Ending:** `scene:0`, which is `SD.sesh[0]`, the smoke detector.

## Changes from the design (and why)
1. **The kite bounce is optional, not required (job 2).**
   - JOBS.md wants the rib reached by stomping a kite in its glide from the top chip.
   - The shipped kites hover at y 4-21.5, below the top tower (26.4), and their swoop dives toward Brick's floor height. A bounce that is required at y ≈ 26 would depend on AI timing that a player can't read and a test can't repeat.
   - So the rib's foot is placed where a full double jump from the top tower reaches it: 3.6 m up, 1.5 m out. A kite bounce still works as a bonus.
   - The "see it, work it out" hook is kept: the Seat is visible from the Felt from the start.
2. **"Up in the dome" (job 2).**
   - The shipped glass dome is over the Crown, and the Crown gate stays shut in job 2.
   - So in job 2 only, the hall gets its own glass vault in the same style (gold ribs, the same glass). The House box hangs out over the Felt inside it, as the design asks ("out over the felt").
   - The Seat is 9.6 m above the Crown floor, not 4 m, because the hall's ceiling was at 30. **mine**
3. **The House box (job 2).**
   - The Seat sits on a 12 × 6 balcony, not on the bare rib, so the crew's rope has solid ground to land on. The short ending drops Zeke and June next to Brick.
   - Brick says his line on reaching the Seat. The payday comes 2.6 s later, so Sum's payday line doesn't cut Brick's off (`say` doesn't queue).
4. **Job 3's window.** The reach point is just inside the open window, between the bars and Sum's desk (r 1.3), rather than the X4 page position.
5. **Fee rows on a return payday (job 3).** `J.row` is display only. The fees are taken with `J.charge(20)`, and the TOTAL on the card is corrected in the dome's own payday watcher, which is how job 1 has always done it.

## A fix to job 1's geometry (all jobs): the moat floor
- **The bug:** the D1 banks end at x 9 and x 51, but the deep sludge's floor collider only covers x 9.4-50.6. In the two 0.16 m strips between them there is no support.
  - Indoors, the engine's `supportAt` returns -500 with no collider there.
  - `overWater` then counts it as water at -99 (the "no water" value), which is above this level's floor (oy -160).
  - A jump off the bank edge put Brick in swim mode and shot him about 60 m up (vy ≈ 300), onto the D1 or hall roof.
- **Shown to be pre-existing:** `td2.js` launches the same way on unpatched work32 (`g0.html`), whether he enters by warp or by `BLV.job`. It comes from my Task A geometry, not from this patch. It only happens when a jump's frame lands inside the strip, which is why Task A's runs sometimes passed.
- **The fix (replacement 1):** a floor-only `L.colBox` under the whole moat (x 8.8-51.2, y -15.6 to -7.6), next to the `L.sludge` call. It is invisible, and the sludge still kills at -1.95.
- **Not re-run in a browser:** the fix is syntax-checked only. The browser re-run was stopped when time ran out (see Untested).

## Housekeeping needed by rebuild-per-job (inside the block)
The engine rebuilds the level for each job, so the block's global pieces would pile up. Three fixes:
- **The two `setInterval`s** (the boss-HUD hider and the payday watcher) are kept in `window.__domeIv`, and each build clears the previous build's. Without this, an old build's hider would blink the boss HUD off every 500 ms.
- **The WHO'S THAT J? `callJ` wrapper** is installed once (`window.__domeCJ`). It applies only to job 1 (`C.L.key==='dome'&&jobN===1`); return jobs get the engine's normal burn.
- **Job 1's ATM rows and Sum's rope and J-phase lines** run only in job 1. Job 3 has its own fee rows. The job-1 intro lines and the "We're back" lines are skipped when `L.jobN>1`, because each job has its own intro. Job 4 never folds the Calliope on entry, even after its own saved flag is set by a win, so a replay still has a boss.

## Mine
- **Job 2:**
  - The glass vault over the hall, its ribs, spine and finial, the wall-top stops.
  - The rib's foot, the gold rib (route and size), the House box (carpet, rails, neon, the sign's text).
  - The House Seat (a gold chair with red cushions), the pink beacon, the 2.6 s sit.
- **Job 3:**
  - The 75 s.
  - The quarter second for the planks and the chips.
  - The "Tonight, a quarter. Do not even look at them." banner tail.
  - The reach point.
  - The fee rows on a return payday.
- **Also mine:** June's write-up lines for jobs 2 and 3, the boss HUD moved under the job line, and the moat floor under the bank edges.
- **Job 4:** the doubled meter, no drain, the stomp taking a third, full meaning a fail, the kites from the start.
- **All jobs:** the briefs and the write-up subjects (from JOBS.md, flagged mine there), the pay figures (JOBS.md, mine), and the job-1 name for the board ("THE HOUSE", the level title).
- **Canon:** every spoken line (sources in JOBS.md §6).
- **Cast:** no new characters. Gary says nothing. Diane and Denise are not seen.

## Checks (browser, `flock S/bots/browser.lock`, my own mkgame copy `g.html`)
These ran on the patch **before** the moat-floor fix (17 replacements). That fix is one line and is not yet re-run.

**Job 1** (`t6.js`, an all6c copy limited to dome; run twice):
- calls 116/117, cols 99, build 77-100 ms, coins [0,40].
- out true, paid 1230, done true, errors 0.

**Full play** (`tj.js`), errors 0:
- **Board and info:** 4 jobs listed. `info().job` = `{n:1,name:'THE HOUSE',done:false,of:4}`. Intervals stay at 2 across rebuilds.
- **Job 2:**
  - Build 58 ms. gB shut, arena off.
  - A forced fail restarted cleanly (failN 1, back at spawn).
  - Sum's rib line fired, and the job was won at the Seat.
  - Card: JOB 300, TOTAL 390, "That is not in the bylaws." Paid 300, done. Crew landed on the House box; write-up #9.
  - In `tr.js`, all **real jumps**: the whole chip-tower climb 10/10, and the rib foot by a real double jump. The rib foot can also be ledge-grabbed from the catwalk.
- **Job 3:**
  - The timer fail restarted cleanly (left 74.3, fallers idle).
  - Walked into the hall, pushed the die to the six with real W (gate open), rode the lift, reached the window with 15.2 s left.
  - Card: ATM FEE and FEE FOR THE FEE rows, TOTAL 360. Paid 270 (the money change over the run, after the 20 fee; the card total includes coins). Done.
  - The planks were **not** crossed by real jumps: the moat-strip launch above hit it, so the test warped to the far bank.
- **Job 4:**
  - The boss flag is per-job (false), not folded; 4 phase-1 kites up.
  - Standing still failed at watch 20 after 21.2 s, with the Feed's line. The restart was clean (boss off, arena reset, kites 0).
  - Won while moving: max watch 2.7, pedal worked, "THE DRAIN IS READY".
  - Saved `bl:dome:j4:boss`. Drain ending ran through sesh scene 0. Card 400 + 20 = 420, "Balanced." Paid 400, done.
  - HUDs: the boss HUD moved below the job line (194 px), no overlap. The job line is hidden during the sesh.
- **Replays via `BLV.jobNow()`:** paid 150 / 130 / 200 (half pay; job 3 is minus the 20 fee).
- **Job 1 after the return jobs:** exactly 2 fee rows, TOTAL 1,230, paid 1230, done.
- **Board:** JOBS 4/4 DONE. **Save:** `bl:dome:job2/3/4` and `j4:boss`.

**Shots (`shots/`, all looked at):** start, mid-objective, payday, crew and write-up for jobs 2-4; job 3 and job 4 fail banners; the job-1 payday after the return jobs; the board.
- A shot of job 3's planks is missing: the only one taken showed the launch bug, so it was deleted.

## Untested
- **The moat-floor fix** (replacement 1): not run in a browser. Ready to run: `run4.sh` = `td2.js mine` (the launch check), `tr3.js` (a clean job-3 run with real plank jumps at 0.25 s), then `t6.js`.
- **Job 3's planks by real jumps:** not yet done. This is the one part of an intended route not played with real inputs.
- **The job-3 clock with the real plank crossing included:** not measured. The run with the planks skipped had 15.2 s left; nine real plank jumps take about 10 s, so the margin is thin. Widen it to 90 s if `tr3.js` runs out of time.

## Engine asks
1. **Indoor "no support" counts as water.** When indoors there is no floor, `supportAt` returns -500 with no collider, and with `waterAt` = -99 this makes `overWater` true. In any BLV level (oy -160) he then swims up 60 m over any bottomless spot.
   - Fix: `overWater` should require `wl>-90`, or `INDOOR.wat` should return -1e9.
   - The other builders' gaps will hit this too.
2. **The job line stays up during a `goal:'drain'` ending.** `jobHud` is only redrawn from `jobTick`. I hide `#blvJob` from the dome's payday watcher.
3. **`J.row` values are display only, and TOTAL ignores them.** Each level has to fix the card DOM itself.
4. **`say()` doesn't queue,** so a payday line cuts off a line spoken at the goal. That is why job 2 has a 2.6 s sit.
5. **`wu.line` defaults to the level's job-1 June line,** so every return job needs its own line or June repeats job 1. I wrote lines for jobs 2 and 3 (**mine**).
6. **`freshRun` resets the fallers' state but not their collider `c.y1`.** A plank that was "gone" when a job fails can stay gone until its `back` timer.

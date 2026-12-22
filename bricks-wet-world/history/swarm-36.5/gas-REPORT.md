# Gas-N-Go basement (`gas`): return jobs 2–4 (build 36.5)

`patch.py in.html out.html` (built by `build.py` from `jobs.js`). Base `S/work32.html`. It makes 13 exact replacements, every one inside `BLV.def('gas',…)`, each asserted to occur once both in the gas block and in the file. Nothing outside the gas block is touched. Work page: `blv2/gas/w.html`; test page `g.html` (from `mk.py`, my mkgame copy); `mod.mjs` passes `node --check`.

## Jobs built

| n | Title (canon) | Type | Pay | Spawn | Ends |
|---|---|---|---|---|---|
| 1 | THE DEEP END | the level as built | 650 | start | drain, scene 5 (unchanged) |
| 2 | THE SLUSHIE MACHINE NOW HAS A DEEP END (SCRIPT:354) | variant: rising tide + reach the breaker | 250 | the drained deep-end floor (29,0,28), facing the Air Line | `now`, short ending |
| 3 | CLEAN-UP ON AISLE EVERYTHING (GAME:2963) | collect 10 spilled cans | 200 | start | `now`, short ending, once he is out of the blue |
| 4 | PUMP FOUR IS NOW LISTENING (SCRIPT:374) | boss rematch, the pay falls with time | 400 → 100 | tank-door checkpoint (26.5,0,45.2) | `drain`, `SD.sesh[1]` |

**Job 2.**
- The tide starts at LOW. After 8 s (two warning beeps) it rises at 0.25 m/s to HIGH. The pour from the nozzle runs wide.
- All three levers are jammed. A pull gives a clunk, a JAMMED banner and Vern's "Price just went up while you were talking." (at most every 6 s).
- **If the blue gets him (he ends up swimming), the job starts over.** The route: up the Air Line before each pump goes under, then across the rollers to the breaker (reach, r 1.5).
- The stockroom stays shut. The HUD chip shows the blue's height.

**Job 3.** 10 spilled oil cans (gold, with a red band):
- 2 at the slide's second lip: one in the air over the lip (on the straight line), one off the line on the last slope (steer for it)
- 2 in the deep end (walk at LOW or dive at MID)
- 2 on the Air Line ledges
- 1 riding the canoe hot dog (it moves with it)
- 1 on the rollers
- 2 in the stockroom (HIGH only)

The levers work as shipped. The job pays once all ten are in hand **and** he is standing on dry ground, so the crew never comes down onto the slushie. The HUD says "GET OUT OF THE BLUE".

**Job 4.**
- The boss flag is job-scoped (`J.unflag('boss')`) and the arena is re-armed.
- The tide is LOW and the floodgate is open without the breaker.
- The rim bellows wake as soon as the fight starts.
- The pay is 400, minus 10 every 5 s (floor 100). Pump Four's display shows that pay instead of the 4.47 price.
- There is a 3:00 clock (HUD: `330 sheckels · 2:14 · PUMP FOUR`). At 0 the job starts over.
- Vern says "Price just went up…" every 30 s.
- 3 stomps, then the drain, then `SD.sesh[1]`.

**Level code changed, all inside the gas block, all gated on `L.jobN`:**
- The lever jam (job 2).
- The stockroom shut (job 2).
- The floodgate opens without the breaker (job 4).
- The display shows the pay (job 4).
- The bellows wake at the start of the fight (job 4).
- Job 1's end line and THE DEEP END banner are set only in job 1.
- `TD.sp` resets on every fresh run.
- The brain-freeze bar moved beside the tide chip (same row), so the level HUD stays in the 104–155 px band and clear of the job HUD.

## Changes from the design (and why)

- **Job 2: the tide rises at 0.25 m/s, not 0.15, and touching the blue fails the job.** As designed, a slow player just floats up with the tide and climbs out at HIGH, so there was no race. With "the blue gets you" as the fail, the design's own pressure (bounce each pump before it goes under) becomes real. At 0.15 m/s the first ledge doesn't go under for 50 s, so I raised it to 0.25 (ledge 1 goes under at about 36 s, ledge 2 at about 66 s). The 8 s grace before it starts rising is **mine**. With 5 s, one missed first bounce already meant a fail.
- **Job 3: the payday waits until he's on dry ground** (a custom goal), so a can taken underwater doesn't start the crew scene in the slushie.
- **Job 4: a 3:00 fail clock** on top of the falling pay. The design says "with a timer" but gives no fail; at 3:00 the pay has sat at the 100 floor for 30 s.
- **Job 4's payday line** is "Price just went up while you were talking." The design gives none.

## Mine list

- Job briefs, pay, and the write-up subjects:
  - "The slushie. Again. It is still blue. It is now higher."
  - "Aisle three. Brick cleaned it. I have no form for that."
  - "Pump four. Brick jumped on it. Not gently."
- The job rules:
  - the continuous rise, its speed, the 8 s grace, "touch the blue and start over"
  - jammed levers
  - the shut stockroom
  - the cans as items, their spots, and the hot-dog can
  - the dry-ground payday
  - the falling price on the pump display
  - the 3:00 clock
- The can model (gold can, red band, cap).
- Banner and HUD text:
  - "THE BLUE IS COMING UP · In eight seconds. Every pump that goes under stops bouncing. Stay out of the blue."
  - "JAMMED · The slushie machine won't stop. Neither will the blue."
  - fail reasons "THE BLUE GOT YOU" and "CLOSED"
  - can banners "SPILLED CANS · n OF 10" with "Aisle three is also on the floor." (canon SCRIPT:346), "One-for-two. Vern's idea." (from canon SCRIPT:349/352), and "All ten. Get out of the blue to get paid."
  - the HUD text "GET OUT OF THE BLUE", the tide chip "TIDE · 7.4 M"
- Using canon lines as fail lines: "Welcome to Gas-N-Go. Don't." (job 2) and "It is doing a thing, Hal. It is doing it at us." (job 4).

**Canon lines used:**
- SCRIPT:354, 347–348, 374, 385–386, 413, 436
- GAME:2963: "The slushie machine has been 'blue'…", "Price just went up…", "Clean-up on aisle everything.", "I don't help people. I review them.", "You know what this town needs? A lazy river.", "Welcome to Gas-N-Go. Don't."
- GAME:3875: "Fine. Two stars."

## Checks

All browser runs were under `flock S/bots/browser.lock`. Logs: `tj.log` (all four jobs, before the last tweaks to jobs 2 and 3) and `tj3.log` (the final build: jobs 2 and 3 in full, job 4 via `jobNow`, job 1).

- **Build:** `node --check mod.mjs` passes. The patch applies to `S/work32.html` with 13 replacements, each asserted once. **0 errors** in every run.
- **Job board:** `BLV.jobs('gas')` lists 4 jobs. `ext.blv.jt` = `{gas:4}`. After the runs, `jobDone('gas',2..4)` = true, true, true.

**Job 2:**
- `info().job` at the start: n 2, goal `now`, pay 250, goals [THE BREAKER].
- A lever pull gives the JAMMED banner (it queues behind the start banner). The tide target stays put.
- **Fail:** he stood on the floor. The blue reached him at t 8.6 s (tide 0.57). The banner reads THE BLUE GOT YOU · START OVER, with Vern's line. **Restart:** back at the spawn (29,0,28), tide 0.3, `fails` 1, `st` run.
- **Win, along the route:**
  - real W from the spawn to the first pump and a real bounce (apex 9.3)
  - each next pump bounced for real after a warp onto its ledge (apexes 16.8 and 24.3)
  - real W across the rollers to the breaker
  - won at t 13.7 s (tide 1.85)
- **Ending:** card JOB 250 + sheckels; Vern "Fine. Two stars."; then shout, sesh, J, write-up "SUBJECT: The slushie. Again. It is still blue. It is now higher."; back outside. It paid 250 + 14 × 10.

**Job 3:**
- `info().job`: goals [SPILLED CANS 0/10].
- A real slide started past the piccolo (W held, jump at the second lip) took the can over the lip. The other 9 were taken by warping to each one:
  - LOW for the deep end
  - the hot-dog can while it rides
  - HIGH for the stockroom
  - the last one underwater at MID
- With 10/10 underwater the job stays `run`, and the HUD says GET OUT OF THE BLUE. Onto the MID ledge: `won`. Card: 200, "I don't help people. I review them.", write-up subject as designed, back outside.
- `BLV.jobNow()` on a replay pays half (100).

**Job 4** (`tj.log`; only the HUD format changed after this run, and `tj3` checked the HUD and the `jobNow` ending again):
- **Start:** tide LOW, floodgate open, boss hp 3, not dead, the arena not started. `info().job`: goal `drain`, pay 400, timer 3:00.
- **Fail:** clock set to 2 s → CLOSED · START OVER. **Restart:** spawn, boss hp 3 and re-armed, pay back to 400, `fails` 1.
- **Win:** walked in for real (the arena starts, the 2 rim bellows wake). 3 real stomps on the open nozzle; the pay went 370 → 340 → 320 (t 17/31/44 s). The HUD showed THE DRAIN IS READY. A real pound on the drain, then the full ending with `SD.sesh[1]`. It paid **320**; the write-up subject is "Pump four. Brick jumped on it. Not gently." `bl:gas:j4:boss` is set, and job 1's boss flag is untouched.
- **jobNow:** pays 400 (`tj3`).

**Job 1 still pays** (all6c's gas steps, after the return jobs): `warp start`, then `warp 2`, `warp end`, `finishNow`. Back outside, **paid 650**, `vern` done. Build 56–60 ms, colliders 171 (unchanged).

**Shots** (`shots/`, 1280×720), all looked at:
- `j2-a-start`, `j2-b-airline`, `j2-x-fail`, `j2-c-payday`
- `j3-a-start`, `j3-b-hotdog`, `j3-b-stockroom`, `j3-c-payday`
- `j4-a-start`, `j4-b-pump` (venting; the HUD shows the falling pay), `j4-c-payday`

## Engine asks

None.

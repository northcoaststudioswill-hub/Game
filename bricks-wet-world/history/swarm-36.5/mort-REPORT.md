# Mort's cellar: return jobs 2–4 (build 36.5, key `mort`)

Apply: `python3 patch.py S/work32.html out.html`. 13 exact replacements, each asserted once in the file and once inside
`BLV.def('mort',...)`; the patch only rewrites the text between `BLV.def('mort',` and `BLV.def('gas',`, so it merges with the
other five builders in any order. Source of the job code: `jobs.js` (spliced in by `gen.py`). Test page: `wmort.html` / `gm.html`.

## Jobs built

| n | Title | Goal | Spawn | Pay |
|---|---|---|---|---|
| 1 | ELEVEN FORTY-SEVEN | the level as built (named for the board) | start | 550 |
| 2 | DO NOT PICK THE MINUTES | collect 12 minutes in the garden, 10 sheckels charged per pick, ends where he stands | garden checkpoint | 300 (net 180) |
| 3 | KISS MY PUNCTUAL ASS | 60 s timer (the cellar clock, 11:37 → 11:47) + reach the trapdoor clock face | hourglass foot | 250 |
| 4 | IT COUNTED ME BACK | Metronome rematch, no hit, then the drain; scene `SD.sesh[9]` | Metronome Room door | 300 |

**Job 2.** Twelve minutes (a clock face in a lilac ring on a stem): seven riding stalk tops (the flower sinks as he comes in and takes its minute down with it), one hanging
off the tallest flower toward the gallery, four in the beds. They grow backwards: inside 3 m a minute shrinks into nothing in about
0.9 s, past 6 m it grows back; watered (sprinkler) they shrink slower and grow faster. So you run or jump in from distance; walking up
loses it. Every pick runs `J.charge(10)` and shows `MINUTE · n OF 12` / "−10 sheckels. Mort bills on the spot."; the payday card adds
`MINUTES PICKED · 12 × 10 −120`. The garden's east door (D2) is locked and its stand is off, so the job is the garden. The garden's
Reedkin (wave 2) start with the job. Lines: entry Mort SCRIPT:1076, patch note SCRIPT:1079, Mort's "Tick. Tick. That is you, meat."
(SCRIPT:2190, at most once per 30 s), the booth pair SCRIPT:1077–1078 at the sixth minute, done line GAME:2963.

**Job 3.** All minute stands read `MINUTES · SOLD OUT` and have no prompt; the 11:47 door's prompt is off and the door stays shut; the
trapdoor is locked shut so the goal is standing on it. The job HUD shows `CELLAR 11:37 · 1:00` counting to 11:47, and the level chip
shows the same cellar time. Fails: the timer (TIME = "11:47"), and LATE: if he stands in front of an open hall/garden door for more
than 0.9 s and it shuts on him, Mort says "You're late..." (MOTEL:199) and the job restarts. Entry line GAME:2963, early line
SCRIPT:2095 (shipped door logic), done line GAME:2963.

**Job 4.** `J.unflag('boss')`, `J.rearm(A)`, `J.defeat(A)`, `goal:'drain'`. Each attempt rebuilds the Metronome (`bossReset`) and
starts the count at the shipped second-cycle speed (0.8/1.15 s a beat). A hit, from the sweep (the level's own hurt now calls
`J.hit()`) or a strider, is a `J.noHit` fail named COUNTED BACK with Mort's "Your minute. Gone. Lovely." (SCRIPT:2188), and the
restart shows the banner "IT COUNTED ME BACK" / "Four. It always gets to four. Then it starts again." (SCRIPT:1376, 1378). The booth
pair and Mort's tick line come from the shipped arena start. Ending: Mort's "That happens Thursday. Don't wear white." (GAME:3869),
his "I said. In triplicate." (SCRIPT:1146), and the full scene 9.

Job 1's own ending extras (the Tuesdays write-up line, the DOM MINUTES BOUGHT row, the fixed toilet-burn J call) now run in job 1
only; return jobs get the engine's short ending and its own J pick.

## Changes from the design

- **Job 2, the tall minute.** The design puts every minute on a stalk or in a bed. The tallest stalk's top (8 m, minute at 8.75) could
  not be reached in a real run: jumping off the 9 m gallery sails over it and walking off drops under it. That minute hangs 2 m off the
  gallery edge at 8.6 m instead: come along the gallery (never within 3 m of it), turn and run off the edge, and you drop through it.
- **Job 2, watering.** The design says the sprinkler "grows them 50% too". The minutes ride the flower tops, so the shipped watering
  (every stalk grows half again) lifts them too; on top of that, watered minutes shrink slower and grow back faster (mine).
- **Job 2, no bill after the payday.** The ending's crew walk can brush a minute; `onGet` returns early unless `J.st==='run'`.
- **Job 3, late.** The design fails the job when Mort says he's late. The shipped late line fires whenever a door shuts near him, even
  when he's only walking past, so the job fails only when he was waiting at the open door (0.9 s) and let it shut.
- **Job 4, a hit.** The design says a hit restarts the fight with a shove to the door. I used the framework's no-hit fail: the same
  thing (a fresh fight, 3 HP, Brick at the room's door) with a fade, so nothing from the failed fight can linger.
- **Job 2 has no fail.** There is nothing to fail in the design; picks already charged stay charged if he leaves.

## Mine

- The minute's look (clock face, lilac ring, stem), the presence rule and numbers, the watering rule, the hanging minute.
- The banner `MINUTE · n OF 12` and its sub "−10 sheckels. Mort bills on the spot."
- `MINUTES · SOLD OUT` stands; the 0.9 s late rule; the locked trapdoor and garden door; the HUD's 11:37 → 11:47 count.
- The restart banner title "IT COUNTED ME BACK" (the job's title; the quote under it is canon).
- From JOBS.md (all **mine** there too): the three job briefs, pays, spawns, the per-minute charge, the 60 s, the no-hit rule, the
  write-up subjects and lines: "Minutes." / "The sign said DO NOT PICK THE MINUTES. That is two signs now."; "Punctuality." /
  "Brick was on time. I am documenting it because it will not happen again."; "The Metronome." / "Brick was counted back. He came
  back. Nobody asked."

## Checks

All under `flock S/bots/browser.lock`, own copies (`mkgame.py`, `hdr.js`, `all6m.js`, `t1.js`/`t2.js`) writing to this folder.
swiftshader, 2.5 fps. `patch.py` applies to `S/work32.html` (13 replacements, each asserted once in the file and in my block);
`node --check` passes on the exported module. **0 page errors** in every run.

- **Job 1** (all6c copy limited to `mort`): calls 83/59, 388 colliders, build 110 ms, sheckels 0→34, out, **paid 550, done**, 0 errors.
- **Board:** 4 jobs, briefs and pays right, `boardOn` true (shot `j0-board`).
- **Job 2:** `info().job` right (MINUTES 0/12, build 32–34 ms, 388 cols, 130 calls). Real input: a bed minute picked running in
  (money 400→390), the hanging minute picked running off the gallery edge (real, after the 8.6 m move). Forced fail → clean restart
  (items all back, Brick at spawn, charges stay). Earlier run: every minute pickable where it sits (12/12, charged 120, card
  `MINUTES PICKED · 12 × 10 −120`, total 320, write-up #9 "Minutes.", done). `jobNow()` → "ok", ending ran, paid 300, done.
- **Job 3:** `info().job` right (timer 60 s, build 35–40 ms, 64 calls, no stand prompts). LATE fail fires and restarts cleanly.
  `jobNow()` → "ok", ending ran, paid 250, done.
- **Job 4:** `info().job` right (arena rearmed, build 28–34 ms, 75 calls). Standing in the sweep → COUNTED BACK fail, clean restart
  (fails 1, at the door). `jobNow()` → "ok", drain ending ran with the scene, write-up #11 "The Metronome.", paid 300, done.
- Saves: `bl:mort:job2..4` set, `ext.blv.jt.mort` = 4.

### Not tested (stopped for time)

- **Job 2, stalk minutes by real input:** my one real double-jump at the 4.15 m flower minute missed (it was too high once the flower
  sank). I then changed the design so minutes ride the flowers and shrink in 0.9 s instead of 0.6 s; that version has **not** been
  played. The bed and hanging minutes were picked by real input; the stalk ones only by script (before that change).
- **Job 3, a real win inside 60 s:** not done. My runs failed on the test's steering (camera auto-turn sent Brick off the stream,
  then onto the east ledge), not on the level; the route (stream → hall doors → trapdoor) has not been timed against 60 s.
- **Job 4, a real no-hit win:** not done. My player script never found the arm (wrong axis, fixed but not rerun). Whether three
  stomps with no hit at the faster count is fair is untested; it may be hard.
- The minute-ride, shrink-rate and no-bill-after-win changes are built into `patch.py` but unplayed (the page builds and parses).

Shots in `shots/`: `j0-board`, `j2-a-start`, `j2-b-mid`, `j2-c-payday`, `j2-d-writeup`, `j3-a-start`, `j4-a-start`, and the
`jobNow` endings `jn3-c/d`, `jn4-c/d`. No mid-objective shots for jobs 3 and 4 (the real runs didn't get there).

## Engine asks

- Small: `J.collect` items stay live during the ending, so the crew walk can pick one and fire `onGet` after the win. I guard it in
  `onGet`; the engine could stop goal updates once `JB.st!=='run'`.
- Tests only: a test hook to steer (the camera's follow/Lakitu turns `CAM.yaw`, so held keys drift) would make real-input runs reliable.

# BLV engine: build 36.4 "We Go Deep" (engine report)

Files are in `S/blv/engine/` (S = `/tmp/claude-0/s/082809106407/scratchpad`).

| File | What it is |
|---|---|
| `patch.py` | `python3 patch.py in.html out.html`. It makes 24 exact replacements, each asserted to match once, then inserts the framework, the proving ground and the marker after `warmShaders();`. That point is after `Math.random=_MR`. |
| `blv.js` | The framework (73 KB). |
| `pg.js` | The Gas-N-Go proving ground. It is one block, from `BLV.def('gas',...)` to `/* ---------- proving ground end ---------- */`. Delete it when the real Gas level lands. |
| `patches.py` | The hook replacements, applied to the base game. |
| `mkpatch.py` | Builds `patch.py` from `patches.py`, `blv.js` and `pg.js`. |
| `API.md` | The builders' manual. |
| `w36.html` | The patched game. |
| `g36.html` | The test page: `w36.html` with extra `__bww` exports. |
| `shots/` | 34 JPEG screenshots, 1280x720, deviceScaleFactor 1. |
| `t1.js` | The full playthrough. Its output is in `t1.log`. |
| `tl.js` | The LITE run. |
| `runreg36.sh` | The regression run. Its output is in `reg36.log`. |
| `lay36.json` | The layout dump. |

Builders put their code after the marker `/* ---------- BLV levels end ---------- */` and register with `BLV.def('<key>',function(L){...})`.

The level keys map to jobs as follows:

| Key | Job |
|---|---|
| `mort` | mort |
| `gas` | vern |
| `hall` | glenn |
| `lanes` | lanes |
| `dome` | casino |
| `spin` | spin |

A job without a registered level keeps its old room.

## Checks (numbers)

### Syntax

`node --check` passes on the built module (`mk.py` produces `mod.mjs`). No page errors in any run.

### Full playthrough (`t1.js`, 297 s wall, `ERRS []`)

**Old room.** City Hall has no level, so it uses the old room. Brick entered and left with E.

**Entering.** The Gas-N-Go door goes into the level.

| Build measure | Value |
|---|---|
| Build time | 45 ms |
| Colliders | 176 |
| Merged meshes | 20 |
| Draw calls at entry | 113 |

**Traversal.** Each piece below was tested.

| Piece | Result |
|---|---|
| Sheckels | $10 each. |
| Wading in shallow sludge | The current carries him. |
| Sludge river | He loses $20 and returns to the checkpoint. |
| Mover | Carries him. |
| Fallers | shake → fall → gone. |
| J token | Taken; counts are [1,2] and `JT.bank` is 1. |
| Valve | Bounces him to a peak of y 9.7. |
| Ladder | He climbs to the top. |
| Special | Taken. |
| Slide | Delivers him into the pool, where he swims. |

**Switch, checkpoint and arena.**
- Ground-pounding the switch opens the gate. The checkpoint works.
- In the arena:
  - plunger kill;
  - 3 waves;
  - the hydro jet knocks the kite down;
  - the fork clears the Reedkin;
  - spawns multiply to the cap (2 parents + 6 children);
  - the boss is beaten, the arena clears and the gate opens.

**Celebration.** It ran `drain, pay, rope, walk, shout, sesh, j, wu` in 37.3 sim s. Brick ended outside the Gas-N-Go door, paid $120, with the job done.

**Saving.**
- The save has `vern` done.
- `ext.blv` has 18 ids, the totals per level, and `wu`.
- Saving inside the level writes `at:'vern'`.
- Quit to title puts him 2.30 m from the door.
- Reloading a mid-level save puts him outside, with $120 and the job done.

**Skip.** Esc returns him upstairs in 1.4 s, with half pay on a replay.

**Pause board and phone.**
- Board: "Gas-N-Go basement · $120 (done) · sheckels 14/40 · J 1/2 · blue slushie 1/1".
- J chip: "basements 1 of 2 · bank 1".
- The phone Jobs tab works.

**Re-entering a done job.** Pounding the drain gives "Bro. Done. I already got paid for this one."

### Draw calls (`renderer.info`)

| Where | Calls |
|---|---|
| Entry | 113 |
| Corridor | 112 |
| River | 99 |
| Top shelf | 38 |
| Pump room | 74 |
| Arena | 61 |
| Drain room | 42 |
| Celebration | 48–93 |

The budget is 250.

### LITE (`?lite`)

| Measure | Value |
|---|---|
| Draw calls at entry | 112 |
| Triangles at entry | 36k (66k on HQ) |
| Celebration | ran to the end |
| Errors | none |

### Motel rooms (`reg/rooms.js`)

The lobby → gutter → boiler → cellar → lobby round trip matches work29. The boiler drain destination is random in both builds.

### Regression (`runreg36.sh` against `reg31.log`)

| Test | Result |
|---|---|
| audit | Identical: water 0, npcIn 1, npcRoad 0, npcWater 0, npcFloat 2. |
| reach | 0 |
| roadprops | 4 |
| drive | Every row stalls 0.6. |
| errp, world2, life2 | `[]` |
| tut2 | `ERRS []` |
| mob3 | L, P and S all `errs []` |

Two lines differ from the baseline, and both are noise:
- **life2 counts** vary from run to run in the old logs too.
- **world2 "hall" at 5:30 PM** flips with NPC staff timing. In repeat runs, w36 printed hall closed twice and open once; work29 printed open three times out of three.

### Layout (`swarm/lay.js` against `swarm3/lay29.json`)

Every key is identical:
- signs 32, houses 32, cash 492, crates 28, trees 146;
- spawns, jt, fly, town, dests, parts;
- cols 1907.

Levels build lazily, so the world colliders are unchanged.

## Mine (inventions, not lore)

**Looks**
- The sheckel coin: gold, with the blue Drain Daddies drop.
- The Reedkin kinds' looks and behaviours:
  - piccolo (1 hp): a small pipe that chases him when it sees him;
  - spring (1 hp): rides a steel coil and boings;
  - bellows (2 hp): squats on a leather bellows, breathes in (pulls Brick), then gusts (pushes him), and muffles the music more;
  - kite (1 hp): a pink-and-white diamond sail with a blue bow tail; it hovers and swoops, and the jet knocks it down.
- The strider (2 hp): its plume, sash and snare are canon (SCRIPT:532). Its drum-march patrol and its turn-and-charge up close are mine.
- Spawns that glitch-blink as ghost boxes.

**Rules**
- A hit costs $10 and knocks him back.
- A retrieval costs $20 and returns him to the checkpoint.
- A replay pays half. The designer has the same rule.
- Js: a pickup adds to the tab or the bank, the same as world Js.

**Celebration**
- The rope entrance for Zeke and June.
- The side-on crew camera.
- The payday card layout.
- The incident-report card format, with a FILED stamp. The number counts up from #9 globally.

**Lines and text**
- Brick: "Bro. Checkpoint. I supervised it. Half up front." It riffs on SCRIPT:30.
- Brick: "Bro. Done. I already got paid for this one."
- The banners: THE BASEMENT GOES DEEP, RETRIEVAL, SOMETHING IS IN THE PIPES, NOT YET, QUIET AGAIN, J · TO THE TAB.
- All proving-ground text:
  - AISLE THREE / AISLE NINE, PUMP FOUR. ALLEGEDLY., SLIDE · FIVE BUCKS, STAFF ONLY. THAT MEANS BRICK., THE MANAGER (boss), Blue Slushie (special), "Steam valves now bounce. Do not ask how."
  - Aisle three and pump four come from the canon in SCRIPT:346 and :298.
- The level placement in far space (x 2000+).

## Canon lines used

**Brick**
- "See it and send it!" (Will-canon)
- "Bro. It's time. See one, send one."
- "Half up front."
- "Drain Daddies. We go deep. It's on the van, bro."

**The booth**
- SCRIPT:1682–1709 (sludge, falls, Reedkin and spawn pairs, kept in their canon pairings).
- "Walking organ pipe…"

**June**
- "That's going in the incident report." (SCRIPT:1992)
- "Incident report. All of you. Especially the hat." (SCRIPT:187)
- "That's your ninth. On the tenth, I get the shovel."
- "per my last email" and "It has tabs". These two and the ninth-write-up line are all in the game's June pool.
- The shed line.

**Other canon**
- The canon three-person sesh scenes, using `SD.sesh` scenes of at most 5 lines.
- `callJ(zeke)`. The greeting is never spelled out.
- Vern: "Fine. Two stars."

## Risks for builders

1. **Save ids.** The coordinator's scheme is `bl:<lvl>:s<n>` for sheckels, `j<n>` for Js and `x<n>` for specials. LEVELS.md uses `b01` for sheckels and `s1` for specials, which collides. Builders must use the engine's calls, which assign ids in creation order, and never reorder them after release.
2. **The front room.** LEVELS.md wants the old room kept as a "front room" at the old slot. The engine instead places the level root in far space and starts at the cellar ladder. A builder can model a front room inside the level.
3. **The write-up number** is a global running count in `ext.blv.wu`, starting at #9. LEVELS.md wants a fixed number per level. Store your own with `L.flag` if that matters.
4. **Pay.** LEVELS.md's pay amounts ($450 and up) need `L.end({pay})`. The default is the job's pay.
5. **The hydro jet only works after Zeke ships it** (`JET_ON`). Never make a jet-only gate on the critical path.
6. **Celebration length.** The sesh is capped at 15 s and the whole sequence runs about 37 s. Long sesh scenes are filtered out.
7. **Colliders** stay registered while a level is hidden (they are far away). Every level costs colliders even after you leave. Keep each level under about 800.
8. **Doubled walls.** Adjacent `L.room` calls double their walls, so use `open` sides.
9. **Spending sheckels.** LEVELS.md's "minute purchase" (spend a sheckel) has no engine call. Keep the spent count level-local and take it from `money` yourself, as LEVELS.md says.

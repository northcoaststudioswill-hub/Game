# Return jobs: the builders' manual (build 36.5)

Apply the engine first: `python3 S/blv2/engine/patch.py in.html out.html`. Everything in `S/blv/engine/API.md` still holds; this file adds return jobs (Mario 64 stars) and lists the camera fade's rules for builders.

The design for every job is `S/blv2/design/JOBS.md`. The worked example is City Hall job 3, at the end of the hall `BLV.def` (search for `36.5: return jobs`).

## 1. How it works

- **Each level has job 1 plus up to three return jobs.** Job 1 is the level as built. You register jobs 2 to 4 **inside your own `BLV.def`**, with `L.job(n,{...})`.
- **Unlocking.** All the return jobs open together once job 1 is done (Mario 64 style).
  - Entering the cellar door before that goes straight into job 1, as in 36.4.
  - After that, the door opens the **job board**: every job with its name, brief, pay and DONE / NOT DONE. The player picks one with W/S or the arrows plus Space/Enter/E, a click or tap, or the pad's D-pad/stick plus A. Esc, V or B closes it.
- **A level is built for one job at a time.** Your def runs with `L.jobN` set to the job being built (1 to 4). After your def returns, the job's `setup(L,J)` runs, and only then are the statics merged.
  - Picking a different job throws the old build away (scene, colliders, lights) and builds again. A rebuild takes the level's usual build time, 50 to 300 ms, behind the fade.
  - So **setup never has to undo anything.** Add, remove, move, switch off: it only ever applies to this job's build.
  - Your def can also branch on `L.jobN`, for example `if(L.jobN!==4)` to leave the Organ unbuilt. That is the cleanest way to switch off a big feature.
- **Each attempt is a fresh run.** Entry and every restart after a fail run the level's own `onReset`/`onEnter` hooks first, then the job's own start (timers, goals, `J.off`, `J.onStart`).

## 2. Registering a job

```js
L.job(1,{name:'THE RECOUNT'});                 // optional: job 1's name and brief for the board (defaults: the job title, the client's start line)
L.job(3,{
  name:'THE POLLS CLOSE IN THIRTY-FIVE SECONDS',
  brief:"Three elections. Get to the Clerk's office before the third one.",
  pay:250,                                     // sheckels; J.pay can change during the job
  spawn:[2.6,0,2.4,Math.PI/2],                 // level-local x,y,z,face; the job's start and restart point. Default: L.start
  goal:'now',                                  // how it ends, see section 5
  end:{scene:'short',line:'Your mayor is here. Temporarily.',wu:{subject:'Brick ran in a polling place. Per my last email, we walk.'}},
  notYet:'...',                                // optional: the NOT YET text if he tries the drain too early
  intro(L,J){ ... },                           // optional: once, when he comes down the ladder into this job
  setup(L,J){ J.timer(105,{...}); J.reach(62.2,24,OFZ,1.6,{...}); }
});
```

| Key | Meaning | Default |
|---|---|---|
| `name` | Star-title style; shown on the board, the HUD and the payday | `JOB n` |
| `brief` | One line for the board and the entry banner | empty |
| `pay` | Pay in sheckels (200 to 400 per JOBS.md) | 200 |
| `spawn` | `[x,y,z,face]`, level-local. Same as `J.spawn(...)` in setup | `L.start` |
| `goal` | `'now'`, `'drain'` or `'payday'` (section 5) | `'now'`, or `'drain'` when the job has no goals |
| `end` | `{scene, line, place, wu:{subject,line}, replay, seshMax}` (section 5) | short ending, subject = job name |
| `setup(L,J)` | Runs once per build, after your def | none |

`n` is 1 to 4. The board lists the jobs in order, so a gap (jobs 1 and 3 only) is fine while the others are being built.

## 3. The `J` object (passed to `setup`)

### 3.1 Goals: the job is done when every goal is

| Call | What it does |
|---|---|
| `J.collect(points,{name,n,make,color,r,key,keep,onGet,line,spin})` | Places items at level-local `[x,y,z]` points; the goal is `n` of them (default all). `make(g,L,i)` builds the model into group `g` (default: a small glowing gold diamond, **mine**). `r` is the pick-up reach (1.25 m). By default each pickup shows a banner `NAME · 2 OF 8`; pass `onGet(item,goal,J)` to replace it. Items are attempt-local: a fail or a new visit puts them back. With `keep:true` each one is saved the moment it is picked up and stays picked. |
| `J.defeat(target,{name,n})` | `target` can be: an enemy from `L.enemy` (that one dies); an array of enemies (all of them die); a name string, matched against `L.enemy(...,{name:'X'})` (`n` of them); `{kind:'spawn',n:14}` (any 14 spawns, copies included; `kind:'any'` counts everything); or an arena from `L.arena` (it is cleared). |
| `J.reach(x,y,z,r,{name,h,beacon,bh,color,onReach})` | He gets within `r` (horizontal) and from `y-1` to `y+h` (2.5). A light column of height `bh` (9 m) marks the spot (**mine**), unless `beacon:false`. |
| `J.custom(fn,{name,hud})` | Any test: `fn(J,L)` returns true when done. `hud(J,L)` can return text for the job HUD. |

Kills only count when they go through the engine (`enemyDie`: stomp, plunger, pound, fork, jet). If your level kills an enemy its own way (for example spin's `killE`), call **`J.kill(e)`** as well.

### 3.2 Rules: they only ever fail a job

| Call | What it does |
|---|---|
| `J.timer(sec,{why,line,who,fmt,onTick})` | A countdown from the start of each attempt. At 0 the job fails with `why` (`TIME`) and `line` said by `who`. `fmt(left,J)` formats the HUD clock, for example `TERM 2/3 · 0:12`. `onTick(timer,J)` runs every frame. |
| `J.noHit({why,line,who,falls})` | Any enemy hit fails the job, even one Gary's can absorbs. With `falls` (true by default), falling into sludge or off the map counts as a hit. Your own hazards report hits with `J.hit()`. |
| `J.fail(why,line,who)` | Fail now, for a custom event: NOISE, the watch-time meter full, a late door. |

**What a fail does** (every kind):
1. A banner `WHY · START OVER` / "Back to the start of the job. Same job, same pay." (**mine**), plus your `line`.
2. About 1.8 s later, a fade.
3. A fresh run: enemies, gates, switches, arenas, triggers, timers, movers, fallers and attempt-local items reset; the level's `onReset`/`onEnter` run; Brick is at the job spawn, and the checkpoint is the spawn again.

It never soft-locks: if a fall or anything else is holding Brick, the restart waits for it, at most 4 s. Hits and fails are ignored after the job is won. `J.onFail(fn(why,J,L))` runs at the moment of failing. `J.failN` counts fails this visit.

### 3.3 Pay

- `J.pay` is a plain number you can change any time before the payday. For example, Gas-N-Go job 4: `J.tick(()=>{J.pay=Math.max(100,400-10*Math.floor(J.t/5))})`.
- `J.charge(n,why)` takes `n` sheckels from Brick on the spot (Mort job 2's minutes) and returns how much was taken (never below 0).
- `J.row(label,value)` adds a line to the payday card above the total. A number value is shown as money, negative as −; a string is shown as is. Rows added in `setup` show every time; rows added during a run are cleared on a fail. For example `J.row('MINUTES PICKED · 12 × 10',-120)`. Rows are for show only: they are not added to the TOTAL or paid (a `J.charge` has already been taken on the spot; to change what is paid, set `J.pay`).
- A replay of a job already done pays `end.replay` × pay (0.5 by default), like job 1.
- Money on screen goes through `moneyTxt` when the currency patch is in (`(typeof moneyTxt==='function'?moneyTxt(n):'$'+n)`).

### 3.4 Switching level features off, re-arming, removing

| Call | Effect, for this job only |
|---|---|
| `J.off(x)` | A gate: shut, and `opn()` does nothing. A switch: dead. A mover: stopped. An arena: never starts (counts as cleared). A trigger: never fires. A light (from `L.light`): off. An enemy: removed. A valve: gone. A ladder or a prompt: removed. An Object3D: hidden. A function: run at every attempt start, after your level's own resets. Use this for "set the tide to LOW" or "stop the change-machine jam": `J.off(()=>{TIDE.target=0})`. An array: each. |
| `J.open(gate)` | The gate starts open on every attempt. |
| `J.rearm(arena)` | The arena starts armed on every attempt, even if your level code marks it cleared. |
| `J.unflag('boss',...)` | For this job, `L.flag('boss')` reads this job's own flag (`bl:<key>:j<n>:boss`, false until set), so level code that skips a beaten boss builds and arms it again. |
| `J.flag(name,v)` | A job-scoped saved flag, `bl:<key>:j<n>:<name>`. |
| `J.remove(x)` | Takes a static mesh, `{m,c}` (what `L.box` returns), a collider, an enemy or an Object3D out of this build. Statics can only be removed in `setup` (before merging). |
| `J.removeIn(x0,y0,z0,x1,y1,z1)` | Removes every static whose centre, and every collider whose centre, is inside the box. In `setup` only. Returns the number of statics removed. |
| `J.spawn(x,y,z,face)` | Moves the job's start. |

Because a level is built per job, you can also simply not build something: `if(L.jobN===2){...}` in your def.

### 3.5 Hooks and state

| | |
|---|---|
| `J.onStart(fn(J,L))` | Every attempt, after the resets and `J.off` functions. |
| `J.tick(fn(dt,J,L))` | Every frame while the attempt runs. |
| `J.onWin(fn(J,L))` | When the goals are all met, before the ending. |
| `J.n`, `J.key`, `J.name`, `J.brief` | |
| `J.st` | `'run'`, `'won'`, `'failed'` or `'restart'`. |
| `J.t` | Seconds into this attempt. |
| `J.left()` | Seconds left on the timer, or null. |
| `J.done` | Saved done flag. |
| `J.ok()` | All goals met. |
| `J.win()` | Force the goals met (for your own end conditions). |
| `J.goals`, `J.cons` | The goal and rule objects. |
| `L.jobN`, `L.JB` | In level code: which job this build is, and its `J` (null for job 1). |

### 3.6 Pickups in a return job

- Job 1's sheckels, Js and specials are in every job's build. Anything already taken stays taken, and anything not yet taken can be taken in any job; it counts toward job 1's totals.
- `L.sheckel` / `L.jt` / `L.special` called **inside `setup`** make the job's own pickups, saved as `bl:<key>:j<n>:s1`, `...:j1`, `...:x1`. They do not count in the level's HUD totals (sheckels 14/40).
- Job items (`J.collect`) are `bl:<key>:j<n>:i1`... (or `...:<key>1` with `{key}`), saved when the job is done (or at pickup with `keep:true`).
- **Never create pickups in `onEnter`, `tick` or `onStart`.**

## 4. Saves

| Id / field | Meaning |
|---|---|
| `bl:<key>:job<n>` in `ext.blv.got` | Return job `n` done. |
| Job 1 done | The old `JOBS` done flag, unchanged. A 36.4 save with the level done shows job 1 done. |
| `ext.blv.jt` | `{key: number of jobs}`, written at every build, so the pause board and phone can show `2/4` before the level has been built this session. An old save has none: until the player goes back down that cellar door, the board and phone show nothing extra. |
| `bl:<key>:j<n>:<item>` | A job's own pickups and items (above). |
| `bl:<key>:j<n>:<name>` | `J.flag`, and `L.flag` names you `J.unflag`. |

Keep the order of `L.job` setups and the pickups they create stable after release, just as for job 1.

## 5. Endings

`goal` says **when** the job ends:

| goal | When it ends |
|---|---|
| `'now'` (default) | As soon as every goal is met, where he stands: straight to the PAYDAY card, then the crew comes down. |
| `'drain'` | The goals make the drain ready (it glows). The drain finishes it with the usual flow. A timer keeps running until the drain. A job with no goals at all ends at the drain when the level's own `ready` (or every arena cleared) says so. Use this for boss rematches: `J.defeat(boss)` + `goal:'drain'`. |
| `'payday'` | The lighter payday: the card (job pay, sheckels, rows, total), the client's `end.line`, then a fade back upstairs. No crew. |

`end` says **how** it ends (for `'now'` and `'drain'`):

| Key | |
|---|---|
| `scene` | `'short'` (default for return jobs): payday, "See it and send it!", one rit (Brick lights, hits, an after line, sends to Zeke), Brick calls Zeke a J, June's write-up. A number: that canon `SD.sesh` scene in full (JOBS.md: 7 hall, 9 mort, 1 gas, 0 dome). `'none'`: no sesh, straight from the shout to the J call. |
| `line` | The client's line on the payday (said by the job's client). |
| `wu:{subject,line}` | June's write-up. The subject defaults to the job's name; the line defaults to the level's. |
| `place` | The PAYDAY title (default `<job title> · <job name>`). |
| `replay` | Pay factor for a replay (0.5). |
| `seshMax` | Hard stop for a full scene (15 s). |

`J.end({...})` sets the same keys from inside `setup`.

## 6. Test hooks

| Hook | |
|---|---|
| `__bww.BLV.job('hall',3)` | Builds (or rebuilds) hall for job 3 and goes in at its spawn. |
| `__bww.BLV.jobNow()` | Completes the current job: forces the goals and runs its ending (for `'drain'` jobs, from the drain). In job 1 it is `finishNow()`. |
| `__bww.BLV.info().job` | `{n,name,st,done,of,goal,pay,left,fails,goals:[hud text],ok}`; for job 1, `{n:1,name,done,of}`. |
| `__bww.BLV.jobs('hall')` | The board's list: `[{n,name,brief,pay}]`. |
| `__bww.BLV.jobDone('hall',3)` | Saved done flag. |
| `__bww.BLV.board(J)` / `.boardPick(i)` / `.boardClose()` / `.boardOn` | The job board. |
| `__bww.BLV.cur.JB` | The live `J`. |

`BLV.warp(key,...)` goes into whichever job the level is currently built for.

## 7. The camera fade: what builders need to know

- In a level room, walls, boxes and decor between the camera and Brick are cut away in a dithered capsule; the camera no longer pulls in for them. It still pulls in where it would end up outside every `L.room`/`L.corridor`/`L.zone` (the void) or inside a collider. **So: give every playable space a zone.** An area with no zone falls back to the old raycast pull-in.
- **What fades:** everything under the level root when the build ends, merged or not: statics, movers, fallers, gates, switches, signs, your `L.dyn` meshes.
- **What never fades:** enemies, sheckels, Js, specials, `J.collect` items, sludge and water surfaces, transparent no-depth-write meshes (light beams), anything below Brick's feet, and the ground within 1.8 m of him below knee height.
- **Opt out:** `mesh.userData.noFade=1` (or on a group), or push it to `L.noFade` before the build ends.
- **Opt in later:** a mesh you create after the build (in `onEnter` or a `tick`) is not patched. Call `L.fade(obj)` once on it.
- **Shared materials:** the fade is applied to the material itself. A level material that is also used by a pickup, or by the town, is copied first, so the pickup and the town never fade. If you change a material's colour or opacity at run time, change the one on the mesh (`mesh.material`), which is the same object unless it was shared with one of those.
- Custom `ShaderMaterial`s are skipped. A material with its own `onBeforeCompile` keeps it; the fade is chained after it.
- No draw calls are added.

## 8. Gotchas

1. **`setup` runs at build time, not each attempt.** Per-attempt state goes in `J.onStart`, `L.onReset` or `L.onEnter`.
2. **Keep the drain.** The ending's first beat uses `L.drainO`, even for `'now'` jobs.
3. **Floor triggers.** `L.trigger` still needs Brick strictly above its bottom (MERGE-NOTES). Use `J.reach` for goals.
4. **A `'now'` job with no goals** becomes a `'drain'` job, so it cannot end on its own the moment it starts.
5. **Spawn on solid ground,** away from the cellar ladder's E prompt (1.9 m), unless you want "Back upstairs" there.
6. **Fail lines.** `J.timer`/`J.noHit` take `line` and `who`. JOBS.md has canon fail lines for most jobs; flag invented ones as **mine**.
7. **Job titles** are shown in capitals on the board, the HUD and the payday. Keep them under about 40 characters.
8. **The job HUD sits at 158 px from the top**, under the level chips (City Hall's election chip, Spin City's cycle and noise lines, the Dome's boss bar all live at 104 to 155 px). Keep new level chips in that band, or the two overlap.
9. **No-hit jobs and the start.** Every attempt starts with two seconds in which Brick cannot be hurt. If an enemy patrols the spawn, Brick still has to move off it; put a `J.noHit` job's `spawn` somewhere quiet. A hit that Gary's can takes is not a hit.
10. **Endings away from the drain** (`goal:'now'`, a job that ends at a desk or a door): the crew scene happens where Brick stands. Its camera uses the same fade rules as play (job 1's ending camera is unchanged), so the spot needs a zone round it. Check the ending once with `__bww.BLV.jobNow()` standing there.

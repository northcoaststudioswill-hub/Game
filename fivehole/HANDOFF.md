# FIVE HOLE — handoff for the next agent

You are picking up FIVE HOLE at **v0.84.0**. Read this first, then `README.md` (what each version added, newest first) and `LORE.md` (every name, line and item in the game). This file is about how to work on it.

## What it is

Arcade 3-on-3 hockey by North Coast Studios. It is set in the Pocket Lantern / Mistake Bay universe and runs on the Rootdeep 64 WebGL engine. It is a single self-contained `index.html`: no network, no libraries, no assets outside the file.

What's in the game:
- **On the ice:**
  - 3-on-3 and 1-on-1 games, a ladder, the Cup, a shootout, and online games between two players (the Link).
  - Fights, and a skill stick modelled on NHL 14's controls.
  - Merv's drills and STICK SCHOOL, the tutorial.
- **The pond hub:** walk off the ice onto the Shore, a cabin called the crib, a store, a bench and townspeople.
- **On the Shore:** odd jobs, snowball fights, ice fishing and gifts.

The player plays on an **iPhone** (touch, big-button phone layout) and on a **desktop PC with an Xbox pad**. Every change has to work on both.

## Where things are

- **The game:** `Game/fivehole/`. The root of the repo (`Game/`) also holds the older Pocket Lantern console and other projects. The root `README.md` has a note from the owner saying not to trust it for decisions. Work in `fivehole/`.
- **Branch:** `claude/clever-cannon-txl7q3`. All FIVE HOLE work is here. Don't open PRs unless asked.
- **Live build:** a public Claude artifact titled "FIVE HOLE", made from `fivehole/index.html`. The owner says when to publish ("artifact" / "push it"). Don't publish otherwise. A new session needs the owner to point it at the artifact; this repo doesn't hold its id.

```
fivehole/
  build.py        concatenates src/*.js into shell.html -> index.html (the order is fixed in build.py)
  index.html      the built game; commit it with every change
  src/            the source (see the map below)
  tools/probes/   Playwright test scripts (see Testing)
  README.md       per-version changelog, newest first
  LORE.md         names, lines, places, references
  thumb.png       artifact thumbnail (tools/probes/th.js regenerates it)
```

### Source map (`src/`, in build order)

| file | what lives there |
|---|---|
| engine.js | Rootdeep 64 renderer: GL setup, `setCam`, `draw`, shadows, reflections, fog. Shared with the fighter; leave alone unless needed. |
| roster.js | the cast (`CHX`), looks and lines, shared with the fighter |
| core.js | `VERSION`, save (`S`, localStorage key `fivehole_v1`), sound, **input** (`pollInput`: keys, touch, gamepad, `IN.dev` last device, `PAD()` / `KP(keyText,padText)` for device-aware text) |
| models.js | meshes, the skater rig, animation springs, `ov()` pose blending, `ss()` smoothstep, `armIK` |
| rink.js | data tables (sticks, `CELLYS`, boosts, `ACH` trophies), rink dimensions (`RX,RZ,GX,BLX,EFX`), venues, **`hockeyPose` / `goaliePose` / `stickPlan` / `drawSkater`** (all skater animation) |
| world.js | sky and surroundings |
| sim.js | the game on the ice: phases, physics, checks, goalies, scoring, **AI** (`aiStep`, `supportSpot`), camera, `skF()` (what each skater hands the renderer) |
| stick.js | the skill stick: two-stick, buttons and phone schemes, NHL 14 pad layout (`IN.px`) |
| moves.js | dekes and moves, the moves list (`movesMenu`) |
| ui.js | menus, HUD, title, hub (`hubStep`, `drawHub`), shop, faceoff text |
| shore.js | the Shore: walking, gates, the crib, NPCs, emotes |
| bank.js | odd jobs, snowballs, snowball fights (`SBF`), ice fishing (`FSH`), gifts |
| scrap.js | fights, the Cup, completion % |
| loop.js | game setup flow, coach hints |
| drills.js | Merv's drills |
| school.js | STICK SCHOOL lessons |
| smarts.js | RINK SMARTS badges, replays |
| net.js | the Link: online lobby and host/guest games over artifact room presence |
| main.js | boot, frame loop, `window.__fh` test hooks |

## Build and check

```
cd fivehole
python3 build.py                       # writes index.html
cd src && for f in *.js; do node -e "new Function(require('fs').readFileSync('$f','utf8'))" || echo BAD $f; done
```

Gotchas:
- All files share one global scope once concatenated. A new top-level `const` can collide with an engine name. This already happened: `FS` is a shader in engine.js, which is why fishing is `FSH`.
- `BTN` is a game global. Don't reuse the name in probes.
- Bump `VERSION` in core.js and add a README section for each release.

## Testing

Chromium and Playwright are preinstalled in the cloud container. Use `require('playwright')` and launch with `--use-gl=swiftshader --enable-unsafe-swiftshader`. All the probes live in `tools/probes/`. Each one loads `../../index.html` and writes images to `tools/probes/out/` (gitignored). Run them from anywhere, e.g. `node fivehole/tools/probes/x14.js`.

**Test hooks.** They exist only when `navigator.webdriver` is set, i.e. under Playwright. They hang off `window.__fh`:
- **State:** `S`, `GM`, `SCR`, `MENUS`, `IN`, `KEYS`, `CHX`, `TOAST`.
- **Control:** `step(n,dt)`, `start(o)`, `hub()`, `pick(id)`, `auto()` (computer takes over your skater), `state()`.

The usual way to start a game:

```js
await p.evaluate(()=>{while(__fh.MENUS.length)__fh.MENUS.pop();__fh.pick('will');__fh.S.set.ctl=0;closeAll();
  startGame({mode:'s3',tier:0,mates:['erin','june'],bet:0,boost:-1})});
await p.waitForFunction(()=>GM.phase==='live');
```

**Faking an Xbox pad.** Override `navigator.getGamepads` in `addInitScript`, as x14.js / xui.js / xhub.js do. Standard button indices: 0 A, 1 B, 2 X, 3 Y, 4 LB, 5 RB, 6 LT, 7 RT, 8 Back, 9 Start, 10 LS, 11 RS, 12–15 D-pad. Axes: [lx, ly, rx, ry].

**Faking phone touch.** Use the CDP `Input.dispatchTouchEvent` on an emulated iPhone 13 (ph*.js).

**Probes worth knowing:**

| probe | checks |
|---|---|
| `arm1.js`, `arm2.js` | arms in the body: counts over a game, and a controlled set of poses photographed old vs new (`GAME=` an older build, `TAG=old`) |
| `hub1.js` | the hub: through the gates off line, menu jumps, buying a snack and it being eaten next game |
| `dr1.js` | the closet (`node dr1.js will`): buys a toque and skates through the store's rows, cycles the TOQUE slot, pictures in the closet and in the hub |
| `dr2.js` | the closet camera on a desktop, a landscape phone and a portrait phone: is your skater beside the menu? |
| `dr3.js` | buys the SNOWMOBILE and the POSTER, checks +2 STAMINA, walks into the snowmobile, pictures inside and from the bank |
| `dr5.js` | try-on and two-tap buying on a phone: the first tap only selects and tries on, the second buys; closeAll clears SHOW |
| `dr6.js` | Edric's deal: 30% off, SOLD once bought, kept across a reload, a new unowned one the next day |
| `dr7.js` | lore sweaters: trophy-locked rows, trying one on, three in the closet, one in a real game; the a25-a29/b25-b29 trophy split on an old save |
| `soak.js` | the freeze hunt (`node soak.js [sec] [scenario]`): every mode, drill, Stick School, the Cup and the hub, random input, step and draw in a try; prints every exception with where it came from |
| `dr8.js` | saved looks (save, change, wear), and the loop surviving a draw that throws |
| `mfz.js` | menu fuzz: every station and bank spot, random rows, rich and broke saves |
| `tfz.js` | touch fuzz on an iPhone: random multi-finger gestures through the real frame loop; reads the hiccup log |
| `dr9.js` | team sweaters: who wears what in a 3 on 3 (yours, theirs, none, off) |
| `bd1.js` | body shape: the skater in the game camera and side-on while skating (`TAG=before/after` names the files) |
| `fo1.js` | faceoffs: film strip of the drop (`out/fo_<TAG>_n.png`) and N draws pulled at the landing: how many won, what was called |
| `lf1.js` | lifted shots: height at the goal line with the stick toward the net, neutral, away; fails if high isn't high or low isn't low |
| `fr1.js` | fresh save, first five minutes: quick key taps land (title → who → roster → FIRST TIME → a live game), the skate hint clears after skating, the YOUR NAME box sits inside the panel on iPhone and the name sticks |
| `ps1.js` | penalty shots: from behind on a breakaway gives one (picture), it plays to a goal or a faceoff, none in RUCKUS, how often in 6 minutes AI v AI |
| `hf1.js` | half-ice 1 on 1 (`node hf1.js p1` or `l1`): pictures, then 5 sim minutes AI v AI; counts flips, goals by the uncleared side (must be 0), skaters past the cones |
| `dh2.js` | every NHL 14 right-stick stroke on a phone with real touches: shot kind and puck speed, fake, toe drag, deke, hold + let go, dangle |
| `dh1.js` | phone right stick: a quick tap to a side vs a hold and let go, frame by frame |
| `hl2.js` | Marcus's hill loop (phases, air) and Mort's flood (cuts before and after), with pictures |
| `hl1.js`, `hv1.js` | the hub's hill (pictures, straight and steered runs, pay) and crossbar (five shots at set charges, HUD); `hv1.js` takes wide hub pictures from cameras given as args |
| `an3.js`, `an4.js` | hit variety: fall and stagger pictures; spin-off / pin counts, pin and goalie flash/post pictures |
| `an1.js`, `an2.js` | gaits and reactions: posed pictures (camera set by `__ca/__cd/__ch/__cy`), and counts over a game |
| `fe1.js` | feel: vibrate (stubbed) and the iPhone switch path, from real hits, boards and goals; FEEL off |
| `pc1.js` | the Pond Classic: entry, bracket, the real game, results to the title, a loss, walking out, pictures of the menu and board |
| `ln1.js`, `ln2.js` | line changes: counts over a game (stoppage / on the fly, fatigue, box score), and pictures of a change at the gate |
| `ai11.js`, `ai12.js` | AI new moves: counts over a game (vision episodes, open-ups, toes, doubles), and set scenes for vision and the double |
| `ai10.js` | AI gap control: share of rush frames the defender gaps, facing, distance, pivots (`GAME=` an older build to compare) |
| `ai9.js` | AI carriers protecting the puck: share of carrying time, and of time with a chaser behind |
| `tc1.js` | phone skill stick with real multi-touch (iPhone 13, both ways round): layout, snap, toe and double toe, DEKE tap, vision then OPEN UP, STANCE, flick check |
| `sk3.js` | v0.34 numbers: weight in starts, strafe speeds and flips, pivots through the pad, stops, toe drags, braced hits |
| `sk1.js`, `sk2.js` | skating film strips through the pad (`VIEW` = side, rear or top), and an auto game counting pivots/stops |
| `x14.js` | every NHL 14 pad input in a match, fights included |
| `xui.js`, `xhub.js` | desktop + Xbox pad: title, menus, hub, stations, fishing, snowballs, talk, pause; asserts no keyboard words on pad screens |
| `ph1.js` … `ph9.js` | iPhone touch controls, portrait and landscape |
| `g2.js` | gameplay meter: goals, shots, passes per minute, possession |
| `g3.js` + `plot.py` | team shape heatmap (`out/shape.png`) |
| `an1.js` | close-up stills of the v0.32 animations (contact sheet: stitch `out/an_*.png`) |
| `an4.js` | auto-played game counting checks, hip checks, save reactions, cellys |
| `j1.js`, `j3.js` | odd jobs, snowball fights, fishing, gifts |
| `t1`…`t12` | broad flow runs: they print state/results, not "no errors"; read them for crashes |

**Regression set used for each release** (each should end with `no errors`, except the t-series):

```
cd fivehole/tools/probes
for s in t1 t3 t4 t7 t8 t9b t10 t11 t12 d3 m1 m3 m8 v1 v2 v5 v6 k1 k2 a1 r1 p1 h1 h3 f3 g1 mb1 mb2 pr1 n2 s1 s2 v20 v21 v22 v23 v24 x14 j1 j3 xui xhub; do
  echo "== $s"; timeout 240 node $s.js 2>&1 | tail -4; done > out/reg.txt
grep -c "no errors" out/reg.txt     # 33 of 42 at v0.32.0 (the 0.33 run adds sk1 + sk2); the other 9 are the t-series
```

The full run takes about 15–20 minutes under swiftshader. Run it in the background.

**Honesty rule the owner cares about:** everything so far has been checked only in the test rig: headless Chromium, a faked pad and emulated touch. Say so when you report. Nothing has been tried on the real iPhone or a real Xbox pad by an agent.

## Conventions

- **Commits:** a short subject (`vX.Y.Z: what changed`) and a plain body. Commit the rebuilt `index.html` with the source. No model names in repo content.
- **Copy:** UI text is UPPER CASE, short and dry. New text must work for keys, pad and touch:
  - use `KP('KEY TEXT','PAD TEXT')` for keys vs pad;
  - check `IN.touch` for the phone.
- **Originality:** don't recreate a commercial game's names, characters, art or levels. The NHL 14 control layout is modelled on the manual's controls, and that's fine. Celebrations are generic, not copies of a real player's.
- **Canon:** keep cast names and lore consistent with LORE.md, and add new names and lines there.
- **Privacy:** keep the owner's personal details out of the repo, commits and the public artifact.

## State at v0.46.0

**Recent releases**
- **0.28:** a bigger rink; big-button phone controls.
- **0.29:** odd jobs and snowballs.
- **0.30:** snowball fights, ice fishing, gifts.
- **0.31:** computer teammates and opponents play with proper team shape on the bigger rink.
- **0.31.1:** every screen follows the last device used, so an Xbox pad shows pad buttons throughout.
- **0.32:** more hockey animations:
  - protecting the puck, timed body checks and hip checks;
  - a stick tap calling for the puck, and the shooter reacting to a save;
  - cushioning a pass, three goal-against reactions, goalie habits with the puck far away;
  - three new celebrations.
- **0.33:** real skating (toe-out pushes, V-starts, backward C-cuts and crossovers, two kinds of stop, sideways shuffle, mohawk and open-up pivots) and longer arms and legs. Limb length is `LEGK` / `ARMK` in `src/models.js`. `THIGH`, `SHIN`, `HIPUP` and `SITUP` follow from them, so anything that places a hand, a stick or a seat height should use those, not hard-coded numbers.
- **0.34:** skating with weight (`legK` in `sim.js`: mass and stamina scale acceleration and turning), the LT strafe with per-axis momentum, pivots into and out of it (`pivot`), a short stop, toe drags and other moves wrong-footing the defender (`beatGuess`), the double toe drag, bracing in collisions (`brace`) and contact friction.
- **0.35:** wide gates (`GATES`, `GHW` in `shore.js`; `gateFunnel` steers you into them), arches, THE SHACK (`SNACK`, `S.pocket`, eaten in `startGame`), more lamps, ON THE BANK in the hub menu (`goSpot`).
- **0.46.3:** the quarter circle (a side, then `U`) in the stick-alone branch of `stickGesture` sets `I.qc` (charge .42–.85 from `RSG.hs`, the time at the side) with `I.wrist`; `stepSkater` shoots it with `I.qc` and accuracy, `shoot` names it WRIST. Probe `dh2.js` runs every right-stick stroke on a phone.
- **0.47:** half ice for MODES `p1`/`l1` (`half:1`). `startMatch` keeps one goalie and sets `GM.half`, `GM.hoff` (the team with possession that may score), `GM.hck` (the team checking it at the top), `GM.tib`. `tdir` returns 1 for `hoff` and -1 for the other side, so the AI attacks the one net or takes it back. `halfFlip(t)` switches possession and moves the goalie; `halfSpots` (end of `faceoffSpots`) places the check; `halfStep` (in `matchStep`) flips when a non-`hoff` carrier passes `BLX-2`; `goal()` calls `halfNoGoal` for an uncleared shooter. `rinkClamp` walls off `x<r*.6`; `shoot`/`superShot`/`myDir` aim at +x; `faceoffDraw` is skipped; `halfDraw` draws the cones.
- **0.48:** DRIP has two new slots, `hat` (toques: `c`, optional stripe `c2`, pom `p`) and `boot` (skate boot colour). `kitOf` keys the cache on them, builds `K.hat` for any human-bodied skater, and colours the boot. `drawSkater` draws `M.headT0` (built once from `M.headT()`, the head without its hat: `HB(1)` in the model builder) under `K.hat`; `HAIRHEAD` lists the `HEADS` that are hair, which keep their own head under the toque. Crib: `cr_poster` (inside) and `cr_sled` (front yard, drawn outside `drawCrib`, obstacle in `cribObs`, `buff:{sta:2}`). `drawShow3D` puts the skater on the left in landscape (the menu is on the right).
- **0.49:** `tryRow()` (ui.js) returns the DRIP item under the cursor in a menu with `tryOn`; `main.js` draws `drawShow3D` while there is one, and `drawShow3D` puts it on you for that frame only. Rows with `peek` take two taps on touch (the `hit` handler selects first). `closeAll` now pops each menu through its `onClose`. `storeDeal()` keeps `S.deal={k:dayKey,id}`; `storeMenu` builds rows with `crow`/`drow` and prices the deal at 70%.
- **0.50:** DRIP slot `sweater` (`c`, stripes `s`/`s2`, crest `k`/`k2`, number colour `nc`). `kitOf` builds `K.sw` (body, drawn on the chest after the number), `K.ua`/`K.fa` (sleeves; `drawSkater` swaps them in for `M.uarm`/`M.farm` in both the IK and FK arm paths) for human-bodied skaters without a dress. DRIP rows can carry `say` (tag line) and `need` (a trophy id) with `needT`; need-locked rows are left out of Edric's deal. Trophies: the bank's are `b25`-`b29`; `achFix()` (core.js, from `loadSave` and `checkAch`) migrates once (`S.achv=2`).
- **0.51:** `frame()` asks for the next frame first, then steps and draws inside try/catch; `hiccup(e,where)` logs to `S.errs` (last 6, deduped with a count), toasts once, and after 40 in 2 s leaves the game for the hub. `error`/`unhandledrejection` go to it too. `webglcontextlost` sets `GLLOST` (save, draw a card) and `webglcontextrestored` or coming back visible with a lost context reloads. OPTIONS has HICCUPS. Closet LOOKS: `S.looks` (3), `LOOKSL` slots + `num`.
- **0.52:** `teamSw(f)` picks a skater's team sweater (team games only, `S.set.tsw`), `kitF(f)` = `kitOf(f.ch,teamSw(f))`, and every kit draw goes through `kitF`. `kitOf` takes the team sweater for skaters who aren't you (cache key `|tw<id>`). `swBuild` makes the sweater (a cylinder body for `L.dress`), and dress skaters get it with a number.
- **0.56:** (the idea cards) goalie reactions `snag`/`blkr`/`bar` at the end of `goaliePose`; `playMark(k,who)` keeps a notebook (`G.marks`) and feeds the reel. Tie-up: `faceoffDraw` with no winner sets `G.tie`, `tieStep` (stick.js) counts presses. Wrap: `shoot()` checks `p.behindT`. Skate-to-stick: `take()` sets `p.kickT`, carry spring pulls to the skate for .32 s, `kickA` pose. Stick lift: `doPoke` checks behind the carrier first (`p.liftP`, `lifted` reaction). Falls: the `down` branch of `stepSkater` (belly slide, legs + turbo speed `p.t`, trips on `tripT`). Rebounds: save branch odds `+.16 high +.14 hard`; `crashOn(p,d)` for the AI loose-puck branch. Block: `dropBlock(p)`, `p.blkH`, held by `I.blkHold` or AI `p.blkUntil`, a fake sets `p.blkBit`. Tips: `tipSet(p)`, `pk.tip=2` is a deliberate one. Goal cam: `G_cam(pk)` sets `G.gcam` + slow, the push-in is at the end of `matchCam`. Ice: `G.wear`, `iceRough()` (venue base + wear) scales loose-puck friction and the turbo bobble; `floodMaybe` at `afterGoal` holds the faceoff (`G.pt=-FLOODT`) while `floodStep` wipes the cuts. Reel: `reelGrab`/`reelTick` keep the top 3 clips (`G.reel`, 150 recorder frames each); at the final horn `reelStart` plays them through `G.rp` with `R.reel`, and `rpEnd` steps to the next. Skills: drills `hard`, `corn`, `lap` (`D.skills`, marks `SKW`, gates `LAPG`), trophy `a40` on `S.life.skillsGold`. Probe: `tools/probes/v56.js` (one check per card).
- **0.57:** (moves for the new bodies) `hockeyPose` cases `deke`/`toe`/`btl`/`spin` rewritten; a carry stance block after the switch (`CARRY` states, shoulders follow the blade's local x). `drawSkater` grip: the top hand sits at `gT` along the shaft, clamped by the shoulder-to-heel distance, so a crouch slides the hands down instead of pushing the arm up. Rink `RX=202,RZ=108`; body separation 9.4 (sim.js). `HEADK=.72`. Hub camera in `camStep` (`if(hub&&me)`): eases `C.yaw` to the velocity heading, weighted off when skating at the camera; `IN.rx` orbits when not carrying (`C.man` holds off the follow 1.4 s); `stickGesture` returns early on the hub without the puck. Probes: `mv1.js` (move contact sheets), `hc1.js` (hub camera).
- **0.58:** (polish) `stepSkater` holds `want=p.yaw` in `deke` and caps the turn rate at 3.5 for .4 s after (`p.dkE`). Carry stance pitch cut to `rp+.03 cx+.04`. Goalie push-out radius 11.5. `rpCam` eye fixed at `RZ+17`, height 34 (the crowd starts at `RZ+24`, the box at `RZ+9`). `body.play` is off during a replay, so the touch pad hides. `faceoffDraw` only calls the result when both centres exist.
- **0.59:** (gear, personalities, instincts) all in `src/gear.js` (built after shore.js). `S.gear` (tape, puck, steel, flex, curve, hol, edge, own), `S.pers`, `S.ins` {own, eq}; `gearS()` fills them in. `gearBuff(k)` feeds `myAttr`. Stick tape: `stickKey()` makes `st3~tp4`, `skCh` builds it lazily with `buildTaped`. `myPuck()` in `drawPuck`/`matchRefl`. Steel in `kitOf` (key + blade colour). Instincts: `INS` data (cond `c(p,X)`, bonus `b`, flags `f`: sdr/srec/sfl), `insInit` in `startMatch`, `insStep` each frame before `stepSkater` swaps the bonus onto `p.attr` (tracks `p.insB`, resets on a bench swap), events found by watching `p.stats`. `persJuice` for GLOVES OFF, `persOpen` booth line. CALLS FOR IT is in the AI pass choice. End of game: `edgeWear`, `S.wst`, HIGH ROLLER and DAY ONE. Note `PERS` (in models.js) is the cast's chatter mood; personalities are `PERSN`. Probe: `tools/probes/v59.js`.
- **0.80:** `src/keeper.js` (after hands.js): `keeperKind` picks the save, `keeperOdds` adds style and kit, `keeperReb`/`scrOn`/`keeperStep` are the scramble (`g.scr` is when it ends), `keeperPose`/`scramblePose`/`keeperIdle` are the look; new kinds go on the end of `SVK` in net.js and in `GEDGE` if a leg goes out sideways. `gkKit` is your keeper's gear. `src/drops.js`: `RARES`, `dropRoll` (from matchDone, 3-on-3 wins only), `S.dry`; `need:'drop'` means it can't be bought. `plG(p,k)` is 1 if P1 has that play-style stick or skates on; never true for the computer, P2 or online. Probe: `k80.js`.
- **0.81:** `src/career.js` (after drops.js): the built skater (`S.mp`; `mpCaps`, `mpAttr`, `creator`, `mySkater`), TAKE THE COAST (`CREWS`, `CTRICK`, `crewStep`, `crewEarn`, `S.coast`), flags, messages (`MSGS`, `S.msg`). `mpOn()` is false for roster players and old saves, which keep +3 a step in `myAttr`. A game against a crew carries `cfg.crew` (and `cfg.back` when they have come back for it). `strideLeg` in rink.js is the stride; `p.xo` in `skatePhys` is crossovers; `windFx` and `strideSnow` in sim.js. Probe `c81`.
- **0.82:** `src/party.js` (after career.js): `netHit`/`twine`/`netDraw`/`netHold`, `partyStep` (skating a goal off), `pileStep`/`pilePose`, `rpPick`/`rpRate`/`rpSeat` (replay). Left-handers: `ch.lh`; `HND(p)` turns hand space over in `carryAt`/`carryOff`, and `drawLefty` in rink.js draws the skater through an x mirror (`LFT` lists every field with a side to it: add new sided fields there; `RN.fx` flips sprites and ribbons; `_issue` swaps the culling for a mirrored matrix). `p.co` is in hand space, + is his forehand. Probe `r82`.
- **0.83:** `src/mates.js` (`mateScreen`, `screenOf`, `pk.scn`, `mateTalk`) and `src/yard.js` (after party.js). Yard things live in `CRIB` with `yard:1` and need `yd_lot`; `BYD` is where the yard is, `yardClamp` lets you in. Spots you do something at go in `HOMEX[id]={open,step,hud,quit,hold}` and run through the same `ACT` as the bag and the guitar. `S.mkt` is tonight's market, `S.juke` the records. `aSpring` steps in 1/80ths however long the frame was: keep it that way. Probe `y83`.
- **0.84:** `src/boards.js` (`G.bb` is the battle on now; `bordStart`, `bordStep`, `bordEnd('roll'|'dug'|'kick'|'loose')`, `bordHands` eats every input while you're in one, state `bord`) and `src/mastery.js` (`S.mst` XP per type, `MSTL`/`MSTG` steps, `mstBuff` in `myAttr`, `S.week`/`WEEKS`). `st.bw` is battles won. Probe `v84`.
- **0.79:** `src/hands.js` (after stars.js): new moves hang on `MV` plus `MVP` (puck path), `MSH` (body), `MVGO` (start), `MVCS`/`MVEX` (side after), `PLANT`, and `handsPose`. Add the state to `STS` in net.js at the end. `mvOwn(k)` gates them (S.mvs). `stickBend`/`drawBent`, `passPose`/`passStick` (`p.psK`). `roundNet` steers the computer round a goal. `src/duo.js` (after couch.js): `duoMenu`, `duoGo(mode,vs)`, modes `d1`/`d2`, `duoCam`, `S.duo[skater]=[p1,p2]`. In matchDone `win` is only in scope in the first block; there is a global function `win` in shore.js, so a stray read is truthy, not an error. Probes: `d79.js`, `c80.js`.
- **0.78:** `impact(t,from,pow)` runs from `knock` and `stagger`: sets `imT/imS/imF/imP` (when, side, ahead, size) for the pose in rink.js and separates the two. `p.ckT` is when a check landed; `stepSkater` stops driving him once `hitDone`. `hopY` is drawn height only. `YARD` is lost kit, drawn by `drawYard`; `p.yard` hides the real ones. `pkdT/pkdS` is being poked. Probe: `tools/probes/h78.js`.
- **0.77:** `A.pri` (this man is going) is set in the decision tick and must last until the next one; it's cleared at the top of the tick, nowhere else. `s69.js` now plays about 200 minutes in 50 seconds and fails if a loose puck is left for 4 seconds. Judge tactics on hours of stepped play, not a minute of filmed play.
- **0.76:** moves.js: `carryOff` says where the puck should be, `carryAt` walks it there at hand speed (`p.co`, reset when `pk.coO` changes); never place the carried puck any other way. `MSH`/`moveShift` move the body through a move (skipped for one-touch cuts, `p.mvFree`). `p.cs` is the side it stays on after. Poses: `mvKeys` beats in rink.js, `shotPose`; local +x is the d>0 side and that is limb 'r'. `f.edge` turns on ground contact for splayed legs and `leanX`. Puck on edge: `pk.ed` (1 up, 0 flat), `edgeUp`/`edgeStep`, not sent online. Win rates need 100+ games: at 20 games they swing by 20 points either way. Probe: `tools/probes/q76.js`.
- **0.75:** `src/stars.js` (after earn.js) pushes two `TIERS`, `VENUE`/`SKY`/`GRADE` entries and two `RANKS`. `ventNow()` is worked out from `G.t`, and is null online (the guest's clock is not the host's). `atRink(id)`, `rinkFx()`, `ventStep(dt)`. Stars are bits in `S.stars[tierId]`, paid by `starsEarn` in matchDone (s3/r3 only, no net, no couch). A seventh rink needs a `RINKSW` row and trophy numbers looked at. Probe: `tools/probes/s75.js`.
- **0.74:** `src/earn.js` (after smarts.js). Gear kinds share `S.gear` through `GKEYS`/`gearOn(k)`/`gearHas(it)`; `skateBuff` feeds `myAttr`; `kitOf` colours the boot. `HORNS` register themselves in `SFX`; `goalFx`/`trailFx` push into `GFX` (max 240), drawn by `drawGfx`. A skater's badges are `badgeAll()` = bought (`S.bd`) + `perkLv` + `badgeLegend`, so `bl()` can reach 7: clamp where that matters. `earnCheck()` (career, collection) is appended to `checkAch()`; its entries have no `id`. `collPct` must not count titles (two titles depend on it). The Road takes any gear kind by its key, or `st` for a stick; `needT:'THE ROAD, STEP n'` is checked by the probe. Probe: `tools/probes/g74.js`.
- **0.73:** `src/road.js` (after gear.js): data for the Road (`ROAD`, `roadAt`, `S.road.at` = steps handed over), new `CELLYS` (index 8+ drawn by `cellyPose`), `EMOTES` (`emotePose2`, tried first by `emotePose`), `SETS`, `TITLES`, crib items. Owning: `S.emo`, `S.title`, `S.home`. `homeBuff(k)` feeds `myAttr`. Activities: `ACT` (`homeOpen`/`homeStop`, `actStep` from shoreStep, `actHud`), drawn by `homeDraw`/`homeFar`, solid through `homeObs`. Poses: `rp` pitches about the skates, so a body lying down needs `ry` near 0, sitting on the ice about -4.75 (units are scaled by LEGK). Menu previews: `SHOW.anim={st,em,celly}` and `SHOW.drip`. Celly ids travel online by index: only append. Probe: `tools/probes/e73.js`.
- **0.72:** input edges. `pollInput` runs once per drawn frame, `step(DT)` at a fixed 60: `edgeAdd` (end of `pollInput`) latches presses, releases, menu repeats and pad `Pr`/`Rel` edges in `IN.pend`; `edgeTake` (main.js, before each step, for P1 and each couch player's own IN) hands them to exactly one step and holds them through a hit freeze. Read edges only inside a step. Probe: `tools/probes/i72.js`.
- **0.71:** `bubble()` places speech bubbles (`BUBS` holds what's placed this frame, banners included). `tagLow` only collects into `LOWT`; `lowFlush` (after the names loop) sorts by priority and declutters. `fitText` takes an outline arg (`null` for none: always use it for dark text on light). `SEETHRU` in engine.js makes solid draws translucent, set per body by `ghostOf` (follow camera, live and goal only). `mug()` framing adds `HIPUP`: any change to leg length has to reach it. All src files share one scope, so check the joined script (`node --check` on the built script), not only file by file.
- **0.70:** AI tactics in `aiStep`: `manMark` (the two off-puck defenders, called before the old slot spots), angling and the odd-man read (`A.odd`) in the presser branch, the regroup pass (`A.rg`, to a mate inside the zone) and a lower no-lane shot chance in team games. Offside discipline for mates is `BLX-5` when their side has it, `BLX-12` otherwise; the carrier holds at `BLX-22` only for a mate more than 2.5 inside. Balance is fragile here: before changing any of it run an all-computer game and compare shots a minute and attacking-zone time (the sampler is in `tools/probes/t70.js`; v0.69 alone measured 2.2 shots a minute).
- **0.69:** AI spacing in `aiStep`. `A.pri` marks the one skater per side who is going (loose-puck chaser, presser, pass receiver, net crasher; the carrier counts too); `goSecond(first,p,tgt)` decides whether the second-nearest joins (only for a person who isn't going). Just before the onside clamp, a non-`pri` skater's target is pushed out of 22 to 26 of the puck and 24 of each teammate (and 22 of an earlier-index mate's own spot). To measure bunching use the scratch-style sampler in `tools/probes/s69.js`.
- **0.68:** `p.tbK` eases the turbo speed multiplier. Fights: `FSC`/`FMIN` in `fightPlace` (scrap.js) scale and floor the drawn gap; the fight's own distances (`u`, `FMV.r`) are untouched. `foCam` wraps `setCam` inside `matchCam` for the overhead faceoff. Offside: `offsOn`, `offsideStep` (after `stepPuck`), `GM.fox/foz` and `faceoffSpots(first,fx,fz)` for a faceoff off centre; the computer's line discipline is one clamp just before steering in `aiStep`, one in `supportSpot`, and a pass filter. `S.set.offs===0` is off. Clarity: `sideCol3`/`sideRing` (sim.js), `tagLow` and the names block in ui.js. Probe: `tools/probes/v68.js`.
- **0.67:** `skF` adds `tired` (from stamina under 38), `stopd` (phase not live) and `wall` (`wallK`: speed into the nearest wall, signed by which shoulder faces it). In `hockeyPose`: the rhythm glide sits beside the coast glide at the end of the forward-stride branch; the tired and brace poses are just before the goalie return. Lean from the chest (`cx`), not the root (`rp`), or the whole body tips like a plank. Probe: `tools/probes/r67.js`.
- **0.66:** `brush(a,b,...)` in the pair loop (sim.js): sets `p.brK`/`p.brS` (how close, which side; reset each frame) and eases two `skate`-state skaters apart toward 12 while live (not in a tie-up, faceoff wait or fight). `skF.br` carries it; `hockeyPose` smooths it in `Sx.br` and leans/turns with `BRL`/`BRC`. Local only. Probe: `tools/probes/b66.js`.
- **0.65:** contact. Pair separation in the main loop is 13.5 when either skater is `down` (eased in), 9.4 otherwise. The trip-over-a-fallen-skater check (in the `down` branch of `stepSkater`) is at 14.3, needs closing speed, and skips `p.hitBy` for 1.6 s; keep it just above the separation radius or it can never fire. `doCheck` scales the hitter's velocity by .4 on a knock. `rinkClamp` radius for a `down` skater grows to 11.5 and eases back through `p.wr`. Probe: `tools/probes/h65.js`.
- **0.64:** stick drawing in `drawSkater`: `cut`/`zs` trim the drawn stick so it starts a knob above the top hand (the planned butt `K` can be well past the hand when crouched). `GRIP` is the belt on the off side. The carrier's stick XRAY alpha is .1 (it draws over the carrier's own body too). `carryOff` default is `[8.2,CL,0]`. `skF.rcv` also fires for a slow loose puck within 20. `puckWob` tilts an airborne puck. Probe: `tools/probes/m64.js`; filming rigs like the one used live only in scratch (fake pad + `matchCam` override + `clock.runFor`).
- **0.63:** (skater types) in rink.js next to `STYLES` (now 8): `TYCAST` (cast id to type, by hand), `typeOf(ch)`, `TYAN` (look per type), `skStyle(ch)` (type look plus a per-id hash nudge, cached on the ch), `TYAI`/`tyAI(p)` (computer tendencies: `sh ps dk ht`, used at four spots in `aiStep`). The look is applied in the forward-stride branch of `hockeyPose` and as a phase-rate tweak in `drawSkater`. A new cast member needs a `TYCAST` entry (or `type:` on the ch) or falls back to a guess from attributes. Probe: `tools/probes/ty63.js`.
- **0.62:** `STKZ` in rink.js stretches the drawn stick (model shaft is 13.2, the held length is `13.2+HIPUP`); without it the blade is drawn short of `stickPlan`'s blade point. Base skating pose in `hockeyPose`: lean is mostly `cx` (chest), little `rp` (root pitch tips the legs back too); knee is `h*1.72`.
- **0.61:** (goalie and contact animation) `gkF` gains `vh` (`gkVH`: which post to seal). In `goaliePose` (rink.js): the slide (`Sx.gsl`, from `gv` and `near`), the seal (`Sx.gvh`), the one-knee recovery (`Sx.grT`), `grx:'bump'`. `creaseBump` in the goalie push-out loop (closing speed over 70, 2 s cooldown, off in shootouts and drills). `p.shv` set at check start under speed 30, pose in `case'check'`. Local only, not synced online. Probe: `tools/probes/g61.js` (set `OUT` for the pictures).
- **0.60:** (the couch, local multiplayer) in `src/couch.js` (built just before main.js). Each couch player's spec has `human:'local', lp:1..3`; `p.lp` marks them, and only the spec with no `lp` sets `GM.you`. `GM.couch=[{i,dev,col,lp,st}]`, `dev` is `'kb'` or a pad index. Input is per player by swapping the *contents* of the const globals (IN, RSG, OTD, RMV, BMV, PSS, and KEYS for pad players) with a saved copy: `couchPoll` (after P1's `pollInput` in main.js) polls each player's device into their copy with `DEVF`=their device filter; `couchInput`/`asMe(p,f)` swap it in around `localInput` (sim.js player loop, scrap.js fights). `pollInput` reads only `DEVF||devP1()`: P1 gets every device nobody claimed. `COUCHP` stands in for `GM.you` in pollInput's fight check. With the couch on: `camMode()` is 0, `lineOn()` is off, P1-only `life()` credits check `!p.lp`, taped sticks and instincts are P1's only. Probe: `tools/probes/c60.js` (two fake pads).
- **0.55:** body: `models.js` constants `SLIM .8, SLIMZ .86, LIMBT .8, LEGK 1.72, ARMK 1.5`, new `TY` (chest drawn taller; shoulders at `SHY`, neck at `NECK`) and `HEADK` (head and face scaled together); `SKS` .9 (was .8), goalie scale `min(1,SKALE)` so keepers didn't grow. Faceoff: `SPOTS[0]` 15 out; in the faceoff phase the puck is scripted (hangs at 14, falls from 1.2 s, lands at 1.5 s); at landing `G.foD` is stamped and `G.foW` opens a 0.3 s window (no pick-ups, presses still set `drawAt`) that ends early once the local centre has pulled; `faceoffDraw` scores `1.25-|drawAt-foD|*1.6`, earlier than 0.3 s is TOO EARLY; the winner's mate is picked by the winner's `in.mx/mz`. `drawPuck` draws the closing ring. Shots: `shoot()` picks a target height `th` (human: `in.mx` toward the net > .45 = 6.6–8.4, away = on the ice) and solves `vy` for the flight time; `pk.high` costs the keeper .08 save chance in the corners; high shots trail.
- **0.54:** key latch: keydown sets `KNEW[code]`; a keyup that arrives before the next `pollInput` goes on `KLATE` and the key is released by `keysSeen()`, which `frame()` calls right after `pollInput`. `drawMenu` moves `#nameIn` over the panel of a `nameMenu` (stage rect / `VW`); `askName`'s `done` clears those styles. `coachHint` shows a skate/turbo line until `G.skated` (seconds of stick input, halved) reaches 1.
- **0.53:** `doCheck` works out `fromBehind` (carrier on `GM.brk`, hitter behind along `tdir`, `psCan()`); a winning check from behind calls `psStart(shooter,fouler)` instead of the hit/penalty. `GM.ps={p,t,fo}`; `matchStep` runs `psStep` and holds every other skater; `psStep` ends it (save, miss, dead puck, 8 s) into a faceoff. `faceoffSpots` and `goal()` clear `GM.ps`. Booth kinds `ps`, `psin`, `pssave`.
- **0.46.2:** held stick to a side: `RSG.hs` counts the time the right stick sits out at one side (stick-alone branch of `stickGesture`); on release under 0.35 s it is the old DEKE that way, longer is `I.dkName='PULL ACROSS'` with `dkDir` the other way (the deke in `stepSkater` names it and calls `beatGuess`). `I.dkDir`/`I.dkName` are now cleared every frame with the other one-shot inputs. Probe `dh1.js` (CDP touch on iPhone 13).
- **0.46.1:** `MRC`/`mrcStep`/`drawMrc` (Marcus's loop on the hill: walk, walk2, climb, cross, wait, ride) and `MORT`/`mortStep`/`drawMort` (the flood every 150 s of hub time along `mortPath()`; `decalWipe(D,x,z,r)` zeroes the strength of decals near a point), all at the end of `bank.js`, stepped from `bankStep2`, drawn from `drawHill`. Probe `hl2.js`.
- **0.46:** the hub's hill and crossbar, both in `bank.js` (end of file). Hill: `HILL`, `hillY(z)` (the ride's height, two bumps), `hillAt(x,z)` (the mesh), `SLED`, `sledStart`/`sledPhys`/`sledClamp`/`sledEnd`; `stepSkater` calls `sledPhys` when `p.sled`, the hub clamp calls `sledClamp`; you ride as the `sit` emote, drawn with `y` and `pitch` (new `f.pitch` in `drawSkater`); the hub camera adds `me.y`. Save `S.sled` {best,k,n}. Crossbar: `XB`, `xbStart`/`xbNext`/`xbStep`/`xbRes`/`xbEnd`, `xbLift(p,chg)` called from `shoot` (in the challenge the charge sets the height), `xbRes` from the post, the new crossbar branch in the puck code and `goal()`. Save `S.xb`. Station `xbar` in `STN`, host Brick; spot `hill` in `BANKSPOT`, host Derek (also in `BANK`). Regulars stand at the boards while `XB.on` (`drawRegulars`).
- **0.45:** hit variety in `knock`/`stagger` (`t.fall` 1 back, -1 front, ±2 sideways away from the hitter, 3 knees; lateral share `lt`). Spin-off branch in `bump` (`p.soT`, `p.soD`). Board pin branch in `bump` (`st='pin'`, `pinR` 1 = pinner, in `STS` for net sync, pose `case'pin'`). Goalie `g.rx` = `flash`/`post` with `rxT`, `rxS`, drawn in `goaliePose` after `gdown` (local only).
- **0.44:** gaits in `hockeyPose` (`fk` flying, `sk` cruising, one-skate coast). Open-ice carry: `p.ohK/p.oh` in `stepSkater`, the puck offset in the carry, `one` in `stickPlan`. Reactions: `react(p,kind)` and `stickTaps` in `sim.js` (`RXD` durations), `rx/rxA` in `skF`, the overlay at the end of `hockeyPose`; the free hand is the right arm (`rs*`, `re`), so a raised arm wants little `rsz` (the shoulder flexes before it abducts).
- **0.43:** `feel(kind,strength)` in `sim.js` (`FEELK` table: edge colour, vibrate pattern, rumble). Called from `bump`, the check hit, `boardsHit`, the post and `goal`, only for you (`isMe`) except post and goals. Overlay is `#feel` in `shell.html`. `S.set.feel===0` turns it off. 70 ms throttle.
- **0.42:** the Pond Classic, in `scrap.js` after the Cup. Save is `S.pc` ({wk, T teams (0 is you), R rounds of team indexes, res results, r, out, done, live, mates}). `pcPlay` starts `startGame({pc:r, cap, foes})` and sets `GM.names`; `matchDone` calls `pcResult`; `enterHub` with `live` set is a walk-out. Bank spot `classic` and NPC `pappy` in `shore.js`, the board in the static bank mesh.
- **0.41:** `p.fat` (0–1) in `stepSkater` caps and slows stamina; `faceoffSpots` multiplies it by .7 and calls `benchStop()`. `GM.bench[t]` is the spare (built from `cfg.spares`, set in `startGame` for 3-on-3, null online); `benchSwap(p)` swaps character, attrs, stick, stats in place, so `GM.P` indexes never change. On the fly is `p.ai.chg` in `aiStep`, one per side, 8 s apart. The spare is drawn at `benchSpot` outside the boards. `boxScore` adds benched players who played.
- **0.40:** AI vision: `A.visT`, `A.vtx/vtz` set on a decision tick in the carrier branch; per frame it sets `I.vision`/`I.strafe` and steers to the target; ending it drops the strafe and `pivot()` opens up. AI double toe: per frame, `p.st==='toe'&&p.t>.2`, once per toe (`A.dblT`), asks `I.mv='toe'` and `startMove` makes it a double.
- **0.39:** AI gap control in `aiStep`, in the nearest-defender branch: `A.gap` set on a decision tick (carrier `vg>14` at our net, defender goal-side, more than 55 from our net, `dd>12`), with the old value `g0` as hysteresis; per frame it becomes `I.strafe`, so `strafePhys` and the strafe facing do the skating. `g2.js` goals a minute swings 0.9–1.35 between runs of the same build: compare several runs.
- **0.38:** protect the puck. Phone: DEKE held with the puck, no vision, right stick idle sets `I.protect` (`stick.js`). AI: per frame in `aiStep`, a chaser within 17 behind the carrier starts `A.prT` (0.6–1.2 s), cleared when the puck goes. `I.protect` already feeds speed (×0.84), `pokeMod` (×0.45), `brace` (1.2) and the pose (`prot` in `skF`).
- **0.37:** the phone skill stick. `twoStick()` in `stick.js` reads `S.set.tctl` on touch (undefined/0 = SKILL STICK, 1 = BIG BUTTONS) and `S.set.ctl` on a pad. Phone vision is `p.vis` (DEKE held + left stick back); letting go sets `p.visE`, which holds off `oneTouch` for 0.4 s so the pivot shows. Double toe drag reads `p.toeE`. In a CDP touch probe, release one finger with `touchEnd` listing only that point.
- **0.36:** arms kept out of the body and slimmer skaters. `SLIM`, `SLIMZ`, `LIMBT`, `SHX`, `HIPX`, `TORSO` in `models.js`. The stick grip is `GRIP` (chest frame) carried out by `chestToRoot` in `rink.js`; `armIK` picks a clear elbow, `armClear` lifts angle-posed arms. Set `CLIP={n:0,...}` from a probe to count clipping (`arm1.js`, `arm2.js`).

**Gameplay numbers at 0.31** (from `g2.js`): about 1.1 goals/min, 4.25 shots/min, 12.6 passes/min, 4.2 s average possession. A game to 5 goals runs about 7–8 minutes of live play.

**Known loose ends**
- In the v0.32 sample, the computer threw about 10 hip checks in 21 checks, though the code asks for a quarter. Check it over a bigger sample.
- The "X THROWS SNOWBALLS" land hint didn't show during the pad probe. It may only appear at certain moments; check it.
- In `sk2.js` (90 s auto game) the computer did 188 hockey stops: the stop trigger fires often. Worth throttling. Turning on the spot never showed in computer play.
- The computer's defenders still back up with plain skating physics (facing turned to the carrier), not the new strafe. Giving them the strafe would change how they defend; check balance with `g2.js` if you do.
- AI celebrations are picked by hashing the character id, so a character always does the same one.

**Ideas the owner has liked** (they steer by short asks like "more off the ice" or "keep working on hockey gameplay"):
- on the ice: more animation, more AI hockey sense, board battles, line changes;
- off the ice: more Shore life and activities.

Ask the owner before big direction changes. Small polish is fine to just do.

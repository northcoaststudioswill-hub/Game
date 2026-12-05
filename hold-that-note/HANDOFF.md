# Hold That Note! — developer handoff

Read this file, then ROADMAP.md and PLAYTEST.md, before you change anything.

---

## 1. What this is

**Hold That Note!** is a single-file Three.js first-person wave shooter. It's staged as a TV game show watched on an old TV, set in the owner's Pocket Lantern / Mistake Bay universe.

- **The fight:** you defend "the Keynote", a tower-sized tuning fork, from the Reedkin (walking organ pipes that eat sound).
- **The show:** ten rounds make an episode. Bosses come at round 5 (The Calliope) and round 10 (The Grand Organ). Winning orders the next season.
- **Players:** 1 player, or 2 players side-by-side split-screen (Will vs Zeke).
- **Inputs:** keyboard and mouse, Xbox controller, and touch on phones.

**Playtest priority:** desktop with an Xbox controller.

### Where it lives

> **No GitHub needed.** Everything this handoff refers to is in the offline kit (`hold-that-note-offline.zip`):
> - the game source: `src/index.html`;
> - a playable offline copy: `PLAY - Hold That Note.html`;
> - the tests: `tests/`;
> - every doc: `docs/`;
> - every line the characters say: `docs/LINES.md`;
> - the story bible: `docs/STORY.md`;
> - the lore and source games the lines came from: `lore/`.
>
> Paths below like `/home/user/pipehollow/index.html` are from the original cloud session. In the kit, read them as `src/index.html`, `tests/` and so on.

| What | Where |
|---|---|
| Source of truth (live) | Claude artifact **"Hold That Note!"**, slug `8c16b38c-72d2-4aac-aba5-db753e8ac2b1`, URL https://claude.ai/artifact/JJKz9FVjenJqFGctds5YkQ |
| Live version at handoff | `1796412409-5c6d`, label "Playtest build 12.08 · walking legs + world props". One file: `index.html`, about 609 KB, 4761 lines. |
| Sharing | **Public.** Every republish must pass `shared_live: "public"` and `artifact_title: "Hold That Note!"`. Call `list_files` before `publish_files`. |
| Working copy | `/home/user/pipehollow/index.html` (identical to the live version at handoff) |
| Copies | **The offline kit** (everything; start with its README.md). A copy is also on the owner's GitHub, but you don't need it. If you only have the artifact, rebuild the working copy with `read_artifact` (read it in parts; it's over 500 KB). Make a backup before every change. |
| Tests | `/home/user/pipehollow/tests/` (Playwright scripts plus a local `three.module.js`). See §4. |
| Handoff copy (private) | Artifact "Hold That Note! handoff", slug `13e1fce9-3094-4a65-b8ef-e25b93abd726`. Holds this file, ROADMAP.md, PLAYTEST.md and `tests/`, for when this container is gone. |
| Docs | `ROADMAP.md` (decisions and status), `PLAYTEST.md` (tester sheet), and this file |
| Screenshots | `/home/user/pipehollow/*.png`. Dev screenshots from every pass, useful as a visual history. |

Three.js comes from `https://unpkg.com/three@0.160.0/build/three.module.js` through an import map. Everything else is inline: models are procedural meshes, textures are drawn on canvas, and audio is procedural WebAudio. There are no asset files.

---

## 2. Standing rules from the owner (keep these)

**Publishing and process**
- **Publish only with the owner's OK.** Batch related work into one publish when asked to.
- **Show screenshots after each phase of work.** The owner judges visually.
- "Cards" means multiple-choice questions to the owner (the AskUserQuestion tool), **not** cards inside the game.
- Don't create pull requests unless asked. If you commit to a repo, use branch `claude/vigilant-lovelace-ekqez0`.
- No model names or identifiers inside the game or the docs.

**Lore and content**
- **Canon names are never renamed.** Characters, places and quoted lines come from the owner's games (§7). If you invent something, say so to the owner.
- **The Feed's backstory is "not for the game".** The Feed appears as the villain/host, but its origin is not told.
- No crude material and no real politicians.
- The lore (the kit's `lore/` folder, from the owner's repos) is a **read-only** reference. Quote it; don't rewrite it.
- Don't recreate an existing game. The look is the game's own ("Pipe Down" style: inflatable lettering, cream-stitched ink panels, carnival bulbs, an old-TV frame). The owner asked for inspiration from bounce-house wave shooters, not a copy of anything, and specifically **not** to look like Mistake Bay.

**Gameplay priorities (in the owner's words, summarised)**
- **Split-screen:** proper 2-player integration, side by side, with screen clutter "tuned way back" while keeping the game's character. A wider view by default in 2P keeps the fun UI.
- **Tutorial:** an in-depth **2-player tutorial before the show starts**, but **only after the gameplay systems are finished**. Not started yet; deliberately deferred.
- **Playtest:** Xbox controller and desktop first. Phones must keep working: a wider view with the gun pulled in, clear of the touch controls.

### Decisions still open with the owner
1. **Default 2P TV frame:** FULL / THIN / OFF. Currently `thin`. The owner wanted to choose from dev screenshots (`split-tv-*.png`).
2. **Default 1P desktop view:** NORMAL / WIDE / WIDER. Currently `normal`. Decide after the playtest (PLAYTEST.md asks testers).
3. **When to start the 2P tutorial:** after the owner agrees the gameplay systems are done.

---

## 3. How to work on it (the workflow that has been safe)

1. **Back up first:** `cp index.html <scratch>/before-<thing>.html`.
2. **Patch with small Python scripts**, not hand edits of the 600 KB file. Use this pattern:
   ```python
   P='/home/user/pipehollow/index.html'; s=open(P).read()
   def rep(old,new,n=1):
       global s
       c=s.count(old); assert c==n,(c,old[:120]); s=s.replace(old,new)
   rep("exact old text", "new text")
   open(P,'w').write(s)
   ```
   The count assert catches ambiguous or stale anchors. Lines are very long, so anchor on short unique snippets.
3. **Check it loads:** `node tests/err.js` prints any page error at load. Watch for **temporal dead zone errors**: settings UI functions such as `refreshOpts` run during load, before later `const`s (e.g. `META`) exist. Guard with `try {}`, or put new `const`s *above* their first caller.
4. **Write a focused Playwright test** for the feature (copy one in `tests/`), then **take a screenshot and look at it at full size**. Downscaled comparisons have misled before.
5. **Run the regression suite:** `tests/run-all.sh`, about 35 minutes. Never run two suites at once, and never edit `index.html` while one is running. To keep working during a run, copy to `dev.html`, patch and test that, then copy back only if `index.html`'s md5 hasn't changed.
6. **Publish only with the owner's OK:**
   - `get_artifact`, then `list_files`.
   - `publish_files` with `slug`, `base_version`, `shared_live: "public"`, `artifact_title: "Hold That Note!"`, and files `[{as: "index.html", path: ...}]`.
   - Give it a short label.

### Test-harness facts
- Chromium runs with `--use-gl=swiftshader --enable-unsafe-swiftshader --ignore-gpu-blocklist`. Tests route `**/three.module.js` to the local copy, so no network is needed.
- **Headless speed:** about 1/5 real speed, a few FPS at 1080p. FPS, `G.time` and timings in tests mean nothing. Don't tune feel from them.
- **Debug API:** `window.__ph` exposes nearly everything (`G`, `SET`, `PL`, `META`, `foes`, `spawnFoe`, `startGame`, `selectWeapon`, `D`, `setTwist`, `flagMoment`, `bindKey`, `keyTxt`, `enableTouch`, `VM1/VM2/VMT/VMW`, and more). Tests depend on it, so keep it.
- **Fake Xbox pad:** override `navigator.getGamepads` in `addInitScript` with objects shaped like `{mapping:'standard', axes:[0,0,0,0], buttons:[{pressed,value}×17]}`. See `pad.js` and `coop2pad.js`.
- **Phone:** `devices['iPhone 13 landscape']` or `devices['iPhone 13']` (upright, 390×664), then call `__ph.enableTouch()` or tap the screen. See `phone2.js`, `phtouch.js` and `port.js`.
- **Upright phone audit:** `node tests/port.js <prefix> [file] [device]` shoots title, in-game, pause, door pick and end screen to `<prefix>-*.png`. Run it with `'iPhone 13 landscape'` as the device to check landscape too. It sets player hp to 1,000,000, so the health bar reads 1000000 in its shots.
- **Performance:** `perf.js` compares draw calls and triangles against a baseline at `/home/user/pipehollow/_bs.html`. Copy an older build there, run it, then delete it. At handoff, numbers matched the pre-lore build: about 1,050–1,500 calls and about 1.0–1.46 M triangles per view.
- **Other tools:** screenshot helpers in `tests/` include `coop4.js` (split-screen in 3 frame modes), `phone2.js <prefix> "{VMT overrides}" 1,2,3` (phone viewmodel by weapon), `desk.js out.png <fov1> "{VM1 overrides}" <weapon>`, `vmv.js` (2P viewmodel variants), `plate.js` (nameplates) and `rehpad.js` (rehearsal and pause with a pad).

---

## 4. Test suite (tests/run-all.sh)

All 23 pass (gaitt.js added with the animation pass). Pass means every line reads `"errs": []`.

| Script | Covers |
|---|---|
| test.js, test2.js, test3.js | Boot, a solo run, core combat |
| full.js | Long automated episode |
| pad.js | Xbox suite: tab navigation, sliders, aim assist, weapon wheel, rumble, quick melee, pause |
| anim.js | Enemy animation states |
| cal.js | The Calliope boss (whistles, boiler) |
| studio2.js | The studio set and audience |
| castt.js | The cast living in town (routines, chats, hiding) |
| jobt.js | Side jobs (marks the other jobs done so a specific one is chosen) |
| troph.js | Trophies ("The Feed recommends") |
| lorejt.js | All 14 lore side jobs |
| padprompt.js | Prompts follow the last device (pad / kbm), touch can't hijack desktop |
| phtouch.js | Phone still enters touch mode; phone menu hides PLAYERS |
| coop2pad.js | Two Xbox pads drive two players independently in split-screen |
| flagt.js | Flag-a-moment (pad View and F8), end-screen list, localStorage |
| badmap.js | Warning when a pad isn't read as `mapping: 'standard'` |
| lockt.js | Pointer-lock retry after a pad-started show (headless can't reproduce the original failure; smoke test only) |
| seast.js | Season scaling (Season 3: hp ×1.24, dmg ×1.16, pay ×1.5) and banner and title text |
| comft.js | COMFORT settings: shake 0 keeps the camera still; REDUCE FLASHING class |
| keyt.js | Keyboard rebinding: remap, swap, reserved keys, prompts follow bindings |
| worldlook.js (tool, not in the suite) | Overhead map, prop close-ups and a ring sweep; optional custom shots |
| gaitt.js | Legs swing: a townsperson walking, Louie trotting, player 2 running from a fake pad (photo-camera shots too) |
| movie.js | The cold open: every shot has a caption, skip hands off to a live show, props cleared. `node tests/movie.js <prefix> [device] [coop]` also saves one screenshot per shot |

The scripts use absolute paths (`file:///home/user/pipehollow/index.html`, and some screenshots to `/home/user/pipehollow/*.png`). Adjust them if the project moves.

---

## 5. Code map (index.html; line numbers approximate)

| Lines | Section |
|---|---|
| 1–707 | CSS: base, touch HUD (161), split-screen (219, 518), the "Pipe Down" look (239), old TV / couch / living room (325), loadout readout (459). Then the HTML for screens: title tabs (PLAY, STORY, CAST, GEAR, REEDKIN, CONTROLS, CONTROLLER, SHELF, RECORDS), pause, game over, HUD, rehearsal card |
| 708–1000 | Settings (`SET`, `PAD_DEF`, `VOL_DEF`, `ph_settings`), renderer and scene, lighting and sky, terrain, procedural audio, the adaptive game-show score (883) |
| 980–1580 | Materials and prims, static batching (999), hollow structures, reed beds (instanced), the studio set (1227), particles (1440), musical FX pools (1509), walkable surfaces |
| 1587–1675 | Graphics quality, game state `G`, `DIFFS` / `D()` difficulty, **season scaling** (`seasK`, `seasonDiff`), Tunings (door upgrades, `UPG`) |
| 1673–1975 | **Reedkin:** builders, types `MT` (Piccoling scout, Strider walker, Great Bellows heavy, Springreed jumper, Kitehorn flyer, Metronome conductor, The Calliope, The Grand Organ). **Nameplates** (1833): podium signs, hp trail, "SILENCED!" ghosts |
| 1976–2224 | First-person weapon models: Tuning Rifle, Gongshell, Damper Hook, Hydro Jet, Root Maul. Wear (tape and scorch grow with career) |
| 2225–2640 | Damage and kills, shooting, rifle reload (active-reload "perfect seat"), Drain Daddies steam valves, gongshell arc throw, enemy fire |
| 2637–3001 | Reedkin tactics and intent, identity (voices, entrances), The Calliope, Reedkin AI |
| 3002–3180 | Resonance (the Keynote hum heals and slows foes), waves, **the show:** twists, side bets, applause, phone-a-friend (`FRIENDS`). Hydro Jet and Root Maul logic, weapon mastery |
| 3180–3555 | Gear lore, **the episode** (10 rounds, finale, cutaways, `TAPES` ×12), **the cast** in town (`CAST`, `CASTX` moments, `CPAIRS` chats), **side jobs** (`JOBDEFS` ×14) |
| 3555–3675 | Player, HUD: `buildHUDs`, per-pane HUD for 2P, `setMode` (coop and TV frame classes), `updatePHUD` |
| 3574–3600 | **Viewmodel and view:** `FOV2` / `VM2` (2P), `FOVT` / `VMT` (phone), `FOV1` / `VM1` (1P wide), `VMW` per-weapon scale, `fovAdd()`, and in `applyCamera` the uniform weaponRoot scale `vk` that keeps the on-screen size constant across FOVs |
| 3674–3815 | **Controller suite:** `LAYOUTS` (Standard, Tactical, Bumper Jumper, Legacy, Southpaw), `PAD_PRESETS`, glyphs `gl()`, pad map, rumble, menu navigation `padMenu`, `getPads` / `padFor`. **Input-device layer:** `INPUT`, `usePad`, `IN` / `INT` / `keyTxt` / `refreshPrompts` / `setInput`. **Keyboard rebinding:** `KACT`, `KRES`, `kmap`, `bindKey`, `renderKeys` |
| 3815–3860 | Settings UI `buildOpts` (rows are picked by key name per panel) and `refreshOpts` |
| 3861–3982 | Game flow: `resetGame`, `startGame`, `gameOver`, pause and resume, `flagMoment` / `flagList` (just above `toastAll`) |
| 3983–4031 | Input: keyboard (the single `keydown` handler runs `e = kev(e)` to apply rebinding), mouse, shared keyboard for player 2, `readInput` (pads) |
| 4032–4091 | Touch controls: `enableTouch` / `disableTouch`, stick, buttons |
| 4092–4230 | Main loop: per-view render with scissor in 2P, fps meter |
| 4231–4500 | Set dressing |
| 4502–end | The Shelf (meta unlocks bought with "light"), records, trophies render, flag records, `window.__ph` |

### Key systems in one line each
- **Rounds:** `composition(n)` sets the enemy mix by round × `D().count`. Round 5 is the Calliope; round 10 is the Grand Organ finale (Season finale). Rounds after 10 are encore. A door pick (one of 3 Tunings) follows each round; side jobs follow rounds 2, 4, 6 and 8.
- **Difficulty:** `D()` returns `G.dnow` (the twist-modified value for this round) or `seasonDiff(DIFFS[SET.diff])`.
- **Seasons:** `G.season = META.wins + 1`. The `seasK()` step is capped at 4. Each step adds: hp +12%, dmg +8%, count +6%, fire interval −4%, tele −4%, elite chance +4% (and elites start from round 2). `addScore` pays +25% per step.
- **Show systems:** twist per round (`TWISTS`), side bet (`BETS`), APPLAUSE meter leading to phone-a-friend (`FRIENDS`), Feed heckles, trophies (`ach`, `TROPHY_N` = 31), tapes (12, dropped by elites and bosses), weapon mastery and wear, The Shelf (`KEEP`).
- **Split-screen:** one shared camera, rendered once per view with `setScissor`. `applyCamera(p)` poses the camera and viewmodel per player. Shared HUD is `#topleft` / `#toprt` / `#bottomleft`; per-player panes are `#ph0` / `#ph1`. The partner marker is `placeMate`. Body classes: `coop`, `tv2-full` / `tv2-thin` / `tv2-off`.
- **Pads in 2P:** with 2 pads, P1 = pad 0 and P2 = pad 1. With 1 pad, P1 = keyboard and mouse and P2 = pad 0. With none, P2 uses the shared keyboard (arrows, IJKL, Enter, RShift, H, U, O, Y), and those keys are reserved from rebinding.
- **Prompts:** anything that names a control goes through `IN()` (HTML glyphs) or `keyTxt()` / `INT()` (plain text). They follow `INPUT.last` (pad / kbm), touch and the keyboard bindings. Write new hints as `'[E]'` / `'[3]'` / `'left click'` and pass them through `toast()` or `showBanner()`, which call `keyTxt`.
- **Saved data:** `ph_settings` (all `SET`, including `kb` bindings), `ph_meta` (career, wins, eps, tapes, trophies, light, shelf), `ph_hi_<diff>[_2p]` (high scores), `ph_flags` (playtest flags, last 100).

---

## 6d. World props audit (build 12.08, published in 1796412409-5c6d)

Each prop below comes from a canon line the character already says in the game. The props are new to this game; the lines are not.

| Prop | Where (x, z) | The line it comes from |
|---|---|---|
| Desmond's couch, with a pie plate on the arm | 38.6, -1.2 | "You gonna finish that?" |
| Mama's Yukon (dark SUV, no badge) | -31, -1, west of the round dwelling | "DON'T MAKE ME TURN THIS YUKON AROUND." |
| Gary's cooler, by the Drain Daddies van | 29.8, -16.8 | "Got a cooler." |
| Mort's table, glowing ball and "MINUTES / $10 EACH" sign, on the spire top | 11.5, -23 | "I sell minutes. Ten bucks a minute." |
| Sav's "FOR SALE / ASK SAV" sign | 9.5, 31.5 | "I'm Sav. I sell houses." |
| Kael's counter, with a bell, a ledger and a CLERK placard, by the Hall door | 5.6, -18.8 | "I OPENED EARLY. YOU CAN TELL BECAUSE I AM HERE." |
| Marcus's blue pickup, with a dog crate in the bed, behind his fence | -15.6, 22.4 | "Six dogs, one truck, zero regrets." |

Placement fixes found by the audit:
- **Volt** was buried inside the Choir Dais. He stood at the dais center on the ground, inside a cylinder 3.4 units high, so only the crystal showed. He now hovers on the dais top at (15.4, 13.2), off-center so the crystal clears his head. He has `roof: 1`, and hover height now uses `c.y` for roof cast.
- **The Yukon** first sat across the path and the rope line. It moved to open grass.
- **Sav's sign** was hidden behind a boulder. It moved clear.

Crew kit (new, no lines needed): each of the three studio cameras now has a cable that snakes along the ground to a road case. There are spare cases by the big board (stacked) and by the south-east giant screen. All of it is baked into one static group with `bakeStatic`.

**Draw calls:** the town props, old and new, now go into one `town` group. `flatBake(root)`, defined next to `bakeStatic`, lifts meshes out of nested groups and merges them per material. Shared wood, glass and chrome therefore cost one draw each for the whole town. The crew kit uses it too. perf.js against 12.07: +10 to +30 calls per view (about 1–2%), triangles flat. Before flattening it was +60 to +120.

Mort's ball pulses through `window.__mortBall` in the frame loop. The vehicles and the couch use the `rcol` rotated-box collider, and the small props use circle colliders.

Lookbook: `node tests/worldlook.js <prefix> [file] [shots-json]` takes an overhead map, close-ups of each prop and an eight-view ring sweep. The optional third argument replaces the shot list with your own `[[name, [x,y,z], [lookX,lookY,lookZ], fov], ...]`.

## 6c. Animation pass: legs that walk (build 12.08, published in 1796412409-5c6d)

- **People** (`makeFigure`): each leg is now its own part (`legL`, `legR`) hanging from the hip, like the arms. Robots (Lil Bottie, Lil Cache) too.
- **Dogs and the cat** (`makeDog`): four leg parts (`legLF`, `legRF`, `legLB`, `legRB`) from shoulders and hips.
- **`gait(parts, phase, amount, air)`** swings them: people stride with arms swinging opposite; four-legged ones trot on diagonal pairs; `air` tucks the legs (hops, jumps).
- **Townsfolk** (`updateCast`): stride while walking (phase from `c.wt`, the same clock as the existing body bob), trot on orbits (Louie, Beef), shuffle their feet when turning on the spot (`c.turnK`), and shift their weight slowly while standing. Dogs bob their heads as they trot.
- **Player avatars** (what your partner sees in 2P, and Will/Zeke in the cold open): `updateAvatars(dt)` strides from the player's real ground speed (`p.gph` phase), adds a small step bob, and tucks the legs in the air.
- **Test-only photo camera:** set `__ph.G.photo = { p: [x,y,z] or () => [...], l: [...], fov }` during play to frame anything; the held weapon hides while it is set. Used by `tests/gaitt.js` (in the suite: checks legs swing for a walker, a dog and a pad-driven partner) and the lookbook tools `tests/reedlook.js` (each Reedkin type) and `tests/wpnlook.js` (each held weapon).
- Reviewed and left as they were: the Reedkin already have full walk cycles with dust and camera shake on big steps, rise-from-ground, flinch springs and blinking. The held weapons already have per-shot valves, a reload crank, Zeke's synth keys and phone, the jet's pressure gauge, and idle fidgets.

## 6b. The cold open (intro movie; build 12.06, published in 1796401879-9aae)

About 90 seconds, hosted by the Feed, played in the game engine with the real set, cast and Reedkin. It plays **once**, the first time someone presses GO LIVE (or Menu on the pad), then the show starts. THE STORY tab has **▶ WATCH THE COLD OPEN** to replay it. Any key, click, tap or pad button skips (after a 0.8 s guard; the pad must first let go of the button that started it).

- **Code:** search `the cold open`. `MOV()` is the shot list (13 shots: duration, camera path or a cast framing, timed lines, title cards). `playMovie(thenShow)`, `mShot(i)`, `movieTick(dt)` (called from `frame()` for `G.state === 'movie'`), `endMovie()`, `goLive()`. `META.introSeen` records that it played.
- **Headless tests skip it:** `goLive()` does not play the movie when `navigator.webdriver` is true, so the older suites that press GO LIVE still start the show directly. `tests/movie.js` drives it through `__ph.playMovie` and `__ph.mShot`.
- **Rendering:** while it plays, the held weapon is hidden, Will (and Zeke in 2P) appear as avatars for their shot (`MOVIE.av`), the cast face the camera, and the Reedkin are props: they climb out of the ground through `updateFoe`, then walk via `idAnim` and stop short of the Keynote (closer than ~19 units sets off the Keynote's pink effect). Props are cleared before the crew shots and at the end.
- **Phones:** the vertical FOV widens on tall screens (`mFov`), so upright framing keeps the same side-to-side view.
- **Fixed in 12.07 (glitches seen in 12.06):** (1) the Reedkin props grew giant pink mouths, because `idAnim` multiplies torso and mouth scale and only `updateFoe` resets them each frame; the movie now resets them itself. (2) The cast's daily routines (`updateCastLife`) moved people off their marks mid-movie; they are paused while `G.state === 'movie'`. (3) `movieTick` now reads pads through `getPads()` (guarded) and wraps the step in try/catch: on any error the movie ends and the show starts. **Test the movie in real time**, not only by jumping between shots: `tests/movie.js` jumps, which hid bug (1). `node tests/movreal.js <prefix>` plays it in real time (clicks GO LIVE with `navigator.webdriver` faked false and screenshots every few seconds).

**Where every line comes from** (the owner asked that existing characters only say existing lines; the Feed, the couch and the Reedkin are this game's own, so their lines were written for it):

| Who | Line | Source |
|---|---|---|
| Lil Cache | I pressed one button. ONE. Everybody is so dramatic. | canon (CASTX) |
| Lil Bottie | ERROR 404: DIGNITY | canon (CASTX) |
| (title card) | The Great Lantern cracked, and its light fell as seeds. | canon (Sproutwild intro, `WINTRO`) |
| Mayor Glenn | Raise the Dome. RAISE THE DOME. | canon (CASTX) |
| Marcus | Heading out on a job. I supervise. | canon (CASTX) |
| Brick | The boss is here. I supervise. | canon (CASTX) |
| Erin | You’re a weed. I pull weeds. | canon (CASTX) |
| Sav | This whole place is fried. | canon (CASTX) |
| Zeke (2P only) | I’m here. I pushed to main from the car. | canon (CASTX) |
| The couch | Will and Zeke pushed an update and now there are two shows on one channel. | this game (existing `COUCH` line) |
| The Feed | Good evening. Don’t get up. You never do. / Previously, on everything. / Somebody pressed a button. / Two towns. Two shows. One zip code. / So, a Dome. Temporarily. / Then I asked for plumbing, but more. / Meet the Reedkin. Walking organ pipes. They eat sound. / All but one sound. The Keynote. / The one note I can’t autoplay over. So the pipes are coming for it. / Which leaves Will (and Zeke). On the fork. / Ten rounds. Keep the Keynote humming. / Between rounds, pick a door. Somebody hands you a prize. / Let it go quiet, and we roll credits. / Stay tuned. | **new, written for this game** |

The Feed's origin is not told, per the owner. The movie explains the premise and the goal in plain words, not buttons. The in-depth 2P tutorial is still deferred.

## 6a. Upright phone pass (build 12.05, published in 1796399385-63cc)

Phones held upright are now a first-class layout instead of a "rotate your device" banner.

- **No forced landscape:** the rotate banner (`#rot`) and the `screen.orientation.lock('landscape')` call in `goFullscreen` are gone.
- **Camera:** `PORT()` is true for a touch, single-player screen that is taller than it is wide. `portAdd()` widens the vertical FOV so the side-to-side view stays about 70°, capped at +26°. `fovAdd()` checks `PORT()` first.
- **Held weapon:** `VMP` is the upright viewmodel (smaller and lower than `VMT`); `applyCamera` picks it before `VMT`.
- **Layout:** one CSS block, `@media (orientation:portrait)` with `body.touch:not(.coop)` selectors, sits just before `/* the TV around it`. It places:
  - Top panels: round/winnings at 57% width, the keynote at 43%, both smaller.
  - Radar on the right and the pause and call buttons on the left, under the panels.
  - Health bar above the slots.
  - The six weapon slots as a full-width 6-column grid at the bottom.
  - FIRE, JUMP, DASH and ZOOM above the slots on the right.
  - Banner, toasts, boss bar, job card, trophies and rehearsal card shrunk and wrapped to fit.
  - Door-pick cards stacked in one column.
  - Menu option rows wrap, with labels on their own line.
- **Picking a door:** `updatePHUD` toggles `body.picking` while `G.pick` is set. FIRE, JUMP, DASH and ZOOM hide then, in both orientations, so they no longer cover the cards.
- Split-screen and desktop are untouched: every rule is scoped to touch, single player, upright.

## 6. What changed before that (all published in 1796397068-7e46)

1. **Lore pass:** 23 cast members with moments (`CASTX`), 47 chats (`CPAIRS`; the last 11 stitched together from source lines), 14 side jobs (`JOBDEFS`).
2. **Split-screen pass:**
   - Slim shared strip on the seam; fixed key panel, feed, radar and job card.
   - Per-pane crosshair and combo pop.
   - TV frame setting (FULL / THIN / OFF) and VIEW (2P) setting (default WIDE).
   - Viewmodel pulled in and lower.
3. **Nameplates "spectacle":** podium signs with a tier tab, chasing bulbs, Chango font, an hp meter with a damage trail, ribbons (perk, intent, DIZZY, LAST NOTE!) and "SILENCED!" ghost plates.
4. **Partner marker** in 2P: name and distance; "HELP NAME!" with revive % when the partner is down.
5. **Phone:** wider view (`FOVT`), with the gun pulled in clear of the touch controls (`VMT`).
6. **Playtest prep:**
   - Prompts follow the last device; touch-screen laptops can't be hijacked by touch mode.
   - Pad hints on the title, pause and end screens.
   - Optional VIEW (1P).
   - Gongshell at 70% size in the pulled-in views.
   - Playtest build stamp.
   - Flag-a-moment: View on the pad or F8. Flags are listed at game over and in RECORDS with COPY ALL.
   - Non-standard controller mapping warning.
   - Mouse re-capture fix.
7. **Toward complete:**
   - Seasons get meaner.
   - COMFORT: screen shake slider and REDUCE FLASHING.
   - Keyboard rebinding for player 1 (swaps on conflict).

Performance: draw calls and triangles unchanged versus the pre-lore build.

---

## 7. Lore sources (all in the kit's `lore/` folder)

The lore comes from the owner's GitHub repo, which you may not be able to open. **Copies of everything needed are in `lore/`**, so you never need GitHub. What each file is for in this game:

| Kit file | Use it for |
|---|---|
| `lore/01-MISTAKE-BAY-cast-bible.md` | **Mistake Bay** (the sitcom): who the townsfolk are and how they talk. Most cast lines come from here. |
| `lore/source-games/sitcom/src/cast.js` | The sitcom's actual line data: the exact wording of most canon lines |
| `lore/02-` and `03-POCKET-LANTERN-story-notes*.md`, `05-POCKET-LANTERN-readme.md` | Pocket Lantern, the console and its world: the button, the Data Center, the Great Lantern |
| `lore/04-NORTH-COAST-KNOCKOUT-timeline.txt`, `lore/source-games/alt/src/knockout.js` | The Knockout fighter: Lil Bottie and Lil Cache, CLANKER GUNS / CHAIN STUN / NUKE THE DATA CENTER |
| `lore/09/10-SPROUTWILD-*`, `lore/source-games/alt/src/sproutwild/`, `lore/source-games/alt/src/sprouts3d.js` | Sprouts and Sproutwild, including the intro line "The Great Lantern cracked, and its light fell as seeds." |
| `lore/08-ROOT-DEEP-timeline.md`, `lore/source-games/rootdeep64/src/ui.js` | Root Deep (the Root Maul's lore) |
| `lore/06/07-THORNWATCH-*` | Thornwatch, and how the games fit together |
| `lore/11-OUTDOOR-CAT-readme.md` | Outdoor Cat |
| `lore/12-HEARTHSIDE-readme.md`, `lore/source-games/hearthside/index.html` | Hearthside lines (e.g. "Hydrate.", Sav) |
| `lore/source-games/astra-branch/` | Grok / Fable / Astra marketing copy, Lil Bottie's songs and artist archive |
| `lore/all-docs/` and `lore/all-docs-index.tsv` | Every doc from every branch of the repo, for anything not covered above |

The owner also named these as part of the universe: Sprouts, Root Deep, Mistake Bay, the fighting game, Grok, Astra, Fable, Pocket Lantern recurring characters, "See One Send One", Outdoor Cat, and "Pocket Lantern vs Mistake Bay".

**Checking a line:** `docs/LINES.md` lists every line in the game, grouped by character and moment. Each line is tagged *canon*, with the path of its source file inside `lore/`, or *written for this game*. The tags come from a machine check against all 56 branches of the owner's repo, done at build 12.08.

| | Lines |
|---|---|
| Canon, word for word | 344 |
| Written for this game | 275 |
| Too short to check | 166 |

**Heads-up for the owner:** the "only existing lines" rule was set for the cold open, and the cold open's cast lines all check out as canon. Elsewhere, about 130 of the cast's everyday lines were written in their voices for this game rather than quoted:
- the THE CAST barks (wave, kill, low, down, clear, boss, over);
- the merge and rollback lines;
- the after-round lines.

They're tagged in LINES.md, so they can be swapped for canon lines if the owner wants that rule to apply everywhere.

**Weapons** carry lore from those games, with quoted lines lifted as written. See the GEAR tab and section ~3180. The phrase "HYDRATE" is a Brick line, not a move. No gong exists in the source games; the Gongshell is this game's own invention and was disclosed as such.

---

## 8. Known issues and loose ends

- **About 130 cast lines are written in the characters' voices, not quoted from canon.** See §7 and `docs/LINES.md`. Ask the owner whether to swap them for canon lines.

- **Upright phone:** tuned on an iPhone 13 size (390×664) in headless screenshots only. Check on a real phone, including very tall (20:9) and small (SE) screens and the notch areas. Rotating mid-show re-lays out at once; the camera follows at the next frame.
- **Phone menu:** shows MOUSE SPEED and the FPS COUNTER rows. Harmless, but could be hidden on touch.
- **CONTROLS tab list:** the static keyboard list shows the *default* keys. The KEYBOARD panel above it shows the live bindings. Either regenerate the list from bindings or label it "defaults".
- **Rebinding scope:** covers player 1's keyboard only. Mouse buttons (fire and zoom) and player 2's shared-keyboard keys are fixed.
- **Mixed-input 2P hint:** with P1 on keyboard and P2 on a pad, the shared start-of-show hint shows pad glyphs.
- **Pointer-lock retry fix:** correct by reading, but headless Chrome grants pointer lock without a gesture, so `lockt.js` can't prove it. Check on a real desktop: start with Menu on the pad, then click the mouse.
- **Non-standard pad mappings** (some Firefox/Safari builds) are only *warned about*, not remapped.
- **Flags:** show 0 fps / 0:00 in headless tests only (slow frames). Real browsers fill them in.
- **`window.__ph` debug object:** ships in the public build. Tests need it.

---

## 9. Suggested next steps (in order)

1. **Run the playtest** with PLAYTEST.md. Collect flag lists (RECORDS, then COPY ALL) and the NORMAL-vs-WIDE answer. Fix what testers flag first.
2. **Ask the owner** about the two defaults (2P TV frame, 1P view), using cards (multiple choice).
3. **Finish the gameplay systems,** then confirm with the owner that they're done. Candidates:
   - **Balance pass:** 2P difficulty scaling (enemy counts vs two players) and Season 2–5 numbers, from real play.
   - **Encore rounds:** variety after round 10.
   - **Phone menu cleanup** and a **live CONTROLS list** (§8).
4. **Then build the in-depth 2-player tutorial** that plays before the show starts. Requirements from the owner: it must really explain what's going on, in depth. The single-player REHEARSAL (`REH` steps, `beginRehearsal`) is a starting point to extend for two players and both panes.
5. **Keep publishing as batches,** each with the owner's OK and a short version label.

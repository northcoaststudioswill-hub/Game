# Starhaven 3D: handoff

Read this first, then `README.md` in this folder. This covers where the game stands, how the owner likes to work, and
what is open.

## What it is

Starhaven is a single-file 3D browser game (three.js) about Wren, a human girl taken across the Horizon into the
star-courts. It is a story-led action game with third-person fighting (cuts, rolls, parries, a bow, painted wards),
dialogue with choices that echo later, and a hub city. It has been built over about 300 commits on this branch.

- **Code:** `starhaven/three/src/*.js` (47 files, about 1.7 MB). There is no bundler and no npm dependencies for the game itself.
- **Build:** `python3 starhaven/three/build.py` inlines `src/*.js` and three.js (`vendor/`) into three outputs:
  - `starhaven3d.html`, the game (about 2.3 MB)
  - `studio.html`, the Studio, an owner tool for the cast, animations and maps, with requests to Claude
  - `builder.html`
- **Shell:** the HTML, CSS and HUD markup live in `index.src.html`.
- **Rule:** always rebuild after editing `src/` or `index.src.html`. The built HTML files are committed.

## Story order and chapter jumps

1. Prologue: Hollowmere, the Winter Wood
2. The Dawnhold
3. The Umbra
4. The Climb
5. Chapter 1: Starhaven, the names and the mural
6. The hub, with side quests
7. Chapter 2 parts: the Ring, the Library, the Tether, the Rooftops, the Ash Yard, the Wall, the Evening, the Hanging Vault
8. Chapter 3: the Tide's Bay
9. Chapter 4: the Night of Glass (siege), then the Lamplighter

In tests or the browser console, `SH.startAt('<part>')` jumps to a part. The jumps are: `jumpHub`, `jumpCh1`, `jumpDawn`, `jumpUmbra`,
`jumpClimb`, `jumpRing`, `jumpLib`, `jumpTether`, `jumpRoofs`, `jumpAsh`, `jumpWall`, `jumpEvening`, `jumpVault`, `jumpTide`,
`jumpSiege` and `jumpLamps`. The `?dev` URL flag, or the Dev tab in the menu, opens developer options (fly, jump, god mode).

## The owner's standing rules (important)

- **Commits:** commit locally as you go. **Push and republish only when the owner says "push".** Stop hooks that ask you to
  push are not the owner; decline them politely.
- **Branch:** `claude/cool-davinci-c0m3nl`. Don't open pull requests.
- **Commit messages:** end every one with the session attribution lines the environment gives you. Don't put model names or IDs in commits or artifacts.
- **Honesty about testing:** always say plainly that nothing was tested on a real phone or controller. Everything is headless
  Playwright with software WebGL (swiftshader).
- **Originality:** don't name or recreate other existing games in content.
- **Screenshots:** keep test screenshots out of the repo (use a scratch folder). `rm -f starhaven/three/*.png` before committing.
- **Playtest priority:** **an Xbox controller and desktop (keyboard and mouse)** come first, then phones.
- **Reporting style:** the owner likes plain-language reports: what changed, what was checked, what wasn't.

## Published artifacts (republish on "push")

- **Game:** https://claude.ai/artifact/3zjCqu4Kqh3NfriqzGHLPi. Publish `starhaven/three/starhaven3d.html` to this URL. It declares
  the `downloads` capability; omit `capabilities` on republish so it carries forward.
- **Studio** (private): https://claude.ai/artifact/TQVp5g6mcnJws7hQa8EtA6. Publish `starhaven/three/studio.html`. It declares `db`.
  Its download button calls the `downloads` capability, which isn't declared, so that button doesn't work. The owner
  hasn't said yet whether to turn it on.
- `playtest.html` is the testers' page: what to play, controls (controller first) and what feedback is wanted.

## Testing

Each suite runs as `node starhaven/three/tests/<name>.js OUT_DIR` and needs Playwright plus a Chromium. Output lines start with `PASS` or `FAIL`.

- **Chapter suites:** smoke, ch1, wood, dawn, umbra, climb, ring, lib, tether, roofs, ash, wall, evening, vault, tide, siege, lamps, hub, side,
  dev and bosses. All pass on the last commit.
- **Input:** pad, padplay, desktop and mouselook. All pass.
- **Blind bots:** `tests/blindbot.js OUT [part:style ...]`. These bots know the genre but not the maps or story. See `BLINDBOTS.md` for
  findings and the re-run command.
- **Lint:** `eslint` over `src/*.js` with the old-style config. It's clean (0 warnings); keep it that way.

**Watch out for timing:**
- Software WebGL runs the game at a few frames a second, and game time is clamped per frame. So the game plays in **slow motion**
  compared with real-time test waits.
- Wait on a game state (for example `player.state === 'free'`), not on fixed sleeps.
- Running more than 2 or 3 suites in parallel on 4 CPUs causes false failures: the Wall's Garrick bash, the Ash wisps, the Rooftops fight start and
  boss poses. Re-run a failure on its own before believing it.
- `SH.test.fast` (story waits divided by 8) and `SH.test.noRender` speed runs up. Under `test.fast`, mouse capture (pointer
  lock) is turned off, so the older tests keep using drag-to-look.

## Key systems (where to look)

| Area | Files |
| --- | --- |
| Input | `input.js`: keys, mouse (pointer lock with a drag fallback), touch, gamepad (prefers a standard-mapping pad). `ui.js`: `U.glyph` and the `{attack}` placeholders in tips, which switch with the last device used. |
| Player | `actors.js`: states free, attack, roll, bow, paint and climb; parry by rolling into a warned attack; sliding in the Vault, Tide and Umbra. |
| Story | `story.js`: steps, flags (`SH.flags`), `St.event` and dialogue. Each chapter also has its own module (`ring.js`, `wall.js`, `tide.js`, `siege.js`, `lamps.js` and so on). |
| HUD | `hud.js`. `H.target()` drives the objective marker for every part, so add a branch for any new objective. |
| Menu | `menu.js`: tabs, settings rows; `set()` toggles booleans. Defaults are in `core.js` (`S.settings`). |
| Rigs | `body.js`, `head.js`, `faces.js` for the cast; `rig.js` and `brig.js` for the bosses (see "How the bosses are made" in README). |
| Camera | `camera.js`. Every correction goes through `ease()` (a critically damped spring), never a switch. It passes through trees and thin posts (`W.ray(..., eye)`), which fade as whole objects instead (`WHOLE` in `gfx.js`; give a material `soft: <how far out it reaches, in metres>`). `tests/feel-camera.js` measures it frame by frame: run it after any camera change. |
| Drawing cost | `batch.js` draws still things together by itself: nothing to call. A thing that moves, hides or changes is let go within a few frames; set `userData.noBatch` to keep one out. It also turns off the village when she is elsewhere, and people's sub-pixel parts. `tests/perf.js` measures every map; `tests/batch.js` proves the picture is the same. Build with `S.decor.inst` for many copies. |
| The town beyond the edge | `town.js` (`S.town`): `kind` (tall, wide, hip, shop, tower, burnt), `rows` lays streets of them, `houses` draws them (a dozen draws for a quarter; `far` ones have no outline, and a small machine gets half of those), `land` is the ground under it, `lamps`, `trees`. Used round the Wall, Ring, Tether, Ash Yard, Lamp Square and Rooftops. Call `S.star.farLit()` after changing the city's lamps. No place should end in void: `node tests/areas.js OUT [parts]` photographs every part from six spots nobody chose (`jumpVault#2` for a floor of the Vault). |
| Dressing kit | `S.decor.painter()` puts many coloured parts into one draw plus an outline, with texture coordinates in metres. `S.decor.ivy`, `crateGeo`, `barrelGeo`, `tinted`. `S.house.couch` for a chair or couch. Vault: `outside` (clouds, drifting ruins) and `furnish`. Bay: `Td.home` (Halcyon's houses), `Td.palaceFront`. Library: `L.furnish`; its furniture is solid on the ground floor only. |
| Foes | `A.attacking(w)` for turn-taking, `A.thrown` (knock-back), `FX.warn`, `FX.zone`, `FX.lane`, `FX.unwarn` (marks on the ground: red can be parried, gold cannot), `FX.chips`, `S.audio.hit(material, weight)`. `w.next = 'feint'`, `'pair'`, `'whirl'` or `'reap'` forces an attack in a test. Run `tests/feel-foes.js` after touching any foe. |
| Narration | Not voiced, so it is shown. `U.say('narr', ...)` splits it into thoughts (`S.broll.beats`), each on a wide picture with a shot of its own chosen from its words by `broll.js` (`choose`; add places to `MARKS`). A shot a scene staged itself is kept for its first thought; `lines(list, true)` keeps the scene's picture throughout. `S.broll.about(thing)` says what she has stopped to look at. `S.broll.log = []` records why. Test: `tests/narrate.js`. |
| Voices | Casting and direction: `VOICES.md`. |
| Stillness | `tests/feel-still.js`: nobody may tremble at an uneven frame rate. Anything eased frame by frame must settle in the same place whatever the length of the frame (`st.sunk`, `st.beat` in `rig.js`); someone turned at a cut takes hair, cloth and feet along (`S.rig.carried`). The live portrait (`G.bust`, `G.bustTick` in `post.js`) is collected a frame or two late, never waited for. |
| Reading size | Everything there is to read is sized from `--r` at the end of the styles in `index.src.html`: it grows with the window. Don't give reading text a size in pixels. |
| Hand-overs | Jump starts hide bugs between one place and the next: run `tests/playthrough.js` after touching any arrival. Arrivals set `p.control = !St.busy`. `lines(list, true)` keeps the scene's own shot; `U.remark` is a line that never takes her hands. |
| Faded places | `faded.js`: twelve grey corners she paints the colour back into (`PLACES`: Rooftops, Vault, Tide's Bay, city). Add one by adding a line there. Kept in the save as `faded`. Test: `tests/faded.js`. |
| World and blocking | `world.js` (`S.world.blocked`, `inVault`, `inTide`, `inUmbra`). |

## Open items and backlog

**Not done yet:**
1. **Hands-on check with real hardware.** An Xbox controller in Chrome or Edge on Windows. Also check whether the claude.ai artifact page allows mouse
   capture; if not, the game falls back to drag-to-look. Nobody has played it by hand.
2. **Blind-bot round 3 leads** (see `BLINDBOTS.md`): all looked into. The Vault and Lamplighter fixes have tests but have not been replayed by a bot.
3. **Studio download button.** Waiting on the owner's yes or no to declare `downloads`.

**Pending from the owner's list:**
- Keep polishing the playable slice before adding more. Film each part (step frames, screenshot, look) as well as testing it.
- Wren overhaul: movement, physical combat, archery, her outfits and her walk and run are done (`tests/feel-*.js`; look at
  her with `tests/booth.js`). Her jump, landing, ledge-climb and face are done too
  (`tests/feel-jump.js`; look at her faces with `tests/faces.js`). Everyone has a sculpted head now, cut
  to four kinds (`HD.PROTO` in `head.js`: heroine, pretty, elder, cute); check with `tests/heads.js`, look with `tests/people.js`.
- A character rebuild in a more polished anime-styled look, Wren first.

**Ideas noticed but not requested:**
- Controller remapping in Settings.
- Mobile frame rate is unknown; there is an `?fps` flag.

## Recent history (newest first)

- **The director** (`director.js`): every spoken line gets a shot of whoever says it. `lines()` in `story.js` calls
  `D.line`; a scene's own staged shot is kept while it shows the speaker well and comes back when the words stop. People
  turn to whom they are speaking to (`n._to`; set `n.away = true` for someone who keeps their back turned). So a new scene
  needs only an opening shot. Check with `tests/talk.js` (walks up to people) and `tests/scenes.js` (the opening scenes):
  both judge every line and photograph it if given a folder. `W.resolve(x, z, r, true)` is for cameras: over water and
  parapets is allowed. The townsfolk have their own looks (`folk5` to `folk7`); Halcyon's quay is no longer under water.

- **Everyone's faces, the Five's house, and places she has left:** `head.js` builds the whole cast (the old painted ball is
  gone; the canvas face in `rig.js` is only for portraits); beards grow off the jaw; `lod` draws a far face as one shape.
  Portraits for anyone without a drawn one are taken in a studio (`G.headshot` in `post.js`; `tests/portraits.js`).
  `house.js` is furnished (`couch`, `windowOn`, a corner for each of the Five). `batch.js` `elsewhere`: a place over ~240 m
  from both her and the camera is not drawn (the Dawnhold used to be drawn from the city).

- **The Climb, faces, and four places dressed:** jumping in `actors.js` (`jump`, `climbFall`, `catchLedge`, `mantle`,
  `landMark`) with its poses in `rig.js` (`air`, `mantle`): the rooftops and the glass pit use the same rules, so run
  `tests/hops.js`, `tests/climb.js` and `tests/feel-jump.js` after touching any number in it; the dash gap must stay too
  wide for a double jump and a ledge catch. Skirts (`stepCloth`): hang from the waist, pleats open, `offLeg` keeps the legs
  in. `ruin.js`: the Umbra's floors, great stair, lamps and Caelum's spark. `garnish.js`: grass, flowers, stones and
  shells everywhere, instanced, swaying; fewer on low graphics. Cottages, garden walls and the Dusk's ship are richer.

- **Wren and the sky:** a real walk and run (hips, heels, driving arms; `tests/feel-gait.js`); fur, leathers and a strap on
  the hunter's outfit, a star-embroidered cloak on the Dusk one, a gown that drapes; new look options in `rig.js` (`fur`,
  `guards`, `strap`, `cloakPat`, `noCape`). The sky (`makeSky` in `gfx.js`, mixed per hour by `SKY`): clouds, sun, river of stars.

- **Cost and detail:** the automatic batcher (above); far people posed less often; shadow edges hold still as she walks. The
  Ash Yard dressed with what people left (a shrine of candles, stalls, a trunk, the fountain) and the quarter beyond; the
  Training Ring with raked sand, strung lanterns, the house's timbers, ivy and balcony, and the city's roofs.

- **Prologue detail:** the scene at the foot of the Stair and Rowan's welcome reshot, a shot per speaker;
  the star's clear line; lock-on moves to the next foe and stands off to one side; the pavilion dome painted inside;
  readable thoughts and hints. `tests/film.js outDir wolves|star|dawn` photographs these stretches for looking at.

- **Opening and camera polish (from the owner's play notes):** the camera's snaps, swings and sway measured and removed;
  aiming tilts freely; the branch shot at the creek restaged so it can be made by hand; the first view is behind her;
  place names shown once and clear of her; fewer overlapping prompts; snow kept off the lens.
- **Maps and play:** the faded places (above). The Rooftops' houses have real windows, timbers, dormers and chimneys, and
  the roofs are lived on. The Vault has columns, roof ribs, floor stars, pearl lamps and swimming shoals. The true shot:
  loose within `S.T.trueShot` (0.35 s) of a full draw for one more damage. Rooftops draw calls went up about 20%.
- **Guidance patch:** the Vault's goal and marker follow the shell key (they never noticed it before) and route through
  openings (`Vt.goalPoint`); the Lamplighter's goal and marker name the glass heart once a fed lamp refuses to cut.
- **Patch:** painting near the Library's black glass turns her to face it. The Tide's Bay "snag" was checked and is not
  one. The Tidecaller's kneel pose passes alone (its earlier failure was from load).

- **Archery patch:** a free-aimed arrow lands where the reticle sits. Its drop is worked out along the path it really
  flies, the reticle finds the ground exactly and no longer stops on the camera's quarter-metre skin over the snow,
  striking while drawn empties the string at once, and `feel-bow` now really jumps to the Tide's Bay for its later-outfit checks.
- **Wren overhaul, first three passes:** movement, physical combat and archery (see Pending above).

- **Playtest prep:** click-to-capture mouse look; the Xbox pad is read first; the title points controller players to "press any button";
  controls tables lead with the controller.
- **Cleanup and bots:** dead code removed across about 30 files; blind-bot playtests; 17 findings fixed (`BLINDBOTS.md`).
- **Bosses:** every boss rebuilt on a real skeleton (the Herald, the Hound, the wardens, the Tidecaller, the Ash Warden, the Pale Alpha).
- **Chapter 4:** the Night of Glass and the Lamplighter.
- **Phones:** lines go on only by a tap (`U.touch` in `ui.js`); `tests/phone.js` holds a phone both ways round. Wide ground and crowds of one thing are cut up by place so what is behind her is not drawn (`G.tiles`, `G.cells` in `gfx.js`; the bay fell from about a million triangles to half that). More pieces means more draws: worth it for the bay's pines, not for the village's.
- **Sound and music:** waiting on ElevenLabs credits. Samples go to the user first, then the full set.

## How it stays quick (read before adding a place or a chapter)
- **Each part opens on a fresh page.** `main.js` builds the village only for the parts set in it (`NEAR`). Everywhere else `S.lite` is true: no homes, pines, wolves or villagers, and `S.actors.npcs` starts empty. A new part set in Hollowmere or its wood must be added to `NEAR`. `S.unlite()` builds the village late, if it is ever needed. `tests/handoff.js` checks all of this; to run any other test without the village, set `window.SH_LITE = true` before the page loads.
- **What she wears is guessed before she is built** (`wear` in `build()`), so she is only built once. A part that dresses her in something new should be added there. A wrong guess is only slower.
- **Nothing is drawn under a full black fade.** `S.ui.fade(false)` draws the first picture before it lifts. While a title card is up, `S.gfx.ready()` gets the paints ready.
- **Shadows** are refreshed every other frame on Medium and below. Parts of a person smaller than a dot of the shadow map do not cast one.
- **People off the screen** are posed one frame in six while she is playing. In a scene everyone is posed every frame (easing them off made them tremble).
- **build.py** takes the comments and spaces out with esbuild, through npx. `python3 build.py --plain` leaves them in, for reading line numbers.

## Hands (`src/hand.js`)
- One modelled hand in four kinds (woman, man, elder, child), made on first use and shared by everybody. `S.hand.rig` hangs its joints from a wrist, `S.hand.skin` puts the skin on, `S.hand.pose` moves it. The poses are in `S.hand.POSES`; which one is used when is decided near the end of `animate()` in `rig.js`.
- `J.gripR` / `J.gripL` is the middle of the closed fist, its z axis along the handle, toward the thumb. The `grip` pose is worked out by `wrap()` for a knife's handle.
- Anything carried: `S.hand.carry(J, 'R', group, how)`, with `how` one of `staff` (stands on the ground), `broom` (through both hands to the floor) or `level` (hangs or stands upright, whatever the arm does).
- `tests/hands.js` checks all of it.

## Hair that is not Wren's or the long styles (`src/mane.js`)
- Short, swept and loose hair is grown lock by lock along the skull. Styles, by `hairStyle` in `LOOKS`: `dusk` (Caelum), `morning` (Rowan, lords), `drawn` (Vesper: a tail), `crop`, `parted` (Thane), `tumble` (the harpist, children). A style is a hairline, a direction it is combed, and rows of roots. Shapes are shared; colours come from `hair`, `hairL`, `hairD`.

## Stairs
- For somebody walking on a stair in a scene, set `n.stair = { x0, z, run, rise, top, n, u, to, sp }` (see `A.stairStep` in `actors.js`): one foot to a tread, smooth all the way. Works for Wren too (`p.stair`). `onStep` is called as each foot comes down. Never walk anyone down steps with `walkTo`.
- Rowan's coming (`dawn()` in `story.js`) is the model for a filmed scene: `beat(seconds, lines)` holds each shot, `onto(tread, speed)` moves him between shots, `withHim(...)` is a camera that goes along. `tests/stairs.js` checks it.

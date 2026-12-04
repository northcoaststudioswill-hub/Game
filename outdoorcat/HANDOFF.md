# Outdoor Cat: handoff for the next agent

Read this first, then README.md. The README is the player-facing guide and the full file list. This page covers how
the code is put together, the house rules, and where two-player play stands.

## What it is

Outdoor Cat is a single-file browser game. You are a house cat on short trips into the neighborhood: grab loot, avoid
heat and get home. It has a deep home base (the yard, the house, the Den, Grandpa's shed, Sprout) and couch co-op for
2 to 4 players. **Two-player split screen is the owner's top priority.** Every solo feature has to work for two, and a
friend must be able to jump in or drop out at any time.

## Layout and build

```
Game/
  rootdeep64/src/      shared engine (renderer, input, animation rig). DO NOT EDIT: other games use it.
  outdoorcat/
    src/shell.html     the page; /*@include x.js*/ and /*@engine x.js*/ list every script IN ORDER
    src/*.js           the game, one concern per file
    build.py           concatenates into index.html (python3 build.py)
    index.html         the built game, committed, and also the published artifact
    test/*.js          Playwright tests and bots (node test/x.js)
    docs/              the character editor, the playsheet and the bot review pages
```

- build.py applies a few small patches to engine.js and input.js at build time, such as split-screen viewports and
  the HUD height. Each patch asserts its target exists exactly once. If the engine changes upstream, the build fails
  loudly; fix the patch in build.py, never the engine file.
- Script order matters, because later files wrap earlier ones. The tail of the order is
  `... coop2.js buddy.js shed.js family.js wayout.js sofa.js pad.js main.js`. sofa.js wraps almost everything, so
  it must stay late.

## House rules (from the owner)

- Commit after each round of work, then rebuild index.html.
- Republish the artifact https://claude.ai/artifact/MR9J9exQSEQoPGoDGXY9Xh using the same file_path
  (`outdoorcat/index.html`) so the URL stays the same, and send the built file to the owner.
- **Push only when the owner says "push".** Branch: `claude/extraction-shooter-pve-game-pxyjj8`. No pull requests.
- No model IDs in commits or code. Debug scripts and screenshots go in a scratch directory, not the repo.
- Canon names (Will, Erin, Marcus, Louie, Grandpa Joe) are the owner's characters and are fine to use. Don't add any
  other real-world names, addresses or coordinates.

## Running tests

```
python3 build.py
node test/dropin.js                                   # drop in / drop out, ~40 checks, start here
ls test/*.js | grep -v bots.js | xargs -P 3 -I{} sh -c 'timeout 900 node {} >/tmp/$(basename {}).log 2>&1; echo "$? {}"'
BOTS=3 node test/bots.js 3 7                          # blind bots (they don't know the map or the story): bots, trips, seed
JUMP=1 BOTS=3 node test/bots.js 3 7                   # plus a friend who keeps jumping in and out
node test/coopbots.js                                 # two cats playing a trip together, home and out again
```

- Tests drive the page through `window.__oc` (built in main.js under automation). `__oc.step(dt,n)` runs input and
  update only, with no drawing. A test that needs a picture calls drawScene/drawHud itself.
- Known flakes: weather.js (the Halloween kids count), and cines.js and homeup.js under parallel load. Rerun them
  alone before you chase them.
- Screenshots land in test/shots/. Look at them: several bugs this project had were only visible on screen.

## Architecture in five minutes

**The wrapper pattern.** Most features hook in by wrapping an earlier function:
`(()=>{const f=fn;fn=function(){...f.apply(this,arguments)...}})()`. For some functions the file uses
`eval(name+'=w')` to reassign one held in a top-level binding. To find everything that touches a function, grep for
its name across src/. Later files win.

**State.** `state` is a string such as `home`, `house`, `denin`, `shedin`, `raid`, or a menu like `stash`, `tree`,
`talk` or `pause`. Each state has an update function and a draw path. `C` is the current cat, `IN` the current input,
`PROMPT` the current A-button prompt, `CAM` the camera, and `SV` the save.

**Input (engine input.js plus pad.js).** Devices are kb1, kb2 (arrows , . / M N Backspace, only when kb2On), touch
and gp0..3. `readIn()` merges every device. `readDev(d)` reads one device and gives p-prefixed press flags.
`pressed()` reads from `menuDevs()`, which is `[menuDev]` whenever `menuDev` is set. This is how a menu belongs to
one player.

**Couch play during a trip (couch.js).** `PARTY` holds the players and `useP(p)` swaps per-player RUN fields (via
PSWAP) so the solo code runs for each cat in turn. `C0` is player one's cat. `coop()` is true when more than one
player is on a trip. Split screen uses `views(n)`, `RN.view` and `RN.asp` for the 3D viewport, and `soInView` to
re-aim the HUD canvas `hx` per view. couch.js also has spaces (`SP`, `spaceUse`, `spOf`), revives and the party end
screen. coop2.js, buddy.js and teamjobs.js add team jobs, calls, the buddy system and the trip-together extras.

**Drop in, drop out (sofa.js, the newest layer).** This file is what makes two players work everywhere:

- `SOFA[]` holds the friends at home. Each entry is `{seat, dev, look, c, prompt, hold}`, with its own cat `c` and
  look. Player one is a virtual merged device `P1V`. `P1DEV` is player one's real device; it switches only after 3s
  idle (`SOUSE`), so a friend's A never steals it.
- **Joining** (`soJoinDev`): kb2 joins with `,`; a free pad joins with START (A on a free pad shows a hint); kb1
  joins with Enter only when player one is on a pad; touch never joins. Looks are remembered in `SV.party`.
- **Rooms** (`SOROOM`, `soStep`, `soScene`): at home every cat gets its own step with its own input, prompt and
  camera. Going through a door (the cat door, the Den, the shed) gathers everyone (`soGather`).
- **Menus in your own half** (`SOHALF`, `soHalf`): whoever opens a menu is the lead (`LEADQ`, or player one). The
  menu draws in their half and `menuDev` is their device. `soStepOthers` keeps the other cats walking in their halves.
  Snapshots of LOU/KY/KIN keep a friend's step from disturbing world state.
- **The A after the step**: a wrapper on homeUpdate, houseUpdate, denInUpdate and shedInUpdate re-runs A after the
  step, so a press on the same frame you walk into range uses a fresh prompt (this fixed a blank 'shed' state).
- **Trips**: the gate (deployUpdate) sends every sofa cat out with `partyStart`. `tripJoin` turns a solo trip into
  a party mid-trip, and `tripLeave` (hold START for 1s) banks that cat's loot and goes back to solo when only one is
  left. `partyLeave` brings everyone home together.
- **Feel**: seat-colored rings, name tags in the other half, one shared banner, and the cuddle (`SOCUD`: two still
  cats close together for 2.5s purr, +10 XP once a day; blocked for a few seconds after a join or a door).

**Home systems.** shed.js has Grandpa Joe's shed, fixing it, plots and the story cards (`SHREAD`), with the
`shedAct(T)` dispatcher. family.js has Will and Erin, gifts and Sprout the kitten. homeup.js, denlook.js and
yardlife.js cover the home upgrades, the Den and the yard.

## Two players: where it stands

Works and is tested: join and leave anywhere at home or on a trip, split screen in every home room, everybody's own
prompts and menus, the friend's own pause menu (YOUR CAT edits their cat, LEAVE THE COUCH), out the gate and home
together, mid-trip join, Sprout on party trips, the lobby path, and the pad rules. The bots (blind, JUMP and coop)
run clean with no page errors.

Rough edges and next ideas, roughly in priority order:

1. **A dynamic camera.** When the two cats stand close together, merging into one screen (the way couch games
   unsplit) would feel great. Right now the screen is always split while a friend is in.
2. Pause and YOUR CAT still take the whole screen. They could open in the half of whoever opened them, like the
   other menus.
3. Player one can't drop out and hand the game to the friend; only friends leave.
4. Touch is player one only; a phone can't be a second player.
5. YOUR CAT for a friend only opens from the yard's pause menu, not from rooms.
6. The LOU/KY/KIN snapshot in `soStepOthers` throws away anything a non-lead cat changes in the dog, key or kin state
   while a menu is open. That's harmless today, but watch for it if friends get new interactions.
7. Some lead-view scenes advance animations twice per frame (ADT); it's barely visible.
8. Menus in your half are built for any number of seats but only tested with two players. Test 3 to 4 players before
   claiming they work.
9. The cuddle hearts are small at phone width; they could be bigger, or shown as a HUD icon.

## Where to look when something breaks

- A blank screen in a state: something set `state` to a value with no draw path. Grep for `state=` near the last
  prompt, and look at shedAct's fallback.
- Input going to the wrong player: check `menuDev`, `P1DEV` and `SOUSE`, and whether `soHalf(state)` cleared on exit.
- The friend's view looks wrong: soScenes and the drawHud split loop in sofa.js. That loop temporarily swaps `SV.cat`
  to the friend's look, so code that reads `SV.cat` during the loop sees the friend. The loop sets `soP1Name` before
  the swap for exactly this reason.

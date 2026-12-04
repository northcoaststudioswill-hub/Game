# Drawerbound: handoff for the next agent

Read this first, then `DESIGN-NOTES.md` (the full history, newest at the bottom) and `CHARACTER-BIBLE.md` (who each toy is).

**What it is:** a 3D party board game for up to four players (couch, controllers, keyboard or touch). Twelve toys live in a junk drawer. You move around a board collecting fans, play a minigame every round, and the first toy to escape the drawer wins. There are 21 minigames, and most of them are physics brawls. Everything is drawn in code with three.js, with cannon-es for physics, and the whole game builds into one HTML file.

**State at handoff:** v4.16 on branch `claude/magical-clarke-nulh3l` of `northcoaststudioswill-hub/Game`, in the `drawer/` folder. It is playable from title to ending, and every test passes (see the runbook below).

---

## 1. Rules from Will (the owner)

These hold for every session. Follow them unless Will says otherwise.

- **Decisions go through question cards** (AskUserQuestion): four questions per run, multi-select where the choices can combine, with the recommended option first and marked "(Recommended)". Ask before building anything big; don't guess at direction.
- **Commit and push** to `claude/magical-clarke-nulh3l`. End commit messages with the attribution lines the session gives you. **Never put a model name** in commits, code, comments or artifacts.
- **Publish only when Will says so.** Publishing means both the standalone game artifact and the North Coast Arcade (section 6).
- **Characters stay family-friendly, with no real people's names.** The cast are household junk (a battery, a crayon, a paperclip...). Keep the tone gentle and silly.
- Will reads short updates. Say what changed in plain words, not code.

## 2. Build and run

```
cd drawer
python3 build.py          # src/shell.html + vendor + every src/*.js  ->  drawer/index.html (about 1.7 MB)
node tests/syntax.js      # checks every built script parses
```

Open `drawer/index.html` in a browser; no server is needed. **Always rebuild after editing `src/`**: the tests and the artifact all use `index.html`.

Useful URL switches (add them after `index.html`):

| Switch | What it does |
|---|---|
| `?test` | All-CPU, fast countdowns, no hit-stop. Used by the test rig. |
| `?mini=brawl` | Plays one minigame on repeat (any id in `MINIS`). Add `&cast=coin,moth` to pick the toys. |
| `?school` | Straight into Fight School. `&schooltoy=crayon&schooldummy=seed` fixes the toys. |
| `?shop=300` | Straight into the toy shop, with account 1's bank topped up to 300 coins. |
| `?toys` | The whole cast on a stage. Add `&looks=13` for hats, outfits and colours, `&dance` to dance, `&spin` to spin. |
| `?findemo` | Straight to the ending show, with a made-up game. |
| `?turns=5`, `?speed=3` | Board length and game speed (tests). |
| `?recall` | CPUs also record to accounts (tests). |
| `?touch` | Forces the on-screen controller. |

Keyboard 1: WASD to move, Space = A, G or Q = B, E or R = X, F or Left Shift = Y, C = RB, Enter = Start, 1–4 = emotes. Keyboard 2 uses the arrow keys. Xbox pads work through the Gamepad API.

## 3. Architecture map

### How the build works
`build.py` reads `src/shell.html` (the page, the canvases and the CSS) and replaces each `/*@include file.js*/` line with that file's text, in order. Everything shares one global scope: no modules and no imports. **Include order matters**, because a file can only use top-level `const`s from files above it at load time (functions are hoisted, so calls are fine). The order is:

core → touch → music → three3d → toys → traits → acting → acting2 → refine → party → clobber → styles → pickups → show → audio2 → dress → edges → pergame → ragdoll → physrun → props → minis → minis2 → minis3 → board → cameos → profiles → combat → shop → school → screens → finale

### What each file owns

| File | Owns |
|---|---|
| `core.js` | The canvas, the frame loop (`frame()`, with hit-stop and slow-mo), input for pads, keyboard and touch (`IN[dev]`, `sin(seat)`, `pollInput`), `SEATS`, the pause menu, and drawing helpers (`txt`, `panel`, `btnIcon`, `rr`, `wrapText`). |
| `touch.js` | The on-screen controller for phones. |
| `music.js`, `audio2.js` | The Web Audio band (`playMusic`, `sfx`, `tone`, `noise`), the minigame songs, the crowd and the announcer. |
| `three3d.js` | The renderer, `makeWorld`/`setWorld`, materials (`mat()`, cached), shapes (`mk`, `roundedBox`, `GEO`), particles and the camera. |
| `toys.js` | `CAST` (the 12 toys), `makeToy`/`toyTick` (rigs, limbs, wobble, faces), and cosmetics: `HATS`, `FITS` (outfits), `TINTS`, `makeHat`, `makeFit`, `applyLook`. It also renders the portraits (`drawPortrait`). |
| `traits.js` | Each toy's four traits (they add up to 12), `SPECIALS` (RB), `ATTACKS` (how each toy punches) and emotes. |
| `acting.js`, `acting2.js` | Personality in motion: idles, taunts, win and lose lines, movement tech, moods and stances. |
| `refine.js` | Minigame feel: the input buffer, CPU style, commentary, and the start of a fall (`fallStart`). |
| `party.js` | Falling off a stage as a show, the ghosts, and the instant replay. |
| `clobber.js` | Haymakers (hold X), dizzy, knockouts and carrying knocked-out toys. |
| `styles.js` | Per-toy grabs, throws (`GRABSTYLE`) and air attacks. |
| `pickups.js` | Weapons and power-ups that drop into arenas. |
| `show.js` | Intro drops, the finish photo and the highlight reel. |
| `dress.js`, `edges.js` | Arena junk, lighting moods, the player tags over toys, and glowing stage edges. |
| `pergame.js` | Per-game goal pictures, round twists (`pickMod`) and sweeping hazards. |
| `ragdoll.js`, `physrun.js`, `props.js` | Physics: active ragdolls, every fighter as a cannon-es ball body (`physRunInit`/`physRunRead`/`physRunPost`), and loose props. |
| `minis.js` | **The core of the minigames:** `makeRunner`, `runnerInput`, `stepRunners` (move, jump, punch, grab, throw, hang) and `drawLabels`, plus 13 minigames (`MINIS.brawl`, `.mug`, `.fan`...). |
| `minis2.js`, `minis3.js` | The trait showcase games, and the 1-on-1 duels. |
| `board.js` | The board game: `newGame`, `playGame`, spaces, hangouts, tricks, duels and the way-out path. `G` is the live game. |
| `cameos.js` | Toys who aren't playing wander the board. |
| `profiles.js` | Four saved accounts in localStorage (`drawerbound.profiles.v1`): records, the bank and owned cosmetics. `rec()`/`recU()` record a stat, and also feed the fight stats and the ending awards. |
| `combat.js` | v4.13+ arena combat: stamina, the dodge roll (Y), headbutts, the dizzy meter, hit-stop, hit direction (`hitMod`), CPU fight styles and grudges (`cpuFight`), physics sounds and the fight-stats card. |
| `shop.js` | The toy shop (X on the title screen): `SHOP` items and prices, and `owns()` for what an account may wear. |
| `school.js` | Fight School (B on the title screen): nine lessons with a scripted sparring dummy (`dummyBrain`). |
| `screens.js` | Title, join and character select, how-to-play, the minigame intro/play/finish wrapper (`runMinigame`), and `main()`. |
| `finale.js` | The ending show: the escape, the awards and the tape. |

### The flow of a game
`main()` (screens.js) → `titleScreen` (A play · Y records · X shop · B school) → `joinScreen` (seats, toys, looks, accounts) → `howToPlay` → `playGame(turns)` (board.js), which loops over rounds and calls `runMinigame(id, seats)` each round → `finaleShow` → back to the title.

### The data you'll touch most
- **`SEATS[i]`**: `{ dev, cpu, char, look: {hat, tint, fit}, prof }`. Seat `i` is player `i`, and `COLORS[i]` is their colour.
- **A minigame object `g`**: `{ world, us: [runners], t, limit, done, ranks, update(dt), draw() }`. `window.__g` is the one running.
- **A runner `u`** (from `makeRunner`): its position `x, y` (pixels, flat plane; y points toward the camera), plus `mvx/mvy` (steering), `kx/ky` (knockback), `z/vz` (air), `face`, `stun`, `daze`, `dizzy`, `ko`, `sta` (stamina), `holding`/`heldBy`, `hang`, `out` (≥0 once out), `alive`, `toy` (the 3D toy), `pb` (the physics body) and `ai`.
- **Coordinates:** world units = pixels × `S3` (1/50), centred on `g.CX, g.CY`.

### Hooks between files (where to plug in)
- **Every frame, for every runner in a fighting game**, `stepRunners` (minis.js) runs: `runnerInput` → CPU logic (`cpuStyle`, `cpuEdgeSense`, `pickupCpu`, `cpuClobber`, `goofTick`) → `combatPre` (combat.js) → movement → jump and dropkick → `clobberCharge` → punch → grab and throw.
- **A punch landing:** `dodged` → `hitMod` → `hitLanded` → `hayHit`/`dazeHit`.
- **Recording a stat:** `recU(u, 'hits')` saves it to the account, and also to `fightTally` (the fight-stats card) and `gameTally` (the ending awards).
- **Physics:** `physRunRead` copies the body into `u.x/u.y` at the start of a runner's step, and `physRunPost` pushes rule changes back to the body. **To teleport a runner, also move `u.pb.position`**, or the body pulls it back on the next frame.
- **Falling out:** `ringOut` (grab the ledge or fall) → `knockOut` → `fallStart` and the fall show.
- **A scripted runner:** set `u.dummy = fn(u, dt) → input`. The CPU code then leaves it alone (see school.js).

## 4. Gotchas (each has cost real time)

1. **Never put a `//` comment in the middle of a line of code.** Several files pack a lot onto one line, and an edit that adds `// note` in the middle swallows the rest of the line. The game then fails to load, and the only symptom is a test timing out. Put comments on their own line, or at the very end of the line.
2. **Rebuild before testing.** The tests load `drawer/index.html`, not `src/`.
3. **`page.waitForFunction` with an argument didn't work reliably here.** Poll with `page.evaluate` in a loop instead (see `tests/pad.js`). Menu presses should be short taps (about 250 ms), because holding a direction auto-repeats.
4. **Headless tests run slowly** (swiftshader software rendering). The game caps a frame at 0.05 s, so the game clock runs slower than real time. Hold keys for 150–250 ms (`down`, wait, `up`): a 60 ms tap can fall between two frames and never register. Timing-sensitive checks (like the dodge window) need slack.
5. **Each round starts with a short dash cooldown** (1.5 s in Brawl). A roll pressed in the first second does nothing; that's expected.
6. **Teleporting a runner in a test** needs the physics body moved too (see section 3).
7. **Apostrophes in single-quoted JS strings** break the build's parse. Write "it is" or use `\'`.
8. **The ragdoll test** very rarely reports a joint gap of 0.3–0.45 for a single frame. A re-run gives 0.001, and the drawn gap stays 0. It is a known physics blip that you can't see on screen.
9. **`profSave()` does nothing in `?test`**, so tests never write over real accounts.
10. **Shared CPU code:** a CPU change in `combat.js` or `refine.js` affects every fighting minigame. Run a few CPU games after any change there.

## 5. Test runbook

All tests are in `drawer/tests/`. Run them with `node tests/<name>.js` from `drawer/`. They use the Playwright and Chromium that are already installed. Run several at once in separate processes; most take 1–10 minutes.

| Test | Checks | Passing looks like |
|---|---|---|
| `syntax.js` | Every built script parses | `all scripts parse` |
| `cpu-game.js` | Three whole all-CPU games | Three games finish, `no errors` |
| `playthrough.js` | Two humans (keyboard and pad) play title → board → minigames → winner → title | Finishes back at the title, zero errors |
| `pad.js` | A fake Xbox pad joins and plays | Seats listed, `no page errors` |
| `pause.js` | Splash, the turns setting, pause, help, resume | All steps OK |
| `records.js` | Account records during a real game | No errors, records counted |
| `school.js` | Fight School: all 9 lessons with real key presses, graduation, respawn | 9 × `passed`, `graduated: true`, `no page errors` |
| `stress.js` | Carrying and limbs under stress | Worst stretch ≤ 2.5×, no breaks over 0.05 |
| `limbs.js` | Every toy in every animation | All 12 toys gap 0 |
| `ragdoll.js` | Joints in 18 physics minigames | Worst gap about 0.001 (see gotcha 8) |
| `perks.js`, `exit-rules.js`, `landmarks.js` | Board rules | All pass |
| `ledge-fight.js` | Ankle pulls and finger stomps on ledges | Both work |
| `mini-stats.js` | How long minigames last, CPUs using specials | No errors |
| `phone.js` | iPhone layout, upright and sideways | Screenshots, no errors |
| `clip.js`, `board-clip.js` | Toys inside scenery, board tiles overlapping | Nothing reported |
| `shots.js`, `mini-shot.js`, `look.js`, `show.js` | Screenshots for eyeballing | Look at the pictures |

After any change, run at least `syntax.js`, `cpu-game.js` and one test for the area you changed. Before publishing, run the whole table.

## 6. Publishing

Publish only when Will asks. Both places get updated:

1. **The standalone game:** https://claude.ai/artifact/Q6H3necSCWEKtAQQhmNdDb. Publish `drawer/index.html` to that URL with the Artifact tool. Read it first if the session hasn't published it yet.
2. **The North Coast Arcade:** https://claude.ai/artifact/XDSKCj4ppXmMLvVL4RVzys.
   - Read it first. The page is `index.html`.
   - The game lives at `games/drawerbound/index.html`, and its catalog entry is in `hub/catalog.js` (the `id: 'drawerbound'` item).
   - To update: read `hub/catalog.js` from the arcade, then bump `status` ("Playable · v4.16"), `updated` and the Version fact. Update the controls text if they changed, and append a sentence on what's new to `desc`.
   - Publish the arcade page with `files: { "games/drawerbound/index.html": <drawer/index.html>, "hub/catalog.js": <edited catalog> }`. Leave every other arcade file alone.

## 7. Ideas backlog (ranked)

Ask Will before starting any of these; they're suggestions, not promises.

1. **Quick rematch.** After the results, offer "Rematch with the same toys". *Hook:* the end of `main()`'s loop in screens.js; keep `SEATS` and skip `joinScreen`.
2. **Fight School rewards.** Graduating could give the account a free Graduation cap, and a per-lesson best time. *Hook:* `schoolRun` in school.js (seat 0 has no account yet; add an account pick to `fightSchool`), and `profiles.js` `owned`.
3. **Practice for every minigame from a menu**, not just the URL switch. *Hook:* `main()` already has a `?mini=` practice loop; give it a title-screen entry.
4. **Balance pass with data.** Run 50 CPU games and log win rates per toy and minigame, then tune `TRAITS`/`FIGHTSTYLE`. *Hook:* `tests/cpu-game.js` and `window.__minilog`.
5. **More shop content with unlock goals.** Items that unlock from records ("win 10 Brawls") rather than coins. *Hook:* `SHOP` in shop.js, plus a check against profile records in `owns()`.
6. **New arena with hazards.** A fifth BRAWL-kind game. *Hook:* copy `MINIS.brawl` (minis.js) as a template; add it to `PHYS_GAMES` and `FALL_OFF_GAMES` if it uses physics or edges; give it a goal picture in pergame.js.
7. **Accessibility:** a colour-blind palette for `COLORS`, a "reduce shake and flashes" option (`SHAKE`, `HITSTOP`, `slowmo`), and rebindable keys. *Hook:* core.js, plus a settings page from the pause menu.
8. **Performance on low-end phones:** a "low" quality switch that turns off shadows and ragdolls on the board. *Hook:* `three3d.js` (`R3.shadowMap`) and `ragdoll.js`.

## 8. Where things are

- `drawer/src/`: source (edit these). `drawer/index.html` is the build (commit it too).
- `drawer/DESIGN-NOTES.md`: every version's notes. Add a `## v4.xx` section for each update.
- `drawer/CHARACTER-BIBLE.md`, `LORE-BIBLE.md`: the cast and the world. Keep new content consistent with them.
- `drawer/GUIDEBOOK.html` (built by `guidebook/build.py`) and `PLAYSHEET.html` (`playsheet/build.py`): printable player guides. They don't yet cover v4.13+ combat or Fight School.
- `drawer/docs/`: old screenshots and an expert review.
- The rest of the `Game` repo (Pocket Lantern, `muse/`, `v0.1/`) is separate work; leave it alone.

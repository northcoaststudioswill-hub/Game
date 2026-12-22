# OOPS IN ADVANCE: handoff

For whoever picks this up next. Read in this order:
1. **[HOW-TO-PLAY.md](HOW-TO-PLAY.md):** what to send to players, and how they open it.
2. **[LORE.md](LORE.md):** the world, the cast, the season and **the rules (§1)**. Read the rules before writing anything.
3. **[SCRIPT.md](SCRIPT.md):** every line in the game, in order, generated from the game's own data.
4. **[README.md](README.md):** the long feature tour: every mode, menu, collectible and system, with tables.
5. This file: how it's built, how it's tested, how it ships, and what's left.

---

## 1. What it is

A single-file HTML5 platformer, `index.html` (about 750 KB), made in the style of a TV sitcom.
- **Content:** Season 1, seven episodes of eight acts each, so 56 acts. The act types are side-on platforming, runs into the screen, chases toward the camera, CAMERA TWO (mixed 2D/3D) acts, cutaways played as other cast members, and bosses.
- **Around the acts:** staged cutscenes, quick jobs, the couch vote, Mort's wheel, Brick's Market and the *Who's That J?* quiz.
- **Platforms:** phone (upright or sideways), keyboard and mouse, and any controller.
- **Self-contained:**
  - no network requests at all;
  - fonts are embedded (SIL OFL);
  - sound and music are synthesized live with WebAudio;
  - all art is drawn in code on a canvas, with no image files.

## 2. Files

```
index.html          the built game: this is what you send
build.py            stitches src/ into index.html
src/shell.html      page shell: meta tags, icon, CSS, touch controls, /*@include*/ markers
src/fonts.css       the two fonts as base64 @font-face
src/*.js            the game (≈8,200 lines), see README "Building" for what each file holds
tests/              Playwright test scripts (see §5)
HOW-TO-PLAY.md      for players
LORE.md, SCRIPT.md  for writers
HANDOFF.md          this
shots/, scr/        older screenshots
```

**Build:** `python3 build.py`. It replaces each `/*@include name*/` in `src/shell.html` with `src/name` and writes `index.html`. Nothing else runs at build time: no npm, no bundler, no minifier. The scripts are concatenated into one `<script>`, in the order `shell.html` lists them, and they share one global scope. That order matters: later files use earlier globals.

**Edit, then rebuild, then test.** Never hand-edit `index.html`.

## 3. How the code works

- **Screen:**
  - A 480×270 logical canvas (`VW`, `VH`), scaled to fit.
  - Fixed-step update at 60 Hz: `step()` in `game.js` and `draw()` in `draw.js`, driven by `frame()` and `requestAnimationFrame`.
  - Both are wrapped by `oops(err)`. An exception is reported once, through a deferred throw, and the loop keeps running.
- **State machine:**
  - `G.st` is one of: `title`, `ui` (all menus), `menu`, `ep`, `cards` (cutscenes), `actcard`, `play` (side-on), `run` (runs and chases), `pause`, `dead`, `over`, `couch`, `wheel`, `bonus` (*Who's That J?*), `clear`, `credits`, `turn`, `nobody`, `dev`.
  - Each state has a branch in `step()` and in `draw()`.
- **Menus:**
  - `SCREENS` in `menus.js` is a table of screens, each with `items(f)` returning rows. `uiPush(id)` and `uiPop()` manage a stack.
  - Rows are drawn and hit-tested by one renderer, so mouse, touch, pad and keys all work the same way.
- **Story data:**
  - `story.js` holds `EPISODES` (titles, goals, acts, cold opens, endings, bosses), the booth lines, `DIANE_NOTES`, `CREDITS`, `POSTCREDITS`, `TIMELINE` (Mort's garden) and more.
  - Story cards are `{ who, text }` or `[who, text]`.
  - `scene.js` stages them: sets, blocking, camera, bubbles and the typewriter (`reveal()`).
  - Cast keys map to display names in `NAME` and to colours in `COL`.
- **Acts:**
  - Side-on maps are built from a kit of set pieces in `acts.js` (`ACTS` lists each episode's acts) and `levels.js` (each Act 1).
  - Runs and chases are in `run.js`: a pseudo-3D track builder, its camera and the per-world set pieces.
  - The CAMERA TWO acts are in `camera2.js`, the cutaways in `cutaway.js` and the bosses in `boss.js`.
- **Background life:**
  - `extras.js` handles the cast in the back of the shot, the wildlife, the weather and the drive-bys.
  - `town.js` holds the lore props, Gary's sentence and Linda.
  - `couch.js` runs the couch, the wheel and Volt.
  - `season.js` covers the market, the end of each episode, Extras, access and assist, and *Hold That Note!*
- **Input** (`engine.js`, `ctl.js`, `shell.html`):
  - keyboard (with remapping);
  - mouse;
  - Gamepad API, including non-standard pads;
  - touch, with the round d-pad and buttons as DOM elements, in an upright "handheld deck" layout or a sideways overlay.
  - `INPUT` tracks which one was used last, so the button prompts follow it.
- **Saves:** all in `localStorage`:

  | Key | What it holds |
  |---|---|
  | `oia-slot-1`, `oia-slot-2`, `oia-slot-3` | The three save files (JSON) |
  | `oia-slot` | The current file |
  | `oia-save` | The legacy single save, migrated into file 1 |
  | `oia-set` | Options, kept per browser |
  | `oia-mute` | Mute |
  | `oia-dev` | Dev menu settings |

  - `SAVE` is the live file and `writeSave()` writes it.
  - Saving happens at every checkpoint and act.
  - `epPct()` and `totalPct()` work out completion.
  - `SAVE.timeline` records that Mort's garden has played. It plays from `toMenu()` as soon as `totalPct() >= 100`.
- **Pausing:** a `visibilitychange` listener pauses play and runs and suspends the audio context. Unplugging a controller also pauses, unless that's switched off in Options.
- **Dev menu:** open the file with `?dev`, then press `` ` `` or F2. See README, "Dev menu".

## 4. Changing the writing

- **Where lines live:**
  - Most lines are in `story.js`.
  - Background chatter is in `extras.js` and `town.js`.
  - Quick jobs are in `moments.js`.
  - Couch votes are in `couch.js`.
  - Market and Extras text is in `season.js`.
  - Booth and news lines are in `show.js`, `story.js` and `scene.js`.
  - `grep -rn "the line" src/` will find any line.
- **Fit:** text has to fit a 480×270 screen. Run `tests/fit.js` after any writing change. It measures every caption, bubble and menu row against its box and prints anything too wide.
- **Regenerating SCRIPT.md:** it's generated, so don't edit it by hand. The generator scripts are in `tools/` (see §7).

## 5. Testing

Everything is Playwright + Chromium, headless, driving the real game in `index.html`.

**Setup:**
- Node 18 or later.
- `npm i playwright` somewhere on your path.
- `npx playwright install chromium`.

**Running a test:** run each script from the repo with `node tests/<name>.js`.
- A script loads `../index.html`. Set `GAME_FILE=other.html` to point it at a different build in the same folder.
- Screenshots and output go to `tests/out/`.
- A test passes when it prints no `FAIL` lines and its `errs []` is empty.

**The regression suite.** Run all eight before every send. It takes about 30 to 40 minutes in total.

| Script | What it checks |
|---|---|
| `story.js` | Plays the whole season in order through the real state machine: every act, card, ending and credit, with checks on state as it goes |
| `padtest.js` | Every menu and mode, driven by a controller only |
| `momtest.js` | Every quick job, on each input. Its touch "park" check is timing-flaky in the bot (not the game); re-run if only that fails |
| `devices.js` | Phone, tablet and desktop sizes, upright and sideways: layout, controls, captions |
| `season.js` | Market, J tokens and the tab, the end of each episode, Extras, saves, copy and erase, migration |
| `upright.js` | The upright phone "handheld" deck |
| `xbox.js` | Xbox pad mapping, button prompts, rumble, unplug-to-pause |
| `together.js` | Mixed inputs: switching between touch, keys and pad mid-game |

**Other checks:**

| Script | What it checks |
|---|---|
| `fit.js` | Text-fit audit (see §4) |
| `soak.js` | Memory over a long session. Heap was flat at about 13 MB |
| `offline.js` | Loads with all network blocked, as on an iPhone opening the file from Files |
| `ftue.js` | A first-time phone play-through, with screenshots |
| `sweep.js`, `sweepp.js` | Touch screenshots of every mode, sideways and upright |
| `devs.js` | Screenshots on named devices |
| `perf.js`, `prof.js`, `cnt.js` | Frame time and CPU profile per mode, and draw-call counts |
| `naive.js`, `pit.js` | A naive player bot, and the first pit's fairness (a normal tap clears it) |
| `garden.js` | The 100% unlock path (Mort's garden) |
| `full.js` | A long full-run smoke test |
| `icon.js` | Renders the Zeke icon used for the favicon and home-screen icon |

**Tip:** don't rebuild `index.html` while a test is running against it. To try a change, build it to another file and set `GAME_FILE`.

## 6. Shipping

- **To a person:** send `index.html` (rename it `oops-in-advance.html` if you like) along with HOW-TO-PLAY.md. On iPhone they save it to Files and choose **Open in Safari**.
- **Online:** it's also published as a Claude artifact: https://claude.ai/artifact/ABRvLEiP2Lp4LtvxqiJTSf. Republish by uploading the new `index.html` to the same artifact.
- **Source:** github.com/northcoaststudioswill-hub/Game, folder `oops-in-advance/`, branch `claude/fervent-mayer-2d3zr1`.

**Before every send:**
1. `python3 build.py`.
2. Run the regression suite.
3. Run `fit.js`.
4. Play a few minutes on a real phone.
5. Grep for the no-go names in LORE.md §1. The search must come back empty:

   ```
   grep -rniE "pocket lantern|monkey|\bwill\b|erin|marcus|derek|louie|bottie|bibi|\bmama\b|gas guy|hank|piper|merv|soggy|pappy|oracle" src/
   ```

   "will" also catches the ordinary word. Read the hits; don't just count them.

## 7. Known limits and open items

- **Never tested on a real iPhone or Android by us.** Everything is checked in headless Chromium with device emulation. Safari-only quirks (audio unlock, Files and Safari opening, home-screen mode) have been handled from the docs, not seen on a device. That should be the first thing a new owner does.
- **Performance** was measured headless only, where drawing is software and fill-bound. Runs cost about twice what side-on play does. Real phones should be faster, but nobody has measured one.
- **Play time** of 3 to 4½ hours is an estimate from bots, not from timed players.
- **Two bot checks are timing-flaky** (not game bugs): momtest's touch "park" check, and now and then devices.js's four touch checks inside a run. Re-run the one script; they pass on a second go.
- **Lore questions are open** (LORE.md §9): Kael versus Edric Sorrel, and Gary's sentence count in Episode 3.
- **Saves are per browser.** Clearing site data erases them, and there's no export.
- **Next ideas:**
  - Episode 8 on the *Hold That Note!* stage (the post-credits scene sets it up);
  - a save export and import code;
  - timing real players;
  - a real-device performance pass.

## 8. How this was worked on

- Play it on a phone. Most bugs this season were found by looking at phone screenshots, not by reading code.
- Test after every change with the suite above, and fix what the bots find before adding anything.
- Every line goes through the voice rules in LORE.md §8. Short, flat, joke at the end.
- Ship, then listen. Small builds, sent often.

# Mistake Bay: developer handoff

Start here if you are picking the project up. Read this first, then `docs/WORLD_BIBLE.md` for the world and cast, and `docs/SYSTEMS.md` for the machinery.

## What it is

A couch party game that generates an adult animated sitcom live in the browser. One HTML file with no dependencies and no server. Everything is code: the cast and sets are drawn on a canvas, the audience, stings and music are synthesized, and voices use the device's speech voices. The one exception is the recorded theme song, which is embedded as base64.

## Run it

- **Play:** open `index.html` in Chrome, Edge or Safari. On a phone, open it in the browser rather than a file viewer, since many file apps won't run scripts. It also runs from any static host.
- **Build:** after editing anything in `src/`, run `python3 build.py`. It inlines every `/*@include file.js*/` in `src/shell.html` into `index.html` (about 2.9 MB, mostly the theme MP3).
- **Test (Node 18+):**
  ```
  node test/soak.mjs 1600   # 1600 random episodes; every cue is checked for broken lines, unfilled {vars}, undefined
  node test/meta.mjs        # saves, predictions, network, seasons
  node test/long.mjs 150    # long runs and endless mode
  ```
  All three must print OK before you ship.

## Architecture

Everything hangs off one global namespace, `LE`. There are three layers:

| Layer | Files | DOM? |
|---|---|---|
| **Content** | `cast.js cast2.js guests.js layers.js plots.js more.js more2.js wild.js crew.js edge.js deep.js feed.js town.js town2.js extra.js lore.js bz.js bz2.js mm.js zjb.js june2.js arcs.js acts.js moves.js` | no |
| **Engine** | `engine.js` (episode generator, casting, memory, ratings), `improv.js` (generated scenes, topics, rumours, triggers), `anchors.js` (booth commentary), `meta.js` (archive, predictions, the network, seasons) | no |
| **Presentation** | `stage.js` (canvas 960x540, floor at y=452: sets, characters, camera, effects), `audio.js` (buses, synth, voices), `theme.js` + `theme_audio.js` (theme song), `main.js` (show runner, captions, menus, saves), `metaui.js` (the remote), `shell.html` (markup and CSS) | yes |

The engine produces a stream of **cues**: line, action, enter/exit, card, choice and so on. `main.js` performs them one at a time. Because the engine has no DOM, the tests run it headless in Node.

## The script language

Plot and segment scripts are arrays of strings:

| Form | Meaning |
|---|---|
| `"brick: Bro. It's time, bro."` | a line; the role (`lead`, `foil`, `{trish}`) or an id |
| `"*BRICK steps out from behind the dumpster."` | stage direction; words like "slaps" and "rips it" animate automatically |
| `"+mort"` / `"-mort"` | enter / exit |
| `"?riff"` | improvised line from the improv engine |
| `"@fx"` | sound or stage effect |
| `"#log Saphhy got a job."` | write to the season log ("previously on") |
| `"~brick june +1"` | move a relationship score |
| `"%chaos 2"` | raise chaos |
| suffix `^` `^^` `^o` `^a` | small laugh, big laugh, "ooh", "aww" |

`{vars}` are filled from lists defined beside each script. A per-speaker voice pass (`LE.VOICE`) then adds Brick's "bro", Cache's "bzzt", Beef's barks and so on, so plot lines are written neutral.

## Common jobs

- **Add lines to a character:** add them to that character's pools in `LE.CAST[id]`. The pool kinds are `hi burn brag panic yes no huh heck exit aside`, plus `take conf dark` from `layers.js`. Pair exchanges go in `LE.PAIR['a>b']`.
- **Add a guest:** add an entry to `LE.CAST` with `n`, `tag` and pools, add the id to `GUEST_IDS`, give it a look in `LE.LOOKS` in `stage.js`, and give it a scene.
- **Add a set:** add the name to `LE.SETS`, then draw it in `stage.js`. Use `SETS` for the backdrop, `DECOR` for props, `GRADE`/`LAMPS` for light and `FG` for foreground. Add a music style in `audio.js`.
- **Add a segment** (the fiddly one). Register it in all of these places:
  1. In the engine, add it to `LE.SEGX` with its script and to the engine's segment list.
  2. In `meta.js`, add it to both segment lists, then add `SEGQ` (the betting question), `SEGN` (the name), its case and `POST`.
  3. In `main.js`, add `JING` (the jingle), `SEGOWN` (whose segment it is) and `SEGW` (its weight).
  4. Add it to the right season-plan group.

  Copy an existing segment such as `beefpov` or `errands` and search for every place its id appears.
- **Add an improv move or topic:** `LE.MOVES` and `TOPICS` (`improv.js`, `moves.js`). Every addition multiplies the number of generated lines.
- **Theme timing:** the lyric cue times are in `REC_LINES` in `theme.js`. There is an in-game Fix-timing tap tool under Settings.

## Saves

Saves use browser `localStorage` with three slots, `mistakebay.slot0..2`, plus `mistakebay.slots` and `mistakebay.toured`. A save holds the season, the relationships, town flags, the archive and the predictions.

## Quality tools that existed during development

The development sessions used Playwright scripts that are not in the repo. They were easy to rebuild:

- a full UI walkthrough on desktop and phone, failing on any page error or overlapping UI
- a bad-line audit across 1000 episodes, which got the rate down from 48% to 32% of episodes having one questionable line
- an anchor-repetition audit
- screenshot sheets of every set, face, costume and card

## Where things stand (Dec 2026)

- Content passes 1–64 are logged in `docs/SYSTEMS.md` and `docs/BIBLE.md`.
- There is a playtest build: the main menu, three save slots, a guided tour, presets, a music-video intro with the recorded theme, booth anchors that recognise the episode, 51 characters, 38 sets and 70+ segments.
- Ideas not yet built:
  - drive the bad-line rate lower
  - more pair exchanges, since many pairs fall back to generic burns
  - a written script per guest for act-three crashes
  - mobile performance on older phones

## Predictions, finished (Dec 2026, for Lantern's Channel Six)

- Every market settles or voids, and a void says why:
  - `settle(S,L,m,k,why)` sets `m.why` (meta.js `WHY`, `VOIDT`).
  - The reason shows under the market and in the bet history.
- Season-arc markets now resolve NO at the finale when the arc never paid off.
  - Before, they came back NO RESULT, because arcs that never started had no `arcend` event.
- Brick's business moves along:
  - Once one is under way, it runs as the first segment 40% of the time, so it reaches its exit inside a season.
  - Before, it sat at stage 1 for 60+ episodes and every bizend market expired.
- New markets:
  - 'Who starts the next argument?' (type `starter`). It settles on the first burn or fight; `burn` events carry `from`.
  - 'Somebody just lied. Will anybody own up?' (type `confess`). A lying choice opens it, and it settles on `confess`.
- 'Who gets insulted next?' now has a 'Nobody, this scene' option, priced from `S.stat.fb`, so it settles instead of expiring.
- `#live` mode:
  - The scene's gold couch moves come from the server (`{six:'gold'}`) and post back as `act` with `ctx:`.
  - A `quiet` card cue only sets the act label (for late joiners). A card skipped for lag still sets it.

## Content rules

See the end of `docs/WORLD_BIBLE.md`:

- don't sanitise
- Brick is Bartholomew
- no real people
- no stereotype punchlines about Jewish people
- the letter J is not spelled out as a word in Brick's greeting

## Repository

The project lives in the `sitcom/` folder of the Game repository, on branch `claude/live-sitcom-game-a4qpkn`. `backup/2026-11-28-pre-gameplay` is an old snapshot that is safe to ignore.

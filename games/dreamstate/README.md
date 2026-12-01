# DREAMSTATE

An experimental first-person dream simulator, built as a Greybox 2 game. You fall asleep and walk through a dream
that lasts three to ten minutes. Touching things takes you somewhere else. Nothing explains why.

Open `index.html` in a browser (from disk is fine). It runs on a phone, with a keyboard and mouse, or with an Xbox
controller.

| | Keyboard and mouse | Controller | Touch |
| --- | --- | --- | --- |
| Walk / run | WASD, Shift | left stick, RT | drag on the left half, SPRINT |
| Look | mouse (click to capture it) | right stick | drag on the right half |
| Touch what is in the middle | E or click | X | TOUCH |
| Jump | Space | A | JUMP |
| Wake up on purpose | hold Escape | hold Menu | hold the moon (top right) |

Some things are touched by walking into them (a puddle, a lit window, a sprinkler) and some by looking at them for
a while (a photograph, a television, a mirror, the model under glass).

## What is in it

- **Five places**, each with its own architecture, painted textures, sky, ambience and events: a suburb at dusk,
  an empty two-storey shopping mall, an apartment block by the sea, an impossible plain, and the bedroom you fall
  asleep in.
- **A subconscious that persists** between sessions (saved on the device): ten hidden variables (familiarity,
  curiosity, anxiety, isolation, nostalgia, absurdity, attachment, repetition, avoidance, instability) that your
  behaviour moves and that shape what comes next, plus memories of places, beings, touched things, links and
  photographs. They are never shown as meters.
- **An association engine** that decides where a touch leads: symbolic links (a refrigerator leads somewhere
  snowed in, a photograph into the photographed place, following the dog leads home, a car or bus to a place from
  an earlier dream, decades older), motif overlap between what you touched and each place, your subconscious, what
  this object did before, a hidden per-object affinity, and sometimes no reason at all.
- **Mutations**: a revisited place can be older, enormous, snowed in, rained on, foggy, at another hour, half
  missing, rearranged, the wrong colour, flooded, unlit, light as a feather, bending, or watched from the sky. Or
  exactly the same, which is what makes the changes count.
- **Nine recurring inhabitants**: the dog, the tall one in the long coat, the child in the yellow raincoat, the man
  with a television for a head, the woman in red, someone sleeping, the giant on the horizon, the lantern fish,
  and people who are not there. Plus the mall's mannequins. They follow you into unrelated places.
- **Thirty-odd anomalies** as systems: looping streets and concourses, a street that changes as you walk it,
  doors that open onto where they lead (and somewhere else next time), enterable windows, rooms bigger inside,
  stairs to a floor that isn't there, an escalator that doesn't arrive, things that change when you look away,
  mirrors that change the place, a model of another place under glass, a tide that comes up while unwatched,
  false awakenings, dreams inside dreams, and more (`src/14-anomaly.js` lists them all).
- **Transitions**: a colour flash, a photograph developing, a fall, eyelids closing, a pixel melt, static, a
  white-out, a fade, and seamless ones you might not notice.
- **Sound** made in the browser: ambience beds per place, sparse music built on a motif generated for you that
  follows you through every dream (slowed, reversed, on another instrument, coming out of a radio), voices
  through walls and phones, and familiar sounds slightly wrong.
- **The dream journal** after you wake: places and what had changed, who was there and in how many dreams, what
  happened, an abstract classification of the dream's mood, a photograph, and a map of how one place led to the
  next (or of every link you have ever found). Sleep again at once, or dream the same seed again.

## Seeds

Every dream has a seed (shown in the journal, e.g. `0000-BEEF`). The same seed with the same subconscious gives
the same dream: type it on the title screen, use "This dream again" in the journal, or open
`index.html?play&seed=BEEF`. Without one, each dream gets a fresh seed. Since the subconscious changes with every
dream, replaying a seed later gives a related dream, not the same one.

## Developer mode

Backquote (`) or F9, `?dev` in the address, or five taps in the top-left corner. Shows the seed, the place, its
mutation and anomalies and the time left; the hidden variables as sliders; buttons to go to any place with chosen
traits and anomalies, spawn any being, force a false awakening or a deeper dream, freeze or end the dream; the
association scores for whatever is in the crosshair; a simulator that runs a dozen dreams as text; export, import
or reset the saved subconscious; play without saving; show the colliders; and the render resolution.

Other address options: `?play` starts dreaming at once, `&place=mall` starts there, `&res=480` changes the
internal resolution (default 300 lines).

## How it is built

The engine is Greybox 2, copied into this folder (`greybox.js`, `vendor/`) the way `new_game.py` sets up every
game; the engine is not modified. The engine provides the body (the hero's movement, collisions, steps, landings
and footstep sounds), input on all three devices, level solids, the renderer and the phased loop. The dream layer
is this game's code: `src/` holds one file per system, joined by `python3 build.py` into `game.js`, in the order in
`src/ORDER`. It uses its own small module registry with the same shape as the engine's `GB.module`.

| File | System |
| --- | --- |
| `00-head.js` | Shared helpers, seeded random streams, the dream module registry |
| `01-psyche.js` | The persistent subconscious: variables, behaviour rules, memories, save |
| `02-look.js` | The PS1 picture: low resolution, vertex snapping, dither and grade, painted textures, the sky dome |
| `03-build.js` | The world builder places are written with (merged statics, hidden colliders, touchables, zones) |
| `04-audio.js` | Ambience beds, the motif and its music, voices, familiar sounds |
| `05-env.js` | The place registry, times of day, weather, shared props |
| `06`-`10-place-*.js` | The places: suburb, mall, coast, plain, bedroom |
| `11-mutate.js` | How a place changes between visits |
| `12-links.js` | The association engine |
| `13-beings.js` | The inhabitants: figures, behaviours, who appears where |
| `14-anomaly.js` | Generic anomalies and the helpers places build theirs with (doors, windows, phones, loops) |
| `15-player.js` | First-person camera, looking, touching, behaviour going to the psyche |
| `16-director.js` | A dream from falling asleep to waking: visits, links, transitions, the record, photographs |
| `17-journal.js` | The title, captions, letters; the journal and the dream map |
| `18-dev.js` | Developer mode |

### Adding things

- **A place**: a new `src/NN-place-name.js` calling `ds.env.define({ id, name, short, color, motifs, base, anomalies, sky, bed, music, build })`
  and its file name in `src/ORDER`. `build(w, m, r)` uses only the builder (`w.box`, `w.wall`, `w.stairs`,
  `w.touch`, `w.anchor` ...) so it also works as a miniature. Give it a `start` anchor and entrances tagged
  `door`, `window`, `sky`, `vehicle`, `photo`, `sleep` or `water`, and `w.walk` paths for the beings.
- **A being**: a figure in `figure()`, a behaviour in `BEHAVE`, a chance in `CHANCE`, a name in `NAMES` (`src/13-beings.js`).
- **An anomaly**: a generic one in `MAKE` and `GENERIC` (`src/14-anomaly.js`), or a place's own in its `anomalies`
  list and its build; give it a phrase in `NAMES` for the journal.
- **A link rule**: a kind in `resolve()` (`src/12-links.js`), with an entrance list in `ENTRY` and a transition in `STYLE`.

## The published page

`artifact.html` (made by `python3 make_artifact.py` after `build.py`) is the same game for publishing as one web
page: it loads three.js from jsDelivr and `dreamcore.js`, a small stand-in for the parts of Greybox 2 the dream uses
(the loop, colliders, input, the first-person walker), instead of the engine copy. `index.html` still runs on
`greybox.js`.

## Tests

    node tests/smoke.js

Boots the game headless and checks that every place builds with all its anomalies, that touching things leads to
other places, that a dream ends in the journal, that a seed replays, that the street loops, and that there are no
page errors. It needs Playwright (the engine's `tests/` folder installs it).

## Not checked yet

Sound has only been checked for errors, not listened to. Real phones and a real controller have not been tried;
touch was checked in an emulated iPhone viewport. The busiest places draw about 250 meshes at once, which is fine
on a desktop and should be checked on the owner's phone.

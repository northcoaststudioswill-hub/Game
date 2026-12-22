# Eat the Swordmasters

Open `dist/index.html` in a browser. Source is in `src/`; `node build.mjs` rebuilds the single file, and fills `release/` with a version to open, a version to host and a zip of each (`SITE=https://...` puts the right address in link previews).

- `src/data.js`: every enemy, master, art, mutation, difficulty and line of text
- `src/forge.js`: builds. Fusions, arts that fork and answer each other, what each sword teaches (rules and words, no DOM)
- `src/growui.js`, `src/growths.js`, `src/forgefx.js`: the cards for those, what they look like on your body, and in a fight
- `src/run.js`: rooms, routes, elites and arena hazards
- `src/sim.js`: the fight, with no graphics, on a fixed 60 Hz step
- `src/gfx.js`, `src/rigs.js`, `src/world.js`: shading and effects, bodies, arenas
- `src/shore.js`, `src/shoretalk.js`: the shore where spared masters live, and everything they say (no DOM in the second)
- `src/main.js`, `src/input.js`, `src/index.html`: game flow, controls, interface
- `src/score.js`, `src/voices.js`, `src/audio.js`: the music as notes, the instruments, and what plays them and makes the effects
- `src/slime.js`: what you are made of (`Goo`, one soft see-through shape worked out every frame) and what you leave on the floor, on them and on the glass (`Wet`)
- `src/unfold.js`: the one table of what turns up when; `src/ui.css`: the one system the panels are made of, which comes last and wins
- `src/growth.js`: what lasts between hunts: wants, ways to set out, finds, what you wear. Rules only; `src/wants.js` and `src/longtalk.js` hold its tables and words
- `src/homecoming.js`, `src/keepsakes.js`: its screens, and its shapes on the shore and on you
- `src/tides.js`: the eleven tides you can climb at after a first ending, and the one place that sets up a room for the page and the bots
- `src/goals.js`: rooms that are not just waves, their doors and what they give; `src/strangers.js`: who comes back, and what they remember
- `src/below.js`: under the bottom step: the clues, the four rooms, who lives there, every line of it. `src/supper.js` stages it
- `src/deeprigs.js`, `src/underworld.js`: bodies and places for all of that; `src/depths.js`: the glue between it and `main.js`
- `src/road.js`, `src/roadsim.js`, `src/roadarts.js`: the coast, a second way to go after a first ending: its map, its odd ground and what fights on it, what you learn there (rules, no DOM)
- `src/roaddata.js`, `src/roadtalk.js`, `src/roadwants.js`, `src/roadscore.js`: its tables, every word of it, what its people ask for, its music
- `src/roadmap.js`, `src/roadlands.js`, `src/roadrigs.js`, `src/roadscenes.js`, `src/roadshore.js`: the drawn map, the places, the bodies, travelling and the ending, and what comes home. `src/coast.js` glues all of it to `main.js`
- `src/payoff.js`, `src/grow.js`: the big moments (chains, breaks, jaws, last blows, how each master goes down) and what mutations look like on you
- `src/exact.js`: sin, cos and friends made only of exact sums, so a fight is the same fight in every browser. Files that decide a fight import it as `Math`
- `src/replay.js`: a fight written down as what was pressed (Tape), played again (Reel), and turned into a line of text (pack, unpack)
- `src/ring.js`, `src/trials.js`, `src/table.js`, `src/pair.js`, `src/ringtalk.js`: the ring, thirty trials, the long table, two people, and what is said about it. No DOM
- `src/ringside.js`: the one object `main.js` talks to about all of that; `src/ringui.js` its panels and styles, `src/theatre.js` watching, `src/album.js` pictures, `src/duo.js` two people, `src/ringprops.js` the shore
- `src/babble.js`: everybody's voice, and lines written out as they are said
- `src/frame.js`, `src/see.js`: where the fight camera stands, and big bodies opening up in front of whoever is behind them
- `src/batch.js`, `src/pace.js`: drawing a whole body in three calls; how sharp to draw
- `src/kid.js`: the student you raise: what it learns from watching you, its ages, moods, lessons, wishes, the last duel and what becomes of it. Rules only
- `src/kidfight.js`: the student in a fight, called by the sim; `src/kidrig.js`: its body and every pose; `src/kidtalk.js`: every word
- `src/kidplay.js`: all of that on the page, one object made once in `main.js`
- `src/shipsaves.js`: three places for a game, copies from before, a save as text, and memory for when a browser keeps nothing. No DOM
- `src/shipshell.js`: a script of its own that runs first: makes the saves, starts the game (and starts it again without loading the page), and has the page for when something breaks. Everything uses `window.__ship.saves`, never `localStorage`
- `src/ship.js`, `src/shipwords.js`: the title, saves, marks and credits, and their words. The version, what is new and **the maker's name** (`MAKER`, empty) are at the top of the second
- `src/shipmarks.js`: every mark and how it is earned, read from `deeds.js` and the ledger. To add one, add a line
- `src/shippads.woff2`: pictures of pad buttons as a font, drawn by `tools/padfont.py`. `I.LABEL.pad` is written in it; `I.words(s)` says it out loud
- `sound/*.mp3`, if there are any, go next to the page. Ask for one with an ordinary `fetch('sound/name.mp3')`, and be ready for it to fail: a page opened from a disk cannot. In `release/to open` the same fetch is answered from script files, and `release/to host` keeps them for playing offline. Names are letters, digits, `-` and `_`. The credits mention what made them only when they are there
- `tools/pack.mjs` makes `release/`; `tools/store.mjs icons|cover|shots|trailer|page` has the game take its own pictures (icons go in `art/`, which is committed)
- `src/options.js`, `src/access.js`, `src/save.js`: options, sounds you can see and marks you can hear, mending old saves

Tests:
- `node test/all.mjs`: builds and runs everything below but `play`, `hunts` and `whole`. Long files are cut into parts that run side by side; `node test/all.mjs ring kid` or `ring:book` runs some of it, `list` says what there is. `JOBS=2` for a shared machine, `SLOW=3` for a busy one. What fails is run once more by itself, and if it then passes it is called flaky, by name
- `node test/whole.mjs poor,new,good 8`: whole lives in the real page, from the first launch, eight hours each at about fifty times the speed: when everything turns up, where people fall and give up, the longest stretch with nothing new, and what they never met. It presses whatever it is shown, so it meets what is added too
- `node test/ship.mjs`, `node test/release.mjs`: saves, damage, storage that is full or refused, two windows, breaking and starting again, marks, pads; the zips, the hosted one with the server gone
- `node test/score.mjs`, `rules`, `options`, `life`, `fuzz`: harmony; every rule and the parry; options and touch; saves, tabs, turning and leaks; random mashing
- `node test/bot.mjs 40`: bots of five skill levels (`first` and `poor` are people who are bad at this: late, muddled, and they panic) play whole runs and report win rates per room (`node test/bot.mjs 40 needle` tests one sword)
- `node test/builds.mjs 24 styles`: bots draft toward each style and are timed against no plan (also `crowned`, `fusions`, `muts`, `forks`, `duets`, `swords`, `learn`, `chance`, `skill`)
- `node test/forge.mjs`: fusing, a changing art, a sword learning and holding cut, in the real page
- `node test/play.mjs eat good swim`: a bot plays the real page from title to ending
- `node test/growth.mjs`: hundreds of made up lives and real bot hunts through growth.js; `node test/growth.mjs ways 60` is the balance table for the ways to set out
- `node test/home.mjs`: coming home, wanting, dressing up and setting out in the real page
- `node test/play.mjs under good swim`: answers the knock and goes down to the last ending. `TIDE=11 node test/play.mjs mix good swim` plays that tide
- `node test/replay.mjs 1000`: bot fights over everything there is, written down and read back with no clock, no chance and no native trigonometry; codes, damaged codes, nonsense
- `node test/trials.mjs`: every trial by bots, with how often each kind of hand gets through and how each mark was reached (`node test/trials.mjs 200 judge` for one)
- `node test/table.mjs 40`, `node test/pair.mjs`: how long people sit at the long table; whether two people are a fair fight
- `node test/ring.mjs`: all of it in the page, and fights played there at odd frame rates read back in node
- `node test/deep.mjs`, `node test/depths.mjs`: bots climb every tide and go under the step; the same in the page, with old saves and a phone
- `node test/bot.mjs 24 tides 0 11` (`BRIEF=1`, `NEW=1`, `BARE=1`) and `node test/bot.mjs 24 below`: balance past the first ending
- `node test/road.mjs`, `node test/coast.mjs`: bots travel the whole coast at every skill; the same in the page, left and picked up again at every kind of place. `node test/road.mjs 20 table` prints win rates, `TIDE=n` at a tide
- `node test/play.mjs coast ok swim 300`: a bot plays a journey in the real page. `LEG=3` starts it near the end
- `node test/audio.mjs`: renders every sound offline and flags anything silent or clipping
- `node test/shore.mjs`: a hundred days of conversation in node, then the shore in a real page with keys, taps, a pad and old saves
- `node test/frame.mjs`: bots fight everything on three screens and it measures how often an attacker or its mark is out of the picture
- `node test/cost.mjs`: draw calls and milliseconds for fights and a full shore; `node test/voices.mjs`: every voice by analysis; `node test/feel.mjs`: arithmetic
- `node test/hunts.mjs new 15`: a bot plays from the first launch and writes down every new idea it meets and in which room; `node test/unfold.mjs` checks the table
- `node test/budget.mjs`: what a phone can afford, as limits: size, first picture, rubbish per frame, how often a pixel is painted, what a pause costs
- `node test/colour.mjs`: how far apart you, foes, marks and floors are, for four kinds of eye
- `node test/kid.mjs`: two hundred whole lives of a student, every line, and bots who take it along. `lives 40`, `help 24` and `duel 24` print the tables
- `node test/kidpage.mjs`: the same in the page: arriving, every moment and lesson, hunts together, six last duels, old and broken saves, phones
- `node test/input.mjs`: keyboard, mouse, touch, gamepad, pause and continue

Rules the design keeps:

- Every attack glints, then lands a fixed moment later, exactly on its ground mark.
- Gold can be parried, red must be dodged.
- The camera is never the player's job.
- Nothing has a human skeleton.
- A fight is its start and what was pressed. Nothing in the rules may ask for chance, a clock, or the page. Change the sim outside a step only through `sim.tape` or replays will part
- Nothing past the first ending shows before it, except as things people say.
- The student never blocks you, never kills, never breaks a stance, and never stands on a mark that is not for it. It can only spend a share of the harm you do, so it is worth 10 to 15% of a room to anybody.
- `MASTERS.kid`, `TECHS.kid` and `LESSONS.kid` exist but do not enumerate, so nothing that lists masters needs to know about them.
- `led.tide` is one object: `best`, `done`, `set`, `heard` (clues), `met` (strangers), `freed`, `open`, `below`. `run.after` turns all of it on.
- A journey along the coast is `run.road` inside the ordinary saved run, and `led.road` is what lasts of it. `sim.A` is the ground being fought on: use it, never a fixed size.

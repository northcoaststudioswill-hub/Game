# Half Up Front

A Mistake Bay co-op party game. Brick opens a business, half the junk is new and half is wreckage from the last one,
and it always falls down. Seven jobs, one to four players on one screen, bots in the empty seats.

Open `index.html`. It works straight from the folder or from any web server, with no build step and no internet.

Where things stand and what to do next: `HANDOFF.md`. What was made up for the game: `INVENTED.md`.

## Keys

| | Player one | Player two |
|---|---|---|
| Move | W A S D | Arrows |
| Use (hold to work) | Space or E | Enter or / |
| Your own move | Q | . or right Shift |
| Throw | R | Backspace |
| Look around | Z and C | [ and ] |
| Shouts | 1 2 3 4 | 7 8 9 0 |

Esc pauses. Controllers and touch show their own buttons on screen. Controller buttons can be changed on the Controller page.

## Files

- `words.js` the seven businesses, invoices, all dialogue
- `art.js` puppets, junk and sets, all drawn in code. Fuzz is six shells of the same mesh (`FUZZ`)
- `world.js` the town past the kerb, the Dome, the sky, the couch audience and the booth. `setLake(true)` brings back the lake that isn't there (about one day in four, and always in the rain). The town is in blocks and `cull(camera)` skips the ones behind you. `tests/town.js` photographs it
- `post.js` draws each player's camera, then bloom, soft distance and film colour
- `game.js` rules, bots, customers, camera. `BOT` and `TUNE` near the top set the difficulty
- The camera code is in `game.js` under `picture`: a chase camera per player, split screen for two to four, one story camera for pitches, collapses and invoices
- `ui.js` controls and Brick's paperwork
- `sound.js` music and effects, all synthesized

`scenes.js` holds the cold opens: one short scene per job and per nightly problem. `HUF.opts.skits = false` turns them off.

Voices are synthesized mumbling (`Sound.voice`). From season two, or in any single job, a job can have a twist (`TWISTS` in `words.js`).

Each business has its own rule (`rule` in `BIZ`, text in `RULES`, both in `words.js`). The finale cycles through all six.
- `three.min.js` three.js 0.149.0 (MIT); fonts are Bagel Fat One and Grandstander (SIL OFL)
- `fx.js` fire, steam, water, contact shadows, stuffed 3D letters (outlines in `letters.js`) and hand tools

What is new to the lore, so it can be struck, is listed in `INVENTED.md`.

The first shift is a guided one (`TRAINING` in `words.js`, `teach` in `game.js`). Difficulty is `MOODS`.

Channel Six takes one still per job (`still` and `develop` in `game.js`, captions in `STILLS`). Photo mode is `photoMode` in `game.js` and `photo` in `ui.js`.

Couch co-op lives in `ui.js`. Whoever presses first gets the first seat (`p1`), and it can be the keyboard or a controller; `p2` is the arrow keys; `pad1` to `pad4` are controllers. `claim` seats a controller, `dropIn` hands a bot to a friend mid-shift, `leave` hands them back. `tests/couch.js` plays it from the title screen with fake controllers, and `tests/duo.js` plays whole jobs with two stand-ins to check the rent is fair.

Things to do to each other: `caught` (face a throw with empty hands), `five` (high fives, or being left hanging) and `awards` (one per person on the invoice, from `AWARDS` in `words.js`). `tests/hands.js` checks them.

Controllers live in `pad.js`: the actions and their default buttons (`ACTIONS`), per-controller settings and remapping, dead zones, vibration and the button pictures. `extras` in `game.js` is what the extra buttons do. `tests/xbox.js play|menus|page|solo` presses every button; `tests/padmonkey.js seed seconds` hands two controllers to toddlers.

The junk fight is phase `fight` in `game.js` (`setFight` to `brawler`), with its words in `FIGHT` and its two panels, `fightCard` and `fightOver`, in `ui.js`. `tests/fight.js rules|bots|look|over` checks it.

`node tests/all.js` runs everything, three at a time (`node tests/all.js xbox` for the controller suite alone: every button, every screen by stick, every on-screen promise, every remap, four at once, unplugging anywhere). Fuzz is drawn in one instanced call per body part (`furMat`, `fuzzy` in `art.js`). Settings live in `settings` in `ui.js` and are saved under `halfupfront.options`.

Hats are built on a tipped-back table (`tip` in `puppet`, `art.js`) so the eyes stay clear, and `topper` is whatever comes off when a bought hat goes on. `tests/heads.js` looks everybody in the eye. `tests/things.js` photographs the junk, critters and props, front and back. Anything on a head must also survive the mouth opening (`tests/mouth.js`): hair, straps and headsets go round the jaw, never through it. For looking yourself: `tests/turn.js`, `tests/poses.js` and `tests/hatsheet.js` photograph heads, poses and hats.

Eight crew in `HERO` (`words.js`); `jobs` is how many finished jobs it takes to hire them. Career progress lives in `halfupfront.career`.

`hats.js` is Brick's trunk: hats bought with cash the player kept. Wallet, hats and who wears what live in `halfupfront.career`.

## Tests

They need Node and Playwright (`cd tests && npm install && npx playwright install chromium`). `node tests/all.js` runs everything; HANDOFF.md section 8 has the rest.

`node tests/monkey.js <seed> <seconds>` mashes random keys through random jobs, crews, hats and problems, and prints anything that throws.
`node tests/play.js '[0,1]'` is a stand-in player that can only press keys. It reports what it served, taped and earned, and how the camera behaved.
`node tests/training.js 40` runs the first shift over and over and reports any lesson that sticks.

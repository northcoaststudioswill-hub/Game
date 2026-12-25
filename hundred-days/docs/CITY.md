# Whose city (target: playtest 10, C.5)

The player asked for this one: **"Choices that change the city."** Whose side you take visibly changes the streets by the middle of a life: new guards, shut doors,
people who won't talk to you, and more endings. The story already branches (`SIDES.md`). This pass makes it something you can *see from the door on day 40* and
*feel under your thumb*. This file is binding for the round.

## Rules
1. **A stranger can tell.** Two pictures of the plaza at the same hour of day 60, taken from the same spot under two different powers, are told apart at arm's
   length on a phone. If it needs reading, it has failed.
2. **Nobody is the villain.** Each city is right about something and wrong about something, and shows both. No uniforms-and-jackboots shorthand. People stay funny.
3. **It is play, not wallpaper.** Each city opens one way and shuts another, and asks for one small thing in the street that the others don't.
4. **There is always a way round,** and it is more interesting than the way through: over the roofs, a word with the right person, a parcel as an excuse, a fight.
   Nothing here can block a main beat, a letter, a delivery, a bed, a winding or a strand.
5. **Nothing makes a life longer.** Things met in the street take 5 to 20 seconds, happen at most twice a day, and stop when they have been met three times in a life.
   What is new in the story replaces words, it doesn't add minutes.
6. **Nothing new on the screen.** No meters, no labels, no new buttons. `LOOK.md` stands: transparent, small words. Coral belongs to Ilse alone.
7. **Phone first.** Whatever a city puts up is one merged mesh for each side of the canal in the shared city material, built when that city begins and thrown away
   when it ends. No new textures over 256. Plaza cost against playtest 9: at most +4 draws and +4% triangles. No per-frame work for what isn't near.

## Who holds the city, and how far it has gone
`G.rule` (`src/game/rule/index.js`, owner: streets). Derived from the save every time; it stores nothing but `met` (what has been met in the street).
- `who`: `watch` (policy `list`), `share` (`shares`), `mend` (`need`), `all` (the last life, `S.out`), or `null` before the council. Handing power over on day 60 changes it.
- `post`: true when the Post wouldn't vote or she has left all sides (`S.side` null, on the "none" road): the Watch's city, with people quietly helping one another in the gaps of it.
- `stage`: 0 before the thirtieth's vote; 1 from that evening (first signs: chalk, rope, a trestle); 2 from day 40 (the city as described below); 3 from day 70 (what is wrong with it shows).
- `mood(c)`: `warm`, `plain`, `cold` or `shut`: how this person takes her now, from `S.standing`, her side, whose they are and what she did to them. `shut` is rare: at most four people at once, never a main beat's.
- `on('change', fn)`; `near(id)`; `place(id)` gives named spots (`rope:north`, `table`, `gantry` ...) to the others.
- A change is never made while she can see the place: overnight, or behind her.

## The four cities
| | the Watch's (`watch`) | the Same Share (`share`) | the Menders' (`mend`) |
| --- | --- | --- | --- |
| **From the door** | Blue. Straight lines. Painted posts and rope across three street mouths, a sentry box at each, long blue pennants, a board of seventeen numbers over the stools, lamps lit only on the streets that are kept | One table, forty feet of doors and trestles, curving round the Heartwell. Baskets on lines from window to window. A chalk tally on every door, every door propped open | The lid is off. A timber gantry over the Heartwell, hoses and shafts run along the gutters, cots under the awnings, half the lamps taken down for parts, a hoist, sawdust, sparks at night |
| **Sound** | A whistle, boots in step, long gaps | The noon bell, spoons, somebody counting | Hammers, a saw, a call and an answer |
| **Right** | Nobody is trampled. The old are walked home. It holds | Nobody asks what you're worth. People know each other's names | The one who is worst goes first. Things get mended |
| **Wrong (stage 3)** | Doors shut under the line, slips nailed to them. Sentries who have run down on their feet | By four o'clock whole benches of people have stopped, all at once, politely | People limp who needn't. Nobody dares to be well. The Menders fall asleep standing |
| **Shut to her** | The kept streets, without a number or a word | Any private door: it's rude to want one | The Heartwell's steps, while they're working |
| **Opened to her** | The wall-walk by the Watch House, an escort at night | Every front room is a way through: in at one door, out at the back | The gantry, the hoist and the scaffolds: the quickest way up in the city |
| **Asked in the street** | Your number at the rope: show it, borrow one, carry somebody's parcel through, go over, or push | "Who's short?" at the bell: stand up, or point, or say nothing | "Hold this": two hands for ten seconds, or somebody carried a street |

`post`: the Watch's city, with a letterbox on every door that people have made out of something else, and things left on steps. `all`: ropes down, the table up, the lid off, for four days.

## People
- Those whose city it is stand straighter; those it leaves out keep to the walls, meet in the yards and on the roofs, and stop talking when the wrong person walks up.
- Her side and her standing show before a word is said: someone crosses the road, a shutter closes, a chair is pushed out for her, a sentry lifts the rope without being asked.
- `shut` people say one line, once, and turn away. A parcel for them goes in at the letterbox. There is always a way back, it is a thing to do and not a number, and somebody tells her what it is.

## More endings
Nine today (two for each side, two for nobody's, and the way out). To these, at least five:
- **One more for each side**, for when she has more hold on it than its own people have: the city hands her the rope, the bell or the tap. Not a prize.
- **For whoever changed sides on the sixtieth and saw it through**: two cities in one, and both know her.
- **For whoever is shut out by all three:** what a courier does in a city where no door opens.
Each has its own last evening of up to a minute, its own page, its own line on Lives, and its own hint in the next life. `SIDES.md`'s chart is redrawn. The last picture of any ending is the city she made, seen from the roof.

## Who does what
- **streets** (`src/game/rule/index.js`, `rule/build/*.js`; small hooks in `world.js`, `move/routes.js`, `sky.js`, `sound/`): `G.rule`, everything built and hung and chalked, its collisions, walking routes and
  climbing, lamps, sounds of the place, the first look at it (six seconds, skippable, once a life, when she first steps out on day 40), `tools/rule.cjs`.
- **folk** (`src/game/rule/folk/*.js`; small hooks in `citizens.js`, `events.js`, `life/`, `campaign.js` greetings): sentries, the bell, the carrying; what is asked in the street; crowds, curfew; `mood`, crossing the road, shut and pushed-out chairs, the ways back.
- **branches** (`src/game/sides/`, `script.js`, `ui/ending.js`, `ui/lives.js`, `loop/`): the new endings and what leads to them, scenes rewritten to use the new places, hints for the next life, the roof picture, `tools/bot.cjs` roads to every ending.
- **main**: how long a life takes (60 to 90 minutes; an average one is about 110 today), merging, checking, the build.

`streets` lands the contract first, with stand-ins (an empty build, `mood` returning `plain`), within its first hour, and tells the others.

## Done means
- `node tools/rule.cjs --shots`: the plaza, the west street and the canal bridge at noon and at dusk of days 40, 60 and 90 under each power, upright on a phone; looked at.
- `node tools/rule.cjs --walk`: under each power, every main beat, bed, delivery and strand spot can be reached on foot; ropes can be passed in every way listed; nobody is walled in or left standing in something.
- `node tools/rule.cjs --turn`: power changes hands on day 60 and nothing of the old city is left but what is meant to be.
- `node tools/bot.cjs` reaches every ending. Old saves (playtest 9, days 14, 44, 66, 96) load into the right city.
- `--cost` within rule 7. Strands, quarter, loop, touch, satchel and lines still pass.

## As built: the people (`rule/folk/`)
- **mood.js.** Asked of the save every second: how her side and theirs stand, then what she did to that person (`DID`), then how well they know her. `shut` is never more than four, never a child, never anybody the story, a strand,
  a hand-winder part or something to be signed wants today (`needed`): those are `cold`. A shut person says their line over their head, turns their back and walks off; there is no prompt for them till tomorrow, and a parcel goes on their step.
- **The ways back** (`BACK` in `words.js`): one for each side (a step swept, a turn in the jar, bandages rolled) and one for each person who can be wronged. Somebody who isn't one of them says so in ordinary talk; the next time she talks to one of them, they say what they thought of it.
- **sentry.js.** Tace, Hobb and Merrin: three bodies of their own, not citizens. A rope is only ever shut while its sentry is asking. It lifts unasked for the Post at work (`beyond`: a scene, a parcel, a strand or somebody in trouble on the far side), for one of their own, for
  whoever walks up, and for the rest of the day once she has been asked there. Past it: her number, one lent to her, nothing at all said honestly, a parcel, a shoulder (`G.fight` with `{ kind, cit }`), over the top, or, from day 70, a sentry who has stopped and can be wound.
- **bell.js**: they gather a little before noon (12:45 on a tenth day). **hold.js**: the first and third time it is a thing to hold, the second an arm to the cots. **escort.js**: seen home after the whistle. **street.js**: the queue, the table, the cots, curfew, crossing the road, hush, a door closing, a chair pushed out, and what shows from day 70.
- **How often** is in `rule.met`: each asking three times in a life, twice a day in all. **scene.js** borrows people the way `life/` does (`c.doing.R`), so the story takes them back at once.
- **Checks:** `node tools/folk.cjs --asks [--touch]` every way past every asking · `--days [who] --day n` whole days: jams, ropes, who was shut · `--moods` · `--shot name out.jpg`.

## As built: the streets (`src/game/rule/`)
- **`index.js`** works out who holds the city and how far it has gone (`_sync`, overnight and every tenth frame), keeps the gates, the lamps and what is nailed. **`layout.js`** has every
  position in metres: the builders and `G.rule.place(id)` read the same numbers. Places: `rope:`, `sentry:<street>[:1|:out]`, `line[:0-7]`, `numbers`; `table[:end]`, `seat:0-15`, `bell`, `through:<house>`,
  `back:<house>`; `gantry[:top]`, `ward`, `cot:0-3`, `hold:0-3`, `saw`, `steps`, `tap`; `letterbox:<house>`, `step:<house>`. To send somebody: `spot:rule~seat.3`.
- **`build/`**: `watch.js`, `share.js`, `mend.js`, `post.js` each give a list of parts; `index.js` says which stand (and mixes them for the last life); `make.js` writes them as one mesh and one shadow for each side of
  the canal, with their collisions, things to vault, decks (`W.routes.decks`, one over the other), ladders and lines, moves a circle of talkers that is in the way, and has the paths laid again (`District.relay`).
  A part comes or goes overnight; by day only when she can't see it, and nothing new goes up where something old still stands. What gives way to the camera is given a number with `T.prop`; there are 191 for each side.
- **Roped:** north, south and west, 20.6 m out; hers, the east one, isn't, and its lamps are dark. A gate that is `shut` stops only her. She can hop over it, lean on it, or go by the garden walls and the gallery.
- **`ways.js`** the front rooms of the Same Share's city; **`look.js`** the first sight of it; **`build/noise.js`** its sounds; `ring()` and `whistle()` are for `folk/`.
- **Nailed doors** are in the rows (`s16`, `s17`, `s20`, `s21`, `s24`, `s26`), where nobody the game knows lives.
- **Checks:** `node tools/rule.cjs --walk | --turn | --cost | --saves old.html | --ways | --first out.jpg | --shots out.jpg | --look out.jpg x,z,yaw`.

## As built: the endings (`sides/`, `docs/SIDES.md`)
- Fourteen: `list-home`, `share-round`, `mend-after`, `both` and `none-knock` are new. Each comes from something said on the sixtieth or thereabouts, and says why when it is refused (Casimir and the pen, Ulric and the bell).
  What she signed is kept to: with `order` `post` people are in by dusk (`campaign.curfew`), with `crumb` `post` nobody rings the bell.
- **`evenings.js`**: the last evenings that aren't spent at the Heartwell. `nightOf(S)` says which; `campaign.nightIn` when everybody is at home and the doors are locked.
  On such an evening the Stillness waits on the doorsteps round the plaza (`campaign.doorsteps`, `DOORSTEPS` in `still/index.js`), so a stop has to be within twelve metres or so of the Heartwell: the houses further out went days before.
- **The picture** (`shots.city`): the plaza at lamp-lighting from the roof that shows what stands there best; by itself for three and a half seconds, then the words come up.
- **Checks:** `node tools/roads.cjs [road] [--read|--any n]`, `node tools/endings.cjs [road ...] [--shots dir] [--roof dir] [--lives road ...]`, `node tools/bot.cjs <road>`.

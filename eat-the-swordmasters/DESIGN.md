# Eat the Swordmasters: how to work on it

New here? Read `HANDOFF.md` first. This is the long one, for whoever is about to change something.

The player is a slimy tentacled thing from the tide. A swordmaster drowned in it, it ate them, and now it knows one cut.
It climbs a stair of five floors, beats a master on each, and eats or spares them. The owner likes it. Do not change
what it is; make it deeper, richer and better made. They play on a computer and in the Claude app on a phone.

## Rules that never bend

1. Every attack glints, then lands `sim.glint` seconds later, exactly on its ground mark. Gold can be parried, red must be dodged.
2. The camera is never the player's job.
3. Nothing has a human skeleton. Bodies are tentacle, shell, stilt, bell, string. Movement is planted feet, strands and springs.
4. Flat print look: ink outline, two tones with a halftone edge, one bold palette per floor. No bloom, no realism, no murk. Fighters must read instantly against the floor.
5. The rules (`src/sim.js`, `src/run.js`, `src/data.js`) import nothing from the DOM or three.js, so bots can play them in node.
6. Original work only: no names, characters, music or looks taken from an existing game or story.
7. One self-contained `dist/index.html`: no external requests, no alert/confirm/prompt, audio and fullscreen only after a click, localStorage in try/catch. Old saves (`eat-the-swordmasters.v1`) must keep loading: add fields, never rename.
8. Everything works with keyboard and mouse, gamepad, and touch, at 390x844, 740x360 and 1280x720. Tap targets 44px, no text under 13px.

## Where it is: 1.4

Eight floors, eleven swords, seventeen masters, a story in ten chapters, since 1.1 a second game inside it, and since 1.2 menus made of the same stuff as the rest, and since 1.3 a stair that pushes back and people passing through it. The owner has said "keep going" throughout. What they have said before outranks anything below:

- What they love most is "the swords and how they hit". Never dull it.
- The hero should be "really slimy", and is. Any new limb, on anybody, has to be as good as the hero's: they hate amateur bodies, arms and shoulders above all.
- They have asked more than once for more animation: strikes, blocks, hits, reactions, everybody.
- They hated a game that was hard to control, and not knowing what to do.
- "Take risks." "Deeper and more rewarding." "Bigger, longer." They like this game as it is: grow it, do not replace it.
- Only bots have played it. So do not build on the belief that any of it feels right.

1.1 came in four pieces, and their files are still named for them. These are who owns what:

- `hit*.js`: how it feels to cut, parry, be cut and fall, for every sword and every body.
- `pell*.js`: being Pell. `led.pellrun` is everything about it; `sim.pellrun` and `pell.on` say that it is happening. Nothing of the ordinary hunt may be touched by it.
- `first*.js`: teaching, helping, one voice, touch, and the map of the shore.
- `live*.js`: weather, hours, what is hidden, slates on the stair, evenings, the light. Pell walks through the same weather, as scenery only (`pellDay` in `liveplay.js`).

1.2 is the menus, and they came in four pieces as well: `menufront/play/hunt/saves/first/credits` and `front*` (before you start), `menularder*` (what you have met),
`menuheld/stair/tower/shore/over` (in the middle and afterwards), `menusets/opts/pads/how/yard/marks/records/cards/bout` (learning and choosing). All of them stand on `menu.js`.

1.3 came in three: `hardhand.js` (`hard*` fields: how much of a name you have, and what is done about it), `pace*.js` (late masters turning up early, and nothing stopping you that need not), and
`menulast.*` with `menucoast.js` (the last of the old pages). How to measure all of it is `test/whole.mjs`, which plays whole lives: whoever is average should fall three to eight times in two hours,
meet two or three of the late masters before a first ending, and not go much more than six minutes with nothing new.

Timing the page in Firefox: a script run by its driver lives in a sandbox, and a global it sets is not one the game can see. Put it in the page as a `<script>`, or you will time something else. All three engines
take the same time over a frame.

1.4 is the pad, in three pieces, and a hunt for bugs: `padread.js`, `padways.js`, `menupad.js` (`cp*`: what a pad says, ready-made ways, its page), `sofa.js`, `sofakeys.js` (`pa*`: a pad and nothing else,
everywhere), `padshapes.js`, `padfeel.js`, `padhand.js` (`pf*`: what things feel like), and `bugs.mjs`, `moments.mjs`. No real pad has ever been plugged in: everything was driven by a pretend one.

What went wrong when four branches met before, so do not repeat it:

- The same name used for two things on a shared object, every round (`squid.worn`, `grow`, `sim.look`, two creatures both called `pod`, a bot writing `atk.key`). Prefix every field you add to `sim`, `sim.p`, `run`, a rig or `led` with your branch's name.
- Two pieces both showing something new on the same day. Everything new goes through `unfold`, one thing a visit.
- A shared number changed for one mode broke another. If you must change one, run `test/bot.mjs`, `test/deep.mjs`, `test/road.mjs` and say so.
- Bots with good hands never fail at anything, so failing crashed the game and 960 checks did not notice. Test every way of doing badly.
- Turning a thing off in the test helper (`story.mute`) and forgetting that it is off. If you test with the story, pass `story: true`.
- Tests that glance once for something that shows for a moment. Test outcomes, in loops.
- Anything put on the shore by its own numbers was in the sea, or behind somebody, as soon as the shore changed shape. Use `S.plot` or `spot`, and `S.rim` for the edge.
- Whoever stands about must not stand on something you can look at. `test/first.mjs` walks to every single thing: run it after adding one.
- `src/main.js` is where everything collides. Hook in with one object made once (see `depths`, `coast`, `ring`, `kid`) and one-line calls.

- Something placed by a script while `options.js` had made it bigger: `translate(1500px)` inside a `zoom` of 1.36 is 2040. In a window of 1920 by 1080 people on the shore talked
  off the edge of the screen. Divide by `zoomed(e)`, and look at every page at 1920x1080, 768x1024 and with the largest words, not only at 1280x720. Sizes in `vh` inside it want `/ var(--ts, 1)`.
- A picture that decides that the screen is upright by its shape, and words that decide by its width. Use `(max-aspect-ratio: ...)` for both.
- Things kept outside the hunt that belong to it (`parting`, `passing`): they came out in the next one. `home()` is where they are put away.
- Work that waits (`later`) and does not ask whether it is still wanted. `node test/moments.mjs 200 7` interrupts every kind of moment there is, in twelve ways, and says where it cannot be got out of. Run it after
  adding a way of getting from one place to another, and give it a way in (`IN`) if what you added is a place of its own.

Replays: a fight is its start and what was pressed.

- Files that decide a fight import `{ Exact as Math }` from `./exact.js`, and never use `Math.random`, `Date` or `performance`.
- Anything that lasts and changes a fight goes in `KEEP`, `SIDE` or `RUN` in `src/replay.js`. New foes must pass `mendStart` there. Add a case to `test/replay.mjs`.
- Ground is `sim.A`, never `ARENA`. New ground goes in `LAND` in `src/roadsim.js` or the same shape.

`node test/all.mjs` must pass before you finish: about 1790 checks today. The page must stay under 3.9 MB, and under 1.25 MB sent.

## The shape of the whole, and `tale.finale()`

`src/tale.js` holds one table, `CHAPTERS`: what the player is wondering, when it opens, when it is answered, what it changes on the shore and
on the stair. `src/taletalk.js` has its words, `src/talepeople.js` the stories of the people who live here, `src/taleplay.js` puts it on the page.
The story: the one you ate was on her way up the stair to find another student, who had a whistle and was frightened of a door. Your arm
writes at night, in her hand, in the sand at the foot of the stair. That writing is the one place that says what is worth doing now.
The one with the whistle was eaten by The One Who Ate First. She never got through the door. It is behind the chair.

Whoever makes the last ending has one hook, `tale.finale()` (on the `tale` that already exists in `main.js`, and on `__ets.tale`). It returns plain data:

```
{ ready,        // the last chapter is open: the way behind the chair may be opened
  brings: { scarf, words, pupil },  // what you carry up: the scarf from the coast, five words from under the step, somebody to follow you
  words,        // 'We will go through together', or null if nobody has told you
  order,        // ['raft', 'step', 'kid'] in the order they were done, however many there were
  home, gone,   // master ids who live on the shore, and who you have eaten and not let back
  pell,         // 'back' (it comes up with you), 'keep' (it stays and minds the place), or null
  kid,          // { name, way } of the last student who grew up, or null
  nobody, first,// true if it lives by the water; 'home', 'gone' or null
  kind,         // 'fed' (you ate most of them), 'kept' (you ate hardly any), 'both'
  say,          // two to five lines for the last scene, right for this save, in order. Use them or do not
  tune,         // 'uplast'
  done(how) }   // call it once, when the last scene is over. how: any short id. It opens the epilogue, which plays at the next homecoming
```

### The order, what next, and people

- Chapters: one line each in `CHAPTERS`. Down the middle: `bite` `student` `chair` `water` `night` `door` `after`. At the side, any order: `raft` `step` `kid`.
  The night comes when all three are answered, or when two are and you have been home three more times. Every one but the first has a page (`PAGES`) with a picture for
  each line (`src/talescenes.js`), told as you come home, through `unfold` (`t_student`, `t_chair` ...), so a page is the one new thing that day.
- What next: `next(T, c)` gives one thing, always one that can be done today. It is written in the sand, copied into the corner of the shore, and on the pause sheet.
  Do not add a second place that says it. To send people to something new: a line in `NEXT` (or `FREE`, for afterwards) and its words in `SAND`.
  If its `at` is a new thing on the shore, give the thing that `id`. `test/talepage.mjs` checks that it is really there.
- People: `ARCS` in `src/talepeople.js`. A part is something said, and sometimes something to do: `carry` it to a floor, `fetch` it from one, `fight` here, `cuts`.
  Floors are counted from 0 and are the ones in `run.floor`. A new master who lives on the shore wants two to four parts and something in `ENDS` (`src/taleshore.js`).
- Tests that come home and are not about the story: `open()` in `test/lib.mjs` turns the pages off (`story.mute`). Pass `story: true` to have them.

### Music and sound

- A theme plays its form three times, arranged differently each time (`compile` in `src/score.js`), with eight bars worked out from its own first line. Write only `A` and `B`.
  `over` is a second tune on top. `modes` is a mode for each time round. `at: 1` is a place, and changes the air as well as the tune.
- `A.follow(sim, dt)` works out how hot the fight is. Drums, bass and tune lean in and out by themselves; nothing else has to be told.
- A new sword has a sound at once, guessed from how hard and how far it hits. To choose it: `SWORDS.yourid = { w, l, m, e, two }` in `src/audio.js`, or `snd: { w, l, m }`
  on the sword in `data.js`. w weight 0 to 1, l length 0 to 1, m one of steel thin iron bone wood glass stone shell water fire string paper rough, e how keen,
  two the seconds between two blades. Bodies are in `MAT`. `node test/talesound.mjs` fails if two swords sound alike or anything is louder than a warning.
- Everything is made up on the spot, and that is what ships. `src/samples.js` plays a recording instead when the owner has put one in `sound/`; `build.mjs` writes what is there
  into the page, so with none there is not even a request. A new sound or tune needs a line in `sound/make-list.mjs` (run it) only if somebody might like to record it.
  Keep calling `play`, `music` and `sting`.

Tell the tale that there is something up there: it looks at `FLOORS.length > 5`, or set `ABOVE.here = () => true` from `src/tale.js`.
Until then it never points at the door, and ends without it. Tunes for the new floors are in `src/talescore.js`: `up1` `up2` `up3`, `upm1` to `upm5`, `uplast`.
To give one to a master or a place: `MAP.yourid = 'upm1'`. Its ambience is `AIR.yourid = 'heights'`.

## When things turn up

`src/unfold.js` is the one table of what a player meets and in what order. Nothing new shows before its turn, one idea at a time, and a save
from before never loses what it had. To add a feature:

1. One line in `STEPS`: `{ id: 'road', at: 'home', when: (c) => c.homes >= 5, since: 2 }`. `at` is where it can first turn up: `room`, `grow`,
   `door` or `home`. Put it where it belongs in the order: when two are ready, the higher one goes first and the other waits a beat.
2. Ask `unfold.has('road')` in `main.js` (or pass `has: (k) => unfold.has(k)` to your object) before you show anything of it.
   `unfold.fresh('road')` is true at the moment it opens, so put it in front of them then. An id that is not in the table is always on.
   Then run `node test/unfold.mjs`, and `node test/hunts.mjs new` to read the log of what a new player meets, hunt by hunt.
   Give anything new this round `since: 3` and leave `ROUND` alone, so that people with older saves meet it one thing at a time too. Test that.
   Aim for nothing at all in the first two hunts, and at most two new things in any later one. But a hunt can go on for a
   quarter of an hour: after six rooms with nothing new in them (`SPELL`) there is one more, however many there have been.

## The first two hours (`pace*.js`)

Lives lived by bots said three things: half the masters only existed for people who went on after an ending, there were stretches of ten minutes with
nothing new, and four minutes in ten were spent reading. `node test/whole.mjs first,poor,new,ok 2` ends with a table of exactly that. Look at it after adding anything.

- **People passing through** (`pacefolk.js`): seven of the eight who live along the coast and above the chair turn up once, in a room that is not theirs,
  before you know that those places exist. One a hunt from the second hunt on, in the order of `ORDER`, and Many Coats once in some master's chair. They are
  spelt `@horse` in a wave, like Pell. They are never eaten or spared here, never past their first way of fighting, and never say where they live: only
  something that does not fit. Whoever you have met at home does not come. The eighth, the Joiner, is only seen from behind.
- Another may turn up higher in the same hunt, but only if there has been nothing else new for `SPELL` rooms (`run.pacedry`).
- `run.paceq` is who is on the stair this hunt; `led.pacemet` is who has been seen, fought and beaten. `hello` is what they say when you get to where they live.
- **Words go on the next page, or over the walk, never on a page of their own.** `pass(lines, then)` in `main.js` is `cards` for when there is another page
  coming straight afterwards: the line is put over whatever that one asks (`passing.carry`). Before a master it is still a card. When you come home
  there is one page (how it went), then the story if there is any, then the sand, with one line under the name of the place.
- Getting up again after a master has knocked you down skips what they say. You have heard it. A master you have beaten before, and anybody who walks in,
  says one thing standing there and the next as they come at you (`passing.brief`). Whatever must be understood goes first, or third.
- What that did and did not do: there are a quarter fewer pages to press through, but the share of the time spent reading is what it was, about a third for
  somebody slow and four tenths for somebody quick. Nearly all of it is words nobody has read before, about 9,000 in two hours, and more new things
  means more of them. To bring it down, take words out: nothing else is left to find.
- The way to a first ending is as short as it was: whatever makes a hunt longer (`wlong`) waits until after it.

## Weather, hours, and what lives there (`live*.js`)

- Where you are has an hour and a weather: `airOf(run)` on the stair, `shoreAir(day)` at home, `{ h, w }`. A hunt starts at some hour and each floor is one later.
  How they look is `INKS`, `THROUGH` and `FALL` in `src/livesky.js`, and comes into `world.js` only through `AIRS`. A new floor gets a passable set by itself;
  give it a line in each for a good one, then run `node test/colour.mjs`, which looks at every floor in all sixteen.
- What weather does to a fight is `sim.livewx` (in `SIDE`, so it is replayed) and `step` in `src/liverules.js`. It never hurts, never moves a mark or a glint, warns
  first, and `node test/live.mjs 220 table` says whether it changes who wins. Nothing sets it in the ring, on trials, or in a rush.
- Things in the background are `LIVES` in `src/liveplaces.js`: build it, and give a function of time. `N` is what they may notice: how loud it has been, where you are.
  One thing by the edge of each room may be cut or bumped: `THINGS`. Two or three alive at once is enough.
- What is hidden is `PINS` in `src/liverules.js`, one line each, with a note for each in `TUNE`: the tin plays the tune with holes in it, and that is the only place that
  says how many are left. Never point at one. What they give is small and paid between fights (`owe`).
- On the shore everything asks for its place through `place(S, id)` at the top of `src/liveshore.js`: one table and one line.
- What somebody says when they have nothing new to say is `TODAY` in `src/livetalk.js`: by weather, hour, who else is home, and your last hunt. A new person wants a line for
  each weather and hour, and four or five more. `today()` keeps anybody from repeating themselves inside ten visits, and `test/live.mjs` checks it.
- An evening is one entry in `src/liveevenings.js`. A slate on the stair is one line in `SLATES`, and is named after the trial it leads to.

## Panels and bodies

- A page is a screen in the menus (below), not a panel. The few panels there are left show the game behind them: `.pick`, `.opt` or `.big` to choose from, and one `.btn`.
  No inline colours on buttons.
- Any `Squid` is slime. `you.goo.shove(x, y, z)` pushes the soft part, `goo.string(A, B)` ties a string between two moving places,
  `goo.swallow(shape, colour, size)` puts something in it. What the head wears follows the head by itself.
- On a dark floor marks have a pale edge. After changing any floor or body colour run `node test/colour.mjs`.

## Menus (`menu*.js`)

The owner looked at 1.1 and said: "We need this full game menus and everything built out." The fighting had been given everything and the menus were cream boxes full of
text in the middle of a dimmed screen. That is over. What replaces it is one system, and everything that is not the fight goes into it.

- **You cut what you choose.** `menu.word()` is a big word; the one you are on is on a red slab, and the one you pick is cut in two along the line of the sword (`menu.cut`).
  Big words are for deciding where to go. Inside a page, use rows, tiles and buttons, which are quick.
- **Paper, cut at the angle of the sword, right across the screen.** Never a box in the middle, never a dimmed game behind text. `leaf`: slim, half, wide, full, none.
- **Somebody is always standing there.** The clear part is a drawn place (`menustand.js`, `FIELDS` has its colours) with a body in it, turned with a thumb or the other stick.
  Show, do not list: a sword is in a hand and moving, a master is doing the blow you are reading about, a place is a small model of the place.
- **One way in and out.** `menu.add(id, {...})`, `menu.open(id, arg, tab)`. Back always goes back one, tabs turn with [ ] or Q E or the shoulder buttons, the strip along the
  bottom says what the buttons do on whatever is in your hands. `menu.ask()` for anything that cannot be undone; the safe answer is picked first.
- The top of `src/menu.js` says what a screen is made of. If two pages need the same new part, it goes in `menu.js` and `menu.css`, small and named `m...`.
- Words: sentence case, short, in the game's voice, but a menu says plainly what a button does. "Leave the hunt", never a riddle. Numbers mean something or are not shown.
- Still true: nothing is shown before its turn (`c.has(id)`); what is locked may be a shape with a hint only if the thing it hints at has been met. A new player sees few things.
- Must work with mouse, keys only, pad only and one thumb; at 1280x720, 1920x1080, 740x360, 390x844 and with the text size at its largest; with movement off. 44 px to touch.
- The front is `menufront.js`: at most six words on the title, and the rest behind More. A new way to play is one line in `modes()` (`menuplay.js`) and one place in
  `PLACES` (`frontplaces.js`); if it wants a sword or a depth choosing first, send it to `menu.open('hunt', { k })`. To leave a page for a fight or the shore, go through
  `front.leave(f)`: the page stays up until the screen is covered and nothing on it can be pressed. If the rules of a fight change, run `node tools/attract.mjs`.
- Round whoever is standing there: `set: { g, tick(dt, t) }` in what `view` returns (`frontset.js` has water, company, and a sword going through its real blows).
- The larder is `menularder*.js`, and its top comment says which file is which. A part of it is `X.part(id, { name, count, body, view, on })`. Everything in it is
  worked out from the tables: a new master, small one, sword, growth, art or stranger is there at once, and its blows have a name and an answer
  (`menularderwords.js`). What it does need: a line in `SMALL`, `TUNES` or `PLACES` (`menulardersay.js`), and a size in `menulardersize.js`. `test/larder.mjs` says which is missing.
- To show a fight in a menu use the `Yard` (`menularderyard.js`): a real `Sim`, the real bodies and marks, slowed or held as you like, and nothing of the hunt touched.
  `menulardershow.js` is what the hero does in it, as lists of presses. To show a place or a scene, borrow the inks first and give them back: `lend()` in `world.js`.
- `led.lard` is the larder's own notes (`menulardernote.js`): falls to each of them, the quickest, how much of them you have seen, tunes, places, scenes. A save from before has none, and everything that can be worked out without it is.
- **A fight in the gap** is `bout(menu, 'its name', { foe, steps, hand, on ... })` (`menubout.js`): the real rules and the real bodies going round by themselves. `menu.look()` it.
  Use it to show anything about fighting. Its blows are written the way `data.js` writes them, and `hand(i, b)` is what is pressed.
- Options: a line in `ROWS` and something in `SHOW` (`menuopts.js`), a line in `DEF` and a check in `clean()` (`options.js`). Nothing may be there that does nothing,
  and `test/set.mjs` moves every one of them.
- Practice is `sets.yard` (`menuyard.js`): `yard.show({ who, str, still, red })` goes straight in, laid out like that, and comes back to the page it was called from.
  While `yard.on`, nothing is counted: no deeds, no marks, no time, no tape. Keep it so.
- The cards in a hunt keep their ids and are paper too (`menucards.js`, `menuset.css`). A button there with `data-k` is shown: a growth on your own body, a door by
  what is behind it (`GLIMPSE`). A new sort of door wants a line there, or it is only a lit doorway.
- What nobody else writes down for the records is `led.setrec` (`menurecords.js`).
- In the middle of the game (`menuheld.js`, and `menustair.js`, `menushore.js`, `menuover.js` beside it): `held` (stopping), `heldyou`, `stairmap`, `shoremenu`,
  `heldgo`, `heldwants`, `heldwear`, `dead`, `ending`, `results`. main.js makes one `heldUI` and tells it `pause` `shore` `fell` `end` `results` `room` `down`.
  - Stopping shows the fight itself in the gap (`world: true`): the game's own camera, looking to one side. It is drawn once and left alone. Nothing about the fight may change
    while it is stopped (`test/held.mjs` compares all of it), except the art you carry and the form of the sword, which are on the tape.
  - Again (`dead`) is one press and is taken at once: `quick`. Never put anything in front of it, and never let it get slower. A new creature wants a line in `SAYS` in `menuover.js`.
  - `reckon()` says how a hunt went. It comes before the story page and the arrival, and says what they then need not. What is new is worked out from `run.held0`, how things
    stood as you set out. A new sort of ending calls `heldUI.end({ title, facts, lines, found, then })`.
  - The map of the stair is read out of what is kept already: `run.heldway` (what was in each room) and `deeds.heldfell_<floor>_<room>` (where you fell; 9 is under the step).
    A new floor wants a line in `SET` in `menutower.js`, so that you would know it from the other end of the beach.
- The rest of them: `shask` (a hunt that is waiting; open it with `{ at, opts, back }`), `tides`, `pack`, `road`, `upage` in `menulast.js` and `menucoast.js`; `rg`, `bk`, `rt` in `ringui.js`;
  `plcamp`, `plbook` in `pellplay.js`. They kept the names their panels had. A stop on the coast is `ON` and `MARK` in `menucoast.js` for a new stretch, and a sign from `MARKS` or `GLY` (`growui.js`).
  What is chosen every time (a way along the coast, a course) is `menu.slab()`: one press, nothing cut, taken at once. `tower()` can be looked at from any height (`level`): the tide and the last page use it.
- What is not a page is only cut from the same paper, where it was and as big as it was: `came`, `fuse`, `cards`, `reward`, `doors`, `meet`, `choice` (panels in `index.html`), and talk, plates and the tip. Their looks are in `menulast.css` and `menuset.css`.
- A page with little on it is `slim`, so that the picture has the room and not the paper.
- `panel` is 'menu' for all of them, and `__ets.at` is which one it is. A press by a script (`el.click()`) skips the cutting, so tests stay quick.

## A pad and nothing else (`sofa*.js`)

Somebody is on a sofa, three metres from the picture, with no keyboard and no mouse. From the first launch to the last ending they never need one, and always know what to press.

- `sofa.nav()` moves about on everything that has buttons on it, for the arrows of a keyboard as well: it looks at where things are drawn. It stops at the edges; along the names of the pages, left and right
  turn them. What stays along an edge (`STUCK`) comes after what goes by. The other stick reads on (`inp.look`). If what was chosen has been read past, the next press goes on from what can be seen, and A brings it back first.
- `#pa-cur` is the frame, drawn over whatever has the focus, with the button that presses it on its corner. So a new page needs nothing: any `button`, `input` or `textarea` with a `tabIndex` of 0 can be got to, is framed, and
  says A. If something goes from under somebody they are put on the nearest thing to it. Never give the focus to anything that is not there to be seen.
- A button that is over a fight and not on a page: `called(button, 'tech')`, or a number for a button by its place. Its picture is put on it, and is right whatever happens. Then answer to it yourself (`theatre.js` keys).
- Words that depend on what is in somebody's hands: `live(el, () => words)`. A page with a `kbd` or a picture of a button on it is drawn again by itself when that changes; `first.tell()` takes a function for either half.
  Never keep the name of a button in a string that outlives the frame.
- Words to spell: any text box, by pressing A on it. `#pa-keys` writes into it and sends it `input`, so the page does not know the difference.
- What a browser will not do for a pad is said once, in one line (`sofa.say(k, f, over)`), and never pretended: sound before a key or a click, filling the screen, choosing a file, reading what was copied.
- Pressing with the raw button (`inp.raw`, which are down, by place) is for things that only exist in one spot: letters, a picture being made. Everything else goes by action, or it does not follow what somebody has chosen.
- `test/sofa.mjs`: add a page to `PAGES` in `test/sofalib.mjs`, and where B goes from it to `NAMES`, and it is walked all over.

## The shore has a map: ask it for a place

`src/firstplots.js` is where everything on the shore stands. It is a long island now, the camera goes with you, and it is only as big as the people on it.
It has quarters, each round something you can see from far off: `foot` (of the stair) `fire` `school` `front` `stage` `loom` `harbour` `terrace`.

- To put something down, in any `build(S)` or `HERE[id]`: `const [x, z] = S.plot('kettle', { in: 'fire', r: 0.6 })`. `r` is how much room it takes. You get a clear
  bit of sand in that quarter, off the paths and not in front of anybody's face, and whatever asks later goes round it. `at: [x, z]` asks for as near as it can get to
  there, `from: 'abbot'` for beside somebody. Then `S.put` and `S.thing` as before. Please do not write coordinates down anywhere else.
- To give somebody a home that is always theirs: one line in `HOMES`, `[quarter, x, z wide, x, z tall]`. The island grows to hold them, and `S.L[id]` is where they are.
- `LIKES` in `keepsakes.js` is `[quarter, room]`. `S.edge(x, z)` is 1 at the waterline, `S.inland(x, z, 0.9)` brings a point in, `S.rim(angle, k)` is a point on the edge.
- `S.thing({ id, name, talk: 1, new, ... })` is all it takes to be in the list (`Go to`, `src/firstshore.js`), to have a dot over it, and to be walked to by pressing it.
  The one gold mark is whatever the writing in the sand points at (`next().at`). Do not add another.
- People out of the picture are not updated: `act` still runs, the rig does not.

## In the hands

What a pad does to whoever is holding it is one instrument, in three files. `node test/feel.mjs` is about all of it, and nobody has yet held a real one.

- `src/padshapes.js` is the table and the mixer, with no page in it. `SHAPES`: what each of the four motors does and when. The left one is heavy and slow and is the blow; the right one is light and quick and is
  the edge of it; the triggers are the steel. Every shape has to be a different shape from every other by when it happens and not by how hard (`SHOW=1 PART=table node test/feel.mjs` prints the nearest pairs), because a cheap pad can
  only say when. A cut is worked out (`cut`) from the sword (`SWORDS` in `audio.js`), what the sword is made of, what they are made of (`hitdata.js`) and how hard it was, so a new sword or a new body has a feel at once.
- The mixer lets a warning through whatever else is going on, turns your own cuts down under a parry or a wound, and turns everything down a little for hands that have had a lot. A quarter of an hour of solid
  fighting comes to about four seconds a minute of the heavy motor flat out. `PART=cost` measures it: look at it after adding anything that happens often.
- `src/padfeel.js` gives it to a pad. `event` hears what the rules say has happened (Pell and the student too), `hum('name')` is for anything else, `frame` sends. A new effect on a pad takes the place of the last one, so a shape is sent
  in pieces, thirty times a second at the most, and nothing is sent when there is nothing to feel. Never call `playEffect` anywhere else. Phones have only `b`, and only for what they always had.
- **Feel the marks** (`pfMarks`) and **Sound the marks** (`hear`) both ask `marks()` in `access.js`, so they cannot disagree. The tick comes at the first moment an answer would work (`lead`). A bot that does nothing but press what it feels
  answers 19 blows in 20.
- `src/padhand.js` is what two thumbs meant. A dash goes where the stick was, even if it was let go of a moment before, or has bounced past the middle (four in five of those used to go backwards); pointing with the other stick lasts as long as
  it takes that thumb to get to a button; pointing straight at somebody is who you cut, however near anybody else is. All of it ends up as `aim` and `dashTo`, which are on the tape, and only a pad comes here: never ask in the rules what is in
  somebody's hands.

## One voice

Words over a fight go through one queue, `first.air` (`src/firstplay.js`): `banner(a, b)` as ever, or `air.put(kind, key, seconds, on, off, pri)`. They wait for each other, and
for whatever is being taught. A banner that cannot wait (a master's second lesson) has `pri` 2. Never show and hide a message of your own.

## Helping without saying so

- `src/firsthand.js`: `sim.firstH`, 0 to 1, is how much quiet help a fight is given. It comes from falls in this room and from what earlier rooms said (`led.first.carry`), it is fixed before
  the fight starts, and it is on the tape. It makes the glint longer (a blow still lands exactly at `sim.glint`), and gives time in a few other places: one table, `GIVE`. At 0 nothing is different.
  New blows get it for free if they use `sim.glint`. Bots have it too: `ease(sim, fell, parry, carry)`.
  It hears of trouble before anybody falls: a room that was won and cost a third of you or more says so (`learn`), and then the first fall is believed at once. From a quarter
  of it upwards (`GIVE.last`) the blow that would have ended a fight leaves you standing on 1, once a fight.
- `src/firstcoach.js`: what somebody has not understood (`NOTES`), told once or twice ever, at the moment it happens. A new rule somebody could miss: one line there and one in `SAY`.
- The first hunt of all has rooms of its own (`ROOMS` in `firsthand.js`, `run.firstW`), and starts with Mother Reed. Nothing new in the first two floors.

## And pressing, for whoever does not need helping

`src/hardhand.js` is the other hand, and its table is `PRESS`. A bot of ordinary skill used to live two hours here and hardly ever fall: nearly every cut made the small ones flinch, so about
one blow in ten seconds ever reached it, and masters were down in twenty seconds with half of what they know never seen. So:

- `led.hardW` is how much of a name you have: 1 is a good one, and it goes on to 1.5 over many hunts. Masters beaten well raise it, falls lower it, nothing raises it on a hunt that had you down, and one
  hunt is never enough to have much of one. It settles where somebody falls about once in two or three hunts, and stays at nothing for whoever does already. A save without one has it back within a few hunts.
- `sim.hardH` is how much of that is in one fight. Fixed before it begins, on the tape (`SIDE`). None on low water, half after one fall in a room and none after two, less for whoever is being
  helped, less on a high tide, some from the first step in the trench. Above the chair only the small ones and the waiting change: whoever lives there has three lessons already. Never on trials, in practice, duels, the rush, under the step, on the coast or for Pell: they pass nothing to `ease`, and nothing is what they get.
- Nobody hits harder for it, no glint is shorter, no mark is bigger. Masters wait less, last longer, begin the second lesson sooner, go from one string into another, and from half a name on have a third
  lesson. Whoever answers three blows running in the same way gets a string with one more in it, and that one is the other colour (`hardseen`; a ring round them says which). Small ones flinch
  at fewer cuts and swing back, take fewer turns, and there are more of them in a room.
- `node test/hard.mjs table 6 ok,first` is two hours of somebody's life by the rules alone: how often they fell, where, and what was thought of them. It is kinder to beginners and harder on good
  players than the page is (`test/whole.mjs`), so use it to compare one version with another, not to say how often anybody falls.

## A pad

`src/padread.js` turns what a pad says into what it means, and is the only place that does. `PadRead` is one pad: `b` what is down, `v` how far, `n` how often each has been pressed, `l` and `r` the sticks
(`ox oy` with the dead zone taken off, `cx cy` where it lies when nobody holds it), `t` how often anything at all was touched. No real pad has ever been plugged into this: all of it is from what browsers say they do.

- `I.peek()` runs every time the screen is drawn, first thing in `frame()`, also in the frames that are slept through. `poll()` takes what has been counted since it last asked. Never ask for a button by
  looking whether it was up a moment ago: compare `n` with the `n` you last saw (`duo.js` does), and nothing is lost or heard twice.
- Buttons are 0 to 16 as browsers number them. 17 and 18 are only the pictures of the two sticks. What a browser has after 16 is 3 further on (raw 17, Share, is 20), and on a pad that had to be mapped, 40 and its number.
- A trigger counts at `cpTrig` and stops counting a good deal below it. The browser's own `pressed` is not believed for the triggers: it says so at an eighth of the way.
- The device only changes to the pad when something is pressed or a stick is pushed from the middle, never because something is held. `I.settle()` (called by `show()`) makes whatever is held wait for the middle before it moves about a page.
- In menus yes and no are A and B, the shoulders turn the page and the cross goes about, whatever they do in a fight; with `cpHalf` it is LT, LB, and the cross turns the page. The two extra things along the bottom are
  `LABEL.pad.mtech` and `mswap`, on the first button of their own that a page has no other use for. View is `inp.you`: you, on the stair; the stair, on the shore.
- A new ready-made way is one line in `WAYS` (`padways.js`). A new pad that is known is one line in `KNOWN` (`padread.js`). Any other can be shown, one button after another (`Teach`), and is kept in `opt.cpMaps` by its name.
- A pad that goes away while it is being played with sets `I.lost.gone`. `PadUI.frame` (`menupad.js`) stops the fight the way pausing does and puts `padgone` on top. Not in a replay, and not on the shore, where it is only said.

## Whoever would rather not read

Options, Reading, "Pages of story" (`opt.setStory`). Skipped, `cards()` in `main.js` goes straight on to what comes after it, so anything a page of story does has to be done by what comes after and never by
the page. `MUTE=1 node test/whole.mjs ok 2` plays a life that way. Reading and choosing is about two fifths of somebody's first two hours, most of it choosing; the story itself is a line or two on a page.

## Voice

Dry, brief, tender. Things are strange and nobody remarks on it. Jokes come from people being themselves, never from winking.
Short sentences. No exposition, no lore names to memorise, no em dashes. Read `HEARD`, `POOLS` and `STRANGERS` in `src/data.js` for the pitch.

## Testing

You cannot play it in real time, so prove things:

- `node build.mjs`, then `node test/shots.mjs 'tag:js'` for screenshots (they land in `out/`). `G` is `window.__ets`; `adv(n)` steps n frames. **Look at the pictures** with the Read tool. A thing you have not looked at is not done.
- `node test/bot.mjs 24` for balance: better skill must do better, every difficulty finishes, `new @ swim` dies about 1 to 3 times a run.
- `node test/play.mjs eat|spare|rush good swim 55` plays the real page; `FROM=3` starts at floor 4. `node test/input.mjs`, `node test/audio.mjs`.
- Four agents share 4 cores. Run at most two test processes at once, each about a minute, always with `timeout`, and split anything longer into parts that run side by side. Run the whole suite rarely, with `SLOW=5`, in the background.
- Never delete with a variable in the path (`rm $X/*`). Write to a new folder instead.

## Sharing the code

Work only in your own worktree and branch. Commit often with plain messages. Do not push, do not merge, do not publish, do not touch other folders.
Do not commit `dist/`: leave it as it was (`git checkout -- dist` before you commit). Run `npx prettier --write` on files you changed.
Prefer new files over growing shared ones, and keep edits to `src/main.js` and `src/index.html` small and grouped, because all four branches get merged.
When you finish, reply with: what a player will notice, what you verified and how, what is still weak, and any merge notes. Be honest about what is weak.

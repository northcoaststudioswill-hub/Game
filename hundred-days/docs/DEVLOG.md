# The Last Hundred Days: Development Log

## Phase B: the first district, Heartwell Plaza

**Status: playable vertical slice.** `dist/game.html` is a single self-contained file (about 940 KiB) that runs from
file:// or an artifact viewer, on desktop, phone and controller.

![Heartwell Plaza at morning, evening and night](img/plaza-daycycle.jpg)
![A conversation](img/plaza-conversation.jpg)
![On a phone: floating stick, contextual action button, run toggle](img/plaza-touch.jpg)

### What is in it

- **The district** (`src/game/world.js`). A round plaza around the Heartwell: plinth, brass ribs, a breathing core
  behind glass, three gimbal rings, copper pipes feeding the inner lamps, and a gauge counting the days of wind.
  Twelve buildings face the plaza (six homes, Gearwright Hall, The Slack Spring, The Mender, Hall of Records,
  Watch House), with canvas-drawn facades, emissive windows, real doorways and hinged doors. Four streets lead
  out, lined with more buildings. Benches, lamps, four market stalls, two workbenches, a repair pit, a lectern,
  watch posts, trees, crates and a notice board complete it. Static geometry is merged per material, for about
  200 draw calls and 0.5 M triangles with all citizens awake.
- **Gameplay data, not meshes.** `stations` (seats, standing work spots, with approach points and occupants),
  `gatherings` (conversation circles), `doors` (hinge, handle target, stand/inside/outside points), circular
  `obstacles`, an analytic walkable area (plaza disc plus street rectangles), and a waypoint graph with
  line-of-sight edges, A* and string pulling.
- **Day and night** (`src/game/sky.js`). Keyframed sky dome, sun and moon, fog and ambient light. The sun's
  shadow camera follows the player, snapped to texels. Lamps light at dusk as emissive bulbs and additive
  light pools, which is cheaper than about 40 point lights. Windows light per building type and hour.
- **The hundred days.** One game hour is 25 s, so a day lasts about 10 minutes (×4 and ×12 in the menu, hold T or Y to hurry).
  The Heartwell reserve drains linearly to zero at the end of day 100. As it falls, the core dims and stutters,
  the rings slow, lamps dim and flicker, fog closes in, citizens walk more tiredly (gait is driven by energy),
  and the player's spring can only be wound to 35% + 65% of the reserve.
- **Citizens** (`src/game/citizens.js`, `schedule.js`). Eighteen residents, including Brann and Casimir, across
  eight archetypes plus a night watch. Each follows an archetype schedule shifted by a personal offset. They
  walk the nav graph, open their front door with the openDoor clip (handle IK) and go inside, sit down on
  benches, crates and recharge stools (sitDown → sit/recharge → standUp), work at stations (work, repair,
  read, idle), and gather in circles where the word passes around (talk/listen overlays, eyes on the
  speaker). They keep personal distance and sidestep, look at the player when near, and stop to talk.
  When time is hurried, they are simply placed where their schedule says.
- **The player** (`src/game/player.js`, `input.js`). Ilse, as the courier. Camera-relative walking and
  running, an orbit follow-camera that swings behind on its own and avoids walls and the Heartwell, energy
  drain and refill, sitting, and collapse when the spring runs down (you wake at home, weaker). Prompts are
  contextual: talk, sit, draw wind, read the gauge or the notice board, go home and rest. Conversations
  switch to a side-on two-shot. A citizen's name is learned by talking to them. Progress is saved in
  localStorage. There is an ending screen at the end of day 100.
- **Input:** keyboard and mouse; gamepad (sticks, A/B, right trigger to run, Y to hurry, Start for the menu,
  d-pad for dialogue); touch (a floating stick on the left, drag to look on the right, pinch to zoom, action
  and run buttons). The UI uses 44 px targets and safe-area insets.

### How to run

```
npm run build        # -> dist/game.html (district) and dist/lab.html (Character Laboratory)
tools/gb.sh          # dev bundle for game.html (loads dist/game.bundle.js)
```

URL parameters: `?new` (ignore the save), `?h=19.5` (start hour), `?day=60`, `?debug` (fps, draws, tris, sim ms).
Headless driver: `tools/g.sh "<query>" name '<steps>' [w h]`; set `MOBILE=1` for a touch phone viewport.

### Fixed in this pass

- **Ilse's arms were held out in an A-pose** in every clip (visible in the Phase A screenshots). Cause: torso
  cloth thickness, measured from her waistcoat flanks, made the chest capsule wider than the gap her resting arm
  leaves, so the collision correction rotated her arms out every frame. Fix: an invariant in
  `_measureTorsoCloth`. No torso capsule's cloth may exceed the gap the bind-pose arm leaves, and cloth below
  the hip joint is not measured (soft skirts). Cloth under a resting arm is now soft: the garment pushout
  dents it. Validator after the fix: Ilse 39/2/0, Brann 40/1/0, Casimir 39/2/0. Casimir's cloth warning
  in walk is gone. The remaining warnings are 3 to 4 mm foot dips in fall and collapse.
- Shadows now use a depth material that runs the same garment pushout, so cast shadows match the pushed cloth.

### Measured

- Headless Chromium with software GL, 1280×800: 6.5 s to load (all 18 heroes are pre-built behind the loading
  screen, so LOD swaps never hitch during play). The simulation (all citizens, nav, player) costs 2 to 8 ms per
  frame. Render submission takes about 6 ms. The headless frame rate (2 to 65 fps) is bounded by the software
  rasteriser, so it is not a meaningful number. Real-device frame rates are **not measured yet**.
- 18 citizens plus the player: about 200 draw calls and 0.35 to 0.5 M triangles (far LOD is one merged mesh per citizen, and at most four heroes are near at once).

### Known limitations (Phase B)

1. Buildings are facades with a doorway alcove. There are no interiors yet.
2. Conversations are short archetype lines with context (the reserve tier, the current activity, a greeting
   or farewell). There are no quests, memory of what was said, or relationships beyond "known" and a trust
   counter.
3. Citizens' local avoidance is a simple personal-space push. In crowded corners they can still brush each other.
4. Pre-building every hero costs memory (18 full builds). On low-end phones, amortised building in idle
   time with a smaller hero cap would be better.
5. ~~The back of Ilse's head~~ (fixed in B.2).
6. ~~No audio~~ (procedural sound in B.2). No music yet.
7. Real-device performance is unmeasured, on desktop GPU, phone and controller hardware alike.

### Next priorities

1. Measure on real hardware (the quality switch exists since B.2).
2. ~~Deliveries~~ (B.2). ~~Relationships that matter~~ (B.3). ~~The late days~~ (B.4). ~~A choice for the last days~~
   (B.5: the hand-winder and the last night). Next: more requests that change the district.
3. Interiors for the player's home and the tavern. ~~The winding ritual~~ (B.3).
4. ~~Ambient audio~~ (B.2).
5. Back to the characters: the tailoring pass, a back section for bob hair, 16-column skirts.

## Pass C.9: the Great Regulator (build "playtest 14 (C.9)")

![Up the Great Regulator: the weights, the wheel, the pendulum, the Jack of the Hour, the balcony and the line home](img/tower.jpg)

A stopped clock tower to be climbed from the inside: the first of the places *in* the Stillness (`src/game/tower/`). The way in is a winders' stair by the barricade at the end of the north street, from
the thirtieth day, once the grey has the tower. No time passes outside meanwhile; going home costs an hour, the top an hour and a half.

- **Everything in there is grey** but for the little she carries with her. What she winds gets its colour back for as long as it runs, and stays where it stops.
- **Four floors, one thing to learn on each:** two weights on one rope (ride the one, change to the other); the great wheel, and whoever else that wakes, and a bar to swing from; the pendulum, and
  pins that come out of the wall with every tick; the dial, and the Jack of the Hour, who strikes once, then twice, then three times.
- **A choice at the top.** Let it strike: four days of wind, seen from the balcony, the grey going back up the streets. Or keep the piece of brass that stopped it: over half as long again in the grey,
  in this life and every other (`G.loop.knows('pallet')`). Then a long line over the roofs to the Heartwell. The page of lives remembers which.
- **Fair:** a fall costs one floor at most; sailcloth under the pins; every floor is kept once reached; beaten, she comes round on the same floor, wound, and whoever she had beaten stays beaten.
- **It never needed a new way of moving:** ledges and machinery are `routes.stopped` (`hall.js`), and take her along (`carry`). The height map in there is `shaft.js`.
- **Mended on the way:** the city's clock went on striking after it had stopped.
- **A correction to C.8:** the tap swallowed after a slider was not mended there; it only passed by luck. The slider writes itself afresh under the finger, and a touch belongs to the piece it began on,
  so the page never heard it. Now it begins on the slider itself (`.whole > *`): 0 taps lost of 48, in the test that had just lost 14.
- **Checked on the release build:** the tower by an average player in 3 min 40 s with both fights, both ends of it, all three climbing settings, second tries after a loss, saves, a new life, late nights; no
  memory left behind by going in and out. The Jack: a good player 8 of 8, an average one about half. Two whole lives without the tower: 92 minutes each; so about 96 with it.
- **Not checked:** a real phone, a real pad, by ear.

---
## Pass C.8: bugs, polish and the controller (build "playtest 13 (C.8)")

![The same places before and after: nothing between the lens and her, and leaves on the canal's trees](img/lens.jpg)

- **What gets in the way goes** (`city/lens.js`). Awnings, ivy, shutters, lanterns, garden walls and the bridge's piers are one mesh with the houses, so they never faded. They are told apart once,
  when the city is built, and go point by point: near the lens, or near the line from the lens to her. Three to five more draws a frame, nothing measurable otherwise.
- **The fight camera finds the open side** of a street (`fight/cam.js`, `_open`). `tools/seen.cjs` counts, in six awkward places, how often she is hidden: about 9% of the time before, 2.5% now,
  and never for longer than 0.3 s (1.6 before); the lens covered 17% before, 4% now. The fights don't run the same way twice, so these are rough.
- **Text for a sofa:** bigger words for a controller were there, but only came on when the window changed size. Now they come with the controller (17 px to the rem at 1080p, not 14).
- **A slider dragged sideways swallowed the next tap** anywhere on the page (`sideways` in `ui/nav.js`): 5 taps of 72 in the test.
- **The Low Water had no leaves:** the line that draws them had ended up behind a comment.
- **Controller:** run, guard and long presses can be pressed once instead of held; what to press while on a wall; a page that isn't allowed to see controllers says so and what to do; the whole
  screen, refused by the browser, says why. `tools/suite.cjs moves` goes up a house, hangs, comes down and fetches a letter under four layouts.
- **Checked on the release build:** every older check, the controller suite whole (four layouts), 109 of 111 house fronts and all the letters, saves from playtests 9 and 12, and one hurried life
  from the first day to its ending (54 minutes, no errors). The length of an average life wasn’t measured again.
- **Not checked:** a real phone, a real pad, by ear; whether the page an artifact is shown in lets a controller through.

---
## Pass C.7: up the fronts (build "playtest 12 (C.7)")

![Up the front of Lantern House, by the door frame, the flower box and the window arch](img/fronts.jpg)

"Better parkour." A newcomer's test (run at every house front, press jump) showed what was wrong: the moves were there, but only on 38 ladders and pipes that one had to know of. Now she climbs
the houses themselves, by whatever sticks out of them. `PARKOUR.md` has how; `tools/fronts.cjs` runs the test.

- **Blown letters** on the ledges give a reason to look up, and the first day teaches the climb with one.
- **Mended:** hanging on a wall with nothing under her there was no way down (found by the test lives); once in a while a new game began on the title's roof.
- **Length:** four whole lives by the average pad player, who fetches five to ten of the letters: 90, 91, 94 and 96 minutes. The page that asks how the days between will go says what each way comes to
  three times, and then only its name (the pad player's clock doesn't count that).
- **Known:** in the upright menu check a tap on “The controller” is now and then ignored (mended in C.8: the slider before it was to blame).
- **Not checked:** a real phone, a real pad, by ear.

---

## Pass C.6: something gets in (build "playtest 11 (C.6)")

![The first morning: a grey queue is after Quill, and the key comes off her back](img/strays.jpg)

A look for weak points, by filming whole lives at phone size. The worst: on the first day 35 of 40 pictures were a face with words under it, and a life had one fight in
it, usually on day 90, though there were eighteen kinds of opponent.

- **Strays** (`src/game/strays.js`, `tools/strays.cjs`): from the first morning, and on most played days, something grey comes in and goes for somebody she knows. Get there and
  see it off (15 to 25 seconds, a different trick each time), or they run down. Every third is a day's wind back and another turn in her own spring. A life has nine to eleven fights.
- **The first day** is rewritten round it: Kesh's stick is Anselm's key, and the first run and fight come inside two minutes. The sixth is about how to hold it.
- **Talking:** what there is to do comes first; small talk is behind "Ask something else".
- **Mended:** going to bed after midnight threw away the day that hadn't begun; somebody at their own front door when the Stillness took the house stopped the game; a queue kept
  off by a bench never attacked; hints lay over the pad's labels when the screen was upright.
- **Length:** the hours are ten seconds. Four whole lives by the average pad player: 84, 91, 91 and 92 minutes.
- **Known:** she is not given the key in a playtest 10 save that is between the first and the sixth day, until Kesh sends for her on the sixth.
- **Not checked:** a real phone, a real pad, by ear.

---

## Pass C.5: whose city (build "playtest 10 (C.5)")

![Day 60 under the Watch, the Same Share and the Menders, at noon and at dusk](img/city.jpg)

"Choices that change the city." Whose side holds the city can be seen from the front door by the middle of a life, heard in the street, and felt in who
will talk to the courier. The plan, the contract (`G.rule`) and the as-built notes are in `CITY.md`; the code is `src/game/rule/`; the tools are
`tools/rule.cjs`, `tools/folk.cjs`, `tools/roads.cjs` and `tools/endings.cjs`.

- **The streets:** ropes, sentry boxes and a board of numbers; a long table and seven houses with a way through; a gantry over the Heartwell and cots under
  canvas. First signs on the evening of the vote, all of it from day 40, worse from day 70, gone by the next morning if power changes hands on day 60.
- **The people:** sentries who ask for a number (seven ways past them), the noon bell ("Who's short?"), an arm to the cots. People who mind what she did cross
  the road or shut the door, and there are eight ways back.
- **Fourteen endings:** five more, each with a last evening of its own, and every one opens on the city from a roof.
- **The last evening:** where it is a walk from door to door, the Stillness waits on the doorsteps (`campaign.doorsteps`).
- **A shorter life:** the bag is packed from day 6, the hours are 11 seconds and 6 after ten at night, the mornings are about a fifth shorter, and the
  winding takes 12 beats. Four whole lives by the average pad player, one for each side and one for nobody's: 93, 93, 96 and 90 minutes (105 and 114 in
  playtest 9). A hurried one took 60.
- **Checked on the release build:** 22 roads to all fourteen endings and their last evenings on the page; the five new evenings walked with the pad; every way past
  every asking by finger and pad; every place reachable in every city; playtest 9 saves; strands, quarter, loop, satchel, fights and touch both ways up; 19 of 19 roof lines by touch.
- **Draw cost:** one or two more draws, at most 4% more triangles.
- **Known:** the noon bell sometimes only rings, if too few people are free near it. `window.card` is still missed if nobody sits with Bastien.
- **Not checked:** a real phone, a real pad, by ear.

---

## Pass C.4: days of their own (build "playtest 9 (C.4)")

![A table for the Colonel, the good coat, the spoon market, and a person's line of days](img/stories.jpg)

"People's own stories." Twelve small stories run through the hundred days with the courier or without. The plan, the rules and the as-built notes are in
`STRANDS.md`; the code is `src/game/strands/`; the tool is `tools/strands.cjs`.

- **Watching and stepping in:** 52 moments on played days. One waits until she is near; an ordinary prompt lets her take a hand; what came of it stays in the
  street, in the morning news and in the ending. What she saw is on Today in the next life, and on the People page as a line of days.
- **While she stands and watches** the clock goes at half pace, the camera turns to them and looks closer, and no new rescue starts. Somebody passing by gets none of that.
- **Also:** a splash and a wade out of the canal; washing gives way to the camera.
- **Checked on the release build:** every ending of the twelve by finger or pad (`coat:worn` by pad only: the tool's finger walks into a stall); 22 ways to interrupt one; playtest 8 saves; every
  page by finger, pad and keys; fights both ways up, lines, quarter, loop.
- **Length:** four whole lives by the pad player, two on each: playtest 8 took 116 and 106 minutes, playtest 9 took 105 and 114. A life that chases every story is about 12
  minutes longer and reaches some 43 of the 52.
- **Draw cost:** one more draw from three places in the plaza and three from the fourth; about 1.2% more triangles.
- **Known:** if nobody sits down with Bastien on day 50 they may be caught at the last lamp, and the card is never read. The sum chalked on the bridge post didn't show in any picture.
  `touch.cjs --part walk` still trips on a vault. An alarm that has already begun goes on while she watches.
- **Not checked:** a real phone, a real pad, by ear; each side of the main plot against each story; the rare endings (`even` far, `thanks` up) and the `lost` ones.

---

## Pass C.3: off the ground (build "playtest 8 (C.3)")

![Up the frozen washing, on a phone](img/parkour-stillness.jpg)
![A wall run, a kick and two bars, on a phone](img/parkour-wall.jpg)

"More parkour development." The plan and the as-built notes are in `PARKOUR.md`. Everything is on the one jump button: hold to hold on, let go to go.

- **Moves:** wall run and kick, hang and shimmy, bars, poles, awnings that bounce, beams, drop and catch, a roll that keeps her speed, a dive on to
  somebody that opens the fight. `flow` rewards keeping going.
- **Places:** nine lines, and ten flights of stopped things in the Stillness that wake under her and fall.
- **Reasons:** a surge to outrun (about days 40 and 70), a chase each way, top-window post, a pale courier (her own best run), Tamsin's lesson.
- **Checked on the release build:** by finger: run, talk of the city, fights both ways up, every menu; 37 of 38 lines and flights by thumb; 48 of 48
  random starts from the roofs, none lost or stuck; saves, Low Water; a playtest 7 save goes on; 13 played days (early, middle, late) with no errors.
- **Draw cost:** plaza about +1% on day 3. On day 94, with the grey on screen, up to 3 or 4 more draws and 8 to 10% more triangles in the plaza and the
  east street, over the 3% this pass aimed for; those views are far lighter than the plaza in the morning.
- **Known:** the Builders' Way Up goes wrong about one time in eight for ordinary hands (she catches the ladder instead); `touch.cjs --part walk` still trips
  on a vault; washing over the west street can fill the top of an upright screen for a moment; no splash when she falls in the canal.
- **Not checked:** a real phone, a real pad, by ear; chases and the surge by finger.

---

## Pass C.2: Open Air (build "playtest 7 (C.2)")

![Main menu, walking, talking, fighting](look/open-1.jpg)
![Map, today, people, bag, settings](look/open-2.jpg)

The player called the interface ugly and its words too big. Three looks were drawn over real screenshots; they chose this one, saw every menu drawn
in it, and said yes. `LOOK.md` is the rulebook, the two pictures the specification.

- The menus are scenes from the game: the roof at dusk, the city from above, the person, Ilse and her bag (`ui/stage.js`).
- Both typefaces are inside the build. Before this they were only named, so a phone showed its own.
- Goals have a `short` for the screen; the full line is on Today.
- Checked: every page by finger upright and on its side (`tools/touch.cjs`), pad and keys (`satchel.cjs`), quarter, loop, suite; a 6.1 save; 22 days
  by the pad player. `touch.cjs --part ctl` opens and leaves the controller's page over and over.
- Not checked: Safari, a real phone's frame rate. The first opening of People or Bag in the Low Water may pause for a moment.

---

## Pass C.1.1: two thumbs (build "playtest 6.1 (C.1, touch)")

The player is on a phone first. Touch had been left behind: after a won fight nothing could be tapped, the blade, the wheel and other
targets had no button, and with the phone sideways the sorting table's way out was off the screen.

- `pad/touch.js`: a stick wherever the left thumb goes down (past the rim she runs), and round buttons that are the same named
  actions a controller has, so everything that listens to `held` and `hit` works by finger. The wheel opens with a tap.
- The verdict after a fight, the bed page, the sorting table, the satchel and the title fit 390x760 and 844x370, with nothing under
  about 40 px to press in play. Tapping the clock brings the information up.
- `tools/touch.cjs portrait|landscape|small --part run|city|talk|fight|work|menus|walk` plays with real touch events; `tools/screens.cjs
  --mode touch --sizes 844x370,390x760` photographs every screen and lists what can't be reached.
- Not checked: Safari itself, a real phone, frame rate there. The controller section of the settings isn't laid out for a phone.

---

## Pass C.1: live it again (build "playtest 6 (C.1)")

![A street the Stillness has](img/c1-stillness.jpg)
![The satchel's map](img/c1-map.jpg)

Design: `OVERHAUL.md`, `SIDES.md`, `UI.md`. The player's own answers are at the top of each.

- **The Stillness** (`still/`): unpainted grey that comes in with the reserve, seen over the roofs from the first morning.
- **Living it again** (`loop/`): 15 played days to a life; what is learned lasts, and so does the blade. Named people are only
  taken after a warning on a day the player lived.
- **Three sides** (`sides/`): the Watch, the Same Share, the Menders, or nobody; nine endings, one of them the way out.
- **Fighting** (`fight/`): see below. Ropes and bunting fade when they come near the lens, sooner in a fight (`over` props in
  `world.js`; 121 of 128 fading props are used).
- **Screen and satchel** (`ui/`), **controller suite** (`pad/`): `tools/satchel.cjs`, `tools/screens.cjs`, `tools/suite.cjs`.
- **Polish**: Ilse's hair and coat, plaster, rain light, the Low Water at night, far roofs.
- **Length** of a life, pad player on the release build: average 100, 108 and 111 min, careless 54. The wish was 60 to 90. Most of
  what is left is reading and optional work.
- **Cost** on High against playtest 5: plaza 134 → 144 draws, 748K → 838K triangles, 15.6 → 18.1 reads per pixel; other views
  2 to 9% more triangles; a conversation reads 13.5 → 21.3.
- **Checked**: all six bot modes and nine endings; quarter 48 of 48; loop, satchel and suite; a playtest 5 save.
- **Not checked**: a real GPU, a real controller, ears, a person.

---

## Pass C.1, fighting (branch wt/fight)

- **What it is**: `src/game/fight/`. The key-blade, a three-strike string, a wound strike that goes all the way round, a leap, guard, a timed parry,
  steps and rolls; Watch, Low Water, Menders and hired hands; seven named duels; five grey figures with a trick each; one big one in three stages;
  a first lesson from Brann; Full, Easier and Story. The contract and how to call it are at the end of `OVERHAUL.md`.
- **Measured** with `tools/fight.cjs` (pad only, no picture; good, average and careless hands). Two against one at level 2: average hands
  win 41 of 48 and careless ones 38 of 48, in 16 to 26 s, with a tenth to a quarter of her spring gone. Vesna and Marrow take about 26 s, the
  lamplighter about 55 s (average 8 of 10, careless 5 of 10). Careless hands still win more than the 60 in 100 that was asked for.
- **Cost**: one draw in ordinary play (the blade on her back). In a fight: about 27 draws for each person, one for each grey figure.
- **Known**: ropes and the hoist by the south stalls can cross the picture; two halberds in a narrow street are a lot; a person's hands may find the
  parry window (0.2 s, 0.34 on Easier) tighter or looser than the simulated ones do.
- **Not checked**: real hands, a real controller, ears, a real graphics card.

## Pass B.11: a second district, the post, a living plaza, rooftops (build "playtest 5 (B.11)")

![Over the roofs, and along a rope line](img/b11-roofs.jpg)

- **The Low Water** (`quarter/`): the district across the canal, open from day 24 and optional. Six people, a lock, a rope lift,
  a soup round, a tide engine, twelve finds; it has a part in the council and the endings. `tools/quarter.cjs` runs 44 checks.
- **The post** (`trade/`, `courier.js`): a sorting table each morning, parcels that change how she moves, letter slots, a
  whistle, ten dead letters, a mending bench, help earned from people.
- **City life** (`life/`): about 40 activities with props, 108 overheard exchanges, 18 small events, a cat, a dog, pigeons.
- **Climbing** (`move/`): one button (B, C) jumps, climbs, vaults and slides. Ladders, pipes, planks and rope lines over the
  whole plaza, nine plates, six set pieces, and "Climbing help" with three levels. No fighting.
- **Wind**: walking and running cost less as the spring's cap comes down, less again under 18%, and seats in the Low Water
  give a little back. Before this the pad player was down to 1% on day 80.
- **Fixed**: edge markers no longer cover the satchel; she stops jogging against walls; the strip that led out of the world.
- **Size**: the release build is about 2.5 MB, over the old 2.4 MB target. The target was ours; nothing depends on it.
- **Known**: the lock and the soup round have no objective arrow; goods can hide a merchant's hands; stone right by the
  lamps in the Low Water is too bright at night, and its stalls too dark.
- **Length**, by the pad player on the release build: careless 1 h 34, average 3 h 48, helpful 5 h 21. No console errors. An
  average game's lowest spring is 12% (day 88). The helpful one ran down three times, each time after a night without sleep.
- **Not checked**: a real GPU, a real controller, ears, a person.

---

## Pass B.10: rooms, a score, a walked playthrough, smoothness (build "playtest 4 (B.10)")

![Ilse's attic, the Mender, the Slack Spring](img/b10-rooms.jpg)

- **Rooms** (`rooms/`): the Slack Spring, the Mender and Ilse's attic, entered through the real doors. Citizens use them on
  schedule; five scenes moved indoors; bed, letters and keepsakes live in the attic.
- **Sound** (`sound/`, `audio.js`): rendered instruments, an original theme that stops one note short until the best ending,
  a version per chapter, a soundscape that follows place, weather and reserve, a voice per citizen. Checked by
  measurement only: nobody has judged it by ear.
- **A player that only uses the pad** (`tools/player.cjs`, about 20x real speed) finished the campaign as three kinds of player.
  It found an unreachable goal on day 44, crowds that walled the courier in, and 50 idle minutes in an average game (now 3).
  Measured length: careless about 1 h, average 2 h, helpful 3 h.
- **Trust** (`trust.js`) grows by kind of help. **Passing time** (`wait.js`) from benches, the tavern and home.
- **The winding**: people have to be asked. Twelve pairs of hands make the "Many hands" ending; waiting ten days for more is a
  choice. An average player gets "A few more days", a helpful one "Many hands".
- **Smoothness** (`pace.js`, `lighten.js`, `tools/perf.cjs`): resolution follows the frame rate, first quality guessed from the
  GPU name, frame-rate limit, warm shaders. High, plaza: 170 → 123 draws, 945K → 686K triangles, 26 → 16 texture reads per
  pixel in the scene pass.
- **Not checked**: a real GPU, a real controller, ears, a person.

---

## Pass B.9: the overhaul (build "playtest 3 (B.9)")

![The title](img/b9-title.jpg)
![Evening on day 60, midday on day 20](img/b9-city.jpg)
![The cast](img/b9-cast.jpg)
![Light through the day, rain, snow (old city)](img/b9-light.jpg)

Six parallel passes against one brief (`docs/ART.md`), then combined.

- **Campaign** (`campaign.js`, `script.js`, `cast.js`). Six chapters over 25 played days; the days between pass in a
  summary, or can be lived one by one. A vote on who gets the remaining wind, consequences, seven endings, eighteen voices.
  Estimated 3.5–4.5 hours.
- **Faces** (`headform.js`, `facepaint.js`, `hair.js`, `headwear.js`, `casting.js`, `expressions.js`, `faceanim.js`):
  sculpted heads, glass eyes, 15 expressions, 16 hair styles, a hand-cast ensemble.
- **Bodies and clothes** (`form.js`, `tailor.js`, `garments.js`, `wardrobe-pieces.js`, `wardrobe.js`): joined shoulders,
  tailored layers, 2–4 outfits per trade, a bearing and walk per trade.
- **City** (`world.js`, `city/`): twelve distinct houses, a new Heartwell, goods, foliage, birds, skyline, street ends that
  explain themselves, decline over the hundred days.
- **Light** (`look.js`, `sky.js`, `post.js`, `ambience.js`): one tuning table by hour, ambient occlusion, bloom, grading,
  wet ground, snow from day 84, focus in conversations.
- **Interface** (`ui/`): title, tabbed settings, HUD with a hundred-tooth dial, close conversation shots, the journal as a
  book, queued notices, day cards, a scrolling epilogue.
- **Fixed while combining**: far hills stood as a flat band against dusk; props near the lens fade through multisampling
  instead of speckling; talking no longer fixes a grin; each day starts with the Heartwell in view rather than a tree.

**Numbers** (High, plaza, shadows included): 135–160 draws, 0.9–1.0M triangles; near characters 52–70K triangles, far 4–7K.
`game.html` is 1.7 MB.

**Checked on the combined build**: `tools/bot.cjs` plays the campaign to an ending (it teleports and skips the action
moments); the opening by simulated pad; the clothing validator (0 fails on the three presets).

**Not checked**: a real GPU's frame rate, a real controller, sound by ear, a person playing it through. Trust still builds
quickly for a helpful player, so the best ending may come too easily.

---

## Pass B.8: action moments, a wider camera and half the draw calls (build "playtest 2 (B.8)")

![Winding someone before the cart comes](img/action-rescue.jpg)
![Carrying the flame](img/action-lamps.jpg)
![A shift at the public crank](img/action-crank.jpg)

Five parallel passes, then combined and tested together. Nothing here is combat. Menu → *Action moments* switches the
three new activities off and leaves the calm game.

- **Contract** (`action.js`): each activity is a module with `update`, `interactables`, `busy`, `cancel`, `save` and so
  on. One shared bar at the top; one module owns the controls at a time and the others' clocks stand still.
- **Rescue sprints** (`rescue.js`): when someone runs down, the Watch's handcart sets out. Limit = running time × 1.5
  + 9 s. Hold interact for 3 s to wind them (letting go slips 30%/s). +4 to +6 trust and 0.15 down to 0.08 wind. Too
  late: they are gone until 06:00.
- **Night lamp runs** (`lamprun.js`): from day 5, 19:00–20:30, once a night (not days 50 or 100). 3, 4 or 5 lamps; the
  flame is budgeted from real path lengths. Late on, a full round keeps up to three dead lamps lit about four days.
- **Winding rhythm** (`rhythm.js`): a daily shift at the public crank, or the Mender's once open. Windows ±0.09 s and
  ±0.19 s. The hand-winder uses it too: up to +2 days on top of the old result, never less.
- **Camera**: exact building collision, thin props dither out, wider off-centre framing, wider still at a run.
- **Performance** (High, day 3, 10:00): draws 227–248 → 97–106, triangles 440–482K → 254–291K, simulation and matrices
  2.9 → 2.0 ms per tick. One automatic quality step down if the frame rate stays under 32, never over a player's choice.
- **First-day guide** (`guide.js`), and a "click for sound" hint for controller players.
- **Fixes**: Esc closes the menu; no freeze after talking to someone mid-errand; the dance can be reached and finished;
  stopped citizens' parcels go to their door or back to the sender; won days show in the HUD; napping on day 100 no
  longer skips the vigil; the night watch and the music box's owner can't stop for good while they're needed.
- **Not verified**: a real controller, sound sync by ear, difficulty by feel, real GPU frame rates, touch.
- **Known**: a few day and weather combinations (days 59 in rain, 86, 95, 96) leave a lamp run just short if you always
  take the nearest lamp; the camera can jump up to 0.8 m when whipped round a building corner; reloading mid-rescue
  restarts that rescue.

---

## Pass B.7: Xbox controller first, then personal stories, rain and Lantern Night

![A conversation driven by the controller](img/pad-dialogue.jpg)
![One last dance](img/plaza-dance.jpg)

### Controller (the priority)

There is no physical pad in the build environment. Every check below used a simulated standard-mapping
Xbox controller injected into the page (`navigator.getGamepads`), including a `vibrationActuator`.

- **Mapping** (the standard mapping is what Xbox controllers report on Chrome, Edge and Firefox):

  | Input | Action |
  |---|---|
  | Left stick | Move |
  | Left-stick click | Toggle running (a "Running" badge shows) |
  | RT (held) | Run |
  | Right stick | Camera |
  | LB / RB | Zoom |
  | A | Interact / choose |
  | B | Leave / back |
  | X or View | Journal |
  | Y (held) | Hurry time |
  | Menu | Menu |
  | D-pad, or the left stick pushed past 60% | Navigate |

- **Feel.**
  - Sticks use a radial dead zone (16% on the left stick, 14% on the right) with a response curve (1.2 left,
    1.7 right) for fine aim.
  - The camera turns at a fixed rate in radians per second (3.0 yaw, 2.0 pitch at normal speed). It used to
    turn a fixed amount per frame, so it ran faster on fast displays.
  - Navigation repeats: the first step is immediate, then one step every 0.13 s after 0.4 s of holding.
- **UI.**
  - Every sheet (menu, ending) is navigable: the d-pad moves spatially to the nearest button in that
    direction, with a green focus ring. A presses, and B leaves the menu.
  - In dialogue, the selected answer carries a green A glyph, and the d-pad moves up, down, left and right
    through the answers.
  - A hint bar shows A choose, B leave, the d-pad to move and R to scroll. The keyboard sees its own hint
    instead.
  - The world prompt shows a green A. The right stick scrolls the journal.
  - In pad mode the mouse cursor is hidden and the touch controls are suppressed, even on touch-screen
    devices.
- **Settings** (menu → Controller, saved): invert camera, camera speed (slow / normal / fast), rumble on
  or off.
- **Rumble** on collapsing, handing over a parcel, lending wind, the race countdown and "Go", turning the
  hand-winder, giving your spring, the last tick, finishing a story, and connecting a controller.
- **Connect and disconnect.** A toast greets a newly connected controller. Losing the controller while
  playing with it opens the menu (paused).
- **Camera fix found while testing:** citizens standing right against the lens are now hidden for that frame
  instead of filling the screen.

### Personal stories (`src/game/stories.js`)

A small chain engine with seven step types (talk, collect, visit, find, follow, meet, door). Steps that need
the courier carry a gold star marker. Each finished story gives +3 trust, a **keepsake** (listed in the
journal) and a line in the ending. The eight stories:

| Story | Owner | Unlocks | Steps |
|---|---|---|---|
| The list | Casimir | day 15, trust 3 | slip his council token to the drifter; tell him |
| First memories | a scholar | day 6, trust 3 | collect four first memories (ten written) from people who know you |
| One last dance | an elder | day 18, trust 4 | meet by the tavern lamp 19:00–23:00 and dance |
| Past the edge | a youth | day 10, trust 3 | they follow you to the end of any street |
| The bell pull | the watchman | day 28, trust 3 | learn the bell at the Watch House 18:00–21:30 |
| A clean ledger | a merchant | day 24, trust 3 | tell three debtors their debts are forgiven |
| My mother's spanner | a worker | day 12, trust 3 | find it at the end of the north street |
| Lantern House | the drifter | day 16, trust 4, after the key | knock at Lantern House; carry back the note |

More details:
- **The dance** is a new animation clip (`dance`): a 2.4 s waltz in closed hold, down on one and rising on two
  and three, with a side-to-side sway. It matches the music box's 0.4 s beat. The two dancers circle their
  midpoint while the waltz plays there, with or without the music box.
- **Following** uses re-pathing every 0.8 s. The youth walks, or runs if more than 6 m behind.
- **The bell pull** pays off at the very end: the bell rings during the finale.

### Rain and Lantern Night (`src/game/weather.js`)

- **Rain.** About one day in six (not on windings, Lantern Night or day 100), for 2.5–6.5 hours.
  - It eases in and out over a few seconds.
  - 1,400 recycled streaks fall around the camera in one draw call, with wind drift.
  - The sky dome and fog go grey, and the fog draws in. The sun dims by 70%.
  - A high-passed rain hiss plays.
  - Elders, gentry and scholars on benches, walks or in circles go home. Anyone else who would sit on a
    bench goes to the tavern instead.
  - Half the citizens greet you with a rain line.
- **Lantern Night**, day 50, 20:30–23:30.
  - Everyone gathers at the Heartwell ring.
  - At 21:00 the bell rings and each citizen releases a paper lantern (additive sprites that rise, drift and
    flicker for about 85 s).
  - The courier can release one of her own at the gauge, and then one for each citizen who has stopped.

### Playtest prep (build "playtest 1 (B.7)")

Desktop and the Xbox controller come first for this build.

- **Title menu at boot.** The game opens paused on a title sheet. Its first button reads *Begin*, *Continue (day N)*
  or *Resume* and has pad focus, so A starts the game. URLs with `day`, `h` or `nomenu` skip the title sheet (for
  tests).
- **First-time controls toast** when the game starts. It differs for pad and keyboard.
- **Esc** opens the menu on desktop when nothing else is open. **F** toggles fullscreen.
- **Menu → Playtest row.** It has fullscreen, *jump to day 10 / 20 / 50 / 80 / 100* (so a tester can try late
  content without playing 100 days), and the build label.
- **New game** without a browser `confirm()`: press the button twice, which works on a pad too.
- **Fixes:**
  - Story meet-ups bring their owner out of their house, so evening meetings no longer stall.
  - The lantern interact at the gauge now beats talking to the people crowding around it.
  - The rain streaks are brighter and longer.

---

## Pass B.6: much more to do (content for playtesting)

![A quarrel in the plaza](img/plaza-quarrel.jpg)
![The journal](img/plaza-journal.jpg)

Performance work is parked until playtesting, at the user's request. This pass is all content.

- **Journal** (J, the ✎ button, or Back on a gamepad). It has three sections:
  - *In hand*: parcels with where the recipient is, each active errand with a hint, the hand-winder parts
    still needed and who holds them, and project progress.
  - *People*: everyone known, with trust as eight pips, stories heard, and who has stopped.
  - *Your record*: parcels, errands, races, quarrels, citizens given wind, lamps relit.
- **Daily errands** (`src/game/errands.js`). There are 3–4 a day, deterministic, from citizens without a
  parcel to send. A speech-bubble marker floats over the citizen who has one. Errands lapse at midnight.
  - *Message*: tell someone something (8 messages, each phrased for the sender and the recipient, with a
    reply).
  - *Fetch*: collect a good from a named merchant and bring it back.
  - *Lost thing*: 8 items, dropped 5–16 m from the owner's home. A twinkling glint shows within 9 m. Pick it
    up and return it (+2 trust).
  - *Company*: elders and the outcast ask you to sit near them while they rest. Sit within 3 m for half a game
    hour (+2).
  - *Race*: youths race you to one of six landmarks. "Ready… Steady… Go!", with a marker on the finish.
    The youth runs at 78–90% of a full run, so a rested courier who takes a good line wins (+2, or +1 for
    losing).
- **Quarrels.** About a third of afternoons from day 3, the two closest citizens in the open stop and argue
  face to face (argue overlay, 5 topics). Talking to either brings up both sides. Ilse can side with one
  (+2 for that one, −1 for the other) or calm both (+1 each). Left alone, they part unreconciled after
  1.6 hours.
- **District projects** (`src/game/projects.js`), changes that last:
  - *The Mender's oil*: three flasks of clock oil, one a day from each merchant. Once delivered, the run-down
    are carried to the Mender at 16:00 and wound, and nobody stops for good.
  - *Lamp oil*: once lamps fail, the night watch explains the trick. Merchants spare a flask a day each, and
    each relights a dead lamp until the reserve falls another 10%.
  - *The music box*: the second gentleman lost his wife's music box on the west street. It glints near the far
    end. Returned, it plays a procedural waltz at The Slack Spring every evening from 18:00 to 01:00:
    16 bars in D dorian with a bass on the downbeat, spatialised and panned toward the tavern
    (`audio.js`).
- **Higher stakes in the last weeks.** Below 30% reserve, anyone still run down at 20:00 has a 3-in-5 chance
  (deterministic) of stopping for good, unless the Mender is open. Brann, the hand-winder part holders and
  the Mender are protected while the story needs them. Stopped citizens disappear from the plaza, get a line
  on the notice board ("IN MEMORY…") and the journal, and are counted in the ending.
- **Dialogue.** Up to seven options (keys 1–7). Lines from a second speaker are labelled with their name.
  The text updates live, which quarrels need.
- **Ending tally.** It now also counts errands, races, the Mender, relit lamps, the music box, and who
  stopped.
- **Tested headlessly:**
  - every errand type through clicked dialogue: message, fetch, lost, a race won, and company completed at
    0.53 h;
  - a quarrel staged and calmed;
  - all three projects completed;
  - a citizen stopping at 20:00;
  - a save and load round trip of all new state.

---

## Pass B.5: the hand-winder, and a choice at the end

![Turning the hand-winder at the tenth-day winding](img/plaza-winder.jpg)
![The last night: giving the Heartwell your own spring](img/plaza-lastnight.jpg)

The hundred days now have something the player can change, and the ending depends on it (`src/game/quest.js`).

- **The quest.**
  - From day 8, once Brann trusts the courier (trust 2), he can be asked "Is there nothing anyone can do?".
    He remembers an old hand-winder: a crank that let the whole plaza wind the Heartwell together.
  - It needs four parts, each held by a particular citizen who must trust the courier enough to part with it:
    | Part | Held by | Trust needed |
    |---|---|---|
    | spring steel | a merchant | 2 |
    | gaskets | the other worker | 2 |
    | the drawings | a scholar | 3 |
    | an old brass key | the outcast | 3 |

    The outcast's key ties back to their story about losing Lantern House. Below the threshold, the holder
    refuses in character.
  - Parts ride in the satchel (they don't count against the three parcels) and are handed to Brann. He
    builds the winder in two days. It then appears on the north face of the Heartwell: an iron pedestal with
    a brass gear wheel and crank, tapped into the lamp pipe.
- **Turning it.** It works only while the plaza is gathered, with at least eight citizens at the ring: a
  tenth-day winding, or the vigil. Ilse plays the work clip at the crank, the wheel spins, the core flares
  and the bell rings. Every gathered citizen with trust 3 or more joins in (laugh overlay). The reserve gains
  `round(2 + 0.75 × helpers)` days, so failing lamps come back and the late-days effects recede. It can be
  turned once. The reserve formula is now `1 − ((day − 1) + h/24 − bonus) / 100`, clamped.
- **The last night's choice.** During the vigil the gauge offers "Give the Heartwell your own spring". If
  she accepts, Ilse turns to the core and collapses. The Heartwell gains 3 days plus four times her remaining
  energy, citizens who trust her play the cry overlay, and the ending follows.
- **Endings:**
  - *The Heartwell is silent* (no extra wind).
  - *The Heartwell turns*: "Midnight came, and the Heartwell did not stop. Wound by N pairs of hands…".
  - *The Heartwell turns*, after the sacrifice: "You gave the Heartwell the last of your own wind…".
  - Each ending is followed by the tally of people known, parcels carried and citizens helped.
- **Tested headlessly:**
  - the full quest through dialogue clicks, including the refusals at low trust;
  - the crank at the day-20 winding: 12 helpers, +11 days, reserve 0.805 → 0.915;
  - the sacrifice and the endings' text.

---

## Pass B.4: the last weeks

![The vigil on the last night](img/plaza-vigil.jpg)

- **Lamps fail one by one.** Each of the 32 lamps has its own threshold. Street and outer-ring lamps go out
  between 45% and 12% reserve, and the eight lamps the Heartwell feeds go out last (below 10%). A lamp
  stutters for a moment near its threshold and then stays dark: the bulb gets a dead material, and its light
  pool's vertex colour drops to zero, so the shared pool mesh stays a single draw call. A toast notes the first
  lamp to fail and then the count, at most once a game day. The gauge panel reports it.
- **People conserve their wind.** Below 30% reserve everyone with a home goes in earlier (the curfew moves
  from 21:00 towards 16:30). Below 20%, more and more citizens stay home all day (deterministic per citizen
  and day, up to 45%; the Watch keeps working). Measured at 11:00: day 70 has 17 citizens out, day 85 has 15,
  day 95 has 14.
- **Rationed stools.** Below 40% reserve the Watch rations the stools to a share of 0.2 + R of a full winding
  per day. When Ilse reaches it, a watchman taps the stool, she stands, and the stools stop offering
  themselves until morning. The gauge panel states the ration.
- **The last day.** On day 100 the core's remaining glow drains with the last hundredth of the reserve, down to
  a dark ember by night. From 19:00 every citizen comes to the Heartwell for the vigil, and Ilse can't go
  home to sleep through it. At midnight the clock stops, a slow four-second fade plays, and the ending
  follows. The ending adds "You were there, standing among them, when it stopped" if Ilse was at the vigil.
- **Tested headlessly:**
  - lamp counts at day 70, 88, 95 and 100;
  - the vigil (18 of 18 citizens), the finale and the ending text;
  - the ration cut-off and the toast.

---

## Pass B.3: relationships that matter

![A citizen run down by the benches](img/plaza-rundown.jpg)
![The winding on the tenth day](img/plaza-winding.jpg)

- **Memory** (`c.memory`, saved). Citizens remember parcels they sent or received and help they were given,
  for six days. The first greeting of the day refers to the most recent one ("You brought me a jar of
  graphite yesterday. From Brann.").
- **Return parcels.** About half of in-person deliveries lead the recipient to send something back the same day
  (deterministic per job), with its own ask line.
- **Running down** (`src/game/events.js`). Once the reserve falls below 75%, `floor((0.75 − R) × 8)` citizens a
  day (at most four, elders and the outcast first) run down between 9:00 and 17:00 wherever they stand. They
  play the `collapse` clip and stay down. Ilse can "lend a turn of her spring": it costs 15% of her energy,
  is refused below 20%, plays the exchange clip with a hand IK target on their chest, and raises trust by 3.
  They then get up with `getUp`. Anyone still down at 20:00 is carried home by the Watch. The number helped
  is saved and appears in the ending.
- **Friends wave.** Citizens with trust 4 or more who are walking or idle, and who see Ilse 2–7 m ahead,
  wave at most once per game hour.
- **Stories.** "Tell me about yourself" appears at trust 3, 5 and 7, with three fragments per archetype
  plus Brann's and Casimir's own. Conversations always keep "Goodbye" as the last option.
- **The winding.** Every tenth day from 11:45 to 12:30, an override replaces every citizen's schedule (except
  a night watchman asleep at home). They take one of 26 slots in a double ring at r 5.9–6.6 facing the
  core and look up at it. At noon the bell rings five times and the core flares (emissive, light and ring
  spin), easing off over half an hour. The notice board announces the next one.
- **Tested headlessly:**
  - day 50: one rundown is planned, lending wind works, the citizen gets up and returns to their schedule,
    and the next greeting is "I'm still ticking. Thanks to you.";
  - day 10 at 11:48: all 18 citizens are in the ring;
  - day 3: four deliveries produce two return parcels;
  - Brann at trust 5 tells his first story;
  - a trust-5 citizen waves;
  - memory and stories survive save and load.

---

## Pass B.2: the courier's work, sound, quality settings

![Handing over a parcel](img/plaza-delivery.jpg)
![Satchel, recipient marker and edge arrow](img/plaza-satchel.jpg)

- **Deliveries** (`src/game/courier.js`). Each morning three or four citizens have something to send (deterministic
  per day). An envelope floats over them. Asking "Anything to deliver today?" offers the job, and the
  satchel holds three parcels. The recipient gets a brass diamond, an arrow at the screen edge when they are
  out of view, and a satchel line in the HUD saying where they are and what they are doing. Handing over in
  person plays the exchange clip, with Ilse's hand IK-targeted to the recipient's hand, and builds trust with
  both people. If the recipient has gone home, the parcel can be left at their door. Unaccepted offers lapse
  overnight, and carried parcels keep. The count of parcels carried is saved and appears in the ending.
- **Sound** (`src/game/audio.js`), all synthesised with WebAudio, with no audio files:
  - the Heartwell's two-part tick, panned and attenuated, slowing and skipping beats as the reserve falls;
  - a wind bed that rises at night;
  - a crowd murmur that follows the number of people talking nearby;
  - metal-shod footsteps on the player's gait contacts;
  - citizens' speech as short pentatonic chimes, each voice in its own key;
  - the plaza bell at 6:00 and 18:00.

  It starts on the first gesture, and there is a mute toggle in the menu (remembered).
- **Quality setting** (menu; `?quality=high|balanced|low`):

  | Setting | Pixel ratio | Shadow map | Hero cap |
  |---|---|---|---|
  | High | 2 | 2048 | 4 |
  | Balanced | 1.5 | 1024 | 3 |
  | Low | 1 | none | 2 |

  Phones default to Balanced. With no shadows, the district drops to about 130 draw calls.
- **Conversation camera:** it picks the side and angle whose view no bystander, lamp, tree or wall blocks.
- **Hair:** bob, braid, swept and cropped hair now have volume at the back, so the skull plate no longer shows
  through (it was the "blindfold band" seen from the follow camera).

---

## Phase A: Character Laboratory and the three foundational citizens

**Status: rig-verified and validator-clean, awaiting art-direction verdict.** The Laboratory runs, and all three
characters build, animate, interact with furniture, stairs and each other, and export and import as JSON.
Since pass A.2 (garment pushout), the validator reports **0 failures** for the three foundations
across all 41 clips, and 1 failure in 328 rows for 8 random citizens. History and numbers below.

![The three foundations](img/three-foundations.jpg)
![Faces](img/faces.jpg)
![Plaza crowd with LOD](img/plaza-crowd.jpg)

### How to run

```
cd hundred-days
npm install
npm run build        # -> dist/lab.html (single self-contained file, ~930 KiB, works from file://)
npm run dev          # unminified bundle; then open index.html (loads dist/lab.bundle.js)
```

URL parameters: `?c=ilse|brann|casimir|random`, `?set=stage|room|stairs|duet|plaza`, `?clip=<name>`.
Keyboard: space play/pause, `,` and `.` step frames. Controller: LB/RB cycle clips, A plays or pauses, right stick orbits.
Touch: drag to orbit, pinch to zoom; on phones the panel becomes a bottom sheet (☰ toggles it).

---

## Technical decisions

| Area | Decision | Why |
| --- | --- | --- |
| Engine | Three.js r187, plain ES modules, esbuild into one IIFE, inlined into one HTML | No framework and no runtime dependencies; the same file runs on desktop, iPhone and in an artifact viewer. |
| Character data | Versioned **DNA** (`src/character/dna.js`): body, face, finish, eyes, hair, outfit, persona and condition. `sanitizeDNA` clamps every value and allows one garment per slot | One JSON object fully rebuilds a citizen. Import accepts partial or older configs. Procedural citizens use the same path as hand-authored ones. |
| Skeleton | `THREE.Bone` hierarchy with identity rest rotations; 95 bones including 3-segment fingers, a jaw, eyes, upper and lower lids, brows, and 16 skirt bones. Limits are authored for the left side and mirrored to the right | Rest pose = zero rotation makes keyframes, mirroring and limits trivially composable. |
| Body | Rigid porcelain/metal parts authored in bone space, weight 1, **merged per material** into 5 SkinnedMeshes. Tint, wear, grime and scratches are baked into vertex colours | About 27–29 draw calls per fully dressed citizen (body, garments, face shells, eyes, core), and materials are shared across the crowd. |
| Face | Parametric sculpt (jaw taper, cheekbones, sockets, brow ridge, nose, lips) split at the mandible seam into an upper shell and a hinged jaw shell. 5 morph targets are generated by re-evaluating the sculpt. Glass eyes use an aperture iris texture. Lids, brows and jaw are bones. Paint, cracks and repairs (kintsugi gold, brass, staples) are drawn on canvas | Theatrical expression comes from a few big readable shapes instead of a dense face rig, and fits the porcelain-mask premise. |
| Clothing | **Shrink-wrapped swept tubes**: each garment's cross-section radius table is fitted to the real body geometry plus all inner layers, then offset by a per-layer clearance. Slope-limited smoothing bridges hollows. Skin weights are cross-faded across joints. Skirts and coat tails ride 8×2 spring-driven bones | Any outfit fits any body proportion without hand tuning, and the rest pose cannot clip by construction. This avoids free cloth simulation, as the brief requires. |
| Hiding | Body parts fully covered by opaque garments are not emitted into the body mesh | Covered parts can never poke through. This also saves triangles. |
| Collision | Capsule proxies per segment. Torso capsules take their cloth thickness from the **measured** garment envelope (90th percentile), not a constant. Pair table: arms vs torso and head, arms vs legs, and leg vs leg | Corrections keep limbs out of the cloth players actually see. |
| Correction | After the pose: minimal-rotation corrections at the shoulder or hip, joint clamping, two-bone IK for feet and hands, pelvis height from feet, seat or lying surface | Clips can be authored loosely and the runtime keeps them physically plausible. |
| Secondary motion | Verlet chains per skirt column with whole-segment swing-clear against leg capsules, so cloth drapes over a raised thigh. Endpoint push-out from hands and forearms. Neighbour constraints | Skirts drape over the lap when seated instead of hanging through the thighs. |
| Animation | Layered: Catmull-Rom keyframe clips with overlapping action (distal lag); procedural gait from persona and condition (limp, hanging arm, tremble, low-energy shuffle); crossfades; an upper-body overlay; additive posture and breath; look-at with saccades; blinks; face blending | Personality and deterioration change every motion without extra clips. 41 clips in 4 groups. |
| Validation | Dev-time validator. For each character, clip and one of 20 sampled frames it checks capsule contacts (with cloth), CPU-skinned garment vertices **relative to their bind-pose depth** inside foreign capsules, feet and lying bodies against the surface, and held props. Warn above 3 mm, fail above 8 mm. Click a cell to load that exact frame paused, with proxies shown | Capsules overlap correctly fitted cloth at rest, so the useful signal is penetration the animation *adds*. The first version (absolute depth) flagged the rest pose and was replaced. |

## Pass A.2: garment pushout, floor, visual pass, crowd LOD

| Change | Effect |
| --- | --- |
| **GPU garment pushout** (`src/physics/pushout.js`): after skinning, each garment vertex is pushed out of 16 capsules (arms, hands, legs, feet; and the 4 torso capsules for sleeves and trouser legs). A per-vertex mask skips the vertex's own limb. A per-vertex rest distance keeps fitted overlaps (a coat flank beside the arm) from ballooning: they are only pushed back to where they sat at bind time. Two passes. An identical CPU version runs in the validator, so the numbers describe what is drawn | Thigh-through-skirt and arm-into-coat cases disappeared. The seated skirt now wraps over the thighs to the knee. Lab toggle: Animate → "Garment pushout" |
| **Hard floor** after every layer (standing, seated and lying blends, IK) | getUp no longer sinks a foot 20 mm |
| exchange starts with the parcel held clear of the hip | parcel-vs-pelvis failure removed |
| Visual: upper arms +17 % and forearms +14 % in girth; fuller fingers and thumb; thicker palm; eyes 10 % smaller and set deeper (glass in a socket, not bulging); resting lids open; waistcoat **armholes** (per-angle hem with trim); a smooth bob fringe; the collar flaps removed | See the screenshots |
| **Crowd mesh LOD**: the same DNA built at 40 % tessellation and merged into one skinned mesh with one shared material. Hero versions are built on approach (6 m in, 8 m out hysteresis) with clip and time carried over | 24-citizen plaza: 587 → 147–231 draws, 1.56 M → 0.65–0.82 M triangles |

## Test results (validator, pass A.2)

| Character | Pass | Warn | Fail |
| --- | --- | --- | --- |
| Ilse | 40 | 1 | 0 |
| Brann | 40 | 1 | 0 |
| Casimir | 39 | 2 | 0 |
| 8 random citizens (all archetypes) | 314 | 13 | 1 |

Remaining warnings are 3–7 mm: a foot grazing the surface mid-collapse, and a hand against a coat tail in walk.
The single sweep failure is a deep knee bend in a bulky outfit (`docs/validation-sweep.txt`).
The pushout guarantees vertices, not triangles: a thin limb edge can still slice a triangle between two
pushed vertices. That residual is below the warn threshold in everything sampled.

## Test results (validator, first pass A.1, kept for history)

Full table: `docs/validation-latest.txt`. One run takes about 32 s for 3 characters × 41 clips × 20 frames.

| Character | Pass | Warn | Fail | Dominant failure |
| --- | --- | --- | --- | --- |
| Ilse (slender, calf skirt) | 8 | 7 | 26 | thigh through skirt in gait and sitting transitions (25–46 mm); arm into waistcoat flank in bow and block |
| Brann (broad, apron, loose trousers) | 5 | 4 | 32 | thigh through apron and trouser hip section in crouch, sit and getUp (60–74 mm); arm into shirt flank |
| Casimir (tailcoat, three layers) | 2 | 1 | 38 | arm into coat flank (30–38 mm almost everywhere); thigh into coat tails when seated |

What passes cleanly: body-vs-body contacts (all clips, after correction), foot grounding on the flat stage,
lying on a surface, and most upright social clips for Ilse (laugh, argue, celebrate, fear, guard, surrender).

How to read the numbers: values are the deepest garment vertex inside a *bare* limb capsule beyond its bind-pose depth.
Some of that depth is hidden under the limb's own sleeve. The visible clipping is smaller than the number,
but it is real: in the worst cases a thigh visibly breaks through a skirt or apron mid-stride.

Performance (headless SwiftShader in this environment, so the absolute fps is pessimistic):
one citizen = 27–29 draws, 63–69k triangles, build 60–160 ms, animation and correction 0.5–1 ms per frame.
A 24-citizen plaza = 587 draws, 1.56 M triangles, 4.6 ms animation. That is too heavy for phones until mesh LOD exists.

## Fixed during this pass (from screenshots and validator runs)

- Coat, robe and jacket openings were at the **back** (angular range centred wrong), and tailcoat tails hung at the front. Openings are now at the front for all open garments.
- The ribcage was a lathe ellipse that read as a box. It is now a keyed superellipse with a pectoral front, flatter back and sloped trapezius.
- Torso garments formed a flat shelf at the shoulders and a funnel collar. They now use a steeper slope limit near the yoke, a soft shoulder-line cap offset per layer (so outer layers stay outside inner ones), shoulder skinning to the upper arm, and a deltoid-shaped sleeve cap.
- **Animator bug:** joints a clip did not key kept their previous rotation. Whole-body `rot` accumulated every frame, so sleep spun the character upside down. Every body joint is now written every frame.
- Skirts slipped *under* raised thighs. Whole-segment swing-clear now drapes them over the lap.
- A fabric sheen of 0.5 in white washed dark cloth to grey; it is now 0.22, tinted.
- Resting lids sat half-closed; the lid mapping was rescaled.
- X-ray now rebuilds the body without garments, because covered parts are not built at all.

## Known limitations (honest list)

1. ~~Cloth vs limb at large joint angles~~: solved by the pushout in A.2, and shadows follow it since Phase B. Still open:
   16 skirt columns would smooth the hem silhouette in wide strides.
2. **Torso garment silhouettes** are still tube-like. Real tailoring needs waist suppression, darts and lapels. The shrink-wrap system supports them through shape and post hooks; they are not authored yet.
3. Hands are fuller since A.2 but still simple capsules; knuckle and nail detail is next.
4. Faces: the eyes and fringe are fixed in A.2. The far LOD drops face paint (a 64 px paint atlas would restore it cheaply).
5. **Duet interactions** assume equal heights: Ilse's embrace lands on Casimir's head. Partner-relative IK targets exist (`env.targets.partner`) but the embrace is not yet driven by them.
6. **Stairs**: ground following and foot IK are implemented, but stair walking was not visually verified in this pass.
7. Crowd: mesh LOD exists since A.2. Building a hero version on approach costs about 100 ms once per citizen (a visible hitch); it should move to idle time or a worker. Impostors past 25 m are not done.
8. Many keyframes were authored numerically and only spot-checked in screenshots (walk, run, sit, wave, bow, crouch, sleep, strike, openDoor, embrace). The rest are rig-verified only, not art-verified.

## Next priorities

1. ~~GPU garment pushout~~ (done). Next: pushout in the shadow pass, 16-column skirts.
2. Tailoring pass: waist suppression, lapels, collar shapes, cuffs.
3. Art-verify the remaining clips in the Lab, frame by frame, using the validator's click-to-frame.
4. ~~Mesh LOD~~ (done). Next: amortised hero builds and impostors, then measure on a real phone.
5. ~~Phase B: the first district slice~~ (done, see the top of this log).

## Files

```
src/core/rng.js                 seeded RNG, value noise, fbm
src/character/dna.js            DNA schema, ranges, garments, presets, procedural citizens
src/character/rig.js            measurements, skeleton, joint limits, collision proxies
src/character/geom.js           geometry helpers, PartBuilder (bake + merge to SkinnedMesh)
src/character/materials.js      shared materials, procedural normal maps, iris/eye/core
src/character/body.js           porcelain/metal anatomy
src/character/face.js           sculpted head, morphs, paint, eyes, lids, brows, hair, expressions
src/character/clothing.js       shrink-wrap garment system and catalogue
src/character/character.js      assembly, binding, sockets, measured torso cloth
src/animation/{pose,gait,clips,ik,animator}.js
src/physics/capsules.js         contacts and corrections
src/physics/secondary.js        skirt and coat-tail chains
src/physics/pushout.js          GPU garment pushout + CPU mirror
src/lab/{lab,environments,props,validator}.js
src/game/{game,world,sky,citizens,schedule,player,input,courier,audio}.js   the district (Phase B)
tools/build.mjs                 single-file builds (game + lab)
tools/drive.cjs, v.sh, trio.sh, val.sh   headless screenshot and validation drivers (dev only)
```

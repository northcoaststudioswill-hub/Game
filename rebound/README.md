# Kip & Moxie: Concrete Kingdom — playable slice

(Formerly "REBOUND: Concrete Kingdom". The code, the folder and `rebound.html` keep the old name.)

A third-person action-platformer about **Kip**, a gangly alley imp, and **Moxie**, a living sphere that
morphs into whatever Kip needs: a skateboard, a rubber bounce-ball or an iron wrecking ball.
Skate lines, platforming and physical object play share one movement system and one world.

**To play or share it: open `rebound.html`.** It's one self-contained file (about 2.3 MB) with the game,
three.js and the styles inlined, so it opens straight from disk, from a phone's Files app, inside another page
or from any host. It needs no server and no CDN. Only the two web fonts are fetched when online; offline the
page falls back to system fonts.

**To work on it:** edit `js/`, `css/` or `index.html`, then rebuild the single file and commit it next to the source:

```
cd rebound && python3 build.py               # writes rebound.html
python3 -m http.server 8000                   # the source version: http://localhost:8000 (ES modules need http)
```

`build.py` has no dependencies. It wraps each module in its own scope and emits them in import order. It
only understands the plain module style the game already uses (`import { a } from './x.js'`,
`export const|function|class`), and it stops with the reason if it meets anything else (default exports,
export lists, `export let`, dynamic `import()`, cycles). Three.js r170 is vendored in `vendor/` (MIT, see
`vendor/THREE_LICENSE`) for `build.py` and the QA bots; the published page has no `vendor/` folder, so every
module imports THREE from `js/three.js`, which downloads the identical file (`three@0.170.0`) from jsdelivr, or from
unpkg if jsdelivr fails or stalls for 20 s. `build.py` swaps it for the vendored copy. `qa/cdn.js` points the QA
browsers' requests for those addresses at `vendor/`, so the bots still run offline (`QA_CDN_FAIL=jsdelivr` or `all`
tests the fallback). All art, textures, animation and audio are generated procedurally at runtime, so
there are no asset files.

## Status (Dec 22 2026)

### Half pipes that look like vert

- He used to stay in the pipe but not *look* like he was riding it: the moment he left the lip he stood bolt upright with a flat board, hung
  there and dropped back in low on the wall. **Now** (`js/player.js` vertStart / vertTick / vertQuat): he stays square to the wall, nose up, folds
  up and turns over the top, comes in nose down and lands within about a metre of the coping. Spins turn round the wall too, and let go he squares up by himself.
- **The camera rides behind him** (it was side-on): chasing him at the wall, up over his shoulder in the air looking down at the lip, then it
  whips round behind as he drops down the wall. While it swings, up (or the way he's heading) holds his line dead straight, so he meets the next wall square.
- Hands off, the airs die away over four or five walls. Air time off vert is a little longer than off the street.
- The pipe bots now check the look of every air as well: square to the wall, nose up, nose down, how far under the lip he lands.

### Half pipes, fixed for real hands

- They only worked with RT held and *nothing else*, which is how the test bot rode them. Holding the stick forward turned Kip back at
  the wall he'd just left; letting go of A near the lip threw him over the deck; coming in at an angle "landed sideways"; tapping RT to
  push bounced him out of the pipe.
- **Now** (`js/player.js` pipeWish, `js/camera.js`): a stick that's simply held keeps meaning "keep going" when the wall turns him round,
  while letting go or re-aiming means what it looks like on screen; letting go of A near the top is a bigger air (about 4.5 m against 3); angles and bowl corners land clean; the sideways drift
  out of the open end is gone; a line gets going from a standstill; airs top out instead of growing for ever; and RT only leaves the
  pipe if it's pressed on its own in the air.
- Bots: `pipes.txt`, `pipes-park.txt`, `pipes-bowls.txt`, on the **default** controls: seven pipes and bowls, seven ways of riding each.

### The Night Shift: the Ironworks after the story

- **It's theirs again** (`js/shift.js`). After the ending Gilt's signs come down, bunting goes up and the old crew is back in hard
  hats. The tracker sends Kip to **Sal**, the night foreman, a fire salamander who found a box at the gate one night at 11:52.
- **Clock in:** ninety seconds to keep the furnace singing. Nine bellows round the yard puff her up, banked combos feed her, and
  grinds, manuals and wallrides stop her cooling. Seconds of singing are the score: bronze 10, silver 28 (the Night Shift Hat), gold
  55 (the Embers trail). Two losses change nothing; after that she cools slower until there's a medal.
- **The time card.** The first medal is a scene: four hundred and six cards on a rack, and a small one in the corner.
- Four gaps (Over the Slag, Clocking Off, Gold Reserves, Ingot Hop), four late City Goals that the gold hoodie doesn't wait for, two
  City Stories and a cat called Clinker. Two arrival scenes: alone in Act 3, and again once it's lit.
- Dev Menu → "After the story: the Night Shift" goes straight there. Bot: `qa/bots/shift.txt`.

### Shot like a film

- **One camera kit for every scene** (`js/cine.js`): close-ups on a longer lens from further back, which comes in and goes wider
  by itself where there's no room or somebody's in the way; soft focus behind whoever the shot is about (High quality,
  `js/post.js`); a little hand-held drift (off with Camera shake); a sweep of paint between play and a scene.
- **Music under scenes** (`js/audio.js` `film`): the street's tune drops back and a few chords take over, by mood: warm, wonder,
  sly, menace, triumph.
- **Ordinary talk is cut like a scene too** (`js/camera.js`): the pair, then over a shoulder to whoever's speaking. The HUD steps aside.
- **First sight of each district** (`js/film.js`): two looks at the place, its name, and what Kip and Moxie make of it. Never in
  a combo, and he keeps his board and his speed.
- **Beating a rival** is a scene the first time: Kip's moment, the rival taking it their own way, and the prize landing with a thud.
- Bot: `qa/bots/film.txt` (every shot has its subject in frame with nothing solid in front). Bots hold arrivals back with `game.film.hold`.

### Rep: the city learns his name

- **One number, fed by everything** (`js/rep.js`): the story, rivals, goals, gaps, runs, deliveries, exploring, friends, building, the
  Galleria and coins. It's worked out fresh each time, so old saves have it already. "City done" in the pause menu uses it too.
- **Five ranks, and the city shows it.** *Local:* WHO IS THIS KID? posters, and people use his name. *Regular:* an OUR KID
  mural on the Lockup and a tenth off in the Galleria. *Somebody:* a fan club in home-made ears who follow him and want things
  signed, a hello from the blimp, and a place in the Concrete Crown without beating three rivals. *Legend:* a Moxie parade
  balloon over the plaza, and fireworks after dark. Each arrives with a short scene and something to wear.
- Finishing the story with a few side jobs makes him a Somebody; Legend takes about two thirds of everything.
- **Nobody gets stuck behind a rival.** Lose twice and nothing changes; after that each loss buys a little more time or a lower
  target (Cal and Fig too), the rival says so, and the full rules come back once they're beaten. Bot: `qa/bots/mercy.txt`.
- **Bolts, added up:** the game pays out about 11,000; reopening and buying out the whole Galleria takes about 4,000.
- Bot: `qa/bots/rep.txt`. The bot harness holds rank-up scenes back (`game.rep.hold`) unless a bot asks for them.

### The Galleria reopens: somewhere to spend all those bolts

- **After you save it, the mall comes back** (`js/mall.js`). Penny turns the power on and Pretzel Planet opens. Six more dead
  shopfronts each have a price on an easel (80 to 200 bolts, 750 in all). Pay, and the shutter goes up, somebody moves in and
  shoppers follow. Two open: the escalators run (and carry you). Three: the indoor fountain runs. The hall gets brighter
  with each one, and the last one lets Penny say "Attention, shoppers" again.
- **35 things to wear, all for looks** (33 to buy, 2 to win) (`js/wardrobe.js`): hats, shoes, paint for Moxie, board trails, and VHS tapes that change the
  whole picture. Kip tries each one on as you browse. Change them any time in Pause → Style & Records.
- **Boing Hotel** (`js/arcade.js`), an original cabinet game upstairs in Arcadia: bounce along five hotel beds without waking the
  guests. Beat the Night Manager's 1,500 for his hat. Bots playing carefully score about 1,000 to 3,000.
- **Rust Flats has people now**, plus kites, a cat, and things to knock over. 181 people and 18 pets in the world.
- Bot: `qa/bots/mall.txt` (every shop, scene, item kind and the cabinet, with the pad).

### Street life: the world gets on with its day

- **132 people** (`js/townsfolk.js`, parts in `js/folkparts.js`), up from 36, and in every district past the tunnels too, not
  just the city. Eight species, dozens of outfits, elbows and knees, faces that blink and talk. Everyone is doing something:
  keeping stall, queueing, busking, sweeping, fishing, sunbathing, chasing each other, waiting for a train that isn't
  coming. They watch Kip, wave, jump aside, cheer a big line and wince at a bail.
- **They talk** (`js/chatter.js`): over 200 lines in small speech bubbles. Gossip follows the story (the doorbell, the dark, the
  gold, the missing ball), pairs have conversations you can overhear, and the named characters call out as Kip goes by.
- **Sixteen dogs and cats** (`js/pets.js`). On foot, press the grab button beside one to pet it: ten bolts the first time, 150 for all of
  them. Dogs without a lead follow Kip for a bit.
- **Over 100 loose things** (`js/loose.js`): cones, boxes, melons, beach balls, flowerpots. Kip, Moxie and the van send them flying; they
  never slow a ride, and each is worth a little mid-combo.
- **Walls** (`js/dressing.js`): murals and faded adverts on the Galleria, bill posters, vents, lamps, ivy, washing across the alleys, and
  about 80 windows with somebody in: dancing, cooking, watching telly, a cat on the sill.
- **Far off** (`js/skylife.js`): the el behind Warehouse Row, the Moxie Cola blimp, a banner plane, a balloon, big birds, a goods train.
- **Sound** (`js/soundscape.js`): market murmur, buskers' tunes that get louder as you walk up, gulls, crickets, a bell.
- **Routines** (`js/routines.js`): Dot, Fig, Bramble, Bea and Penny practise when Kip leaves them alone, and roll back when he comes over.
- **It costs no more to draw:** the city's heaviest meshes are now split by area, so the plaza frame is about 420k triangles, the
  same as before. Bot: `qa/bots/streetlife.txt`.

### The crew: new characters, and entrances for the rivals and the Crown

- **Twenty characters rebuilt** to match Moe and Nana (`js/crew.js`, `js/neighbours.js`): Cal, Flicker, Marquee, all ten
  rivals, and Puddle, Glint, Shelly, Pinch, Chip, Ladle and Grout. All have blinking eyes, a mouth or beak that talks
  and arms that act. They turn to face Kip, and cheer when he banks 2,500 or more beside them.
- **Every rival makes an entrance** the first time you talk (`js/entrances.js`): Vex dives in off a roof, Bea bombs straight
  through the shot and crashes, Myrtle takes four minutes. A name card, a word with Kip, a look at the course, then A starts
  the run. After that it's one line and go. Start skips the scene.
- **The Concrete Crown is a show:** a roll-call of the whole field, a fly-over before each heat (the clock waits for it), and
  a coronation for the first win. In Act 3 the crown is held back for Gilt's ceremony.
- **The rivals turn up at the Ironworks gate** in Act 3 with everyone else.
- Moxie no longer talks in sentences after S.K.A.T.E. or the Crown. She never could.
- Bots: `qa/bots/entrances.txt` (each entrance watched, mashed and skipped, then the Crown) and `qa/bots/cast.txt` (every
  character whole, facing Kip, face moving, cheaper from far away).

### Polish pass: the opening, and scenes for Acts 1 and 2

Act 3 had eleven directed scenes; Acts 1 and 2 told most of their story in a text box over the back of Kip's head. Now:

- **The opening is set at night.** The city browns out on "the lights keep going out" until only the Moxie Cola sign is
  lit. Kip's list gets a close-up (the ending answers its last line). Moxie comes down as a comet across the skyline.
  Kip names her with the sign on screen, and they leave by jumping off the roof. Then "The next day" and the Opening Line.
- **New scenes** (`js/scenes.js`): meeting Moe, the gang and the Bulwark at the junkyard gate, the doorbell's return, the
  tower core, the Galleria basement, the Playground, Flicker's prism, Grimlamp waking, and the lights coming back.
- **Every new form has a transformation:** she swallows it, swells and bursts into it, then a card names the form and its button.
- **Moe and Nana rebuilt** (`js/cast.js`): blinking eyes, brows, a talking mouth, and hands that knit or wave.
- **Cleaner shots everywhere, Act 3 included:** coins hide, passers-by in the way aren't drawn, Moxie never overlaps Kip.
- **Story fixes:** the Playground was Kip's "granddad's" lot, which broke "nobody's kid". It's now the Ironworks night
  shift's old social club, which sets up Nana's story.
- **Four dead ends fixed:** closing the game in the middle of certain scenes, or before picking up the Golden Doorbell, could
  stop the story for good. Loading now puts each of them right (`Scenes.heal`).
- **Smaller fixes:** Moxie pulses when HYPE is full (the glow was being overwritten every frame); the Lightworks shutter no longer says GALLERIA; its photocells sit in brass stands instead of
  floating like spare Moxies; opening a big shutter cuts to it; Heavy is iron grey, not brown.


### Act Three and the ending: the story can be finished

The game now runs from the opening to the credits. After Grimlamp and Gilt's visit, go back to the plaza:

1. **The Gilding** (`js/gilding.js`): the plaza, skatepark, canal and docks are painted gold and skating is banned.
   Grind the stoppers off the rails, flatten the signs, bounce on Polishers, lose or stomp the Guards and bank combos
   there. Fill a district's meter and the colour floods back from where Kip stands.
2. **The contract**, once two districts are back: SIGN or WALK AWAY, a real choice.
3. **The Crown and the ceremony.** Gilt takes Moxie.
4. **Kip alone:** no board and no forms. A timed chase on foot over the roofs of Shop Row. Each miss gives more time.
5. **Nana's story,** then **favours** on a mended board: any three of five open the way.
6. **The Ironworks** (`js/works.js`), a new district behind Warehouse Row: three steam valves open the furnace hall.
7. **Clanky Reborn** (`js/clanky.js`), three phases, saved between them.
8. **The ending, credits** (`js/credits.js`) and the morning after: a new sky, Kip's new hoodie, free roam.

New synth tracks: `night`, `gilt`, `gilded`, `boss`, `works`, `reveal`, `credits`. The Style page shows a Rep rank and
how much of the city is done. **To look at any chapter without playing up to it:** pause → Settings → Developer → Dev mode,
then the Dev Menu lists every Act 3 chapter. Your real save isn't touched.

Bots play all of this (`act3-gild`, `act3-chase`, `act3-rally`, `act3-works`, `act3-dev`). They place Kip near each
objective and drive it with the pad; no person has played it yet, so the times, points and boss pace are first guesses.


- **The visual overhaul.** The game keeps its rules, routes and controls; nearly everything you look at is new.
  What the comparison games do, and what we took from each, is in `RESEARCH.md`.
  - **Six districts, six skies.** Each has its own hour and weather: the city's magic hour, sunset over the sea at the
    pier, a hard blue afternoon at the dam, a pastel morning on the hill, a storm with fire on the horizon at the yard,
    dust over the flats. Painted clouds with a lit side and a shaded side. The tunnels blend from one to the next. Night
    (after Grimlamp) reaches all of them, and each keeps a little of its own colour.
  - **Light.** Shadows are a colour instead of black, clouds drift their shade across the streets, light bounces off the
    ground, haze takes the colour of the sky behind it, corners and feet get soft contact shade, near things get a thin
    ink line, and the sun throws shafts between buildings.
  - **Surfaces.** Tarmac, slabs, brick, dirt, grass, tile, sand, desert, sandstone and limewash are repainted, brighter and
    cleaner. Wet streets have puddles that mirror the sky. The beach has sand and the dam has desert (both used to be tinted
    concrete).
  - **Land.** Painted distance round every district, sandstone cliffs at the dam, shuttered houses on the hill, a moving
    sea with foam and a sun path, real palms, fuller trees, about 2,400 plants and stones, and pollen, petals, dust,
    embers or fireflies in the air.
  - **Speed.** Past a good roll the edges of the view stretch, a rush adds speed lines, and the board trails a ribbon: teal
    rolling, pink in the air, gold on a grind, rainbow while HYPE burns. Screen shake in Settings scales it, to off.
  - **People.** Rounder townsfolk with Kip's ink outline; a crisp sun rim on every character. Moxie's pupils had always
    sat inside the whites, out of sight: she can look at you now.
  - **Screen.** A title shot with Kip and Moxie up front, combo tricks as stickers under a score that grows and heats up,
    slanted panels, place names clear of the action, and no more rows of "???" for forms you haven't found.
  - **Fixed on the way:** the outer districts' 201 coins could be picked up but often weren't drawn (the renderer worked out
    where the coins were once, from the first district it drew, and skipped them everywhere else).
  - Medium quality keeps the light, skies, surfaces, scenery, bloom and speed effect, and skips what needs the depth
    buffer (contact shade, ink lines, shafts). When the frame rate falls on High those go first, then the resolution.
  - Not yet seen on a real phone, TV or graphics card: only on the test machine's software renderer.

## Status (Dec 6 2026)

- **First-session pass (Dec 11 2026).** Filmed the opening and the First Day as a new player sees them.
  Two fixes: on "...Moxie. That's you now." Kip's point went out to his side (53 degrees off); it now
  goes out in front at Moxie. In Nana's tour, the "grind the fountain rim" shot sat behind her and her head
  hid Kip; it now looks over Kip's shoulder from the side away from her. Performance with the 57-bone rig:
  game logic 1-2 ms a frame at every spot, draw calls inside the budget.
- **Dunk camera, a rim that gives, cleaner dribble moves (Dec 11 2026).** A named dunk (or an air move, or a
  long hang) cuts the camera to a side-on shot of the rim from the side it already watches from, holds
  through the landing and eases back to the follow cam. The rim is hinged at the back: it bends down under
  him while he hangs, then springs back past level and settles, and the net whips after a dunk and sways
  after a swish. On the rim his legs swing under him like a pendulum, dying away as he drops. The
  dribbling hand now levels across the knuckles, so the pads rest evenly on the ball. Every dribble move
  carries the ball from where it was into the move instead of teleporting it (the crossovers used to jump
  it 50-80 cm in one frame); behind the back swings round behind the hips; the hesitation catches it high
  and holds a beat; the spin pulls it to the hip; the Fake News Spin turns out and back instead of snapping
  180 degrees. `hoopfeel.txt` now has 17 checks.
- **Flashy dunks and a dribble that sits in the hand (Dec 11 2026).** Dunks: the jump now steers the slam
  hand over the rim (and, while hanging, onto its front edge), so the ball is carried above the rim and
  thrown down through it instead of teleporting up from shoulder height. Every named dunk (Y near the rim)
  trails sparks off the ball on the way up, and the slam gets a gold burst and a short slow-motion beat. A
  new one, the Turbine 360: a windmill with a full spin. Dribbling: the hand turns palm down with the
  fingers forward and cupped, and the ball comes up to the finger pads at the top of each bounce instead of
  rising into the side of a fist. It squashes a little on the floor, and a crossover hands it to the other
  hand without a hitch. `qa/bots/hoopfeel.txt` now has 12 checks (pads on the ball, palm down, ball over
  the rim at the slam, the slow-mo beat).
- **Idle, skating and hoops body language (Dec 11 2026).** Idle: every so often Kip glances at someone
  nearby (a story character or a local), head, neck and chest turning and the eyes going there, or with
  nobody about now and then at the camera. Skating: fast, his ears stream back and flutter in the wind; the
  head leads into a carve; after the pop the arms come out and up to balance, the head tips down to spot
  the landing and the fingers open; stopped on the board his weight rocks slowly between his feet; at speed
  a fine buzz runs through him off the concrete. Hoops: stood with the ball and no stick he crosses it over
  in place every few dribbles (the bounce between his feet, the other hand takes it); the hands use the new
  fingers: the ball hand cradles it, the shooting hand goes flat in the follow-through, a dunk grips the
  rim, a catch reaches open-handed, and every celebration has its own hands (the "shh" finger, the flex
  fists, the phone for "call me"). `qa/bots/hoopfeel.txt` (8 checks) and three more in `skeleton.txt`.
- **The new body, refined: jaw, eyes, follow-through, weight shift (Dec 11 2026).** A jaw bone: the muzzle
  is split, and the lower jaw (with the lip line on it) drops with the mouth, so talking, yawns and shouts
  open a real mouth instead of a dark dot. The eyes dart to a new spot every second or two, lead a head turn
  and sometimes blink on a big dart (they never moved before). Each hand follows through: the wrist trails
  the hand's own swing and springs back, and fast swings fling the fingers part open (off in hoops and while
  reading). A hard landing throws the fingers open for a moment. Stood still, Kip shifts his weight leg to
  leg: the hips tilt, the free knee relaxes and its heel comes up with the toes flat. In hoops the hand on
  the ball cradles it, fingers spread and thumb out. All checked in `qa/bots/skeleton.txt` (14 checks).
- **A full skeleton for Kip: finger joints and toes (Dec 11 2026).** Each hand now has three fingers and a
  thumb with three real joints apiece (24 finger bones, skinned to one mesh with round knuckles), driven by
  blendable hand-shape channels (curl, thumb, point, spread) and named shapes (`Pose.hand`: relaxed, open,
  flat, fist, grip, point, thumbsUp, loose, claw). The clips use them: he points with his index finger,
  balls his fists when wary, grips the card he reads and the board he grabs, splays his fingers when
  startled, flailing or balancing on the gem, gestures with an open palm when he talks, and his idle
  fingers flex. Each shoe is skinned to the ankle and a new ball-of-the-foot toe bone, so it creases: on the
  ground the toes stay flat when the heel comes up (tiptoe on the gem, toe-off in the run), the hips lift
  if a planted foot would go under, and the swinging foot comes through toes-up (it used to come through
  toe first, 18 cm into the ground; now within a few cm of the standing sole). On the board the toes stay
  straight. `qa/bots/skeleton.txt` checks all of it; the sole checks in skate-clip, push and hover now
  measure the skinned shoe (`Kip.shoePoints`).
- **Idle fidgets, cleaner arrivals, dev-menu fixes (Dec 11 2026).** Left standing still for a few seconds, Kip
  fidgets: he looks around, stretches, checks on Moxie, scratches behind an ear, straightens his headband, and
  after a long wait yawns (on the board only the upper-body ones play). Each eases in and out, and moving
  cancels it smoothly (`qa/bots/idle.txt`: worst bone change 7 deg a frame). Three City Map arrivals were
  boxed in (the Docks against crates, Shop Row in an alley, the Diner facing a wall); they now land on open
  ground facing the way out, and `travel.txt` checks Kip can ride off forward from every arrival. Dev Menu
  "Skip the intro" no longer restarts the Opening Line after a pending fade, teleporting clears the place
  card, and the Developer section now sits at the bottom of Settings, below the assists.
- **Dev mode, and NPCs that feel alive (Dec 11 2026).** Settings > Developer > Dev mode: on. It saves the
  real game where it stands, then every save goes to a separate dev slot, so nothing done in dev mode touches
  the real save. Every form, the hover deck and the hoodies unlock, a DEV badge shows, and the pause menu gets
  a Dev Menu: teleport to all 22 places, the five districts, Moe's, Nana's bench, the hoops court and the park
  deck; skip the intro and First Day; +999 bolts; flip dusk/night. Turning it off (Settings or the Dev Menu)
  reloads into the real save, Kip back where he was. It isn't remembered: a fresh page is always the real game.
  `qa/bots/dev.txt` (10 checks). NPCs (js/npclife.js): Moe, Cal and the locals used to snap round to face Kip
  in one frame; now they turn smoothly (the locals part way, their heads the rest) and turn back when he
  leaves, breathe, give a little hop hello when he rolls up, bounce on their own lines and nod on his. Cal
  bobs to his boombox.
- **Nana's combo, and talking on the board (Dec 11 2026).** The First Day's 1,000-point combo was the
  first real wall: a short combo just vanished. Now the objective shows the best so far, a combo that banks
  short gets a tip (chain one more, mix flip/grab/grind/manual, the quarter-to-funbox line), a bail gets its
  own, and after four honest goes Nana settles for 600. Kip had no pose for talking while stood on his board:
  he froze in his riding crouch. Now his upper body turns to whoever he's talking to, the front hand talks on
  his lines and he nods on theirs, and the hand eases down when a line ends (on foot too: it used to snap 68
  deg in a frame). The animation-pop bot now comes back clean: a held grab no longer snaps the hand onto the
  board in one frame, a double jump no longer kicks the arms, and catching the board after a kickflip is an
  eased ramp instead of a 38 deg knee snap.
- **The first fight (Dec 11 2026).** Moe's Doorbell Heist is the first time the Clank gang shows up, and it
  taught nothing: the marker sat on the junkyard gate the whole fight, pointing back the way Kip came. Now, once
  Kip's inside the fence, it points at the nearest Clank, and when only the Bulwark's left the objective says how
  to beat it. Moe's tips show the real buttons, and the first time a Clank spots Kip one line says how to fight
  back (once per save). Stomping was the advertised move and mostly missed: a scrapper's lunge carried it 4 m past
  a jumping Kip. Now a lunge at an airborne Kip is a short low snap that leaves it under him, and the stomp window
  is wider, so jumping is the answer to a lunge. `qa/bots/junkyard.txt` (10 checks) covers it.
- **A smoother first ten minutes (Dec 11 2026).** I played a fresh game start to finish with a bot and
  full-page captures (HUD included), and fixed what got in the way:
  - **The end of the Opening Line was a pile-up.** The title card landed on two place cards, a score popup,
    a combo-goal toast, "New best combo", a Skate School card, a stale "Find Moe" objective and a talk prompt.
    Now the opening has the floor (`Opening.hush`) through the fly-over, the line and the title card:
    - Place cards, Skate School, talk prompts, crowd cheers and the best-combo toast wait.
    - The HUD holds reward toasts and lets them out one at a time once the card has gone, on game time
      (`hud.holdToasts`, `tickToasts`).
    - Nana's call jumps ahead of the rewards still waiting.
    - The objective says somebody on the plaza wants a word, instead of jumping ahead to Moe.
  - **The skatepark's west deck was a 2.8 m wall** right where the "go to the skatepark" marker pointed, with
    a narrow stair-ramp at one end. A new player rode straight into it (the bot sat against it for a minute).
    The deck's whole west side is now a bank: ride at the marker from anywhere on the plaza and you go up
    onto the deck and drop in. The hot-bolts cart and its two customers moved out of the way, and the GUTTER
    piece moved round to the deck's north end.
  - **Conversations have a two-shot.** Talking to somebody standing there (Moe, Nana, the locals) eases the
    camera round to a three-quarter view of Kip and them, and Kip turns to face them. It used to stay wherever
    the follow camera was, which for Moe's first talk meant the back of Moe filling the screen. When the talk
    ends the follow camera carries on from that view, no snap.
  - **Nana's last tour line** ("grind the fountain rim for me") now shows the fountain rim from behind the
    pair, instead of sitting right behind Kip's ears.
  - Hoops tips now name the skill stick.
- **Two sticks on the court (Dec 11 2026).** Hooping now has a skill stick like GOT NEXT: the right stick
  (on a phone, a drag on the right side from where the thumb lands) does the moves, so the camera keeps
  itself on the rim. Flick it left or right for a side move, down-diagonal for a step-back, up-diagonal or a
  half circle for a spin. Pull it down and hold to shoot; let go at the top of the meter. Push it up to attack
  the rim:
  - at the rim it is the finish;
  - flying in from a step or two out, a hop step to the rim (let go during the hop and Kip gathers instead);
  - in floater range, a floater released off the stick;
  - from the elbow extended, a hop into the jumper;
  - from deep, a burst at the rim.
  New dunk animations: seven basic packages picked by how Kip comes in (one-hand, cocked back,
  sledgehammer, two-hand, hang time, a lean across the lane, and a reverse along the baseline). Flick the
  stick on the way up to change the dunk in the air (left windmill, right gavel, down-diagonals between the
  legs / back scratcher, up-diagonals cradle / tomahawk, down double clutch, half circle 360). Hold the stick
  on the rim to hang. LT throws it off the glass to himself; push up (or X or A) for the alley-oop. Six more
  layups join the rotation (over the top, spin, hand switch, up and under, hang and adjust, wrong foot). Dunk
  Contest judges score an alley-oop, an air change and a hang higher. The buttons still work as before.
- **Hoops games and a nicer city (Dec 11 2026).**
  - **The game card.** Grab at the court's ball opens a card. Use the stick or D-pad and A, or tap on touch.
    Pick a game:
    - **Open Shoot:** no clock, no rules.
    - **Around the World:** seven spots round the key. Make one to move on, 60 s.
    - **3-Point Contest:** five racks of five, 60 s. The last ball of each rack is the 2-point money ball.
    - **Dunk Contest:** five dunks, each scored by five judges out of 10. New packages, speed and a long
      takeoff score higher.
  - **Moxie can be the ball** (left/right on the card). She shrinks to ball size, hops into Kip's hands,
    flies on his shots and reacts to greens, misses and dunks. In the 3-Point Contest she is the money ball.
  - **Bests are saved.** Each game keeps your best result.
  - **Rails:** smoother pipes with a polished grind strip on top, round end caps and bolted foot plates.
  - **Plywood ramps:** a new sheet texture with seams, screw rows and wheel marks, a steel kick plate at the
    bottom and dark trim up both edges.
  - **Townsfolk:** rebuilt rounder, with eyes and a nose, hands, shoes, caps on about half of them and
    varied builds.
- **Park hoops (Dec 11 2026).** A half-court now stands on the brick square south of the skatepark (x 30–46,
  z 22–36). Walk up to the ball on the free-throw line and press grab to play. Kip hoops at 99 in every
  rating. He uses GOT NEXT's street animation set, retargeted onto his rig (`js/gnpose.js`), and
  `js/hoops.js` runs the court:
  - **Shooting:** the jumper uses GOT NEXT's release timing and make odds with the widest green window.
  - **Dribbling:** 12 dribble moves; side moves change hands.
  - **Finishing:** pump fakes, step-back fades, 10 dunk packages, layups and a euro step.
  - **Ball:** rim rolls, front-rim and back-iron misses, airballs, rebounds and a toss-back after makes.
  - **Extras:** 13 celebrations.

  No opponents, no game mode: just Kip and the rim. Bot: `hoops`.
- **Merged (Dec 10 2026).** The REBOUND branch's districts (Saltwater Pier, Coyote Dam, Mission Hill,
  Junction Yard), its four district rivals and its secrets now sit on top of Kip & Moxie; the city spots that
  clashed moved to the new Rust Flats district. See "Districts beyond the tunnels" below.
- **Playable slice.** The whole story runs from the opening to Cal's Canal Session, plus five rival sessions,
  39 gaps, ten hidden spots, 22 named places, Grout's DIY, three photo shoots, ten tag walls, the Old Reservoir, three new areas, four C-O-M-B-O letter sets, The Big Half vert ramp, the Deep End pool, Skate School, the Playground and replay/photo mode.
- **Checked by script only.** Every check is a bot in headless Chromium with a simulated Xbox pad or emulated
  touch devices. Nothing has been confirmed on a real phone, TV or controller.
- **Open: "it doesn't start on my phone."** Reported by Will; the device, browser and what the screen shows
  are still unknown, and it hasn't been reproduced on any emulated phone or tablet. Two likely causes are
  covered now: the shared copy no longer depends on a CDN or a server (`rebound.html`), and New Game starts in
  place if a viewer or in-app browser ignores the page reload it uses. If it still fails, the loading screen
  now shows the reason and the browser's name; that text is what's needed to fix it.
- **Performance on phones is unmeasured.** Bots render in software, so they can only compare areas.
  No area stands out: the canal and Galleria slowdowns reported earlier were a measuring error.
  If a phone stutters, the game lowers resolution (and shadows, on Medium) after a few seconds below 28 fps.
- **New: a better first ten minutes, solid poles, and more tricks (Dec 10 2026).** *The Opening Line moved
  to the plaza skatepark.* The old run from Kip's roof down the alley chute was fiddly and ended in a fall
  more often than not. Now the intro fades to black on its last line and back up on the skatepark's west
  deck: drop in, ollie the funbox, air the far quarter pipe (with a trick: X in the air), carve back onto
  the funbox ledge and grind it, then roll out west to the plaza. Five gates, about ten seconds for a pad that
  knows the way. A respawn starts the line again on the deck; skating off elsewhere points back at the park.
  *The First Day is shorter and skates more:* Nana's tour is five lines instead of eight, and reading
  Clanky's plaque is replaced by "go show that skatepark": bank a 1,000-point combo. *Half pipes launch:*
  riding a quarter, the deck behind its coping no longer stops Kip early, rolling in at cruise speed carries
  him above the coping, and landing back in keeps the speed (capped at what he left with, so airs don't
  grow on their own; pumping with RT on the way down grows them). *Poles are solid:* lamp posts, sign posts,
  utility poles and masts stop Kip (122 of them; scaffold uprights and wall drainpipes stay as they were).
  *New tricks:* the stick's diagonals pull the 360 Flip, Impossible, Laser Flip and Inward Heelflip; grinding
  with a diagonal gives a Feeble or an Overcrook, and every grind now sits the board on the rail its own way
  (eased when the trick button switches grinds); holding a grab half a second tweaks it (Kip arches, the free
  arm flies out, +Tweak). A short hop off a ramp corner while carving no longer counts as landing sideways.
  Bots: `opening`, `firstday`, `newtricks`, `poles`, `bighalf`; the full suite passes.
- **New: fast travel, for playing through everything** (`js/places.js`, `js/map.js`). The City Map has a
  Travel list beside it with every place Kip has found; pick one and he's there, checkpoint and all. A
  playtest setting lists all 22 from the start. The map pans with the right stick now, so the left stick and
  D-pad pick from the list. See "Seeing everything in one sitting" in the playtest guide.
- **New: the feel, closer to the Underground games** (`js/player.js`, RESEARCH.md "Fourth pass"). Rules and
  numbers from fan reconstructions of the series' source, read for the rules only. Ramps carry you further
  (they pull half as hard as the air), so cruise speed reaches the pool's coping. Landings are graded:
  Perfect, Clean, or Sloppy (speed lost, combo kept), and past about 66° a bail. HYPE lights up when full,
  stays lit about 25 seconds and makes specials free. A full ollie takes 0.37 s. The grind clock carries
  through a combo, so the same rail twice is harder. New moves on RT: just after leaving a quarter pipe it
  carries Kip over the lip (Transfer, Spine Transfer, Hip Transfer); in the air over a ramp that drops away
  it's an Acid Drop. In the air the stick now mostly steers: it adds at most 15% to the takeoff speed. (Funbox to Deck now needs a sprint, about 13 m/s, rather than 12.) Fixed on the way: the spines in
  the Deep End, the DIY and the Playground had solid backs, so Kip stopped dead on top of them; and the vert
  lock let Kip drift over the pool's corners onto the deck.
- **New: places, and Grout's DIY** (`js/places.js`, `js/diy.js`). *Places:* Scrap City has 22 named
  points of interest (the Dry Canal, Rooftop Run, the Spoke & Spatula, Rust Avenue and the rest). The first
  time Kip rides into one, a title card names it with one line about it, the way the Underground games named
  a level as you arrived. Coming back later shows just the name, small. Nothing pops up during a scene or the
  Opening Line. Places found are counted in Records and listed in City Goals; finding all 22 pays 100 bolts.
  *Grout's DIY:* the people behind Under the Bridge. Grout, a raccoon who only pours concrete at night, runs a
  crew out of a cement mixer east of the Rivet Road Flyover, and chalk on the ground shows where the next
  pieces go. Help them and the spot grows in three pours: bring back three bags of cement (the diner roof,
  the flyover's far stub, the bottom of the Deep End) for a long quarter pipe and a pole jam; bank a 2,500
  combo at the DIY for a pyramid and a flatbar; land the Overpass Gap in front of the council's man for a
  spine. Each pour is a short scene and pays 40 bolts. The diner local mentions Grout. Bot-played only.
- **New: photo shoots and tags** (`js/photos.js`, `js/tags.js`), two more ideas from the Underground games.
  *Photo shoots:* Pinch used to take the pictures for the dock company's newsletter, and three of his
  tripods are still out (the plaza fountain, the canal bridge, the rail yard boxcars). Walk up to one and press
  Y (grab): a 40-second clock starts and a pink frame shows where the lens is pointing. Get into the frame in
  the air with a trick going and the shutter fires. The game renders the picture from the tripod's own camera,
  so it is a real shot of your trick. It pops up as a polaroid and goes in the album under Pause → City Goals.
  The first shot at each tripod pays 40 bolts; retakes replace the picture. *Tags:* ten walls round the city
  carry a chalk outline. Do a trick in front of one and Kip sprays his tag there for good (15 bolts each,
  100 more for all ten), so the city fills up with his marks as you play. Both count in Records, and Pinch
  mentions the tripods. Bot-played only; nobody has played it by hand yet.
- **New: the Old Reservoir, the canal's big secret** (`js/reservoir.js`). The Underground games gave each
  level "one major element that will open up a big new area"; this is the canal's. The big outflow pipe at the
  canal's east end has a rusted grate on it. A Heavy pound on the canal floor in front of it knocks the grate
  in for good, and a lit pipe runs under the street into Reservoir No. 2: a drained basin 30 × 26 m and 4 m
  deep behind high walls, in what was a dead-end patch of asphalt. Inside are banks, a vert wall by the
  pipe mouth, a spine, a valve tower with a ladder and a railing, an old water main to grind straight across,
  a floor ledge and a kicker. A long spillway slope leads up to a gate that opens from the inside onto the
  quay, and from the quay you drop straight back into the canal, so canal → pipe → reservoir → quay → canal
  is one loop. It's hidden spot 10 and has 3 new gaps (Spillway Spine, Valve Drop, Water Main Hop; 39 in
  all), a City Story (15) and a hint from Puddle. Bot-played with the pad (`qa/bots/reservoir.txt`); nobody
  has played it by hand yet.
- **New: a First Day, and a busier city.** After the Opening Line, **Nana Rivet** calls Kip over from her
  plaza bench instead of Moe shouting straight away (`js/firstday.js`). Talk to her and she shows you the
  city in a short voiced scene, place by place with the camera: the Galleria, the junkyard and the lamps
  going dark. Then she gives three small jobs, each with a marker and a button hint: grind the fountain
  rim, bank a 1,000-point combo in the skatepark, and follow a trail of bolts to Moe's shop, where Moe
  shouts for Kip and the story starts. Skate School waits until the First Day is done; old saves skip it.
  Nana's five lines are in `VOICE.md`, ready to record. **The plaza is filled in** (`js/plaza.js`): a market
  row of three stalls with grindable counters and landable awnings, two planters with ledges, a long
  two-step granite ledge, a manual pad, picnic tables, benches, a food cart and a phone booth. **Scrap City
  has people now** (`js/townsfolk.js`): 35 townsfolk keep the stalls, queue at the drive-in, wait for the
  bus, eat at the picnic tables and walk round the fountain, down Gutter Street, past the diner and along
  the rail yard dock. They turn to watch Kip, hop out of the way when he rides at them and cheer when he
  banks a big combo nearby. They have no collision, so they never block a line. All of it is bot-played
  (`qa/bots/firstday.txt`, `qa/bots/townsfolk.txt`); nobody has played it by hand yet.
- **New: three more areas, three more hidden spots and C-O-M-B-O letters** (`js/areas.js`, `js/letters.js`).
  **The Rail Yard** fills the south-east corner: a loading platform with a steel edge to grind, two tracks
  with grindable rails, a flatcar you ride up onto over pallets, an open gondola wagon to drop into, three
  boxcars to climb (ladders) and hop between, and Ironworks No. 9, a parked engine whose cab roof is a hidden
  spot. **The Starlite Drive-In** fills the south-west: rows of parking humps that keep a board's speed, speaker
  posts for post spins, a projection booth, a snack bar with a counter rail, and the big screen itself, with a
  concrete base to wallride and a crate, scaffold and ladder up to the top (a hidden spot, and a long drop off
  it). **The Rooftop Run** dresses the warehouse roofs in the north-west with AC units, roof pipes, skylights
  and planks between the roofs; ride them up, plank by plank, to the tallest roof and its radio mast (a hidden
  spot). That makes nine hidden spots. There are 8 new gaps (36 in all), two new City Stories (14), map
  labels for the new areas and new hints from Shelly, Pinch and Chip.
  **C-O-M-B-O letters**: four sets of five floating letters, each strung along one line (the canal fence rail,
  the Rail Yard platform edge, straight over the drive-in rows and up the roof planks). Touch the first one
  and a 12-second clock starts; get all five for 50 bolts. Run out of time and they come back. They hide while
  a session, the Crown or a delivery has the timer. A list sits in Pause → City Goals and a count in Records.
  All of it is bot-played with the pad (`qa/bots/areas.txt`, `qa/bots/letters.txt`); nobody has played it
  by hand yet.
- **New: hidden spots in the empty parts of town.** Six places nobody points you to, each built for a
  different way of moving (`js/spots.js`). **The Overpass** is an unfinished flyover: ride the on-ramp, grind
  the barriers and jump the missing span. **Under the Bridge** is a hand-poured DIY spot beneath it. **The
  Lockup** is a locked shed south of the plaza: climb the drainpipe, smash the skylight with a Heavy pound and
  skate the mini ramp inside; the door unlocks behind you. **The Crow's Nest** is the water tower on its roof,
  reached only by Rubber bounces, with a railing you can grind all the way round. **Billboard Row**, on the
  east edge, is a climb of crates, a ladder you jump for and a goo hook. **The Perch** is a sign on a pole
  that you reach with a long Crystal glide off the top billboard. Each find pays 25 bolts, and all six pay
  100 more. They come with 5 new gaps and 3 new City Goals, a hint list in Pause → City Goals, a count in
  Records and gold dots on the map. The routes were laid out after studying what made Tony Hawk's
  Underground work (`RESEARCH.md`). Every route is bot-played with the pad (`qa/bots/spots.txt`); nobody has
  played them by hand yet.
- **New: the first real music.** Three of the ten tracks from `MUSIC.md` are in, in `music/`: "It Bounces
  Back" on the title menu, "Scrap City" for free roam by day and "Neon Nights" at night (after Grimlamp).
  Songs crossfade, follow the Music volume and duck under voice lines. Any track without a recording still
  uses the synthesized music. The songs are separate files next to the page, not inlined, so they must be
  shipped with it. Bot-tested (`qa/bots/music.txt`); nobody has listened to them in the game yet.
- **New: voiced cutscenes and Mister Gilt.** The game now has a cutscene player (`js/cine.js`): letterboxed,
  subtitled scenes that play by themselves, with A to move a line on and Start or Skip to skip the scene.
  Each spoken line can have a recording (`voice/<id>.mp3`); without one, the line babbles and holds for its
  reading time, so the game works with none, some or all of them. The music ducks under a voice. There are
  22 spoken lines, about 175 words, and **`VOICE.md`** is the recording script: every line with its id,
  character and direction.
  - **The opening is now a timed cutscene:** seven narrated shots (the city, the plaza, the Crown, Grimlamp,
    Gilt's gold limo idling in the dark, the roof), then Moxie falls, Kip jolts awake and they meet. Kip has
    cutscene poses (asleep against the billboard, startled awake, a shrug, pointing, reading, wary), and his
    mouth moves with his lines. Close-ups are on faces, not the backs of heads.
  - **Mister Gilt arrives:** a stoat in a white suit, top hat, monocle and gold tooth, carrying a cane
    with a lamp on top, who rides in a gold limo with a black roof.
    - **Act 1:** the Golden Doorbell has his gold work order taped to it ("Find the thing that fell from
      the sky"). Kip reads it aloud and works out they mean Moxie.
    - **Act 2:** after Grimlamp, Kip reads a Gilt Holdings plate off the wreck. The limo pulls up, Gilt
      rises out of the sunroof, is very friendly, and drives off.
  - **Act cards:** "ACT TWO · LIGHTS OUT" and so on, shown once when the story reaches each act (an old save
    sees only its current act). 
  - **The locals gossip about Gilt:** Nana knew him before the gold, Puddle saw his car measuring the canal,
    Glint caught his trucks picking through the junkyard, Pinch has gold ships with empty manifests, and Chip
    was offered cash for the tower "for the view".
  - **The main path is the main path:** the Lightworks and Grimlamp were labelled "Optional" on the tracker
    although the story runs through them. Not any more.
  - **Moxie doesn't talk:** its lines in cutscenes are chirps, a sad chirp, a questioning chirp, a growl and a
    boing, not babble.
  - **Fixes found on the way:** enemies could hit Kip during a conversation, and his hit-flicker then froze
    while he couldn't move, so he could vanish for a whole scene. Nothing hurts Kip mid-conversation now,
    and enemies hold still during dialogue and cutscenes.
    - Pausing mid-line pauses the recording too.
    - The game only requests voice files that exist (`build.py` lists `voice/*.mp3`), so a build with no
      recordings makes no failed requests.
    - In ordinary conversations Kip's mouth moved through everyone's lines; now he talks on his own lines
      and nods along to everyone else's. Moxie's face reacts to its cutscene chirps.
    - The on-screen controls list overlapped itself on drainpipe rows; the rows are shorter now and wrap.
    - Ladle stood partly inside the diner's footprint and a parked car (a streets check had been failing
      since Rush Deliveries); Ladle moved a step and the car a couple of metres.
    - A cutscene can start anywhere (the work order plays wherever the doorbell is grabbed), so its camera
      pulls in short of walls and Moxie sits on whichever side of Kip has room.
  - Bot-tested (`qa/bots/gilt.txt`, `qa/bots/opening.txt`); every shot was checked by eye. No real
    recordings yet, so voice playback was tested with a stand-in clip.
- **New: a sharper look, and Moxie's face under the board.**
  - **Light:** the dusk light is reworked. A stronger, warmer sun casts shadows that now go cool blue
    instead of muddy purple, and the haze starts further out (85 m instead of 60) and is more lilac, so the
    distance has depth.
  - **Colour grade:** the post pass has more saturation, a gentle S-curve and a small lift in the darks, so
    dark asphalt keeps its texture. Night is unchanged apart from the grade.
  - **Characters:** the rim light on characters is a little stronger.
  - **Moxie's grin:** the underside of the board is now Moxie: orange, with big eyes and a grin. It shows
    in every flip, grab and wallride, on wheels or the hover deck, so the board looks alive at a glance.
  - **Key art:** a first in-engine key art (Kip grabbing Moxie over the plaza, logo top left) and store crops
    are in `marketing/`, with the script that renders them. It's a placeholder until there's painted art.
  - **Checks:** compared before and after at the plaza, skatepark, docks and Rivet Road, and at night. The
    graphics, sky, detail, hover, grab, ground and opening bots all pass.
- **New name: Kip & Moxie: Concrete Kingdom.** "REBOUND" is a common word and hard to search for; the
  title screen, title card, page title and messages now use the characters' names, with a new logo (KIP in
  cyan, MOXIE in orange, still bouncing). Saves carry over. The music brief for the soundtrack is in
  [`MUSIC.md`](MUSIC.md).
- **The plan for the rest of the game** (the story through to an ending, the game loop, and an estimate of
  how complete it is) is in [`DESIGN.md`](DESIGN.md). It is design only; nothing in it is built yet.
- **New: Rush Deliveries.** Ladle, a badger short-order cook in a paper hat, stands outside the Spoke &
  Spatula diner with a stack of parcels. Talk to Ladle (or pick a job from Pause → Rush Deliveries) and Kip
  gets a parcel on his back, a clock, and a light beam over the drop; the objective tracker and compass point
  at it. Nine jobs: fries to the Deep End bowl, Glint's sandwich in the junkyard, snacks up on The Big Half's
  deck, Moe's hinge grease, a roof picnic and a penthouse pizza on Shop Row (climb a drainpipe), Pinch's crew
  at the docks, a two-stop Double Order (Nana, then Cal), and Hot Soup to the Playground, which spills if Kip
  bails. Arrive inside the limit for bronze, within 80% for silver, within 60% for gold; each tier pays bolts
  the first time on each job, and the best time is saved. Late food isn't paid for, and 20 s late the customer
  gives up. Rivals, runs and the Crown wait until a delivery is done. Records counts gold deliveries.
  Bot-tested (`qa/bots/deliveries.txt`), including a real drainpipe climb to the roof drop. The time limits
  are a first guess from distance and haven't been skated by a person yet, so gold may be too easy or too hard.
- **New: Two-Minute Runs** (Pause → Two-Minute Runs): score attack at six spots (Plaza Skatepark, Dry
  Canal, The Big Half, The Deep End, Container Docks, Shop Row Rooftops). Two minutes, every banked combo
  counts, and a combo rolling at the buzzer gets up to 8 s to land. Bronze 15,000, silver 50,000, gold 120,000
  pay 20/40/80 bolts the first time at each spot; best score and medal are saved per spot; gold anywhere is
  a City Goal. The medal scores are first guesses: a scripted vert line in The Big Half that never bails
  scored 185,000, so gold should need a strong run there and is probably harder in the street spots.
  The pause menu is now two columns everywhere, so its eleven items fit on a TV and a phone.
- **Polish: timed-HUD layout on every screen.** A new screenshot flow (`qa/flow-hud.js`) put the
  S.K.A.T.E., Two-Minute Run and rival boxes on a TV, laptops, phones and tablets, and found real overlaps:
  - The Skate School card covered the S.K.A.T.E. box on a TV, and covered almost all of it on an iPhone SE.
  - Toasts and the objective line stacked on top of the box on phones.
  - On an SE in landscape, the box sat under the pause button and touch buttons.

  Now, while any timed challenge, run or S.K.A.T.E. game is on, the objective line and the school card step
  aside (school progress still counts), and toasts drop below the box whenever they would cover it. On
  portrait phones the box is a full-width strip under the top bar; on short landscape phones it's compact
  and sits left of the pause button. Cal's Canal Session uses the same box.
- **Polish: S.K.A.T.E. shows how to do Fig's trick.** Under the letters, the HUD spells out the input with
  the glyphs of the device in hand (for example "X + stick right, then spin 180° in one air"), and on your
  set it reminds you any flip, grab or spin counts.
- **New: skater controls (the default).** The controller now plays like an old-school skate game: hold A
  to crouch and let go to ollie (a tap pops about 1.5 m, a half-second hold about 2.4 m), B grabs, Y grinds,
  a quick stick flick up then down starts a manual (down then up: nose manual), LB/RB spin in the air, and
  RT reverts a quarter-pipe landing. LT still manuals and lip-tricks, the stick still spins, and holding
  the stick forward still pushes (RT pushes harder). Everyone is moved onto it once; Settings → Controller
  layout switches back to Standard (press-to-ollie, B grind, Y grab), Classic skate or Southpaw. The help
  card, Skate School and Trick Book explain whichever is on. Bot-tested (`qa/bots/controls.txt`);
  not yet felt by a person on a real pad.
- **New: a big jump, climbing, a forgiving first mission and controls on screen.**
  - **Big jump:** on foot, a tap of jump is a short hop (about 1.5 m) and holding it makes Kip's long
    legs kick again on the way up for a big jump (about 3.5 m). The double jump still works on top.
  - **Climbing buildings:** every shop-row building has a drainpipe at each end, and the canal warehouses
    have one each (12 in all). On foot, run into one and Kip grabs it. Stick up climbs, the top pulls him
    onto the roof (Pipe Climb), jump kicks off the wall, and grind lets go.
  - **The first mission is forgiving:** falling off the roofs on the Opening Line used to strand you in
    the alley with "roll down to the plaza". Now Kip is put back on the roof at the last safe spot, still
    on the board, and the controls panel flashes.
  - **Controls on the left, always:** a small panel shows what each button does right now, with your
    device's glyphs. It changes on foot, in the air, on the board, on a pipe, on a rail and in each form.
    Settings → "Show the controls on the left" turns it off.

  Bot-tested (`qa/bots/jump-climb.txt`, `qa/bots/opening.txt`); the new jump and climbing haven't been felt
  on a real pad yet.
- **New: the city built to Kip's standard.** Cars, signs and buildings were plain boxes next to a fully
  modelled Kip; now they're built with the same care (`js/detail.js`):
  - **Cars:** two body styles, a saloon and a hatchback. Each has a rounded body with wheel arches, a
    glasshouse with pillars, real tyres with hubcaps, a grille and round headlamps, wrap-round tail
    lamps, bumpers, number plates, wing mirrors, door seams and handles, and an exhaust.
  - **The scrap van:** a rounded cab and bonnet with a raked windscreen, panel ribs, a roof rack with a
    crate of scrap, a grille, lamps, mirrors and a back-door seam. Its wheels still turn.
  - **Buildings:** the painted windows get 3D trim lined up with them: stone sills, hoods with a
    keystone, a band at each floor, corner quoins, a plinth, a drainpipe with a hopper head, and window
    AC units here and there. This covers the shop row, the canal warehouses (simpler, since they're seen
    from across the canal) and the upper floors of the edge-of-town blocks.
  - **Signs:** every sign has a framed body with a bolt in each corner, and lit signs have a neon tube
    round the edge in their own colour.
  - **Fix:** a skyline tower that stood inside the south-east corner of town, in the street, is pushed
    back out behind the edge blocks.

  The cost is about 75k more triangles on the plaza (229k → about 310k a frame), partly kept down by
  leaving small trim out of the shadow map. It's bot-tested (`qa/bots/detail.txt`) and checked by eye.
- **New: street moves.** Four new ways to keep a combo going out on the streets:
  - **Caveman:** mid-combo, D-pad ↓ (touch: F) hops off the board. An orange run meter replaces the combo
    clock, and Kip has 3.2 s to run, jump or climb before getting back on (D-pad ↓ again) for a Caveman,
    worth 250. Getting back on in the air is an Air Caveman, worth 400. Let the meter run out and the
    combo banks.
  - **Post spins:** come down on a hydrant, bollard or bin with the grind button held and Kip balances the
    board on top and spins. Keep the needle centred with the stick. The trick button reverses the spin;
    jump pops off forward. There are 25 posts, including five new bollards along the plaza's south edge.
  - **Skitch:** the Rivet Bros. scrap van drives up Rust Avenue and along Rivet Road to Gutter Street and
    back. Roll up behind it on the board and the grab button grabs the bumper. Kip is towed on a balance
    needle; grab again or jump to let go and slingshot off faster than the van. The van stops and honks if
    you stand in the road, and its roof is solid.
  - **Focus:** R3 (touch: FOCUS, shown once there's some HYPE) slows time to half speed while it burns
    Moxie's HYPE meter, and switches off when the meter is empty. R3 used to recentre the camera as well
    as L3; now only L3 does.

  All four are bot-tested (`qa/bots/moves.txt`). None has been felt on a real pad yet.
- **New: City Stories.** Scrap City tells its own history. Twelve things round town can be read: walk or roll
  up and press the grab button. An unread one has a little gold spark over it, and the first read of each
  pays 5 bolts. There's a bronze plaque for Clanky, the forty-foot tin mascot of the old Ironworks whose head
  is the plaza fountain; the Founding Stone ("If it's broke, it's ours"); a Concrete Crown poster; a faded
  Moxie Cola wall ad on the quay ("It bounces back"); a plaque on the dried-up Gutter Canal; the Galleria's
  grand-opening poster; CLANK RULES sprayed on the junkyard wall; a front page about the lights going out in
  the south lots (the first time anyone wrote the name Grimlamp); a candlelit shrine to the Ironworks
  workers on Rust Avenue; Coo-Coo Cal's pigeon rules on his coop; an eleven-year parking fine at Lot 9; and
  Kip's own list, taped behind the billboard at home. They read as narration, save with the game, and the
  pause menu's Records count them. Bot-tested (`qa/bots/lore.txt`).
- **New: ambient life.** Ten little flocks of pigeons peck about: the plaza, Kip's roof, Coo-Coo Cal's coop,
  Lot 9, the diner, the quay, the junkyard, Rust Avenue and Gutter Street. Ride past (or walk right up) and
  the flock bursts into the air with a flutter, then glides back to the same spot once Kip has moved on.
  Steam rises from manholes, drain grates, rooftop vents, the canal's outflow pipe and the diner's kitchen
  vent. Sheets of newspaper tumble down the streets on the wind and kick up when Kip rides through them.
  The Nite Owl Arcade and the diner's OPEN ALL NITE sign stutter now and then. It is all decoration (it
  never blocks or scores) and costs about 0.04 ms a frame in five instanced meshes. Bot-tested
  (`qa/bots/ambient.txt`).
- **New: the streets between the districts.** The roads used to be bare asphalt; now they look lived in.
  **Rust Avenue** down the west edge has a brick sidewalk, lamps on curved arms, street trees, a bus shelter,
  parked cars, hydrants, bins, newspaper boxes and wooden power poles with sagging wires. **Lot 9**, a pay
  lot north of the Galleria, has painted bays, eight parked cars, a planted island with grindable kerbs,
  two light masts and a pay booth. **Rivet Road** has a line of concrete road barriers that grind like
  ledges. **Gutter Street** to the junkyard has trees, lamps, a second bus shelter, dumpsters and a street
  sign. The **Spoke & Spatula** diner stands by the construction site: a bounceable awning, a neon roof sign,
  and crates up the side to its grindable roof edge. **Rim City Courts**, a half-court in the south-east
  corner, has a hoop and a bleacher that grinds. The quay has bollards and loading-bay doors, and
  shopfronts line the edge of town: lit windows, awnings, and sixteen signs drawn in one draw call. Every
  parked car takes an ollie onto its hood and then its roof. Bot-tested (`qa/bots/streets.txt`): nothing new
  stands on a pickup, a local, a tape, a crate, a goal or run start, the boss's lot, the light-puzzle yard,
  the docks, the Big Half or the canal.
- **New: the shop-row rooftops built up.** The roofs a new game starts on are no longer flat black slabs:
  tar-paper roofing, brick parapets along the backs (grindable), vents, chimneys, satellite dishes, a radio
  mast with a red beacon, a skylight, Coo-Coo Cal's pigeon coop under a big SCRAP CITY neon frame, string
  lights across the three alleys, bin bags and crates below, and a **Roof Park** on the east roof (a vert
  quarter pipe, a flat rail and a kicker). Bot-tested (`qa/bots/rooftops.txt`).
- **New: a proper opening.** New Game now starts with a narrated, letterboxed fly-over of Scrap City: what the
  city is, the Concrete Crown, the lights dying in the south lots, and Kip's home, a mattress behind the Moxie
  Cola billboard on the shop-row roof. Moxie falls out of the sky, lands on the roof and picks Kip, and Kip
  names it after the billboard. Then comes **The Opening Line**, a planned first run down to the plaza:
  push along the roof, ollie the alley gap, carve onto Kip's Chute (a new plywood drop-in ramp from the roof
  to the terrace), grind its rail and roll into the plaza through glowing gates that say what to press.
  The title card slams in and Moe shouts across the plaza, which starts the story. A (or a tap) moves through
  the narration; Start or "Skip intro" jumps straight to the line. Any way down to the plaza finishes it.
  Bot-tested (`qa/bots/opening.txt`), checked by eye on TV and portrait phone; not yet played by a person.
- **New: night falls when Grimlamp does.** Until Grimlamp is beaten, its drain shows: street lamps run
  dim and brown out every few seconds. Beating it fades the sky to a starry night over about six seconds,
  and every lamp comes back on at full strength. The skyline fills with lit windows, neon burns brighter,
  and a moon rises over the docks. Afterwards, Pause → Style & Records switches between Dusk and Night;
  the choice is saved. Bot-tested (`qa/bots/sky.txt`) and checked by eye in nine spots at night.
- **New: district grounds.** The city floor used to be one asphalt texture almost everywhere. Now there are
  cobbles, brick sidewalks, a skatepark slab, gravel, dirt and junkyard ground, plus crosswalks, road edge
  lines, manholes, drain grates, oil stains and weeds (see "What's in the slice"). Looks only: skating feels
  the same on every surface. Bot-tested (`qa/bots/ground.txt`) and checked by eye from above and at street
  level.
- **New: glow and dusk lighting.** The city now draws through a post pass: neon signs, street lamps, lit
  windows, the fountain robot's eyes, light beams, the hover deck and grind sparks all bloom; the sky is a
  deeper sunset with a bright low sun; street lamps light the ground under them; and the picture has a soft
  vignette and a light colour grade. On by default at High and Medium graphics, off at Low. Bot-tested
  (`qa/bots/graphics.txt`) and checked by eye in nine spots; not yet seen on a real TV or phone.
- **New: Scrap City Locals.** Six new residents, one per district: Nana Rivet, Puddle, Glint, Shelly,
  Pinch and Chip. Their gossip follows your progress, and each one hints at the nearest tape or gap you
  haven't found in their patch. See "What's in the slice". Bot-tested (`qa/bots/locals.txt`), not yet
  played by a person.
- **New: the Concrete Crown**, a three-heat skate contest on the plaza with a new character, Marquee the
  raccoon MC. Beat Cal and three rivals to enter; then Kip goes up against Dot, Vex, Penny, Gully,
  Bramble, Fig and Cal at the skatepark, the canal and The Big Half. Win it to crown Kip (see "What's in
  the slice"). Bot-tested (`qa/bots/crown.txt`), not yet played by a person. The field's scores are first
  guesses: with average rolls the leader finishes on about 26,000 over the three heats, roughly 8,700 a
  heat.
- **New: Assist & accessibility settings.** Settings has a new section: game speed down to 70%, a
  screen-shake slider, and a press-to-toggle option for RT push/sprint, so you don't have to hold it. See
  "Playing on a TV with an Xbox controller" for details. Bot-tested (`qa/bots/assist.txt`), not yet played by
  a person. Records and rival times set at a slower speed count the same as normal ones for now.
- **New: Moxie's hover deck.** Beat Fig at S.K.A.T.E. and Moxie learns to hover: Fig's win dialog and a
  toast say so, and Pause → Style & Records gets a "Moxie's board" choice between wheels and hover. The
  hover deck swaps the trucks for four glowing pads, bobs gently, casts a soft light pool on the ground,
  throws sparkles when you're fast and hums instead of rolling. It's looks only: speed, tricks and grinds
  are the same as on wheels. The choice is saved; before the win the hover button shows what unlocks it.
- **New: a better-looking push.** Kip now pushes with the back foot, which plants on the ground beside
  the board and sweeps back, with the body turned to face travel; the old push waved the front foot in
  the air. Speed is unchanged. Details under "Skating look and feel".
- **Fixed: the push no longer clips through the board.** The pushing shoe used to sit inside the board's
  edge for most of every stroke (61 of 78 frames): the deck is 36 cm wide, but the foot planted only 20 cm
  from its centre line. The push now works like a real one:
  - Kip turns his hips and shoulders to face down the board, and both shoes swivel to point along it.
  - The pushing foot plants clear of the deck, parallel to it, and slides back along the ground.
  - Stepping off and back on, the foot lifts out past the deck's edge before it comes down, instead of
    cutting the corner.
  - The front knee bends a little deeper so the pushing foot reaches the ground at the end of the stroke.
  - Getting back on the board after a bail, the feet plant only once he's upright (this was an
    occasional 35° thigh snap).

  The push bot now checks the pushing shoe against the deck every frame: 0 of 104 frames clip. An ollie
  started mid-push used to fold the front leg and flip the thigh around (84° in a frame); the board now
  only half-pivots in the air, and the push crouch lets go faster once airborne.
- **Fixed: Kip's shoes no longer sink into the board.** His shoes are big, and on the board they sat 10–27
  cm inside the deck, so the board looked swallowed by his feet; the push foot also sank about 9 cm into
  the ground. A new bot measures the shoe meshes against the deck every frame. Now:
  - The soles sit on the deck while cruising, pushing, carving and in manuals (within 1 cm); in ollies,
    grinds and up the quarter pipe within about 5 cm.
  - The feet follow the board when it tilts (manuals, the ollie pop), on banks and ramps, and on rails.
  - Ending a manual eases the deck back to level, so it doesn't drop out from under the feet for a frame.
  - Stepping on and off the board stays smooth.

  Details under "Skating look and feel".
- **New: grabs hold the board.** Before, a grab tucked Kip's knees and moved an arm, but the hand stopped
  around his chest and never touched the deck. Now he sinks into the grab with both feet planted on the
  deck, and the grabbing hand closes on the right part of the board for each grab:
  - Indy: back hand on the toe edge
  - Melon: front hand on the heel edge
  - Stalefish: back hand behind the heels
  - Nosegrab and Tailgrab: the nose or the tail

  Bailing out of a grab hands the arms and legs over to the bail smoothly. Details under "Skating look
  and feel".
- **New: Game of S.K.A.T.E. with Fig**, a hedgehog flatground skater on the plaza just west of the
  skatepark (on the map; talk with Y). Classic rules: the setter lands a trick and the other skater must
  match it or take a letter; the setter keeps setting until they miss; spell S-K-A-T-E and you're out; on
  your last letter you get two tries. A trick is whatever you land in one air on the board: flips, grabs
  and spins (fakie doesn't matter; plain ollies are practice; anything before a grind doesn't count). Fig
  sets flatground tricks first (kickflip, heelflip, shove-it, 180), harder ones next (varial, hardflip,
  flip + 180), then funbox tricks (360, kickflip indy, melon 360). Fig's makes and misses are dice rolls
  weighted by how hard the trick is, so setting hard tricks is how you win. First win: 100 bolts and a
  City Goal (100); rematch wins 15. Records shows the win–loss. Skating 45 m away calls the game off.
  The trick list is only what fits: a test showed a flatground ollie has time for one flip plus a 180, but
  not a 360, a double flip or a flip plus a grab; those need the funbox.
  **Fixed:** bailing mid-flip left the flip count set, so the next ollie's kickflip scored as a "Double"
  or "Triple Kickflip". The count now resets on every ollie.
- **New: spot goals.** Each Two-Minute Run spot has two goals, listed under it in the Runs panel and
  counted only during a run there (the run HUD shows "goals 1/2"). Each pays 25 bolts the first time; all
  twelve is a City Goal (150).
  - Skatepark: Kinked Bar and Flat Bar in one combo; Funbox to Deck then the Deck Drop in one combo.
  - Dry Canal: the Canal Plunge and the Drain Kicker Gap; a 3 s Canal Lip grind.
  - The Big Half: air 2 m over the coping; lip tricks on both walls in one combo.
  - The Deep End: the Spine Transfer and the Diving Board; a 2 s coping grind.
  - Container Docks: Container Gap and Stack Dive in one combo; a 2 s Container Edge grind.
  - Shop Row Rooftops: two alley gaps in one combo; Steam Pipe to Roof Ledge.
  Grind goals need one unbroken grind on that rail. I checked each against its rail's length at the slowest
  grind speed: a 2 s Steam Pipe grind is impossible (the pipe is 8 m), and 3 s on a container edge would need
  almost the whole edge, so those changed. The skatepark's quarters are too short for a fair air goal (push
  speed tops out at 13 m/s and barely clears the coping), so the air goal is only at the Big Half, where a
  pumped line peaked at 2.5 m over the coping.
- **New: Trick Book** (Pause → Trick Book): all 39 board tricks with how to do each one in your device's
  buttons, ticked the first time each scores. Landing them all is a City Goal (200 bolts). Tricks landed
  before this update aren't in the book; it starts empty for everyone. Bot-tested (`qa/bots/trickbook.txt`).
- **New: The Big Half**, a 3.6 m vert half-pipe east of the construction site, with Bramble's Lip Service
  (the fifth rival), a ninth tape above the east coping and two new City Goals. Clean vert landings now
  pump (build speed), and combos keep going through ramps, so a vert line chains wall to wall. Bot-tested
  (`qa/bots/bighalf.txt`), not yet played by a person; the pump and combo-clock numbers are first guesses.
- **New: lip tricks and the wallplant.** Five coping stalls on any quarter pipe (LT at the lip) and a
  wall kick-off (A as you hit a wall). Checked by `bots/lip.txt` only, not on a real controller.
- **New: Sticky form** (Moxie's fourth form). Unlocks after the Galleria recovery; older saves past that
  point get it on load. Wall cling and climb, ceiling crawl, goo swings from hooks and rails overhead,
  riding moving machinery. Bot-tested (`qa/bots/sticky.txt`), not yet played by a person. The goo meter
  (5 s), climb speed and swing strength are first guesses.
- **New: Crystal form and LUX Lightworks** (Moxie's fifth form, plus a light-beam puzzle). Flicker, a moth
  in the north-east lot, gives you the form once the Galleria is done. Bend the searchlight beam into three
  photocells to open the factory. The prize is the Goo Hook Gantry, a new Playground piece. Bot-tested
  (`qa/bots/crystal.txt`), not yet played by a person. Glide fall speed, the shatter thresholds and the
  aiming turn rate are first guesses.
- **New: Grimlamp, the second boss** (the slice's finale). A scrap walker built from street lamps squats
  in the dirt lot south of the construction site and wakes once LUX Lightworks is running. Each of its three
  rounds needs a different form: Heavy, then Sticky, then Crystal. The reward is the Lamp Arch Playground
  piece. Bot-tested (`qa/bots/boss.txt`), not yet played by a person. Its speed, stomp timing, the 15 s
  kneel and the beam's turn rate are first guesses; with 3 hearts it may be too hard or too easy.
- **New: the Container Docks** (a new district on the south edge): a line of shipping containers to skate,
  a tower to climb for the eighth tape, and a rolling gantry crane whose hook Sticky can swing from while it
  moves. Two new gaps and a new City Goal. Bot-tested (`qa/bots/docks.txt`), not yet played by a person.
- **Untuned for real players:** Dot's Letter Hunt (75 s), Penny's 6,000-point combo, Gully's Gate Run (20 s), Bramble's Lip Service (50 s), Fig's make chances at S.K.A.T.E., Skate School step 6
  (manual balance), the Concrete Crown field. They were set by bots; a person needs to try them.

## Playtest guide (desktop + Xbox controller first)

**Setup**
- A desktop or laptop with **Chrome or Edge** (Windows or macOS). Safari on macOS also reads Xbox
  controllers correctly. Some Firefox setups report a non-standard layout; the game warns if it sees one.
- An **Xbox controller** over USB or Bluetooth. Plug it in, open the game, and press any button: the
  "Grab a controller" screen clears and the title menu takes over. That first press only wakes the
  controller; it doesn't select anything.
- **Click once** in the window to turn the sound on: browsers block audio until a click or tap, and a
  controller press doesn't count. That one click is accepted silently; the game doesn't nag about mouse use.
- Press **Menu → Settings → Toggle fullscreen**, or use the browser's fullscreen (F11). On a 1080p+ fullscreen display
  the HUD switches to the larger TV layout automatically. Settings → Display can force TV or Desktop.
- After **New Game** or **Save & quit** the page reloads, and browsers hide the controller until a
  button is pressed again. The game says "Press any button" and waits, with the world frozen.

**A first session (about 20–30 minutes)**
1. The intro (A moves on, Start skips it), then The Opening Line through the plaza skatepark (stick or RT
   to push, hold and let go of A to ollie, Y to grind). Nana Rivet shows you round the plaza and gives you
   three small jobs (the First Day). Then Moe calls you over: talk to him (B) and clear the Doorbell Heist fight; Rubber unlocks.
2. Board around the plaza and the canal: ollies (hold A, let go), flips (X + stick), grabs (B + stick),
   grinds (Y near a rail), manuals (flick the stick up-down, or LT), spins (LB/RB), quarter-pipe air in the
   canal and on the Roof Park, reverts (RT on landing).
3. Fill the HYPE meter and try a special (X + B together in the air; X + Y on Standard).
4. Construction Tower (Heavy unlocks), the Galleria puzzle, the Half-Pipe recovery, then Cal's Canal Session.
5. After the Half-Pipe recovery, Sticky unlocks: on foot press D-pad ↓, then climb a warehouse north of the
   canal, swing the hook gantry over the canal (B in the air under a hook, A to fling), and crawl under the bridge.
   Then meet Flicker at LUX Lightworks (north-east lot) for Crystal and the beam puzzle.
   Then Grimlamp in the dirt lot south of the construction site: Heavy, Sticky and Crystal in turn.
   Any time: the Container Docks on the south edge (board the container line, swing from the moving crane).
   Then the four rivals: Dot's Letter Hunt in the skatepark, Vex's Gap Run on the rooftops, Penny's clinic in the Galleria,
   Gully's Gate Run at the docks, Bramble's Lip Service at The Big Half.
   Any time: The Big Half (east of the construction site): hold RT on the flat bottom and keep landing clean
   to pump higher; LT at the top of a wall for a lip trick.
5. Pause → **Replay & photo** after a good line.

**Seeing everything in one sitting: fast travel**
Pause → **City Map**. The Travel list beside the map holds every place you've found: pick one with the
D-pad or left stick and press A, and Kip is there (the right stick pans the map now). It's refused mid-run,
mid-scene or during the Grimlamp fight. To jump anywhere from the start, turn on **Settings → "Playtest:
travel to every place from the City Map, found or not"**. Each place and what's there to try:

| Travel to | What to try |
| --- | --- |
| The Plaza | Nana, Moe, the fountain photo tripod, stalls, ledges, the manual pad |
| The Skatepark | Dot's Letter Hunt, the funbox, Funbox to Deck (needs a sprint) |
| Shop Row, The Dry Canal | Quarter pipes, the canal gaps, Cal's Canal Session, the bridge tripod |
| The Old Reservoir | Pound the grate on the canal's outflow pipe (Heavy) to open it first; the spillway loop |
| Warehouse Row, Rooftop Run | Sticky climbs, the hook gantry, Vex's Gap Run on the roofs, Top of the World |
| The Galleria | The puzzle, Penny's clinic |
| Chip's Tower | The Construction Tower story beat (Heavy) |
| LUX Lightworks | Flicker, Crystal and the beam puzzle |
| The Big Half | Pump with RT, lip tricks with LT, Bramble's Lip Service |
| The Deep End | The pool: carve, vert air, RT off the spine (Spine Transfer) or out of the wall (Transfer), RT from the deck (Acid Drop); the diving board |
| Rivet Road Flyover | Grout's DIY (three pours), the Overpass Gap, the Overpass and Under the Bridge spots |
| The Spoke & Spatula, The Dim Lot, Billboard Row | A cement bag on the diner roof; the top billboard (a hidden spot) |
| The Junkyard, The Docks | Clank territory; the container line and the moving crane, Gully's Gate Run, Pinch |
| The Rail Yard | The boxcar photo tripod on its roof; Engine No. 9's cab roof (a hidden spot) |
| The Playground | The toolbox: build your own park |
| Starlite Drive-In, Rust Avenue | The top of the drive-in screen (a hidden spot); the scrap van to skitch on Rust Ave |

Also any time, from the pause menu: Two-Minute Runs, Rush Deliveries, City Goals (gaps, spots, letters,
photos, tags, places, the DIY), the Trick Book and Replay & photo.

**What we most want to hear**
- Does skating feel good on the sticks: steering, ollie timing, grind lock-on, manual balance?
- Can you read the trick and combo HUD from the couch or desk distance?
- Were you ever lost (objective arrow, map) or stuck on a platforming beat?
- Any moment the controller did something you didn't expect, or a button hint showed the wrong button.
- Frame rate: Settings → Graphics → Medium or Low if it stutters.

## Controls

Kip & Moxie is played with a **controller or a touch screen. Keyboard and mouse are not supported**, by
design. Skating, balance and camera are tuned for analog sticks and thumbs.

| Action | Xbox controller | Touch |
| --- | --- | --- |
| Move / steer | Left stick | Floating stick (left side of the screen) |
| Camera | Right stick, L3 recentre | Drag on the right side |
| Ollie on the board: hold to crouch, let go to pop (longer hold = higher) · jump on foot | A | JUMP |
| Big jump on foot: tap for a short hop, hold for a big jump | A (hold) | JUMP (hold) |
| Climb a drainpipe: run into it on foot · stick up/down climbs · jump kicks off · grind lets go | Left stick · A · B | stick · JUMP · GRIND |
| Flip trick · spin attack · switch grind | X | TRICK |
| Grab trick · pick up / throw Moxie · talk (hold = recall Moxie) | B | GRAB |
| Grind · wallride · slide · ground pound · rubber dive | Y | GRIND |
| Hoops game card: choose a game · switch court ball / Moxie · play · leave | Left stick or D-pad up/down · left/right · A or X · B | Tap |
| **Hooping at the park court** (grab beside the ball starts it): hold to shoot, let go at the top of the meter for a green · tap for a pump fake · near the rim or driving at it: dunk / layup | X | TRICK |
| Hooping: dribble move. Sideways stick gives a crossover family move that changes hands; stick away from the rim gives a step-back (press X right out of it for a step-back fade); no stick gives a spin. Without the ball: jump | A | JUMP |
| Hooping, skill stick: flick ← → side move · ↙ ↘ step-back · ↖ ↗ or a half circle spin · ↓ hold to shoot, let go at the top · ↑ attack the rim (finish, hop step, floater, hop into the jumper, or a burst). In a dunk: flick to change it in the air, hold on the rim to hang | Right stick | Drag on the right side |
| Hooping: off the glass to yourself, then ↑ (or X or A) for the alley-oop | LT | MANUAL |
| Hooping: sprint · celebrate · leave the court (or walk off it; in a contest: quit back to the card) | RT · grind button · grab button | PUSH · GRIND · GRAB |
| Fast travel (Pause → City Map: pick a place, A) | Left stick / D-pad, A · right stick pans the map | tap a place |
| Revert (right after a quarter-pipe landing) | RT | — |
| Transfer (just after leaving a quarter pipe) · Acid Drop (in the air over a ramp dropping away) | RT | PUSH |
| Manual: flick the stick up then down (down then up = nose manual), or LT; LT again steps off | Stick flick · LT | MANUAL |
| Spin in the air on the board | LB / RB (or the stick) | stick |
| Lip trick: in the air at the top of a quarter pipe (stick picks it, A drops back in) | LT | MANUAL |
| Wallplant: as you hit a wall in the air on the board | A | JUMP |
| Caveman: mid-combo, hop off, then back on before the orange run meter empties | D-pad ↓, D-pad ↓ again | F, then F again |
| Post spin: come down on a hydrant, bollard or bin (stick balances, trick reverses, jump pops off) | Y | GRIND |
| Skitch: from behind the scrap van on the board (again, or jump, to let go) | B | GRAB |
| Focus: half-speed time while the HYPE meter lasts | R3 | FOCUS (appears with HYPE) |
| Sprint · push | RT | PUSH |
| Special trick (board in the air, HYPE meter full) | X + B together | SPECIAL (appears when full) |
| Board / Rubber / Heavy form | D-pad ↑ → ← | 1 2 3 |
| Hop off (on foot) · cycle forms (LB/RB cycle forms except on the board in the air) | D-pad ↓ · LB/RB | F |
| Sticky form (on foot) | D-pad ↓ again | S |
| Sticky: swing from a hook or rail overhead · let go | B in the air · A flings, B drops | GRIND · JUMP / GRIND |
| Sticky: on a wall or ceiling: crawl · leap off · let go | Left stick · A · B | stick · JUMP · GRIND |
| Crystal form | LB/RB (cycle) | C |
| Crystal: glide · stand still and aim · turn a mirror | Hold A while falling · hold LT + stick · Y | hold JUMP · hold MANUAL + stick · GRAB |
| Build mode (in the Playground lot) | View | BUILD |
| Pause | Menu | II (top right) |
| Replay & photo mode (from Pause) | A play/pause · X camera · Y hide UI · B back · RS orbit · LS zoom · LT/RT lens | on-screen buttons · drag to orbit · pinch to zoom |

Flip and grab tricks change with the stick direction. Holding left or right in the air spins the board.

**HYPE and specials:** every combo point fills Moxie's HYPE meter (under the score). When it's full Moxie
glows, and a special trick is available in the air: **Moxie Orbit** (stick neutral or forward: Moxie flies
two laps around Kip), **Comet Flip** (left/right: Kip backflips over a triple kickflip) or **Hype Varial**
(back: Kip and the board spin opposite ways). A special is worth 1,500 and a big multiplier, takes 0.7 s to
finish (land early and you bail), and leaves the meter about a third full. A full meter stays full until
you use it. A bail knocks most of it out.

### Device detection and the no-KBM rule

- **Auto-detect.** Phones and tablets (coarse pointer with no fine pointer) start in touch mode. Everything
  else starts in controller mode. The first touch switches to touch, and the first pad button switches to
  controller, live, mid-game. Every glyph, hint, the controls table and the build bar follow the switch.
- **Controller gate.** On a desktop with no controller (and not a touch screen), a "Grab a controller"
  screen covers the game until a pad button is pressed. Unplugging the pad mid-game pauses and brings the
  gate back.
- **Keyboard and mouse do nothing.** Key presses and mouse clicks are swallowed everywhere, menus
  included. A red banner says so ("Keyboard & mouse don't work here"), and the title screen and gate repeat
  it. Browser keys still work: F5, F11, F12 and Ctrl/Cmd/Alt shortcuts.
- **Phones, upright or sideways.** Nothing forces landscape. Held upright, the game uses its own
  portrait layout rather than a squeezed landscape one:
  - The 3D view fills the top. A controls deck sits underneath in thumb reach: stick lower left, face
    buttons lower right, form buttons across the top of the deck.
  - Touching the deck's lower left moves Kip; dragging anywhere above it turns the camera.
  - The picture is re-centred above the deck, with a wider field of view for the narrow screen.
  - The HUD stacks down the top edge (stats row, full-width objective, toasts). Combo and prompts sit
    just above the deck.
  - Menus become one column of large buttons, and panels and dialogue go full width.

  Turned sideways, phones get two-column title and pause menus, compact panels you scroll with a finger,
  and a side-by-side map. Dialogue hides the touch pad while it's open in both orientations. The first
  tap goes fullscreen where the browser allows it. Tablets get larger touch buttons either way.
- **Sound.** Browsers keep audio muted until a tap or click, and a controller press may not count. A small
  hint at the top asks for one tap or click. That click is only used to unlock audio and does nothing
  in-game.

## Playing on a TV with an Xbox controller

The game is built controller-first for couch play:

- **Whole game on the pad.** Title, pause, settings, controls and style screens are all navigated with the
  D-pad or left stick (with key-repeat), **A** to select and **B** to go back. A large focus ring shows where
  you are, and no mouse is ever needed. The menu button pauses.
- **Live button glyphs.** Every hint shows the device you last touched: coloured Xbox A/B/X/Y, LB/RB/LT/RT,
  the D-pad and the sticks, or touch-button labels. This covers the HUD forms bar, interaction prompts,
  dialogue, toasts, build mode, the help card and the controls table. Switching device swaps them instantly.
- **TV display mode.** In Settings → Display, the default **Auto** switches to TV layout as soon as a
  controller is used. TV layout keeps the HUD inside a 5% overscan-safe frame and scales it for viewing
  distance. You can also force TV or Desktop, and adjust the HUD size.
- **Render-resolution cap.** On 1080p and 4K screens, the renderer caps the pixels it draws (High ≈ 1440p,
  Medium ≈ 1080p, Low ≈ 720p) so frame rate holds on big screens.
- **Rumble.** Dual-motor rumble on landings (scaled by impact), ollies, grind buzz (stronger when off
  balance), wallrides, boings, bails, hits, smashes and big combo banks. Every screen shake also rumbles.
  There's a Vibration slider in Settings.
- **Controller layouts.** The table above is the default, **Skater**. Settings → Controller layout also
  offers Standard (A ollies on the press, Y grab, B grind and revert, LB/RB always cycle forms), Classic
  skate (Standard's feel with B grab · Y grind) and Southpaw (Standard with the sticks swapped). Every
  on-screen glyph and hint follows the layout you pick.
- **City Map.** Pause → City Map shows a top-down plan drawn from the level geometry, with Kip's heading,
  Moxie, the current objective, people, checkpoints, the toolbox and every grindable rail. Pan with the
  stick and zoom with LB/RB.
- **Stick feel.** Radial deadzones (adjustable), a response curve on the camera stick for fine aim, and
  optional acceleration when it's held at full tilt. LT (manual) and RT (push) count as pressed at about a third of a pull; how far you pull them doesn't change anything.
- **Couch safety.** The game pauses automatically when the controller disconnects. Connecting a controller
  shows a toast and switches every glyph to Xbox. Buttons used to close a menu don't leak into gameplay,
  so pressing A to resume never makes Kip jump.
- **Xbox console browser.** The page sets `navigator.gamepadInputEmulation = "gamepad"`, so Edge on Xbox
  passes the controller to the game instead of driving a mouse cursor. The cursor is also hidden while the
  pad is in use.
- **Assist & accessibility** (Settings): game speed (100, 90, 80 or 70%; it slows the whole world, timed
  challenges included, while Time played still counts real seconds), a screen-shake slider (0 turns it off;
  vibration has its own slider), and "Push / sprint: press to toggle", so RT latches on with one press and
  off with the next instead of being held. Pausing drops the latch.

## What's in the slice

**Scrap City districts:** a plaza with a dry fountain, a terraced stair set and a row of shop buildings
with alleys and rooftop rails. There is also a drained canal with quarter banks and a bridge, a
mini skatepark, the Construction Tower climb, an abandoned galleria (mall) with a basement, a junkyard,
and a fenced Playground lot. The streets between them are dressed too (see `streets.js`): Rust Avenue,
Lot 9, Rivet Road, Gutter Street, the Spoke & Spatula diner, Rim City Courts, and shopfronts round the edge.

**Story scenes:** the opening, the work order (after the Bulwark) and meeting Mister Gilt (after Grimlamp) are
timed, letterboxed cutscenes with subtitles and room for recorded voices (`VOICE.md`). Gilt is the villain:
a polite stoat in a white suit who wants the thing that fell from the sky.

**Rush Deliveries:** Ladle runs a courier service from the Spoke & Spatula diner. Nine timed jobs go all over
the city, two of them to rooftops reached by drainpipe, one with two stops and one (hot soup) that fails if
Kip bails. A beam marks each drop, medals pay bolts once per tier, and best times are saved.

**Ground:** each district has its own surface. The street is asphalt with a slow wash of lighter, darker,
warmer and cooler patches so it doesn't visibly repeat. The old quay north of the canal is cobbled; the
shop-row sidewalk and the walk round the skatepark are herringbone brick; the skatepark is a pale slab with
saw-cut joints and wheel marks; the construction site and the strip round The Big Half are gravel;
Grimlamp's lot is bare dirt; the junkyard is oily dirt with rust stains and oil slicks. The main road has
edge lines and three crosswalks, and there are manhole covers, drain grates, oil stains, and weeds along the
city walls and fences. All of it is looks only: every surface rolls the same.

**Moving and skating**
- On foot: run, sprint, variable jump, double jump, ledge grab and climb, wall jump, wall slide, slide,
  spin attack, ground pound. Coyote time and input buffering apply to every jump.
- Board: pushing, carving, powerslide, ollie, flip tricks and grabs chosen by stick direction, air spins,
  and landing quality (sideways landings and unfinished flips bail; fakie landings count).
- Grinds: 50-50, 5-0, Smith, boardslide, crooked and nosegrind, with a balance meter (push left/right
  against the lean) and grind assist. Manuals use a vertical meter (up/down). Wallrides,
  manuals with balance, vert air on quarter pipes, and transitions that keep speed through bends.
- Lip tricks: ride up a quarter pipe and press LT as you reach the coping to stall on the lip. The stick
  picks the trick: none = Axle Stall, forward = Rock to Fakie, back = Blunt Stall, left = Disaster,
  right = Handplant. Hold it on a balance meter (it gets harder the longer you stall), and press A to drop
  back in with the combo still going. Lose the balance and you bail; after 3.5 s Kip drops in on his own.
  Works on every quarter pipe and pool wall.
- Pumping: a clean landing back into a vert wall gives a short push of speed (up to 18 m/s), so airs in a
  half-pipe build from just over the coping to about 2.4 m above it. The push only works on ramps. On the board, the combo clock drains at
  half speed on ramps and for 0.6 s after leaving one, and a clean vert landing tops it up, so a vert line
  chains wall to wall. Before this, crossing the flat bottom of a half-pipe always ended the combo.
- The Big Half: a 3.6 m half-pipe on the dirt strip east of the construction site (map: BIG HALF). Two true
  quarter walls with grindable copings, a 6 m flat bottom, decks on both sides with a roll-up ramp and a
  deck rail each, floodlights and a sign. Bolts run along the flat bottom and over both copings, and the
  ninth tape, Big Half Air, floats over the east coping: you need a pumped line to reach it.
- Wallplant: on the board in the air, press A as you hit a flat wall to kick off it (250 points, about
  an ollie's height). Pressing A a moment after contact still counts.
- Caveman: mid-combo, hopping off the board (60 points) swaps the combo clock for a 3.2 s orange run
  meter. Get back on before it empties to carry the combo on (Caveman 250, Air Caveman 400 if Kip is in
  the air). When the meter empties, the combo banks.
- Post spins: the grind button coming down on a hydrant, bollard or bin perches the board on top and
  spins it (240 a second) on a balance needle. Trick reverses it (Switch Spin), and jump pops off forward.
- Skitching: the Rivet Bros. scrap van (`traffic.js`) loops Rust Avenue → Rivet Road → Gutter Street. From
  just behind it on the board, grab holds the bumper (Skitch, then 200 a second on a balance needle);
  grab or jump lets go at the van's speed plus a kick (Slingshot). It lets go on its own when the van
  turns round or after 12 s.
- Focus: R3 halves the speed of time while it drains Moxie's HYPE meter (about 6 s from full). The screen
  dims at the edges and goes cooler while it's on. It does nothing without HYPE.

**Moxie's forms**, each with its own physics:
- Board: speed and tricks.
- Rubber: bouncy landings, hold jump on landing for a Super Boing, wall ricochets, dive.
- Heavy: rolls downhill hard, pushes the junk crate, meteor slam breaks weak floors, holds pressure plates
  down.
- Sticky (unlocks after the Galleria): Moxie rides on Kip's back as a ball of goo. Jump or walk into a wall
  and Kip sticks to it, then climbs or crawls along it with the stick and climbs over the top. A leaps
  off; B lets go. Jump up into the underside of something (the bridge deck, the mezzanine) and he hangs
  from it and crawls along, carrying on up any wall he crawls into. B in the air throws a goo rope at the
  nearest goo hook or rail overhead. Pump with the stick, A flings off with a boost, B just lets go.
  Clinging uses goo: Moxie sags and flashes yellow when it's low, and an empty meter slides Kip back
  down. It refills on the ground. Clinging to something that moves carries Kip with it. Ramps and
  the city edge aren't sticky. Goo-hook routes: the sign gantry over the canal (west of the bridge),
  and three hooks over the Galleria atrium. A seventh tape sits on the tallest warehouse roof, north of
  the canal, and only climbing gets there.
- Crystal (from Flicker, after the Galleria): Moxie turns into a clear, faceted gem that Kip rides. It
  steers tightly but tops out slower than the board, and holding A on the way down glides. Land hard
  (or hit a wall fast) and it shatters: Kip drops on foot, Moxie reforms as a ball, and the chain is lost.
  Ridden into a beam of light, the gem bends the beam the way Kip faces; hold LT to stop and turn slowly
  to aim it. A loose crystal lets light straight through; every other form blocks it.
- On foot, Moxie follows Kip as a ball. Kip can carry, throw, bowl and kick it, and Moxie reacts with
  facial moods.

**Combos:** every move scores into one chain. Repeating a trick decays its value (−28% per repeat,
floor 15%), and the multiplier grows with variety: a trick's first use adds its full multiplier, its
second use adds half, and further repeats add none. One mid-air shapeshift per jump scores. A timer drains
between moves; manuals and grinds keep it alive. Landing banks the chain and bailing loses it.

**Missions and encounters**
0. **The opening:** a narrated fly-over of the city, Kip's rooftop home behind the Moxie Cola billboard,
   Moxie's crash landing and its naming, then (a fade to black) **The Opening Line** in the plaza skatepark: five
   gates from the west deck: drop in, ollie the funbox, air the far quarter pipe with a trick, grind the
   funbox ledge, roll out west to the plaza. Rolling out to the plaza after the first gate finishes it;
   skating off elsewhere points back at the park, and a respawn puts you back on the deck to try again.
   Finishing pays 15 bolts, plays the title card and Moe calls you over.
1. **Moe's "Doorbell Heist"** (NPC mission): fight through the Scrapper gang and beat the
   **Bulwark** (stun it into walls, then grind its spine). Returning the Golden Doorbell unlocks the
   Rubber form.
2. **Construction Tower** (platforming challenge): a rubber-only first ledge, moving platforms,
   girders and a pillar climb lead to the Heavy Core, which unlocks the Heavy form. Ride the Girder
   Slide back down.
3. **Galleria puzzle** (physics puzzle): push the junk crate onto the pressure plate in Heavy form to
   hold the shutter open, then meteor-slam the cracked floor to drop into the basement.
4. **Recover the Gutterglow Half-Pipe** from the basement (the recoverable playground structure).
   Moxie swallows it and turns gooey: the **Sticky** form unlocks.
5. **Cal's Canal Session** (trick challenge): score 15,000 in 60 seconds to win the Mega Rail and Spring
   pieces.
6. **LUX Lightworks** (optional light puzzle, north-east lot): Flicker, the Lightworks' last technician,
   hands over the Crystal form. A searchlight throws a beam along the yard. Each of three photocells takes a
   different shot: one is straight through a gap in the wall, one needs the mirror turned (Y, 45° a turn)
   to bounce the beam behind the shed, and one is through a 1 m slot in the long wall. All three lit raise
   the factory shutter; the crate inside is a **Goo Hook Gantry** for The Playground (two hooks Sticky can
   swing from, and a grindable beam) plus 25 bolts.
   Once the shutter is up, the **Neon Test Bench** inside is a second light puzzle. A searchlight on the
   back wall shines north through a filter wheel (Y beside it: clear, red, green, blue). Three neon tubes
   each light only in their own colour (the dot above a tube shows which), after a quarter second of beam:
   red on the north wall in plain sight; green in a pocket behind a partition (ride up the beam and turn
   east into it); blue on the back wall behind a crate stack, reachable only off a mirror that slides back
   and forth on a track, so aim at the track and wait for it. All three light the LUX sign; the reward is
   40 bolts and a **Neon Rail** for The Playground.
7. **Grimlamp** (boss, optional, after the Lightworks): a three-storey walker of rusted boiler and bent
   lamp posts that has been draining the city's lights. It squats dark in the dirt lot south of the
   construction site until the Lightworks runs, then wakes when Kip walks in.
   - Round 1, Heavy: it plods after Kip and lifts a foot over where he stands, then stomps. Step out from
     under the foot and jump the shockwave ring. After a stomp that foot is stuck in the dirt for 2.5 s,
     its cap flashing: meteor-slam it (Heavy, A then B). A plain ground pound just clangs. Two cracked feet
     and it drops to its knees.
   - Round 2, Sticky: it kneels for 15 s. Climb its back and press Y on top to yank the fuse. If time runs
     out it stands up with both feet whole again.
   - Round 3, Crystal: its lamp eye opens. A red aiming line tracks Kip, then a beam fires and follows him,
     slower than he can run. Ride the gem and face the eye (hold LT to stand and aim): the beam bounces
     back in blue and overheats the eye. Three overloads and it falls apart. It still stomps between shots.
   Walking out of the lot, or losing all hearts, resets the fight; once the fuse is out it resumes at
   round 3. The reward is 60 bolts and the **Lamp Arch**, a grindable arch for The Playground.

Eight hidden tapes (the first five unlock hoodie colours, under Pause → Style & Records; the toast only promises a colour when one unlocks). Bolts are the collectible
currency. Checkpoints and health hearts are part of the slice too.

**City Goals** (Pause → City Goals): 19 skate and platform goals:
- combo targets of 2.5k, 10k and 25k
- grind the Fountain Rim for 4 s
- 4 different grinds in one combo
- 3 wallrides in one combo
- a 540 spin
- 2 s of board airtime
- a 5 s manual
- 3 Super Boings in one combo
- smash 8 crates
- goo-swing from the dock crane's hook while it moves
- 3 different lip tricks in one combo
- 2 wallplants in one combo
- gold in a Two-Minute Run
- all 12 spot goals in Two-Minute Runs
- beat Fig at S.K.A.T.E.
- every trick in the Trick Book
- find 60 bolts

Each pays out bolts, and finishing all of them unlocks a gold hoodie.

**The Deep End:** a drained swimming pool in the east lot (past the skatepark, beyond the junkyard's
east side). It's 3.2 m deep with true quarter-circle walls all round, so you can carve, air out of any wall
and land back in. The coping grinds, and a low spine crosses the middle. A diving board over the deep end
launches you into the bowl. Three new gaps live here: Spine Transfer, Diving Board, and Coping to Spine.
An ollie off the spine face can even land you on the diving board. The map labels it DEEP END.

**The Container Docks:** the south edge of the city, past the junkyard. A line of shipping containers runs
west to east: a loading ramp onto one-high containers, a tilted container up to a two-high stack, a 5 m
gap to the middle stack and another to the east stack, then the same down the other side. Every flat run
has grindable top edges. Behind the middle stands a three-high tower with the eighth tape on top: Sticky
climbs it. A gantry crane rolls slowly up and down the yard on ground rails, and its hook is a goo hook
that moves: the rope follows it while you swing. Its legs push you aside if you stand in the way. Two
gaps live here: Container Gap and Stack Dive. A checkpoint sits by the entrance sign, and the map labels
it THE DOCKS.

**Gaps:** 39 named jumps and transfers are hidden around the city, for example the Terrace Stair Set, Bridge Drop,
Canal Plunge, Funbox to Deck, the three rooftop alley gaps, the Mezzanine Drop, Fence Hop and Pipe to Roof.
Landing one on the board adds it to the combo (rubber counts for Over the Robot). The first time pays
bolts. Pause → City Goals lists them, with the area of each one you haven't found yet.

**Skate School:** after the intro, a small card walks a new player through seven steps, one at a
time: push, ollie, flip, grab, grind, manual, then linking a 1,000-point combo. Each step completes
from what you actually do on the board, and the button glyphs follow your device. The card hides
during dialogue, timed runs and build mode, says "hop on Moxie" when you're on foot, and pays 40 bolts
at the end. Settings → "Skate School tips" turns it off. Saves from before it existed skip it.

**Rival sessions:** four skaters run timed challenges. Talk to one (Y) to start a run; the canal
timer box shows the clock and progress, and the first win pays bolts plus a Playground piece.
- **Dot** (skatepark, by the funbox) · **Letter Hunt**, 75 s: grab the floating S-C-R-A-P letters on the
  flat bar, over the funbox, above the east quarter-pipe, on the west deck and over the kinked bar.
  Reward: Wallride Wall.
- **Vex** (shop rooftops, middle roof) · **Gap Run**, 120 s: land three different named gaps anywhere.
  Reward: Spring Pad.
- **Penny** (Galleria floor) · **One-Combo Clinic**, 60 s: bank a single 6,000-point combo. A combo still
  rolling at the buzzer is allowed to finish. Reward: Quarter Pipe.
- **Gully** (the docks, by the yard sign) · **Gate Run**, 20 s: a seagull yard foreman in a hi-vis vest.
  Ride through seven hoops along the container line, west to east and in order: up the loading ramp,
  along the boxes, over both gaps and down the far side. The next hoop glows; a hoop only counts heading
  east through it, so a missed one means going back. Reward: Container Kicker, a container with a kicker
  ramp up to its roof and grindable top edges.
- **Bramble** (mouth of The Big Half) · **Lip Service**, 50 s: a mountain-goat vert skater with knee pads.
  Pull four different lip tricks on the copings (LT at the top of a wall; the stick picks which one).
  Reward: Spine Ramp, two quarter pipes back to back to air over.
- **Fig** (plaza, west of the skatepark) · **Game of S.K.A.T.E.**: not a timed run; see the status list
  above for the rules.

Once the story and Cal's session are done, the objective tracker points at the next unbeaten rival
(or at the Concrete Crown once it opens and until it's won),
then at The Deep End until its three gaps are found.
Pause → City Goals lists all five with best results, and Records counts rivals beaten.

**Scrap City Locals:** six residents who stayed on in the half-dark city, one per district. They don't hand
out missions. Their gossip follows the story (the Doorbell Heist, the Heavy Core, the Galleria, the
Lightworks, Grimlamp, the Crown and the rivals), and each one knows the secrets of their own patch.
- **Nana Rivet** (plaza, east of the fountain): a tortoise in a shawl, knitting a copper-wire scarf.
- **Puddle** (canal street side, west of the bridge): a frog still fishing in the canal, nine years dry.
- **Glint** (junkyard): a monocled magpie with a sack of bolts.
- **Shelly** (inside the Galleria): a snail in a tracksuit, still mall-walking her forty laps.
- **Pinch** (the docks): a crab dock supervisor with a clipboard, supervising nothing since the ships
  stopped.
- **Chip** (construction site, by The Big Half): the beaver foreman who built the Big Half from leftover
  tower plywood.

Each talk gives the newest bit of gossip you haven't heard, then a tip: a hint for the nearest secret tape
in their patch you haven't found, then a named gap you haven't landed (Glint counts your bolts instead).
Once you've found everything, they say so. Meeting each one the first time pays 10 bolts, and Records
counts locals met.

**The Concrete Crown** (the city's skate contest, and the capstone of the rivals): **Marquee**, a raccoon
MC in a sequinned jacket with a megaphone, runs it from a little stage with a CONCRETE CROWN sign on the
plaza, west of the fountain. It opens once Cal's Canal Session is won and three rival sessions are
beaten; before that, Marquee says what's missing. Once it opens, the objective tracker points at Marquee
until you've won.
- Three heats of 45 seconds: the Plaza Skatepark, the Dry Canal and The Big Half (each starts at that
  spot's Two-Minute Run start line). Everything you bank in a heat counts, and a combo still rolling at
  the buzzer gets 6 seconds to land.
- Seven locals skate too: Dot, Vex, Penny, Gully, Bramble, Fig and Cal. Each posts a heat score rolled
  around their strength at that spot (Bramble owns the Big Half, Gully and Vex the canal, Dot the park).
  Points add up over the three heats.
- The HUD shows your heat score, your place overall and how much more first place needs. Between heats,
  Marquee sums up the heat and shows the standings for all eight skaters.
- First place after heat three wins: 150 bolts the first time (30 after), cheers from the field, and a
  scrap crown on Kip's head. Pause → Style & Records can take the crown off, and Records shows your Crown
  wins (or best finish). Rematches are open any time, and losing one never takes the title away.
- Other runs, rivals and S.K.A.T.E. won't start while the contest is on.

**Playground:** in build mode, place, rotate (45° steps) and remove kickers, rails, quarter pipes,
funboxes, wallride walls, the Moxie Monument, the recovered half-pipe, the mega rail and springs on a
grid in the lot. Pieces are fully physical and skateable. The lot cleans up and lights up as it grows.

**Scrap Swap (what bolts are for):** in build mode, cycling to a piece you've run out of shows its
price. Placing it buys one with bolts. Kicker 25, Flat Rail 30, Spring Pad 50 (after Cal's
challenge), Funbox 60, Wallride Wall 70, Quarter Pipe 80, Moxie Monument 150. The wall has run-up
kickers on both faces and a grindable top. The Monument is a plinth with four grindable ledges under
a beaming stone Moxie. Recovered one-offs (half-pipe, mega rail) can't be bought. There are no
microtransactions: bolts are earned only by playing.

**Replay & photo mode:** the game keeps a rolling 12-second recording of Kip and Moxie (every joint, face
morph and Moxie's glow). Pause → **Replay & photo** plays back your last combo in the frozen city through
four cinematic cameras (side track, tripod, chase, low hero). Pausing the replay turns it into a photo
camera you can orbit and zoom around the frozen moment, and the UI can be hidden for a clean shot.

**Saving:** progress, unlocks, the playground layout, records and settings save to `localStorage`
automatically at checkpoints, milestones and quit. The menu's **Continue** resumes, and **New Game**
wipes the save.

**Presentation:** toon shading with rim light and outlines, canvas-generated textures, particles, a dusk
sky in the city and a different one over each district (and, once Grimlamp is beaten, night with stars, a moon and a lit-up skyline), and a post pass on High and Medium quality: bloom on everything that is a light (neon
signs, street lamps, lit shop windows, the fountain robot's eyes, light beams, Moxie's hover pads, grind
sparks), a soft vignette and a light colour grade. Street lamps throw a warm pool of light on the ground.
Low quality, and GPUs that can't render to float targets, skip the post pass and draw as before. Camera
shake and FOV kick, an adaptive synthesized soundtrack (city, park, challenge and menu tracks whose
intensity follows the combo), synthesized SFX and creature babble for dialogue.

## Districts beyond the tunnels (merged from the REBOUND branch)

Two sessions built this game in parallel: one became Kip & Moxie (everything above), the other kept
growing REBOUND outwards with tunnels and districts. The merge keeps Kip & Moxie as the base. Where both had
built something on the same patch of Scrap City, the Kip & Moxie version stays in the city and the REBOUND
spot moved, whole, to a new district called **Rust Flats** (`js/flats.js`), out through a tunnel on the
city's west edge (city mouth at z −19). Rust Flats holds the Rustway, the Settling Tank (a concrete pool
off the Rustway's Express Drop), the Substation secret, Gutter Garage, the Skyview Drive-In (the Starlite's
old rival, shut for years), the Freeway to Nowhere, the Box Yard and the Spillway. These spots were built in
city coordinates and are placed with a fixed offset (`FLATS.DX/DZ`), so their gaps, bolts and goals use
the same offset (`fb()` in `js/gaps.js`). Bolt rows from Kip & Moxie come first so existing saves still match.

The REBOUND rivals were renamed or re-drawn where they clashed with Kip & Moxie's cast: the tortoise is
**Myrtle** (Shelly is a Galleria local), the conductor is **Ozzie the opossum** (Nana Rivet and Grout the
raccoon already exist), Gus is a **pelican** (Gully is the gull) and Bea is a **llama** (Bramble is the goat).
Their save ids (`gus`, `shelly`, `bea`, `rivet`) didn't change.

### The Rust Flats spots

**The Rustway:** an abandoned elevated freight line, and the first route built as one long skate
line across districts. It starts with a ramp up beside the skatepark's south end and runs east along
the construction fence, with freight tracks to grind and a side rail. It turns south past the junkyard,
where a collapsed span makes the Rustway Gap. A wide corner pad leads to a 14 m downhill that runs straight
through the Deep End's gate. A small kicker in half of the gate launches you over the pool deck into the
bowl (Express Drop); the other half rolls in. You can ride underneath the whole line too.

**The Deep End:** a drained swimming pool in the east lot (past the skatepark, beyond the junkyard's
east side). It's 3.2 m deep with true quarter-circle walls all round, so you can carve, air out of any wall
and land back in. The coping grinds, and a low spine crosses the middle. A diving board over the deep end
launches you into the bowl. Three new gaps live here: Spine Transfer, Diving Board, and Coping to Spine.
An ollie off the spine face can even land you on the diving board. The map labels it DEEP END.

**The Substation (secret):** a walled-off power substation on the east edge (north of the construction
site), which locals turned into a DIY spot. The only way in is the cracked section of its west wall,
stencilled KNOCK HARD. Hit the kicker on the street side, then wall plant (A on impact) into the cracks
to knock them through (Wall Breaker, +25 bolts). Hitting it in Heavy form at speed also works (Heavy Breach).
Inside there's a 1.8 m mini ramp with decks and a roll-in, two transformer ledges, a kinked Bus Bar rail, and a
bank-to-wall along the east wall. It has two gaps, Transformer Hop and Ledge to Bus Bar, plus three bolt lines.
The map shows `???` there until you break in, and the break is saved. This is the first THUG2-style
"break a wall to open a secret area" spot.

**The Spillway:** a 120 m sunken storm ditch along the south edge, below the junkyard. Steep, smooth concrete
banks run both sides, with a 6 m flat floor and rounded ends. You can drop in off any lip, carve bank to bank,
and take a rounded end back the other way (at full speed it launches you out onto the street). There's a
hump mid-floor, a low flat bar (Ditch Rail), a culvert mouth, and a footbridge across at x 40 with rails and
ramps at both ends. Two gaps live here, Hump Hop and Footbridge Drop (ollie the bridge rail into the ditch),
plus three bolt lines. The map labels it SPILLWAY.

**Gutter Garage:** a three-level parking structure in the north-east lot, between the Rustway and the
east edge. The ground floor is open on every side, with columns, parked cars to ollie, a curb with
rails, and strip lights. A ramp at the east end climbs to level 2, which has guard rails to grind,
more cars, and an open west edge you can drop off (Level Drop). A ramp at the west end climbs to the roof.
On the roof there's a quarter pipe against the east parapet, a curb, ledges along the parapets, and a kicker
in the west parapet. That kicker gaps onto a loading platform on the Rustway (Garage to Rustway, 900),
which ties the garage, the Rustway and the Deep End into one line. The map labels it GARAGE.

**The Skyview Drive-In:** a dead drive-in cinema in the west strip, beside the Galleria. Six rows of car
humps cross the lot (pump them, or ollie crest to crest for the Hump Skipper gap), with speaker posts at
the ends. At the north end a 9 m screen sits behind a bank, so you can bank-to-wallride it (its own City
Goal). A snack bar has a ramp up its south side, ledge rails along the roof, and an open front to drop off
(Snack Bar Drop). From a pole on its roof, the Projector Wire rail runs 26 m down over three rows of humps.
The map labels it DRIVE-IN.

**Freeway to Nowhere:** an unfinished elevated highway stub in the south-west corner, below the Playground.
A 34 m on-ramp climbs west to a 5 m deck that just stops, with a 3.2 m vert quarter where the road should
continue. One Guard Rail runs each side from the bottom of the ramp to the road's end (grind it 3 s for a
City Goal), with jersey barriers along the deck. A highway sign hangs over the deck: ROAD ENDS · NO EXIT.
Ollie a barrier for the Freeway Drop. Underneath, a DIY spot sits between the pillars: a concrete hump
across the lane and a manual pad with ledges.

**The Box Yard:** stacked shipping containers on the east strip, between the construction site and the
Gutter Garage. A ramp leads onto a two-deep, one-high row, and a plank ramp up its back leads to a two-wide,
two-high stack 30 m long. From the stack top, a crane cable rail runs 17 m down to the street. Riding off
the stack is the Stack Drop. Loose containers sit around to hop.


### The districts

**Districts: Scrap City is the first, then Saltwater Pier, Coyote Dam, Mission Hill, Junction Yard and Rust Flats.** The Underground games used 8–10 themed
levels, and American Wasteland joined its districts with skateable tunnels and no loading screens.
Following them, the game grows by districts rather than by stretching one square. A Z-shaped tunnel leaves the city's
east edge just south of the Billboards (follow the arrows east; its city mouth is at z 75). Its middle leg is a portal: both ends are
built identically, and crossing the painted band moves Kip, Moxie and the camera to the other copy.
The turns mean you never see the far end, so nothing pops and your combo carries straight through
(`js/districts.js`). The pause map switches to whichever district you're in, and the first visit is a City Goal.

**Saltwater Pier** (`js/pier.js`) is a seafront district (x 958..1102, z 58..202), with open ocean to the east
and a skyline only on the landward side. It has:
- a promenade with the 3.6 m **Sea Bowl**, which has a hip block in the middle;
- a raised **boardwalk** with rails and benches;
- the **Clam Shack**, with a bank up onto its roof (Clam Shack Drop);
- the **sea wall**, a 3 m curling quarter with a beach access cut through it. Its top ledge grinds, and the
  Sea Wall Drop goes onto the sand;
- the beach, with a lifeguard tower, a boat on a trailer (Gunwale rails) and palms;
- the **pier**: a 58 m deck out over the water with rails, lamps and a kicker before the broken span
  (Broken Pier gap). A T-head at the end carries a lighthouse.

Fall in the sea and you're fished out back on the beach (the combo is lost). Two locals skate here (Marlo in
the bowl, Wren on the promenade), and three pigeon flocks sit on the boardwalk, the beach and the pier.

**Coyote Dam** (`js/canyon.js`) is the third district: desert, out through a second tunnel at the city's
north-east corner. The last warehouse on the canal's north side stops short to leave a lane; follow the arrows
up it. The tunnel is the same Z-shape mirrored north (`sz: -1` in `js/districts.js`). The district sits at
x 1758..1902, z -202..-58, walled by red cliffs with mesas on the skyline. It has:
- the **reservoir**: an 80 × 42 m drained basin with mellow 4 m banks on three sides and the **dam**, a 7 m bank
  up to a walkway 3 m above the desert. The walkway has a Dam Rail and a grindable Dam Lip, plus ramps up at both
  ends. Gaps: Dam Drop (into the basin) and Off the Dam (onto the desert);
- the **Pipeline**: a 93 m rusty pipe straight across the basin at rail height on stilts. Grinding it for 3
  seconds is a City Goal;
- a metal **catwalk** off the west rim out to the **valve tower**, whose rim grinds (Catwalk to Tower);
- the **Last Chance** gas station: a bank onto the shop roof, then the Canopy Gap onto the canopy (ledges
  both sides), plus pump islands to manual and a tall roadside price sign;
- the **Mesa Spine**, two sandstone banks meeting at a ridge (Mesa Spine Transfer), and a Boulder Ledge;
- the **Sundown Motel**: two floors with a balcony walkway and railing, reached by a stair ramp. Below it is a
  drained pool with true quarter walls and coping. Diving off the balcony into the pool is the Balcony Dive
  gap and a City Goal;
- a water tower, saguaros, and two locals (Dusty on the reservoir floor, Teddy on the gas-station forecourt).

**Mission Hill** (`js/hill.js`) is the fourth district, through a tunnel at the city's north-west corner (the
first warehouse on the canal's north side now stops short to leave the lane; arrows lead up it along the
west edge). It follows American Wasteland's idea that the corridor between places is itself a skate line. The
tunnel comes out at the top of a hill and the whole district is a descent, 14 m down, at x -1102..-958,
z -202..-58:
- **Bomb Hill**: an 88 m street at 6° (steep enough for gravity to pull; Kip passes 20 m/s), with a guard
  railing on the courtyard side and a grindable curb on the ravine side;
- **the hairpin**: a flat turn with a bank on the outside wall to carve it;
- **the Switchback**: back east and down to the plaza, with a long descending hubba ledge on its plaza side.
  The ravine between the two streets is the **Switchback Gap** (a City Goal). Curb to Hubba is the rail
  transfer;
- **the run-out**: a flat 8 m strip at hairpin level along the east side of the steps, so the hill rides as one
  line: bomb the hill, carve the hairpin, roll south on the run-out, then turn east down the Switchback. Its
  edges are the Run-out Ledge;
- **Mission Steps**: a 4.5 m stair set from the hairpin to the plaza, two handrails down it and a side ledge;
- **Mission Plaza**: a bell tower on a grindable plinth, four ledges, a Planter Gap, and a colonnade to weave
  through;
- **the aqueduct**: a deck at hairpin height running north on arches over the courtyard. Ride it, grind its
  rail for 3 seconds (a City Goal), or drop off it (Aqueduct Drop);
- **the courtyard**: a wallride bank along the north wall, an old well with a grindable rim, olive trees, and
  the **mule track**, a long dirt ramp back up to the top;
- two locals (Bodhi bombing the hill, Ines in the plaza) and three pigeon flocks.

**The Cistern** (secret) follows the Underground games' habit of hiding rooms you open by doing something. The
courtyard's west wall is cracked and stencilled KNOCK HARD, with a kicker in front of it. Wall plant it (or hit
it in heavy form) to break through: 600 points, 25 bolts and a City Goal. Behind it a drop-in ramp falls 4 m
into a dry underground cistern with banked walls all round, a forest of pillars with lamps, a sump bowl (true
quarters and coping) under a hole in the roof with a shaft of light, and a rusty pipe across the north side.
Gaps: Pipe to Sump and Under the Oculus. The map shows it as ??? until it's open. The crack-wall code is now a
list (`entities.crackWalls`), so more secret walls are one entry each.

**Junction Yard** (`js/yard.js`) is the fifth district, through a tunnel at the city's south-west corner. Its city mouth is behind the Starlite Drive-In. The yard is laid
out for lines, in bands from the road north:
- **Platform 1** along the yard road: a long Platform Edge ledge, benches, ramps at both ends, and a split
  canopy whose roofs are skateable (Canopy Edge ledges on the track side).
- **the open track** between the platforms (its rails grind end to end), then **Platform 2**, an island with
  edges on both sides and a shelter. Ollie across: **Platform to Platform**.
- **the tanker and flatcar**: ride the ballast pile onto the tanker, grind its top walk, drop onto the steel
  beam load on the flatcar: **Tanker to Flatcar**.
- **the boxcars**: a loading ramp up onto the east car, then hop the train west: **Boxcar Hop** (a City Goal).
- **the hump**: the north track climbs a 2 m hump, as in a real hump yard. Air off the crest is **Over the
  Hump**; grinding the Hump Rail up and over the crest is a City Goal.
- **the footbridge**: 7.5 m stairs up from Platform 1 (stair rails to grind), a 33 m deck over all four tracks
  with Footbridge Rails, signal heads hung under it, stairs down to the turntable. **Footbridge Drop** to
  Platform 2 and **Bridge to Canopy**.
- **the turntable**: a 1 m pit with banks all round and the bridge across it flush with the yard; transfer over
  the bridge for **Turntable Transfer**. The roundhouse fans round it, and a coaling tower stands as the landmark.
- South of the road, **the station** (a bank along its brick front for wallrides, ledges by the doors, a clock)
  and **the loading dock** (Dock Edge, kickers in front).
Two locals skate it (Cass on the yard road, Brakes on Platform 2), three pigeon flocks, and eight bolt lines.

**The Engine Shed** (secret) is the yard's hidden room. The roundhouse's middle stall has a cracked door
stencilled KNOCK HARD, with a kicker in front of it. Cross the turntable bridge, hit the kicker and wall plant
the door (or hit it in heavy form) to break through: 600 points, 25 bolts and a City Goal. A short corridor through
the stall opens into a long brick shed out past the yard's west wall, lit through two skylight strips:
- **the locomotive** sits on the corridor's line. A plank runs up its nose: ride it and catch the **Boiler**
  rail along the top, pop before the cab and land on the **Tender Rail** behind it for **Boiler to Tender**.
- **the inspection trench** along the south side is a narrow mini halfpipe, 1.5 m deep with quarter banks all
  round and Trench Lips to grind. Ollie clean across it for **Trench Hop**.
- a **Workbench** ledge along the north wall, three bolt lines, and an ENGINE SHED sign on the end wall.
The map shows it as ??? until the door is open.

All four tunnels are now skate lines too: a bank on the outside of each bend and a rusty wall pipe to grind in
each straight. The tunnel builder mirrors in x and z, so one Z-shape serves all four corners.

Each district has its own music: surf rock at the pier, a half-time desert twang at the dam, breakbeat on the
hill and a swung freight shuffle in the yard (`js/audio.js`). Once the story, rivals and Deep End are done, the
objective tracker points at each tunnel in turn until every district has been visited.


### District rivals

Talk to one (Y) to start a run. District rivals join the objective tracker once their district has been
visited; from the city it points at the right tunnel.

- **Gus** (Saltwater Pier, by the tunnel mouth), a pelican in a bucket hat · **Tide Line**, 75 s: bank one
  9,000-point combo. Reward: Funbox.
- **Myrtle** (Coyote Dam, by the gas station), a tortoise with a stopwatch · **Dam Gaps**, 150 s: land three
  different Coyote Dam gaps (gaps elsewhere don't count). Reward: Moxie Monument.
- **Bea** (top of Mission Hill), a llama in a stickered helmet · **Bomb Run**, 34 s: the letters D-O-W-N, two on
  Bomb Hill, one on the Switchback and one in the plaza at its foot. One clean line down the hill makes it
  (the bot does it with about 14 s to spare). Reward: Spring Pad.
- **Ozzie** (Junction Yard, on Platform 1), an opossum conductor with a cap and a swinging lantern · **Rail
  Tour**, 90 s: grind four different Junction Yard rails (any of the yard's named rails, ledges and edges).
  Reward: Flat Rail.


## Code map (`js/`)

| File | Role |
| --- | --- |
| `build.py` (next to `js/`) | Builds `rebound.html`, the single-file copy (see the top of this README) |
| `main.js` | Game bootstrap, renderer and quality, atmosphere, menus, save/load, main loop, service hooks |
| `scenes.js` | Acts 1 and 2's scenes, the transformation every new form shares, quick cutaways to doors |
| `cast.js` | Moe and Nana, and the kit every character is built from: eyes, ink lines, shading, blinking, dropping detail far off |
| `shift.js` | The Night Shift: the Ironworks after the story, Sal, the furnace job, Kip's time card |
| `film.js` | Scenes that happen once: first sight of each district, first win over each rival |
| `rep.js` | Rep: the points table, ranks, rank-up scenes, posters, mural, fan club, balloon, fireworks |
| `mall.js` · `wardrobe.js` · `arcade.js` | The Galleria's seven shops and scenes · everything on sale, the shop card, what's worn · Boing Hotel |
| `folkparts.js` · `chatter.js` · `pets.js` | The townsfolk's species, clothes, faces and props · speech bubbles and every line in them · dogs and cats |
| `loose.js` · `dressing.js` | Things that go flying when hit · murals, posters, wall fittings, washing, people at windows |
| `skylife.js` · `soundscape.js` · `routines.js` | Distant traffic · ambient sound by place · what named characters do when left alone |
| `crew.js` · `neighbours.js` | The rivals, Cal, Flicker and Marquee, with the acting system they share · the other seven locals |
| `entrances.js` | How each rival arrives the first time; the Crown's roll-call, fly-overs and coronation |
| `act3.js` | Act Three's director: one saved step at a time, every scene, the contract choice, the chase, the favours, the gate |
| `gilding.js` | The Gilding: stoppers, signs, Polishers, Guards, district meters and the colour coming back (the gold shader is `lkGild` in `look.js`) |
| `works.js` · `clanky.js` | The Ironworks district and its valves · Clanky Reborn |
| `credits.js` | The fake ending and the real credits |
| `player.js` | Unified movement state machine: foot, board, rubber, heavy, sticky (wall cling, ceiling crawl, goo swing), crystal (glide, aim, shatter), grinds, wallride, hang, transfers and acid drops, graded landings, the HYPE meter, combos and animation |
| `character.js` | Kip: procedural skinned mesh, bone rig, procedural clip library with crossfades, springs and squash; the `hoop` clip plays GOT NEXT poses on Kip's bones |
| `builder.js` (rails, ramps) | `rail()` turns each pipe so its polished strip sits on top and adds caps and foot plates; `rampFrame()` adds a kick plate and edge trim to plywood ramps (`userData.frame`); `railMaterial()` is the shared rail steel |
| `gnpose.js` | GOT NEXT's street animation library (pose curves for dribble, jumper, moves, dunks, layups, celebrations), ported as is |
| `hoops.js` | The park court: hoop, ball physics, 99-rated shooting, dribble moves, dunks and layups, the shot meter and the hoops HUD |
| `sphere.js` | Moxie: morph-target forms, independent physics, face and moods, the board look (wheels or hover pads, glow and light pool) |
| `collision.js` | Analytic collision world: boxes, cylinders, ramps, pits, ground queries, rails, goo-hook anchors, camera raycasts |
| `world.js` · `builder.js` | Scrap City layout; geometry builder that merges meshes per material |
| `spots.js` | Hidden spots: the Overpass and its DIY spot, the Lockup (skylight, roll-up door, mini ramp), the Crow's Nest water tower, Billboard Row (crates, catwalks, ladder, goo hook) and the Perch; discovery, the gold rings over unfound spots, the City Goals at them, the pause-menu hint list, save |
| `areas.js` | The Rail Yard (platform, tracks, flatcar, gondola, boxcars, Ironworks No. 9), the Starlite Drive-In (humps, speaker posts, booth, snack bar, screen with scaffold and ladder) and the Rooftop Run (roof dressing, planks, kickers, radio mast) |
| `letters.js` | C-O-M-B-O letters: four sets of five floating letters along one line each, a 12-second clock from the first, 50 bolts a set, saved once done |
| `firstday.js` | The First Day: Nana calls Kip over after the Opening Line, a five-line voiced camera tour of the city, then grind the fountain rim, bank a 1,000-point combo and follow a bolt trail to Moe |
| `plaza.js` | The plaza's furniture: market stalls, planters, a granite ledge, a manual pad, picnic tables, benches, a food cart and a phone booth; each piece only goes down on clear ground and is noted for streets.txt |
| `townsfolk.js` | Townsfolk: routes, spots, what each person is doing (`ACTS`: a pose is 19 numbers), and how they react to Kip |
| `places.js` | Places: 22 named zones, the title card on first arrival (name only on later visits), counted, saved; fast travel to them from the City Map |
| `diy.js` | Grout's DIY: three pours east of the flyover (each its own hidden meshes, colliders and rails until poured), Grout, the mixer, the cement bags, the three asks and their scenes, saved |
| `photos.js` | Photo shoots: Pinch's three tripods, the 40-second shoot with its pink frame, the shot rendered from the tripod's camera into a small JPEG (polaroid, album, saved) |
| `tags.js` | Tags: ten chalk outlines on walls; a trick in front of one sprays Kip's tag there (canvas decal, bolts, combo), saved |
| `reservoir.js` | The Old Reservoir: the grate on the canal's outflow pipe (a Heavy pound knocks it in), the pipe under the street, the walled basin (banks, spine, valve tower, water main, spillway) and the gate onto the quay; its own merged meshes |
| `lore.js` | City Stories: the seventeen readable plaques, posters, murals, papers and the shrine (drawn on canvases), the gold sparks over unread ones, the Read prompt, narration, bolts, toast, save |
| `ambient.js` | Ambient life: pigeon flocks (peck, hop, scatter from Kip, return), steam from vents, wind-blown newspaper that Kip kicks up, stuttering neon; all instanced, none of it touches play |
| `traffic.js` | The Rivet Bros. scrap van: route, turning round, slowing and honking for Kip, a solid collider that carries riders, the skitch prompt and where a skitcher holds on |
| `detail.js` | The detail kit: rounded boxes, the two car bodies (paint, glass, chrome, lamps, plates, tyres, hubs), wheels, 3D facade trim lined up with the painted windows (`dressWall`), and sign bodies with bolts and neon (`signBody`); small trim uses materials kept out of the shadow map |
| `streets.js` | The streets between the districts: lamps, parked cars, trees, bus shelters, hydrants, bins, power poles and wires, street signs, road barriers, Lot 9, the Spoke & Spatula diner, Rim City Courts, quay bollards and bay doors, edge-of-town shopfronts (one sign atlas); lists its props for `qa/bots/streets.txt` |
| `entities.js` | Collectibles, crates, springs, moving platforms, the puzzle, enemies, the boss, NPCs, checkpoints |
| `missions.js` | Mission flow, dialogue scripts, objectives and the compass target |
| `school.js` | Skate School first-time guide (steps, detection, card) |
| `sessions.js` · `gaps.js` | Rival skaters and their timed runs (letters, gap run, one-combo clinic, gate run); named gap detection |
| `playground.js` | Piece catalogue, build mode and serialization |
| `boss.js` | Grimlamp: model, walking legs and feet, stomps and shockwaves, kneel and fuse, eye beam and reflection, colliders, resets, save |
| `docks.js` | The Container Docks: container line, tower, fence, sign, and the moving gantry crane with its goo hook |
| `skate.js` | Game of S.K.A.T.E. with Fig: model, turn rules, Fig's trick list and make chances, letters HUD, results, save |
| `crown.js` | The Concrete Crown: Marquee and the stage, unlock and objective, the three heats, the field's rolled scores, standings, rewards, the crown mesh Kip wears, save |
| `opening.js` | The opening: the timed, voiced intro (its lines, voice ids, Kip's poses and camera shots, Moxie's meteor and naming, Gilt's limo glimpse), the Opening Line gates, hints, the miss and finish rules, title card, Moe's call; save state in `missions.s.intro` (0, 0.5 on the line, 1 done) |
| `cine.js` | The cutscene player: timed lines on the dialogue box as subtitles, letterbox, reading-time or voice-length holds, Kip's cutscene poses, camera helpers (glide, framed close-ups), the sun following the shot, Skip |
| `voice.js` | Recorded lines: preloads `voice/<id>.mp3`, plays a line instead of the babble when its file exists, ducks the music, falls back quietly when it doesn't |
| `music/` | Recorded songs (`MUSIC.md`), named by track number; `build.py` lists them for the page in `list.json` and in `rebound.html` |
| `gilt.js` | Mister Gilt: his model, the gold limo, the work-order scene (Act 1) and the meeting at Grimlamp's wreck (Act 2); saves in `missions.s.giltCard` / `giltMet` |
| `sky.js` | Time of day: the sky shader (dusk and night blended by one number), the dusk and night lighting presets, the fade after Grimlamp, the drained-lamp brownouts, the skyline's night texture swap |
| `look.js` | The Look: edits three's shader chunks once so every material gets coloured sun shadows, drifting cloud shadows, a crisper light step, bounce light, haze in the sky's own colour, macro colour drift and (with `LK_WET`) puddles, or (with `LK_LEAF`) sway. Holds the shared uniforms and the tiling noise texture |
| `scenery.js` | Far land round each district (painted layers), the sea at the pier, instanced plants, what's in the air (pollen, petals, dust, embers, fireflies), and the tree, palm and wall-texture helpers the district builders use |
| `post.js` | The post pass. High: contact shade (half-size ambient occlusion from the depth), ink lines, sun shafts. High and Medium: bloom, the speed effect (edge stretch, speed lines), vignette, Neutral tone curve, grade. If the frame rate falls the depth effects go first, then the resolution |
| `locals.js` | Scrap City Locals: six resident models, their spots, story-aware gossip, per-district tape and gap tips, meeting bolts, save |
| `deliveries.js` | Rush Deliveries: Ladle's model and parcels, the nine jobs, drop beam, timer and HUD, multi-stop and soup rules, medals, bolts, pause panel, save |
| `runs.js` | Two-Minute Runs: the six spots, start, timer and HUD, buzzer grace, medals, bolts, spot goals, save |
| `trickbook.js` | Trick Book: the list of board tricks with device-aware how-tos, learning from the combo feed, the pause button count, save |
| `halfpipe.js` | The Big Half: walls, decks, roll-up ramps, deck rails, floodlights and sign |
| `neon.js` | The Neon Test Bench inside the Lightworks: filter wheel, coloured beam tracing, sliding mirror, tubes, LUX sign, save |
| `lightworks.js` | LUX Lightworks: the yard and factory, Flicker, beam tracing (gem, mirror, photocells), shutter, prize, save |
| `input.js` | Xbox pad (deadzones, curves, triggers, rumble, hot-plug) and touch input, device detection, KBM rejection, UI navigation events |
| `goals.js` · `map.js` | City Goals tracking and rewards; pause-menu city map |
| `qa/` | Automated QA bots (controller and touch only, see below) |
| `uinav.js` · `glyphs.js` | Controller menu navigation and focus; device-aware button glyphs and `{action}` text tokens |
| `combo.js` · `camera.js` · `audio.js` · `fx.js` · `hud.js` | Supporting systems |

## QA performed

The test bots follow the same rule as players: **no keyboard or mouse**. The physics bot drives a
simulated Xbox controller (an overridden `navigator.getGamepads`) and steps `game.step()` frame by frame.
UI flows press simulated pad buttons. Mobile flows send real touch events (Playwright touchscreen plus CDP
`Input.dispatchTouchEvent`) on emulated phones and tablets. Verified:
- Walk and jump heights, wall blocking, and the double jump.
- Ledge grab and climb (L1 of the tower).
- Board push, ollie and flips; combo banking; quarter-pipe vert air.
- Flat-bar and handrail grinds, wallrides in the alleys, and the canal roll-in.
- Rubber Boing and Super Boing (about 5.5 m); Heavy pound breaking the galleria slab; Scrapper stomp
  kills; Moxie carry and throw.
- Build-mode placement and the save round-trip.
- A randomized input fuzz run across 8 locations, with no exceptions, NaNs or fall-throughs.
- Pad-driven UI flow (title → New Game → dialogue → play → pause → City Map → back) at 1366×768,
  1920×1080, 2560×1440 and 3440×1440, with rumble calls recorded and screenshots of each screen.
- Touch-driven flow on iPhone 13, iPhone SE and iPad Pro 11, held upright and sideways: menu, settings,
  dialogue, thumb stick movement, jump, pause, map, goals, resume. No controller glyphs appear on touch.
- Keyboard events don't move Kip and raise the banner. Mouse clicks on menus do nothing and raise the
  banner. Desktop with no pad shows the controller gate.

### Skating look and feel (latest round)

- **Push (reworked):** Kip pushes with the back foot, as regular skaters do. The old push kicked the
  front foot and never reached the ground: the foot stayed at board height and just shuffled. Now the
  hips and shoulders turn toward travel, the front knee bends and the head looks ahead; the back foot
  steps down beside the front truck, slides back along the ground and swings forward for the next stroke.
  Leg IK (two-bone, in `character.js`) keeps the pushing foot on the ground during contact (within about
  a centimetre in the bot measurement) and pins the front foot to the board. Whole strokes: one that starts finishes, so
  cruising at top speed (where pushing flickers on and off every frame) no longer twitches the leg.
  Stroke length follows speed so the planted foot slips less. Speed and handling are unchanged: the
  stroke is only the look. Later round: the body turns about 66° toward travel (was 46°) and both feet
  twist to point down the board. The stroke runs 35 cm out from the centre line, so a 10 cm half-width
  shoe clears the 18 cm half-width deck. Stepping off moves out first and down after.
- **Feet on the board:** the shoe's sole is 12 cm below Kip's ankle, but the skate poses put the ankle at
  deck height. On the board Kip now stands 12 cm taller. The lift eases in and out, sharing a 1.5 m/s
  limit with the ride height so mounting never jumps. The stand-up is offset along the board's up
  direction, so the two stay together on ramps and walls. After the board is placed each frame, leg IK
  plants both ankles on its real deck, tilted or not, with the soles levelled to it. This applies on the
  ground, in manuals, grinds, lip tricks, wallrides, plain airs and grabs, and the same solve runs the
  push stroke out to the ground and back. Releases never let go in one frame:
  - Flips, specials, bails and morphs fade out of the last planted pose.
  - Planting again blends in alongside that fade.
  - The knee's 14°-a-frame limit carries over between them.
- **Grabs:** arm IK (the same two-bone solver as the legs) puts the grabbing hand on its spot on the
  deck while the planted feet stay on the board, which eases up 10 cm during a grab. Kip's hips sink
  30 cm (24 cm for nose and tail grabs, so the front arm isn't folded flat) so the hand can reach. In
  the bot the hand lands within 2–6 cm of its spot. Three things the frame-by-frame check caught:
  - The elbow could flip between two equally good bends from one frame to the next.
  - It snapped up to 38° in a frame when the board first came within reach.
  - Bailing out of a grab let go in one frame (a 69° elbow jump).

  So the elbow keeps last frame's bend when two fit, moves at most about 14° a frame, and on a bail the
  limbs fade out of their last grabbed pose instead of reaching for a board that has flown off.
- **Ollie:** the tail snaps down and the nose lifts on the pop, Kip's back leg straightens and the front
  knee tucks, then the front foot levels the board. Landings sink into the knees in proportion to the
  drop. Manuals pivot on the tail or nose instead of sinking through the ground.
- **Stance:** Kip's arms hang loose and sway while cruising, come up as he crouches, and swing into
  carves while his upper body leans into the turn.
- **Board:** the deck is longer with a stronger kick, and the wheels are bigger and spin with speed.
- **Camera:** on the board it sits closer and lower so the rider and deck read on screen, and speed
  comes from the FOV kick.
- **New moves:** revert (B right after a quarter-pipe landing), stepping off a manual (press manual
  again), and three HYPE specials.
- **Replay & photo mode** for watching the line back.

### Polish from the QA bots (earlier round)

- **Animation:** Kip no longer holds the T-pose until he first moves. Crossfades advance linearly and blend
  with an ease, so no single frame snaps. A wall stop no longer snaps the run stride because the
  animation speed is smoothed. The board push-kick blends in by weight instead of switching on, and bails
  blend in and recover more softly. Finger outlines turn off beyond close-up range, and the eased grind
  snap hides the lock-on jump.
- **Collision:** falling with Kip's centre already over a solid's top, just under its lip, now settles
  him on top instead of shoving him a metre sideways.
- **Grinds:** with several rails in reach, the one Kip is heading or steering toward wins, and rails
  running along the line of travel beat ones crossing it.
- **Balance:** the combo multiplier now rewards variety, as intended, instead of repeats, and mid-air
  shapeshifting scores once per jump.
- **Tower:** the balance beam past the wrecking ball is wider (1.4 m), so on touch it's a timing
  challenge rather than a precision walk.
- **Performance:** static parts of the character rig, enemies, NPCs, the robot mascot and junk piles are
  merged per material, and outline materials are shared so outlines merge too.

### QA suite (`qa/`)

`qa/run-all.sh` serves the game and runs every bot. It needs Node and Playwright with Chromium.
The bots never use keyboard or mouse. Results from this build:

| Bot | Checks | Result |
| --- | --- | --- |
| `env-floating.js` | Every built part touches something (no mid-air geometry) | 0 floating (found and fixed cornice strips 0.35 m off the facades and galleria railing posts over the atrium) |
| `env-solids.js` | Invisible colliders, z-fighting tops, collectibles inside solids or out of reach | 0 issues (fixed a canal bolt buried in the bridge abutment and a tower bolt hanging under a platform lip; the check now counts a platform beside a bolt as reachable) |
| `camera.js` | Camera at 8 headings on a 8 m grid over the whole map: camera inside a solid | 1 / 8,712 (was 21: tight to walls the camera now rises over the shoulder and looks past Kip) |
| `bots/story.txt` | The whole slice, intro to finale, with the pad: talk to Moe, scrap the Clank gang (spin the Scrappers, double-jump stomp the Bulwark), return the Golden Doorbell, climb the tower (Super Boings up the girders, the lift, the beam past the wrecking ball, pillar jumps), the crate-and-plate puzzle in Heavy, the slab slam, the basement recovery, building the Half-Pipe, then Cal's Canal Session. Travel between beats is a short teleport; every beat is played with stick and buttons. | Every beat passes, usually with the tower climbed on the first attempt. Found and fixed a combo exploit: shapeshifting through every form in one jump stacked the multiplier, so one 5-second line banked about 35,000 against Cal's 15,000 goal. A perfect bot line now banks about 7,000–10,000. |
| `desktop-gate.js` | Desktop + Xbox start-up: the gate without a controller, the first press only waking the pad, New Game's reload asking for "any button" with the world frozen, and the waking press not leaking into the game. Also New Game when the page reload is ignored (some embedded viewers and in-app browsers): the game starts in place after 4 s instead of sitting on the title. | All 7 checks pass. Found that after New Game a player holding a controller was told to "Grab a controller" while the intro ran behind the gate, and that the waking press also made Kip jump. Both are fixed. |
| `bots/gaps.txt` | Rides real pad approaches for ten jump gaps (stairs, bridge, plunge, drain kicker, funbox, funbox to deck, deck drop, two rooftop alleys, mezzanine) and checks the rail-transfer pairing: matching rails count, the same rail or name matches far apart don't. | All pass. Tuning from the bot: landing on the canal's bank slope now counts as a Canal Plunge (it's the skilful landing), and a held ollie off the funbox kicker reaches the park deck, so that became its own gap, Funbox to Deck. |
| `bots/pool.txt` | The Deep End: drop in from the deck without bailing, vert air off a wall and back into the bowl, the Spine Transfer and Diving Board gaps by real rides, a coping grind, all four corners carved without sticking, climbing out on foot, and the objective tracker pointing at the pool until its three gaps are found. | All pass. Fixes from the bot: the walls became true quarter circles (vertical at the coping) so they launch like the canal; the diving board's concrete base was a wall at the foot of its run-up, so it became one smooth ramp onto the plank. |
| `bots/school.txt` | Skate School from a fresh start with the pad only: the on-foot hint, D-pad up to board, then push, ollie, flip, grab, grind on the flat bar, a balanced manual and a banked 1,000+ link line, in order; the payout; the card hiding in dialogue, timed runs and when switched off; old saves skipping it. | All pass. Layout fix from screenshots: the card moved below the score and toast area so toasts never cover its title, and into the safe area on TV. |
| `bots/sessions.txt` | Rival sessions: the rivals stand on the ground, Y then A starts each run with the right HUD label, a timeout ends it cleanly, every S-C-R-A-P letter is grabbed by a real ride (grinds, ollies, quarter-pipe air, deck), rolling underneath does not grab the bar letters, the gap run counts distinct gaps only, small banks don't clear the clinic but a combo alive at the buzzer can, and City Goals lists the three it beats out of four. | All pass. Tuning from the bot: the funbox letter sat low enough to grab by just rolling over the box, so it moved up to need an ollie. |
| `bots/replay.txt` | Records a special-trick combo, opens Replay from the pause menu, checks Kip moves in playback, cycles the four camera shots, pauses into photo mode and orbits the frozen frame, hides the UI, exits with B, and checks the live pose and play state come back. The pad and touch UI flows also open Replay from the pause menu and screenshot it. | All 8 checks pass. Found that the A press which opened the replay also paused it; the replay now clears input on entry. |
| `bots/specials.txt` | Skate feel: the deck's nose lifts on the ollie pop and levels out, B after a vert landing scores a Revert, a 3-jump line partly fills HYPE, and each of the three specials fires from vert air with X+Y and lands clean. A special fired late in a flat ollie bails, and without a full meter X+Y is just a flip. | All 9 checks pass. The touch flow also checks that the SPECIAL button appears in every layout and fires a special that lands. |
| `bots/combo-goals.txt` | Board lines down the dry canal: 3, 5 and 7 jumps, each with a different flip (stick direction), a mid-air shapeshift and a manual or nose manual linking to the next, then a press of LT to step off and bank. | 3 jumps bank about 16k, 5 jumps about 33k, 7 jumps about 44k, so the 2.5k / 10k / 25k City Goals are all reachable with taught moves and there's no runaway. Found a trap: the only ways out of a manual were jumping, stopping or bailing, so a long combo couldn't be banked on purpose. Pressing manual again now steps off cleanly. |
| `bots/grind-entry.txt` | Board approach at 26° from both sides of every rail, ollie + hold grind (pipes spanning an alley are approached along their line) | 74 / 74 (was 53, then 66). Rail choice now weighs heading and stick, not just distance. Seven catches are of a different rail lying across the approach line first (fence before the canal lip, funbox rail before its ledge), which the bot accepts as fair. |
| `bots/roof-pipes.txt` | Roof-to-roof steam pipe lines | 4 / 4 |
| `bots/vert-air.txt` | Canal quarter at 10, 16 and 24 m/s | Vert air lands back in the canal (it used to drift out onto the street) |
| `bots/morph-momentum.txt` | Board → rubber → heavy → board in one jump | Speed kept through every swap; one continuous combo |
| `bots/clip-fuzz.txt` | 80 random runs × 150 frames of random buttons at 8–26 m/s per seed | 0 clips, NaNs or fall-throughs over 36,000 frames (fixed fast entries tunnelling through quarter pipes) |
| `bots/playground-shop.txt` | Buying, being short of bolts, wallriding the wall, grinding the Monument, save | Pass |
| `bots/anim-pops.txt` | 18 scripted transitions (run/stop, jumps, spin, slide, board push, flips, grabs, morphs, grind on/off, bail): largest bone change per frame, snaps (a frame > 3× its neighbours) and visual root jumps | 1 minor snap left (30° arm swing on the double-jump flip, intended). Max root jump 0.19 m (grind snap, eased). Was 4 snaps, 51° bail and a 0.9 m teleport. |
| `bots/sticky.txt` | Sticky form with the pad: locked until unlocked; D-pad down on foot toggles it; climbs the 18 m warehouse and takes the roof tape; goo runs out and slides back down, refills on the ground; swings and flings across the canal gantry hooks; swings out over the Galleria atrium; sticks to the bridge underside, crawls, and hands over to a wall; Goo Leap; switching form on a wall drops onto the board; the city edge isn't sticky | 19 checks pass. Found and fixed while building it: Kip's hang pose raised his arms with the wrong channel, so his hands stopped at 0.94 m. That also affected the ledge hang. Atrium hooks were moved 1 m in and 1 m up so swings reach them and clear the floor. |
| `bots/crystal.txt` | Crystal and LUX Lightworks with the pad: RB cycle skips Crystal while locked; Y talks to Flicker and the dialogue unlocks it; RB reaches it and the ball turns faceted; holding A glides from 14 m and lands whole, and scores; the same drop without gliding shatters; riding into the beam bends it and lights the first photocell; LT stands still and turns finely; four mirror turns light the second; aiming through the slot lights the third; the shutter rises; walking in collects the gantry; a placed gantry adds two hooks Sticky swings from, and removing it takes them away; progress survives save and load | 23 checks pass. Found and fixed while building it: the slot was 0.7 m and the true line to the far photocell clipped its edge, so it is now 1 m and centred on that line; a glide from a standing drop scored nothing because it only fed an already-running combo; the factory floor z-fought a street decal. |
| `bots/boss.txt` | Grimlamp with the pad: asleep until the Lightworks runs, then the objective points at it and walking in wakes it; the camera pulls back; stepping out from under a stomp and jumping the shockwave takes no damage, standing still does; a ground pound clangs, two meteor slams on the stuck foot crack both feet and it kneels; Sticky climbs its back and Y yanks the fuse; Crystal facing the eye reflects the beam into three overloads; it falls apart, its colliders go, the Lamp Arch is awarded, places and grinds; the camera settles; the objective moves on; leaving mid-fight resets it; a save past the fuse resumes at round 3; an unclimbed kneel ends after 15 s | 25 checks, all passing on 7 runs in a row of the final bot (the stomp timing is partly random, so it was run repeatedly). Found and fixed while building it: Grimlamp turned to face Kip so its feet kept stepping and were rarely planted long enough to slam, so a stomped foot now sticks for 2.5 s; its second stomp used the already-cracked foot and gave no opening; the camera framed only its feet up close, so it pulls back and looks up near the boss. The bot itself takes spare hearts after the damage checks, so a stray hit doesn't reset the fight it is checking. |
| `bots/docks.txt` | The Container Docks with the pad: the board rides up the loading ramp and tilted container onto the two-high stack, ollies the 5 m Container Gap (logged), grinds a Container Edge, takes the Stack Dive (logged); Sticky climbs the tower for the eighth tape; a Sticky swing from the crane hook follows the moving crane and completes its City Goal; the rolling crane legs push Kip aside, never through him; the tracker points at the docks once the Deep End is done | 11 checks pass. Built and checked with screenshots: the first container colours came out muddy (the metal texture darkened them), so they use a light ribbed texture now; the map's Lightworks label was moved because Flicker's name covered it. |
| `bots/deliveries.txt` | Rush Deliveries end to end: Ladle stands at the diner with a "Talk to Ladle" prompt; the first talk explains and starts Poolside Fries with the parcel on Kip, the beam at the drop, the tracker and the HUD clock; rivals wait; a quick drop pays gold (80 bolts) and saves the best; parcel, beam and timer are put away; Ladle offers the next job; a bronze redo pays nothing; the pause panel lists nine jobs and starts the Double Order at the diner; both stops deliver; hot soup fails on a bail; late food isn't paid and 20 s late fails; every drop sits on a floor; gold never needs more than 4.5 m/s as the crow flies; Kip climbs a real drainpipe to the Roof Picnic and walks to the drop; save and Records. | 27 checks pass. The pause menu (now twelve items) was checked by eye at 1920×1080, 375×667 and 667×375. Found: two Shop Row drainpipes have street furniture in front of them that pushes Kip aside, so the Roof Picnic moved to the roof with a clear pipe. Ladle and the parcel stack cost the plaza view 23 draw calls (655 → 678) and about 4k triangles (still under the 330k budget). |
| `bots/runs.txt` | Two-Minute Runs: the panel lists six spots and the medal scores; picking the skatepark starts Kip there on the board with the clock and HUD; a banked flip counts; Dot asks you to finish the run first; a combo rolling at the buzzer holds the end until it banks; silver pays bronze + silver once and saves the best; a worse run pays nothing and keeps the best; gold completes the City Goal; the panel and the save show it; all six starts roll away without a bail. The TV pad flow opens the panel and starts a run with A. | 13 checks pass. Found: the first canal start faced the fence (moved to the gap by the bridge), and the skatepark start put Kip on Dot's talk prompt (moved). The eleven-item pause menu ran off a 1080p TV and an iPhone SE, so it is two columns everywhere, and tighter on short landscape phones. |
| `bots/spotgoals.txt` | Spot goals: two listed per spot in the Runs panel; a gap outside a run counts for nothing; Canal Plunge + Drain Kicker in one run clears and pays; the wrong rail, and two short grinds, don't clear a 3 s grind goal, and one unbroken grind does; the HUD shows goals 2/2; the docks combo goal needs both gaps in the same combo; 1.7 m over the Big Half coping isn't enough, 2.1 m is; two lips on the same wall don't clear the both-walls goal, a lip on the other wall does; repeat clears pay nothing; the panel ticks cleared goals; they're in the save; all twelve completes the City Goal. | 17 checks pass. Most checks set the player's state directly (rail, height, lip), so they test the goal logic, not the riding. The riding was checked separately: rail lengths against the slowest grind speed, and a Sprint line from the Big Half run start (2.5 m over the coping). |
| `bots/skate.txt` | Game of S.K.A.T.E. with real pad tricks on the plaza: Fig stands on the ground; talking explains and starts it; Fig sets a Kickflip and the HUD says match it; a plain ollie is practice; a kickflip matches; a shove-it on Fig's heelflip is a letter; Fig bailing a set gives you the set; a trick already done can't be set; your varial set makes Fig take a letter and you keep setting; a bailed set passes the turn; two tries on the last letter, then game over; a win pays 100 + the City Goal, a rematch 15; skating away calls it off; runs and rivals wait; Records and the save; after a bail mid-double-flip the next flip is a plain Kickflip. | 24 checks pass. Fig's dice are fixed in the bot. A separate play-through with real dice and a bot that only knows five flips ended all three games in 68 to 108 s (Fig won all three; the bot can't spin). Found: the first spot for Fig was at the foot of a skatepark quarter pipe, so Fig moved onto open plaza; and the "Double Kickflip after a bail" bug above. |
| `bots/skate-clip.txt` | Feet on the board, measured on the meshes: the lowest point of each shoe against the drawn deck top, every frame, while cruising (slow and fast), pushing, carving, in manuals and nose manuals, ollies, a grind, up the canal bank and the quarter pipe; the pushing or braking foot is skipped while it should be on the ground. Also: the wheels on flat ground, and no body jump stepping on and off. | 13 checks pass. Before the fix the soles sat 10–27 cm inside the deck. Fixing it turned up more: a frame where ending a manual dropped the board 10 cm ahead of its tilt; push and planting fighting over the back leg (40–90° foot turns in a frame in anim-pops); and a 12 cm grab lift the feet couldn't follow. anim-pops is back to only its one intended snap. |
| `bots/hover.txt` | The hover deck: locked in Style before a S.K.A.T.E. win (the button says how to unlock it) and can't be picked; beating Fig unlocks it with a toast; picking it hides the trucks and shows the pads; a light pool on the ground under the board that fades in the air; the hover hum exists; the soles stay on the deck through the bob; handling is unchanged (3 s of pushing reaches the same speed on hover and wheels); the choice is in the save, and a save without the win loads wheels. | 14 checks pass. The first version of the unlock toast used a real-time timer and never showed in a bot run; it now comes from the win dialog. |
| `bots/assist.txt` | Assist settings: the three controls are in Settings under their heading; the push toggle latches on with a tap of RT and keeps Kip pushing with nothing held, a second tap or a pause turns it off, and with the option off RT works only while held; through the real frame loop with a fake clock, a 0.5 s fall at 70% covers 50% of the distance (0.7² = 49%) while play time still counts 0.50 s; shake at 0 reaches the camera as 0; all three are saved. | 13 checks pass. The Settings panel was also checked by eye at 1920×1080 and on a phone in portrait. While writing it, found that the README said the triggers were analog for manual and push; they only work as buttons, and the README now says so. |
| `bots/scenes.txt` | Every Act 1 and 2 scene three ways: watched, mashed through with A, and skipped mid-transformation. Each must move the story on, teach the form, and leave Moxie, the sky, the coins and Kip as they should be. Then saves broken mid-scene, which loading must repair. | 33 checks pass. Found: Moxie could stay Heavy after her scene, and mashing A skipped the change itself; both fixed. |
| `bots/act3-gild.txt` | The Gilding: the trigger on the plaza, each kind of thing knocked off, districts coming back, save and load halfway, the limo, picking SIGN on the pad, the fake ending, all four back, the ceremony and the start of the chase. | 21 checks pass. |
| `bots/act3-chase.txt` | Kip alone, played on the pad from the stage to the last ring: up the pipe, four roofs, the road. | Passes in 24 s of the 70 allowed. A miss restarts it with more time. |
| `bots/act3-rally.txt` | Nana's scene, the mended board, all five favours, the gate, arriving in the Ironworks, save and load with no Moxie. | 22 checks pass. |
| `bots/act3-works.txt` | Molten slag, the conveyor and catwalk on foot, the valves, all of Clanky, the ending, credits and free roam. | All checks pass. Found: his arm couldn't be caught from the ground, so pressing grind near the knuckles now hooks on. |
| `bots/act3-dev.txt` | Every chapter button in the Dev Menu, one after another. | 13 checks pass. |
| `bots/crown.txt` | The Concrete Crown end to end: Marquee is on the plaza; locked, talking names what's missing and the tracker stays away; open, the tracker points at Marquee and talking ends on "Enter the Crown!"; heat 1 starts at the Plaza Skatepark on the board with the contest HUD; with a neutral roll the field posts its base scores; real kickflips bank into the heat; Two-Minute Runs and Fig refuse mid-contest; a combo rolling at the buzzer gets time to land; the standings list all eight skaters; heats 2 and 3 start at the Dry Canal and The Big Half; a win pays 150 bolts, crowns Kip, saves and frees the tracker; 200 rolls stay within ±12%; Style's crown on/off and Records; a zero-point rematch finishes 8th and keeps the title; loading a save with the win puts the crown back on. | 30 checks pass. The HUD and standings were checked by eye at 1920×1080 and on a phone in portrait. Found while writing it: the stage and sign turned to face Kip along with Marquee (NPCs face the player), and the sign text was clipped at the edges; both are fixed. Marquee first cost the plaza 50 draw calls (481 → 531 in perf-budget); baking his body, stage and moving parts brought that to 28 (509). |
| `bots/locals.txt` | Locals: six stand in the city, on the ground; the prompt names them; a first talk introduces them, gossips and tips the nearest tape you haven't found, and pays 10 bolts once; tips move to the next tape, then to gaps, then "nothing left"; after Grimlamp the newest gossip comes first and the next talk moves on; all five others give hello, gossip and a tip; Records shows 6/6; the save keeps who you've met; every tip points at a real tape or gap and every gossip condition runs. | 22 checks pass. Each local was checked by eye in place. That turned up Nana's shawl sticking out sideways like a tongue, and Shelly first standing next to Penny in the Galleria; both fixed. Plaza draw calls 509 → 522. |
| `bots/look.txt` | The Look: six districts have six skies, only the one you're in is drawn, the map snaps and a tunnel blends, shadows are a tint, the sea stops short of Coyote Dam, no plant stands on or under anything, ink and contact shade show and can be dropped, the speed effect follows speed and the Screen shake setting, night is dark, Moxie's pupils stand proud of the whites, the combo stickers read the same words, forms you haven't found stay off screen, coins show in every district. | 19 checks |
| `bots/graphics.txt` | The post pass: on at High; its targets match the canvas and follow a resize; the scene target is multisampled half-float; a frame draws with no WebGL error; a plaza lamp's bulb is bright and has a halo with the pass on that it lacks with it off; the corners are darker than the centre; the shop facades carry a glow map for lit windows; neon and lamp materials are brighter than white; with the pass off the frame still draws; pause and play frames draw through it. | 13 checks pass. On the test machine's software renderer at 1280×720 a plaza frame went from 6.4 ms straight to the canvas to 10.3 ms through the pass. Checked by eye in nine spots, with the pass on and off. The first sky came out washed white around the sun after tone mapping, so the sun glow was made narrower and more orange. |
| `bots/controls.txt` | Skater controls: they're the default (settings migrated once); holding A on the board crouches without popping; a tap pops 1.49 m and a half-second hold 2.35 m; a quick flick up-down starts a manual and down-up a nose manual; pushing forward then braking does not; LB spins 180 in the air and Moxie stays a board; RT right after a vert landing reverts; the help card and Skate School explain hold-and-let-go; B grabs; the Opening Line skates with hold-and-let-go and Y to grind; Standard still ollies on the press. | 16 checks pass. The test harness keeps every older bot on Standard, so their timing still means what it did. Found while building it: the flick first fired whenever a player pushed forward and then braked, so a flick now has to start fresh (the stick enters the first direction and reverses within 0.35 s), and a flick remembered from earlier no longer swallows the next one. |
| `bots/rooftops.txt` | Rooftops: the Roof Park quarter pipe launches Kip 2.7 m at sprint speed and he lands back on the roof; the roof rail and B2's back parapet grind; the world builds; nothing solid sits on the Opening Line's corridor. | 6 checks pass. The first quarter pipe was too shallow at the top and flung Kip over the lip and off the building; the second was too tall to climb at board speed (gravity here is about 26 m/s²); the one in the game is a 1.3 m vert quarter. The new skylight first blocked a steam-pipe route in `roof-pipes.txt`; moved. Each roof checked by eye. |
| `bots/jump-climb.txt` | The big jump and climbing with the pad: a tapped jump is a short hop and a held one more than twice as high; 12 drainpipes exist; pushing into one grabs it, stick up climbs, jump kicks off, and climbing to the top pulls Kip onto the roof; the controls panel shows the pipe, foot and board controls with pad glyphs; Settings turns it off and a flash shows it anyway. | 10 checks pass. The first pipe test never grabbed: the grab worked, but the normal ground step ran straight after and put Kip back on his feet, so climbing now skips it. A pipe beside the plaza terrace is half buried in it, so the bot climbs the clear one at the east end of the shop row. |
| `bots/detail.txt` | The detail pass: both car bodies build all nine parts within 1.5k–3.5k triangles; Kip can stand on a hatchback's long roof right at the back; the shop row's sills sit exactly under the painted windows (0 of 396 sill vertices off the grid); signs have framed bodies and lit ones neon tubes (7 colours); trim stays out of the shadow map; the van's four wheels turn; the plaza frame stays under 330k triangles. | 8 checks pass. The first cut doubled the plaza's triangles (229k → 477k) because every bolt, sill and hubcap was also drawn into the shadow map. Fewer wheel segments, plain boxes on far walls and no shadows for small trim brought it to about 310k. The hatchback's roof first had no collider at the back, so the cabin collider now follows the body style. Checking by eye also found a skyline tower standing inside the south-east corner of town; it's moved out. |
| `bots/moves.txt` | The street moves with the pad. Caveman: hop off mid-combo starts the run meter, getting back on adds Caveman, and letting the meter run out banks. Post spins: landing on a bollard with grind perches and scores, jump pops off and lands, and no balancing spins Kip off. Skitch: the van drives, the prompt shows behind it, grab tows Kip more than 8 m, letting go slingshots faster than the van, and the van stops for Kip in the road. Focus: R3 with HYPE halves time, burns the meter and switches off, and does nothing without HYPE. | 18 checks pass. The van-stop check first failed because it put Kip in the road while the van was turning round at the end of its route; the check now waits for it to drive. |
| `bots/lore.txt` | City Stories: seventeen stories, none read; Kip can stand at every one (two are on roofs) and the Read prompt names it there; the grab button opens it as narration; the first read pays 5 bolts and a "City Story 1/12" toast, a second read pays nothing; its spark goes; all twelve save, load and show in Records; no reading spot sits on a pickup or a street prop. | 12 checks pass. The first Read press used the Skater layout's grab button while the bots run the Standard layout; the bot now presses whichever is grab. Checked each one by eye: the Founding Stone's title and the Moxie Cola slogan were clipped (the text now shrinks to fit), the Crown poster sat over a lit window (now on its own plywood board), Cal's rules were inside an AC unit and Kip's list overlapped the Crown flyer; all moved. |
| `bots/ambient.txt` | Ambient life: 56 pigeons in ten flocks start on the ground (the rooftop ones on their roofs); a slow walk past at 7 m leaves a flock be; riding through sends it 2 m+ up; it settles back on the same spot once Kip has gone; steam puffs rise near the camera; newspaper drifts downwind and a sheet ridden through kicks up; two neon signs stutter; the whole layer costs under 0.5 ms a frame. | 10 checks pass. The first newspaper sheets were too small and too few to see on the main road; made bigger and more numerous, and the steam a little thicker, after checking by eye. |
| `bots/streets.txt` | Streets: the new street props are there; none stands within reach of the 192 pickups, locals, tapes, crates, goals and run or session starts; none is in the boss lot, the LUX yard, the docks, the Big Half or the canal; a parked car's roof (1.64 m) and hood (1.02 m) hold Kip; the road barrier, bus bench, Lot 9 kerb and bleacher grind; the diner's crates (1.1 and 2.4 m) reach its 4.5 m roof. | 7 checks pass. The first lamp arms and power-pole crossbars faced the wrong way, and one lamp stood on the painted guide to the Playground; all fixed. Every street checked by eye from street level. |
| `bots/opening.txt` | The opening with the pad: a new game opens on a letterboxed, subtitled, timed intro with the HUD hidden, a narrator caption and a Skip intro button; Kip is asleep on the roof and Moxie hasn't arrived; every spoken line has its own voice id and the script stays under 130 words; the narration plays through by itself and its shots visit the city, the Crown stage, Grimlamp, Gilt's limo and Kip's roof; A moves a line on early; Moxie falls and lands by Kip, who jumps awake with his mouth moving; the close-up faces Kip; Moxie becomes the board on its line; the last line starts the Opening Line, the letterbox goes, the camera returns, the objective and first gate show; the last line fades to black and back up on the skatepark deck; the line saves and resumes from a load; the pad skates all 5 gates (drop in, funbox, quarter air with a kickflip, funbox ledge grind, out), never bails; the title card plays, 15 bolts paid, Nana calls; Start skips the intro; off the line points back at the park; a respawn restarts the line; rolling out to the plaza finishes it; a finished save never replays it. | 37 checks pass. Every shot was checked by eye: the first conversation shots were over Kip's shoulder (the back of his head), and the limo's first spot put the camera inside a wall; both fixed. |
| `bots/gilt.txt` | Mister Gilt and the cutscene player: grabbing the doorbell plays the work-order scene (timed, letterboxed); a stand-in recording plays instead of the babble, sets the line's length and ducks the music; Kip holds up the gold card and it shows on screen; enemies hold still and nothing hurts Kip; lines with no file babble and hold for reading time; the scene ends cleanly and says to take the doorbell to Moe; saved, never twice; nothing hurts Kip mid-conversation; snuffing Grimlamp plays its lines, then the meeting: the plate, the limo drives up, Gilt rises from the sunroof facing Kip, talks under his own name, drives off; control back, saved; the Lamp Arch is still announced; the Act Three card shows once; Nana gossips about Gilt; no WebGL errors; Start skips a scene and puts everything away. | 27 checks pass. Found Kip invisible through whole scenes: an enemy hit him during the Grimlamp dialogue and his hit-flicker froze while he was locked. Fixed (see Status). |
| `bots/cine-clip.txt` | Cutscene clipping: plays the opening, the work order at the doorbell's spot and five awkward ones (against the shop row, in the alley, by the diner, by the Crown stage, on Rust Avenue, each from a random camera angle) and the Gilt meeting; every frame, the camera must not be inside a solid or under the floor, and Kip and Moxie must stand clear of solids. | 9 checks pass (about 9,000 frames). |
| `bots/story-path.txt` | The story's spine: sets each story state in turn (plaza, Moe, doorbell, tower, Galleria, Lightworks, Grimlamp, after Gilt) and checks the tracker's text, the act number, each act card showing once, Grimlamp not being optional, and an old save seeing only its current act. | 15 checks pass. Found the Lightworks marked "Optional" although Grimlamp needs it; fixed. |
| `bots/spots.txt` | Hidden spots, every route played with the pad: a board rides the on-ramp to the Overpass deck, and an ollie off the broken edge lands the Overpass Gap on the stub; the DIY spot is found underneath; the Lockup door is shut, its drainpipe climbs to the roof, a Heavy pound smashes the skylight, and landing inside finds the spot and opens the door; held Rubber bounces clear the water tower's catwalk, and its railing grinds a full lap (City Goal); crates reach the first billboard catwalk, a jump grabs the ladder to the second, Sticky Moxie swings from the goo hook and flings onto the top; a Crystal glide reaches the Perch; all six spots, the skylight and the door survive a save and reload. | 18 checks pass. First runs found the billboards standing on the half-court (moved 3 m east), the Lockup standing on the pigeon bot's ride path (made 2 m narrower), the Perch inside big-jump range (moved out to 18 m), a sign facing away from the riders and a catwalk ring too narrow to land on (widened). |
| `bots/areas.txt` | New areas played with the pad: platform and track rails grind; pallets up onto the flatcar; a drop into the gondola; a boxcar ladder; Boxcar Hop and Last Stop; Engine No. 9; humps keep a board's speed; a speaker post spin; a wallride on the screen base; crate → scaffold → ladder to The Big Screen and Feature Presentation off it; the plank up the roofs, Rooftop Plunge, Warehouse Hop and Top of the World |
| `bots/letters.txt` | C-O-M-B-O letters: 4 sets and 20 letters out; each set spelled by riding its line (canal fence grind, platform edge grind, over the drive-in rows, up the roof plank) and paid; City Goals shows 4/4; a half-done set times out and its letters come back; a finished set survives a save and reload |
| `bots/firstday.txt` | The First Day with the pad: Nana calls after the line and Skate School waits; the grab button starts her tour (five lines, every one voiced, the camera visits the Galleria and the junkyard); the fountain rim grind, a 1,000-point combo skated for real in the park (a small one doesn't count) and the bolt trail each move it on; Moe shouts at the end; it saves mid-day, pays bolts, and old saves skip it |
| `bots/hoops.txt` | Park hoops with the pad, plus the game card and contests. The card checks: it opens with four games; the stick picks a game and the ball; Moxie hops into Kip's hands at ball size and flies as the shot. The contests: seven greens go Around the World; 25 rack shots score 30 with Moxie as every money ball and used balls rolling off; five dunks are judged; leaving gives Moxie back at full size. Open play: Kip walks to the ball and grab starts the run. Dribbling bounces the ball and moves Kip. A jumper let go at the top is green and drops. Very early releases miss. A tap is a pump fake. A sideways move swaps hands and the move families cycle. A step-back leads into the step-back jumper. Driving at the rim with X dunks: Kip hangs on the rim and the ball goes through. The next dunk uses a different package. A close, slow X is a layup. Kip picks up a loose ball and celebrates. Leaving puts the ball back and Kip runs normally. The pole is solid on the board. The skill stick: flicks give the side, step-back and spin families, and a half circle spins. Pull down and hold is a green jumper. Push up gives the floater, the hop into the jumper, and the gather when the stick is let go. On the run it gives a basic dunk; a flick in the air makes it a windmill and holding hangs on the rim. LT and push up is the alley-oop. The right stick doesn't turn the camera. | 53 checks pass. Court, poses and HUD checked by eye on TV, phone landscape and phone portrait. |
| `bots/newtricks.txt` | The newer board tricks with the pad: each stick diagonal pulls its flip (360 Flip, Impossible, Laser Flip, Inward Heelflip), the board turns all the way round and Kip lands clean; a straight stick still gives the old five; holding a grab half a second adds a Tweak and arches Kip, letting go untweaks; grinding with a diagonal gives a Feeble or an Overcrook and no stick a 50-50. | 11 checks pass. Poses checked by eye. |
| `bots/poles.txt` | Poles: the plaza lamp, a street sign, the Rivet Rd sign and the Lot 9 mast stop Kip on the board and on foot, and a glancing pass slides by. | 10 checks pass. `qa/env-poles.js` lists any upright thin part still without a collider. |
| `bots/townsfolk.txt` | Townsfolk and the plaza furniture: 35 people, no route or spot through anything solid; walkers walk; heads turn; riding at someone makes them hop aside and drift back; a big combo makes people nearby cheer (nobody when nobody's near); stall counter, planter, granite ledge, manual pad, picnic table and bench grind; the phone booth's roof holds; 5 instanced meshes, culled with distance |
| `bots/places.txt` | Places: every zone resolves to its own place; riding in shows the card with its line; straight back shows nothing, later just the name; quiet during a dialogue and the Opening Line; all of them pay the bonus; saves, City Goals, Records |
| `bots/transfers.txt` | The feel, with the pad: RT off the Deep End spine lands in the far face as a Spine Transfer, without RT it's plain air; without RT the vert lock brings Kip back into the pool wall, with RT he lands on the deck as a Transfer; RT over the pool wall from the deck is an Acid Drop, still rolling; cruise speed reaches the 3.2 m wall's coping; square, 30°, 55° and 80° landings give Perfect, Clean, Sloppy (slower, combo kept) and a bail; HYPE lights up, burns for 25 s, specials while lit are free, a bail puts it out; a 0.37 s charge is a full ollie; the grind clock is harder on the same rail and starts at zero in a new combo | 17 checks pass. Found from it: the spine's two halves had solid backs and stopped Kip dead on top; a flat-ground ollie could count as leaving a ramp from a stale ramp; and the pool bot found Kip drifting over the corners onto the deck and an ollie off the spine flying the whole pool, because air drift added speed. |
| `bots/travel.txt` | Fast travel with the pad: a fresh game lists only the place Kip is in; places found by riding there are added; the right stick pans the map while the list keeps the focus; D-pad to The Deep End and A puts Kip there with play resumed and the checkpoint moved; the playtest setting lists all 22; all 22 arrival points land Kip on open ground in the right place, and he stays put; mid-run the list says to finish first and travel is refused | 7 checks pass. Found from it: the first Skatepark point was on a 0.7 m raised surface, and the map's right-stick pan read the camera's per-frame turn (and the stopped pause clock), so it barely moved. |
| `bots/diy.txt` | Grout's DIY with the pad: before any pour the pieces are chalk (nothing solid); Y talks to Grout; the three bags sit on real surfaces and the objective points at them; pour 1 makes the quarter and pole jam solid and grindable and Kip rides up it; pour 2 needs 2,500 at the DIY (not less, not elsewhere); pour 3 comes with the Overpass Gap only; saves, City Goals, Records |
| `bots/photos.txt` | Photo shoots with the pad: the tripods stand on the ground; walking up shows the prompt and Y starts the shoot; a kickflip in the frame over the fountain, off the canal bridge and over the boxcars fires the shutter and a real JPEG comes out (polaroid, bolts once); a retake pays nothing; the film runs out; no trick, no click; album, Records, saves |
| `bots/tags.txt` | Tags with the pad: a ray proves each outline sits on a wall; no combo, no tag; a kickflip in front of each of the ten sprays it (bolts, all-ten bonus); the far side of a wall doesn't count; City Goals, Records, saves |
| `bots/reservoir.txt` | The Old Reservoir with the pad: the grate stops a board; a Heavy pound knocks it in; a board rides the pipe into the basin (hidden spot; the gate opens from inside); the banks roll; spine, water main and ledge grind; the ladder climbs the valve tower and the drop off it is the Valve Drop; the Spillway Spine; up the spillway and out onto the quay, then back into the canal; the south wall keeps the street out; it saves |
| `bots/music.txt` | Recorded music: the songs in `music/` are found; the title menu, the intro and the Opening Line play "It Bounces Back" on a loop; free roam plays "Scrap City" by day and "Neon Nights" at night, with crossfades; a track with no recording falls back to the synth while the song fades out; songs follow the Music volume, duck under a voice line, come back after it, and go silent at volume 0. | 12 checks pass. Headless Chromium can't play the audio aloud, so this checks which file is playing and at what volume, not how it sounds. |
| `bots/sky.txt` | Sky: a fresh city is at dusk and Night can't be picked (the Style panel shows it locked: "Beat Grimlamp"); drained lamps stay under half strength and dip lower in brownouts; beating Grimlamp starts a fade to night that takes a few seconds; the lamps come back on at full; sky, fog and skyline are night; night draws with no WebGL error; Night is then unlocked and picked in the Style panel; Dusk fades back with the lamps still at full; both choices save, and loading brings night back. | 17 checks pass (the fade took 6.3 s). Checked by eye in nine spots: the first night was too blue and dark on the ground and on Kip, so it got a warmer, brighter fill and stronger lamp pools; the night skyline had too many lit windows and read as noise, so fewer are lit. |
| `bots/ground.txt` | District grounds: the street is 7 patches with a vertex-colour wash, set just under the paving; 35 flat decals (crosswalks, manholes, grates, oil stains) and 12 weed strips exist; the analytic ground is still y=0 at 8 spots across the new surfaces; coasting half a second from 8 m/s ends at 7.76 m/s on asphalt, cobbles, gravel, junkyard dirt and brick. | 5 checks pass. `env-floating.js` still reports 0 floating parts of 667. Found from a top-down shot: the new street mesh won depth ties against the old plaza and playground paving when seen from high up, so the street now sits 6 mm lower and draws first; and the gravel's tyre tracks repeated like corduroy, so they are fainter and the tile is larger. Merging the decals took plaza draw calls from 559 to 543 (522 before this change). |
| `bots/grab.txt` | All five grabs from a 6 m drop: Kip is grabbing in the air; the right hand (back or front) is on its spot on the board; both feet stay on the deck; going into the grab, holding it and the landing bail stay under 35° of bone turn per frame. | 20 checks pass. anim-pops' grab scenario is back to its old 30° maximum with no snaps. Found from side-view films of each move: the hand never reached the board before this. |
| `bots/push.txt` | Push stroke on the dry canal floor: the pushing foot stays on the ground during contact, sweeps back along it and lifts clear on the swing; the front foot stays on the board; the body turns toward travel; at cruise speed strokes run whole with no twitching; letting go brings the foot home to the board; the pushing shoe never passes through the deck from stepping off to stepping back on; both feet point down the board while pushing. | 7 checks pass. The bot caught a mistake of mine that the visual check missed: a code comment had swallowed the line that passes the stroke phase to the animation, so the foot sat at the plant spot without moving. anim-pops has no new spikes: an ollie mid-push first snapped the front leg 47° in one frame, so the push now fades out more gently in the air. A version where speed only came while the foot was down changed the speed profile enough to fail the pool, Skate School and gap bots, so the physics stays exactly as it was. Later: the clip check showed the pushing shoe inside the deck edge in 61 of 78 frames; now 0 of 104, and 9 checks pass. |
| `flow-hud.js` | HUD overlays under the pad driver and real touch: S.K.A.T.E. (match phase with a two-part trick on the last letter, then your set) and a Two-Minute Run with spot goals. Fails if the box leaves the screen, overlaps the minimap, hearts, bolts, form bar or pause button, a toast covers it, or the objective line or school card still shows. | Passes on iPhone SE, iPhone 13 and iPad Pro 11 (portrait and landscape), and on the pad at 1920×1080, 1366×768 and 1280×720. Found the overlaps listed under Status. Also found that the first fix for toasts measured the box before its text was filled in and ignored the HUD zoom on phones; both are fixed. |
| `bots/trickbook.txt` | Trick Book: an ollie, a heelflip and a stalefish ridden with the pad are ticked; foot moves don't count; every one of the 39 names is a trick the game actually scores (checked against the source); ticked rows match; pad glyphs in the how-tos; the pause button's count and new-trick dot (cleared on opening); save and load; the last trick completes the City Goal. The TV pad flow opens it from the pause menu and scrolls it with the stick; the touch flows open it on phone and tablet. | 12 checks pass. Found from the phone screenshot: the how-to column squeezed every row to three lines in portrait, so on narrow screens it sits under the trick name. Adding the tenth pause button pushed the last two off an iPhone SE screen; the portrait pause menu is now two columns and scrolls if it must. |
| `bots/bighalf.txt` | The Big Half with the pad: two 3.6 m quarter walls with grindable copings; a sprint line pumps from 4.0 m to 6.0 m peaks with no bails and grabs the Big Half Air tape; dropping in from a deck rides clean; Bramble's prompt, talk and start; four different lip tricks pulled from a real vert line win Lip Service; the Spine Ramp is awarded, places as two back-to-back quarters and rolls over; the 3-lip-trick and two-wallplant City Goals complete; Records counts rivals out of five | 17 checks pass. Found from the bot: without pumping every air topped out at 4.3 m whatever you did, so clean vert landings now push speed. Crossing the flat bottom always ended the combo (and every combo trick reset the clock down to 2.4 s even if it was higher), so lip tricks could never chain; ramps now drain the clock at half speed and the clock is never cut. The fast riders left the walls just below vertical and lost the vert air assist, so tall quarters (2.4 m+) count as vert a little earlier. The first spine was too steep to roll over (it launched straight up and back); it is gentler now. |
| `bots/gully.txt` | Gully's Gate Run with the pad: Gully stands by the docks sign, Y talks and starts the run, the hoops appear; standing still, the clock runs out and they go away; a board run up the line through all seven hoops in order inside 20 s; the Container Kicker is awarded; jumping ahead past a later hoop doesn't count it; the kicker carries the board onto the container roof and its edge grinds | 10 checks pass. Tuning from the bot: the run was first 32 s and the bot finished with 24 s spare, so it is 20 s (the bot leaves about 12 s, a first guess for people); the kicker first rose 2.6 m in 2.4 m and the board couldn't climb it, so it is twice as long. |
| `bots/lip.txt` | Lip tricks and the wallplant with the pad: ride the plaza quarter pipe, LT at the coping stalls on it, the stall keeps scoring while balanced, A drops back in and rolls away without a bail, each stick direction picks its trick, shoving the balance off bails, LT away from a quarter pipe does nothing, and A against a wall in the air kicks off it | 12 checks pass. Found that the stall was being overwritten the same frame by the normal landing check (Kip landed on the deck behind the coping), so the stall now skips that step. The plaza quarter pipe rarely gives a true vert air, so lip tricks work from any air off a quarter pipe, not only vert air. `bots/pool.txt` was out of date: its objective check didn't mark the Lightworks, Grimlamp and Neon objectives done; fixed. |
| `bots/neon.txt` | The Neon Test Bench with the pad: dark until the shutter opens; Y at the wheel cycles red, green, blue, clear; the red tube ignores a green beam; red lights from a straight shot; green from the top of the beam turning east; the crates block a direct blue shot; aiming at the sliding mirror lights blue once it lines up; the LUX sign lights; the Neon Rail is awarded and grinds; progress survives save and load | 12 checks pass. Found from the screenshots: the LUX sign read "XUL" from inside the room, so its letters were reversed. |
| `bots/perf-budget.txt` | Draw calls, triangles, sim time, frame submit time and GPU-synced frame time at 8 spots | Draw calls cut about a third by baking static meshes (plaza 479 → 319, junkyard 448 → 296, playground 204 → 138). Sim step ≈ 0.4 ms. An earlier version timed only frame submission and flagged the canal (≈ 250 ms) and Galleria (≈ 360 ms). That was the software GPU's queue stalling, not those areas: waiting for each frame to finish, all 8 spots cost 106–249 ms in SwiftShader, with the plaza the heaviest. Shadows are about a third of that and resolution about half. Both are what the automatic quality drop lowers. These are software-renderer numbers for comparing spots; phone frame rates are unmeasured. |
| `pad-ui.js` · `touch-ui.js` | Menu → play → pause → map/goals with a fake Xbox pad (1366×768, 1080p TV) and real touch events (phone and tablet sideways; iPhone 13, iPhone SE and iPad upright), ending with a SPECIAL tap in vert air that must land clean and bank | Pass. The SPECIAL check had failed on both tablet layouts, and on phones it had been quietly bailing: the test waited by the wall clock, and on big viewports the software renderer runs at about 4 frames a second, so the tap arrived after Kip landed. It now waits on game time and holds the loop while the real tap is sent. The game was fine. |
| `build.py` + single file | `rebound.html` rebuilt, then opened from disk (`file://`, no server): the specials bot and the iPhone 13 touch flow | Pass. Also checked inside the claude.ai artifact viewer: the code loads and reaches 3D start-up there. That check browser has no WebGL, so the 3D itself wasn't seen. |

## Known limitations

- Controller support is tested with a simulated pad. Real-hardware feel, especially rumble strength, may
  need tuning. Browsers block audio until a tap or click, and some don't count a controller press as one,
  so a hint asks for one tap or click.
- Touch is tested with emulated devices, not real phones yet. A real phone failed to start the game once
  (details unknown, see Status).
- The rival and Skate School numbers above are first guesses tuned by bots.
- Keyboard and mouse are deliberately unsupported. A desktop without a controller cannot play.
- The Lightworks beam only bends while it stays at photocell height: a crystal in the air sends it off
  level and it won't light anything.
- Sticky clings to box and cylinder sides and box undersides; ramps are never sticky. A strong fling
  in the Galleria can carry Kip up through the skylight onto the roof. That's allowed, but nobody
  designed it.
- Collision is analytic: yawed boxes, cylinders and ramps. Curved or arbitrary meshes are approximated
  with those primitives.
- Shadows follow the player within a limited range. On "Low" quality, shadows and antialiasing are off, and so are bloom, the vignette and the colour grade.
- The post pass has only been measured on the test machine's software renderer (see QA, `graphics.txt`). Its cost on real phones, TVs and consoles is unmeasured. If the frame rate drops below 28 fps the game lowers the resolution, which also shrinks the post pass.
- Enemy AI is simple: chase, windup, lunge, and a charge pattern for the Bulwark. Grimlamp's legs are
  placed by simple rules, not physics or IK, and its colliders are boxes and cylinders around its feet,
  legs, body and head.
- At night only the lamp pools, windows and neon glow: there are no real point lights, so lamps light the
  ground under them but not Kip or nearby walls.
- Audio is fully synthesized, with no recorded voice or samples.
- There is a single save slot, and saves live in the browser's localStorage only.

## Future opportunities

- More light puzzles for Crystal (beams that power moving platforms). Coloured filters and a moving mirror are in the Neon Test Bench.
- More districts. (The Container Docks, a second boss and photo/replay mode for combos are done.)
- Sharing playground layouts (serialize to a code or URL), plus carnival-ride and moving-obstacle
  pieces for the Scrap Swap.
- Authored GLTF character art and animation retargeted onto the existing rig and clip blend system.
- Remappable controller buttons, a colour-blind HUD and PlayStation glyph sets. (Game speed, screen shake and a push toggle are done.)

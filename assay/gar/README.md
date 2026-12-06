# The Assay: GAR vertical slice

**The clerk's desk, and the memory of day nineteen.** This is the graphics, combat and run-structure slice for *Sootborn: The Assay*, in the Gilded Anatomical Realism direction. It is separate from the Sootborn game on the `sootborn` branch.

- `index.html`: the slice. It is self-contained, so you can open it straight from disk.
- `suite.html`: the character dev suite, where the look and the fighting forms are refined.

## Character suite

Five benches, chosen by the tabs on the left:

- **Inspect**: one character, full quality. Camera views (full, front, ¾, side, back, face, hands, ram, feet, game), a turntable, and a game-camera inset at 1:1. Overlays for wireframe, skeleton, cape colliders and sockets. Every clip, plus pause, frame step, slow motion, run speed, fatigue and a scrub bar. Extreme poses. Painted-light and rim strength. Deterioration sliders and presets. A definition editor (build, height, palette) that rebuilds on demand.
- **Lineup**: every definition side by side on one ground, with a height ruler and pose-all buttons.
- **Face**: the head alone, live-rebuilt as you move the face sliders, with eyes that follow the camera.
- **Forms**: Kael and Vant on flat ground, running on the game's own fighters and combat resolution. Play any single move from either man, or a scripted exchange (the chain, the Turn, the answer, the clash, the guard broken, the hook, three blows, to the knees, off his feet, Breach) at full speed, in slow motion or frame by frame, from side, three-quarter, top and game cameras.
- **Stress**: up to 48 clones posed from the original, for frame time and draw calls.

Along the top: six lighting presets (studio, Ford day, overcast, golden hour, campfire, rim only) and six render modes (lit, clay, silhouette, value, normals, material IDs). The A/B pair takes a snapshot and wipes it against the live view.

Overrides are kept in the browser (`localStorage`, key `gar.over`) and shown as JSON. You can copy them into `src/char/defs.js` to make them permanent.

URL flags: `tab`, `c` (character), `light`, `render`, `v` (view), `inset=0`, `shot=1` (hide the panels), `noshape=1` (plates without forged shaping, for A/B).

### How the look is built

- **Heads** are drawn, not accreted. The front view gives the half-width at each height and the side view gives the profile and the jaw line. Each section is a rounded shield between them. Features (brow, eye hollow, cheek, lips) are a few millimetres of relief on that form, so nothing stands off as a lump. See `headSculpt` in `src/char/anatomy.js`.
- **Faces** are painted into the skin shader per character (`src/char/face.js`): the lid opening, lash line with its wing, lid fold, brow stroke, mouth line, blush. The gold-leaf iris sits behind the opening and slides with the gaze. It never emits light.
- **Hair** is a close scalp mass with explicit locks swept over it (`src/char/hair.js`). The mass thins into the scalp at the hairline, so hair grows out of the head instead of sitting on it. A lock runs from a root to a tip on the head, lens-shaped in section with a ridge, and ends in a point. Styles are recipes: Kael's is rooted along a part, thrown over to his right, layered at the back and cut close at the nape; the tied and pinned styles are combed over the crown to a knot; the crop is brushed out from a whorl in two stepped layers. Each lock carries painted strokes, two drawn strand lines and a highlight in the hair's own colour.
- **Bodies** are built at heroic proportions: long legs, a tapered trunk, slim limbs, head and hands a little large. A closed fist wraps the thumb over the fingers.
- **Plate** is cut from the body at an offset, and its outer face sits exactly at that offset, so armour is fitted, not inflated. Arm and leg plates use a clean per-limb field measured from the body, then swell over the calf, thigh and forearm. Each plate is shaped: edges flare out, the breastplate has a keel, the plackart is its own plate rising to a point, the gorget dips to one, tassets are keeled shields, sabatons cover the whole foot and heel, and rondels with gilt bosses sit at knee and elbow. A limb plate removes only the body that is truly beneath it, and cloth near a plate's edge is drawn in under it, so nothing stands proud of the steel and nothing is hollow seen from below. The cuisse leaves the inner thigh to the cloth, and a quilted arming skirt hangs under the fauld and tassets.
- **Plate is drawn as well as lit.** Trims are not geometry. Every plate vertex carries smooth coordinates (distance in from the plate's edge measured along its surface, a designed line, a flute coordinate), and the shader resolves them per pixel: a gilt band with a lit half-round bead, the dark line that seats it, an incised line running parallel inside it, flutes on pauldrons, tassets and sabatons, gilt lines running the length of cuisse, greave and vambrace, and the Accredited sun drawn in gilt round a raised boss. The lines stay clean at any mesh density and fade out when they would be thinner than a pixel. See `plate()` in `src/char/gear.js` and the `GTRIM` block in `src/render/materials.js`.
- **The cape** is simulated on a coarse grid and drawn on a finer one (`src/anim/cloth.js`): the grid is smoothed into a surface and gathered into folds that open toward the hem, with a deeper lining and a woven border. The valleys of the folds are drawn darker in the cloth's own colour. The cape hangs from a yoke of the same cloth under the gorget, held by two gilt clasps.
- **House colour** is worn: Kael's violet cape and sash on a belt, Vant's teal tabard and pauldrons, Lucan's gold cloak. Under the plate everyone wears a dark arming doublet with a standing collar, and gloves with flared cuffs.
- **Painted light** is in every character material. Ivory falls to a soft mauve on the side turned from the key, never to steel blue. Skin, hair, leather and dyed cloth deepen in their own hue instead of going grey, and the terminator runs warm. A sky rim lifts silhouettes, scaled down on dark surfaces so black leather stays black. Gilt is leaf: it takes the light but does not mirror the sky. Whatever the sky's colour, a reflection in gilt or bronze keeps its strength and takes the metal's own hue, so gold reads as gold; steel is held to a bright grey. An eye on the shaded side of the face keeps its colour.

## Build

```
npm install
node build.mjs          # minified
node build.mjs --dev    # readable
```

**Start-up.** Every body is a signed distance field turned into a mesh at load, which used to hold the page for a minute or more before the desk appeared. Three things make it quick now. The field is sampled coarsely first, and only the blocks near the surface are sampled finely (the mesh is the same, vertex for vertex). The desk is built and shown first; Kael and Vant are built in the background in small steps between frames, and Dorian and the crowd after them. Anything that needs them waits for them, so the game stays responsive while they finish. `?prof=1` logs the time of each stage to the console.

## Fighting

Two forms meet at the Ford, and each is its own set of clips in `src/anim/moves.js`.

- **The Turn** (Kael). Practical aggression. He stands ram side forward with the blade coiled at his hip, and he never gives ground: he does not stop pressure, he turns it. The chain is cut, reverse cut, leaping overhead. Round it he has the Wide Cut, the boot, a headbutt when the boot is thrown chest to chest, the ram on its piston, the hook line, and Breach on a full reserve. His parry carries him round behind the man who struck.
- **The Measure** (Vant, and the Accredited). Upright, side on, point in line, fought from a kept distance. Three blows: thrust, cross cut, overhead. A parry answers by itself. A guard turns a light cut aside and has to be broken with the boot, the ram or a heavy blow.

Each character moves from a profile (cadence, stance, guard, anticipation, recovery, turning, fatigue, confidence) in `src/char/defs.js`; the profile scales the clips, so two men given the same move do not throw it alike.

**Pace.** The feel is the first style test's: a cut winds up in about a tenth of a second and the next one chains a fifth of a second later; every blow that lands flinches the man and drives him back; hits stop the frame (0.075 s light, 0.13 s heavy), shake the camera and kick the lens. Inputs are buffered for a third of a second, attacks aim at the nearest man in front of the stick, and once a blow is on its way the dash cancels the rest of it.

**Rules.** A blow lands when the drawn weapon passes through the other man inside the move's arc and reach; the animation is the hitbox's clock. A strike landed in the last 0.17 s of an enemy wind-up is a clash and staggers him. An ordinary killing blow drops a man to his knees and then over; a heavy one takes him off his feet onto his back. Men fall faster than they rise. A captain who has been hit three times running sets himself and answers through the fourth.

**Stepped, pose to pose.** Bodies are drawn about twelve times a second and held in between, as the design asks; camera, cloth, hair, feet on the ground and effects stay smooth. A move's authored poses are its beats and are always shown exactly when they happen: the wind-up appears the moment a move starts and is held, the contact pose arrives on the frame the blow lands, and the hit-stop holds that frame. The swing a held pose skips is sampled and laid into the blade's ribbon as one smear. `Animator.fps` sets the rate (0 is smooth).

**Being hit.** A struck man reacts to what hit him and where from: carried sideways by a cut (either way), folded over a boot or the ram, head snapped back by a headbutt or a rising cut, driven down by an overhead, pitched forward from behind, sent reeling by a heavy blow. A broken guard drops him to a knee with the blade flung wide; a level cut that kills turns him round before he falls. The frame of a blow whitens the whole body once and shudders it while the frame is stopped. A picket holding a guard stands in it visibly.

**Impact frames.** The hardest moments (a kill, a clash, the Turn, a broken guard, a man thrown) get a frame or two of high contrast: the fighters flat chalk on soot, then soot on chalk for the biggest, with line work thrown out from the blow, and nothing else drawn. They can be switched off in the pause sheet and are off by default for anyone whose system asks for reduced motion.

**ELEVEN.** A full reserve and the cut held: eleven blows, one for each second the furnace doors stood open. Each blow is its own shot, counted in chalk from ONE to ELEVEN with a tally along the bottom, and the cuts come faster as the number climbs: cut, reverse cut, boot, ram, headbutt, pommel, two more cuts, the Wide Cut, a rising cut that takes the man off the ground, and the leaping overhead that puts him back into it. The first one runs full length (about eight seconds); after that the same shots run at roughly half the time. Any button skips to the eleventh. It deals 120 over the count and cannot kill before the eleventh. The reserve now fills more slowly, so it is earned over a room or two and not on every wave; half the reserve still buys a Breach.

How it is animated (`src/anim`): clips key only the parts they move, on separate tracks, over the standing guard. Cuts are generated as arcs (the hand circles a pivot, the blade trails and then passes, the edge leads), authored in the fighter's own space so the blade passes through the target at contact. Feet are pinned to the ground in world space and step, one at a time, only when the pose has moved far enough from them; the hips sink so the legs reach. Head and neck watch the opponent.

## Play

| | Keyboard / mouse | Gamepad | Touch |
|---|---|---|---|
| Move | WASD / arrows | left stick | left half: floating stick |
| Cut (chain of three) | J / left click | X | CUT |
| Wide Cut | K / right click | Y | WIDE |
| Boot (guard break; headbutt up close) | L | B | BOOT |
| Ram (piston) | U | RB | RAM |
| Hook line | H | LT | HOOK |
| Breach (half the reserve) | Q | RT | BREACH |
| ELEVEN (full reserve) | hold J, or E | hold X | hold CUT |
| Dash (cut out of it for a dash cut) | Space | A | DASH |
| Parry (the Turn) | I / Shift | LB | PARRY |
| Pause | Esc / P | Start | — |

You can skip a shot in a cutscene with Enter or a tap.

## The desk and the runs

**The hub** is the clerk's desk: Kael as Edric Sorrel, Clerk of the Count, on the fourth ring of the Spire, the night before the Stair. The Count lies open on a standing desk. Opening it shows two pages: on the left what has been written (one entry per run) and the memories that have come back; on the right the Assay's calendar. Only day nineteen opens for now.

**A run is the Assay, from night one.** Opening the Count plays nine rooms: the Pairing on night one, House Violet's camp on day three, five days of the war for the river, the night before, and then the Ford on day nineteen. A run takes about twelve minutes.

**The first time, it starts in the valley.** Before the first run, a short opening shows where this is, over Kael's own narration from the first game's Valley intro (canon lines only): the valley above the Rock, the vent stack on Teal's island, the board, House Violet's camp. A plate names each place. `?opening=1` plays it again.

**Night one: the Pairing, which teaches the game.** Canon: "They seal the ones nobody paid for in by twos." Kael and Dorian Aldane, sixteen, who shared his bread on the lift, are sealed in a stone room under a low balcony where fifteen Assayers watch from the dark (white hoods with a gilt band, gold eyes, white robes gilt at the hem, a stole in each one's own colour, boots burning blue). One comes out by "the other door". The first time through, the fight is taught one form at a time on a card at the bottom of the screen, with the button drawn on it: move, the three-cut chain, the dash, the parry (the card flares gold in the beat to press), breaking a guard with the boot, ram or Wide Cut, and the Breach. Dorian holds back while a form is being learned, and neither of them can fall during the lessons. After the last lesson he fights for real. Later runs play the Pairing as a short duel; `?teach=1` brings the lessons back.

**Day three: the camp by daylight.** The board shows Violet eleventh of twelve; forty on the roll; a cold fire ring. Kael sits with one of three, all from the story: Oswin Hale (ten more health for the run), Petra Lune (a memory) or Corin Ashby (each day starts with a quarter of the reserve). Who he sits with is canon; what each gives is ours.

**Spar.** The ledger has *Spar: the forms*: the sealed room, Dorian and the lessons, as often as wanted, not for the record.

**Reading the fight.** The buttons are listed down the left of the screen, drawn as they are on the device in use (keycaps on a keyboard; coloured faces, shoulders and triggers on a pad); they switch the moment the other device is touched. The Breach and ELEVEN rows sit dim until the reserve can pay for them. When it can, the row lights, a gold banner at the bottom left says BREACH or ELEVEN with its button, the word rises once in the middle of the screen, and Kael's plate takes a gold rim. Every memory slip says under its own text what it does in play, with the buttons drawn in (for example *A hit after a parry is stronger: parry as his blow comes, then cut*).

- **The war for the river.** Canon gives the shape of it, in Kael's own narration from Sootborn: "Teal holds the river. For twenty-five days we have been taking each other apart." and "House Teal. Forty blades." The Valley on day forty (the one mass battle canon stages) gives the rest: Violet cadets beside him, Teal cadets and lancers in waves, and none of them hard to put down.
- **Three kinds of day.**
  - *A skirmish*: a patrol met alone. Seven to fourteen of Teal, four on the field at a time.
  - *The line*: Teal in strength, sixteen to twenty-seven, up to seven on the field, coming from more than one side. House Violet stands with him: two or three cadets who each hold a man but do not win the day.
  - *A blade of Teal*: one trained blade with a file of cadets about him.
- **Doors.** Three of the six days are a choice between two: each slip shows the day, the ground, who is there, whether Violet is with him, and what the day brings back (a memory, or bread and water for a third of his health).
- **The rank and file are weak, and there are many of them.** A cadet goes down to the three cuts of the chain or one Wide Cut. A lancer thrusts from beyond a sword's reach with a long blade and a long wind-up. A picket holds a guard that has to be broken. A trained blade parries, and wears gilt at the shoulder. Only Vant is a set piece.
- **Places:** the wood line, the upstream bank, the white ribbon, and the river meadow between the camp and the water. `?seed=` fixes the whole run.
- **Memories are the powers.** A day brings one memory back, chosen from three slips. Each changes how Kael fights for the rest of the run (`src/game/run.js`): for example *Aim it up* makes the leaping overhead a launcher, *More* fills the reserve for each man felled, *The washer* gives one more second wind. Fifteen in all; eight are known at the start.
- **The night before.** At the camp he either sits at the fire (half his health back) or keeps the watch (another memory).
- **The Ford** is always day nineteen and always single combat with Vant. The full canon intro and outro play the first time; after that they are short.
- **Death is the memory breaking.** One second wind (Seren), then he is back at the desk. There is no reset and nothing is lost but the thread.
- **The ledger persists** (localStorage). Every run is entered, won or lost, and each line written counts toward recalling more memories for later runs.

**The crowd.** A House has forty on its roll. Two cadets are sculpted for each House at a lower detail, their pieces merged into a few meshes, and the rest of the line are copies that share that geometry and own only their bones, materials and wear (`src/char/crowd.js`). A copy takes a few milliseconds to make. Eight of Teal and three of Violet are built on a desktop, six and two on a phone, and a fallen body is reused once it has lain a moment.

**Light, air and the grade, from the story.** The look of each hour is taken from what the story and the first game already fixed, restated for this renderer:

- *The war by day* is the valley's own sky: deep blue overhead, pale at the horizon, a warm white sun, cool air, white cloud. The first day of a run is at dawn; the others are morning, noon or overcast.
- *The Ford, day nineteen* is fought late: violet overhead, a peach horizon, a low amber sun behind the far bank, pink cloud, the sun broken up on the river. It is the only daylight room lit this way, so the run ends in a different light from the one it started in.
- *Night eighteen* is dark, with the fire as the light. (The story fixes that Kael is the one who can light a fire; that the camp is this dark is ours.)
- *In the air*: petals by day (blossom white, gold, new leaf), falling and thin while men are fighting; embers at the Ford and at the fire, rising.
- *The grade* sits over the picture: a little more colour and contrast by day, warmer at the Ford, cold and still at the desk. A vignette and film grain tighten in the big moments (the count, a full reserve, slow motion, a man nearly down); the grain steps twelve times a second with the animation. A thin gilt line frames every memory of the Assay.
- *Cards*: every Assay card carries the calendar strip, nine beats from night 1 to the last day. Arriving from the desk it comes in on a gold wash; inside the Assay the lit day only pulses. Days between two beats are a gilt tick on the line.
- *Memories from below* arrive under soot with ash falling. Ember orange stays with the furnace (the second wind, ELEVEN); the reserve is gold and nothing on the screen goes red for it.
- *The valley's things*, as the story describes them: the vent stack on Teal's island is a white chimney with gilt bands and the Watcher on its south face (scaled down from thirty-six metres); the board is twelve painted bars under "Positions are provisional. Debts are not." (where Violet stands on these days is not fixed by the story; it is put in the middle); cairns carry a House ribbon and the early ones are scratched BALANCED; a House standard is a pole, a square of cloth and a gold boss; the Watcher standard is white cloth with a gold sun and an open eye.
- *House colours* follow the story's: Violet is a blue violet, Teal a sea green, and each side's plate on the HUD carries its House's band.

**What Kael fights with in the Assay, from canon.** The story bible fixes how he fights at each stage of his life ("What he knows, by era"). Every fight in this game (night one to day nineteen) is *era 2, early Assay*, the same as the Pairing and the Ford in the first game. In era 2 he has what he brought from below, what Brand and Ilse taught him, and the Breach.

- *The weapon:* a straight blade. Canon: "straight blade through training and the Assay; the hook from the night before the lift onward". The curved blade (the bank hook) belongs to the Spire and after, so it is not in this game. The bronze valve ram is lit on his off forearm. The hook line is the rigging line from the valve banks; canon says it "comes with training", so he has it. Dorian and Vant fight with blades, as in the first game.
- *The chain:* cut, reverse cut, leaping overhead (canon's "three-hit chain"). Out of a dodge, the dash cut (canon's "dash strike").
- *The Turn* (eras 1 to 4): "Never give ground. Do not stop the pressure; turn it." A parry carries him behind the man, and the next cut is the rising one (the riposte).
- *The boot* breaks a guard. Close in, it becomes the headbutt. *The ram* and *the Wide Cut* came with training (era 1). *The Breach* is new at the Pairing, as it was in the first game ("NEW: BREACH"), which is why the Pairing teaches it.
- *ELEVEN:* the reserve full and the cut held. Eleven blows, one for each second the furnace doors stood open. At the Ford it is called THE CROSSING. All eleven blows are moves from the list above. The reserve fills on blows given and taken, shows gold on Kael and never red on the screen, and the Pairing opens with a tenth of it, as in the first game.
- *The hook, by canon's rule:* an ordinary man is pulled off his feet to land in front of Kael, reeling. A man too heavy to move stays put, and the line takes Kael to him, inside his guard. (Which men count as too heavy is ours: Vant only.)
- *Weight:* a heavy blow lifts a man once and a blow on a falling man drives him down. He does not hang in the air without the boots.
- *Not yet his, so not in this game:* the Shaft Drop (late Assay, day 31), the boots (day 31), the Count (the Spire), the five-beat chain (the High Docks), the bank hook (the Spire).
- *Canon era-2 moves this game does not have yet:* the jump with air cuts, the dive kick and the plunge, the roundhouse (the boot three times), a held guard, the throw and the roar as a move.
- *To confirm:* the memory *He counts* (every eleventh blow landed staggers) is ours and comes close to the Count, which canon keeps for the Spire. And one later line in the bible, "The blade shows its hook from the Assay on" (v0.66), sits against the settled rule of a straight blade until the lift (v0.43). The game follows v0.43 until that is decided.

**Not for the record.** The ledger also opens the Ford alone (the duel with its full intro, which restarts a little easier if lost twice) and the cadet melee (Teal cadets two and three at a time, replaced as they fall).

What is canon and what is not: the calendar, the desk, the Ford, the war with Teal for the river, Teal's cadets and lancers, Violet's shouts ("PUSH!", "FOR VIOLET!", "WITH HIM!") and every quoted line are from the story bible or from Sootborn itself. The Pairing (line, Dorian, the sealed room, the fifteen, the other door), the camp's board, roll and fire ring, and Oswin, Petra and Corin are canon; Dorian's look, the room's shape and lamps, the lessons, and the camp's rewards are ours. Using the Valley narration as this game's opening is provisional. Which day was fought where, the picket and the trained blade, the numbers, the memory effects, bread and water, the fire-or-watch choice and the clerk's room and dress are provisional and carry no new lines in Kael's voice. Only House Teal is shown: canon names the other ten Houses and never shows them.

## URL flags

- `?q=mobile` or `?q=high`: quality tier. Phones choose mobile on their own, and the choice is saved from the pause sheet.
- `?mode=run`: start in a memory, skipping the desk. `?seed=7` fixes the run. `?room=battle` (or `skirmish`, `blade`) opens on that kind of day, and `&at=0..5` sets how late in the war it is.
- `?mode=duel` (or `?skip=1` to start in the fight) and `?mode=melee`: the two practice modes.
- `?q=test`: a coarse preset for headless checks.
- `?hour=dawn|morning|noon|overcast|ford|night`: hold one hour everywhere, to compare. `?hour=noon` shows the Ford as it was before this pass.
- `?opening=1`: play the valley opening again. `?teach=1`: teach the forms in the Pairing again.
- `?bot=1`: autoplay Kael, for soak tests.
- `window.GAME`: debug hooks (`fixedDt`, `stepper` (frame by frame), `victory()`, `secondWind()`, `startEleven(foe)`, `enterRoom(i)`, `dbg.kill()`, `ui`, the fighters, the AI).

## Layout

| Folder | Contents |
|---|---|
| `src/core` | SDF sculpting and surface-nets meshing |
| `src/char` | anatomy, gear, hair, builder, character definitions (Kael, Vant, Lucan, cadets) |
| `src/render` | materials (plate, gilt, cloth, skin, hair; deterioration; painted light), daylight stage |
| `src/suite` | the character dev suite |
| `src/anim` | rig and IK, track clips and the two forms, animator (planted feet, look-at), verlet cape |
| `src/world` | terrain and river, water, forest with canopy fade, landmarks, the Ford |
| `src/game` | fighters, combat resolution and hook line, Vant's and the cadets' AI, camera, input, effects, administrative UI; `run.js` (memories, places, who stands in a day, the ledger), `hub.js` (the desk), `main.js` (the loop that joins them) |

## Notes

- Strikes resolve on authored arcs (reach and angle per move). The blade is the visual, and its trail sells the swing.
- Vant's look is provisional. The non-canon crowd cadets are marked as such in `defs.js`.
- All on-screen text in the encounter is canon: `sootborn/src/ff.js` for the Ford, and `STORY_BIBLE.md` v0.54 for the second wind.

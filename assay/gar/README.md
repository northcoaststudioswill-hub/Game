# The Assay: GAR vertical slice

**The clerk's desk, and the memory of day nineteen.** This is the graphics, combat and run-structure slice for *Sootborn: The Assay*, in the Gilded Anatomical Realism direction. It is separate from the Sootborn game on the `sootborn` branch.

- `index.html`: the slice. It is self-contained, so you can open it straight from disk.
- `suite.html`: the character dev suite, where the look and the fighting forms are refined.
- `PLAYTEST.md`: what is in this build, what to try, and what to write down when you play it.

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
- **Clothes are cut and worn in layers** (`src/char/gear.js`). Out of harness a figure is dressed from named garments, each its own cloth: a robe or long coat that hangs from the belt as a skirt of its own shape (`robe`), sleeves with room in them (`sleeves`), a shoulder mantle with a clasp (`mantle`), loose trousers tucked into turned boots (`trousers`, `boots`), an apron (`apron`), and what hangs from a belt (`kit`: a pouch, keys, a cased book, a roll of tools). Single pieces of plate can be worn over them by name (`gorget`, `pauldron` with a `side`, `vambrace`, `poleyn`, `greave`), in plate, bronze or leather. Clerk Sorrel wears the pale gilt-trimmed robe canon gives the Accredited over a dark shirt, an ink-blue mantle and sash, and the plate of an office: a gorget, one pauldron, bracers, greaves. The service wear rolled shirts, leather vests, the ochre scarf, and a carrying pad on one shoulder. The cut of all of it is ours, and provisional. See them in the suite with `suite.html?cast=ring`.
- **Painted light** is in every character material. Ivory falls to a soft mauve on the side turned from the key, never to steel blue. Skin, hair, leather and dyed cloth deepen in their own hue instead of going grey, and the terminator runs warm. A sky rim lifts silhouettes, scaled down on dark surfaces so black leather stays black. Gilt is leaf: it takes the light but does not mirror the sky. Whatever the sky's colour, a reflection in gilt or bronze keeps its strength and takes the metal's own hue, so gold reads as gold; steel is held to a bright grey. An eye on the shaded side of the face keeps its colour.

### Seen close (`GCLOSE` in `src/render/materials.js`)

The people who are on screen most carry a second layer of detail that is only worked out when a pixel covers less than about
half a centimetre of them, which is within a few paces. A crowd does not have it. All of it is *ours*; no look in canon was changed.

- **Plate** is planished, riveted along the trunk's borders, streaked under its seams, and chipped and scored by `worn` (0 to 1,
  one number per person in `defs.js` and `assay2.js`): Oswin and Kael the most, Lucan and Voss hardly at all.
- **Cloth**: a twill you can see, long folds and a stitched line on tabards and sashes, a quilted arming doublet under harness,
  creases in shirts and coats.
- **Heads**: combed scalps, short hairs drawn along the hairline of anyone whose hair is pulled back, lips with their own colour.
- **Fixed here**: bare forearms thinned to a stick at phone quality (the mesh step was wider than the arm); a turned hand now
  takes half its turn from the forearm (`rig.js`, arms with nothing strapped to them); the calf no longer shows through the
  back of the greave.
- **Cost**: `join()` in `crowd.js` merges each person's pieces by material. Kael went from 120 pieces to 39.

### People: age, features and plain clothes

- **Plain clothes have real shoulders.** Anyone out of harness (`gear.plate === false`) gets a narrower shoulder set lower on the trunk, a smaller deltoid, a sloped trapezius and a few degrees of droop at rest (`skeleton.js`, `anatomy.js`, `rig.js`). Sleeves are set in from the shoulder with a round cap, collars are cut oval, and a neckerchief is a roll, a knot and two tails.
- **Age is drawn.** `face.age` (0 to 1) draws the lines at the brow, eyes and mouth, `gaunt` hollows the cheek. **Nobody Accredited has any**: canon says they live long, so Celestine at sixty-four is as smooth as Lucan. The Undercount shows its years.
- **Features are their own** (`own(...)` in `before.js` and `assay2.js`): `noseW`, `hump`, `lips`, `freckles`, `cut`. Kael and Tavi were both freckled; Kael's are gone after the Table. The amounts, the freckles, the Blade's cut and Brand's brow scar are OURS.
- **Lucan and the Assayers follow the story bible** (v0.69 and v0.62). Lucan: a crown of five points with a blue stone, the sun of House Aurel with its own blue stone, a high gilt collar, a blue tabard hemmed in gilt, a gold cloak lined dark blue. An Assayer: a tall white hood, round at the top, with a gilt band and a stone, a stole in their own colour with tally marks, the senior one a small crown on the hood. The seam over the hood's crown is OURS.
- **Valve burns** (`palms`, 0 to 1, painted into the hand mesh in `builder.js`). Canon: Kael would not let the Gilding take the burns on his palms, and wears gloves for a year over them. They show whenever his gloves are off: before the Table, in the Drill, and in his room. That Mara, Orin, Ivo and the valve hand on the ring have them too, and their shape, is OURS. Nobody of House Violet has them.
- **The jaw is a hinge** (`userData.jaw` in `materials.js`, driven by `expression.js`): the chin, and a beard on it, drop with every open mouth, speaking or shouting. The face `scream` (the two screams at the Last Bell) is OURS.
- **Hair starts at the hairline** (`edge()` in `hair.js`): locks are rooted on the drawn edge with closed ends, so no scalp or open tube shows. Seren's long hair falls from a middle parting. Lucan's tail is bound with a gilt ring (canon); the leather cord on the other high tails is OURS. A moustache is two sculpted lobes, not part of the beard's shell.
- **Ears and necks** (`anatomy.js`): a rim, a fold, a flap and a lobe; the two long neck muscles, the hollow between them, and a throat on the heavier jaws (`face.throat` sets it by hand).
- **Lying down** (`lieFlag` poses in `recall.js`): the feet rest on what the body lies on, not on the floor under it (`rig.flat`).

## Build

```
npm install
node build.mjs          # minified
node build.mjs --dev    # readable
```

**Start-up.** Every body is a signed distance field turned into a mesh, and that sum is the same every time, so it is not done on the player's machine any more. `node tools/bake.mjs` sculpts every body the game uses, once for each quality setting, holds each against the original, and writes it to `bodies/` as plain JSON (`src/char/pack.js` is the format, `src/char/baked.js` fetches and hands them out). A figure being built is given its meshes from its file; with no file, it is sculpted on the spot, slowly, and looks the same.

- **After changing how anybody is made** (a definition, `gear`, `hair`, `anatomy`, `face`, `builder`, `sdf`) run `node tools/bake.mjs` and then `node build.mjs`. The build says so in capitals if `bodies/` is out of date, and the game then runs without it. The work can be shared out: `0/3`, `1/3` and `2/3` side by side, then once more with no argument (about four minutes on four cores). A changed definition alone does not trip the build's warning: `GAME.bodies.miss` in the console names anybody who had to be sculpted.
- **A new person** goes in the list at `bodies()` in `main.js`, at the quality they are built with.
- **Publishing:** the changed files in `bodies/` go with the page, before it. They are JSON and not something smaller because the page's host has to be able to read every file it serves.
- **Shaders are made once.** Two things had them made twice: lamps hidden in a hidden room were switched on while the shaders were warmed (`warmAll` keeps them out now), and the character material wrote its settings onto itself while compiling. If a scene stalls on its first frame, compare `renderer.info.programs` before and after it.
- **The people's shader** (`render/materials.js`) is the dearest thing on the screen: near the desk it is over half the frame. Mud, soot, scratches, dents, blood and Kael's smudge are each worked out only where there is any; gilt is only looked for where there is trim. Keep to that when adding to it. A new noise lookup costs every pixel of everybody.
- **A lamp that is out costs as much as one that is lit,** and showing or hiding one has every shader made again. So a lamp for one scene is borrowed from somewhere that cannot be seen from there: the stall's is Sorrel's side-table candle (`hub.js`), and one of the pump's two is the lightning's glow (`ford.js`).
- **The order:** the desk is built, its shaders are set going, and the valley is built while the machine works through them. Kael and Vant come once the desk is up, then Dorian and the crowd. `?prof=1` logs the time of each stage.

## Fighting

Two forms meet at the Ford, and each is its own set of clips in `src/anim/moves.js`.

- **The Turn** (Kael). Practical aggression. He stands ram side forward with the blade coiled at his hip, and he never gives ground: he does not stop pressure, he turns it. The chain is cut, reverse cut, leaping overhead; held, the strike is the heavy, a rising cut that goes through a guard and lifts a man. Kicks come in threes (the third a roundhouse) and the kick held is the boot, which sends a man flying into the others. He jumps, cuts in the air, dive kicks and plunges; he holds a guard that takes three blows; with the guard held he has the Wide Cut, the throw or the headbutt, the roar and Breach. The hook line pulls a man in, and up close the same button is the ram. His parry carries him round behind the man who struck.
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

Six buttons, laid out as in the first game: strike, kick, jump, dodge, guard, hook. Everything else is a hold or a pair.

| | Keyboard / mouse | Gamepad | Touch |
|---|---|---|---|
| Move | WASD / arrows | left stick | left half: floating stick |
| Strike (chain of three; after a parry, the rising cut) | E / J / left click | X | CUT |
| Kick (three; the third is a roundhouse) | C / K | Y | KICK |
| Jump | F / L | A | JUMP |
| Dodge (the dash) | X / Space | B | DASH |
| Guard: tap as he swings to parry (the Turn), hold to block three blows | V / I / Shift / right click | RB (or RT) | GUARD |
| Hook line; up close it is the ram | Q / H | LB (or LT) | HOOK |
| Heavy (guard break, lifts him) | hold strike | hold X | hold CUT |
| The boot (sends him flying into the others) | hold kick | hold Y | hold KICK |
| Dash cut / flying kick | dodge, then strike / kick | | |
| Air cut (up to three) / dive kick / plunge | in the air: strike / kick / dodge | | |
| Wide Cut (everything round him) | guard + strike | RB + X | GUARD + CUT |
| Throw (an ordinary man) / headbutt (a heavy one), up close | guard + kick | RB + Y | GUARD + KICK |
| Breach (half the reserve) | guard + jump | RB + A | GUARD + JUMP |
| Roar (every nine seconds; not on a full reserve) | guard + hook | RB + LB | GUARD + HOOK |
| ELEVEN (full reserve) | hold strike | hold X | hold CUT |
| Pause | Esc / P | Start | — |

Out of a fight (the desk, the ring, the camp on day three, the memories, the pages and menus):

| | Keyboard / mouse | Gamepad | Touch |
|---|---|---|---|
| Look at / talk to what is near | E (or Enter) | X (or A) | tap the prompt |
| Next line | Enter / E / Space | A, X or B | tap |
| Open the ledger at the desk | Enter | A | tap the desk prompt |
| Move through the ledger's buttons, or the pause card's | W/S on the ledger, A/D on the pause card (or the arrows) | left stick | tap |
| Take the marked button | Enter | A | tap |
| Close the ledger / back to the fight | C / Esc | B | tap |
| Pick on a choice card | the number, or A/D then Enter | left stick, then A | tap |
| Hold to do (the pump, the tongs, the relay, hanging the knife) | hold E | hold X (or A) | hold CUT |
| Light the fire (day three): strike, strike, breathe | E E V E E V | X X RB X X RB | CUT CUT GUARD … |
| Leave a memory | Esc | Menu (B does not leave: it is dodge, and picks on a card) | — |
| Show or hide the controls list (the pause card always shows it) | Tab | View / Back | — |

You can skip a shot in a cutscene with Enter or a tap.

## The desk and the runs

**The hub** is the clerk's desk: Kael as Edric Sorrel, Clerk of the Count, on the fourth ring of the Spire, the night before the Stair. The Count lies open on a standing desk. Opening it shows two pages: on the left what has been written (one entry per run) and the memories that have come back; on the right the Assay's calendar. Only day nineteen opens for now.

**He walks it.** The room is his: the standing desk with the Count, shelves, a writing table, a stool, the blade on the wall, Mosi's drawing in the window frame and the tin on the shelf. The door opens onto the fourth ring, a white corridor with gilt doors, a teal lamp between each, tall windows and the ochre line on the floor from the service stair to every lamp and door (bible v0.72). Maren Aldane's lamp is lit; Kestrel Dray's door has a grease thumbprint. Walk with WASD (the stick on a pad or a phone); stop by something and its name comes up, with **E** (X on a pad, or the button) to look at it. Enter at any time opens the ledger.

**The ring, remembered** (`src/game/ring.js`, `ringplay.js`). The ring is eleven doors long, his the last, with a slate by each (Aldane, M.; Dray, K.), a teal lamp between each, the bell and its plate, Sable's stall (shuttered), the painted line, and a door no clerk uses by the service stair. At this hour it is empty. Eight things on it open the three visits canon walks him down it (four years and a season after the furnace, five, and six), one visit at a time: the people of that night are built and stood on the ring (porters, a clerk of the fourth ring, Sable, Kestrel Dray; `RING_CAST` in `src/char/before.js`), the lines and choices are the old game's own text, and each choice moves canon's `susp` (shown as NOTICED, 0 to 6). The five canon finds are kept. The door no clerk uses goes to a second set, the service landing: twelve wheels, the valve hand, the woman with plates, the lamp trimmer, the stair. Three things are done with the hands, which are ours: the count at the pipe (press on the catch, three times), calling the wheel (hold, let go, hold), and the Array board's copy of the Count on a table in his room (bible v0.74: give each ring's hoard to a tier until every tier is met, then write "Brennick, K. Tier Six. Owed: nine years." in black; the figures are provisional). Progress is in the ledger (`ring`), and the ledger's left page shows it.

**The memories from before** open from the things he keeps (`src/game/recall.js`). Each is a short scene staged in the engine, on its own set (`src/world/before.js`), with the people from before (`src/char/before.js`):

| In the room | Memory | When |
| --- | --- | --- |
| Mosi's drawing | **The First Fire**: Seren's sun, the washer, the binding at the Pillar. You walk Kael over to her. | Eleven months before the furnace |
| The riser by the engineer's door, on the ring | **Seren and the Line**, played as Seren: last bell is an hour gone and the bay is hers. Put a hand on Bank Seven, follow the line under the grating to a capped tee with an unnumbered wheel, ask old Orin where it goes ("They don't strike a line for that. They strike a crew."), touch Kael's knife on the board if you like, and go back and leave the tee shut. "Somebody will have to answer for it. Let it be somebody who knew." Told from outside, in the present tense, as canon says a flash in someone else's shoes is; Kael's two lines after are his. | Three weeks before |
| A window on the ring, over the lower rings | **The Line**: Tavi's fever in K-7, Nell, the plan; then Bay Three at second bell. You get past the Night Tallyman's lamp, hold E to cut the audit relay, and reach Bank Seven. "Kael. Did it work?" "Listen." | Four days before |
| The Watcher in gilt, on the ring wall | **Lift Zero**: the audit. The lift opens, Celestine comes down in light, the square kneels, Seren stands up. | The fourth morning |
| The tin | **Last Bell**: Bay Three, the heart-furnace, the eleven, "Balanced.", the tin | The furnace |
| The lamp | **The Table**: Pump Room Seven, Ilse, the wire, the eyes, standing up | Half a year after |
| His gloves | **No Gloves**: Brand, "Take them off.", and the pit, where you have to Turn his baton three times clean | Two years after |
| The blade with the hook, on his wall | **The Seat Knife**: last bell in Bay Three, forty-two days after the furnace. Mara counts Crew Three's knives back onto the board, Ivo and Orin hang theirs, and you walk Kael's to 307, beside the empty hook of 306, and hold E to hang it. "All seats in. Balanced." Then the night before the lift: in Brand's room he forges the hook onto the High Auditor's blade while you hold E on the tongs, and quenches it. "It is the blade she broke." | Forty-two days after; four years after |

Enter (A, or a tap) moves to the next line; Esc leaves the memory. A memory seen to the end is marked *Remembered* in the room. Every line, caption, narration and choice is quoted from the old game's scripts (`cinema.js`, `issue/story.js`, `ff.js`, `assay.js` and `part2.js` on the `sootborn` branch, and its story bible); nothing new is said in Kael's voice. The staging (where people stand, the shots, the pit as a thing you play), the sets and every look are ours and provisional; the colours are the old game's. The canon marks are now built: Ivo's goggles pushed up on his hair, Brand's grey beard, Seren's long dark hair under her band, Celestine's rayed gilt crown and the fine scar at her hairline (`hair.js`: `goggles`, `beard`, `crown`, `scar`, style `long`). Tier Six wears working clothes (`gear.js`, out of plate: `vest`, `braces`, `scarf`, `cuffs` for sleeves rolled to the forearm); who wears what, and every colour of neckerchief, is ours. Kael lies on the table with his arms let go along his sides; Tavi, sick in bed, lies with his hands folded on his stomach (pose `rest`, scaled to a child). Capes hang still indoors. The suite shows this cast with `suite.html?cast=before`.

*The places* follow the story bible where it describes them, and the rest is ours:
- **Ashgate Square** has the Lumen Pillar, the Watcher standard and Lift Zero. Galleries of Tiers 4 to 9 climb into the dark, with laundry lines and chains between them. There is a noodle stall and Ivo's cart, steam from the floor vents and soot always falling.
- **The Authority's screens** loop GRATITUDE IS BREATH, THE SURFACE BURNS, REPORT AIR THEFT and THE AUTHORITY PROVIDES, with the Watcher between them. The posters say REPORT AIR THEFT: 50 SCRIP and WORK IS WORSHIP, with "THEN WHO'S THE GOD?" scrawled under it.
- **Bay Three** has Valve Bank Seven with its sealed line, the branch nobody talks about (out from under the bank, under the grating, to a blind tee with a cap and an unnumbered wheel, and a caged work lamp over it; where it runs is ours), the seat board (Crew Three's three rows of numbered hooks on the face of the furnace's west pillar, by the doors, as canon puts it; 306 left empty), and the audit relay on the east wall across from the door. The heart-furnace has a real mouth that the doors close over.
- **Brand's pit** becomes a forge for The Seat Knife: a brick hearth under a hood, bellows, an anvil with its horn toward the fire, a trough to quench in, sparks off each strike and steam off the water. The forge itself is canon; its shape is ours. Orin, Crew Three's oldest, is new to the cast (grey, bearded; the look is ours).
- **Pump Room Seven** has the lengthened table, the three lamps off one arm, the tray and spool, the drip, the cot with his old boots under it and the nine chalk strokes.
- **Lift Zero opens onto something.** The doors part on a lit car (white panels in gilt beads, a ceiling that is all light) and the light runs out over the flags; the Auditor and her two wardens stand in it before they come out. Before this the light was drawn inside a solid wall and nobody had seen it. The car is ours; the light is the words' ("like water out of a broken main").
- **Rolled sleeves are rolled.** Below the turned band it is their own arm (`bareArm` in `builder.js`), for everyone in Cinderwell and for Kael with Brand.
- **The washer** is one shape everywhere it is seen (`src/world/washer.js`): flat, stamped, its edges filed; burnt in the tin, brass along the edge.
- **Brand's old halberd** stands in the corner behind Kael while he is told where not to be. That it is there is ours.
- **The hook is forged out of the blade.** The last hand of the steel on the anvil is one piece that bends further with each strike (`bend` in `buildPumpRoom`), to the same curve as the sword he carries.
- **What the words name is on them** (`src/game/onbody.js`: marks on skin, straps, wire, linen, thread; the shapes are ours). First Fire: chalk on their hands at the binding, and her sun painted on his wrist a ray at a time, the last ray last. The Table: the straps go over him, his boots are off him and under the cot, gold wire climbs his bound shins, the black thread is drawn out of his mouth, the leaf comes down to his eye, and he is wrapped in the dark.
- **The burns are Bank Seven's.** Kael's palms are clean in First Fire and until he turns the wheel in The Line (canon: "Those are Bank Seven. Those are the night I kept forty beds breathing."); the look at his hands straight after is ours. In No Gloves he now really has gloves on until Brand tells him to take them off: the code asked the model for `handR` and was given the bone of that name.
- **The fourth ring, close to** (`src/world/ringclose.js`; which words, and for how long, in `NEAR` in `ring.js`). On the nights he remembers in the Spire the picture goes to the thing for the part of the line that names it, and then back to his face: the bell plate down to its bare metal; the older porter's hand flat on the paint; the House boy's boots; the four and the nine in the greens paper; the stalk she put in with it; the thumbprint on Dray's handle; the worn place on the riser, and the second one if he took his glove off; the light under Aldane's door with her chair in it, and the year it is out; NOTED; his door not quite shut; his gloves, palms up; his boot over the line; the wheels and their foundry mark; the stair down the outside of the Spire; the window. OURS: how each is made, and the shape of the foundry mark (a furnace mouth in a ring), which canon only says is the same as Bank Seven's. Pictures are made while the screen is dark and let go at the end of the visit.
- **The army, and the last day close to** (`src/char/ranks.js`, `muster`, `crossing`, `lampCrowd`, `lampShots`, `endShot` and `pinOut` in `main.js`; `src/world/keepclose.js`). The words count forty of Violet and thirty of Teal, and the pictures now have them. A cadet is stood in a pose, gathered to four to seven thousand triangles with the colours painted on, and drawn many times over, one call for each pose; the first few of any crowd are still full bodies. They stand round the fire on night twenty-eight, come over the ford after Teal's standard, stand behind him on days twenty-six, thirty-one and forty, put their fists up when they chant, and line the yard at the Pinning. Three things that were only said have a close set: the blade broken a hand above the hilt, the gold sun on his collar, the keys. All of it is OURS as staging; the words are unchanged. Also: Kael no longer glows with a full fury through a cut scene, which washed his face out.
- **More of what he looks at, close to** (`src/world/closeups.js`, used by `inserts.js`). Night twenty-five: the gauge falls to two, shivers and holds, and climbs on the whistle; the board with the last three underlined; the letter in her fist; the patron's crate; the lamp with its shade off; Teal's four cairns. Twenty-eight: Corin's slate, with his sevens on it (the clue, for whoever looks). Thirty: the boots, the sun with the open eye, FOR THE VICTOR, the page torn out beside the washer. Thirty-one and forty-nine: the ribbon and seal, the nine cairns. OURS: how each is made, and the figures on Corin's slate. Cairns close to are stacked as the camp's are. Held upright, every close set is now wide enough for its words to fit; three are kept in memory at a time.
- **Night twenty-five, the pole** (OURS, staging): both hands on it, then down among the ones asleep, whose blankets all rise together ("Everybody breathes the same in the dark"). Kestrel's close shot moved: a stair tread stood out of her mouth.
- **K-7** has Seren's sun on the bunk wall and on the door.

*No clipping.* People walking in a memory steer round each other and never come closer than half a metre. Each set says what is solid (`blocks`) and where the floor rises (`height`, the furnace step). Feet follow the floor. Halberds are held upright in the world, not swung with the wrist. The camera is pushed out of anyone it would enter. A dev log, `GAME.recall.clips`, lists anything that still overlaps, and the headless test prints it.

**A run is the Assay, from night one.** Opening the Count plays nine rooms: the Pairing on night one, House Violet's camp on day three, five days of the war for the river, the night before, and then the Ford on day nineteen. A run takes about twelve minutes.

**The first time, it starts in the valley.** Before the first run, a short opening shows where this is, over Kael's own narration from the first game's Valley intro (canon lines only): the valley above the Rock, the vent stack on Teal's island, the board, House Violet's camp. A plate names each place. `?opening=1` plays it again.

**Night one: the Pairing, which teaches the game.** Canon: "They seal the ones nobody paid for in by twos." Kael and Dorian Aldane, sixteen, who shared his bread on the lift, are sealed in a stone room under a low balcony where fifteen Assayers watch from the dark (white hoods with a gilt band, gold eyes, white robes gilt at the hem, a stole in each one's own colour, boots burning blue). One comes out by "the other door". The first time through, the fight is taught one form at a time on a card at the bottom of the screen, with the button drawn on it: move, the three-cut chain, the dash, the parry (the card flares gold in the beat to press), breaking a guard with the boot, ram or Wide Cut, and the Breach. Dorian holds back while a form is being learned, and neither of them can fall during the lessons. After the last lesson he fights for real. Later runs play the Pairing as a short duel; `?teach=1` brings the lessons back.

**Day three: the camp by daylight, walked.** House Violet has not eaten in three days. Kael wakes with his hand on half a loaf and walks the camp: Petra Lune and her roll (Aldane, D. in a box), Oswin Hale and the wet wood, Corin Ashby's count of the lamp oil, a cadet who has not slept, the Sisters Vey reading the board, the cairns, the tents, the standard and the Assayers' cache. Three things to do, in the story's order. First, the wood: Thorne is sitting on it, and the fight is bare-handed ("Blades down"). Second, the pump house, its lintel cut with the names of every Assay; hold **E** to work the wheel, and the water comes up warm. Third, the fire, at dusk: strike, strike, breathe (**E E V E E V**). Then they come to it, and he sits down with Oswin (ten more health for the run), Petra (a memory) or Corin (each day starts with a quarter of the reserve). Every line on the day is quoted from the story: the camp mission and the daytime walk. Where people stand, the pump house model, the wheel and the keys are ours, and so is what each sitting gives.

**What each of them is doing** (ours: staging only, no new words; each read from that person's own lines). On day three nobody stands about:
- **Thorne** sits on the woodpile, as the narration finds him. He gets down off it for the fight.
- **Oswin** brings a practice blade up and down on a wet log that will not split, and looks at it after.
- **Petra** writes on her slate, and her head comes up off it to watch Kael ("One is watching you do it").
- **Corin** counts under his breath and glances over at the cache where the oil is kept.
- **The cadet who has not slept** holds her fine, cold cloak round herself, shivers, and keeps her eyes on the cairns.
- **The Sisters Vey** stand the same way with the same face and look together, at where his feet are, never at him.

On night twenty-eight:
- **Corin** does not look up from his slate, even while he answers.
- **Oswin** keeps his weight off the right leg the Vey girl opened.
- **Merrow** watches Kael the whole time.

**Spar.** The ledger has *Spar: the forms*: the sealed room, Dorian and the lessons, as often as wanted, not for the record.

**Reading the fight.** The buttons are listed down the left of the screen, drawn as they are on the device in use (keycaps on a keyboard; coloured faces, shoulders and triggers on a pad); they switch the moment the other device is touched. The Breach and ELEVEN rows sit dim until the reserve can pay for them. When it can, the row lights, a gold banner at the bottom left says BREACH or ELEVEN with its button, the word rises once in the middle of the screen, and Kael's plate takes a gold rim. Every memory slip says under its own text what it does in play, with the buttons drawn in (for example *A hit after a parry is stronger: parry as his blow comes, then cut*).

- **The war for the river.** Canon gives the shape of it, in Kael's own narration from Sootborn: "Teal holds the river. For twenty-five days we have been taking each other apart." and "House Teal. Forty blades." The Valley on day forty (the one mass battle canon stages) gives the rest: Violet cadets beside him, Teal cadets and lancers in waves, and none of them hard to put down.
- **Three kinds of day.**
  - *A skirmish*: a patrol met alone. Seven to fourteen of Teal, four on the field at a time.
  - *The line*: Teal in strength, sixteen to twenty-seven, up to seven on the field, coming from more than one side. House Violet stands with him: two or three cadets who each hold a man but do not win the day.
  - *A blade of Teal*: one trained blade with a file of cadets about him.
- **Doors.** Three of the six days are a choice between two: each slip shows the day, the ground, who is there, whether Violet is with him, and what the day brings back (a memory, or bread and water for a third of his health).
- **The rank and file are weak, and there are many of them** (and no longer all alike: see "The ordinary fights" at the end). A cadet goes down to the three cuts of the chain or one Wide Cut. A lancer thrusts from beyond a sword's reach with a long blade and a long wind-up. A picket holds a guard that has to be broken. A trained blade parries, and wears gilt at the shoulder. Only Vant is a set piece.
- **Places:** the wood line, the upstream bank, the white ribbon, the river meadow between the camp and the water, and (ours) the shallows on the gravel bar, Teal's bank across the ford in front of their standards, and the bend downstream on the far side (a new clearing, `GLADES` in `world/terrain.js`). `?seed=` fixes the whole run.
- **Hours and weather** (ours): each war day is drawn at an hour, and early days lean to the morning, later ones to the end of the day and the weather: dawn, morning, noon, under cloud, a river mist (the fog closes in), late-afternoon gold, dusk, rain (the storm's rain without its lightning), and later in the run a thunderstorm (`thunder`). The door cards and the day's card say which. `?arena=` and `?hour=` force them for development.
- **Lightning** (ours, `src/world/ford.js`): a forked channel drawn as a ribbon turned to the camera, with a glow in the cloud it came from and two to four strokes down the same channel. The whole valley, the sky and the screen are lit with each stroke, and the thunder comes after it, sooner and louder the nearer the strike (procedural, `src/game/audio.js`). About one strike in six comes down just off the field, with sparks, steam and a shake. It falls in the thunderstorm hour and on day thirty-one; most dry dusks have heat lightning far off in the cloud and no thunder.
- **The moments between days** (ours: shots, cards and sound only, no new lines): when a day is won, a low shot on Kael, then a crane up and back over the field while the clerk's entry for the day (House Teal's number, felled, the time the day took, the blood it cost) is written in and sealed. Bread and water puts him on one knee with the health filling back. When a memory comes back, the camera closes on his face and the colour goes to the colour of before. Choosing the next day shows each door as it would be: the ground, the hour and the weather, from above, while that slip is looked at. A war horn opens each day (a chord at dawn).
- **Memories are the powers.** A day brings one memory back, chosen from three slips. Each changes how Kael fights for the rest of the run (`src/game/run.js`): for example *Aim it up* makes the leaping overhead a launcher, *More* fills the reserve for each man felled, *The washer* gives one more second wind. Fifteen in all; eight are known at the start. **The memories from before bring eight more.** Going back to one in the room, to the end, brings its power into the runs from then on, said once on the way back to the desk. Each slip quotes a canon line from that memory's own scene; what it does is ours: *A balanced seal* (the First Fire: the guard holds four blocks), *A sliver* (The Line: four seconds out of reach and health comes back slowly), *The soot has a spine* (Lift Zero: twice the weight before a blow staggers him), *Don't stop breathing* (Last Bell: the second wind brings back all his health), *Something to climb* (the Table: each man felled adds one to his health and its limit), *Not where the halberd is* (No Gloves: the dash is ready twice as soon and a blow it slips fills the reserve), *The bank hook* (The Seat Knife: a man the line brings in takes the next cut at double weight) and *Somebody who knew* (Seren and the Line: Violet's cadets beside him take half the harm and hit half again harder).
- **The night before.** At the camp he either sits at the fire (half his health back) or keeps the watch (another memory).
- **The Ford** is always day nineteen and always single combat with Vant. The full canon intro and outro play the first time; after that they are short.
- **Death is the memory breaking.** One second wind (Seren), then he is back at the desk. There is no reset and nothing is lost but the thread.
- **The ledger persists** (localStorage). Every run is entered, won or lost, and each line written counts toward recalling more memories for later runs.

**The crowd.** A House has forty on its roll. Two cadets are sculpted for each House at a lower detail, their pieces merged into a few meshes, and the rest of the line are copies that share that geometry and own only their bones, materials and wear (`src/char/crowd.js`). A copy takes a few milliseconds to make. Eight of Teal and three of Violet are built on a desktop, six and two on a phone, and a fallen body is reused once it has lain a moment.

**The valley's backdrop.** The firs on the slopes are drawn whole: a bug in how their tiers were welded (an indexed cone read vertex by vertex) had left most of each fir's needles missing, so they stood as bare poles. Beyond the slopes, two rings of ridges (ours) fill the horizon: a near, wooded one and a far, higher, paler one, both going into haze at the foot and coloured from the hour. In mist the far country is gone, and in rain and storm it is faint (`src/world/ford.js`).

**Background tricks, for looks and for cost** (`src/world/forest.js`):
- *Two crowns per broadleaf.* Each oak and birch is built twice from the same random numbers: whole, and with its lobes at a quarter of the faces. Ground cells more than 30 m from the camera draw the light one, so the shape does not change, only the cost (in the fight view, broadleaf triangles are roughly halved).
- *Grass only where it is seen.* Grass cells past 36 m from the camera are not drawn; inside that, tufts shrink to nothing toward the edge, and past the middle distance a growing share of them (picked by a hash of where they stand) are dropped, so the far grass thins out before it ends.
- *A painted far forest.* Past the last real trees, one ring of about three hundred cards (two firs and a broadleaf painted once on a canvas) stands round the valley's edge, each turned to the camera in the vertex shader, alpha-tested, fogged and coloured from the hour. About seven hundred triangles in all.
- *Light in the leaves.* Two terms in the foliage shader: the sun through the leaves when it is behind them, and the sky along the edge of a crown. No extra pass.

**The people in the opening scenes** (OURS: how they are staged; every line is still quoted from the story):
- *Conversations.* Whoever is speaking moves their mouth on the line, and their face goes with what the line says (read from the words, as Kael's narration is). The people standing near turn their heads to the speaker, and a speaker nods a little on their words. The camera cuts between a medium close-up over Kael's shoulder and the reverse shot onto him, both from the same side; a narrated line holds whichever shot is up. In the valley a shot is pushed out of anything solid (a tent, a trunk, the pump house) and out of anyone standing between it and the face it is on.
- *Faces at rest.* Petra, Oswin and Thorne now have faces that change. Petra is level, Oswin worried, Corin pleased with himself, Thorne stern; after Kael beats him, Thorne stands slumped with a worried face.
- *Stances.* New poses for standing about: arms folded, one hand out while talking, a slump, and a blade held low. Petra, Corin and Thorne fold their arms, the cadet who has not slept slumps, and a speaker opens a hand on the longer lines. One stance passes into the next instead of snapping.
- *The Pairing.* Dorian holds his blade low until the fight starts. Both of them look up at the gallery when the voice speaks, then back at each other. Afterwards, Dorian says his last line from the floor with his face turned up to Kael, while Kael stands over him with his blade down. Kael then watches the door they carry Dorian out by, and on the last line he looks down.
- *The opening.* On his three lines Kael looks out over the valley, then up the way the lift came, and on "THEY THINK I AM ONE OF THEM." at the camera.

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

- *The weapon:* the blade with its hook. Canon has two rulings: v0.43 says "straight blade through training and the Assay; the hook from the night before the lift onward", and the later v0.66 says "The blade shows its hook from the Assay on". Where canon conflicts, the newer version wins, so Kael's blade ends in a hook here: the last hand of it curls back toward the edge (the first game also drew it hooked from era 2). The bronze valve ram is lit on his off forearm. The hook line is the rigging line from the valve banks; canon says it "comes with training", so he has it. Dorian and Vant fight with blades, as in the first game.
- *The move list* is the first game's for era 2, every move on it (and none from later eras): strike up to three (the chain: cut, reverse cut, leaping overhead), the heavy (strike held: breaks a guard, launches), kick up to three (the third is a roundhouse; kicks break a guard), the boot (kick held: sends him flying into the others), the dodge, dash strike and flying kick (dodge, then strike or kick), the guard (held: three blocks, one back every 2.2 s; a heavy blow goes through it), the parry (guard tapped as he swings, then strike to riposte), the jump (clears sweeps and the long cut), air cuts, the dive kick (bounces back up), the plunge (dodge in the air: down fast, a heavy blow on everyone within a stride and a half), the hook line at range, the ram up close (heavy, with a shockwave that shoves the men behind), the headbutt or throw (guard + kick: an ordinary man is thrown, a heavy one takes the headbutt), the roar (guard + hook: nine seconds between, a fifth of the reserve, the small ones stagger, a big man loses his wind-up and his guard, and Violet shouts "WITH HIM!"), the Wide Cut (guard + strike, everything round him) and Breach (guard + jump). The roar and the ram each bring their line from the first game once a fight ("THEY TAUGHT ME TO KNEEL QUIETLY. I UNLEARNED IT." and "A VALVE RAM. IT WAS BUILT TO MOVE IRON. PEOPLE ARE EASIER."). Breach costs half the reserve here, where the first game used a cooldown; that is ours.
- *The Turn* (eras 1 to 4): "Never give ground. Do not stop the pressure; turn it." A parry carries him behind the man, and the next cut is the rising one (the riposte).
- *Breach* is new at the Pairing, as it was in the first game ("NEW: BREACH"), which is why the Pairing teaches it.
- *ELEVEN:* the reserve full and the cut held. Eleven blows, one for each second the furnace doors stood open. At the Ford it is called THE CROSSING. All eleven blows are moves from the list above. The reserve fills on blows given and taken, shows gold on Kael and never red on the screen, and the Pairing opens with a tenth of it, as in the first game.
- *The hook, by canon's rule:* an ordinary man is pulled off his feet to land in front of Kael, reeling. A man too heavy to move stays put, and the line takes Kael to him, inside his guard. (Which men count as too heavy is ours: Vant only.)
- *Weight:* a heavy blow lifts a man once and a blow on a falling man drives him down. He does not hang in the air without the boots.
- *Not yet his, so not in this game:* the Shaft Drop (late Assay, day 31), the boots and what goes with them (flight, hauling a man up, the slam; day 31), the Count (the Spire), the five-beat chain (the High Docks). The memory that counted eleven blows is gone for the same reason.
- *Ours, not canon:* the poses and timings of every move, which men are heavy enough to take the headbutt instead of the throw (Vant and the trained blades), how far the plunge and the roar reach in metres, and the guard's walking pace.

**Kael's face, from canon.** His face is drawn, not sculpted, so each expression is a drawn face painted once and swapped on a frame, as a drawn key is swapped in stepped animation; it never slides from one to the next. The reading of him is canon's; which face goes with which moment is ours.

- *The frown.* The first game draws the valve tech with a smirk and the gilded cadet with a frown. In the Assay he is the cadet, so his face in a fight is the frown: brows down and drawn in, lids a little heavy, the mouth turned down.
- *Held, not shown.* "He never says he is angry; he describes what he does with it." The anger stays in the brows and the jaw. Teeth show only on a blow, a hit, or in ELEVEN.
- *Banked.* "I BROUGHT IT UP THE LIFT WITH ME, AND I BANK IT." A full reserve opens his eyes wide on the man with the jaw set and the mouth shut. In ELEVEN it is let out (teeth, eyes wide, and the roar on the tenth blow), because canon asks that there "the hero's pain and anger must land".
- *Their face.* Outside a fight, and on "SEREN WOULD NOT HAVE KNOWN ME...", he wears the Accredited's face: level, unreadable ("THEY THINK I AM ONE OF THEM.").
- *Grief* shows only in the brows and the lids, with the eyes down: on "I WAS NOT BORN ONE OF THEM..." and the lines after the Pairing.
- *The valve tech* surfaces for a moment, one brow and one corner of the mouth, on the lines with his old humour in them ("HE HITS LIKE A TALLYMAN...", "MARA USED TO SAY...").
- *Ours:* the face for each move (a cut, a heavy blow, the roar, a hit, down, getting up, low on health), how often he blinks, and where his eyes go.

**Everyone else's faces (ours).** The same drawn faces now go to the people he meets. Dorian fights worried, and frightened once he is losing: canon has him "only trying to last". Vant fights amused until he is hurt, then stern, then worn. Rank-and-file cadets keep one face. In the memories, everyone from before has a resting face (Seren and Ivo easy, Mara and Nell worried, Celestine amused, Brand and the Wardens stern), and the scripts change it on their lines: Seren's fear at the Authority's seal, Tavi's fever, Brand's grief over the welder, Celestine's smirk at "the soot has a spine". Whoever is speaking moves their mouth, in drawn mouth shapes swapped on a stepped beat, for about as long as the words would take to say. The talking conversations are shot over the listener's shoulder, from where the two actually stand, so the speaker's face is in the frame. New faces: `warm`, `sick`, `cool`, `stern`, `worry` and `fear` (`char/expression.js`); the suite shows any face with `LAB.expr('warm')`, or `LAB.expr('warm_t')` for the face mid-word.

**Not for the record.** The ledger also opens the Ford alone (the duel with its full intro, which restarts a little easier if lost twice) and the cadet melee (Teal cadets two and three at a time, replaced as they fall).

What is canon and what is not: the calendar, the desk, the Ford, the war with Teal for the river, Teal's cadets and lancers, Violet's shouts ("PUSH!", "FOR VIOLET!", "WITH HIM!") and every quoted line are from the story bible or from Sootborn itself. The Pairing (line, Dorian, the sealed room, the fifteen, the other door), the camp's board, roll and fire ring, and Oswin, Petra and Corin are canon; Dorian's look, the room's shape and lamps, the lessons, and the camp's rewards are ours. Using the Valley narration as this game's opening is provisional. Which day was fought where, the picket and the trained blade, the numbers, the memory effects, bread and water, the fire-or-watch choice and the clerk's room and dress are provisional and carry no new lines in Kael's voice. Only House Teal is shown: canon names the other ten Houses and never shows them.

### Memories: the look pass

- Each memory opens on a title card with its name and when it happened, so the screen is never black while the people load.
- Over-the-shoulder shots use a longer lens, so faces are larger and the background is softer.
- The square: the puddles look wet (a ragged edge, a dull reflection) instead of black discs. The Lumen Pillar is glass panes in mullions instead of a flat glow. The dust motes are soft and fade when close to the camera.
- The Line: the two cameras that sat outside the bay wall are now inside, so the walk to the relay is no longer black.
- Lift Zero: the light from the open lift is halved, so the walls no longer go flat cream. The Table: the tabletop and lamps are toned down, so the table is no longer pure white.
- A caption from the last scene no longer carries over into the next memory.

### Memories: people between the lines (staging only; no words changed)

- **Each person stands their own way.** Weight on one leg, uneven arms, and for some a wrist held in front or a thumb at the belt. Every few seconds they resettle.
- **Listeners turn to whoever speaks, each at their own pace.** Friends sometimes nod. When nobody speaks, eyes wander to whoever stands near. Kael's eyes stay where the script puts them.
- **Faces follow who is talking.** When the Authority speaks, Cinders whose face the script left alone show worry.
- **Story beats are acted out:**
  - Last Bell: the hum goes through Crew Three from the back row, fear when Hollis falls, the heat hits the back row, grief when the doors close.
  - First Fire: Mara and Ivo at the binding, and Seren's finger on Kael's wrist.
  - Lift Zero: the square reacts to Crew Three being named, and every head turns to Seren.
  - Seat Knife: the crew's eyes go to the empty hook.
  - Seren and the Line: Seren lays her ear to the pipe.
  - The Table: Ilse works her way along the table (shins, throat, hands, eyes), shot from across so she faces us.
  - The Line: the bunk room looks to Tavi.
- **Speed:**
  - Background people (the crews and the Wardens) are built with fewer triangles, about 13% less to draw in Lift Zero.
  - The bay is lit by three lights instead of five.
  - Quick camera moves over long distances are cuts, so the camera never flies through a crowd.

### Memories that come back (`src/game/glimpse.js`)

- **When Kael says or thinks a line that calls something back, that picture flashes up behind the words** and fades again. The list is `GLIMPSES`: a phrase from a line already in the game, the still it calls, and the memory it comes from.
- **A still from a memory only shows once the player has seen that memory to its end.** Until then the line plays as words alone. The more memories played, the more he sees.
- **In a fight the flash is faint and the middle of the screen stays clear.** It never covers a story plate.
- **The eleven:** seven of the eleven cards have a picture behind them. ONE, TWO, FOUR and ELEVEN stay words in the dark, because no scene in the game shows them.
- **Picking up a memory in a run** shows its still for about two seconds (`CARRIED`).
- The stills are frames of our own memory scenes, in `plates/`. The words are canon and unchanged. Which picture goes with which line is ours.

### Memories: shown, not only told (staging only; no words changed)

- **Light:** a soft light from behind lifts faces off dark walls. When someone is lit from behind, as Celestine is in front of the open lift, the light on the face makes up for it.
- **First Fire:** people in the square carry paper lanterns. The washer is seen in Kael's palm. The binding is at the Pillar with the crew round them. Phones get four extra people instead of seven.
- **Last Bell:** ash settles on hair and hands, and it is seen landing on Kael's palm.
- **The Table:** his burned palms are shown as Ilse talks about them.
- **Seren and the Line:** her palm lies flat on the pipe, and one finger reaches his knife on the board. Tavi lies under a blanket, his head on a real pillow.
- **The Line:** Kael's hands are on the wheel while the line shudders. Her sun is painted on the bunk wall.
- **No Gloves:** Brand's room has its fourth wall, so Kael no longer stands against black.
- **The Assayer's end:** Voss bleeds where the line says he does. The blood was always meant to be there, but was being marked in the wrong place.
- **The Keep's end:** the circlet lies clear of the words, with Lucan's face over it and Kael standing behind. Anyone kneeling in plate now has their knees on the ground.
- A line left over from a fight no longer sits across a title card.

### The loop, start to desk (staging only)
- **When the memory breaks:** the men he was fighting stop where they stand and look at him, and any swing still in the air is let go. The camera starts low on him where he fell, then cranes up and away while the colour drains out of the frame. The card and the record follow, and the colour comes back at the desk.
- **Day three:** its card goes up before the camp is built and stays until the camp is ready, so there is no stretch of black between night one and the camp.
- **The Pairing's end:** the last close-up on Kael is taken from below his eye line, so the lit gallery stands behind him rather than a dark wall. The Pairing's lessons and its health floor end with the Pairing, even when a run skips past it.
- **The desk:** the room camera sits a little further back and higher, so Sorrel's head clears the place title.

### The bosses, each met their own way (staging only; canon words unchanged)
- **The Sisters Vey:** both in one frame, the same salute at the same instant; then Kael, with the empty meadow at his back.
- **Corin Ashby at the circle:** the camera goes round the ring of them with the fire in the middle, then finds Corin's face low across the fire; Kael's line is quiet, no flash.
- **Halden Voss:** the storm first, low with the sky in frame and lightning; the camera comes down onto him; thunder on "Nobody touches an Assayer".
- **Lucan Aurel:** from under the court, his mother's chair first; then Lucan close and closer on "his mother's smile", and her, the same smile, up in the court.
- **Life:** day-three folk out of his reach glance at each other and at him passing; the ring people break their fixed gaze; the Assayers' hoods follow the Pairing.
- **Lighter rank and file:** the pool cadets carry a coarser head and hair (77k to 59k triangles each); named people keep theirs.

### The sky and the far country (cheap, no textures)
- **Clouds** are drawn in the sky shader as a flat deck seen in perspective: three noise lookups, a fourth one step toward
  the sun for the lit side, and a bright edge where the sun is behind them. How much of the sky is cloud goes with the hour
  (a few at noon, a lid in rain and thunder). **Stars** and a clean **moon** come out at night; they are hashed in the same shader.
- **The hills** have folds in them and are lighter on the faces turned to the sun; the hills with the sun behind them get a
  bright line along the crest. **A line of trees** (one ring, one draw) stands between the valley and the hills, firs and
  broadleaves of different sizes.
- **Cloud shadows** go over the ground and the trees on bright days: two noise lookups in the shaders already there.
  None in mist, rain, overcast or at night.
- **Birds**: seven, wheeling high over the valley by day, one draw for all of them.
- All of it is outdoors only; the Pairing room, the keep and the stack are as they were.

### Kael's voice
- Recorded (ElevenLabs) from the canon words: the 64 lines he says aloud (`voice/kael-lines.md`, clips `K01`-`K64`) and
  398 lines of his inner voice: his thoughts, the opening, and every caption and fight line in his voice
  (`voice/kael-thoughts.md`, clips `T001`-`T398`). The clips are in `voice/kael/`, beside the page.
- `src/game/voice.js` finds a clip by the words: a spoken line by its exact text, a thought or caption by its letters and
  digits only (so a caption in capitals finds the same clip). A line whose words change goes silent until re-recorded.
- Subtitles, captions, the fight lines over his panel and the finisher card all play his voice; a line or caption stays up
  until he has finished; skipping a subtitle stops him; the music steps back while he talks. Hints are never voiced.
- He plays through the game's own sound engine (Web Audio), unlocked by the first tap, not one `<audio>` per line: a phone
  starts an `<audio>` only straight after a tap, so lines that come up on their own (the opening, the Pairing) were
  silent. Clips are fetched and decoded a line or two ahead; only eight decoded clips are kept at a time.
- The memories' narration ("You scream her name…") is his voice too, telling it to himself (OURS), with the last of what was text only: 111 lines,
  `voice/gen/rest_lines.json`, clips `T439`-`T546`, `K68`, `K69` and Corin's `11`.
- The rest of the cast: `voice/cast-voices.md` lists every other speaker's lines in the order they come in, with how
  each should sound; the paste files are in `voice/cast/`, and the clips go in `voice/cast/<who>/01.mp3`... (numbered as in
  the paste file). A line plays in a voice only when the name over it is theirs (`WHO` in `voice.js`), so a "Noted." from
  Sable never borrows the clerk's. Fight taunts pass the foe's name to `ui.taunt`. Recorded so far: Dorian, the Sisters Vey, Petra, Oswin, Corin, Thorne and the Violet cadets.
- The clips travel in packs (`voice/packs/`): one for what Kael says, one per part of his thoughts, one per person.
  `voice/gen/gen_voice.py` writes them with `voice.js`, which slices each clip out of its pack. A published page may hold only
  512 files, so the page carries the packs, not the loose clips (those stay in the repo as the sources).
- `sound/sfx-wanted.md`: the sound effects worth recording to replace the synth ones, with prompts.
- Without the `voice/` folder the game runs as before, silently.

## Accounts and saving

`src/game/run.js` keeps a list of accounts under `gar.profiles` and each account's ledger under `gar.ledger.<id>`; a ledger from an older build (`gar.ledger`) becomes the first account, "Ledger 1". The accounts screen (`src/game/accounts.js`) opens after the welcome note and from the ledger: pick one, make a new one (named by typing; a pad keeps the default), rename, or delete (pressed twice). A run is written into its ledger at the start of every day (`checkpoint()`: the rooms as drawn, what he carries, second winds, health and the run's flags); **Save and leave** on the pause card keeps it, **Continue the run** on the ledger takes it up again at that day (`resumeRun()`), and **Give up the run** closes it as unfinished. Beginning a new run gives up the open one.

## After the Ford (day twenty-six to the last day)

The run goes on past the Ford (there is no separate start for it any more; `?at=N` and `?night=id` still open on it for development): the five set pieces after the Ford, in order, with the nights between and bread or a memory between them. Taking the Ford gives a second wind for the rest. Text is in `src/game/bosses.js`, the people in `src/char/assay2.js`, the Keep in `src/world/keep.js`.

| Day | Fight | How it is fought |
| --- | --- | --- |
| Twenty-six | The Standard: Ansa and Oria Vey | A pincer. Each keeps to the far side of him from her sister; when one cuts, the other's cut follows a beat later. |
| Night twenty-eight | The Lamp: Corin Ashby | Quick and frightened. The circle by the fire, watched: "forty of them round the fire, thirty Teal at the edge of the light" (canon). Violet stands two deep behind the people he can talk to, Teal further out, posed once and left standing (`lampCrowd()` in `main.js`; how many and where is ours). |
| Thirty-one | The Assayer: Halden Voss | First in the air (the timeline: "in the air and then on the ground"): he hangs on his boots over Kael's head and circles, then comes down on him and stands planted a moment before going up again (`fly()` in `ai.js`; the pattern is ours). Kael's cuts from the ground pass under him: jump to cut him, or catch him where he lands. When planted, the halberd is planted: a cut from the front is turned and answered. A kick, a guard-breaker or the hook line opens him for a few seconds. At half he is On the Ground: no stance, and his blows come in threes. Kael wears the white cloak from here. |
| Forty | The Valley | A battle: thirty of two other Houses (red sashes), five of Violet beside him. The reserve fills when the second half of their line comes on. From here he wears the Assayers' boots (see **Flight** below). |
| The last day | The Keep: Lucan Aurel | He cannot be beaten down: his health stops at a fifth. ELEVEN, begun once he is at half or less, breaks his blade and puts him on his knees, in front of his mother: the High Auditor sits on the dais with a Warden and his halberd either side (`court()` in `main.js`; her dress is ours). |
| The last day, after | The Pinning: the Auditor's Blade | Her own champion, sent down the steps for her curiosity. He has the boots too: when Kael goes up he rises after him and cuts twice in the air (`air()` in `ai.js`). He does not die; he yields. Then she comes down and pins the sun on Kael's collar while he kneels, with Lucan on one knee at the side (`pinOut()` in `main.js`). The run ends there. |

Canon: every title, caption, taunt and line of Kael's is quoted from the old game's fights, and each pattern is the old game's for that fight. Ours and provisional: the numbers, the staging, the Keep's look, and the looks of the Sisters Vey, Corin and Voss. Ours and provisional, also: the Blade's look (grey, in her ivory and gold) and where everyone stands at the pinning.

### Flight (the boots, from day thirty-one)
Hold jump to burn the boots: he rises (to about three metres) and flies while the charge lasts (six seconds; it comes back on the ground). The stick steers; flight has weight: he builds to about twice his running speed, carries it through turns and brakes when let go. At the edge of the fighting ground a flying man turns along it instead of stopping (`edgeSkim()` in `fighter.js`).
- **The body:** hanging, he is upright with the legs let down and the blade ready (`hover`); at speed the whole body is laid forward about the hips, banked into the turn, legs straight and trailing, blade swept back (`fly`; the lean is `tilt()` in `fighter.js`, the root pitched and rolled). In a blow the lean mostly comes out so the cut reads. The jets burn blue-white at both soles, thrown back at speed (`bootJets()` in `main.js`).
- **In the air:** dodge with a direction is a **burst**, one hard shove along the stick (spends charge; a breath of no-touch). A cut at speed is the **passing cut**, flat and wide, carried by the flight. Dodge with no direction drops him blade-first; the **slam** grows with the height he fell from: wider, harder, a ring of dust thrown out.
- The Assayer and the Auditor's Blade fly on the same body and the same poses.
- The movement is inspired by how the books we draw on use flight: speed, the body laid into it, hard turns, dives onto men from above. No names or terms are taken from them.



**Night twenty-eight, the Lamp** (`NIGHTS.lamp`), is the old game's `MISSIONS.lamp` and its Circle, walked in our camp: seven things to ask and look at (Petra, Merrow, Oswin, Corin, the stores, the ridge path, the quartermaster's tent), then the fire, where everybody stands and he says one name. Corin is fought at the fire and may be kept or turned out (`run.corin`). Merrow or Oswin is the wrong name (`run.lamp`): Corin reaches his pickets and it is fought on the ridge against three, and he can only be turned out. The one he sat with on day three (now kept in the ledger) has a line of their own in the Circle. Every line, objective, toast and choice is quoted. Ours: where things stand, and that the wood line stands for the ridge. Not carried yet: the nine Teal who leave with Merrow, and Oswin's goodwill, change nothing later.

**Night forty-nine, the Last Night** (`NIGHTS.last`), is the old game's `MISSIONS.eve`: no enemies, four who are awake (any three will do), a choice of two answers to Lucan, then the fire and Dorian's bread. Every line is quoted as written. Ours: where they stand, who is sitting, and that Lucan is at our end of the ford.

**The roster** (`src/game/book.js`; the Roster button on the pause menu) keeps what he has heard and seen, in the ledger, from run to run: the cast (everyone he has spoken to or fought, with what they said), what he has learned (each thing looked at, scene by scene), and the story (each beat's card and the lines that open and close it). Nothing is written for it: an entry is the lines the game showed, as shown, and it is a blank bar until then, with a count of how many there are to find. The lists are built from the scenes' own data, so a new scene is counted without being listed. It covers day three, the Ford, the five nights, the set pieces, the vent stack, the fourth ring, behind the painted line, and the memories from before the Assay (a fourth list, in the order they happened). It opens from the pause menu in a run and from the ledger on the desk.

**Day thirty-one, the vent stack** (`STACKDAY` in `src/game/stackday.js`; room kind `stack`, after the Assayer) is the old game's level `stack`: Voss's boots are dead, and an Assayer charges them at the top. Teal's pickets at the foot, the first turn at twelve metres, a Warden of the dais at the second, then the crown, the collar and the edge; things to look at on the way. Every line is quoted as written. The foot is the island as it stands (the stack there now has the keeper's stair on it); the two turns and the crown are a set of their own (`src/world/stack.js`), with the valley drawn below. Ours: how the platforms and the crown are built, who stands in for the old game's enemies (pickets, a cadet and a lancer, a Warden's body from the night rounds), the cameras, and the labels on the things he can look at. The boots are live from the collar on. `?night=stack` opens on it.

The other three nights are walked, as day three is: only his feet answer, and a press near a thing is a look at it. A gold mark hangs over what the night wants next.

| Night | Where | What he does |
|---|---|---|
| Twenty-five | The Island (before the Standard) | Across the ford to Teal's island. Shut the lamp valve at the pump house, where the apprentice at the stack (Kestrel Dray, unnamed) speaks to his back; the lamps go out; take Teal's standard; run for the ford before the stack relights them. Three pickets walk the island while the lamps are lit, two once they are out. |
| Thirty | The Dais (before the Assayer) | The top of the keep at night. Read the grading book and the viewing glass, then find his own page in the roster and tear it out. Two Wardens walk it. |
| Thirty-one, after dark | The Cloak (after the Assayer) | He walks into the camp in the white cloak. Those he speaks to fall in behind him; at the far end he breaks the ribbon on the cache. |

**Teal's island is laid out once**, in `src/world/isle.js`: where the stack, the pump house, the tents, the standard, the lamps, the cairns, the crate and the sleepers are, and the circles a man walks into. The props are built from it, the ground is worn by it, the night's stops and rounds are written against it, and `node tools/isle-check.mjs` says if a stop, a round, a spawn or a bedroll has come to stand inside something, if two big things are closer than a man can pass, or if a stop cannot be walked to. Everything on it is from the words (four lamps, three tents, the captain's cadets ranked one to forty with the bottom three underlined, a cook-fire that is an Assayer's lamp with the shade off, thirty cadets asleep, one wheel at the foot of the stack); where each stands, how big the island is (about 28 m by 17) and the ones asleep outside the tents are OURS. The lens goes round the stack when it would come between it and him. The apprentice is seen at the pipe, one hand flat on it, as he says so (OURS, from the line). A picket's lamp hangs from his hand.

**House Violet's camp is laid out once too**, in `src/world/campsite.js`, with `node tools/camp-check.mjs` to say if a stop cannot be walked to or somebody is stood in something. What is in it is from the words: the campaign chest with its crest, eleven changes of linen, the comb and the book of forms in one open tent; the child's slate propped on the bedroll in the other (on night twenty-eight, the boot set to dry); the stores under an oilcloth beside the woodpile, twelve flasks until night twenty-eight and nine from then; his pack on day three, with half a loaf in a lift ticket; the cache as an open crate under its ribbon; BALANCED on the top stone of each of the first two cairns, half scratched out. OURS: where each stands, the three closed tents behind, the moonlight on camp nights. The lens goes round the board when he stands to read it, as it does round the stack.

**The ground remembers a fight.** `src/world/trample.js` keeps one small map (128 by 128, over 26 metres round the arena) of where people have trodden: which way the grass was pushed, how flat it lies now, and how worn the ground is. The grass and the ground both read it. Blades bend away from feet and come up again in a couple of seconds, stay down under anyone lying on them, and where people keep crossing the earth shows through. A slam and a near lightning strike press a ring. It is wiped when a room begins. At its worst (all of it worn, ten people) it was 0.18 ms a frame on the build machine; it has not been timed on a phone.

**The wood line** has been cut: stumps, a trunk half sawn, a short stack and chips, with silver driftwood at the bend (`FELLED` in `campsite.js`). The words only say that is where the firewood is; what is lying there is ours. Thorne's cloak, folded on the pile while he fights and after, is ours too.

**No shot goes underground.** In any cut the camera is held above the hill and the river (`G.cam.solid`), as it already was out of tents and trunks.

A picket or a Warden sees about three metres ahead in a cone drawn on the ground (it turns red as they notice him); being seen sends him back to where he came in, with the old game's lines. Canon: every card, objective and line is quoted from the old game's missions for those nights (`raid`, `dais`, the walk that opens THE CLOAK), and the order of each is the mission's. Ours and provisional: where things stand, sight ranges and patrol routes, the run's clock (six seconds and a little more each try), the label "The apprentice", her grey coat's cut, and that the Assayers' dais is the keep's top. The river now opens into a pool round Teal's island, with a ford to it from the south bank (`ISLE` in `world/terrain.js`); Teal's tents, lamps, standard, cairns and pump house stand on it in every scene.

Dev: `GAME.dev.startRun(2)` starts it; `?at=N` opens it on fight N (0 to 4); `?night=island`, `?night=dais` or `?night=cloak` opens it on that night; `GAME.walkAct(id)` acts on a spot or a person by id.


On the Island and the Dais: kick throws a pebble the way he faces, and any lamp within earshot walks over to look, stands a moment, and goes back to its round. The valve, the standard and the roster are held, not pressed. Anything solid between a lamp and him (a tent, a crate, the stack, a lectern) hides him. The hint line is the old game's; the distances and timings are ours.

## The country (the places themselves)

Nothing was added to the story here. These are the same places, built closer to how the old game describes them.

- **One valley, seen from everywhere** (`src/world/country.js`, `setVista` in `ford.js`). From the Keep and from each turn of the vent stack, what lies below is the valley he fought in: the river, the island, the camp and his own fire. It is not built twice; the same ground is moved under the set and put back afterwards. From the Keep its trees are painted cards.
- **The Keep.** *Canon:* white stone, marble floor with gold inlay, towers, braziers, a sea of cloud below, snow peaks, the keep on its ridge seen from the valley, and on the last day the Assayers' board with two bars in colour and ten gone grey. *Ours:* the eye and sun as the pattern of the inlay, slate roofs, the runner, the scalloped canopy, the Watcher cloth behind her chair, blue for the second bar, and where the ridge stands. The two near towers lose their tops when they would block the camera.
- **What things are made of** (`src/world/surfaces.js`): coursed stone, found rock, patched canvas, timber and flag cloth, worked out in the shader with no textures. They replace the armour shading on scenery, which turned everything in shade slate blue. Violet's and Teal's flags now read as violet and teal.
- **What grows** (`forest.js`): reeds in the shallows (canon), ferns, small flowers and fallen trees (ours). Only the short flowers stand where the fights are.
- **Air.** The sky, the hills and the trees fade into one haze colour, thicker in mist and rain. Campfire smoke is lit by the hour. A storm at night has no stars.
- **The Pairing chamber** (`chamber.js`): a round marble room with half columns, a chequered floor with a gold ring, a gallery of
  hooded Assayers with their candles. *Ours:* the ribbon and wax on the south door, the score desks, the half loaf on a lift ticket.
- **The fourth ring** (`hub.js`). *Canon:* a white corridor, gilt doors, teal lamps, tall windows, the ochre line. *Ours:* the marble
- **The Spire (`src/world/spire.js`, used by `game/hub.js`).** Canon: windows full of sky, the cloud sea, lesser spires in it with gold rings of lit windows, the lower rings and their lamps going down, the service stair outside the Spire, dark stone on the service landing, Maren Aldane's lamp lit under her door (in the first two of the three years he remembers; in the last it is out, and it is out tonight), and chard, kale and sorrel at the stall. OURS: the arches over the gilt course, the floor's inlay, the panelling, beams and carpet in his room, the plank doors.
  - One night picture (2048 × 512, meets itself at the ends) is behind every window. The material looks it up by the direction you are looking, so the sky holds still and the windows slide across it.
  - The polished floor draws nothing twice. `mirror()` takes one flat picture of the wall when the hub is built; the floor works out where each glance would strike the wall and looks there. The people in it are soft posts (four at most). It is taken again if a phone loses its graphics and gets them back.
  - Lamp glow, moonlight and light on the floor are flat additive pieces, joined into one mesh each.
  - `bake()` only joins stone, plaster and wood that is worked out in the shader to its own kind.
  slabs and panelling, the sun beaten into the door panels, and the coffered vault, which is drawn only for close shots.
- **Cost.** Props that never move are joined by material (`bakeStill`). Over the same 18 views of the valley at high quality, the busiest went from 656 draw calls to about 470, and triangles rose about 6%.

## Welcome note and sound

**The welcome note** (`src/game/welcome.js`) opens before the desk takes any input. It has five tabs: Welcome (what this is), In this build (the scope: night one to day nineteen, eight memories, practice), Known bugs, The road ahead (the canon calendar's later pages, Now / Next / Later / Throughout, undated) and Controls (keyboard and Xbox pad side by side). The stick or A/D switches tabs, up and down scrolls, and A or Enter begins. **About this playtest** at the foot of the ledger opens it again. It is skipped under automation; `?welcome=1` forces it and `?welcome=0` hides it.

**Sound** (`src/game/audio.js`) is synthesised in WebAudio, so there are no files to load. Everything grows from the shift song (D F A G | F E D) over the home chords Dm, Bb, F, C, following the old game's own track notes:

| Place | Music | Under it |
|---|---|---|
| The room and the ring | A clock, the tune on a far bell | Low hum |
| A memory from before | The furnace drone, a pipe knocking, the tune hummed low | Furnace |
| The Pairing | A heartbeat and one held wrong note | Nothing |
| Day three | Open fifths and a plucked line; after the fire catches, the whole tune, warm | River, then the fire crackling |
| The war for the river | War drums, horns, the shift song as a march | River |
| Nights in camp | Slow chords, the tune high and alone | Fire |
| The Ford | Low and modal, hand drums, the tune in the cellos, an unresolved sharp seventh | River |

Effects: the swing of a blade as its trail opens, and the hit by its result (cut, thud, guard, parry ring, guard broken, down), the dash, jump, hook and ram, the heartbeat of a second wind, the ELEVEN count, win and loss, menu moves and page turns, a bell when a memory comes back, and on day three the wheel, the water, the flint, the breath and the fire catching. Browsers start sound only after a key, click or tap; **M** or **Sound** on the pause card mutes it (kept in `localStorage`, `gar.sound`).

### Making it follow

Staging that lets somebody new follow the story. The words are the story's and none changed; what is shown on which word is OURS.

- **When this is.** `ui.life(k)`: one strip, Cinderwell to the desk, on every jump in time (a run, a memory, the way back after a death).
  The last mark, the desk, is always ringed: it is where he is remembering from. The Assay keeps its own calendar (`ui.cal`).
- **Stills** (`plates/*.webp`, taken from the game's own memories). `ui.plate(name)` puts one up for a phrase: Cinderwell, Seren, the
  furnace, his old face and the Table in the opening; Seren at the end of the Pairing; Celestine when Lucan is named; the invoice and
  Celestine at the viewing glass. `SIGHT` in main.js lists those that come up in talk. If a picture is missing, nothing is shown.
- **Close sets** (`src/world/inserts.js`). When he reads or finds a thing, the picture goes to it: a small scene of its own, drawn in
  place of the valley. `CLOSE` in main.js maps the start of a line to a set and a shot. Night twenty-eight's clues are all here.
  Ours: the figures on Corin's two slates (7, 4, 7 and seven ropes; the barred sevens match on purpose) and every scribbled line.
- **Two walks.** `anim.lame` = `{ side, drag, dip }`. Corin's left heel drags from day three; Oswin drops onto the right from night
  twenty-eight. Both pace a little (`BEAT`) so it can be seen before anybody is accused.
- **The camp by day.** `camp.day(n)`: the board as painted that morning (eleventh, fourth, first), the cairns (two, six, nine), the
  standards taken (Teal, then Amber).

### The mix
- **Voices.** Every recorded line has its own gain (`voice/gen/levels.py` measures all 683 and writes `levels.json`; run it and
  then `voice/gen/gen_voice.py` after adding clips). The cast was up to 10 dB apart; they now sit within a few dB, and a line that
  was quieter or louder than the rest of that person's keeps about a third of the difference, so a whisper is still a whisper.
- **Two paths.** Music, effects and the place go through one compressor, voices through their own, so a loud hit does not push a
  voice down. A limiter holds the sum. A line said aloud picks up a little of the room it is said in; a thought does not.
- **Under a voice** the music drops to 42%, the place to 60%, effects to 62%, and it holds a moment so it does not pump between
  lines. The Spire's and the memories' music is turned down to sit level with the fight's.
- **The memories** have their own sounds, made in code and called on the word they belong to (`snd()` in `recall.js`): boots, the
  furnace doors, the halberd, Brand's hammer, the quench, knives on their hooks. `Audio.quiet()` lets a scene go still.
- `node sound/mix-check.mjs <server> voices|world|scene` measures it all.

## URL flags

- `?q=mobile` or `?q=high`: quality tier. Phones choose mobile on their own, and the choice is saved from the pause sheet.
- `?mode=run`: start in a memory, skipping the desk. `?seed=7` fixes the run. `?room=battle` (or `skirmish`, `blade`) opens on that kind of day, and `&at=0..5` sets how late in the war it is.
- `?mode=duel` (or `?skip=1` to start in the fight) and `?mode=melee`: the two practice modes.
- `?q=test`: a coarse preset for headless checks.
- `?res=fixed`: on a phone, hold the picture's sharpness still (see *On a phone* below).
- `?hour=dawn|morning|noon|overcast|ford|night`: hold one hour everywhere, to compare. `?hour=noon` shows the Ford as it was before this pass.
- `?opening=1`: play the valley opening again. `?teach=1`: teach the forms in the Pairing again.
- `?bot=1`: autoplay Kael, for soak tests.
- `?welcome=1` / `?welcome=0`: force or hide the welcome note.
- `window.GAME`: debug hooks (`fixedDt`, `stepper` (frame by frame), `victory()`, `secondWind()`, `startEleven(foe)`, `enterRoom(i)`, `dbg.kill()`, `ui`, the fighters, the AI).

## On a phone

The mobile tier does a few things a desktop does not:

- **Sharpness follows the frame rate.** Every two seconds the frame time is checked. Under about 38 fps the picture steps down by a tenth, to no less than seven tenths. Over about 55 fps it steps back up, a twentieth at a time, to full. Between the two it holds. Frames spent building a scene are not counted.
- **Shadows are drawn every other frame.** They move half as often and cost half as much.
- **Faces are painted at 512.** Each person keeps at most ten painted faces and lets the oldest go; Kael keeps all of his.
- **The onlookers in the Lamp circle cast no shadow.**
- **A memory lets go of its people and rooms when it ends.** They are built again the next time one is opened, under its name card.

## Layout

| Folder | Contents |
|---|---|
| `src/core` | SDF sculpting and surface-nets meshing |
| `src/char` | anatomy, gear, hair, builder, character definitions (Kael, Vant, Lucan, cadets) |
| `src/render` | materials (plate, gilt, cloth, skin, hair; deterioration; painted light), daylight stage |
| `src/suite` | the character dev suite |
| `src/anim` | rig and IK, track clips and the two forms, animator (planted feet, look-at), verlet cape |
| `src/world` | terrain and river, water, forest with canopy fade, landmarks, the Ford |
| `src/game` | fighters, combat resolution and hook line, Vant's and the cadets' AI, camera, input, effects, administrative UI; `run.js` (memories, places, who stands in a day, the ledger), `hub.js` (the room and the ring), `recall.js` (the memories from before), `main.js` (the loop that joins them) |

## Notes

- Strikes resolve on authored arcs (reach and angle per move). The blade is the visual, and its trail sells the swing.
- **The named wear their own faces** (`char/assay2.js`, all provisional). Petra Lune, Oswin Hale, Cassel Thorne and Merrow each have a face, build, hair, colours and props of their own (`PETRA`, `OSWIN`, `THORNE`, `MERROW`, collected in `FOLK_OWN`). Day three and the camp nights build them the first time they are met (`folkFighter()` in `main.js`), and the Sisters Vey, Corin and Lucan stand in the camp in the same bodies they fight in. What is drawn from canon: Petra's slate becomes a cased book at her belt and a formal, upright stance; Oswin, whose father finished ninth and who splits wet wood with a blunt blade, is broad, open-faced, in rolled sleeves with a roll of tools; Thorne, "elected captain on the lift. By acclaim", with a fencing master since six, wears fine gilt-edged kit, a captain's sash and a long fine blade, and fights formally; Merrow, late of House Teal, is lean and watchful in Teal's colours; Corin, who keeps a slate and the stores, carries a book and keys. No new lines.
- Vant's look is provisional. The non-canon crowd cadets are marked as such in `defs.js`.
- All on-screen text in the encounter is canon: `sootborn/src/ff.js` for the Ford, and `STORY_BIBLE.md` v0.54 for the second wind.

**The Pairing, the Ford, the opening and the climb, looked at again.** No words changed; what is shown on which word is OURS, and so is everything below unless a word is quoted.

- **The Pairing.** The half loaf by the door is seen on "he shared his bread". The other door is hung on a hinge now, with only dark behind it: on "they carried him out by the other door" two Assayers take Dorian through it on a litter (the litter is OURS), and it shuts on "nobody says" (`carry` in `src/world/chamber.js`).
- **The Ford.** "Single combat for the crossing": Violet's forty on the near bank and Teal's thirty on theirs (`banks()` in `main.js`), there through the fight (a phone draws every other one) and solid, so nobody walks through them. When Vant falls it is Violet's fists that go up.
- **The opening.** His House stands at his back for the three things he says about being one of them.
- **The ranks (`src/char/ranks.js`).** The inside faces of the plate are left out before a body is gathered up, so limbs are solid and the joints do not gape; skin and plate are matched to the full bodies; Violet's cadets wear their colour in front as Teal's do (`VIOLET_CADET`, OURS).
- **The climb (`src/world/stackclose.js`, `stackSights` in `main.js`).** Close to: Voss's dead boots, the vent's plate and the Watcher over it, the slate tag (its date, day 22, is OURS: nine days back), the gilt plate, the board as it stood that day. "Forty of Violet round it, and the thirty of Teal" is seen from the air.
- **The count at the end of an ordinary day.** The camera pulls back by whichever way has no tree in it.


### Bread, memories, and hands

No words changed. The staging below is OURS.

- **Bread and water (`bread` in `main.js`).** He sits down where the day left him, somewhere dry and clear of the bodies, with the blade laid
  beside him. He pulls a camp roll in two, eats, and drinks from a tin flask; the clerk's slip comes up as he drinks. Whoever stood
  with him sits down too. It is a plain roll, never Dorian's half loaf: that one he does not eat. `G.rise()` puts everything back
  and is called when the next day starts or the run ends.
- **A memory comes back (`remembers`).** The memory a slip is about shows behind the slips while he is over it. The ones with no
  picture (the half loaf among them) leave him standing there.
- **Hands (`handSculpt` in `anatomy.js`, `skeleton.js`).** The fingers were set closer than they were thick, so every open hand was a
  paddle, and the first finger was on the wrong side, away from the thumb. Each finger is its own now, the palm is built out to the knuckles, and in
  `rig.js` an open hand comes apart a little (`fanR`/`fanL` on a pose to set it by hand). A fist is as it was.

### Hair, collars and memory walls
Looks only; no words changed. The cuts and who wears which are OURS.

- **Short hair (`STYLES.crop` in `src/char/hair.js`).** It was one bowl with a row of teeth. Four cuts now, by `hair.cut`: `close` (guards and
  cadets, and anybody not told otherwise), `rough` (Kael before), `brush` (Brand), `mop` (Ivo, Tavi). A lock may give its own `rings`, so small ones cost less.
- **The neck (`src/char/anatomy.js`)** stood two centimetres behind its own collar and came out through the back of every shirt and breastplate. It stands in the middle now.
- **Waistcoats (`vest` in `src/char/gear.js`)** go over the shoulders; front and back used to hang apart.
- **Grime (`grime` in `src/world/before.js`)** is soft stains, not rectangles, and each stone has its own shade. It draws on the shared `rnd()` exactly as
  often as before, because the sets are laid out from the same sequence: keep it so.

- **The ranks, again (`src/char/ranks.js`).** The figures at the back of a crowd had one knee grown into the other and no gilt. `sift` now gathers only
- **Fire (`src/world/flame.js`).** The camp's fire and the keep's braziers were a few cones; each is now one card that faces the camera, its tongues, colours and sparks worked out in the shader, stepped at twelve a second like the people. The `lit` fire is full size; the `kept` one is embers by day and burns low after dark. Firelight falls off more slowly (`ford.js`), so it reaches the faces round it. OURS.
- **The lamp night.** Within 13 m of a lit fire at night the crowd's shadows fall away from it (the `sun` option of `makeRanks`, asked per person). *Canon:* "on his knees in the wet with his blade a yard from his hand ... the fire, and the rain starting". The shot now holds all of Corin and the blade, and the rain starts on that line. The front row of the ring keeps out of the river and the wood (`dry`), as the rows behind did. Staging OURS.
- **Kneeling (`posesFor` in `src/game/recall.js`).** Everybody who knelt had their knees 10 cm over the floor and their toes 8 cm in it; `ky` and the `knees` feet are now measured on the finished bodies, scale with height, and hold for work clothes and plate alike (so `onKnees` no longer lowers people itself). The second porter's floor hand reaches the floor, the other rests on his knee. OURS.
- **The memories, rewatched.** Kael's grown-out crop is full at the corners of the head (the crown stood up like a knot); a pinned bun is wound, its grooves cut into the scalp mass (`wound` in `hair.js`); shirt collars stand 8 mm higher and move with the chest, so no neck shows over the rim; the Pillar's hoops throw no shadow (they hung as black discs on the house fronts); and Seren is on her feet and facing us before the camera goes to her face for "Somebody will have to answer for it". No words changed. OURS.
- **Standing (`hipsUp` in `src/game/recall.js`; `rest` in `src/anim/animator.js`).** People at rest stood on knees bent 23 to 32 degrees: hips set by eye 2 cm low, and the footwork holding every leg to 97.5% of its length even at a standstill. Hip height now comes from each person's own legs, and the footwork's limit eases off when they are still (12 to 22 degrees with the breathing on). Memories, the ring and the camps all use it; fighters' guards are lower than the limit and do not change. OURS.
- **The square and the forge.** The gallery ledges cast no shadow (a scene's light caught one corner and threw a black shard over the floor and a wedge on the wall). Brand's fire is a heap of 190 coals in a brick kerb, one instanced mesh, each with its own heat (`stoke`). The washer fits Seren's finger. Lamp shadows in Brand's room are offset along the normal, which softens the saw-toothed edges on cloth. OURS.
- **Walking (`src/anim/gait.js`).** People in the memories crossed a room on the fighters' stepping shuffle, knees bent. They now have the walk the ring has, in one shared file: stride goes by pace, a hanging hand swings, a hand that holds something does not, and each keeps their own back and head. The legs are worked out every frame over the held body, so a planted foot stays planted (it used to ride along with the held pose and drop back, on the ring too: slip over 120% of the ground covered, now 0 to 6% on the bench). They turn before they set off and finish the last step. OURS.
- **Past the lamp (`trail` in `recall.js`).** In The Line, Kael set off outside the frame and was about four seconds walking into it. The camera now goes with him, inside the walls and clear of the gantry, looking a little ahead (less on an upright screen); the title card shows him, Seren and the lamp. OURS.
- **Cheaper, looking the same.** The cape: same cloth to the last digit, 38% less work (each point is tested only against the parts of the body near it; the smoothing weights are worked out once). The forge fire is a spotlight into the room and not a light every way, so its shadow is drawn once and not six times (about 509 draws a frame to 316), which also cleared the dark flecks on Brand's shirt. The bunk-room lamp redraws its shadows twelve times a second, as often as the people are drawn, and at once on a cut (a mean of 259 draws a frame to 177).
  corners that go with the same bone, makes each new corner at the middle of what it gathered (on the edge, where a plate has one), and hands the
  shader the distance to that edge for the gilt band. Same number of triangles. Eyes and a mouth are small painted shapes.
- **Shadows under them.** On a phone nobody in a crowd casts one, and they hung over the ground. `lay` paints one soft shape for each, away from
  the sun and along the slope, in one call (`also` gives it the full bodies in front). At the Pinning the inner row on each side are full bodies.

### Less work for the same picture
Measured at phone quality; nothing here is meant to be seen.

- **Not every shader twice (`src/render/stage.js`).** The shadow type is `PCFShadowMap`. `PCFSoftShadowMap` is gone from three.js, which swaps it for the other in the first frame, and everything lit that was already built was built again. With one shader for all the trees (how far each bends is a uniform now), 72 shaders before the desk is seen became 45.
- **A sword is three pieces, not thirteen (`lighten`, `src/char/crowd.js`).** The blade had no `uv` and the rest of the hilt had, so nothing on it was ever gathered. A piece without is given noughts, which is what the shader read anyway.
- **Limbs are worked out once (`aim`, `src/anim/rig.js`).** Nothing that hangs on a bone is placed until the end of `apply()`. The same pose to the last digit, a third quicker.
- **Lighter bodies at a distance (`src/char/lod.js`).** Up close Kael is some 260,000 triangles. Each body also carries shorter lists of
  triangles over the same points; the one drawn depends on how big he is on the screen (`LOD.px`), and his shadow always uses the
  shortest. `join`, `lighten` and `cloneCharacter` end with it, so anybody built the usual way has it. Code that reads a body's
  index must stop at `geometry.userData.lod.full`. Buckles and rivets under 5.5 cm cast no shadow of their own.
- **One shadow for what stands still (`oneShade` in `src/world/surfaces.js`).** The camp's props are drawn once for the light. A prop that
  is moved or put away must be in `moves` in `props.js`, or its shadow stays behind.
- **The cape (`src/anim/cloth.js`).** Same cloth, to the last digit, at about a third of the time: plain numbers, each bone read once,
  and the ground asked for only under points low enough to touch it.
- **What is hidden is passed over (`src/render/lean.js`)** when the scene works out where everything is. The forest's places are worked out
  once: whoever moves its group calls `settle(group)` after.

## The Pairing, gone over (OURS unless quoted; no words changed)

- **The ones who watch (`src/char/gallery.js`, `ASSAYER` in `assay2.js`).** *Canon, from the old game's drawing:* a tall white hood with a
  gilt band, a white robe, a stole, some with a sun staff, some with an open book. *Ours:* what each of the fifteen does up there. The two
  who come down for him are the same people, walking, with their hands on the poles.
- **Carried out.** Past Kael, then his face, then in at the other door, and on "nobody says" the door shuts on it. The litter is set
  further along its way between the second and third shots: `CH.carry` can be called again at any cut.
- **His House behind Kael.** Four different people in several stances, where it was one man many times (`VIOLET_MORE`, `easy`).
- **Lines in a fight (`think`, `pace` in `main.js`).** They used to wait on how many blows had landed, so a quick fight never got to them.
  Now each comes a breath after the last, sooner the faster the other man is going down, with one of his between. Dorian and Vant give
  way more slowly while there is something still to be said.
- **Arms go round a body, not into it (`clearArm` in `src/anim/rig.js`).** Any pose, for anybody: the elbow is let out until the arm is
  clear of the trunk, and if that will not do it the hand comes up and away too.
- **The river** is some 13 dB lower under a voice. `node sound/mix-check.mjs <url> air` measures the air with no music.
- People added here are baked: after changing one, `node tools/bake.mjs`.

## The fist fight, the talk in the battles, and what they wear (OURS unless quoted; no words changed)

- **Everybody stands there alive.** The figures behind Kael, round the lamp and up in the gallery (`char/ranks.js`, `char/gallery.js`) each carry
  three stances, not one: his own, a look along the line, and the weight over on the other leg. Everybody drifts between his three on his own
  clock (`drift`), in the vertex shader, so seventy of them cost what they did. In the gallery the pen goes on writing, the whisperer whispers,
  a man at the rail looks at his neighbour. The full bodies in front do the same with their own bones (`crowdTick`, ten times a second each).
- **The fight on the wood** (`anim/fists.js`, `FistAI` in `game/ai.js`). No blades, so no blade moves: Kael has a jab, a cross, a hook, one to the
  ribs, an uppercut and an overhand; Thorne has a fencer's straight right, his left, and at the end a wild swing he falls after. He goes through
  three men: the pupil, the captain, the boy. It is fought on open ground by the river, seen from close and low, with the camp and the House
  standing round it ("Forty of them have come out to watch"), and the ring of them is as far as either may back off. It lasts until the
  eight lines in it have been said. A boulder that lay there is gone.
- **The battles talk** (`game/fightlines.js`, `remark`, `call`, `warTick` in `game/main.js`). The patrols, the trained blade and the battles were
  silent but for steel. Now he has something to say as one begins, for a man down, a blow turned, a guard broken, his own blood, a full reserve, one
  of his own on the ground, a fresh file coming on, the last two; and where nothing happens to say it for him, something he sees. One at a time, a
  breath between, none of it twice in a run, in a different order each run, never over a fight with a story of its own.
  *The old game's words:* the lines for a man down, a parry, a guard broken, low health, a full reserve and the drop, and Thorne's "One expected
  more." and "That is not form." *OURS, 24 lines:* the start of a battle (3), a patrol, the trained blade, the five in the middle, the one about
  Violet and the fire, the fresh file, the last two (2), one of ours down, three calls out loud ("Violet! With me!", "Hold there! Hold!", "On your
  feet!"), Kael's four in the fist fight, and Thorne's "You struck one. In the mouth." and "Again! One is not finished!" `voice/gen/fight_lines.json` marks
  each. Recorded in the voices the game already had.
- **The washer on its cord** lies on what he wears. It was hung straight from neck to breastbone, through whatever was between. It is now let
  down step by step on to the outermost thing there, round the neck over the collar, and is skinned like the plate it lies on (`washerPieces`).
- **Plate.** The rank and file are cut coarsely, and the small plates fell between the mesher's cells: elbow discs in shards, the gilt line of the
  forearm torn to blots. Small plates now have a finest cell of their own (`HS`). A tasset hangs from the hips at its top and rides on the thigh
  at its point, and the skirt behind goes exactly with it, so nothing stabs through at a raised knee. Trousers are two legs, not one with a seam,
  with no body left under them. The figures in the back rows are the white of the plate in front, not tan. A full reserve lights the plate less.
- **The ram went seventy degrees to his right.** The blow landed where it should; the arm did not point there. It does now.
- **Publishing after a full bake:** one version of the page may hold 256 MiB in all, and the bodies are about 200 of it. Send new bodies in batches and take the
  old ones out in the same call, late-game people first, `index.html` last. A body that is missing meanwhile is built on the player's machine.

## Night eighteen, and the phone screen (OURS unless quoted; no words changed)

- *The night before the Ford* was one still shot and a card. It is now seen, without a line spoken: the fire lit, six of House Violet not sleeping
  (Petra with the slate held to her, Oswin sat, Thorne with his arms folded, Corin counting, one cadet sat, one oiling a blade; `EVE`, `EVE_BIZ` in
  `main.js`). The two choices, their words and what each gives are the same. Highlighting *Sit at the fire* shows the fire; *Keep the watch* shows the
  far bank and its standards. Then he does the one he picked. `?eve=1` starts a run there.
- *A phone had no pause button*, so no way to save and leave, mute or change quality in a fight. There is one now, left of the right-hand card. On a small
  screen the pause sheet puts its buttons first, and the fight buttons hide behind it. Not yet tried on a real phone.
- *His thoughts in a fight* have a dark edge behind them, and sit below the reserve's prompt (they were printed over "ELEVEN: hold").
- *The controls page* shows the touch buttons on a phone, and the touch prompts say each button once.
- *Leaves right in front of the fight camera* fade out fully; they could leave a dark striped screen over the picture.

## Day forty, the end, and the choice between days (OURS unless quoted; no words changed)

- *Day forty.* "Two Houses have come for the valley" was six cadets and the pump house. Both Houses now stand on the far bank under their banners. The
  words give both a dark red sash; OURS is what tells them apart, red at the shoulder for one and blue for the other (`twoHouses`, `SECOND` in `main.js`;
  `RANKS.dye` paints one House's figures as another's without copying them). The first half of the fight is the one House; the other comes over, on a horn, where
  he says "More. Good. I have more too." When it is won, what is left of them walks off. (On a phone the ones waiting over there are not drawn while it is fought: that camera hardly ever sees them.) His own men no longer stand in front of the lens.
- *The end.* After the keys he gets up with her sun on his collar (it stays there from the pinning), and the clerk's page is laid over the last shot of the
  keep; it used to be laid over black.
- *Between the days* (and after the Ford) the choice is asked over him where the day left him: bread shows him on the ground of it, a memory his face with the
  eyes shut. It used to be asked over a dark screen.
- *After the Ford* he is turned to Vant, whichever way the last blow left him, and his face can be seen.
- *From day twenty-six* the board in camp says what it says by then (Violet fourth from night twenty-eight, first at the end), the standards taken stand beside it on the days that are
  fought as well as walked, and from night twenty-eight Teal's are gone from the far bank.

## What the words point at, and the plain war days (OURS; no words changed)

- *The Standard.* "...have come across the river for Teal's standard" now shows it, on its pole beside Violet's (it stands in the camp from day twenty-six).
  When the Sisters put their blades down, the blades are what you see; Kael's shoulder is out of the way.
- *The Assayer.* "I took his white cloak off him and wore it back to camp": it is on Voss's back, and then it is on Kael's.
- *The Keep.* The circlet (five points and the blue stone) rings close to, on clean stone, before the shot of who is standing round it.
- *War days.* Each kind opens on who has come: a patrol through the grass, a file marching out, or the trained blade standing while the others walk; then over
  Kael's shoulder. Camera heights are taken off the ground: on the banks the old shot cut off his head. It adds under a second to the opening, and can be skipped as before.

## The next day, the stack, and what is too small to see (no words changed)

- **The next day.** The screen where he picks between two days showed the ground, the hour and the weather, and nobody on it. Now the day is waiting: as many of Teal as the slip says, strung out for a skirmish, in their rows for a line, the trained blade in front of the rest; Kael at the edge of the picture, and his own with him when they are. They are the light figures of `ranks.js` (`waiting` in `main.js`). The health plates are put away while he chooses. OURS: where they stand. A fault found on the way: the arena of the room before still held him, so he was not in the picture at all.
- **The vent stack.** The opening named the lamps, the pump and the boots over one long shot; each is shown as it is named, and the last line ("BELOW, THAT IS US") is seen from up the stair. At the crown the boots take their breath, and light on the words "Then they burned blue", close to, in a blue that shows on a white floor. No words changed. OURS: the shots.
- **Lighter bodies** (`src/char/lod.js`). Each body keeps up to five shorter lists of triangles beside the full one, none further from the true shape than 0.2, 0.5, 1.1, 2.4 and 5.2 mm, and
  draws the shortest that is out by less than half a pixel. They are made on another thread by meshoptimizer's simplifier (`src/lib/simplifier.txt`, MIT), which counts the gilt, the paint, a face's
  folds and the bones as shape. Nobody waits for them: until they come he is drawn whole. The old way (corners gathered into cubes) is kept for a browser without threads. The ranks use it too, and
  so do all the shadows. In a battle at 1080 lines the people went from about 1,000,000 triangles to under 200,000; the camp, everything counted, from about 2.75 million to 1.2.
  Checked: one frozen moment drawn whole and lighter, near to far, differs noticeably in under 0.6% of points.
- **Grass** changes to its light tuft by how far off it really is, height counted: the fights are seen from eight metres up, and had been drawing the near kind.
- **The files of the cast** are sent for one behind another while the desk is looked at (`sendAhead` in `main.js`), not each when its turn comes to be built. Not on a phone.
- **Too small to see.** `lod.js`, `trim`: a buckle, a stud or a pin under three pixels wide on the screen is not drawn, and the small pieces that lie flat on a body (belt, collar, cuffs, straps) stop throwing a shadow of their own once he is under 300 pixels tall. They are back a frame after the lens comes in. In the Valley fight at the size of a phone: 365 draw calls a frame to 310, and 582 to 489 with the shadows.

## The stair, three kinds of day, the desk first, and the cover (OURS unless quoted; no words changed)

- **The keeper's stair.** He is seen to climb it: up off the turn he is leaving, and up on to the next with the valley under him (`stairWalk`, `stackClimb`; the steps are really there, `stack.step`). The turns had been bare grey decks. They are riveted plate now, rusted along the seams and worn pale where one man goes round every nine days. The first is Teal's (cloth on the rail, crates, lances, a pot of coals); the second is the dais's (the Watcher's cloth, white ribbon, the Warden's bench and box). One pipe goes up both and comes out on the crown to feed the collar. It is dressed when day thirty-one opens (`dress` in `stack.js`), not at the start.
- **Three kinds of day** (`dayTick` in `main.js`, `CadetAI`), each fought as he says of it. *A skirmish*: they dart in, strike and get out again; if the last one left is a plain cadet he looks behind him, and puts his blade down ("the last one always looks behind him"). He is not counted as felled. *The line*: they keep their rank and strike by twos, until half are down; then it breaks, they fall back, and Kael's reserve gets 20 ("they will run for the same reason"). *A trained blade*: the rest stand off while he fights, and falter when he falls ("the rest of them are standing near him"). The set battle in the Valley is as it was.
- **The desk first.** The valley was built before the desk could be shown, and nothing at the desk needs it. It is built behind it now in parts, with a picture between (`buildFord(..., breathe)`), and not while he is walking about. With the processor slowed four times the desk came up in 13.0 s, from 16.8 s; the cast was ready at 25.0 s, from 24.2 s.
- **The cover.** `thumb.jpg` is what a shared link shows: the game's own picture, taken at the ford, with the title set on it.

## The ordinary fights: who is in the file (OURS; no dialogue changed)

Most of a file used to be one plain cadet, over and over. The names on the plate, the gear and the short hints are ours.

| `FOES` | On the plate | How to tell | What they do | The answer |
|---|---|---|---|---|
| `c` | Cadet | nothing on them | as before | anything |
| `n` | Green cadet | blanket roll still on, both hands on the hilt, shaking | goes off too early and stumbles after it (`way: 'early'`) | let it miss |
| `s` | Steady hand | broad steel hat, point down | steps out of a cut and comes back behind it (`'wait'`) | a kick, or let them start |
| `p` | Picket | round shield, shut helm | walks in behind the shield, then one heavy blow (`'wall'`) | a kick throws the shield off; so do enough cuts, and it does not come back |
| `f` | File leader | a pennon on the back | stands off, points, and two go in together (`'lead'`); near one, the rest strike sooner and the green ones hold their nerve | first. The rest give ground when they are down |
| `l` | Lancer | a real lance, both hands on it, side on | thrusts from beyond a sword's reach (`pike`; the numbers are the old thrust's) | get inside it |
| `d` | Blade | gilt shoulders, a half cape in the House's colour, a duellist's stance | as before: parries, and is worth four cadets | as before |

- How each fights is `CadetAI.own` (`ai.js`), how each stands is `WAYS`, what each wears is `char/kit.js` (hung on a body already made, so it needs no bake). `roster()` turns plain cadets into the others by the day: green ones early, steadier ones and leaders later. It throws no new dice, so a run in hand keeps its days.
- **Four faces.** On a computer House Teal is made from four people (`TEALS`), whose faces move, and not one. The light setting keeps two.
- Each kind is explained once per account, the first time one comes close (`knowTick`, `ledger.seen.met_*`).
- **The front hand on a lance** is put there by the rig, not by the pose: `L: { hold: 1, at: metres }` in any pose or key slides the left hand along whatever the right one holds (`rig.js`, `onPole`). `hold` eases like any number, so the hand comes off and goes back on by itself.
- **Falls.** The rank and file (`folkFalls`) have two ways down each way instead of one: `fallB2`, a knee and a hand to where it hurts, and over on that side; `fallF2`, a step too far and a hand put out for the ground. The named keep theirs.
- **A file leader's order** is two beats: the blade straight up (`orderUp`), then down onto the man (`order`). Hit them during it and nobody goes.

### House Violet: the ones beside him (OURS; no dialogue changed)

Violet has no patron, so what they carry they made. `ALLIES` and `allyOf(k, n, day)` in `run.js`; the gear is in `char/kit.js`.

| `ALLIES` | How to tell | What they do | From day 26 |
|---|---|---|---|
| `pole` | a tent pole with a camp knife tied on, a bound forearm | keeps them off at the length of it (`pike`) | a real lance, Teal's |
| `quick` | a blanket for a cloak, the blade trailed low behind | goes for whoever has just been staggered (`finish`) | the same |
| `lid` | a shield of crate boards, one of them painted | keeps near Kael and takes on whoever is nearest him (`by`, `draws`); the shield can be knocked off | one of Teal's shields with violet daubed over it |

- A computer has all three; the light setting has two (`pole` and `lid`). `lid` is the big sandy one from the crowd (`VIOLET_LINE(2)`), so there is no new body to send.
- Their faces move in a fight, as Teal's do. When it is over each stands down in their own way (`leanPole`, `spent`, `lowered`) and lays the weapon down to sit for bread.
- **Going down.** Whoever falls lets go of a pole or a shield (`letGo`), and it comes to rest along the slope of the ground (`layLong`, `layFlat`). `flungTick` runs outside the fight too, so what is in the air when the last of them goes down still lands.
- **Helm and hat** are fitted to the head as measured, back to front. Under the helm the hair is hidden; under the hat only the locks above the brim are left out (`brimmed`).
- **A copy's own hair** is `dye(c, colour)`: the locks are drawn with `hairM`, whose colour multiplies the one they were made in.
- The kit is for fights only: `clearFoes` takes it off, and the crowd is cut from them bare (`kit.bare`).
- `onPole` never asks for more arm than there is: past that the hand comes back along the shaft.
- **Sitting down.** Each has a way of their own (`sits` in `ALLIES`, `sitAs` on the fighter): `sitKnee`, an arm over a knee and the other leg out; `sitHug`, arms round the shins and the chin down; `sitBack`, back on both hands, looking up.
- **Behind the two doors** (`waiting`): the front of both sides are the real bodies in the gear they will fight in, and only the rows behind are `RANKS` figures. They have no `ai` until the room is entered, and they stay until the screen is dark. The lens tries ten places and takes the one with least in its way (pump house, trunks, bushes, crowns); anyone the wall leaves no room for steps in from it (`place`).
- **The tally shot** (`aftermath`) keeps the pump house and the bushes out of the front and middle of the picture. `world.bushes` is there for lenses only: nobody collides with it.
- The watchers in the tree line are not drawn when they would be standing inside the ground being fought over.
- **A later file comes on at a run** (`wayIn`, `f.coming`, `CadetAI.arrive`; OURS). Once a fight has begun the next ones start outside the picture and run in together, along the open way nearest the arena's own approach: over the gravel at the meadow, never out of Violet's camp, and in front of the two hosts in the valley. They may stand off the fighting ground until they reach it, nobody of Violet's goes out to them, and Kael can meet them on the edge of it. With no open way (indoors, or walled in) they are on the edge as before.
- The tally shot also marks down a place from which a wall hides any of the people.
- **The line breaking** (`dayTick`, `shaken`, `CadetAI.breaks` and `going`; OURS). When half of a battle is down the horn goes, and each shows it as who they are: cadets and green ones turn their backs and run until nobody has run after them; a steady hand and a lancer give ground facing him; a picket shuts behind the shield; a file leader shouts at the rest to stand. Violet do not cheer (nobody does in the Assay): each lets go of what was holding them up (`CadetAI.lifts`), the long pole grounded and leaned on, the quick one bent over for breath, the lid let down. They watch Teal go, look to Kael, and go in after them quicker than before for three seconds or so. The lens draws back for it. From then on every one of Teal stands in `wary` (back on the heels, blade in close) with fear in the face, and so does whoever arrives later.
- **The fallen stay where they fell** (`char/fallen.js`, `fallenTick`; OURS). There are eight bodies for all of Teal. Before one is used again a still copy is made of it as it lies, with its gear, dirt, mud and blood, and left: up to 18, the furthest from Kael going first after that. A copy is made one at a time, once a body has come to rest. The gathering is close where it will be looked at (`fine`, in `sift`: the hands, and wherever a plate ends) and wide across the plain of a plate. From more than six metres or so a plainer figure of the same copy is drawn (`see`). Not on a phone, where they still go in a puff of dust.
- **Walking among them** (`game/lying.js`, `lyingTick`; OURS). Nobody is stopped by somebody lying there. A foot is set down beside him and not in him, it is lifted over him on the way, and whoever comes to a stand on the spot shifts off it; the others go round, Kael goes where he is sent. On the days of ordinary fighting only (the story's own rooms place their people by hand).
- **Kael, when the line goes** (`kaelWatches`, `watched`, `WATCHED`; OURS). If nothing is asked of him he lets the blade down and his eyes go along the ones running, one after another, and for a moment it is not a soldier's face (`bare`, then `lowered`). Any press ends it, and a blow does. No words were added.
- **Room to fall.** Nobody lands on somebody who is there already. As a blow puts someone down, `placeToLie` (`game/lying.js`) works out where that fall would leave them and, if it is on another body or a stone, finds the nearest place and angle that is not; they are carried there in the first half second. Each fall's shape is measured, head to heels. Not Kael, and not the hand-set rooms.
- **The last of them** (OURS: staging, no words). When nobody is left standing the lens draws in, each of Kael's own finds out it is over in their own time, then one low shot from beside the last one down, up at whoever did it; then the clerk's entry as before. Patrols that end with one giving up, and the set battles, keep the endings they had.
- **One of his own is down** (`oursDown`, main.js; `tends`, ai.js; OURS: looks and staging, no words). The fight holds for half a breath, Kael's head goes round to them and it is his own face for as long as that takes; whoever is nearest goes and stands over them until it is plain nobody is getting up, or until somebody swings at them; the cadet who did it backs off, frightened. What is said is the line that was already there for it (`warTick`).
- **What they were doing there** (OURS: staging only, no words). `foundAt()` / `AT_IT` in `main.js`. A patrol, or a blade and his file, is come upon at something, and the ground says what: stood round the Assayers' cache nobody may open; at the cut wood; down at the water; sat under their own standard; at their bread at the bend. In the meadow and the shallows they are coming over the river in a file, and the one in front stops them. One looks round and sees Kael, then the rest; each goes down for the blade lying beside them (`SNATCH`) and comes up with it held high, and any bread stays where it was dropped; on a blade's day it is the blade who looks first, and there is a close look at him. A battle in the meadow, on the far bank or at the wood opens from beside what is being fought over (`stake()`: Violet's standard, Teal's, the wood) with the lines beyond it. A file leader gives the order. The lines no longer walk into each other before the fight begins: they stop at 3.7 m. A press skips all of it, and `found.back()` puts everybody back where the fight has them.
- **When more of them come** (OURS: staging only, no words). `moreOf()` / `moreTick()` in `main.js`, `arrive()` / `pullUp()` in `ai.js`. A later file on an ordinary day is heard running
  first. Whoever of Teal is still up looks round at them and gives ground to them; two of his own see it, one after the other; he looks; the picture leans that way and opens a little, and comes
  back. They run on to about four paces off, where they can be seen, pull up together, and the blades come up; then it is a fight. (They used to stop at the edge of the ground, behind the score
  cards.) A newcomer goes round a hole in the river and strides over a narrow one.
- **Turns** (`ai.js`): the one who has stood ready longest strikes next, and steps in to where he can reach. Before, whoever stood nearest took every turn, and one of them could circle a whole
  fight out, or walk into the edge of the ground and stay there.
- **The two sides, before a battle** (`formUp`, `squareUp`; OURS). Drawn up behind the dark, Teal in a file and Violet either side of Kael. Violet's blades come up one after another, Teal stops walking, there is one look from the side at the ground between them, and Kael's comes up last. About a second and a half longer than it was; a press goes straight in.
- **Going back to the one who is down** (`goesBack`, main.js; stances `kneelBy`, `kneelUp`; OURS: staging, no words). If one of his own is still on the ground when a day is won, he goes back to them before the clerk's slip: the blade put by, down on a knee; they open their eyes, and are sat up with his hand on their shoulder. The blades of the Assay are blunt (canon), so they come round. If two are down, the nearest of the others kneels to the second. Nobody is left lying there when the rest go.
- **The way from one day to the next** (`leaves`, `comes`; OURS). When the day is entered he walks off the field toward where the next one is, and Violet goes with him; then the dark; then the last of the ground he crosses to get there, with the day's card over it, from ahead of him, from the side or from behind, whichever has a clear view. The horn finds him walking. Slower if he is badly hurt. About four and a half seconds in all, between ordinary days only; a press skips either half.
- **After it is won** (`theyStir`, `comesTo`, `gather`, `LATER`; OURS: staging only, no words and nothing new made). The blades are blunt, and Teal's beaten used to lie like the dead until the next day.
  *Theirs*: once the slip is stamped some of them are sitting where they fell, the blade beside them, seeing what still bends; as he goes one is on his feet holding his arm and one is on a knee by the next man; some do not
  get up yet; all of them watch him go. *His*: they come in to him while the count is written, and at supper each has a roll, a drink or nothing at all (`theirs` in `bread`). *The hour*: a fight at noon
  is entered at noon, but supper and the walk off are in the light that comes after it; rain and storm stay as they are. He sits with the sun on his face where there is room to (`sunny`).
  Put right with it: a flag could fill the front of the count (`clothOff`), and one of his own could stand between the lens and his face when a memory came back.
- **The two days, while he chooses** (`waiting`, `atTheirEase`; OURS: staging only, no words). Behind the slips Teal stood facing him like pieces on a board and he stood on guard for as long as the slips were up. Nobody
  there knows he is being looked at: a patrol, or a blade and his file, is at what that ground has them at (`AT_IT`, the same as when the day opens); a line stands easy and somebody walks up and down in front of it;
  Kael and his own have their blades down and look. The lens goes back until he and they are both in. Put right with it: the first press to the right picked out the day already on show.
- **How he comes to the big days** (`walksUp`, `arrival`, `overTheWall`, `downTheSteps`, `downToIt`; OURS: staging, under the cards and lines that were already there, so nearly nothing is added to the wait). The Ford: down out of the camp through the ones who will watch it. The Standard: over the shoulders of the Sisters Vey, one man coming out of the tents with nobody with him. The Lamp: in through the ring of them, or up on to the ridge if the name was wrong. The Assayer: in under the storm to where Voss is hanging. The Valley: down through his own, who have left him the width of a man, with the two Houses over their heads. The Keep: over the east wall on the boots, past Lucan's shoulder. The Pinning is the other way about: he is already there, and the Auditor's Blade comes from behind her chair and down the steps as the line says so. On the nights, and the night before the Ford, he walks the last of the way in. Not day three (he wakes there), the Pairing (he is sealed in), the vent stack, or night thirty on the dais (no ground behind him).
- **The background people, one at a time** (OURS: faces, hair and dress of people canon does not name). Nobody in a line is the same person twice. *Bodies*: the four of Teal and the first two of Violet each have a face, a skin, lips to go with it, hair and a way of wearing the kit (`TEALS`, `VIOLET_BOY`): a tabard, or a sash and a neckerchief, one shoulder of plate or two. *Copies* (`ownHead`, `headOf` in `char/crowd.js`): a copy takes the hair of one of the others, a skull a little longer or broader, and a skin of its own; the geometry is what is already there, so it costs nothing to draw. *Throats*: the doublet closes at the neck (bare skin came through it in points) and the collar is cut finer than the rest of a coarse body.
- **Hair looked down on** (`STYLES.swept`, `buildHair` in `char/hair.js`; Kael, Corin, Merrow and the ones like them). The camera in a fight is over their heads, and from there the parting was a bare seam, the crown a smooth button and the gaps between the locks showed what was under them. The two sides cross at the parting, shorter locks lie in the gaps, six go back over the crown, and a lock thrown up off the head has body under it, so no sky shows between the two. The fine hairs drawn at a combed-back hairline are shorter and fainter: they read as scratches.
- **How each of them waits** (OURS: staging only, not a word of it is new). The background cadets had one way of standing about between them. `src/char/manners.js` gives each a temper (steady, nervous, restless, tired, drilled, curious), the same one every time he is seen: how he breathes and sways, how soon he looks round at whoever is speaking, and what he does in the meantime (shifts his weight, looks at his boots or the sky, rubs his nose or his neck, straightens a cuff, wrings his hands, nods off and catches himself). Pairs who stand together lean in and mutter. A close bolt makes them start, some more than others. They keep stiller while somebody talks. It all comes from the clock and who he is, so nothing is stored. The people in the fights wait the same way before and after, never during. The big sandy cadet's freckles, which ran together into a stain on his nose, are fainter, and the nose is a little smaller.
- **How the big days end** (OURS: staging only, not a word or a note of music is new). The openings had been worked on and the endings had not: whoever lost was gone on the next cut. Now, in `src/game/main.js` under "after the last blow of the big days": at the Ford nobody comes in for Vant, he gets himself up out of the river, looks at Kael, and goes back across to a House already turning away; at the Standard the older sister gives the younger her hand, and they get up together; at the Assayer's he is left on his knees in the mud while the two Houses walk off after his cloak; in the valley one of Kael's own is pulled up off the ground by another. After Corin's choice you see what was chosen: turned out, his boots stand empty by the fire while he goes up the ridge path with everybody's back to him; kept, he is on his knees with the slate, writing what he is told, and looks up grateful. The wrong-name version on the ridge has its own shots. A press goes past any of these, and now moves the words on over Corin too. `handUp` does the hand up: two people, the grip met by both arms wherever they stand. The crowd is no longer stood on top of Kael while he eats after a big day.
- **How he gets up** (the second wind, `secondWind()`). Canon (the bible, v0.54): what he sees is Seren in the furnace doors, "Every breath I take is hers. So I get up." The picture is now there (`plates/furnace.webp`), and once he has gone back to Last Bell her face follows it on "is hers". The second time in one run it is the Table, as canon takes them in turn (v0.56): "They opened my bones so that I could stand here. So I stand." **That line is not recorded yet**: it shows as text.
  - OURS, staging only (`thinksOver()`): it opens on the same low shot as losing does, and each of them takes it for the end. *Dorian* cannot look; *Vant* starts home; *the Sisters* look at each other and go; *Lucan* looks up at his mother; *her champion* never takes his eyes off him. Then the picture, his face with the eyes opening, and he comes up in front of them while they turn round. A press goes past it once the words have begun.
  - Whoever lies on a slope now lies along it (`Fighter.place`, `lieW`): they used to lie level, so uphill the arms and neck went into the ground and downhill the chest was a third of a metre off it.
- **How he loses** (OURS: staging only; no word is added). `overHim()` in `main.js`: he lies across the front of the shot, and past him is whoever put him down. *Dorian* comes down on a knee with a hand on his chest. *Vant* looks, and goes home. *The Sisters* turn on the one breath. *Corin* stands with his arms round himself and cannot look. *Voss* does not trouble to look down. *Lucan* looks at him, then up at his mother. *Her champion* stays where he is. In the war one of Violet's own kneels to him while the others walk off. Then the camera goes up and the colour goes out, as before. `overDone()` puts everybody back once it is dark. A press goes past any of it.
  - At the desk (`hub.wake()`) the first thing seen is his face with the eyes shut; they open on the page and the camera draws back. He can walk or open the ledger at once.
  - Put right with it: the light that warns of a blow froze on whoever was about to strike when he went down (also at the second wind); lines waiting their turn were spoken over the losing; a fighting tip stayed up over the card and the page.
- `aftermath` moves his own out of the lens and keeps the pump house and the slip off the fallen; `bread` turns him to face a clear way.

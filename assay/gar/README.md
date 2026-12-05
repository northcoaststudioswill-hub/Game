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

## Fighting

Two forms meet at the Ford, and each is its own set of clips in `src/anim/moves.js`.

- **The Turn** (Kael). Practical aggression. He stands ram side forward with the blade coiled at his hip, and he never gives ground: he does not stop pressure, he turns it. The chain is cut, reverse cut, leaping overhead. Round it he has the Wide Cut, the boot, a headbutt when the boot is thrown chest to chest, the ram on its piston, the hook line, and Breach on a full reserve. His parry carries him round behind the man who struck.
- **The Measure** (Vant, and the Accredited). Upright, side on, point in line, fought from a kept distance. Three blows: thrust, cross cut, overhead. A parry answers by itself. A guard turns a light cut aside and has to be broken with the boot, the ram or a heavy blow.

Each character moves from a profile (cadence, stance, guard, anticipation, recovery, turning, fatigue, confidence) in `src/char/defs.js`; the profile scales the clips, so two men given the same move do not throw it alike.

**Pace.** The feel is the first style test's: a cut winds up in about a tenth of a second and the next one chains a fifth of a second later; every blow that lands flinches the man and drives him back; hits stop the frame (0.075 s light, 0.13 s heavy), shake the camera and kick the lens. Inputs are buffered for a third of a second, attacks aim at the nearest man in front of the stick, and once a blow is on its way the dash cancels the rest of it.

**Rules.** A blow lands when the drawn weapon passes through the other man inside the move's arc and reach; the animation is the hitbox's clock. A strike landed in the last 0.17 s of an enemy wind-up is a clash and staggers him. An ordinary killing blow drops a man to his knees and then over; a heavy one takes him off his feet onto his back. Men fall faster than they rise. A captain who has been hit three times running sets himself and answers through the fourth.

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
| Breach (full reserve) | Q | RT | BREACH |
| Dash (cut out of it for a dash cut) | Space | A | DASH |
| Parry (the Turn) | I / Shift | LB | PARRY |
| Pause | Esc / P | Start | — |

You can skip a shot in a cutscene with Enter or a tap.

## The desk and the runs

**The hub** is the clerk's desk: Kael as Edric Sorrel, Clerk of the Count, on the fourth ring of the Spire, the night before the Stair. The Count lies open on a standing desk. Opening it shows two pages: on the left what has been written (one entry per run) and the memories that have come back; on the right the Assay's calendar. Only day nineteen opens for now.

**A run is a memory.** Opening day nineteen plays three days of the war in the valley, the night before, and then the Ford.

- **Days.** Each day is fought at one of three places in the valley (the wood line, the upstream bank, the white ribbon), at its own hour, against House Teal in two or three waves. Which days, which places and who stands in them are drawn fresh each run (`?seed=` fixes them). Teal sends cadets, pickets (who hold a guard that has to be broken) and blades (trained duellists who parry).
- **Memories are the powers.** Clearing a day brings one memory back, chosen from three slips. Each changes how Kael fights for the rest of the run (`src/game/run.js`): for example *Aim it up* makes the leaping overhead a launcher, *Banked* fills the reserve faster, *The washer* gives one more second wind.
- **The night before.** At the camp he either sits at the fire (half his health back) or keeps the watch (another memory).
- **The Ford** is always day nineteen and always single combat with Vant. The full canon intro and outro play the first time; after that they are short.
- **Death is the memory breaking.** One second wind (Seren), then he is back at the desk. There is no reset and nothing is lost but the thread.
- **The ledger persists** (localStorage). Every run is entered, won or lost, and each line written counts toward recalling more memories for later runs.

**Not for the record.** The ledger also opens the Ford alone (the duel with its full intro, which restarts a little easier if lost twice) and the cadet melee (Teal cadets two and three at a time, replaced as they fall).

What is canon and what is not: the calendar, the desk, the Ford and every quoted line are from the story bible. The skirmish days, the three kinds of Teal soldier, the memory effects, the fire-or-watch choice and the clerk's room and dress are provisional and carry no new lines in Kael's voice.

## URL flags

- `?q=mobile` or `?q=high`: quality tier. Phones choose mobile on their own, and the choice is saved from the pause sheet.
- `?mode=run`: start in a memory, skipping the desk. `?seed=7` fixes the run.
- `?mode=duel` (or `?skip=1` to start in the fight) and `?mode=melee`: the two practice modes.
- `?q=test`: a coarse preset for headless checks.
- `?bot=1`: autoplay Kael, for soak tests.
- `window.GAME`: debug hooks (`fixedDt`, `victory()`, `secondWind()`, `enterRoom(i)`, `dbg.kill()`, `ui`, the fighters, the AI).

## Layout

| Folder | Contents |
|---|---|
| `src/core` | SDF sculpting and surface-nets meshing |
| `src/char` | anatomy, gear, hair, builder, character definitions (Kael, Vant, Lucan, cadets) |
| `src/render` | materials (plate, gilt, cloth, skin, hair; deterioration; painted light), daylight stage |
| `src/suite` | the character dev suite |
| `src/anim` | rig and IK, track clips and the two forms, animator (planted feet, look-at), verlet cape |
| `src/world` | terrain and river, water, forest with canopy fade, landmarks, the Ford |
| `src/game` | fighters, combat resolution and hook line, Vant's and the cadets' AI, camera, input, effects, administrative UI; `run.js` (memories, places, waves, the ledger), `hub.js` (the desk), `main.js` (the loop that joins them) |

## Notes

- Strikes resolve on authored arcs (reach and angle per move). The blade is the visual, and its trail sells the swing.
- Vant's look is provisional. The non-canon crowd cadets are marked as such in `defs.js`.
- All on-screen text in the encounter is canon: `sootborn/src/ff.js` for the Ford, and `STORY_BIBLE.md` v0.54 for the second wind.

# The Assay: GAR vertical slice

**The Ford, day nineteen.** This is the graphics and combat test slice for *Sootborn: The Assay*, in the Gilded Anatomical Realism direction. It is separate from the Sootborn game on the `sootborn` branch.

- `index.html`: the slice. It is self-contained, so you can open it straight from disk.
- `suite.html`: the character dev suite, where the look is refined. The game is frozen; character work happens here.

## Character suite

Four benches, chosen by the tabs on the left:

- **Inspect**: one character, full quality. Camera views (full, front, ¾, side, back, face, hands, ram, feet, game), a turntable, and a game-camera inset at 1:1. Overlays for wireframe, skeleton, cape colliders and sockets. Every clip, plus pause, frame step, slow motion, run speed, fatigue and a scrub bar. Extreme poses. Painted-light and rim strength. Deterioration sliders and presets. A definition editor (build, height, palette) that rebuilds on demand.
- **Lineup**: every definition side by side on one ground, with a height ruler and pose-all buttons.
- **Face**: the head alone, live-rebuilt as you move the face sliders, with eyes that follow the camera.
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

## Play

| | Keyboard / mouse | Gamepad | Touch |
|---|---|---|---|
| Move | WASD / arrows | left stick | left half: floating stick |
| Chain (3 hits) | J / left click | X | CHAIN |
| Heavy | K / right click | Y | HEAVY |
| Kick (guard break) | L | B | KICK |
| Ram (piston) | U | RB | RAM |
| Breach (full reserve) | Q | RT | BREACH |
| Dodge | Space | A | DODGE |
| Parry | I / Shift | LB | PARRY |
| Pause | Esc / P | Start | — |

You can skip a shot in a cutscene with Enter or a tap.

**Loop:** title card → three intro shots → the duel → one second wind (Seren) → victory (the crossing), Vant down but alive → outro (Lucan on the ridge) → record of the day → enter again.

If you lose after the second wind, the bout restarts a little easier.

## URL flags

- `?q=mobile` or `?q=high`: quality tier. Phones choose mobile on their own, and the choice is saved from the pause sheet.
- `?skip=1`: start in the fight.
- `?bot=1`: autoplay Kael, for soak tests.
- `window.GAME`: debug hooks (`fixedDt`, `victory()`, `secondWind()`, `ui`, the fighters, the AI).

## Layout

| Folder | Contents |
|---|---|
| `src/core` | SDF sculpting and surface-nets meshing |
| `src/char` | anatomy, gear, hair, builder, character definitions (Kael, Vant, Lucan, cadets) |
| `src/render` | materials (plate, gilt, cloth, skin, hair; deterioration; painted light), daylight stage |
| `src/suite` | the character dev suite |
| `src/anim` | rig and IK, move clips with timing data, animator, verlet cape |
| `src/world` | terrain and river, water, forest with canopy fade, landmarks, the Ford |
| `src/game` | fighters, combat resolution, Vant's AI, camera, input, effects, administrative UI, encounter |

## Notes

- Strikes resolve on authored arcs (reach and angle per move). The blade is the visual, and its trail sells the swing.
- Vant's look is provisional. The non-canon crowd cadets are marked as such in `defs.js`.
- All on-screen text in the encounter is canon: `sootborn/src/ff.js` for the Ford, and `STORY_BIBLE.md` v0.54 for the second wind.

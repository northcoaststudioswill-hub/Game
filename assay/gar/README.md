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
- **Hair** is a close scalp mass with explicit locks swept over it (`src/char/hair.js`). A lock runs from a root to a tip on the head, lens-shaped in section with a ridge, wide at the root and ending in a point. Styles are recipes: Kael's is rooted along a part and thrown over to his right, the tied and pinned styles are combed over the crown to a knot. Locks carry painted strokes and a highlight in the hair's own colour.
- **Bodies** are built at heroic proportions: long legs, a tapered trunk, slim limbs, the head a little large.
- **Plate** is cut from the body at an offset, and its outer face sits exactly at that offset, so armour is fitted, not inflated. Arm and leg plates use a clean per-limb field measured from the body. Each plate is shaped: edges flare out, the breastplate has a keel and a plackart rising to a gilt point, tassets come to a point, greaves and cuisses have ridges. The gilt trim is a raised bead in the same surface with a drawn line where it meets the plate. A plate that lies under another is cut away beneath it, keeping a tuck under the rim.
- **House colour** is worn: Kael's violet cape and sash on a belt, Vant's teal tabard and pauldrons, Lucan's gold cloak.
- **Painted light** is in every character material. Plate leans cool on the side turned from the key. Skin, hair and dyed cloth deepen in their own hue instead of going grey, and the terminator runs warm. A sky rim lifts silhouettes.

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

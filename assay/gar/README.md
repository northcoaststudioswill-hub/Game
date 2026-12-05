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

- **Faces** are sculpted on a landmark plan (crown, brow, eye line, nose base, mouth, chin). Eyes are separate balls with a lifted sclera, so they read in shade. Lids, lashes and a drawn mouth line sit on the surface. Brows are tapered ribbons projected onto the skin.
- **Hair** is its own sculpted mass of clumped locks: broad, flattened, tapering to points, grown along a flow over the scalp, meeting in crisp grooves. It is meshed apart from the head, so the hairline is a clean line.
- **Plate** is cut from the body at an offset. Arm and leg plates use a clean per-limb field measured from the body. Each plate is shaped: edges flare out, the breastplate has a keel and a carried chest, greaves and cuisses have ridges, and the cops swell. The gilt trim is a raised bead in the same surface. A plate that lies under another is cut away beneath it, keeping a tuck under the rim.
- **Painted light** is in every character material: the side turned away from the key leans cool and the terminator runs warm. A sky rim lifts silhouettes.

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

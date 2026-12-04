# THE UNWRITTEN — Genesis Build 001

A playable third-person vertical slice built with three.js. Its job is to establish the game's
visual identity, its main character and the feel of moving through its world — not to be the game.

Humanity has vanished. You are an artificial consciousness rebuilt from human memories.
**The world is accumulated time. You are accumulated memory.** The two are drawn with two
different techniques, so you can tell them apart from the graphics alone:

| | Technique | Built from |
|---|---|---|
| The character | **Contour Anatomy** | Anatomical cross-section lines, internal energy filaments and selective glass surfaces, all generated from lofted guide surfaces on a full skeleton |
| The world | **Sedimentary Reality** | Stratigraphic columns that drive both the geometry (ledges, recesses, joints, erosion) and the shading of every rock, wall, tree and floor |

## Play

Open `index.html` — it is a single self-contained file (no server, no assets).

| | Keyboard + mouse | Xbox controller | Touch |
|---|---|---|---|
| Move | WASD | Left stick (analog) | Left thumb — push past the ring to sprint |
| Look / zoom | Mouse / wheel | Right stick / D-pad | Right thumb / pinch |
| Sprint | Shift | LB, LT or L3 | (stick past the ring) |
| Jump, ledge climb | Space | A | Jump |
| Dodge | Q or right mouse | B | Dodge |
| Crouch | C | R3 | Crouch |
| Strike (3-hit chain) | Left mouse or J | X, RB or RT | Strike |
| Interact | E | Y | Reach (appears when in range) |
| Walk toggle | X | — | — |
| Laboratory | L or ` | — | Triple-tap the top-right corner |
| Hints | H | — | — |

Things to try in **The First Stratum**: wake in the chamber, walk the passage, take the stairs down
to the basin, cross the bridge, reach into the memory on the dais (your right arm rebuilds itself
into the Mason's Arm for 45 seconds), strike the loose stele west of the stream with and without
it, climb the ruin ledges in the east and jump the gap, then walk north under the arch to the edge
of the land.

## Develop

```
npm install
node build.mjs            # minified single-file build -> index.html
node build.mjs --dev      # unminified
node build.mjs --dev --serve   # rebuild + serve on :8080
```

Headless checks (Playwright + Chromium): `tools/play.mjs` (scripted input), `tools/tour.mjs`
(screenshots from given viewpoints), `tools/poses.mjs` (animation pose strips), `tools/mobile.mjs`
(phone viewport with real touch events). Screenshots land in `shots/` (git-ignored).
`?world=test` loads a grey-box world for controller work; `?lab` opens the laboratory at start.

## Structure

```
src/
  main.js                 wiring + frame loop only
  config.js               every tunable value, serialisable (lab export / restore)
  core/math.js            noise, easing, seeded RNG
  character/
    skeletonDef.js        proportions -> joint hierarchy (53 bones, fingers included)
    guideSurface.js       lofted guide surfaces + shared smooth skin weights
    anatomy.js            the anatomy definition: regions, contours, relief, features, the reinforced arm
    contourBuilder.js     turns anatomy into batched ribbon / shell geometry (with morph targets)
    contourMaterials.js   shaders for contours, energy, sections, shell, eyes
    character.js          assembly, construction views, energy events, reinforcement
  animation/
    pose.js  rig.js       flat pose format; FK trunk + analytic two-bone IK
    motions.js            procedural idle / gait / air / dodge / climb / reach / 3-hit melee
    animator.js           blending, lean, landing spring, foot planting, energy response
  physics/
    colliders.js          height function + boxes / ramps / stairs / cylinders / ring walls
    controller.js         kinematic character controller (state machine)
  camera/  input/         orbit camera with collision; keyboard-mouse, gamepad, touch
  world/
    strata.js             stratigraphic columns, atlas, stratify(): layers -> geometry + shading
    sedimentMaterial.js   the sediment shader (inside three's lighting / shadow / fog)
    sedgen.js             generators: buttes, sweeps, prisms, wall strips, domes, discs
    layout.js             site plan + the analytic terrain height function
    firstStratum.js       the level: geometry batches + collision shapes
    flora.js water.js sky.js distant.js terrain.js
  gameplay/
    playerState.js        health, attributes, memory abilities, anatomy slots, progression, choices
    interaction.js        interactables and silent narrative / encounter volumes
    memoryFragment.js  strikeStele.js  effects.js
  ui/                     HUD, touch controls, laboratory panel
```

### Extending it

- **A new area**: write another `buildXxx()` like `firstStratum.js` returning the same shape
  (`group, collision, spawn, sun, hemi, fog, update()`); all generators and materials are reusable.
  Collision never reads render meshes.
- **A new anatomical modification**: add an `alt` loft to a region in `anatomy.js`; the builder
  bakes it as a morph target and `uMorph` sweeps the contours across.
- **A new ability / pickup / encounter**: `PlayerState.grantAbility()` and
  `InteractionSystem.add()`; see `setupGameplay()` in `main.js` for the complete example.
- **A new material family**: add a column recipe + atlas row in `strata.js`.

## Performance

Measured in the laboratory panel (FPS, frame time, draw calls, triangles, resolution).

- Desktop preset: ~1.0 M triangles in the area, ~55 draw calls, 4096 shadow map.
- Mobile preset (auto-selected on touch devices): ~0.5 M triangles, 2048 shadow map.
- Everything static is merged into a handful of batches per material; ground plants are instanced;
  all banding comes from one small atlas texture and procedural shading — there are no image assets.
- Adaptive resolution lowers the pixel ratio only after sustained slow frames and raises it again
  when there is headroom.

## Known limits of this build

- No audio yet.
- Water is shallow by design; there is no swimming.
- Perimeter cliffs are a heightfield plus free-standing mesas; they are not climbable.
- The lab's layer density / relief / erosion and world-detail settings regenerate the area (about a second).

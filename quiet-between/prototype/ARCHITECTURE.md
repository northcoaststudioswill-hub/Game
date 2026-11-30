# The Quiet Between: how the code is laid out

## Source files, built into one

`game.js` is now a **build output**, so don't edit it by hand. The source lives in `src/`, split along the game's own section headers. A JavaScript parser checked every boundary, so no statement or block is ever cut in half.

```
src/
  manifest.json      the order the parts are stitched in (order matters: later parts use earlier ones)
  engine/            rendering, post, audio, textures, characters and the skeleton, input, physics, camera, main loop
  systems/           game state, HUD, encounters, the drop loop, the board and market, standing, crew, the Record, UI
  levels/            one file per place: the Ox, Midwatch, Struck, Harbor drops, the tug, the Landing, contracts,
                     Meridian (the Floor, the Spine, the Port Gallery, the Vaults, Lowmarket, Medals), orbit, the depot
```

Build (from `quiet-between/prototype/`):

```
node build.js
```

It stitches `src/` in manifest order into `game.js`, then rebuilds `play-single-file.html` with Three.js inlined. When the split was first made, the rebuilt `game.js` was byte-for-byte identical to the original.

To add a part, create the file and add its path to `manifest.json` at the point in the order where it belongs.

## Levels and set pieces

The game already loads one place at a time. The URL hash picks the mission (`#tug`, `#run`, `#meridian` …), and travelling between places reloads the page with an arrival tag in `sessionStorage`, so only the current level's scene is built. The world is a set of connected set pieces, not one open world.

### Next step: lazy level files

Right now every part shares one module scope, so all levels ship in one file. The plan:

1. Give the levels a small shared context (the helpers they use: `box`, `mat`, `level`, `USES`, `E`, `say`, `MH`, `spawnEnemy` …) exported from the engine.
2. Turn each file in `src/levels/` into its own ES module that exports `build(ctx)` plus its hooks.
3. The boot code imports only the level the hash names: `import(\`./levels/${MISSION}.js\`)`.

The split above is step zero: each level's code now lives in its own file, so it can be lifted out one at a time.

## The skeleton (characters)

Every humanoid has these joints:

| Region | Joints |
|---|---|
| Lower body | hips, spine (lower) |
| Torso | chest (upper), collarbones |
| Head | neck, head |
| Arms | shoulders, elbows, wrists |
| Hands | fingers (three joints each for Tender and named characters; two for crowds), thumbs |
| Legs | hips, knees, ankles, toes |

The pose system has two layers:

- **`poseBase`** sets the big joints for each state: strike, dodge, talk, walk …
- **`poseDetail`** works out the rest from them:
  - fists when striking or guarding, open hands when talking, a resting curl, a grip on weapons
  - wrists that follow through
  - a breathing chest that counter-turns against the hips
  - collarbones that lift when the arms go high
  - feet kept level under her, with ankles and toes rolling through each step

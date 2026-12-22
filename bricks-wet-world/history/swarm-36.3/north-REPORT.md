# swarm3 / north: Dome gate, causeway, Bayfront, boardwalk and pier, plus trees in paths

`python3 patch.py in.html out.html` makes **one** replacement. It inserts one `{try{...}catch}` block (`/* swarm3 (north): ... */`, embedded in patch.py and also kept as `block.js`) just before the anchor
`/* ---------- trees, the old way (Will: "Mario 64 ...` (asserted to appear once). That puts it after `Math.random=_MR` and before the tree cards, the merge and bake passes. It applies to base.html and gives work.html. Because it only inserts before that comment, it should also apply on top of the other agents' output, unless one of them edits that comment line.

How I tested: Brick was really walked (`walk.js`, waypoints steered with the camera yaw). Each sample logged position, `supportAt` and terrain, plus any mesh Brick's body was inside (found by raycast, run with `&nobake`). Logs: `walk_base.txt`, `walk_after.txt`.

## Will's complaints: cause, change, pictures

### 1. "a weird block that you clip through" by the Dome temporary sign, at the start of the bridge
- **Cause:** for its first 6 m (z -95 to -101) the causeway deck ramps down to meet the gate road. The stucco slab under it stayed flat at a top height of 1.23 the whole way, so at the gate it stood out of the ramp as a block about kerb height. That block had no collider, so Brick's feet went into it (before walk: `CLIP Box@0,-143.5 y0.33..1.23` with Brick at y 0.79 to 0.83). The handrails also stayed flat over the ramp, hanging half a metre in the air.
- **Change:** the slab now starts where the ramp ends. Under the ramp a wedge in the same stucco follows the road surface. The rails and their first two posts slope down the ramp, and the rail colliders go down to y 0.5 to match.
- **After:** 0 clips on both causeway lanes (`causeway`, `causeway_r`).
- **Pictures:** `shots/pairs/cwstart_brick.jpg` and `shots/pairs/cwstart_side.jpg`.

### 2. "a brown thing, like sidewalk or pier, that clips to the ground" across the bridge
- **Cause:** the beach boardwalk ran straight across the causeway road, 16 cm above the asphalt. The causeway rails ran 10 m further inland and passed through it. Coming off the causeway you were blocked from stepping west onto the boardwalk.
- **Change:** the plank over the road is removed and the planks either side now stop at the road edge (|x| = 4.85). The posts were moved in and the colliders trimmed to match. The rails now stop at z -182, where the boardwalk meets the road.
- **After:** `cw_end_to_bw` reaches the boardwalk, and `bw_cross_w` has 0 clips.
- **Pictures:** `shots/pairs/cwend.jpg`, plus the top-down `shots/pairs/topdown_causeway_bay.jpg` (before on the left; south is at the top).

### 3. "the pier doesn't connect to itself, and you clip through most of the pier"
- **Cause:** every boardwalk plank was stand-on-only (`floorOnly`). Walking up from the sand, Brick went into the deck up to his chest (5 to 7 clip samples per approach). The pier started 0.2 m short of the boardwalk and 6 cm above it, and its end box had no collider.
- **Change:**
  - The boardwalk planks are now solid from the sand up. From the grass side the step is 0.2 m; from the sand side you climb or jump up. A fascia board in the plank material runs along the sea side and across the cut ends, so what is solid is also drawn. It is one merged mesh.
  - The three planks over the creek stay a stand-on bridge, so you can still pass under them. **mine**
  - The pier now reaches back to the boardwalk at the boardwalk's height (top 1.40). It is solid, and the end box is solid.
- **After:** `bw_from_beach` and `bw_from_beach2` have 0 clips, and Brick stands on the end box.
- **Pictures:** `shots/pairs/bw_beach_brick.jpg`, `shots/pairs/pier_join.jpg`, `shots/pairs/pier_end_brick.jpg`.
- **mine:** the pier is solid down to the sea bed, so a swimmer can't go under it (`pier_side` now stops at x 42.85). The deck is only about 1.4 m up, so swimming under it would put Brick's head through the planks.

### 4. Other fixes on the causeway
The seven causeway lamps had no collider; they now get a post collider like the boardwalk lamps (r .14).

### 5. "some of these paths still have trees in them"
- **How I swept:** a top-down render of the ground with every tree hidden (`tm_base/`). A tree counts if its trunk is on paving or within 1 m of it.
- **Result:** outside the centre and the two hills, 7 trees. Each was moved 1 to 3.5 m onto grass, with its collider, to a spot that keeps the same bill-in-tree class:
  - Lucky Dome lot corner: (-77.2,-237.2) to (-80.4,-237.2)
  - river walk: (-33.6,-36.1) to (-30.1,-36.1) and (-34.2,33.3) to (-31.4,35.0)
  - Dome gate west look-out: (-19.7,-76.8) to (-22.7,-75.5)
  - the two trees framing the gate road: (±12.5,-81.5) to (±11.5,-81.5)
  - woods tree on the cemetery path: (-51.3,-323.5) to (-53.3,-321.0), moving its instanced trunk and crown
- **Paths painted through solid things:** I checked; nothing found in my area apart from the left-over items below.

## Checks
- **Seed (`lay.js` vs `lay_base.json`, which equals my base run):** signs, houses, cash (492), spawns, J tokens, flyers, crates, town, dests and parts are identical. Trees: same 139 ids; positions differ only at the 6 moves listed above (the woods tree isn't in lay). Colliders go from 1902 to 1909: +7 lamps, +1 pier end box, −1 plank over the road.
- **Regressions:**
  - `roadprops`, `audit`, `reach` and `drive` are byte-identical to game_base. The van reaches every stop with the same numbers.
  - `life2`: no one stuck and no errors, same as base. The hour-by-hour counts move slightly. Base run twice moves as much (`reg/base2_life2.txt`), because of randomness after the seed.
  - Page errors: none.
- **Draw calls (`renderer.info.render.calls`, `calls.js`):** at two fixed cameras, with P pinned and the same results over 3 renders:
  - A, over the causeway, looking south: 125 before, 116 after.
  - B, over the bay, looking at the boardwalk: 201 before, 199 after.
  - No new lights. New static geometry: 1 merged fascia mesh, 1 wedge, 2 short rail pieces.
- **Syntax:** `node --check` on the extracted module passes.

## Left alone, and why
- **For the centre agent:** trees T29 (12.7,-14.5) and T37 (8.4,16.6) sit on centre paths (r<43).
- **For the hills agent:** tree T28 (66.9,-40.4) is by Lantern Hill. The box over Mort's cellar door (-37.5,-54.5) sits on the river promenade by Mort's hill.
- **mine:**
  - The Dome gate sign posts (±3.6,-88.4) have no collider. They stand right at the kerb, and a collider would overlap the road.
  - The flyer posts and the Dome Gate postcard (5.9,-98) are collectables, so they get no colliders.
  - The Buoy Line sign posts, the buoy poles and the beach rocks by the gate coves can still be walked through. They are thin or low, and I did not want to add colliders by the water's edge without checking the beach-walkers.
- The teal box at (-9.7,-202.1) on the boulevard is a small moving character model (body, eyes, arms), not scenery.
- The white line painted across the road at the top of the ramp was already there.

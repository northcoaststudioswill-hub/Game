# swarm2 / river: the river band of the circle (r 43 to 76)

Build under test: `work.html` in this folder = pristine `work27.html` (36.1) + `patch.py` (which reads `blocks.js`).
All pictures are at midday unless named; `shots/pairs/` holds the before/after pairs (same camera, 36.1 on the left).

## What looked wrong, ranked by how much a player sees it, and what I did

### 1. The five river crossings were slabs, not bridges (fixed)
- **Before:** each crossing was a 6.8 m wide box with square ends laid on the pool deck. It stood 13 cm proud of the road with a
  rounded white lip; the road's kerb, pavement, edge line and centre line all stopped at it; the pool deck's pavers ran across the
  carriageway between the road and the slab; from the sky each one was a blank grey rectangle. The Brickland one ran on into the
  junction at its far end, and the pool deck showed through the asphalt round it (the "dog-leg polygon").
  `shots/pairs/bridge_S_from_road.jpg`, `bridge_E_low_aerial.jpg`, `bridge_brickland_low_aerial.jpg`, `top_brickland_gardens.jpg`.
- **Change:** the road itself now runs over the river. The bridge deck's top is a thin surface drawn with **the ground's own
  paint material** (the very same shader object), so the asphalt, both white edge lines, the yellow centre dashes, the kerb and the
  1.25 m pavements cross the river with no join, and it ramps into the road at both ends (5 cm over a metre, where it used to be a
  13 cm lip). Each side gets a low cream wall with a pool-blue cap, a chrome handrail on short posts, and an end post at each
  corner (blue band, stone cap, yellow ball: the arch's colours). Over the channel there is an edge beam under each wall and a
  soffit, on top of the two girders that were already there, so from the water and from a dug channel it has a real underside.
  The Brickland bridge also paves its junction: the last 14 m of each ring-road arm and the round where the three meet.
- **Play:** the floor you stand on is the full width now (walls at 4.9 m, was a 3.4 m strip with the rails at 3.15 m) and 10 cm
  lower (deck + 5 cm, was + 15 cm). The railing's collision moved out to the new walls. The Brickland bridge had **no** railing
  collision at all in 36.1 (its rails were inside the traffic-lane test); it has walls now, both sides.
- **mine:** how the walls, caps, posts and beams look. No lore in it.
- After: `shots/after/a_br0_road.jpg` ... `a_br4_hi.jpg` (all five, from the road, from the deck, from the channel, low aerial).

### 2. The sluice gates were built along the river, and frozen (fixed)
- **Before:** each "sluice gate" (two grey posts and a yellow beam) was turned 90 degrees: the posts stood **in the middle of the
  channel**, 9.6 m apart, with the beam lengthways between them (`shots/before/m_seam3-2_hi.jpg`). And the load-time merge
  baked all eight into the static scenery, so the code that hides them until a section is dug did nothing: on day one every
  garden had a yellow bar on grey stumps lying along its path. Those are the eight yellow bars on Will's top-down.
- **Change:** each gate spans the channel on its section line, posts on the two banks, beam across, two little winches on the
  beam. All eight are two instanced draws that follow the river's state, so they are really gone in the gardens.
- **mine:** the gate's look, and the rule in fix 3.

### 3. Where two sections at different stages met, the channel just stopped (fixed)
This is what the player looks at for most of the game: sections are dug, tiled and filled one at a time.
- **Before** (`shots/pairs/seam_*.jpg`): a filled section ended in a free-standing wall of water; tile turned to dirt on a
  ruler line; and a dug section looked straight into the next garden's underside (the dirt channel carrying on under a floating
  lawn, hedge tubes open at the end, flowers in mid air).
- **Change:** where the two sides of a gate are at different stages the gate is **shut**: a ribbed steel leaf from the channel
  floor to the coping with a yellow top rail and two lifting stems up to the winches. So a dug section ends in a wall, tile is
  kept from the dirt, and a filled section has something holding its water in. Where both sides are at the same stage the leaf is
  out and only the frame stands. A shut leaf is solid (so Brick can't walk through steel, or out of the water onto a dry floor);
  a pit between two gardens was already closed at both ends by the ground, so nothing new can trap him.
- Also: the water surface is now cut at each section line. It was one ring with shared corners, so at a full/empty line the
  surface sloped down through the gate for half a metre either side. Same triangle count.
- After: `shots/after/m_seam*_{deck,hi,chan}.jpg`, `m_g0_hi.jpg` (the gate that sits against the Brickland bridge),
  `a_mixed_top_all.jpg`.

### 4. The pool deck's edge was a saw-tooth all the way round, both sides (fixed)
- **Before:** the "ragged scalloped edge". The deck ended in a shallow slope, and the lawn is a coarse 0.9 m mesh that dipped
  under it and rose over it at random, so white teeth showed along 800 m of edge (`shots/pairs/walk_in01.jpg`, right side;
  `walk_out1.jpg`).
- **Change:** the deck ends in a short upright face (reads as a white kerb stone), and the drawn lawn stays under the deck up to
  the edge and meets it 3 cm below the paving. Numbers only, in two existing lines; what Brick stands on (`terrainH`) is the same.

### 5. Four opening-day bunting poles stood in the middle of the four straight roads (fixed)
- At the bridge mouths, on the centre line (`shots/before/m_brS_road.jpg`). The pole list checked buildings and the channel but
  not roads. Those four are no longer planted; the strings either side stop at the bridge.

### 6. The eight gardens were one garden eight times (improved, modestly)
- Each section keeps its beds but is planted in its own three colours, out of the six flower colours the build already has
  (pink/white/purple, yellow/orange/white, red/white/yellow, ...). With the yellow bars gone and the clean deck edge the gardens
  read as planted beds on a river's route. `shots/after/a_in*.jpg`, `a_out*.jpg` (the whole loop), `shots/pairs/walk_in05.jpg`.
- **mine:** which three colours each section gets.

### 7. An umbrella on top of four of the DIG HERE stakes (fixed)
- Last week's story report noted it: on sections 0, 2, 4 and 6 a deck umbrella stood 2.4 m from the stake, sign under the
  canopy. Those four sets (and their bounce pads) move about 10 m along the inner deck, clear of stake, dirt pile and arch.
  I checked this in the pictures of sections 0 and 2, not by measuring all four.

## What I looked at and left
- **Ring-road junctions** (inner and outer ring with the four straight roads): clean. Kerbs and edge lines meet properly, centre
  dashes fade at the junction, no overlapping paint (`shots/after/a_jx_*.jpg`). Nothing changed.
- **The Brickland road's shape** (the acute wedge where it leaves the inner ring, the kink where the outer ring detours to meet
  it): the road lines are what the seeded placement, the terrain and the van's routes are built on, so I did not move them. With
  the bridge and the junction paved the kink now reads as a three-way junction (`shots/after/a_top_BL.jpg`). Straightening it is
  a roads job with a new seed.
- **Dug, tiled, filled, drained, Opening Day** (`shots/after/a_{dug,tiled,filled,dry,open}_*.jpg`, one section and two bridges
  in each): walls, floor and coping meet the deck cleanly; water meets the walls; sawhorses, tape, arch, ribbon, stage and
  bunting are where they were and read well. Nothing there needed changing beyond 1 to 4.
- **Deck furniture:** still sixteen identical two-lounger sets in six colours, lying along the river. I only moved the four
  that sat on stakes. Turning some to face the water would block the 2.8 m deck, so I left them.
- **The gate at 22.5 degrees** lands against the Brickland bridge: its inner post stands in the bridge's wall. It reads as a
  gate built against the bridge (`m_g0_hi.jpg`); I left it.
- **Bunting poles on the deck's walking strip** (not in roads): as before.
- **Not done:** low graphics preset not looked at (the code paths are the same; `LITE` only lowers segment counts);
  no real-GPU frame timing (software WebGL here).

## What patch.py touches
Exact-string replacements, each asserted to occur once:
1. pool deck profile, inner edge: two numbers (`[a-3.75,DECK-.3]` -> `[a-3.43,DECK-.31]`).
2. pool deck profile, outer edge: the same two numbers.
3. town ground mesh heights under and beside the deck (one expression; drawing only).
4. ground paint: the "under the pool deck" colour only applies at or below deck level (one `*step(...)`).
5. bunting pole list: `&&roadD(x,z)>5.4`.
6. new blocks (`blocks.js`, 4 blocks, each `{...}` with a `/* swarm2 (river) n: ... */` comment) inserted before `var POSTX=`.
1 to 4 are inside the seeded stretch but change numbers and shader text only: no object is added, removed or reordered.
Nothing outside r 43..76 is edited. (Replacement 4 is in the shared ground paint; it has no effect anywhere a surface is not
within 8 m of the river's centre line and above deck level.)

## Verified
Everything below is on the final `work.html` unless it says otherwise. Scripts and raw outputs are in this folder.
- **Loads clean:** `node --check` on the module; every browser run ended with `ERRS []`.
- **The seed (S/swarm/lay.js vs lay27.json):** signs, houses, trees, flyers, cash ids, crates, J tokens, parts, town cast spots and
  van stops are identical (`lay_final.json`). Colliders 1774 -> 1800: 8 gate leaves, 16 gate posts, 2 walls for the Brickland
  bridge (the eight old railing colliders were moved, not added). One roaming spawn bug reads 0.1 m different, as it does run to run.
- **S/reg5 roadprops, audit, reach:** output identical to 36.1, line for line (`reg_old.txt` = `reg_new.txt`; reach 0; the four
  road props are the Gas-N-Go's on the bayfront). These three, the wall probe below and the big picture sets (`a_*`, `m_*`) ran
  on the build two small steps before final; the two changes after it (the leaf's lifting stems made full length, and the gate
  draws hidden when no gate is up) touch no collider or position. The layout dump, `verify.js`, the draw-call count, the `f_*`
  pictures and the opening-day check were run again on the final file.
- **Dig, tile, fill, through the game's own prompts** (`verify.js`, `verify_final.json`): all eight stakes still give
  "Pay Gary to dig this section · $60" and nothing solid stands on any of them. Dug section 0 for real: channel floor -2 there,
  0.8 next door; gates 0 and 1 up and shut, their leaves solid. Tiled it for real (one supply run in): prompt becomes "Needs a
  lazy river part". Filled it: water rises; gates stay shut against the gardens. All eight filled: every frame up, every leaf out.
- **Bridges:** Brick stands at 0.85 across the full width and 0.80 either end (was 0.95 on a 6.8 m strip, 0.80 beside it). Wall
  collision at 4.9 m: at every sample on both sides of the four straight bridges, and on the Brickland bridge wherever its walls
  stand (they stop short of the junction at its outer end, as the walls themselves do) (`wallprobe_new.txt`; 36.1 had its rails
  at 3.15 m and none at all on the Brickland bridge). Nothing solid in any bridge's traffic lanes. Bills, J tokens, parts, cast spots, signs: none within 0.7 m of a gate.
- **The ending's set:** arch (42.83, 39.11), its posts (38.47, 35.13) and (47.19, 43.09), stage (44.69, 47.89), speech spot,
  sawhorses: same numbers as 36.1 and as last week's story3 report. On the final file (`final_story.js`): all eight
  filled -> arch and stage up, arch posts solid, Brick stands on the stage at 1.30; river dry -> sawhorses up, arch down.
  Seen in `shots/after/f_open_arch.jpg`, `f_dry_closed.jpg`, `a_open_*.jpg`, `a_dry_*.jpg`.
- **Looked at:** the whole loop on the inner deck (16) and outer deck (8) in the gardens; every bridge from the road, the deck,
  the channel and above; one section plus two bridges in dug, tiled, filled, drained and Opening Day; five seams in a mixed
  state; night and rain once (`shots/after/a_night_*.jpg`, `a_rain_*.jpg`): nothing odd.
- **Draw calls** (`calls.js`, median of 6 samples, 36.1 -> this build), three fixed cameras: low aerial over the east bridge,
  eye level by the Brickland bridge, eye level on the south road:

  | state | aerial | Brickland | south road |
  |---|---|---|---|
  | gardens (day one) | 205 -> 208 | 258 -> 263 | 123 -> 124 |
  | mixed stages | 181 -> 186 | 235 -> 240 | 111 -> 111 |
  | all filled | 173 -> 175 | 254 -> 255 | 112 -> 111 |

  So it costs 0 to 5 draws in 110 to 260: one per bridge deck in view (they share the ground's material but are their own meshes,
  culled with the ground tiles), and two for the gates (one for frames, one for shut leaves; none on day one). The walls, posts
  and beams go into the load-time merge like the old slabs did. Triangles in the widest view: about +24,000 on 532,000 (counted
  twice, colour and shadow pass). No new lights, materials with new shaders, or transparent surfaces. If those five draws
  matter, the five decks can become one mesh.

## Left for someone to decide
- The gate leaves are a new solid thing in the channel (only between sections at different stages). I think it is right; it is
  the one change here that alters where Brick can walk.
- The gardens' structure is still the same in all eight (hedge, bed, path, bed, hedge). Colour is the only difference I added.

## Pictures
- Final top-downs of the zone: `shots/final_top_gardens.jpg` (day one), `shots/final_top_mixed_stages.jpg` (one of each stage,
  gates shut between them), `shots/final_top_opening_day.jpg`.
- Pairs (36.1 left, this build right, same camera): `shots/pairs/`. Best three: `bridge_S_from_road.jpg`, `walk_in01.jpg`
  (bridge, deck edge and the stray gate bar in one frame), `seam_filled_tiled_in_channel.jpg`. For the sky view:
  `top_brickland_gardens.jpg` and `top_all_gardens.jpg`.
- Everything else: `shots/before/` (b_ = gardens, m_ = mixed stages, b_dry_/b_open_) and `shots/after/` (a_, m_, f_ = final file).
  Sheets named `_sheet_*.jpg` are contact sheets of the same shots.

## Files here
`patch.py` + `blocks.js` (the patch; `python3 patch.py work27.html out.html`), `work.html` (the result), `game.html` (same with the
test exports, built by `mk.py`), `REPORT.md`, `shots/`. Test scripts: `shoot.js` + `gen*.js` (cameras), `verify.js`, `calls.js`,
`wallprobe.js`, `final_story.js`, `reg.sh`; their outputs sit beside them; run logs and shot lists are in `tools/logs/`.

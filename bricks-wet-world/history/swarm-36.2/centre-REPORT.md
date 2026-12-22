# swarm2 · centre of the circle (r 0–43 m) · REPORT

Zone: everything inside the inner ring road. Build under test: `work.html` = pristine `work27.html` + `patch.py` (5 exact
replacements). All pictures are in `shots/`: `B_*` = build 36.1, `A_*` = patched, same camera; `pair_*.png` puts the two side by side.

## What looked wrong (ranked by how much a player notices), what I did, what it looks like now

### 1. No building in the centre had an approach
Every front door opened onto bare mown lawn: step, grass, then the square's paving somewhere beyond. Tony's has no pavement at all.
From the pier the town centre was eight boxes set down on a lawn. (`B_front_tony.png`, `B_front_court.png`, `B_front_gutter.png`,
`B_front_hoa.png`, `B_front_spin.png`.)

**Fix:** a flagstone walk, 2.4 m wide, from each front door straight to the square: Tony's, Spin City, the Courtroom, the H.O.A.,
The Gutter (the Church's steps already land on the paving). Every building here faces the middle of the lake exactly, so the walks
are spokes of the lake's wheel. They are painted by the ground shader (same slab colour, joints and kerb line as the street
pavement), so they sit on the ground at any slope, cost no draw call and add no object. **Mine:** that the walks exist; the houses
on the outer road already have door paths, so it is the build's own idea carried to the centre.
Pairs: `pair_front_tony.png`, `pair_front_court.png`, `pair_front_gutter.png`, `pair_front_hoa.png`, `pair_front_spin.png`,
and from the pier `pair_pier_SW.png`, `pair_pier_W.png`.

### 2. The old Gas-N-Go site was a scar, and the east side of the square was empty
East of the lake: a blank lawn from the square to the ring road (`B_gas_from_square.png`, `B_gas_from_ring.png`,
`B_green_walk_in.png`), and beside it High Tide's forecourt: a dark asphalt car park with four painted bays facing the lake, which
no car can reach (there is no drive to it, and the town has no cars but the cast's). The square's own furniture (34.6: three
benches, four lamps) was all on the west and north, because the Gas-N-Go stood on the east when it was placed. From the pier,
east was the one direction with nothing in it (`B_pier_E.png`, `B_pier_SE.png`).

**Fix:**
- **A green on the walk in from Brickland.** A flagstone walk crosses the old site from the ring road (straight across from the
  mouth of the Brickland road) to the square: the line a player walks on day one. Four trees stand in two pairs along it, a bench
  between them, two flower beds at the ring-road end. Same tree, bench and flower-bed kinds the build already has (the beds are
  Trish's flower bed, longer). **Mine:** the green, where its pieces stand.
- **High Tide's car park becomes a terrace.** The asphalt slab, bay lines and wheel stops are hidden (not deleted: seeded objects);
  the ground paints the same footprint in the square's own pavers with a stone border, joined to the square. The shop keeps its
  pavement, kerb, lamp, TODAY board and crates. **Mine:** dropping the bays. To get the car park back, delete the one-line
  block after `relocate('merv'...)` and the terrace lines of the GLSL block.
- **The square's furniture goes all the way round.** Two more benches (east, by the dog park; south-east, by the terrace) and one
  more lamp (east, at the corner of the east road), the same bench and lamp the 34.6 block builds. **Mine:** the positions.
Pairs: `pair_pier_E.png`, `pair_pier_SE.png`, `pair_gas_from_square.png`, `pair_gas_from_ring.png`, `pair_green_walk_in.png`,
`pair_gas_from_eastroad.png`, `pair_front_tide.png`, `pair_tide_terrace.png`, `pair_ovr_SE.png`.

### 3. The dog park did not read as a place
A thin rail on posts in a circle of plain lawn; the circle ran across the square's paving for 9 m (posts standing on the pavers,
`B_dog_from_square.png`), and the one gap in it faced City Hall's side wall.

**Fix:** the fence now follows the edge of the square's paving on that side, with a gate (two taller posts with ball caps) in the
middle of it, where Beef's loop comes closest to the square (he trots up to the gate and round); a second rail makes it read as a fence from the ring road; the ground
shows the dirt loop Beef has worn and a paved threshold through the gate. The 37 seeded posts and the seeded rail are hidden and the
new line is built after the seeded stretch in the same material. No colliders, as before. Hydrant, blocks, sign, Beef: untouched.
**Mine:** the gate position, the second rail, the worn loop.
Pairs: `pair_dog_from_square.png`, `pair_dog_gate.png`, `pair_dog_from_ring.png`, `pair_ovr_NE.png`.

### 4. City Hall's steps ended in grass
A strip of lawn lay between the bottom step and the square, with the two podiums standing in it (`B_pier_N.png`, `B_ovr_NW.png`).

**Fix:** an apron in the square's pavers, the width of the steps, from the bottom step to the square. Painted. **Mine.**
Pairs: `pair_pier_N.png`, `pair_ovr_NW.png`; close up (after only): `A_hall_apron.png`.

### 5. The three roads ran into the square with no edge
Asphalt, centre line and all, stopped dead at the paving ring (`B_enter_E.png`).

**Fix:** the square's pavers carry 1.6 m up each road as a threshold with a stone border (painted; nothing stands in the road).
**Mine.** Pairs: `pair_enter_E.png`, `pair_enter_S.png`, `pair_enter_W.png`.

### 6. One bench in the way
The 34.6 bench at 203° stood in the mouth of Spin City's new walk. It moves 1.5 m round the paving to the corner by the west road
(one number in the bench list: 3.55 → 3.47). `pair_pier_W.png`.

Final top-down of the zone: `shots/A_top.png` (before: `shots/top_before.png`; side by side: `shots/pair_top.png`).

## Other states (patched build)
- **Lake drained** (the state most of the game is played in; set with the game's own `lakeSet(false)`): `A_D_pier_N.png`,
  `A_D_pier_E.png`, `A_D_pier_SW.png`, `A_D_bed.png`, `A_D_ovr_SE.png`, `A_D_ovr_NW.png`.
- **Night** (22:00): `A_N_pier_E.png`, `A_N_pier_SW.png`, `A_N_green.png`, `A_N_ovr_SE.png`.
- **Rain**: `A_R_pier_E.png`, `A_R_green.png`, `A_R_ovr_NE.png`.
See "Verified" for what they showed.

## What patch.py touches (5 replacements, each asserted to occur exactly once, anchors left intact)
1. `const SW2C=...` (one GLSL block in its own const) inserted in front of `const GLSL_GROUND_COL=\``.
2. `${SW2C}` inserted in `groundCol` in front of the comment `/* the lake that isn't there: dried, cracked mud */`.
   The block only runs for 19.2 m < r < 41 m, so the rest of the island and the Bayfront pay one comparison per pixel.
3. One block after `relocate('merv',...);aiInit();` (after `Math.random=_MR`, before `bakeStatic()`): hides children 2.. of
   `FORE.tide.g`.
4. `[2.62,3.55,4.42]` → `[2.62,3.47,4.42]` (the bench).
5. One block in front of `/* what the lake was hiding ... */` inside the 34.6 lake-square block (line ~8312, long after the seed,
   before `bakeWorld`): benches, lamp, green (trees, bench, beds), dog park fence.

Nothing is created, removed or reordered inside the seeded stretch. Nothing outside r = 43 m is touched.

## Left alone, and why
- **Buildings are where they were.** The west side is still five buildings close together (the Courtroom and the H.O.A. are 1.5 m
  apart; Tony's north corner stands on the west road's kerb; Trish's Yukon is parked against Spin City's corner). Moving a building
  moves its colliders, NPC spots, cash, J tokens, back lot and van stop; not a polish job. The walks give each its own front.
- **The lake's edge looks ragged from the sky** (the cracked-mud bank is wide between the roads and nothing at the roads). That is
  the terrain: roads lie low, the lawn stands 0.85 m higher, and the water finds the level. Changing `terrainH` moves every seeded
  height. At eye level it reads as a shore with reeds (`A_pier_*`), so I left it.
- **The lamp dead centre in front of City Hall's door** (34.6) and the church's climbing crates beside City Hall: play pieces.
- **The Brickland road's join with the ring** (river agent's road). From inside the ring the kerb and pavement are whole
  (`A_join_in.png`, `B_join.png` top-down). What reads as broken from the sky is outside my band: the notch of pavement where that
  road meets the bridge deck at about (46.5, 21.5), and the two roads' white edge lines crossing in the mouth of the junction.
  My walk across the green lands on the ring's inside pavement at (33.1, 12.2), straight across from that mouth; a painted crossing
  over the ring road there would finish the route to Brickland and needs both sides (not done).
- No new lights, signs, names, characters or story.

## Verified
All on `game.html` (= `work.html` + the test export line), against `game0.html` (= pristine `work27.html` + the same line), in the
same session. Logs: `reg_old.txt`, `reg_new.txt`, `lay_old.json`, `lay_new.json`, `ext_old.json`, `ext_new.json`, `log_*.txt`.
- `patch.py ../../work27.html out.html` reproduces `work.html` byte for byte; `node --check` on the module passes; the page loads
  and plays with **no page or console errors** in any of the runs (shots, drained, night, rain, regression).
- **The seed.** Before `Math.random=_MR` the only added text is the GLSL string and its `${SW2C}` (no Mesh, Group, `rnd()` or
  `cash()`). `S/swarm/lay.js` on both builds: signs, houses, cash ids, J tokens, flyers, crates, dests and parts **identical**.
  Differences, all accounted for: `trees` +4 (the green's four, on purpose); `cols` +10 (4 trees, 3 benches, 1 lamp, 2 flower
  beds); one spawn bug and Beef are 0.1–0.3 m along their own walks (they move; the stored `lay27.json` differs from this
  session's baseline in the same two entries).
- Beyond lay.js (`ext_*.json`): history plaques, leaks, manholes, postcards, every bill's position, the settle list, the moved
  list, **every hangout's standing spots** (17 places) and the number of townsfolk are identical. The only collider changes inside
  r < 46 m are the ten above and the bench that moved.
- `S/reg5/roadprops.js`, `audit.js`, `reach.js`: output identical to the baseline (4 / same lists / 0). Nothing new stands in a
  road; no NPC is inside anything new; nothing new floats.
- **Performance.** Visible meshes under `world` after the merge passes: **2444 before, 2440 after** (no increase); merged static meshes 642 → 643. The new
  pieces use materials that merge with what already stands in the same 48 m cell, the green's tree crowns join the existing
  instanced crown sets, the paint is shader-only, and there are no new lights or transparent surfaces. `renderer.info.render.calls`
  at four fixed cameras (pier looking north / east road looking west / the green from the ring / high over the south):
  baseline 2130, 853, 1176, 2449 and (second run) 2105, 855, 1210, 2514; patched 2136, 860, 1180, 2490 and (earlier build of the
  patch) 2121, 869, 1187, 2496. People and traffic move between runs, so the baseline itself swings by 2–65 calls; the patched
  numbers sit inside or within a handful of that spread. I could not measure frame time on this machine (software GL, 1–3 fps).
- **Looked at, at eye level:** the full turn from the pier (8 views), every front, the green from three sides, the dog park from
  three sides, the three road ends, four high obliques, the top-down; then drained, night and rain. Drained: the bowl, plug, junk
  and kerb are unchanged and the new paving meets the kerb the same way (`A_D_*`). Night: the walks are lit ground like the
  pavements, the new lamp glows like the other four (`A_N_*`). Rain: nothing odd (`A_R_*`).

## Not done / not checked
- Not played by hand: no controller run through the gate, over the benches or along the walks (colliders are the build's own
  bench/lamp/tree kinds; the fence has none, as before). The van's drive to the pier stop was not re-driven (nothing was added on
  a road; the thresholds are paint).
- Phones / the LITE path and the `high` preset were not rendered (same code path; the shader block has no preset-specific text).
- Opening Day (arch, stage, bunting) not rendered: the stage and arch are at r ≈ 61, outside this zone; no `lampPost()` was added,
  so the bunting's lamp pairs are unchanged.
- A crossing over the ring road to the Brickland road, and the notch at the bridge deck: the river agent's side (see above).
- `pair_front_hall` / `pair_front_church` were dropped: I changed those two cameras between the before and after runs, so they
  were not same-camera pairs. `A_hall_apron.png` and `A_church_steps.png` are after-only.

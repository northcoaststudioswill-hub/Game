# swarm3 (hills): Mort's Wheel hill and Lantern Hill

Apply: `python3 patch.py in.html out.html` (17 exact replacements, each `assert count==1`; applies on base.html and game_base.html).
Shots: `shots/before_*.jpg` / `shots/after_*.jpg` (same camera), height/slope maps `shots/hm_*_before|after.png`
(red = slope > 0.30, orange > 0.15, black = 1 m contours, white = river and outer road edges).

## Will: "the incline of this slope is bad ... the cars all get stuck in it, and they drive through the ground"

**Cause (measured on game_base).** The outer ring road (r 72) ran over the near foot of both hills. Along the road the
grade reached 16.9 % (Mort) and 19 % (Lantern). Worse, the road leaned: the river-deck blend (`d<RW+20`) pulled the road toward
deck height by a different amount on each side, so the road was 2.6 m higher on one edge than the other (41 % cross-slope at
Mort 228.5 deg, Lantern 321.5 deg). The van keeps its body flat (pitch capped at 0.12) and townspeople's cars do not pitch at
all, so on that ground the van sank 0.53-0.65 m into one side and floated 0.37-0.52 m on the other; the cars sank 0.53-0.74 m.
The drawn ground was up to 0.25 m off `supportAt` on the Lantern road. (No stall came from the slope itself in the sim; the
"stuck" look is cars buried to the axles.)

**Change.** Both hills move out into the water, onto two new headlands (the ring was already near the shore there):
Mort's hill 20 m out, Lantern Hill 19 m out. The new hills are lower and wider (old peaks 10.6 / 8.6 m at the Wheel / the
Lantern, new 6.75 / 6.0 m), with a flat top and an even flank. The ring road across both sectors is levelled along and across
(smoothed corridor, `HL3.road`), so nothing leans. The shore (ground, beach sand in the ground shader, shallow-water colour in the
ocean shader, beach umbrellas, waterline rocks, bushes, minimap and phone map) follows the headland outline (`HL3.rE`,
`rIsl` in GLSL, `HL3.shoreR`). The ground mesh is re-heighted and its normals and tile bounds rebuilt once at load.

**After (test.html).** Road grade 1.3 % / 2.4 % (max); lean 0.07 / 0.15 m (1-2 %); drawn ground vs `supportAt` <= 0.05 m
anywhere, <= 0.012 m on the road. Van, four runs over the hills: clip <= 0.10 m, float 0, pitch <= 0.012, no stalls.
Townspeople's cars: clip <= 0.06 m. Pairs: `before/after_mort_roadW`, `_mort_roadE`, `_lan_roadN`, `_lan_roadS`,
`_mort_low`, `_lan_low`; top-down `before/after_top_mort`, `_top_lan`, `_top_north`.

**Brick on the slopes.** Brick stands on `supportAt`; the drawn mesh now matches it within 0.05 m on both hills.
The flanks stay climbable (0.28-0.35 slope); the steepest ground left is the beach edge (~0.46).

## What moved (everything else is in place and keeps its height above the ground)

Moved with its hill (out 20 / 19 m, after `Math.random=_MR`, so the seed is untouched): the Wheel (and its ticket stand, J
`j3_0`, part `wheel`), the Lantern (sign, hatch, 3 vents, J `j3_1`, spawn `s10` and its bill `136_-81_-500`, one tree
66.9,-40.4), Lil Cache and the five who live up there (`sparkl`, `feed`, `snake`, `general`, `brood`, homes too), the
map marks "Mort's Wheel" and "Lantern Hill". The van's "Lantern Hill" stop is now a spot on the road below the Lantern
(r 79 on the hill's line) instead of the Lantern itself, which is now 28 m off the road (as Gas-N-Go already does).
Re-seated only: 77 drawn objects, 44 colliders, 233 data points, 1 crate (`c78_-42`, on its lowest corner).

**Seed proof** (`S/swarm/lay.js` vs `S/swarm3/lay_base.json`): signs 32, houses 32, cash 492, flyers 20, crates 28 (ids and
spots identical; the crate picker runs against the old hills, see `crate0/crate1` blocks), trees 139, J 24, parts 8, cols 1902.
Diffs are only the items listed above (spawn 10, j3_0, j3_1, 6 TOWN, tree 28, dest Lantern Hill, part wheel). Bill ids all kept.

## Checks
- `node --check` on the module: OK. Page errors: none (title, play, all scripts).
- roadprops: identical (4 / 4). reach: 0 / 0. audit: identical except part `wheel` (it rides the Wheel; ground 10.6 -> 6.7).
- drive: identical, every stop reached; Lantern Hill 7.8 -> 7.7 m from the stop, off-road 0. life2: same pattern both
  builds (counts differ by the usual run noise; no one stuck).
- Object audit in the zone (1053 objects, 1039 colliders): 0 changed height above ground, 0 colliders changed.
- Draw calls before -> after: mort_roadW 462 -> 472, lan_roadN 547 -> 518, mort_sea 1507 -> 1481, lan_sea 1519 -> 1495,
  top_north 768 -> 749 (all 12 cameras within +10 / -30). No new lights, meshes, materials or per-frame work.

## Judgement calls (**mine**)
- **mine:** moving the hills out instead of only flattening them in place (in place, a gentle road meant almost no hill).
- **mine:** distances (20 / 19 m), new heights, flat-top trapezoid profile, elliptical headland shapes, sand widths.
- **mine:** the Lantern's neighbours go with it (they live "up there"); the Wheel's ticket stand goes with the Wheel.
- **mine:** van stop for Lantern Hill on the road, 79 m from centre on the hill's line.
- **mine:** beach umbrellas / waterline rocks / bushes keep their angle and sit at the same distance from the new shore.

## Left, and why
- The Lantern's postcard spot and its history plaque (fixed at 69.7,-57.7, placed after the seed) stay where they were; they
  are now on the new hill's inland flank, on the ground. Moving them is a story-text call, not mine.
- The hatch is a hillside box (by design partly in the slope); at its new spot it sits as before (rel -0.10).
- Jobs near the hills: none block the road or clip after the move; I did not move any.
- Townspeople's cars do not pitch on slopes (game code); with level roads it no longer shows.

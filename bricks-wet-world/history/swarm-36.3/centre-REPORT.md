# swarm3 (centre): the town centre becomes a civic square and park

Build 36.2. Apply with `python3 patch.py in.html out.html`. The patch makes 6 exact replacements, and each one is asserted to match exactly once. I applied it on top of the hills and north patches in all five orders I tried, and every order gave byte-identical output. Calls marked **mine** are my own judgement.

## What patch.py touches
1. **Part 1** is a new block inserted before `/* map polish: Big Merv…`. It runs after `Math.random=_MR` and before `relocate('merv')`, `aiInit()` and the static merge. It moves the buildings and everything attached to them, takes down the pipe, adds the roof walkway and the Yukon's pad, moves the people who work there, updates the leak round, and stops the van leaving the road inside the ring.
2. **Part 2** is a new block inserted before `function crateHit(`, which is after the crates and flyers are placed. It moves the colliders, crates and flyers, puts the map marks back, moves one tree off a new site, removes the three road stubs, and lowers the pier.
3. **Part 3** is a new block inside the 34.6 lake-square block, before `/* what the lake was hiding`. It adds the park furniture and updates the pier sign and the chain prompt.
4–6. Three edits to the SW2C ground paint. They remove the road thresholds, the walks to buildings that moved and High Tide's terrace, and add the walks that replace the stubs plus the Courtroom's walk.

## Complaint by complaint
**Roads run into the pond; cars drive to the pier and turn round.** Cause: the ROADS list still had three stubs (east, west and south) from the inner ring to r=18. The van, the townspeople's cars and the ground paint all followed them. Fix: the stubs are removed from ROADS, from the drawn ground (the island material is regenerated and 948 ground vertices are re-levelled), and from the road graph (401 nodes down to 391). The four straight roads now end at the inner ring, and the van can no longer drive off-road into r<35.4.
- Traffic sim over 14 game-hours: car samples inside the ring went from 1913 (mostly at the pier stub's end) to **0**.
- `planDrive` from four starting points to every stop: van paths entering the park went from 28 to **0**.
- `drive.js`: the van reaches every stop. It now stops at the south crossing for the pier (21.9 m away), and 14.1 m from the dog park.

**The pier floats and the sidewalk sinks.** Cause: the paving dipped to 0.35 where each stub entered the square, and the pier top at 1.66 stood 1.3 m above that dip. Fix: the ground came back up to 1.17 once the stubs went. The pier, its posts, its bills, the J token, the DO NOT PULL sign and the chain prompt all came down 0.49 m. The deck was extended 1.5 m so it runs onto the paving.
- Pier support across the landing: before `1.66 / 0.32 / 0.35`; after `1.17 / 1.17 / 1.18` (z = 15.5 / 16.5 / 17.2).
- The posts reach the lake bed when the lake is drained (shot `drained`).

**The centre is cluttered; move Tony's, Spin City, H.O.A., The Gutter and High Tide; the Courtroom takes Spin City's spot.** All five moved to the Bayfront's main street (x=0, between the boulevard and the back road). Each is moved as one piece with everything on it or beside it: forecourt, back door, dumpster, benches, TODAY board, crates, bulkhead, colliders, bills, J tokens, the Spin City job door, people, map marks and van stops. Interiors, doors and window lights follow automatically because they read the moved groups.
- West side, facing the street: Tony's (-11,-250), the yard, Spin City (-10.8,-273.1), H.O.A. (-10.8,-286.1).
- East side: The Gutter (11.4,-249.9) and High Tide (11.2,-237.9).
- The Courtroom moved to Spin City's spot, pulled 0.8 m inward so its back clears the ring pavement.
- **Mine:** the whole layout. The order keeps the washing line's length between Spin City and Tony's. The Gutter and High Tide sit between two power poles and 0.6 m back, so the wires pass in front of them rather than over their roofs. The Courtroom faces the lake, as Spin City actually did.

**The rooftop pipe clips.** The pipe and its 14 flanges are hidden and its 23 colliders removed. The Gutter and High Tide now stand 2.5 m apart, so they get **one** solid steel walkway between their roofs, made from the pipe's own materials. The pipe's 9 bills went onto the walkway and the two roofs, keeping their ids.

**Yukon parked over a bed and a job.** The Yukon now sits on its own asphalt pad running from the pavement into the yard, nose to the street. The bed sits against Spin City's wall, and the bulkhead and washing line are separate from both. Trish stands by the car. **Mine.**

**Make it a park; no tree may stand on a path.** The three stubs are now walks from the ring crossings to the square and the pier, and the Courtroom reuses Spin City's walk. Added furniture, all kinds the square already has and all with existing materials:
- 4 benches
- 6 lamps in the 34.6 style
- 7 town trees where the buildings stood
- 2 flower beds

A runtime check finds **0** trees, people or loose colliders on any centre walk. The only colliders it reports are the Courtroom's and church's own steps where their walks meet them. **Mine:** every placement.

## Verification (game_base vs this build)
- No page errors. `node --check` passes.
- `roadprops.js`, `audit.js` and `reach.js` produce identical output on both builds.
- `life2.js` runs a normal day with no errors.
- `lay.js` against `lay_base.json`:
  - **Unchanged:** signs, houses, cash ids, crates, parts.
  - **Changed only where moved on purpose:**
    - J tokens j2_1, j2_2 and j3_2 (roofs) and j1_1 (the pier, lowered 0.5).
    - Flyer -5.8,24, which went with H.O.A. and stands at the roadside at -5.8,-279.7.
    - People nova, sum, ted, tony and trish.
    - 5 van stops.
    - Trees: +7 park trees, and one moved (-11.2,-245.9 to -11.2,-241.9, off Tony's new site).
    - Colliders: 1902 to 1900.
  - One spawn reads 68.5 vs 68.4. That is runtime wandering, not layout.
- **Draw calls** (`renderer.info.render.calls`, player standing at each area):

| Camera | Before | After |
|---|---|---|
| Centre camera (0,30,55 looking at the square) | 1257 | 1104 |
| Main Street camera (0,30,-200) | 737 | 905 |

  Every centre view dropped by 2–14%. The Main Street views rose because the five buildings now render there. The heaviest view anywhere went from 1257 to 1104. No new lights were added.

## Left, and why
- City Hall's back corners stand on the ring's inner pavement (not on the asphalt). The brief said to keep it where it is.
- I did not screenshot the phone map. Its labels use the game's existing overlap avoidance, but Main Street now has seven names close together, so it may look crowded.

## Shots (`shots/`, before_/after_ at the same camera)
- Pairs: `landing`, `pier_w`, `pier_n`, `s_cross`, `e_cross`, `w_cross`, `town_sw`, `town_se`, `court`, `drained`, `main_air`, `main_st`, `roof`, `yard`, `tony_front`, `gut_front`, `hoa_front`, `perf_*`.
- Top-downs: `after_top_town.png`, `after_top_main.png`.

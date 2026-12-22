# Lane: MAP DETAIL AND FINISH · build 36.0 · report

Folder: `/tmp/claude-0/s/082809106407/scratchpad/swarm/detail/`
`patch.py` applies 25 exact, count-checked replacements to a pristine `work25.html`; `work.html` here is its output (verified byte-identical).
Maps: `map_town.png`, `map_whole.png`. Screenshots: `shots/` (before: `a_*`, `b_*`, `c_*`; after: `d_*`, `e_*`, `e2_*`; area review `f_*`; night `n_*`; rain `r_*`).

## How it was measured
- `probe2.js` (run with `?nobake` and streaming held open): every drawn mesh under `world` (10,837 boxes, 1,973 touching groups) against
  `terrainH`/`waterAt`: floating groups, buried groups, groups hanging off a slope, colliders with nothing drawn, solid things with no collider,
  flat surfaces within 2 cm of each other or of the ground.
- `probe3.js`: every tree, every thin tall collider (lamps, poles, posts; 525), every BLDS front door (46) and shop back door (7) against
  roads, the channel, the lake, building shells, door corridors and each other; NPC colliders after 2 hours of town life.
- `probe4.js`/`probe5.js`: the drawn ground (ray cast on the ground tiles) against the ground Brick stands on (`terrainH`), over the whole map.
- `lay.js`: positions of all 492 bills, 126 trees, houses, yard signs, manholes, parts, J tokens, crates, townspeople: pristine against patched.
- A sign census (every `signPlane` in the world, text and place).

## Ranked findings (all fixed unless it says otherwise)

1. **The game's maps could not show where the story sends you.** Measured: the HUD minimap's mainland view was fixed on (0,-215) and
   covers x ±159, z -374 to -56; the phone map's covers x ±150, z -365 to -65. Pump House No. 2 (-230,-282) and the Standpipe (140,-415)
   are outside both, with Lost and found, the Floatie Run, the Sprinkler Garden, the Cemetery, the Back Forty, the Glitch blocks, the
   scaffolding, the edge of the Dome and the Motel. With Brick at either story spot the minimap did not draw Brick at all
   (`shots/b_mini_pump.png`, `b_mini_stand.png`). The phone map never named the six climbs (it only labels van stops).
   Fix: the minimap's mainland view follows Brick (centre clamped so the view stays on the land); the phone map's mainland view takes in
   all of it (x ±274, z -574 to -26) and names every place the minimap dots; labels that would collide step aside and stay on screen;
   land is drawn to the Dome's edge on both. After: `shots/d_ph_bay.png`, `d_mini_pump.png`, `d_mini_stand.png`.
2. **Both maps disagreed with the world in three more ways.** The phone map drew the river ring as running water on day one (it is
   gardens); both drew the lake as dry mud while it is full; neither drew the road from the ring to Brickland (the phone map also left out
   the cul-de-sac); both drew the creek 25 m longer than it is. Fixed: river by section as on the minimap, lake blue until the plug is
   pulled, the road drawn, creek to z -372. After: `shots/d_ph_island.png`.
3. **A J token nobody could reach.** 'THE SHOPS' set had a token at (27.4,11.6), set on the old Gas-N-Go's roof: with the shop gone it
   hung at y 8.6 over an empty lawn, 7.4 m up (`shots/a_oldgas_j.png`). That set could not be finished. Now on the Gas-N-Go roof where it
   stands (-26,-229, y 8.43; roof 7.13). `shots/e_jroof.png`.
4. **The ground at the new Gas-N-Go was not where it was drawn.** The two drives were added after the bayfront ground mesh was shaped;
   they levelled the ground Brick stands on but not the mesh. Measured by ray cast: Brick, the van and the townspeople stood 5 to 20 cm
   above the drawn asphalt along both drives (0.20 at the pumps' end and in the car wash). The same thing from the 35.9 drive trims: 10 cm
   under the drawn ground in front of the Mall, 18 cm over it in front of the Lucky Dome. Fix: the lie of the land stays as built (the new
   drives are painted without levelling; the trimmed ends still level what they levelled). After: worst difference at 37 sample points
   0.06 m (mesh interpolation). Nothing was moved, so the pumps, puddles, car wash and forecourt stay seated.
5. **A crate in the middle of the Gas-N-Go drive** at (-25.3,-213.5), 1.3 m off the centre line, in the van's lane (`c27_gasdrive.png`):
   it was placed before the drive existed. It moves to the grass at (-29.3,-214.1) (same id, so saves hold). `e_gasdrive.png`.
6. **The Gas-N-Go staff lot** ran 20 m up rising ground at the height of the shop's middle: the lawn buried its west third (the first
   parking line was 2 to 6 cm underground) and cut the far end on a slant (visible in `a_newgas_top.png` and on the old sky map). Now
   8.4 m deep, seated on the highest ground under it, with a floor collider. `e2_gasback.png`, `e2_gastop.png`.
7. **The old Gas-N-Go site** (29.4,11.6): no building, kerb, pump collider, canopy, sign, lamp, parking paint, window glow, OPEN board
   or work spot was left (all of those follow `GAS.g`; checked WGLOW boards, LIFE.places and COLS: the only colliders within 16 m are High Tide's and a street lamp's). What was left: the
   J token (3), the 'Gas-N-Go' postcard at (28.3,17.5) (now behind the shop, by the dumpster, at (-29.8,-233.7)), and the painted end
   of the road to Brickland, which bulged 2 m into the lawn where the back lot used to hide it (`a_oldgas_obl.png`). The painted road now
   ends on the ring road's centre line. The site reads as a mown lawn between the lake square and High Tide (`e_oldgas_obl.png`).
8. **Handrails with nothing under them:** the bayfront pier's two 32 m rails (`c05_boardwalk.png`) and the Mall cart corral's rails
   (`c04_corral.png`). Posts added (`e_pier.png`, `e_corral.png`).
9. **The field's far yard lines were underground:** the turf was a 10 cm slab on ground that rises 21 cm. Slab and lines raised 14 cm
   (`c30_field_before.png`, `e_field.png`).
10. **The creek ended in a 4.8 m wall** at its head (-139,-375): bed -0.9 at z -374, hill 3.93 at z -376, drawn as a slope by the 2 m
    mesh, so Brick walked into an invisible wall or off an invisible drop. The bed now climbs out over 16 m (`c29_creekhead_before.png`,
    `e_creekhead.png`).
11. **One name per place:** the van menu and phone map said "Lucky Dome Casino" and "June's stand" where the area card, minimap and
    signposts say "Lucky Dome" and "June's". The van menu now uses the same two names. (The building's own sign still reads LUCKY DOME
    CASINO, which is its sign.)

## Checked and clean
- Trees: 126, all seated the same 0.2 m into the ground; none in a road, the channel, the lake, a building or a door.
- Lamps, poles, posts: 525 checked; none on asphalt, in a building, in the channel or lake, or touching another.
- Front doors: all 46 have a landing within 0.1 m of the ground and 2 m clear. Three flags, none a fault: City Hall (its own steps),
  the polling place (a voting booth 1.2 m to the side), the creek house (the lawn rises 0.6 m toward the road; it is on the bank).
- Invisible walls: none found. The nine colliders with nothing drawn are person-sized and stand where townspeople stand (people are drawn outside `world`); a townsperson's collider is parked out of the way while they ride.
- Solid things with no collider: only dressing (yard signs, grills, flower stalks, the three two-post climb signs).
- Z-fighting: 58 candidate pairs; nearly all are the two-layer lot puddles (polygon offset on both layers) or parking paint on its own asphalt, plus four ripple-on-lily-pad pairs on the lake. None showed in the close screenshots.
- Night (22:00) and rain at the lake square, the Gas-N-Go and the Standpipe (`shots/n_*`, `r_*`): nothing stray seen. The lake-square view only shows part of the old site, so this rests on the records too: window glow, OPEN boards, oil puddles and the work spot are all placed from `GAS.g` and were found at the new site.
- Signs: 213 sign faces, 118 different texts. Repeats are the two faces of one board, plus two real ones: "GLENN · TEMPORARILY YOURS"
  on all 32 yard signs and one billboard (canon: one per yard, a pile at June's, a row at the polling place), and "MAIN VALVE" on both
  leak valves. Every place sign and all six climb signs are different.
- Clutter: beyond the crate (5), nothing found out of place in the roughly 30 areas looked at (`shots/c*`, `f_*`). The rows of Glenn signs at the polling place and
  June's are canon.
- Layout: the patched build has the same 492 bills, 126 trees, houses, yard signs, manholes and parts as 36.0. Differences are the ones
  meant: one J token, two crates, the coach standing 14 cm higher on the field.

## Found, not fixed
- **The creek has no culvert or bridge at the boulevard or the back road:** it stops at each road and starts again past it. A
  crossing would be a new piece.
- **The lawn where the Gas-N-Go was is bare.** Trees there need the seeded tree code; left for a call on what belongs.
- **Glenn yard signs:** 32 alike. Left as canon. If they should differ, Glenn's own canon lines could go on the second line; that is a
  design call, not made here.
- The Mall's stray carts are a red box over one wheel (drawn that way).
- A crate sits on the outer 20 cm of the north road's pavement at (9.2,-43.6).
- The van menu has no stop at the Pump House or the Standpipe (the roads don't go there): lanes/story lanes.
- The arch and stage are hidden until Opening Day, so they were not photographed; they are marked on the sky maps from their coordinates.
- Not reached: interiors, the motel rooms, the far-side woods tree by tree.

## Mine (judgement calls that add or change something)
Minimap following Brick; the phone map's scale, label stepping and extra names; lake and river colours on the phone map; the crate's new
spot; the postcard's new spot; the J token's spot on the roof (2 m off centre, clear of the roof bill); pier and corral posts; the field
slab height; the staff lot's length, height and floor; the creek head's ramp; choosing "Lucky Dome" and "June's" as the one name.

## For whoever merges
- **Making any THREE object before line 5841 (`Math.random=_MR`) moves the whole seeded layout** (three.js draws its ids from
  `Math.random`). My first pass added the pier posts in place and 80 of 126 trees moved. Everything new in this patch is made after the
  layout (in the 36.0 block near line 8354); the layout check above was run on the final patch.
- Lines touched in `work25.html`: 1355-1356 (bayH), 1374 (GROUND_SEGS), 3953 (JSETS), 4385 (DESTS), 4821-4827 (drawMap),
  4931-4942 (backLot), 5227-5228 (the field), 5669-5677 (phoneMap), 7664 (DET_PC), 8354 (36.0 drives block), 8367 (35.9 trim).
- The sky maps: `map2.js` renders (needs `game.html` = `mk.py work.html`), `map2b.js` labels; both report 0 overlapping labels.

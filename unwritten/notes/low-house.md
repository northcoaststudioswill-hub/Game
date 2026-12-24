## The Way-House, the sounding posts, the map

*The Low Country, the part that is about finding the way. Code: `src/low/sites/house.js` and `src/low/sites/house/`
(the house), `src/low/posts.js` and `src/low/posts/` (the posts), `src/ui/map.js` (the map, a page of the journal),
the act "V" in `src/gameplay/journey.js`, the Low Country's moods in `src/world/moods.js`. The check:
`tools/checks/low-house.mjs`.*

### What it is

**The Way-House.** One roof over the crossing of the region's roads. Its brim lifts in five low arches over the five
roads and comes down low between them; ten heavy pillars stand in pairs either side of the roads, and an eleventh in
the long gap to the north-west. The roof is slabs laid in courses, fired red, each lapping the one under it, closing in on
an open eye over the hearth. The glaze on the ring round the eye takes the sun: from the road's head, a hundred and seventy
metres off, that is the first thing he sees. After dark, once the hearth is lit, the light goes up through the eye and
stands over the roof, and is seen from all over the country.

**The floor** is a picture of the Low Country at one to thirty, laid the way the country lies, so a road in the floor
points down the road outside. The beds of colour in the paving follow the country's own heights: they are its
contours. The roads are let into it in teal, a ring of red clay goes round each place, and there is a little of each
place there: the Rows, forty-odd jars no longer than his hand; the town, roofs in a bowl with water over them; the
kiln, its fire-box and five chambers up a knoll; and north of the last line, slabs with nothing on them. Someone who could not read
could stand by the hearth and see where to go.

**What was left.** A hearth of ringed ash under a clay cover, as it is left at night. Five curved benches, each hollowed
into the places where people sat, thirteen in all. In the gaps between the roads: a shelf of jars and cups; nine
holes in a stone with six staffs standing in them, each dark at one height where a hand went; three jars hanging in
their cords, that swing a little and swing when he brushes by; a wall of cut marks, no two in one hand, the last row
stopping part way; two carrying frames; a store jar with a cup on its lid. Sand has come in over the floor's edge on
the wind's side.

**The posts.** The Makers struck one, and the next down the road took the note up. Each is a stem that splits into two
tall prongs, like a fork for tuning by, with one place worn pale at a hand's height. Six of them, six notes, D dorian:
the road's head D, the Rows F, the Way-House A, the town C, the kiln E, the Blank D again two octaves up.

### What he does

- **Reaching the roof** sets `lowHouse`.
- **The hearth** (`rest.js` Rest, id `house`): the first time he lifts the cover off and leans it on the kerb, and the
  ash takes. It is the rest nearest everything, and where he comes back to if he rested there last.
- **When a place is done** (`lowRows`, `lowTown`, `lowKiln`, `lowBlank`, set by the places), the floor shows it the next
  time he stands under the roof, once, for five or six seconds, and keeps it (`lowFloorRows` and so on). The small jars
  take a light row by row. The water goes down in the bowl and the roofs stand clear. A glow climbs the small kiln
  chamber by chamber. One line is drawn across the bare slabs. Each place's ring fills with light.
- **When all four have been shown**, light runs in along the floor's roads to the hearth, over and over, and waits. The
  next time he rests: a light comes in by each road, and that road's post sounds, far off; then every worn place on the
  benches fills with light, one after another; they stay a while; then they get up one by one and go out by all five
  roads. One stays lit for good (`lowClosed`). Nothing says who. He can walk about through all of it.
- **Striking a post** (Reach, or any blow that lands on it) wakes it, for good (`lowPost_<id>`). The ones awake answer,
  nearest by road first, and the next one still asleep stirs and glints: that is the only direction the posts give.
  A woken post keeps a standing light in its slot, seen a long way after dark.
- **Going along them.** Struck again with another awake, it asks where: a short list with the way drawn on the map, on
  the pad (up, down, A, B), the keys (arrows, Enter, Esc) or by touch. He comes apart into light as he can anywhere, and
  runs down the road in the head of a long swell of lines, through the middle of the Way-House if the road goes there,
  each woken post sounding as he goes by; two and a half to five seconds. Not while `low.busy()`.
- **The map** is a page of ruled lines with nothing on it, and the land is drawn in only where he has been or has had
  sight of (a real line of sight over the ground, 168 m; the five places from further, if they stand up). A place seen from
  far off is a dashed ring and a line about what can be seen; its name comes when he gets there. Out here it is the
  journal's first page. The stick goes from place to place.

### How it is built

- `house/plan.js` is all the numbers. `mapX/mapZ` put a point of the country on the floor; `relief` is the floor's own
  height, and `build.js` PATCH gives the land the same height, so he walks on what is drawn.
- The roof is not walkable. Four flat rings under it stop the camera, not him.
- The hearth's light at night is not a lamp: a second, additive pass over the ceiling, pillars, floor and benches with a
  falloff from the hearth (`fx.js` `_lit`). It is off by day.
- Far off the house is one plain mesh in a material of its own, tinted darker the further he is (`shine`), or the air
  between would wash it out against the pale cliffs. The same program as the rest: only the tint differs.
- `fx.js` `marks`: all the floor's lights in one draw. Every piece belongs to a channel (`CH`); `L[ch]` is its light and
  `P[ch]` how far along it has got.
- `posts/path.js` joins the roads' lines into one net and finds the shortest way; `posts/travel.js` really moves him
  along it, so the land streams round him as when he walks, and builds the far end 3 to 4 ms a frame meanwhile
  (`_ahead`), so `low.ready()` at the end has little left. The camera is flown from `Posts.update`, after main.js has
  placed its own, and handed back over 0.9 s.
- The posts put a stand-in in `game.cairns` while he is within 14 m, as the foes do, so a blow finds them.
- `low.posts.voice(id, gain)` makes a post sound from wherever he is. `low.map.seen(x, z)` and `.state(id)` for anyone
  who wants what he has seen. A place needs to do nothing for the house or the map but set its own flag in plan.js.
- Kept: `unwritten.low.rest.house`, `unwritten.low.map`, and the flags above.

### The second pass

- **The small town** (`house/small.js`) is the Drowned Town's own plan (`town/shape.js`) at one to thirty across and a
  little over half that in height: four terraces and the court, thirteen stairs, every plot, the tower with its
  stair, the works on their causeway, the gutter. The paving is cut to its rim, and the ground he walks on follows it.
- **The contours** run up and down between two seams of teal, so that teal in the floor is only ever a road. The stones are paler
  and a finger lower where people walked: in along the roads, round the hearth, up to each rack. The seats are worn pale.
- **Left part way** (`house/left.js`): a game of pebbles, a staff half shaped with its shavings, a sandal being mended, a
  ball of cord run off a bench end, a folded mat, the ash rake, and pale rings on the shelf where jars had stood.
- **The light by the eye** (`house/eye.js`): a shaft that leans as the sun does and crosses the floor through the middle of the
  day, and the moon's at night, with dust in it that he stirs. Found per pixel as the length of the line of sight
  within it, so it can be stood in. About midday it comes to the water (`lowHouseNoon`), and the moon's to the hung
  jars, which touch and ring (`lowHouseMoon`).
- **Afterwards** (`lowClosed`): now and then a light goes by along the floor, in by one road and out by another, and that road's post
  sounds, very low. There is room at the end of the wall's last row for a mark of his own (`lowHouseMark`).
- **The posts** (`posts/tied.js`): packed in with stones, trodden flat on the road's side; cord wound over the struck place, and
  tied to it what the place down the road had to spare. It goes with the wind and shakes when the post is struck. Made as he
  first comes near one, and only the nearest is drawn.

Cost: 19k near triangles, and two draws while the shaft shows; a post 3 to 4k in one draw.

Canon added: they put the water where the midday light would come; people tied things to the posts. Never said: who
is going by along the floor.

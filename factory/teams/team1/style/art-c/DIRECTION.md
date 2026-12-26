# C: POSTCARD
The colony was built by people who believed in the future. Nothing here was ever meant to look threatening, and all of it is broken.

**Pictures.** `c1.png` the shore, wheel and hotel. `c2.png` a fight at a hut. Both 1920x1080, HUD off, from the game's own camera code (58 degree lens). They are staged: actors posed and frozen, and I removed the trees and ore right beside the player. The pods, the attendant machine, the path, the lamps and the hotel are new geometry; the wheel, suits, tools and trunks are the game's.

**Palette.** Sky `#0357a6` to `#6fc9d8`. Salt peach, land burnt orange. Composite white `#f5f2ea`. Resort orange `#ff6a1f`, orange glass `#ff6a0c`, pool teal `#1a9ea0`. White and orange are what people made; the ground is never either.

**Light.** Two suns, both casting shadows. Main: warm white `#fff0d2`, 6.6, 32 degrees up, behind the left shoulder. Second: `#ff8a48`, 2.1, 12 degrees up, in view beyond the hotel. Fill is low (0.16) so shadows stay blue and hard; the rest is reflected sky. Exposure 0.74, saturation 1.2, bloom 0.16 above 1.6. Heat shimmer only beyond about 22 m, near the horizon, so it never bends a fight.

**Materials** (`js/surface.js`, chosen per triangle from its paint): composite roughness 0.24 to 0.5, sun-cracked and chipped; chrome metal 1, roughness 0.1 to 0.32, rust pits; orange glass 0.05 to 0.15; terrazzo 0.13 with chips and splits; quilted fabric 0.88. Sand settles on every upward face.

**What changes**
- Suits: resort issue. White shells, quilted colour, orange visor, black rubber joints. Keep chrome off large body shells, where it starts to read as armour.
- Huts: bowed white panels, chrome posts, an orange port, a blister roof. Only the middle tier is done.
- Machines: round, one friendly face, one specific injury each.
- Signs: enamel white and orange with chrome frames. **Not designed yet**: the funfair board and arrows in the pictures are the game's existing painted ones.

**Cost.** 171 to 207 draw calls and 480,000 to 570,000 triangles as counted, shadow and post passes included. Two 2048 shadow maps, one more than the budget. **Frame rate is not measured:** this machine renders in software at about 1 frame a second, so 60 fps needs a real graphics card to prove.

**If you pick this, fix first:** tree caps still show their facets, shadow edges need cascades, the hut's cheap and armoured tiers, night, and the signs.

**A bug worth taking into the real game now:** `js/cull.js` stores whether a body casts a shadow when it first sees it. In my copy that left the suits with no shadow at all; `u.cast = true` in `adopt` brought them back.

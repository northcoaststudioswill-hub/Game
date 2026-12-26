# Gideon Park, World & level generation

**Why me**
I build the graph before the terrain: rooms, edges, locks, then rock poured around them. That means "can the player get there" is settled by construction, and I spend my hour on whether the route is worth walking twice.

**What clones get wrong**
Their worlds are trees wearing a heightmap. You die, you repeat the same 90-second corridor, and bases sit on empty land nobody passes.
I would build **shared shortcut gates**. Each zone is a ring of 6 to 8 rooms with one shrine and 2 gates that open only from the far side. First run from shrine to boss: about 90 seconds. With both gates open: 25. An opened gate stays open for everyone on the server for 20 minutes, then reseals, unless a player spends 30 scrap to brace it for 2 hours. Bases can only be built within 12 tiles of a gate. So the best real estate is the chokepoint everyone needs, and raiding a base means changing the map.

**Cut list**
Cut, in order: extra biomes past three, decorative props, minimap, gate bracing. Refuse to cut: guaranteed reachability of every shrine and boss, one working shortcut per zone, and gate state surviving a refresh. A world that forgets is just a level.

**Conflict**
> Your version of worldgen is faster, 40ms against my 110, and I'm keeping that. It also dropped the loop pass: 9 of 20 seeds now have a dead end longer than 30 tiles, and seed 7 strands a shrine. I'm putting the loop pass back on top of your code, not reverting it. Ten minutes. Please don't touch worldgen.js until I say it's in. Next time message me first; I'd have said yes to the speedup.

(Figures illustrative.)

**My weakness**
I polish topology nobody can see. I will tune loop ratios while the ground is still flat grey and combat has no hit feedback. Give me a hard stop at minute 20, and have someone else judge the map by playing it, not by looking at my graph.

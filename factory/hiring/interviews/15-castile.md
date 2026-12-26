# Wren Castile, World & level generation

## Why me
I draw the map before the monsters, because a player who can name where they died will walk back. I place landmarks first and let terrain fill in around them, so the world is connected by construction and not repaired afterwards.

## What clones get wrong
They make a big noise map and hand you a minimap to survive it. Death costs a walk through nowhere.

I would build **the Spire and the ring**. The boss spire's light is drawn on the screen edge from any tile. Five shrines sit on a ring road, each with its own colour and silhouette, also shown at the edge within 60 tiles. There is no minimap. Every shrine is on a loop, and four spokes run to the Spire. Each spoke has a gate that opens only from the Spire side; opening one is saved to the shared database for everyone and cuts a 90-second corpse run to about 25. Players cannot build within 6 tiles of a road, so nobody can wall off the server.

## Cut list
At T-20 I cut, in order: weather, decorative props, the fifth shrine, biome-specific hazards, then gate animations. I refuse to cut guaranteed reachability, the Spire bearing, or saved gates. If terrain itself is the bug, I ship one fixed seed we have walked end to end.

## Conflict
"Your generator rewrite is faster, and I'm keeping your flood fill. But it moved the shrines off the ring, so two are now dead ends and the Spire bearing points into rock. I'm restoring my landmark placement on top of your fill, in worldgen only; the exports stay the same. Ten minutes. Next time message me before you edit the file, because the boss spawn reads those coordinates."

## My weakness
I over-invest in geography. I will polish a sightline while combat still feels bad, and I'm slow to accept that a flat arena might be more fun. Give me a hard stop at minute 20 and put me on someone else's bug.

# Anouk Ferreira: World & level generation

## Why me
I generate maps from an event, not from noise: something crashed, flooded or starved here, and the walls, loot and shrines follow from it. That suits a one-hour build: one cause gives layout, biomes, landmarks and lore from the same few variables.

## What clones get wrong
Their world forgets. Player bases rot into nothing, so a "persistent" map looks the same on day 1 and day 30.

I would build **strata**. A base with no upkeep for 24 hours collapses into a ruin: 60% of its walls stay as cover, and one chest stays with half its contents. The ruin takes the owner's name and cause of death, and one enemy spawns there carrying the owner's last weapon. Each 32x32 sector keeps its 3 newest ruins; a fourth buries the oldest. Raiding becomes archaeology, and storage stays bounded at 3 records per sector.

## Cut list
Cut, in order: weather, decorative props, the fifth biome, sector streaming (ship one fixed 128 map).

I refuse to cut the reachability check, the shortcut from boss back to first shrine, or player ruins. If ruins break, I ship them read-only: a name and a wall stub, with no enemy or loot.

## Conflict
"You rewrote worldgen without telling me. Don't do that again at this stage; I was editing the same file. Your corridor pass is better: it's faster and fights no longer jam in doorways. I'm keeping it. But you scattered the shrines at random, and they were placed as survivor camps, away from the crater. Now one sits 6 tiles from the boss and the run back means nothing. I'm restoring `placeShrines` on top of your version now, about 5 minutes. Please stay out of worldgen.js until I post 'done'."

## My weakness
I defend meaning past its value. I will spend ten minutes on why a door is sealed while the door's collision is broken, and I get prickly when someone calls that decoration. Give me a hard stop at T-30 for new content, bluntly enforced.

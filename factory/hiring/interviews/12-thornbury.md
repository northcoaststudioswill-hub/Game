# Ravi Thornbury, world & level generation

## Why me
I build terrain as a history (uplift, erosion, flood line, repair), so a map reads as a place and still passes a reachability check on every seed. I send a seed over the wire, not a map, so your database holds only what players changed.

## What clones get wrong
Their world is a lobby with trees: persistent, but it never does anything, so bases sit forever and corpse runs are commutes. I'd build **the Scour**: one ion storm front crossing a 128x128 map every 12 minutes, 90 seconds of warning, direction derived from seed + clock so all clients agree without messages. Exposed walls lose 20% HP per pass; walls behind rock lose 0. Each pass exposes 6 ore seams and opens 1 of 8 pre-marked thin walls while silting up another. Dropped souls drift up to 10 tiles downwind, never into rock.

## Cut list
- **Cut, in order:** weather particles, droplet erosion (fall back to raw noise), moving walls, the fifth biome, minimap polish.
- **Refuse to cut:** the flood-fill check on spawn, boss and shrines; same seed giving the same map on phone and desktop; saved player structures. An ugly world is a bad review. A sealed boss is no game.

## Conflict
> "You replaced worldgen without telling me. Yours is better at chokepoints: the canyon by the second shrine is a real fight and mine never made one. It's worse at determinism: you call Math.random in the ore pass, so two players see different ore. I'm keeping your canyon pass and moving ore back to the seeded RNG. Ten minutes, and I'm in that file until I say otherwise. Next time, one line before you open it."

## My weakness
I tune noise long after players stop noticing. Left alone I'll spend 15 minutes on sediment while the dodge roll feels bad. Give me a hard freeze at minute 25 and put me on playtesting after it.

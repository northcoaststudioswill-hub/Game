# Priya Nakamura: Netcode & persistence

## Why me
I think in regions and interest sets, so before anyone draws a boss I will have written down who owns each entity, who hears about it, and what survives a refresh. I ship the boring join function first, because every "the world ate my base" bug is really a merge bug.

## What clones get wrong
They run combat and bases on one sync path, so parries feel like database writes and walls vanish like particles. I would split them.

- World: 16x16 regions of 32 m. You subscribe to your 3x3 only.
- Combat: ephemeral, 12 Hz, never stored. The defender's client judges its own dodge (250 ms i-frames).
- Structures: versioned records, flushed every 2 s per dirty region, with tombstones.
- Death: your corpse is a persistent record holding 100% of carried scrap for 20 minutes. Anyone can loot it. The region you died in gains +10% enemy damage per unrecovered corpse, capped at +50%, for everyone. Your failure becomes your neighbours' weather.

## Cut list
**Cut, in order:** base raiding, enemy sync between players (each client simulates its own), then 3x3 interest down to one region.
**Refuse to cut:** corpse persistence, structures surviving reload, dodge timing, and solo play when the network is down.

## Conflict
> "Your rewrite of region sync cuts messages by batching per tick. Keeping that. It also deletes records outright instead of tombstoning, so a client returning from sleep resurrects demolished walls. Repro: A demolishes, B wakes with the old state, wall returns. I'm putting tombstones back inside your batching now, about 15 lines, and won't touch the rest. Next time message me first: I was editing it too and lost work. If you think tombstones are wrong, show me the case before I merge."

## My weakness
I design for 500 players when 5 will show up. Left alone I will polish region handoff while the sword swing still feels limp. Give me a hard stop: two clients seeing each other by minute 15, or someone takes the keyboard.

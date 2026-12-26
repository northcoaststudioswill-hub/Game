# GNOMON
*Hollis, rendering and environment*

**Hook:** One 600 m tower casts one real shadow across the whole world, and everything that hunts you lives inside it.

## The one mechanic
The sun never sets. It circles at a fixed low angle, once every 24 real minutes. The tower's shadow sweeps the map like a clock hand, 40 m wide.
- **In the sun** you burn: a single Exposure meter fills in about 90 s. Rocks, ruins and **walls you built** cast shade that drains it.
- **In the great shadow** you don't burn, but the stone figures standing around the map wake up. Ore seams open too, worth 3x.
- At 60 m from the tower the edge crawls at 0.26 m/s; at 150 m, 0.65 m/s. You can see it coming, and walk with it.

Its position is a function of wall-clock time: every client agrees with no server, and it works offline. Time away is arithmetic, not simulation.

## Minutes 0-1
You wake in a wall's shade, tower filling the sky. One woken husk stands between you and the first rest point. First hit by 15 s. Then the shadow's edge passes over you and three statues turn their heads.

## Minutes 1-10
Cut scrap, light a lamp (rest point), raise four walls and a roof. The shadow arrives: hold the base for its crossing, about 2.5 minutes. Then follow it to the first boss, whose door only opens while shaded.

## Day two
About 60 crossings have happened. Each one took wall integrity unless your lamp had fuel. A ledger tells you: "The shadow crossed 58 times. Fuel held for 41. North wall fell." Other players' walls are shade you can shelter in, so neighbours are useful.

## The look
Bone-coloured concrete, black water, one amber accent for anything that matters. Hard raking sun, height fog that keeps the tower's base pale and its crown sharp. Four named landmarks on the skyline. The big shadow is a shader term, so it costs almost nothing. Under 100 draw calls.

## Bosses
- **The Plumb**, a pendulum mass on a cable. The tell is its own small shadow on the floor.
- **The Hour**, at the tower's foot. Phase one in shade. In phase two it cracks the wall and sunlight cuts the arena into lanes: he burns in them, and so do you.

## Leave out
Hunger, thirst, weather, inventory grids, a second biome, PvP damage, procedural terrain. Exposure is the only survival meter. Four enemies, two weapons, five building pieces.

## Where I'm wrong
At a phone's 390 px the shadow edge may read as mere darkness. It needs a hard edge and a sound. I'd prove that first.

# LONG NOON
**Hook:** The sun is killing this world, and the only safe place in a fight is your enemy's shadow.

## The one mechanic: shade is real
One sun, one shadow map, and the shadows are rules. Sun position is a pure function of UTC, so every player sees the same shadow and it costs zero writes.
- **In shade:** stamina regens 45/s, heat drains.
- **In sun:** stamina 20/s, heat climbs 3/s. At 100 heat you lose 4 hp/s.
- **Enemies too:** in sun their armour softens, +35% damage taken. In shade they recover poise.

So a big boss's shadow is cover, and it lies right inside its reach. You drag enemies into light and dodge back into dark. Walls you build cast shade you can fight in. The shade test is one CPU ray against nearby boxes. A blue rim means "shaded".

## Minute 0-1
You wake in a wreck's shadow. One husk stands in the glare, visibly smoking. You hit it, retreat to shade, feel stamina rush back.

## Minutes 1-10
Cross between shadows to the first **cistern** (rest: heals, respawns enemies). Gather slag, glass and fibre. Craft a sunshade, then a wall. Night falls at about minute 8 of a 20-minute day: shade is everywhere, so husks roam freely and come for your base. First boss.

## Day two
Sun-facing walls have bleached and cracked; shaded ones held. A short report says which walls fell, who died nearby, which boss is dead. Repair, then push to the second gate.

## Look
Bone-white salt flats, ink-blue shadows, one hot accent (vermilion) reserved for danger tells. Long hard shadows are the composition from a high camera. Landmarks: a capsized freighter, a mirror field, a dry sluice. One 1024 shadow map, instanced boxes with vertex colour and a baked gradient, cheap height fog. No post-processing. Night flips the palette to teal, with cistern light as the only warmth.

## Enemies
Husk (swings), Skitter (dashes shade to shade), Pavise (carries a slab that shades it), Glasser (throws focused light, leaves burning ground).

## Bosses
1. **The Gnomon:** a walking sundial. Its long blade-shadow sweeps the arena and is your only cover during flares. Phase two: it snaps its own blade, and the cover shrinks.
2. **The Lamplighter:** fought in darkness, with its own small sun orbiting it. Pillar shadows swing round as it moves, then it starts breaking the pillars. Walls you place count.

## Leave out
Raymarching, weather, inventory grid, PvP base raiding, procedural terrain, dialogue, more than three weapons.

## Risk
If shade is hard to read at a glance the game fails. I prove that first, in grey boxes, before anything is pretty.

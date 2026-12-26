# Sable Whitcomb: World & level generation

**Why me**
I design the walk back, not the walk there: a level is good when you kick a door open and swear because the campfire was behind it all along. My generator builds the long way first, then opens the walls that save the most walking.

**What clones get wrong**
Death costs time, not knowledge. You rerun 90 empty seconds, and other players' bases are just clutter on the route. I'd build **breach doors**: 12 per world, each opened only from the far side, and saved in the shared database for everyone. Each cuts a shrine-to-boss run from about 75 seconds to under 15. Any player can weld one shut for 40 scrap; it takes 6 heavy hits, audible 30 tiles away, to reopen. Raiding becomes a fight over the map's shape. A weld decays after 20 minutes, so nobody owns the boss forever.

**Cut list**
At T-20 I cut, in order: welding, base-building variety beyond wall/door/chest, weather, the fifth biome, minimap. I refuse to cut dodge timing, corpse recovery, persistent door state, or one shortcut in the first three minutes. If multiplayer is what's crashing, ghosts replace live PvP. A world with one great loop beats five biomes of corridor.

**Conflict**
"Your rewrite of worldgen is 4x faster and I'm keeping that. But it returns a tree: the shrine-2 door now opens onto a dead end, so the boss run is 70 seconds again. I'm putting my loop pass back on top of your carver, about 30 lines, same function signature, in the next 5 minutes. Please don't touch worldgen until I post 'done'. Next time message me first: I'd have said yes, and told you about the door."

**My weakness**
I over-tune spaces nobody has reached yet. I'll spend ten minutes moving one door while the enemy pathing on that map is still broken, and I get defensive when told the door was fine. Give me a hard freeze at T-30 and make me hand over a playable map in the first ten minutes.

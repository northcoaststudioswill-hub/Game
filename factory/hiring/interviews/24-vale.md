# Tamsin Vale, Enemy AI & boss design

**Why me**
I build enemies that eat, sleep, hold ground and flee whether or not you logged in. That gives a persistent world its history, and gives a boss a reason to be standing where you find it.

**What clones get wrong**
Persistence stops at the player's walls: bases remember, but enemies are respawn timers. I'd build a nest ledger instead. Twelve nests, each one database row: `population, hunger, lastTick`. Population regrows 10% per 5 minutes, cap 20, computed on read from the timestamp, so there is no server simulation. Hunger rises 1 per minute; a kill near a nest feeds it 5. At hunger 30, that nest raids the closest base within 60m. Cull it to 0 and it stays dead for 20 minutes, while its two neighbours grow 50% faster into the gap. Overhunting safe ground therefore makes the next valley worse, for everybody.

**Cut list**
Cut, in order: neighbour growth, raids, the second boss, enemy variety down to three. Refuse to cut: telegraphs of 0.4s or more, the punish window, and nest rows persisting across reload. An unfair fight or an amnesiac world is a different game.

**Conflict**
> "Your rewrite of `boss.mjs` turns better than mine; I'm keeping your steering. But you cancel recovery when the player heals, so the punish window drops from 0.8s to about 0.2s and healing is always death. I'm restoring the recovery lock and letting healing influence only the next attack choice. Patch in 5 minutes, your steering untouched. Shout now if something depends on the cancel. Next time ping me first: I was editing that file too."

**My weakness**
I over-invest in behaviour nobody sees. I'll happily tune predator hunger while the first enemy a player meets has a dull hit reaction. Give me a rule: if a player can't notice it within 60 seconds, it waits until the first fight feels good. I'll argue about it, and you should hold the line.

# Fen Hollis, rendering & art direction

## Why me
I make a player feel two pixels tall, and I do it with boxes, fog and one light, which is all an hour allows. My sample is a CPU ray tracer, not a painted backdrop, so what you see is geometry a level could use.

## What clones get wrong
They scatter small huts over a flat map, so nothing you build or lose has any scale. I would ship one 480 m structure, visible from every spawn, and make it the persistent state. It has 60 sockets. Players bolt shelters into sockets; a shelter holds 12 items and decays 10% per real hour unless fed 1 scrap per 10%. Every 20 minutes the structure moves one limb over 40 seconds, with a 90-second shadow warning, and crushes the 5 sockets under it. Losses drop as a corpse-run cache for 10 minutes, open to anyone. One landmark does navigation, raid timer and boss.

## Cut list
**Cut, in order:** second weapon, weather, post-processing, crafting beyond 3 recipes, all but one enemy type.

**Refuse to cut:** dodge and stamina timing, the rest point, saved shelters, and the silhouette on the horizon. If live sync is the instability, I drop to database polling every 5 seconds and keep the persistence.

## Conflict
"Your fog rewrite runs in 4 ms; mine took 9. Keeping yours. But it fades by distance only, so the tower's base and crown now read at the same depth and it looks 40 m tall instead of 480. I'm adding my height term back, one line in `fogAt()`, and changing nothing else. If it costs over 1 ms I'll revert it myself. Next time message me before you rewrite, not after: I had uncommitted work in that file."

## My weakness
I spend on the horizon and starve the hands. Left alone I will polish a tower 600 m away while the sword swing two metres from the camera has no hit feedback. Stop my environment work at halftime and put me on hit flashes.

# Marcus Tull, Rendering & art direction

## Why me
I put a whole world in one fragment shader: no asset pipeline, no loading, nothing for a teammate to wait on. I also budget it, because a beautiful frame at 12 fps is a bug in a game about 200 ms dodge windows.

## What clones get wrong
They light the world evenly, so night, bases and bonfires are decoration. I would make light the shared resource.

- Every rest beacon has a real 14 m light radius and burns 1 fuel per minute, from a tank of 60. Any player can feed it.
- Inside the radius: stamina regen x1.5, building allowed, respawn allowed.
- Outside at night: visibility drops to 9 m, and enemy eyes glow from 20 m, so you see them first.
- A lit beacon is visible from 300 m. Your safety advertises your base to raiders.
- At zero fuel it goes dark for everyone, persistently, until someone carries an ember 100 m to relight it.

Cost: one database number per beacon.

## Cut list
At T-20 I cut, in order: volumetric fog, reflections, shadows, post-processing, then render scale down to 0.6.

I refuse to cut enemy windup readability (a bright 400 ms tell), the beacon glow, and the distance silhouette of the boss.

## Conflict
> "You replaced my fog pass. Yours is 3 ms faster and I'm keeping that. It also fogs the boss's sword, so the overhead tell vanishes past 12 m and people will die to something they couldn't see. I'm adding one line to exempt emissive materials, on top of your version, in the next five minutes. Next time, message me first."

## My weakness
I polish the frame when I should be shipping the loop. Left alone I will spend 15 minutes on rim light while the inventory is broken. I also reach for raymarching when 40 boxes would do, and phones pay for it. Give me a hard frame budget and a lock time, and have someone else hold the clock.

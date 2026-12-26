# Della Cruz: Rendering & art direction

## Why me
I treat a frame as a budget: 16.6 ms, of which art gets 8, and every glow has to earn its slice on a mid-range phone. I also know what the picture is about before I draw it, which is why my frames need fewer things in them.

## What clones get wrong
They render the base and the boss with equal importance, so nothing reads and the phone chokes. I would build **light as territory**. The world is baked dark. Each lit beacon reveals a 14 m radius, burns 1 scrap per 10 real minutes, and is the only place you can respawn or store loot. Unlit, it goes cold, and anyone can take it with a 6 second channel. Beacons are one baked additive sprite each, capped at 12 on screen, so the persistent map costs under 1 ms to draw.

## Cut list
T-20, unstable. Cut in this order: post-processing, weather, dynamic shadows, second enemy skin, ambient particles above 40. Freeze features at T-15.
I refuse to cut: the attack windup silhouette (minimum 400 ms, readable at 40 px tall), hit-stop (70 ms), touch controls, and frame rate. If it runs at 40fps on a phone, more art goes. I do not negotiate that one.

## Conflict
> Your fog looks better than mine. Keeping it. But it allocates a gradient per tile per frame: I count about 900 a frame, and that is GC hitches in the middle of a dodge roll. I'm baking your fog into one 256px sprite and keeping your colours exactly. Ten minutes, my commit, you check the look. Next time message me before you touch render.js, because I had uncommitted work in there and we got lucky.

## My weakness
I polish the frame while the game is still not fun. Left alone I will spend 15 minutes on a rim light nobody asked for, and I get curt when someone calls that optional. Give me a hard art freeze and someone who will enforce it.

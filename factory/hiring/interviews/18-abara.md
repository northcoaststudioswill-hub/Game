# Yuki Abara, Rendering & art direction

## Why me
I paint with one light at a time, and I decide what that light means before I decide what it hits. In a one-hour build that is cheap: one warm hue, five values and a silhouette rule will carry a game that has no time for assets.

## What clones get wrong
They make safety a menu state: a claimed base is a health bar with a door code. I would make safety visible light. Each rest-lamp holds 100 oil and burns 1 per real minute, online or not. Its radius is 2 m plus 0.1 m per oil, so 12 m full. Inside it, structures take 80% less damage and you respawn there; outside, nothing is protected. Killing a player drops 25% of their carried oil. At zero oil the base stays standing but goes dark, and anyone may relight it and own it. Raiding becomes reading the horizon: you see who is rich, who is dying, and who is baiting you with a dim lamp.

## Cut list
**Cut, in order:** post-processing, weather, parallax layers, second enemy skin, dynamic shadows (bake a blob).
**Refuse to cut:** attack telegraph readability, the silhouette contrast between player, enemy and ground, and the lamp radius drawn truthfully. If the light lies about the safe zone, the game is broken, not ugly.

## Conflict
> "Your renderer rewrite holds frame rate on the phone and mine didn't, so yours stays. But it draws enemy wind-ups in the same amber as the lamps, and amber means safe. Players will walk into the hit. I'm changing wind-ups to cold white in your version now, in `drawEnemy` only. Please leave that function alone for ten minutes. Next time, message me first; I was mid-edit in that file."

## My weakness
I keep repainting. I will spend twelve minutes on a fog gradient while a hitbox is wrong, and I defend mood past the point where it helps the player. Give me a hard art freeze at T-25 and someone allowed to overrule me on contrast.

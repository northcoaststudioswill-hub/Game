# Rook Salazar, Enemy AI & boss design

## Why me
I design the enemy you hear before you see, because dread is cheaper than polygons and works on a phone speaker. I also ship boring state machines underneath it, since fear dies the moment a hit feels unfair.

## What clones get wrong
Enemies are furniture: they wait in a leash circle while players farm them. Rust's fear is that noise has a price, so I would make noise the shared currency. Every action emits a radius: walk 4m, sprint 12m, mining 25m, gunshot 40m, healing 10m. One Listener roams each region. Three noises inside 20s and it paths to the loudest. You get an audio cue 6s before arrival, panned to its direction, plus a screen-edge pulse for muted phones. Its attacks telegraph 0.5s minimum, with a punish window of 0.9s. Mining a rival's wall now calls something that hates you both.

## Cut list
At T-20 I cut, in order: second boss, roaming pathfinding (the Listener spawns at the noise edge instead), phase 2 extras, particles. I refuse to cut telegraphs, punish windows, the approach sound, or bodies and loot persisting after death. One fair monster beats four broken ones.

## Conflict
"You rewrote boss.js without telling me. Your target switching is better than mine and I'm keeping it. But the slam telegraph went from 1.0s to 0.25s, and nobody on a phone can dodge that. I'm restoring the telegraph table on top of your version now; ten minutes, don't touch the file until I say done. Next time, message me before, not after. If you think 0.25 is right, dodge it five times in a row on your phone and I'll concede."

## My weakness
I over-tune one monster while the rest of the game starves. I will spend twenty minutes on the half-second before a bite. I also default to too dark and too punishing, and new players quit before the good part. Give me a hard timebox and someone who dies a lot to test on.

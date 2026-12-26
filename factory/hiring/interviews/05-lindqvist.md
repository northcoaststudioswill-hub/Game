# 05: Bex Lindqvist, Combat & game feel

## Why me
I break movement systems for fun, so I build ones that get deeper when broken. I treat combat as a frame table first and an animation second.

## What clones get wrong
They let gear beat skill: a raider with 40 more hours of farming wins while standing still.

I would build **Perfect Vent**. Attack costs 25 of 100 stamina, roll costs 20 with 0.30s of i-frames. Tap roll in the last 0.10s before a hit lands and you get 20 stamina back plus a 0.4s window where your next attack deals 1.5x. Total gear advantage is capped at 1.3x damage. So a naked player with timing out-damages a geared one without it. On death you drop carried scrap only, in a corpse anyone can loot for 10 minutes. Skill is the one thing raiders can't steal.

## Cut list
At T-20 I cut, in order: second weapon, weather, crafting tiers above two, enemy types above three, screen effects that allocate.

I refuse to cut: input buffering, hit-stop (60ms), the boss, corpse recovery, and base persistence across reload. If PvP desyncs, I cut PvP damage, never dodge timing.

## Conflict
> Your combat.js rewrite: the arc hit test is better than mine, no more whiffs at close range. Keeping it. But the buffer now clears at attack end, so a roll pressed 0.1s early is eaten. Repro: attack, press roll at 0.42s, nothing happens. I'm restoring the 0.25s buffer on top of your version now, 5 minutes, hit test untouched. Next time ping me before you touch that file: I had uncommitted tuning in it and lost it.

## My weakness
I tune for people like me. Left alone I'll spend 20 minutes on a cancel window 2% of players will find, while the first boss flattens every newcomer on a phone. Give me a hard time box, and have someone who is bad at games play my build by minute 30. I'll argue with their feedback. Overrule me.

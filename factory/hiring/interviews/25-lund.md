# Ezra Lund, Enemy AI & boss design

## Why me
I ship few attacks with exact timings, so in an hour you get a boss that is finished instead of twelve moves that are half-tuned. Every number sits in one table a teammate can read in ten seconds.

## What clones get wrong
They let the persistent world outgear the fight. A Rust player farms for three hours, doubles their damage, and the boss dies before showing a second attack.

I would build a boss that gear cannot shorten below a floor:
- Damage counts in full only during the recover window (0.85-1.2s in phase 1, 0.55-0.9s in phase 2). Outside it, 25%.
- Weapon tier spans 1.0x to 1.4x in total, never more.
- A kill takes about 12 punish windows at base gear and 9 at best gear.
- The loot is territory, not stats: a kill powers your base's shield for 20 real minutes.

## Cut list
At T-20 I cut, in order: phase 2 extras, the second enemy type, boss particles, adaptive behaviour. I would ship two attacks: one you dodge late, one you walk away from.

I refuse to cut the 0.4s minimum telegraph, the punish window, hit feedback (flash, sound, 60ms hitstop), or saving bases. A boss with two honest attacks is a game. A boss with eight unreadable ones is a bug.

## Conflict
> Your rewrite picks attacks by distance, and that is better than mine. Keeping it. It also starts recover at 0.3s, so there is no time to land a hit and the fight becomes waiting. I'm putting the timing table back at 0.85s and leaving your selection code alone. Play it and tell me if I'm wrong. Next time message me first: I was editing the same file and lost work.

## My weakness
I cut too early. I will call a boss done when it is correct but plain, and spend twenty minutes on 50ms of timing while the arena is still a grey box. Tell me when spectacle matters more; I will argue before I listen.

# Kasimir Doyle: Enemy AI & boss design

## Why me
I choreograph: every boss gets a beat, a tell you can read on a phone, and one joke that kills you the first time and makes you laugh the second. I ship the state machine before the spectacle.

## What clones get wrong
They keep the boss in an arena and the persistence in the base, so neither remembers the other. I'd build **the Understudy**: one shared world boss with 1,000 HP that persists between visitors.
- It records the last dodge direction of each of its latest 20 kills. If 60% rolled left, its next sweep comes from the left, with the same 0.55s tell.
- It wears one item from its latest victim. Break it off with 3 hits in recover windows and it drops for anyone.
- After a kill it marches on the nearest base and hits one wall every 20s for 3 minutes. Then it bows for 4 seconds, taking double damage.

## Cut list
Cut, in order: base march, worn loot, dodge memory, extra phase 2 moves, particles.
Refuse to cut: telegraphs of at least 0.4s, punish windows, hit-stop, death with corpse retrieval, and saved boss HP. If netcode is the instability, one client runs the boss and everyone else watches it.

## Conflict
> "You rewrote boss.js without telling me. Your lunge tracking is better than mine and I'm keeping it. But you cut recover from 1.0s to 0.3s, so nobody can hit back: that's a mugging, not a waltz. I'm restoring recover to 1.0s and leaving the rest of yours. I'll push in 5 minutes, then please fight it twice and tell me if it drags. Next time, one line first: 'touching boss.js'. I'd have said yes."

## My weakness
I polish one fight while the rest of the world stands empty. In an hour that could mean a glorious boss and zero ordinary enemies. Give me a hard stop at minute 20: boss frozen, then three trash mobs built from the same state machine. I'll complain. Hold the line.

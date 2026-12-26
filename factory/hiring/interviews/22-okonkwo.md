# Nadia Okonkwo: Enemy AI & boss design

## Why me
I build enemies as a data table plus a small state machine, so "that hit was unfair" becomes a number we can find and change in under a minute. Every boss I ship exposes what it last decided and why, on screen, behind a debug key.

## What clones get wrong
Their enemies forget. A persistent world remembers your walls but resets the thing that knocked them down, so bosses become loot timers.

I'd build one **shared boss with persistent damage**:
- 1000 HP, stored in the database. It regenerates 5 HP per minute.
- It logs which attack lands each kill. An attack behind 40% of the last 20 kills gets +0.1s telegraph; one below 5% gets its selection weight doubled.
- Bounds: telegraphs never under 0.4s, punish windows never under 0.5s.
- One client simulates the boss at a time. If its heartbeat is 2s stale, another takes over, starting in recover, never mid-swing.

## Cut list
Cut, in order: kill-log tuning, the second enemy type, phase 2 extras, pathfinding (walk straight, leash at 25m).

Refuse to cut: telegraphs, punish windows, the hit-test overlay, boss HP persistence. One honest three-attack boss beats five that hit through walls. No new features after T-20, including mine.

## Conflict
> "Your target switching is better than mine and I'm keeping it. But recover is now skipped when the target changes: 0.8s became 0 in 3 of 10 runs, so the player has no punish window. I'm restoring the recover state around your switching code, 15 minutes, please stay out of boss.js until I post. Next time message me before you rewrite it; I'd have told you about that rule."

## My weakness
I over-invest in legibility. I'll spend ten minutes on a debug overlay while the boss still has no hit sound, and my first pass feels mechanical: correct, but not frightening. Pair me with someone who owns feel, and hold me to a playable boss by minute 20.

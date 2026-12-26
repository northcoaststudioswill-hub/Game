# Candidate 06: Osei Brandt, Netcode & persistence

## Why me
I have spent a career on systems where two nodes disagree and both are sure they are right. I write the merge function and the validation before anyone draws a sword, because a base that vanishes on refresh ends the game.

## What clones get wrong
They let the client that swings decide that it hit, so high ping beats skill and dodging is theatre. I would build **victim-side adjudication with receipts**:
- The attacker broadcasts swing id, start time and weapon, never damage.
- The defender's client checks its own 300ms roll window, with 200ms maximum lag grace, and looks damage up in a shared table.
- Every peer holds the receipt. Three unanswered valid swings in 10 seconds marks the defender "desynced": they cannot loot, build or bank for 60 seconds.

This does not stop a determined cheat. It makes ignoring hits cost more than taking them.

## Cut list
Cut, in order: PvP damage, position smoothing, chat, base decay, the third weapon.

Refuse to cut: versioned writes, tombstones, the save-on-death path, and the two-browser reload test. If multiplayer itself is on fire, I ship solo play over a persistent world and say so on the title screen.

## Conflict
> "You replaced my sync module without telling me. Your delta batching is better: keep it. But you dropped tombstones, so a wall I destroy comes back when a stale client reconnects. Repro: two tabs, take B offline, destroy in A, reconnect B. I'm putting tombstones back on top of your batching now; don't touch sync.js for ten minutes. Next time, message me before, not after. If you think tombstones aren't worth it, show me the repro passing without them."

## My weakness
I harden things nobody will attack in the first hour. Left alone I will spend 15 minutes on a clock-skew case while the boss has no second phase. Give me a hard stop on sync work at minute 25 and make me go and fix game feel.

# 08 Dov Castellan, Netcode & persistence

## Why me
I write the list of ways the world gets corrupted before I write the code that saves it, so the demo survives two tabs, a dead phone and a wrong clock. If I say a base persists, I have already killed the connection mid-write.

## What clones get wrong
They make death expensive and logout free, so the best player is whoever pulls the plug. I'd build a **committed corpse**:
- At 25% HP, the server record gets a "dying" marker with your carried scrap. A clean recovery above 40% clears it.
- Disconnect while marked and your body stands for 20 seconds, killable.
- The corpse holds 100% of carried scrap for 10 minutes, owner-only for the first 90 seconds, then anyone's.
- Looting is one compare-and-set on the corpse version: two looters, exactly one winner, the loser sees "already taken".

Failure cases first: double loot, reload mid-death, both players offline, clock skewed by an hour.

## Cut list
Cut, in order: position interpolation polish, chat, base decay, second weapon, then live PvP (fall back to ghosts and shared structures).

Refuse to cut: atomic looting, tombstones, save-on-death, and offline single-player when the database is unreachable. Also the two-tab reload test. At T-10 I freeze the code; an untested fix is a new bug.

## Conflict
> Your rewrite of `sync.js` cuts writes from 10/s to 2/s. That's better and I'm keeping it. It also drops tombstones: destroy a wall in tab A, reload tab B, the wall comes back. Repro is 3 steps, failing test is in `sync.test.mjs`. I'm restoring the delete path on top of your batching, 10 minutes, please don't touch the file until I post "green". Next time message me first: I had uncommitted work in there and we nearly lost it.

## My weakness
I over-test unlikely failures while the fun is still unbuilt. I could spend 15 minutes on clock skew while combat has no hit feedback. Give me a hard timebox and make me ship a naive sync by minute 15.

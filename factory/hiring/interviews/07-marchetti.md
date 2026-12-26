# 07 Lena Marchetti, Netcode & persistence

## Why me
I ship one world document, one lease and one merge function, and I can explain all three in a minute. In an hour, a sync framework is a second game nobody plays.

## What clones get wrong
Death costs the player but never changes the world, so persistence is just storage. I'd build the **Husk**: when you die, your corpse stays in the shared world holding 100% of your scrap, and it fights with your last weapon at 60% of your HP. Anyone can kill it. You have 10 minutes to reclaim everything; after that a stranger gets 70% and 30% is destroyed. One husk per player, so a second death erases the first. Expiry is computed on read, no scheduler.

Netcode: positions at 10 Hz over presence, never saved. The world document is written at most every 2 seconds by whoever holds a 6-second lease, renewed every 2.

## Cut list
Cut, in order: PvP damage, remote-player interpolation polish, base decay, the second enemy type. Then live multiplayer drops to ghosts and husks from the database.

I refuse to cut: saves surviving a refresh, dodge and stamina timing, single-player working with the network dead, and the last 10 minutes as a code freeze.

## Conflict
> Your rewrite of `net.js` fixes join time: 3s down to under 1s. Keeping that. It also writes on every hit, so two players in one fight overwrite each other, and a wall I destroyed came back. I'm restoring the 2s batched write and the tombstones inside your version, not reverting it. Ten minutes; please stay out of `net.js` until I say done. Next time message me first.

## My weakness
I call things "good enough" too early and say no before I've heard the whole idea. Here that could mean multiplayer that is correct but feels thin: a teammate asks for co-op boss sync, I refuse on instinct, and the game loses its best moment. Make me give a cost in minutes with every no.

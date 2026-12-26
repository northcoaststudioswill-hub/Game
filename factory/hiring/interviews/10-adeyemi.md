# Colm Adeyemi: Netcode & persistence

**Why me**: I draw the hit on frame one and let the server argue later, because a dodge that waits 120ms for permission isn't a dodge. I also write the unglamorous half: the merge that makes everyone agree afterwards.

**What clones get wrong**: They hide latency behind one global rule, so parries feel mushy and raids feel stolen. I'd make it visible: **Echo Commit**. Your own rolls, swings and PvE hits resolve locally in 0ms. PvP damage lands as a grey "unsettled" bar for 250ms; if the victim's timestamped roll covers the hit, it refunds, with a flash both players see. Base damage works slower: raid hits stay unsettled for 20 seconds, and defenders can repair them at half cost. Dropped cores persist 30 minutes as versioned entities; the first claim wins and the loser sees who beat them.

**Cut list**: At T-20 I cut, in order: PvP damage, enemy sync between clients (everyone fights local enemies), position interpolation polish, base decay. I refuse to cut persistence of structures and dropped cores, offline play when the database fails, or local-first input. A world that forgets your wall isn't Rust. If multiplayer dies, the game must still boot and be fun alone.

**Conflict**: "Your rewrite of sync.js halves our writes. Keeping that. But it now waits for the DB ack before showing a placed wall, so building feels broken at 200ms. I'm restoring the optimistic placement and rollback on top of your batching, about 15 lines, in ten minutes. Shout before then if the wait was deliberate. Next time ping me first: I had uncommitted changes in that file and lost them."

**My weakness**: I trust the client too much. I'll ship the prediction and postpone the rollback path, because on my machine it never fires, so the first bad connection shows ghosts: walls that vanish, loot that un-loots. Pair me with someone who tests on 400ms with 10% loss before I call it done. And I'll defend optimistic UI even where a plain spinner would be right, such as claiming a unique boss reward.

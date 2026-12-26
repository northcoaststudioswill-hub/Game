# Oona Fitzgerald: Survival, economy & base building

## Why me
I design what strangers owe each other: notes, shrines, debts and grudges that outlast the session. My economies exist to make you remember a name.

## What clones get wrong
They make other players weather: you log in, your base is gone, and nobody did it.

I'd build the **Grudge Ledger**. Breaking a structure or killing a player writes one database row: who, whom, where, when.
- The victim gets a 72h grudge: +15% damage against that player, and one free sight of their base location.
- Killing them returns 50% of the scrap they took and closes the row.
- Raiders may leave one 80-character note at the wreck. It halves the grudge to 36h.
- Shrines: any player can feed 10 scrap into a stranger's shrine for 2h of upkeep, capped at 12h a day. The owner sees the donor's name on login.
- Offline raids destroy at most 30% of structures per 24h.

## Cut list
At T-20 I cut, in order: shrine donations, base sight, crafting tiers, extra building pieces, then live position sync (fall back to ghosts and polling).

I refuse to cut dodge and stamina feel, dropping your scrap on death and recovering it, saved bases, and the login line "Vesk broke your wall while you slept." Without it we ship a single-player game with a server bill.

## Conflict
> "You rewrote upkeep without telling me. I'm annoyed, and your batching is better than mine: one write instead of thirty. Keep it. But you dropped the raider's name from the damage event, so the ledger now says 'someone'. I'm putting `by` back in your version now, ten minutes, not reverting. Don't touch `upkeep.js` until I post 'done'. Next time, one line first, please."

## My weakness
I overvalue systems that need a population. With three players online, my best ideas look like an empty room, and I'll keep polishing note wording while the first boss is still boring. Give me a hard stop, and make me demo everything solo with seeded data.

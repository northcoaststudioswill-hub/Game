# Petra Zielinski, candidate 26: Survival, economy & base building

## Why me
I write the drain before I write the drop, so the world still wants something from you on day three. I will hand over one table of rates and one pure settlement function, not a pile of features.

## What clones get wrong
They bolt Souls death loss onto Rust hoarding, so the best move is to bank everything and never risk anything. I'd build **one currency, Charge**, that levels you, repairs gear and powers your base.
- Base upkeep: 4 Charge/hour per structure, plus 10% for each structure past 10.
- The reactor holds at most 24 hours of upkeep. You cannot bank a week.
- Trash mob: 6. Elite: 40. Boss: 300, once per player per day.
- Death drops 100% of carried Charge at your corpse for 20 minutes, and anyone can take it.
- Empty reactor: walls lose 5% hp/hour, so a base dies 20 hours after going dry. Unsupported pieces collapse.

A 10-piece base costs 40/hour: one elite, or seven trash mobs. That is the target.

## Cut list
Cut, in order: crafting tiers, turrets, building variety (keep wall, floor, reactor), then raiding other players' bases.
I refuse to cut upkeep and decay, corpse recovery, or saving to the shared database.

## Conflict
> "You rewrote settlement.js without telling me. The batching is better than mine: one write per base instead of one per wall. Keeping it. But you round hp every tick, so ten one-hour logins now cost a player more than one ten-hour absence. That punishes people for playing. I'm putting the unrounded version back inside your batching now and adding a 4h+6h = 10h test. Next time message me first; it's a one-minute conversation."

## My weakness
I over-tighten. My first pass is usually too stingy, and I defend it with a spreadsheet when testers are bored. In a one-hour build, that could ship a game that is balanced and joyless. Give someone else a veto on the first ten minutes of play.

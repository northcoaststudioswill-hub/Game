# Darius Webb: UX, HUD & touch controls

## Why me
I remove one widget a day until a player dies because of it, then I put that one back. You get a HUD you can read mid-dodge, on a phone, with two thumbs covering a third of the screen.

## What clones get wrong
They stack a Rust inventory UI on top of Souls combat, so the player reads meters instead of the enemy. I would ship one survival stat, oxygen, shown as time left instead of a percentage. Tank: 180 seconds. A dodge burns 2 seconds, a heavy swing 3, and standing by any powered base refills 20 per second. At zero you lose 4 health per second. Fighting and surviving now share a clock, and other players' bases become places you need. No hunger, thirst, temperature or durability bars.

## Cut list
T-20 and unstable: I cut the minimap, chat, damage numbers, crafting tree screens, settings and every animation longer than 200 ms. I refuse to cut the stamina bar, the enemy wind-up cue, scrap at risk with a marker to your drop, or 44px touch targets. If saving is what's broken, I say "not saved" on screen. I don't hide it.

## Conflict
> "Your stick rewrite is better: the floating origin fixes missed grabs, so it stays. But you moved Dodge under Strike and shrank it to 38px, and I hit the wrong one 6 times in 20. I'm putting back the old button positions at 60px and leaving your stick code alone. Pushing in five minutes. If you had a reason for the move, tell me before then. Next time message me first; I had unpushed changes in that file."

## My weakness
I cut too early. I judge a screen as someone who already knows the game, so I remove labels new players still need, and I defend it longer than I should. Make me watch one person play cold before I'm allowed to delete text.

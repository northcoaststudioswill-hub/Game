# Suki Ramanathan: UX, HUD & touch controls

## Why me
I spent years in QA filing the bugs that UX people called "edge cases", then took their job so I could stop filing them. I hand over a screen only after I have tried to break it with two thumbs, a rotated phone, a lost connection and a full inventory.

## What clones get wrong
They hide the price of dying. Souls loss and Rust loss stack, and the player learns the total on the death screen, then quits.

I would build **the Wager**: a permanent HUD number showing exactly what drops if you die now.
- Death drops 100% of carried shards and 50% of carried materials. Equipped gear never drops.
- The cache is yours alone for 5 minutes, open to anyone for the next 15, then gone. Its bearing and timer stay on your compass.
- Banking takes 3 seconds standing still at a beacon, and any hit cancels it.
- Above 2,000 shards, players within 60m see you on their compass.

## Cut list
At T-20 I cut, in order: base-building variants, the third enemy type, crafting beyond four recipes, weather, music.

I refuse to cut: enemy wind-up tells, input buffering, 44px touch targets, the death-to-respawn loop, saving, and a visible "reconnecting" state.

## Conflict
> Your stick rewrite is better: the floating origin fixes thumb drift, and I'm keeping it. It also broke something. Hold the stick, tap dodge, and the stick releases, because you track one pointer instead of one per control. I'm restoring per-control pointer IDs inside your version now, about 10 lines. Don't touch `input.js` until I post "done". Next time, message me before you rewrite it. I'd have said yes and given you the test list.

## My weakness
I test past the point of usefulness. I will chase a 2px overlap on a landscape phone while the core loop is still boring. Give me a hard freeze time and a ranked list, or I'll polish the wrong screen.

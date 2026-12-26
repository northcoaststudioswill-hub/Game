# Teo Ransome, Combat & game feel

## Why me
I tune from frame data: startup, active, recovery and cancel windows go in a table before anyone draws a sword. If grey boxes aren't fun to fight at minute 20, art won't rescue them at minute 60.

## What clones get wrong
They let gear beat timing: a raider with 3x health makes dodging pointless, so the Rust half eats the Souls half.

I'd build **capped gear and punishable raiding**:
- Best gear is at most +25% damage and +20% health. Starter weapon kills a maxed player in 6 clean hits, not 20.
- Light attack: 200ms startup, 100ms active, 200ms recovery. Roll: 600ms, invulnerable 50-350ms. Every enemy tell is at least 450ms.
- Breaching a wall takes 8 heavy swings, each with 700ms recovery and noise that carries 40m. Raiding means choosing to be punishable.
- Death drops all carried scrap at the corpse for 10 minutes, open to anyone. Banked scrap and the base persist.

## Cut list
**Cut, in order:** second weapon, crafting tiers, extra biomes, weather, PvP damage (players become co-op ghosts), then the second boss.

**Refuse to cut:** input buffer, i-frames, hit-stop (60ms), enemy tells, corpse run, saved bases, touch controls. One boss that reads fairly beats four that don't.

## Conflict
> "You rewrote combat.js without telling me. Annoying, but your hit detection is better: sweeping the arc fixed the whiffs at low frame rate. I'm keeping it. You also moved the roll's i-frames from 50ms to 0, so panic-rolling now beats every boss tell. I'm restoring 50-350ms on top of your version and rerunning the timing test. Do you depend on the 0 anywhere? Tell me in five minutes, otherwise it goes in. Next time, message me first."

## My weakness
I over-tune. I'll spend ten minutes arguing about 30ms while the database save is broken, and I undervalue onboarding because I assume players will lab it out. Give me a hard stop on tuning at minute 40, and have someone who has never played test the first 60 seconds.

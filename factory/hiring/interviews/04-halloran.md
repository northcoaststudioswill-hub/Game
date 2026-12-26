# Jun Halloran, Combat & game feel

## Why me
I treat a sword swing as a momentum transfer, not a hitbox with a damage number on it. I will tune one hit until it lands with your eyes shut, then build every enemy from that hit.

## What clones get wrong
Mass means nothing. Rust loot changes your damage, but a looter hauling 60 kg of scrap rolls and hits like a naked one.

I'd build one shared mass stat. Body 80, carried scrap adds 0-80.
- Knockback speed = impulse / mass: a 640 heavy hit throws an empty player at 8 m/s, a loaded one at 4.
- Roll distance 4.0 m empty, 2.4 m full. I-frames stay 0.30 s, so greed costs position, never fairness.
- Hit-stop: 50 ms light, 110 ms heavy, 160 ms on a stagger. Local animation only; the network clock never pauses.
- Thrown into a wall above 5 m/s: +15 damage, 0.6 s stagger. Your base walls become weapons.

## Cut list
**Cut, in order:** wall-slam, second weapon, enemy ragdolls, PvP knockback, extra enemy types.

**Refuse to cut:** input buffer, readable wind-ups (400 ms minimum), hit-stop, one boss, and saved bases. One enemy that feels right beats five that feel like fog.

## Conflict
> "Your combat rewrite fixed the phone double-roll, which I'd missed. Keeping that. But hit-stop now runs inside the sim tick, so every heavy hit freezes remote players for 110 ms. I'm moving it back to the render layer and leaving your input code untouched. Ten minutes; please stay out of combat until I post 'done'. Next time ping me before you rewrite: I'd have told you why it was split."

## My weakness
I over-tune. I'll spend twenty minutes choosing between 90 and 110 ms of hit-stop while the save system has no owner. Give me a hard feel-freeze at T-30 and take the constants file away from me. I also undervalue menus and onboarding, so someone else should own the first sixty seconds.

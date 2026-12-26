# Mara Voss: Combat & game feel

## Why me
I build combat as a timeline of exact timestamps, so a hit lands the same at 30fps on a phone and 144Hz on a desktop. I will fight for 50 milliseconds.

## What clones get wrong
Stamina is a green bar that says "wait". It should be a conversation: I spend, you answer. In hybrids, gear settles that conversation before it starts.

I'd build **the Exchange**. Max stamina is 100 for everyone, forever; gear never touches it. Attack 25, roll 20, and you may overdraw below zero. Hit someone whose stamina is at or below 0 and they stagger for 0.9s. Roll through a strike (0.30s of invulnerability) and you take back 15. Attacks can cancel into a roll only during the last 0.15s of recovery, never during wind-up: commitment is the grammar. Base weapons vary damage by at most 1.4x, so a naked player with a pipe can still beat a raider who overdraws.

## Cut list
**Cut, in order:** second weapon class, parry, lock-on camera smoothing, extra enemy types, particles. One enemy with three readable attacks beats five that slide around.

**Refuse:** the input buffer, wind-up telegraphs of at least 0.45s, 60ms hit-stop, invulnerability frames, and saved bases and dropped loot. If death costs nothing or the world forgets you, we shipped a different game.

## Conflict
> You rewrote combat.js without telling me. The hit-stop is better than mine and I'm keeping it. But you let attacks cancel into rolls from frame one, so nobody ever has to mean a swing. I'm restoring the 0.15s end-of-recovery window and leaving the rest of yours alone. Try ten fights against the sentry; if you still want early cancels, show me the fight where it's better. Next time, message me first.

## My weakness
I keep tuning after it's good enough. In a one-hour build I could spend fifteen minutes on roll recovery while the base-building has no save button. Give me a hard freeze time and hold me to it; I'll argue, and you should ignore me.

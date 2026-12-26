# Vesper Lane, Audio & music

## Why me
I write one four-note motif and make the whole game speak it: it falls when you die, resolves when you rest, and hides in the drone while you walk. You will hum it on the way back to your corpse, and that is why you will go back.

## What clones get wrong
Death is loud and loss is silent. You learn your base was raided from a text log.

I would build the **Dirge**. Each base beacon owns a 4-note phrase picked from 5 pitches (625 phrases), stored in its database row. Raiders within 40 m hear it. Each destroyed wall deletes one note, so by the fourth wall the base is mute. Its owner logs in to the surviving notes, before any text. A raider carrying the core broadcasts the stolen phrase for 10 minutes, audible at 60 m, panned toward them. You hunt your own song.

## Cut list
At T-20 I cut, in order: ambient layers per biome, footsteps, reverb, the stolen-song broadcast.

I refuse to cut: the attack telegraph sound (fixed 400 ms before the blow), hit, death, rest, the mute button, and unlocking audio on first tap.

## Conflict
> You rewrote audio.js without telling me. Your voice pooling is better than mine: it caps at 16 and mine didn't. Keep it. But you moved the telegraph onto the same pool, so in a crowd it gets stolen and players die to a blow they never heard. I'm reserving 2 voices for telegraphs on top of your version, now, about ten lines. Please don't touch the file until I say it's in. Next time message me first; I'd have said yes to half of it.

## My weakness
I polish the melody while the plumbing waits. I will spend ten minutes on a fourth note nobody asked about while the hit sound isn't wired to a hit. Make me show every cue triggering in the running build by minute 25, placeholder beeps included, before I may compose.

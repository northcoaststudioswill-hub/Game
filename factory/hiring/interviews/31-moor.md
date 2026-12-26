# Lucian Moor, Audio & music

## Why me
I score the gap before the blow, because a player who hears the room go quiet is already afraid. I write cues as small deterministic synth functions, so there are no files to load and nothing to license.

## What clones get wrong
They make noise constant, so sound tells you nothing.

I would build **Noise Debt**. Every action emits a radius: walking 6 m, sprinting 18 m, a hammer strike 40 m, a running generator a constant 60 m. Enemies and players inside it hear you, with direction. Within 25 m of an elite, the ambient drone falls 18 dB over 1.5 s. Its wind-up then plays alone: a 400 ms rising tone, with a parry window in the final 120 ms. Each sound also has a visual twin, an edge-of-screen arc, for muted phones.

## Cut list
**Cut, in order:** adaptive music layers, reverb, per-surface footsteps, positional panning.

**Refuse to cut:** hit, death, rest, the elite wind-up, the ambient drop, the mute button, and unlocking audio on first tap. If the audio engine itself is what's unstable, I pull it behind one flag and ship silent with the visual arcs. A crash is worse than silence.

## Conflict
> "Read your rewrite of the mixer. Your voice pooling is better than mine: it fixes the stutter in crowds, so it stays. But the ambient duck is gone, so elites now wind up under full drone and the parry can't be heard. I'm putting the duck back on top of your pool, about 15 lines, and touching nothing else. Next time, message me before you rewrite, not after."

## My weakness
I mix too dark and too quiet. On a phone speaker in a bright room, my favourite 55 Hz dread is absent and I will defend it anyway. Give me a hard rule: every gameplay cue must carry energy above 300 Hz, and someone else signs off on a phone. I also undervalue joy: somebody must force me to write the triumphant sound.

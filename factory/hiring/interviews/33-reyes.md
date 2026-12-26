# Hollis Reyes, Audio & music

## Why me
I write music as a danger readout: the player should know something is hunting them before the screen says so. I ship it as synthesized code, with no assets to load.

## What clones get wrong
Danger is silent until it is on screen, so offline raids and off-camera ambushes feel like theft. I would build a **threat bus**: one 0-100 number per player, and four stems locked to one clock.
- Enemy within 30 m: +15. Enemy aggroed on you: +35. Rival player within 40 m: +25, with no direction given. Carrying unbanked currency: +1 per 100, max 20.
- Stems enter at 0 / 25 / 50 / 75. Up in 0.4 s, down over 6 s, so relief is earned.
- Crouching 3 s halves the threat *you* add to others.
- Boss windups get a pitch cue 350 ms before impact: parry by ear, with a visual flash for muted phones.

## Cut list
At T-20 I cut stems three and four, reverb, positional panning, then ambient variation. I refuse to cut the hit, windup and death cues, the mute button, or the unlock-audio-on-first-tap handler. If audio itself causes the instability, I pull all of it behind one flag and the game ships silent.

## Conflict
> "Your mixer rewrite fixed the voice leak I missed: 40 hits no longer stack. Keep that. It also starts each stem when it's needed rather than on the shared clock, so layers drift and the 75 layer lands off-beat. I'm putting the shared start time back inside your version, about 10 lines, not reverting. Shout in the next five minutes if you depend on the late start. Next time ping me first; I nearly overwrote you."

## My weakness
I tune by feel and lose track of time: I can spend fifteen minutes on a crossfade nobody hears while combat still has no hit sound. I also can't listen to the output here, only measure it. Hold me to every cue rough by minute 20.

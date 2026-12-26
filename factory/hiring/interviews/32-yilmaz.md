# Cass Yilmaz, Audio & music

**Why me**
I build combat you could play blindfolded: every enemy attack has a sound that tells you when to move, not a sound that decorates the swing. I write synthesis in plain Web Audio, so my work adds no asset downloads and no loading failures.

**What clones get wrong**
They make danger visual only, so a crowded base raid becomes unreadable. I would build the Count. Every heavy attack plays two ticks 180 ms apart, then lands 180 ms after the second. Dodge within 90 ms of the third beat and you get a full parry and 1.5x stamina back. Pitch gives the answer: high tick means dodge, low tick means block. Raiders obey it too: a breaching charge ticks once per second for 20 seconds, audible at 60 metres, panned to its wall, so defenders can find it without a map. Each tick also flashes a ring, for muted phones.

**Cut list**
Cut first: music layers, reverb, footstep variants, ambient beds beyond one. I refuse to cut the attack ticks, the hit sound, the mute button, or the first-tap audio unlock on iOS. Silence is survivable; a late cue is a lie that kills the player.

**Conflict**
"Your rewrite of audio.js fixes voice stealing: 30 enemies no longer crackle. Keeping that. But you schedule ticks with setTimeout, so they drift when frames drop, and the parry window is 90 ms. I'm putting back currentTime scheduling inside your voice pool, about 15 lines, nothing else touched. Ten minutes. Next time message me before you start, so we don't both fix it."

**My weakness**
I tune by obsession. I will spend twenty minutes on a 6 ms attack curve while the menu has no sound at all. Give me a hard deadline per cue: every cue rough in place by minute 20, polish only after that. I also can't hear what I render here, so I check waveforms and spectra by number, and a human ear still has to approve the mix.

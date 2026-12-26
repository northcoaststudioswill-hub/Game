# Ines Okafor, Combat & game feel

## Why me
I build combat where every death can be explained in one sentence by the person who died. I treat phone thumbs, colour-blind eyes and 120 ms of lag as the baseline, not as edge cases.

## What clones get wrong
They take Souls punishment and Rust loss and stack them, so one unreadable hit costs an evening. I would separate the two and make the hit readable.
- **Three-channel tells:** every attack has a wind-up of at least 450 ms, shown by pose, ground shape and sound. Never colour alone.
- **Fixed answer:** 300 ms of roll invulnerability, 250 ms input buffer, identical on touch and keyboard.
- **Capped loss:** death drops carried scrap only, in a shell that is yours alone for 120 s, then anyone's. Banked gear stays banked.
- **Death line:** "Warden slam, 38 damage. You rolled 140 ms early."

Bosses can still kill you in three hits. Hard is fine; unclear is a bug.

## Cut list
**Cut, in order:** second boss, weapon variety, PvP damage, base decoration, screen shake.

**Refuse to cut:** tells, input buffer, touch controls, the death line, and saves that survive a refresh. At T-20 I also stop adding features, including mine.

## Conflict
> Your hit-stop is better than mine and I'm keeping it. But your rewrite reads input once per frame, so at 30 fps on a phone a roll tapped during a swing gets lost. Repro: attack, tap roll 200 ms before it ends, nothing happens. I'm putting the buffer back in `press()` and leaving your hit-stop alone; 5 minutes. Next time send me one line before you rewrite it, because I had uncommitted changes there.

## My weakness
I over-tune. I will spend twenty minutes moving a wind-up from 480 to 450 ms while the base-building has no save button. I also push for clarity so hard that I can sand the mystery off a world. Give me a hard stop on tuning, and someone allowed to tell me "leave that unexplained".

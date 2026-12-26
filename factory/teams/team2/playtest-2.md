# Playtest 2: Long Noon, frozen copy. Vance, 06:58 to 07:02

**Grade: 7.5 / 10** (was 6.5). Cut short by the pause, so this is what I found, not everything you asked for.

Shots in `shots/vance/`: `sheet-desk2.png`, `sheet-phone2.png`. One desktop first fight and one walk to the Parasol were played with real keys by a script that goes straight at things and dodges late. The phone run used test hooks for materials, debts, 15 hours away and the boss. No crashes and no console errors in the runs that got past the title.

## Five worst
**1. Phone: you build blind.** The bar and its red card cover the player and the ghost, and stay up in a boss fight. (I summoned that boss by hook with the bar open.) `sheet-phone2.png` 4, 5, 7. The "Drag on the left" card also covers his head, frame 2.
Fix: in portrait, pin `.build` at the bottom just above the keys; set `G.ui.buildType = null` when an enemy goes aggro; keep cards out of the middle third. *Fitzgerald: style.css, hud.js, base.js.*

**2. The first fight is a crowd.** I went for one Picker and drew two and a pack of Mites. Dead 24 s in, having killed only Mites. `sheet-desk2.png` 4.
Fix: until the first Picker is dead, no pack alert (the 5 m spread in `enemies.js` `think`) and no Mites within 15 m of the start. *Doyle.*

**3. One night away can take everything.** With one locker, no upkeep in it and three debts, 15 hours read "Nothing left standing". That is the worst case, but it is what a first evening looks like. The report says three people each "broke into a locker" when there was only one.
Fix: for a base's first 24 hours a locker stops at 1 hp. Use "hit" until it falls, "broke" once. *Fitzgerald: settle.js, ledger.js.*

**4. You can blunder into the Parasol.** From the start it was 10.6 s at a sprint, and I had lost 28 life by the time I arrived. Nothing on the way says boss.
Fix: canopy folded and still until you step on its ground, 2 s to open, no blow in that time; two hazard posts at the arena edge. *Doyle (wake), Abara (posts).*

**5. "It is blind out there" is unclear.** Which one is blind? It is the most important sentence in the game.
Fix: "It can't see in the sun. / Hit it now, from the dark." *Fitzgerald.*

## Worse than last time
- The gold burst for a hit in the sun is wider than the enemy and hides it, and its next tell. `sheet-desk2.png` 2, 3, 8. Halve the ring, drop the vertical spike, 0.2 s. *Abara.*

## Fixed, and good
- The dark is now taught by playing: the first "Drive them into the sun" came 1.3 s after the fight card, and "Fight from the dark" 5 s after that.
- Visor, stance, phone keys, the shade countdown and the small death note. The Parasol is in frame with a clear body.

## Not covered
Stripping against signing off, raising a screen by hand, a live collector raid, the mime, sound, other players. My script died before it could strip a body. My phone drag did not move him in this run, but it ran over the title fade, and Fitzgerald has his own passing test, so I don't count it as a bug.

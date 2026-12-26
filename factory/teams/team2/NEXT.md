# LONG NOON: where to pick it up
State at 07:05 UTC, 26 December: the folder `game/` is the final V-pause build. Runs on desktop, phone emulation and offline without console errors.

## What the numbers say (bots)
- Position decides: same masher, same Picker, 20 fights: you dark and it lit 20/20, both lit 7/20, both dark 0/20, you lit and it dark 0/20. Dodging wins 79/80.
- Mashing never beats a boss (0/16 each). Dodging into shade beats the Parasol 16/16 and the Heliostat 10 to 15 of 16.

## Unfinished, in the order I'd do it
1. **One boss for two players.** Health and death are shared, position is not. Plan: earliest fighter hosts, puts `{kind,x,y,face,hp,act,move,t}` in room presence as `bo`, others play the machine as a puppet and only judge hits on themselves.
2. **A goal line.** One sentence on screen: beat the Parasol, then "Break the Heliostat in the east and the Glare stops for everyone for three hours." Needs `setCalm(from,until)` in shade.js so `glare(ms)` returns 0.
3. Mites now flee the light and duck blind cuts, but they rarely hurt anyone. They should cut you off from shade, not only bite.
4. Phone build bar covers the player and the ghost; close build mode when anything goes aggro (Vance, playtest-2).
5. Two hitches a minute of up to 91 ms while walking, when an unseen wall is first painted (Abara): bake ahead.
6. The hologram's scanlines run past its feet when it rolls. Trails sometimes sweep against the arm's direction.
7. Raid report says several people "broke" one locker; it should say "hit" until it falls.

## Never tested
A real phone, a real person fighting, sound by ear, frame rate on real hardware.

## Tools
Bots: `__game.sim(1/60)` steps the real game without drawing. Hooks: `summon, setPhase, teleport, give, killAll`, plus Fitzgerald's `debt, glare, away, openPanel`.

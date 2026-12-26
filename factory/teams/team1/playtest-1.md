# Playtest 1, HOMING (Achterberg). STOPPED EARLY, project paused by the owner

One cold desktop run and part of one phone run. The software renderer gave 2 fps, so about 5 seconds of game time passed on desktop.
**Not reached:** landing a hit, taking one, death, the body standing up, the husk duel, base, bosses, away log, second player. So there is no verdict on fight feel or on whether the rise lands, and no grade.
Shots are in `shots/achterberg/`.

## Problems seen, worst first
1. **Too dark to read your own body** (a4-walk, a5-e, p1-idle). Suit, 07 pack and drifter sink to near black on dark teal; the low sun and pale salt of the target are gone. A new player can land here because night follows the clock: `main.js:48-49`. Change: hold day at low sun until the first death, and raise suit fill light at night. Marchetti (clock), Hollis (light).
2. **No orange in play.** Before a reactor exists nothing on screen shows home or a direction. Change: point the Mast light at the build site from the first second. Hollis, Marchetti.
3. **Plain black boxes** beside the player are the closest objects in frame (a4-walk). Change: panel lines, stencil, salt crust, or remove them within 15 m of the pod. Hollis.
4. **The threat does not threaten.** The drifter loitered 12 m away through every second I saw; it read as scenery. DESIGN.md says it is already walking at you. Change: start it approaching. Voss. (About 5 s of game time only; it may come later.)
5. **Ground is rubbery**: soft, evenly rounded ridges, like hide rather than cracked salt. Change: sharp thin rims, flat plates, brine between. Hollis.
6. **Phone: six bare glyphs**, and the hint makes you decode them ("Curved stroke cuts. The loop rolls", `story.js:89`). Change: show cut and roll first, pulse the one being taught, add the rest when needed. Marchetti.
7. **The full health waterline covers the "10"** and touches the top edge. Change: drop the scale 14 px. Marchetti (`style.css:12`).

## Unproven
- "Wake up" did not take a scripted click within 4 s at 2 fps; Space started the game. Probably the test machine. Check on a real device.

## Keep
1. The title: the name, the orange signal in the O, and "When you die here, your body gets up and walks home."
2. The Mast and the crane silhouettes: scale at first glance.
3. The 07 suit shape, and the slack mooring line for stamina.

Medieval? Nothing I saw. No console errors on desktop; phone console not captured.

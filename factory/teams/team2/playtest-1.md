# Playtest 1: Long Noon, cold. Vance, 06:34 to 06:41

**Grade: 6.5 / 10.** It is the best-looking thing here and it has a real idea. But the idea does not reach the fight yet, and the phone wears a HUD the owner has already turned down.

Shots are in `shots/vance/`. The game changed under me while I played, so line numbers are from about 06:40.

**How I tested.** Real keys, mouse and taps for the first minute, building and resting. I used the test hooks to get materials, to jump to the well and to summon both bosses, so I saw their openings, not the walk there. The harness ran at 3 to 12 fps, so I do not judge "feel" from that. For the fight I drove `__game.sim` at a steady 60 steps a second with real key events: 10 Pickers per case.

| Player | Ground at start | Won | Time | Hits taken | Life left |
|---|---|---|---|---|---|
| Mashes J | shade | 10/10 | 3.1 s | 1.2 | 71 |
| Mashes J | sun | 10/10 | 3.1 s | 1.0 | 74 |
| Waits, dodges the tell, cuts in recovery | shade | 6/10 | 42 s | 0 | 53 |
| Waits, dodges the tell, cuts in recovery | sun | 6/10 | 33 s | 0.4 | 44 |

My careful player is a crude script (it timed out rather than died in some runs), so read the gap, not the exact figure.

## The ten, worst first

**1. The shade does not matter in a fight.** Same win rate, same 3.1 s, in sun or shade.
Cause: the sun only slows air (`state.js:4` SUN_REGEN .35, `player.js:80`) and fills heat over 14 s; a Picker is dead in 3.
Change: make it a hit rule the player sees at once. A machine standing in sun takes 1.5x poise damage and its joints glow; your third cut or heavy from shade into sun staggers it. In sun, your air does not return at all for the 0.8 s after a swing. Show both with one spark colour. *Doyle (rule), Abara (glow).*

**2. Mashing is the best way to play.** See the table; patience costs ten times the time.
Cause: 92 life against 18, 18, 26 a combo, and it hops away only 60% of the time after a stagger (`enemies.js:11, 47, 109`).
Change: a Picker already in its tell should not be interrupted by light cuts, and a light cut into a tell should cost you the trade. Dodging late already gives 1.5x for 1.1 s (`player.js`, riposte): raise it to 2.5x and make it stagger, so one clean dodge is worth a whole combo. Aim: careful 8 to 12 s, masher loses 40 life. *Doyle.*

**3. Phone controls are grey circles with words in them.** `sheet-phone.png`. Those are the owner's own words for what he fired. "Build" and "Drink" sit in the fight cluster at the same weight as "Cut".
Cause: `input.js:34-37`.
Change: lift `key()` and the icon paths `ICN` from `style/target.src.html`: octagonal plates, drawn icons, red Cut, yellow Heavy, bone Dodge, teal coolant. Move Build out of the thumb arc to the top right, shown only when calm. *Doyle owns the file; Fitzgerald should draw them.*

**4. The coach shows "WASD to walk" while you are being sawn in half.** `e-dead.png`, `sheet-phone.png` frames 3 and 4: life falls from full to a third and the card still teaches walking.
Cause: `hud.js` `teach()` takes the first unseen step, so until "walk" is done, "fight" can never be chosen.
Change: put `fight` first in `STEPS`, or skip `walk` when `!calm()`. *Fitzgerald.*

**5. The first Picker arrives before you have moved.** On phone it was in my face about 3 s after the start. No beat to look at the shade, which is the game.
Cause: 6 to 9 m away, sight 8.5 (`enemies.js:11`).
Change: the first one works with its back to you, cutting at a panel, sight 4 until you hit it or 12 s pass. You get the first blow. *Doyle.*

**6. Both bosses open with their heads off the screen.** `e-parasol.png`, `e-lamp.png`: from 4 m below you see legs. A tell you cannot see is unfair.
Cause: `main.js:68` frames the feet, not the 3 m body.
Change: when `G.ui.boss`, shift `ty` up by about `boss.h * 0.55` and hold zoom at 0.78 until the boss is fully in frame. *Doyle.*

**7. The hero has a cardboard box on his head.** `b-cut0.png`, `03-idle5s.png`, `e-build.png`. The sunshade is a deep brown block sitting on the helmet and hiding the visor, so he has no face. He also hangs the tool at his feet with crossed legs when idle.
Cause: the shade shape in `figures.js` `person()`.
Change: thin sheet (a third of the depth), raised 0.25 m clear of the helmet on a visible strut from the pack, tilted back; visor 30% larger and lit. Idle: feet apart, tool across the hips in both hands. *Abara.*

**8. Killed by a saw, told it was the shade.** "THE SHADE MOVED ON / Bram from Medical was there when it did." (`08-after.png`). It covers the fight in a wide band with huge letters, which is also too close to the death screen we are banned from copying, and it hides what killed you.
Cause: `hud.js:43, 100`.
Change: no band. Keep the body in view, let its shadow stay standing, and print a small suit readout beside it: "Saw, from behind. Bram, Medical." Only a sun death says "The shade moved on". *Fitzgerald.*

**9. Building: the click does nothing, and you can build on a live machine.** Clicking the ghost placed nothing; E did (18 structures stayed 18, then 19). The ghost was green with a Picker standing inside it (`e-build.png`). On phone the build bar covers your own body and the ghost (`sheet-phone.png`, frame 5).
Cause: `player.js:83` swallows the click while building; `base.js:126` `whyNot` ignores enemies; phone position in `style.css`.
Change: left click and Cut call `tryPlace()`; refuse with "Clear the ground first" if an enemy is within 1.5 m; on phone pin the bar to the bottom above the thumbs. *Fitzgerald.*

**10. The Picker's saw is a paper cog on a pole.** `05-meet.png`. In a tell, with the magenta rim, it reads. At rest it is a flat grey gear on a stick, and a long pole weapon is the last shape here that could be called medieval.
Cause: `figures.js:129`.
Change: mount the disc on the forearm with a yellow half guard, cut the shaft to 0.3 m, blur the teeth, throw sparks when it touches ground. *Abara.*

## Do not touch
1. **The two grounds and the hard edge between them.** `b-tell0.png` could be on a wall. Every colour in the game is somewhere safe to stand, and you learn that without a word.
2. **The magenta tell.** One rim, one colour, readable in sun, in shade and at phone size.
3. **The well screen and the suit gauge.** Coolant as life, crew names and departments, "Everything you put down is walking again." Plain, funny, and nobody else's.

## Straight answers
- **First minute clear?** Half. The title is strong; items 4 and 5 spoil the rest.
- **Fight feel good?** The hit has weight. The decisions do not matter yet (1, 2).
- **Shade felt?** Seen, yes. Felt, not in combat.
- **Ugly anywhere?** The box hat, the phone buttons, the pole saw.
- **Medieval?** No. Nobody would say knight. The pole saw is the only thing leaning that way.

## Already fixed while I played
At 06:35 I started in full sun beside a wall, under a button reading "Step into the shade". On the later build I checked 48 sun positions and all 48 put you in shade; in 3 of them the shade leaves within 12 s.

## Not tested, or not proven
- Real frame rate, a real phone, sound, other players online, the Glare raid, coming back after hours, beating either boss, the mime.
- Strip and sign off: I never got a kill with real keys to try it.
- Walking by thumb: my drag did not move the player, but the harness was mid-hitch. Doyle, try it by hand.
- Lost presses: one J beside a Picker did nothing. `input.js` `take()` forgets a press after 220 ms of real time, so one long frame could eat it. Suspicion, not proof.

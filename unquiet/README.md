# UNQUIET

*The city wants you quiet.*

An isometric action roguelite in our own universe, built on **Severed Identity**, our four-layer 3D character system.
Everything lives in `severed/`: `play.html` is the game, `index.html` is the character lab. See `severed/README.md` for the code map.

## The world

- **Halcyon** is a pale walled city that runs on silence. Its creed, **the Stillness**, teaches that to stop making sound is to find peace. The Cantors call death *the long hush*.
- **The Cantors** are seven robed rulers in deep indigo and brass who hum the city still. **Hollis**, the First Cantor, leads them. **Orsolo** keeps the north gate.
- **The Stilled** are citizens who gave up their voices. The Stillness glazes their hands and throats to cracked porcelain.
- **Bellwardens** are the Cantors' giant enforcers, and **Lantern Moths** are pale creatures drawn to light that spit violet hush.
- **The Static** are rebels who keep noise alive out on **the Saltreach**, a salt-flat desert beyond the walls. Their colour is signal teal, and they wear wraps of coloured wire.
- **Calder** leads the Static and carries a teal signal lamp.
- **Saltwire** are the Static's band. They play every night from the roof of the old signal tower, and the Cantors have never found it.
- **Ode** keeps waking up inside Halcyon and keeps trying to get out.

The Stillness is the Control layer: porcelain spreading from the hands, the inner threads showing at the joints, the body *stilled* into someone else's pose. Each character's Echo is the part of them that refuses to go quiet.

## Music

The soundtrack is by **Saltwire**: *Salt Reach* (title and camp), *Everybody Hums* (the districts) and *Porcelain* (Orsolo's gate). The files are in `severed/music/`.

The mix follows the game (`severed/audio.js`):
- **Fights:** the song plays full and open while enemies are up.
- **Quiet rooms:** it drops behind a low-pass filter once a room goes quiet.
- **Stingers:** it dips under the stinger when a room clears or a reward lands.
- **Menus and dialogue:** it sinks under water in menus and ducks under dialogue.
- **Low health:** it pinches when Ode is low, with a heartbeat.
- **Death:** it slows to a stop when Ode goes quiet.
- **Orsolo, phase two:** *Porcelain* jumps to its loudest section when he drops below half.

The songs loop on their own sections, so the fade-outs never play mid-fight.

Every attack has a sound that swells into the exact moment it lands:
- the Stilled chop at 0.5 s;
- the Bellwarden slam at 0.9 s;
- the Moth spit at 0.6 s;
- Orsolo's ring, matched to his cast;
- the bells, 1.1 s before they toll.

## The camp

Between runs Ode wakes at the Static's fire on the Saltreach (`severed/hub.js`) and walks around it:
- **Calder** has the story. Lines are told by priority, and react to how the last run went: what killed you, how far you got, whether you broke the gate.
- **Pell** keeps the workbench, with three upgrades that last: Spool of Wire (HP), Lamp Oil (damage) and Tuning Fork (noise cooldown).
- **The radio** plays Saltwire.
- **The map board** shows the route, your records and the last run.
- **The salt arch** leads back into Halcyon.

A "!" marks whoever has something new to say. Dialogue lives in `severed/dialogue.js`.

## Controls

Desktop first. Keyboard and mouse and an Xbox controller are both complete. Touch still works on phones.

| | Keyboard and mouse | Xbox controller |
|---|---|---|
| Move | WASD or arrows | Left stick |
| Strike (hold to keep swinging) | Left click toward the cursor, or J | X or RT |
| Aim | Mouse | Right stick |
| Dash | Space or Shift | A or LB |
| Noise | Right click or Q | Y or RB |
| Talk, use (camp) | E | A |
| Ledger (map, gifts, journal) | Tab or M | View |
| Ledger tabs | Q and E, or 1 and 3 | LB and RB |
| Skip a conversation | Esc | Y |
| Pause, back | Esc | Menu, B |

These are the defaults. Strike, dash, noise, talk and the ledger can be rebound on the Controls screen (title, pause, or Settings). Each action has two slots per device. Binding a button that is already in use swaps the two. Movement, aiming, Esc/Enter and A/B in menus stay fixed. The Controls screen draws the controller with what every button does.

Every menu works with the d-pad or stick, plus A and B. A legend in the bottom corner shows the buttons for the screen you are on, in whatever you last touched.

### Help for new players

- **Hints.** The first time something happens (two doors, a gift, Lantern Moths, a Bellwarden, a hush pool, a bell, low health, Orsolo), a short card explains it with the right buttons. Each appears once. Settings can turn them off or bring them back.
- **The ledger.** The map now has two more tabs. *Gifts* lists this run's gifts and Pell's upgrades. *Journal* fills in as Ode meets people, foes, districts and hazards; each entry has a tip on how to deal with it.
- **Unbroken mode.** An optional assist in Settings. You take 20% less damage, plus 2% more each time you fall, up to 80%. After a few falls the camp suggests it once.
- **Aim assist.** Off, Light or Strong. It turns strikes toward the nearest enemy in front of you.
- **Controller settings.** Vibration strength and stick deadzone sliders.
- Making Noise while Orsolo winds up his song now breaks it, as Calder says.

## Chapter one: the way to the north gate

Eight rooms: two in the Quiet Market (stalls, fountain), two on the Hushed Stair (hush pools), two in the Bellyard (bells that toll on everyone), one in the Listening Halls, then Orsolo's gate. Every cleared room opens two doors, each promising a gift, tones or a mend. The layouts and waves are authored in `severed/levels.js`.

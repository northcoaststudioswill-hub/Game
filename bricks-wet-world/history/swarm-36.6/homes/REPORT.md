# 36.6 homes: walk past and know who lives there

32 houses: 31 cast homes (Digger Dan shares Glenn's) and the Creek house landmark. Before: one box, six
colour schemes, no meaning. Now each has its owner's colours, its own roof line, and one or two big props from that person's lines.

**Method.** One block after the seed (`homes.js`, inserted by `patch.py` directly before the `bwwVer` line). It names the parts
`building()`/`house()` made by size, repaints wall, trim, door, shutters and frames, takes out the generic pots, umbrella, awning,
bushes, window boxes and flowers where they don't fit (also out of the already baked meshes, by triangle range), and adds the new pieces to the house's own group. Everything
uses the default `vinyl` or one shared stucco shader, so the existing `bakeWorld` merges it into the town's patches.
No house, door, bill, J token, yard sign, porch lamp or home spot moved.

GAME = line in `det/base.html`; MOTEL = mistake-motel/motel-rooms-and-cast.md; BIBLE, LORE, SYSTEMS, SCRIPT = mb-docs; CAST = LORE-CAST.md.

| # | House | What tells you | Canon |
|---|---|---|---|
| 0 | Old Timer | basketball hoop on the roof line; a bench lettered THE BENCH RESPECTS ME., ball beside it | GAME:3815 "I'm going back to the bench. The bench respects me." |
| 1 | Tess | reporter's microphone on the roof; a jar of coins marked THE BUDGET | sideline reporter, GAME:3777; GAME:3779 "The budget was a jar." |
| 2 | Officer Todd | striped guard box and barrier arm; NOBODY GOES UP. on the roof | GAME:3806 "I have to go guard a thing."; LORE:103 "Nobody goes up. That is the whole job." |
| 3 | The Countess | turrets, every curtain drawn, a red and black wheel for a rose window | GAME:3748, MOTEL:349, 351 "Red or black, darlings." "I only work nights." |
| 4 | Sir Reginald III | riverboat stacks and paddle wheel; two big dice; rope and MIND THE ROPE. | MOTEL:339 "My grandfather dealt on a riverboat."; MOTEL:331 "Mind the rope."; Dice Man |
| 5 | Coach Lightning | lightning bolt; bowling pins; scoreboard 0 AND 11 | GAME:3726, MOTEL:384, 392 "the Mistake Bay Minnows. 0 and 11." |
| 6 | Jawson | a giant stone jaw jutting off the roof | GAME:3814 "(Jawson enters jaw first.)" |
| 7 | Tofu Tony | nine dogs along the roof; the cart, SOY DOGS. FIFTEEN BUCKS. | GAME:3832 "Soy dogs. Fifteen bucks." "somebody's eating nine dogs" |
| 8 | The Liberty Goose | copper-green statue of himself; three ON STRIKE pickets | GAME:3808 "a statue of himself", "He's on strike." |
| 9 | Mort | clock tower in his purple hood; big hourglass, sand in the top | GAME:2936 "I have never once been late."; hourglass and hood in CAST; MOTEL:52 "the sand goes up" |
| 10 | Baron Hustle | grand gold front, plywood sides and props behind it; tag DUE BACK AT SIX | GAME:3813 "The Lambo's due back at six." |
| 11 | Grunk | boulder walls, stone door posts, stone head on the roof; GRUNK BASED. | GAME:3812; "Grunk is a stone head" GAME, guests block |
| 12 | Sav | the only ordinary house: gable, chimney, white fence; his tape and a speaker; SHOWING AT THREE | MOTEL:425-433 "The only normal person in town", "I've got a showing at three."; SYSTEMS:486 Sav's tape |
| 13 | Madame Sum | abacus on the roof; cashier's bars; identical box hedges next to measuring rules; YOU WILL BE INVOICED. | MOTEL:356 (cashier, H.O.A. President, "You will be invoiced."), MOTEL:366 "three-eighths of an inch over regulation" |
| 14 | Pappy | goat weather vane over NINETEEN FIFTY-TWO; three tents; rocking chair | GAME:3809 "three tents and a dream", "Nineteen fifty-two. It ended with a goat." |
| 15 | Hank | log cabin; the boulder, MIND THE BOULDER. | GAME:3800; Ranger, BIBLE:36 |
| 16 | The Champ | boxing ring on the roof, belt over the door, seven stars, SEVEN YEARS UNDEFEATED. | GAME:3745, MOTEL:377; pit champion |
| 17 | Cal | clock stopped at 11:47, icicles, candles, pale walls | GAME:3783, MOTEL:412-421 "It's 11:47." "very, very cold. Hand me that candle." |
| 18 | Vern | five-star board, two lit; air pump AIR IS FREE.; blue slushie on the roof | GAME:2930, CAST:26, MOTEL:221 |
| 19 | Volt | ring light and phone; cyan spikes (his hair); ELEVEN VIEWERS. ELEVEN. | MOTEL:22 (ring light), MOTEL "Eleven viewers. ELEVEN."; CAST look |
| 20 | Aunt Hex | witch's hat on the roof; cauldron with somebody's boots; toads | GAME:3804 "My cauldron's on. Somebody's in it." "Mind the toads."; the Witch, BIBLE:61 |
| 21 | Trish | two giant tumblers; tyre tracks to a flattened mailbox | GAME:2933, CAST:27 "The other tumbler is also coffee." "The backup camera said it was fine." |
| 22 | Tinfoil Ted | whole house in foil with a foil hat, dishes, boarded window; DON'T TALK NEAR THE WINDOWS. | GAME:3736, MOTEL:398-407 |
| 23 | Chuck Chyron | the front is a TV set with rabbit ears; BREAKING: SOMETHING IS HAPPENING HERE | GAME:3807 |
| 24 | Page | open book for a roof, a written page, CERTAINLY! on a tapestry | GAME:3811 "Certainly!", "a rich tapestry of small talk"; her name |
| 25 | Mayor Glenn (and Digger Dan) | small Dome with scaffolding, TEMPORARY, gold and red rosette, folding chairs; Dan's hole, mound and shovel | GAME:2926 "The Dome is temporary."; BIBLE:127 "a coalition of folding chairs that keep wandering off"; GAME:3821 "Same hole." |
| 26 | Perc | gold sunburst with a star, VIP, padded doors, carpet, a duffel bag | MOTEL:179-190 "VIP's back here.", "quintillion aura", "Don't look at the bag." |
| 27 | Jan | megaphone; pin board with red string; TRUST THE PLAN. | GAME:3803 "Trust the plan.", "We're all typing in caps." |
| 28 | Guy | grey box, missing-texture checks on one corner, buffering ring, a hand with 12 digits | GAME:3810 "between nine and fourteen fingers", "(Guy buffers.)" |
| 29 | Big Merv | thorns along the roof; huge chimney and hearth; giant boots | GAME:3805 "I will go curl up by something warm.", "small ones"; from Old Thornback, BIBLE:38 |
| 30 | Piper | giant binoculars, ladybug, net; SOMETHING'S WATCHING. | GAME:3802; Scout, BIBLE:37 |
| 31 | Creek house | waterline and moss, lily pads left on the roof, fishing rods. Nobody's home | BIBLE:230 "the creek behind Row K (with a house in it)"; SYSTEMS:440 lily pads, fishing rod |

**Mine (please look at these):** every reading of a line as an object, sizes, colours and placement. The ones that go furthest:
the goose statue's crown and torch (from his name), Reggie's house as a riverboat, Hustle's false front (canon only has the rented Lambo),
Todd's roof sign (his line is about the Dome), Merv's thorns (his source name), Sum's abacus, Coach's bolt and Jawson's jaw as sculpture,
Guy's checks, the Creek house having been under water, Page's roof (a pun on the name).

## Numbers
Same camera, same order, `game_base.html` against my build. Calls include shadows. People walk about, so the totals move by themselves.

| Camera | Calls before / after | Triangles before / after |
|---|---|---|
| Countess | 100 / 94 | 210k / 209k |
| Mort | 145 / 147 | 223k / 223k |
| Sav | 153 / 147 | 173k / 166k |
| Hex | 149 / 143 | 268k / 268k |
| Chyron | 530 / 507 | 1183k / 1128k |
| Glenn | 623 / 614 (2nd run 609 / 620) | 1295k / 1283k (2nd run 1276k / 1331k) |
| Merv | 579 / 556 (2nd run 569 / 551) | 978k / 1005k (2nd run 1004k / 1004k) |

Three single readings go past a limit (Glenn +11 calls and +55k in one run, Merv +26k in the other, Guy +35k). They did not repeat, or are not
explained by the houses: counted directly without skinned people, the triangles within 11 m of a house change by between -1.3k and +4.3k (Guy is the +4.3k). That is before shadows.
Not counted that way: Pappy, Vern, Volt, Hex and Perc (tiles not loaded or not visited), Grunk only partly. For Hex the camera reading above stands. Goose, Grunk, Pappy and Hex readings with missing ground were thrown out.
Page growth: 50,291 bytes. Three 256x256 text sheets. No new lights, nothing per frame.

## Checks
- `reg.sh` against `reg_base`: drive, world2, errp, reach, roadprops, mob3 identical. `audit` differs by one bill riding the moving wheel; `lay` by where two people
  stood, one spawn point 0.5 m over, and the collider count (1907 to 2009); `life2` by head counts. The first `life2` run crashed the browser after its
  log was written (machine out of memory); run again, it finished clean.
- State dump of both builds: home spots, slots, porch lamps, bills, doors, signs, trees and house positions the same. Door lanes clear.
- Roofs: dropped on nine spots over the new roofs. Brick lands and stays, on none did he fall through. At every roof bill at least 11 of 16 directions are open to stand in.
- Night pictures of five houses. No page errors in any run.
- `patch.py` applies after main, island, cellar and country as they stood at 00:47 (text only, that combined page was not run in a browser).

**Not tested:** the finished page on a phone; climbing onto roofs by hand; backs of the houses; walking into each new prop; the combined build.

## Found, not changed
- The door prompt says "Knock: <invented name>'s house" and a stranger lives inside, so it contradicts every house here. Needs a decision.
- Small lettering (Todd's and Tony's signs aside) is for the front walk; from across the road the shapes do the work.

## Pictures
`shots/before_*` and `shots/after_*` are the same camera for 11 houses. The other houses have `after_*` plus a "before" from a slightly closer camera in
`shots/old_camera_before/`. `shots/night_*`: five at night.

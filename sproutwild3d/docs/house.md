# The cottage from inside

Design only. Nothing here is built or measured. Numbers marked (calc) are worked out, not tested. Lines marked (ours) are new and Will may kill them.
Will's words: go inside, build things you want, and work towards the computer desk. Sunkeep stays the main home. The house adds to it.

## 1. The idea in five lines
- USE at the cottage door. Half a second later you stand in a bare room with a mattress and a cardboard box. The box says COMPUTER.
- You fill the room with things you made or won. You place them the way you place buildings today.
- Most things do something, and most of what they do is stupid.
- People and buddies walk in while you are there. Marcus does not knock.
- The box in the corner is there from the first minute. The desk is what the whole room is working towards.

## 2. In and out
**In.** Label at the door: "Go in" (today: "Cottage: sleep"). Same spot, same reach (2.7 m). Bonded: he steps out of the bond first.
1. 0.00 s: the leaf swings (`G.things.door('cottage',1)` exists), Will takes one step, sound `door`.
2. 0.18 s: `G.ui.fade(1,.12)`. 3. 0.30 s: he is moved, light and picture switch, two warm-up frames. 4. `fade(0,.2)`. Total .55 s. He may walk from the first bright frame.

**Out.** Walk into the doorway and keep pushing for .2 s. No button. Same .55 s backwards. He comes out on the step, facing away from the house, camera behind him.
**No loading.** The room is built when Will is within 14 m of the door, in slices of at most 3 ms a frame. If he runs and it is not ready, the rest is built under the black.
**No going in** while the cottage is on its scaffold, in a fight, or while a story, an ask or a Guardian's day has him. The label is simply not there.

**Where the room really is.** 46 m above the Great Lantern: middle (0, 60, -52), floor at y 60. Reasons:
- Region, weather, music and "at Sunkeep" all go by x and z, so they stay right by themselves.
- `interact.js` already ignores things more than 5 m above or below, so nothing in the yard can be used from inside.
- Nobody walks at (0,-52), so a yard walker can never land on this floor by mistake.
- To check first: every collider within 8 m of (0,-52) must have a `top` (home.js gives them one). One without a top would block Will at any height.

**The yard is not drawn.** The room and everybody in it are on camera layer 1. Inside, `G.camera.layers.set(1)`. three r170 filters meshes, shadows and lights by layer (read in its source), so the valley costs 0 calls.
Every light gets layer 0 and 1 for good. If not, the number of lights changes at the door and all shaders build again: a long stop on a phone.

**New mode `room`.** Story, fights, wild ones, tales, visits and asks all wait for mode `play`, so they keep quiet by themselves. The clock, walking, USE, the save timer and voices must be told that `room` is fine (part 13). While placing, the mode is `build`, as outside.
The yard keeps working while he is in: stores fill, sprouts carry, time passes. Bottie cannot land while he is in the house.

## 3. The camera
A doll's house. You look down into the room and turn it with the same drag as outside.

| | upright | sideways |
|---|---|---|
| distance at level 1, 2, 3 | 7.6 / 8.6 / 9.2 m | 6.6 / 7.4 / 8.2 m |
| looking down, at rest | .82 rad (47°) | .62 rad (36°) |
| looking down, limits | .60 to 1.20 | .40 to 1.10 |
| width you see at the middle (calc) | 4.7 / 5.3 / 5.7 m of 6 / 8 / 10 | the whole room |

- The camera follows a point between Will and the middle of the room: 65 % Will, 35 % middle. So walls stay in the picture and it swims less.
- Walls never push the camera. A wall between camera and room sinks to a sill .18 m high in .15 s, with everything that hangs on it. It comes up again when you turn. No see-through walls.
- Round the room: one dark plane, 60 × 60 m, .3 m under the floor, `#241a2c` by day, `#120e1c` at night. It also hides what is 46 m below. Same colour for the empty background.
- You arrive looking north with the door behind you. From then on the angle you leave is the angle you come back to.
- Will walks 3.0 m/s and runs 4.4. On the glass inside: stick, USE, JUMP, CALL, BUILD, pause. No THROW, DODGE, SNEAK, BOND, moves, sprout counter, compass or goal.

## 4. The room, empty and grown

| cottage level | inside (w × d × h) | needs | cost | looks |
|---|---|---|---|---|
| 1 | 6 × 5 × 2.6 m | as today | 8 wood, as today | bare boards with gaps, clay walls with a crack, one crooked beam, three windows, two bent nails. It leaks in one place |
| 2 | 8 × 6 × 2.8 m | Sunkeep level 2 | 20 wood, 12 stone, 6 fiber | straight boards, skirting, five windows, two beams, a real door handle. No leak |
| 3 | 10 × 7 × 3.2 m | Sunkeep level 4 | 30 wood, 20 stone, 6 ingots | a raised step (.25 m) along the whole back wall, 2 m deep, a big round window over it, painted beams |

- Bigger inside than outside. That is Will's doing. Erin, first time at level 3: "It's bigger inside." Will: "Works on my machine." (ours, on his words)
- Hands build a level like any other building: a scaffold, sprouts, 6 to 12 s. Outside the cottage grows within its 7 × 6.4 m plot: level 2 a porch roof and a second chimney pot, level 3 a round attic window and a crooked weathercock. At most 1,500 triangles each.
- When the room grows, everything within .3 m of a wall moves out with that wall. Nothing is ever lost or put away by it.
- **The leak** (level 1, rain only): one drip, one pot, always the same spot by the west wall. A sprout sits under it with its mouth open. Nobody has to empty anything.

**In the empty room, free:** a straw mattress on the floor for two, one pillow with a pawprint (the old line about the beds lives on here). One wooden crate. The pot. And THE BOX.
**THE BOX:** .7 × .6 × .6 m, tape, a wet corner, in Will's writing: COMPUTER. THIS SIDE UP. It is upside down. USE: he shakes it, it rattles. "That's the expensive part." (ours)

**First time in** (once, 6 s, he keeps the stick): Erin stands in the middle. Erin: "It's empty." Will: "It's minimalist." Erin: "It's a barn with a pillow." (ours) She hands him the first thing to place: a frame with nothing in it. That is the whole lesson in placing.

## 5. Placing with thumbs
The BUILD way, taken over as it is: ghost, green or red, walk to move it, the same three buttons, the same colours and sounds. New are only the walls and picking up.

| | touch | keys | pad |
|---|---|---|---|
| open the list | BUILD (same button, same place) | B | pause menu, BUILD |
| move it | walk | WASD | stick |
| turn it | TURN | Q | SWAP |
| put it down | PLACE (big button) | E or click | USE |
| stop, or put it back where it was | STOP | C | SNEAK |
| pick up a thing that stands there | hold USE .45 s, a ring fills | hold E | hold USE |
| put it away | PUT AWAY (small, over STOP, only for things you own) | X | CALL |

- The ghost is 1.4 m in front of Will, on a grid of .25 m, and is held inside the room. So it slides along a wall when he walks at the wall. Will himself walks through furniture while he places, never through walls. No corner is out of reach.
- Closer than .4 m to a wall it snaps to it, back to the wall.
- Wall things take the wall nearest to the ghost, in steps of .25 m. TURN changes the height: 1.35 m or 1.95 m.
- Rugs lie under everything and stop nobody. On the raised step of level 3 a thing stands either up or down, never half: the ghost jumps to one side.
- On a thing in the room a short USE acts when the thumb lifts, so that holding can mean picking up. Doors and people still act at once.
- **Three rules, each with a line.** On something: "Something is already here" (exists). In front of the door (1.2 × 1.0 m): "The door has to open." (ours) If a thing could then no longer be reached: "Then nobody gets to the BED." (ours, with the name). The last one is a flood fill on the .25 m grid: 480 to 1,120 cells, only when the ghost changes cell.
- Pay when you put it down, as with buildings. Moving, turning and putting away are free, always, for good. What is put away waits in the list under YOURS. Nothing is sold, nothing is lost, nobody gets anything back for it.
- **It arrives:** two sprouts of the squad run in with it over their heads and drop it on the ghost. 1.5 s, and he can go on meanwhile. No sprouts: it just lands with a thud. First thing to drop if time is short.

**The list** is the BUILD page, with three heads: FOR THE HOUSE, YOURS (put away), WALLS AND FLOOR. At the top one card: the next step of the desk and what it still needs. Under it "The cottage: level 2" with its cost. Things you have not earned show as a dark shape and one line about the deed. Two columns from 700 px wide, one below. A tile is at least 56 px high.

## 6. Things for the house
Sizes are width × depth in metres. W = hangs on a wall. "Deed" = cannot be bought, only earned. Triangles are the most it may cost. Every quoted line is ours unless it says otherwise.

### Every day
| # | thing | how | size, tris | looks like | USE |
|---|---|---|---|---|---|
| 1 | MATTRESS | free | 1.6 × 2, 200 | straw, two dents, a pawprint | Sleep until morning, exactly as today |
| 2 | THE BIG BED | 12 wood, 8 fiber | 1.8 × 2.1, 700 | carved posts, patched quilt | Sleep. JUMP on it: you bounce, 1.5 times as high. At the fifth bounce in a row a slat breaks: "That was a feature, not a bug." It is whole again next morning. Replaces the mattress |
| 3 | TABLE, TWO CHAIRS | 8 wood | 1.6 × 1.8, 500 | one leg short, a folded note under it (IOU 1 LEG. -- Marcus) | Sit. Eats one berry, heals like a berry |
| 4 | THE COUCH | 10 wood, 8 fiber | 2.2 × .9, 600 | orange corduroy, a sag in the middle | Sit. One time in six it farts. Will: "It was the couch." It was not always the couch. Three buddies fit |
| 5 | STOVE AND KETTLE | 10 stone, 2 ingots | .9 × .7, 550 | black iron, blue kettle (the model exists) | Kettle on, 5 s, it whistles. **Whoever is in the yard comes in for tea**, two at most. Tea heals him and the party |
| 6 | FIREPLACE | 16 stone | 1.9 × .6, 700, back to a wall | river stones, a shelf over it | Lights or puts out. At night everybody ends up in front of it |
| 7 | MUSHROOM LAMP | 2 wood, 2 fiber | .4 × .4, 160 | red cap, warm light under it. Up to four | On, off |
| 8 | CUCKOO CLOCK, W | 3 wood, 1 ingot | .5, 300 | shows the real hour of the game | "Wait until": morning, dusk, night, as at a lit post. On the hour a small wooden sprout pops out and forgets why |
| 9 | WHITEBOARD, W | 3 wood, 1 stone | 1.2, 120 | Will's to-do list | Shows what the desk needs next. Under it BUGS: "1. Sprouts in the kettle. 2. Everything else." A new bug from a bag of twelve every morning |
| 10 | THE MAP, W | 2 wood, 4 fiber | 1.1, 150 | a pin for every lit post, a thread to where parties are out | Opens the map |

### For the buddies, and Louie
| # | thing | how | size, tris | looks like | USE |
|---|---|---|---|---|---|
| 11 | LOUIE'S BASKET | 3 wood, 5 fiber | .8 × .6, 250 | wicker, a chewed rim, LOUIE on it | Pet him. By day he sleeps in it. By night he sleeps in the bed and Will gets 20 cm |
| 12 | BIG CUSHION | 10 fiber, 10 petals | 1.7 round, 200 | round, button in the middle | Pat it: the nearest buddy inside flops down on it |
| 13 | SPROUT DRAWERS | 8 wood, 4 fiber | 1.1 × .5, 450 | six drawers in the six sprout colours, socks for blankets | Pull one: somebody is asleep in there. Pull LUCKY's: two are |
| 14 | SCRATCHING LOG | 5 wood | .5 × .5, 180 | a stump standing up, shredded | A CLIMB buddy goes up it and falls off. A SMASH buddy fights it and loses |
| 15 | RUG | 6 fiber | 2.5 × 1.8, 60 | woven, four patterns, TURN steps through them before it turns | Nothing. Once an evening Louie drags his arse across the whole length of it, looking you in the eye |
| 16 | FISHBOWL | 2 ore, 2 stone | .6 × .4, 300 | a round glass, pebbles | A DEW lives in it now, with a straw. Tap the glass: it taps back |

### Rude or silly
| # | thing | how | size, tris | looks like | USE |
|---|---|---|---|---|---|
| 17 | THE THINKING CHAIR | 8 stone, 1 ingot | .6 × .8, 350 | a toilet. In the living room. No door. "Flow Pros" on the tank | He sits, thinks, flushes. The pipe goes out through the wall. Erin, if she is home: "WHERE does that pipe go, Marcus?" |
| 18 | RIG TABLE | 1 ingot, 15 petals, after the cottage party | .6 × .6, 250 | Marcus's spare rig on a tree stump | Will coughs up a lung (the pose exists), the picture goes soft and gold for 6 s, and Marcus is in the doorway. He could smell it. From anywhere |
| 19 | A CANDLE | 4 berries | .2 × .2, 60 | fat, pink, dripping, lit | Blow it out, light it. Will: "Do not tell the lamplighter." |
| 20 | SAFE PARSLEY | 2 berries, 1 wood | .4 × .4, 250 | a pot with a sign: THE ONLY CLEAN PARSLEY IN THE VALLEY | Eat a leaf. Next morning there is a small yellow puddle beside it and the sign has a question mark |
| 21 | FOUR-STRING GUITAR | 5 wood, 4 fiber | .5 × .4, 280 | two strings gone | He plays (the pose exists). The buddies get up one after another and leave the room. The last one closes the door |
| 22 | MIRROR, W | 2 ingots, 2 wood | .7, 90 | his own portrait on shiny blue, from `G.ui.photos` | Four poses in turn: flex, dab, smell own armpit, regret |
| 23 | CURTAINS, W | 4 fiber, all windows at once | 0, 160 | yellow checks | Close, open. One evening in five Corbin is outside with his lips on the glass. "Can I get a kiss?" (his, word for word). The print stays until morning |

### Things that remember
| # | thing | how | size, tris | looks like | USE |
|---|---|---|---|---|---|
| 24 | PICTURE FRAME, W | the first from Erin, then 1 wood, 3 petals | .5, 40 | up to 12, all of them one draw | Choose a buddy or somebody you have met. The picture keeps how it looked THAT day: hang the baby one next to the grown one. The plate has its name and the day |
| 25 | WEDDING BOOK | deed: hear how the three were called. Then 4 wood, 20 petals | .7 × .7, 350 | a fat book on a small round table, too many ribbons | Will and Erin's plans, one page each time. A new page after each Sigil. See below |
| 26 | GUARDIANS' SHELF, W | deed: the first Sigil. Then 4 stone | 1.4, 600 | four places, empty until lit: a bit of STONESQUIRE's wall, PYTHORN's shed skin, a flower that grew on BLOOMBOAR, one gold hair of AURICORN | The one you touch glows in its colour, and a small sound of its own |
| 27 | FAVORS SHELF, W | deed: the first favor done | 1.6, 900 | one thing for each of the ten: a flat stone, a sprig, a pie tin, a berry stain, one tooth, a red toy car, a candle end, a cold tap, a small cushion, a sign: SOLD | He picks one up. One line from whoever it was |
| 28 | LOUIE'S MUSEUM | deed: 4 of his caches dug up | 1.2 × .5, 500 | a glass box with labels. One more thing for every 4 caches, five in all | "Exhibit A: stick." "Exhibit B: better stick." |
| 29 | A PIECE OF BOTTIE | deed: hit him three times in one visit | .5 × .5, 300 | a chrome shin, used as a coat stand | It says one of his lines you have already heard. The chrome never really died |
| 30 | RECORD PLAYER | 6 wood, 3 ingots | .6 × .5, 450 | a horn made from a big flower | Next record. **Records are the game's own tunes, and you own the ones of places you have been to.** Buddies bob on the beat. A sprout rides round on it until it is sick |

### Not made, they turn up
| # | thing | how | what |
|---|---|---|---|
| 31 | MARCUS'S CHAIR | his first visit | A folding chair with a cup holder. You can move it. If you put it away it is back next morning, a little closer to the food |
| 32 | DEREK'S SPARE TYRE | when the cold tub is done | 1.0 round, a glass plate on it, a coffee table. Derek: "I need that back." He never takes it |

### Wedding book, first pages (all ours)
1. "Best man: Marcus. Crossed out. Written in again. It is Marcus's handwriting." 2. "Flowers: yes. Parsley: NO." 3. "Cake: the baker. Ask him not to spit in it. Ask him twice." 4. "Corbin asks if he may kiss the bride. Or the groom. Or the cake." 5. "Rings: Louie carries them. New rings: see page 6."
Page 6 is empty. That is where the date goes, and it stays Will's to write.

**What it all costs together:** one of each is 75 wood, 41 stone, 55 fiber, 10 ingots, 48 petals (added up from the tables). The two cottage levels add 50 wood, 32 stone, 6 fiber, 6 ingots. The desk comes on top. That is a few evenings of what Sunkeep makes anyway, never one long wait. No second currency.

## 7. Walls and floor
Bought once, yours for ever, changed as often as you like. The room changes at once behind the open list.
- **Floors:** bare boards (free) · scrubbed boards 6 wood · river pebbles 12 stone · woven mats 10 fiber · black and white tiles 14 stone, 1 ingot · moss (4 fiber, 10 petals; sprouts lie down on it).
- **Walls:** cracked clay (free) · whitewash 4 stone · planks 10 wood · teal stripes 8 petals · little sprouts in rows 15 petals · dark green with gold leaves 25 petals · blueprint 6 petals (white lines on blue, full of Will's corrections) · Marcus's half-finished paint job: 2 berries. One wall and a bit. "Bro, it dries lighter."
- All of it is vertex colours and cut-in shapes, no picture files. One wall style at most 500 triangles for all four walls.

## 8. The computer desk: what the house promises it
Others design what it does. The house gives it a place and a way there. Proposal for the steps, so that every visit shows progress:

| step | you see | needs (numbers: whoever owns the desk) |
|---|---|---|
| 0 | THE BOX, wet and upside down | nothing, there from the first minute |
| 1 | THE DESK: a door on two trestles, the box open on top | cottage level 2, wood |
| 2 | THE MACHINE: cream case, fat screen, one key missing, a sprout inside where the fan was | ingots, ore |
| 3 | POWER: a little wheel on the side, a ZIP runs in it because it wants to | ZIP has to be with you |
| 4 | THE FIBER: a cable plaited from plant fiber, along the skirting, through the wall to the Great Lantern | fiber, the biggest pile in the house |
| 5 | ON: the screen lights the room. "Shipped it." Then it crashes. Then it works | |

- **Room for it:** 2.4 × 1.1 m, 2,500 triangles, 4 calls at most. It must stand with its back to a wall. The whiteboard hangs over it for free from step 1. It can be moved like anything else, also when it is on.
- The cable finds its own way: along the skirting from the desk to the door side, drawn again when the desk moves. 300 triangles.
- `G.house.view('desk')` gives a camera place 1.5 m in front of the screen, upright 1.9 m. The wall behind the camera is down by then, so nothing stands in the way.
- Buddies who go through the screen line up beside the desk. The house keeps 1.2 × 1.6 m clear in front of it.
- From step 5 there is a small light on the screen when somebody is back, or when Bottie is at it. It can be seen through the cottage window from the yard, at night too. No message.

## 9. Who comes in
At most three people and three buddies at once, plus Louie and up to three sprouts of the squad. The rest of the squad waits at the step. Whoever is in here is not in the yard at the same time.

| who | when | does |
|---|---|---|
| ERIN | 22.5 to 6 in bed (that is her day already), in rain, in the first hour after a new big thing | sits, tends the parsley, leafs in the book, looks at the toilet and then at you. New thing: one line each, once |
| LOUIE | always, he pushes past you in the door | basket, rug, bed, begs at the stove |
| BUDDIES | whoever walks with you comes in. From 18 on two from the yard as well, another two each evening, so everybody who lives at home gets a turn | couch, cushion, log, fire. They get your spot when you get up |
| too tall for the door (1.9 m and up; the door is 2.05) | evenings | looks in through a window. Breath on the glass |
| SPROUTS | with you | drawers, turntable, leak, a chain to the shelf with the berries |
| MARCUS | uninvited: after 25 s inside, one visit in three, once a day, only if he is at Sunkeep that day. Always for tea or the rig | no knock. Goes to the stove, looks into the pot, sits, puts his boots on the table. "Bro. Nice couch. I've had worse." Leaves after 40 s, or falls asleep and is there in the morning |
| RANGER | the mornings he has tea at Sunkeep | straightens one frame, one step back: "Straight." (his line) |
| DEREK | with Marcus, one time in four | stands in front of the tyre |
| CORBIN | the window, see curtains | |

- King Bibi never comes and says nothing. Bottie never comes in either. He belongs on the screen.
- Nobody stands in the doorway or sits where Will has to walk. Lean on them and they step aside, as in town.
- **Useful for the many:** buddies who spend the evening inside learn that night at barn speed. Small, true, and shown by a small book over their heads as they fall asleep.
- Words come through `G.voice.over`, never a box. One line every 20 s at most.

**A few lines (ours).** Erin to the toilet: "You put it HERE." Will: "Open plan." · Erin to the couch: "Three buddies and I get the floor." · Marcus to the bed: "You guys sleep in the same bed? Before the WEDDING?" · Marcus to the whiteboard: "Bro, what's number two?" Will: "Everything." · Erin to frame twelve: "Is there one of ME?" (only if there is none; then she hangs one up herself by morning).

## 10. The window, night and rain
**The real yard.** Behind each frame, 1.2 m back, hangs a picture 3.2 × 2.4 m of the real yard, taken from the real cottage window. Because it hangs further back it shifts as you walk, like a real view.
- One target, 512 × 512, four squares of 256 (the back wall's two windows share one). Taken while the screen is black at the door. After that one square at a time, every 20 s, only while nobody is placing and Will stands still.
- Such a frame draws the yard once at 256 × 256: about as much geometry as a normal frame outside, almost no pixels. On a phone that struggles (`G.q.low`): only at the door.
- So you see the Lantern, what you built, who works, and at night your own lit windows across the yard.
- **The catch:** the yard sorts out what to draw by `G.camera` and by where Will is. So for that one frame `G.camera` itself has to stand in the window, `home`, `town`, `world` and `flora` get an `update(0)`, and the shadow light looks at the yard (`sky.js` takes a point to look at instead of the player's). A second camera alone would show a yard full of holes.
- If that is too heavy or too fiddly: one picture for each window while it is black at the door, and no more. It still looks right for the few minutes he is inside.

**Light.** One key light, high from the south-west corner of the room, fixed there so shadows stay put when you turn the view. It is not the real sun, but has the colour of the hour. Its shadow box shrinks from 38 m to 7 m, so shadows are crisp at the same cost. Walls cast none. By day each window lays a warm patch on the floor, turned and stretched by the real sun: four quads, one draw.
**Night (20 to 5.5).** The room goes blue. Fire, stove, lamps and screen are the light: the nearest three or four are real lights as everywhere in the game, the rest are glow. Lamps you leave on are on tomorrow. From 22 everybody inside who is not a person is asleep.
**Rain.** Streaks on the glass (24 small quads, one draw), rain sound through a wall (the outside bus at .35, everything over 900 Hz taken off), the leak at level 1, more people indoors, Louie steaming by the stove. Snow never reaches Sunkeep.
**Sound.** Steps `step_wood`, on rugs softer. Home music at .6. A record replaces it and is also heard faintly in the yard for the rest of the day.
**From outside:** the windows are lit when lamps are on inside, and smoke comes from the chimney only if the stove or the fire burns (today it goes by the clock; without either it stays so).

## 11. Saved
```
save.d.house = {v:1,
 own:{couch:1,lamp:3},              how many you have, put away ones included
 put:[['couch',4,-6,2],...],        thing, x, z in quarter metres from the middle, quarter turns
 wall:[['frame','n',3,1,['CUYAPUP','Beans',12]],...],   which wall, place, high or low, what is in it
 look:{floor:'mats',wall:'teal',floors:{},walls:{}},
 on:{lamp0:1,stove:0,record:'meadow',curtains:1}, desk:0, chair:day, seen:{first:1}, cam:[yaw,pitch]}
```
- The level is `lv` of the cottage in `builds`, which exists. About 25 bytes a thing, 60 things = 1.5 kB (calc).
- Missing = fresh. An old save with a cottage gets the bare level 1 room, the mattress, the box and Erin's frame. Unknown names are kept and not drawn.
- **Watch out:** saved inside, `pos` would be (0,-52), under the Great Lantern. `house.js` listens to `saving` after `player.js` and writes the doorstep instead. Loading always starts at the step.
- Taking the cottage down keeps everything in `save.d.house`. It moves from the door to the list ("Take the cottage down", last line, asks as today). It keeps its level when it goes up again.

## 12. Weight

| in the fullest room (level 3) | triangles | calls |
|---|---|---|
| floor, dark plane, light patches, rain | 700 | 4 |
| four walls with what hangs on them | 3,500 | 4 |
| all furniture, one merged mesh; glowing parts; moving parts (instanced) | 14,000 | 4 |
| desk and cable | 2,800 | 4 |
| window pictures, photographs | 150 | 2 |
| Will, three people, Louie, with ink | 24,000 | 10 |
| three buddies, three sprouts | 16,000 | 9 |
| **drawn** | **61,000** | **37** |
| shadows on top | about 45,000 | about 20 |
All calc. **Limit: 110,000 triangles and 65 calls.** A third of the yard. The phone rests in here.
- Merging again after putting a thing down: under 4 ms, during the thud. Nothing is allocated per frame. All house code under .4 ms a frame.
- Furniture geometry is made once per kind, when it is first seen in the list or the room, one a frame.
- At most 40 things standing and 24 hanging. "That's a lot of furniture, bro." (ours)

## 13. Files
New, all ours:

| file | holds |
|---|---|
| `src/home/house.js` | in, out, mode, layers, state, save, use of things, the API below |
| `src/home/house-room.js` | the three shells, sinking walls, floors and walls, windows, yard pictures, light, rain |
| `src/home/house-things.js` | the table above as data: `{id,n,cost,when,size,wall,use,d}` |
| `src/home/house-models-a.js`, `house-models-b.js` | the models, made with `Bag` from `home-kit.js` |
| `src/home/house-place.js` | ghost, grid, walls, flood fill, pick up, put away |
| `src/home/house-guests.js` | who, when, where they sit |
| `src/home/house-lines.js` | every line, with an id, so Will can strike one |
| `src/ui/ui-house.js` | the list, the photo choice |
| `tests/house.mjs` | see 14 |

`Bag` and `Place` from `home-kit.js` can be reused, but no lamp pools: `Place` lays them on the land, 46 m below.

Small changes elsewhere, one owner each:

| file | change |
|---|---|
| `main.js` | make and update `house` after `visits`; the save timer also runs in `room` |
| `core/interact.js` | also in `room`; an entry may have `hold` (what .45 s does) |
| `play/input.js` | walking also in `room` |
| `play/player.js` | may walk in `room`; `P.put(x,y,z,yaw)`: teleport to a given height (today it always lands on the ground); speed limit inside |
| `play/player-camera.js` | the numbers of part 3, no wall checks, focus kept inside |
| `play/sprouts.js` | inside, the squad waits at the step; three bodies are lent |
| `world/sky.js`, `sky-glow.js` | the clock runs; key light, shadow box, no cloud shadows, background colour; a point to look at for the yard picture; lights and halos on both layers |
| `world/fx.js`, `world/audio.js` | effects on both layers; the rain filter |
| `home/home.js`, `home-models.js` | USE = go in; levels 2 and 3; sleep asked for from the bed; take down from the list |
| `home/life.js`, `life-voice.js` | `lend(id)` and `giveBack(id)` for a body; voices in `room`; no chatter from the yard |
| `ui/ui-hud.js`, `ui.js`, `ui-menu.js` | which buttons show; pause in `room`; BUILD opens the house list inside; PLACE instead of BUILD on the big button |

**For the other designers:** `G.house.in` · `lv` · `size` · `enter()` · `leave()` · `has(id)` · `spot(id)` · `front(id)` · `view(id)` · `add(id)` gives a thing for a deed · `register(id,{make,use,update,states})` for the desk · events `house{in}`, `housePut{id}`, `houseUse{id}`.

## 14. Order, tests, and what falls first
1. Room, door, camera, light, bed, save (playable alone). 2. Placing, list, things 1 to 10. 3. Desk steps 0 and 1, so the way is there. 4. Things 11 to 32 in two lots. 5. Guests. 6. Yard pictures, rain, walls and floors.

**Tests:** 200 times in and out with the yard full: same number of meshes, shaders and lights, never over .7 s. In and out at night, in rain, with a bond, with a full squad. Save and load inside. Three old saves. Every thing placed on every side, room levels 1 to 3, by a random walker: he always reaches the door. Pictures at 390×844, 844×390 and 320×568, four camera sides, noon and night. Triangles and calls against part 12.
**By hand on a phone:** is .25 m fine enough for a thumb, does the ring on USE feel right, does the turning room make anybody sick.

**Drops first, in this order:** sprouts carrying things in · curtains with Corbin · fishbowl · museum · yard pictures refreshed after the door (one picture is enough) · four of the wall styles.
**Does not drop:** the box, the door in half a second, free moving, Marcus.

## 15. For Will
1. Is the box marked COMPUTER, upside down in the corner from day one, how you see it?
2. May the toilet stand in the living room for good?
3. The wedding book: what is on page 6 is yours. Leave it empty for now?
4. The soul lamp stays in the yard, untouched. It could stand on a sill in here one day. Only if you say so.

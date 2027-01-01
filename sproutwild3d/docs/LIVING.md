# Living valley: the plan for round four

Written Dec 31 2026 from the four digests in `scratchpad/life/`, `voices.md`, LORE.md, CONTRACT.md, GUARDIANS.md, `original-2d/` and the code.
LORE.md wins over this page. Will's words behind it: "use the document to give the game more life and it's missing people", "make the world more
alive and lived in my universe". He wants to SEE life, not read it. The game is a rude comedy for adults that looks like a kids' game.

Positions marked * were tested by script in this copy: dry, nothing solid, gentle ground (seats are inside solid things, so they are set, not walked to). Everything else is a proposal the builder checks.
Frame: +x east, +z south, yaw 0 faces +z. One game hour is about 39 s by day, 28 s by night, so 1 hour of strolling (1.6 m/s) is about 60 m.

## A. The feeling

1. **First twenty minutes:** Erin is on her knees in the dirt, Marcus is asleep in his chair at nine in the morning, and somebody in a green cap is lying in the Meadow grass writing about you.
2. **You are not the reason they move.** People walk somewhere, sit down, argue, eat, go in and shut the door, and carry on whether you look or not.
3. **You hear them before you meet them:** one rude line over a head as you run past. No box, no button, gone in three seconds.
4. **After ten hours** Lantern Town has a supper table in the square, eight lamps lit by hand, hats on your sprouts and a man who still has not been kissed.
5. **Nothing is announced.** No message ever says "new moment". If you missed it, it happened anyway.

## B. People

### Rules for everybody
- A person is always in one of three states: AT a place doing something with their hands, WALKING there, or GONE IN (hidden, their window lit). Never standing with empty hands for more than 20 s.
- **Never move anyone the player can see**, except by walking. Unseen, they may be put where they belong. After `waited`, `slept`, `loaded`, `newgame`: put everyone in place at once, nobody walks.
- **The story comes first.** Pins, always obeyed: ERIN at (9,-34) while it is `wake` only (the opening camera frames her there). After that she and Marcus are free, so the first morning already looks lived in; when the story gives Marcus a line in his sleep he lifts the cap, says it, and drops it again; ELDER at (-188,78), all day and night, while it is `town`; BIBI at his throne while it is `king`; everybody in the ending list while it is `end`. Nobody is claimed by a scene or moment while pinned to a step that has `talk{ID}`.
- You can talk to anyone who is not GONE IN, also while they walk: they stop, turn, talk, and go on. Seated people turn their head and shoulders, not their seat.
- **Today `T.walkTo` only moves people who are drawn.** Tested: beyond 92 m from the camera, or hidden, they do not move and the promise never ends. So nothing may wait for a `walkTo` of somebody unseen; `G.life.send` settles unseen people by the clock.
- **The farm stand works without her.** USE at (9.4,-36.4) with Erin more than 12 m away gives the same burger and tonic with a munch and a heart, and no talk box: she is not there to say it. If you already ate today, an empty plate and nothing.
- A place that turns out to be blocked (the player built there) is swapped for the nearest free point within 3 m; if there is none, that act is skipped.
- Rain (`G.sky.wet` over .35) sends everybody to their rain place at a run within 4 s, except the one who stays out on purpose (noted below). They go back when it is under .15.
- When a Guardian is lit hardly anybody is near enough to see it (Corbin and Derek are over 110 m off), so nobody reacts. The one exception is AURICORN, 42 m from the throne: the King steps forward and takes the bow for it.

### B1. The people who are already here

**ERIN** (Sunkeep, with Will; the cottage once it stands)
| hour | where | doing |
|---|---|---|
| 6 to 7.5 | (9,-34)* then (15.2,-48.4) | two mugs. Carries one to sleeping Marcus, puts it down, looks at him, picks it up again, drinks both |
| 7.5 to 11.5 | beds: (15.3,-37.4)* (20.6,-41.2)* (20.6,-36.6) | kneels and weeds, stands and waters, 40 s each |
| 11.5 to 14 | (9,-34)*, facing west | serves at the stand (the USE spot at (9.4,-36.4) stays free) |
| 14 to 17 | (5.6,-38.6) and (-5.6,-32.6), the avenue beds | plants. Each new day adds one flower to a small bed, up to ten |
| 17 to 18.6 | (8.3,-29.6)* | sits in the grass by the closed moonblooms. They open in a wave at 18:00, watched or not |
| 18.6 to 22.5 | fire seat (9.9,-24.4)*, facing the fire | mug, feet out |
| 22.5 to 6 | walks in at the cottage door. No cottage: asleep beside the fire at (9.2,-26) | |
Rain: stands in it for ten seconds with her face up, then under her own awning. Visits: Marcus every morning; the supper in town (B4).

**MARCUS** (Sunkeep, his corner at (16.4,-50.6); six dogs)
| hour | where | doing |
|---|---|---|
| to 9 | his orange chair, seat at (16.75,-49.9)* | asleep, cap over his face, dogs in a heap at (11,-56)* |
| 9 | (23.2,-40.9)*, the far end of Erin's bed | back to you, one hand on his hip, head back, 8 s. This is the parsley. Within 4 m: "Bro. I'm watering." |
| 9.2 to 12 | (15.2,-49.2) | hits a pipe. It is not the right pipe |
| 12 to 13.5 | (7.2,-35.6)* | eats a burger standing at Erin's stand, clear of the USE spot |
| 13.5 to 17 | 3 m from the nearest building site or worker, else (7.3,-33)* | arms crossed, one foot tapping, points at people who are working |
| 17 to 18.6 | the dog walk (D3) | |
| 18.6 to 23.5 | fire seat (9.9,-19.6)*, dogs at (9.6,-16.2)* | leans over and talks to Erin |
From quest `stone` on, every EVEN day he goes to Derek instead: leaves by the east gate at 9:30, is at the van from 11 (put there unseen) at (263.4,64), "supervises", sits on the step beside Derek from 18.5, sleeps in the van, is back at Sunkeep at 9:30 the next day. So the two friends finally meet, and Sunkeep has one person fewer to draw. Rain: under the stand's awning, complaining.

**LOUIE** Unchanged beside Will. New: his route, seen only while Will is at Sunkeep and Louie has nothing to sniff out: gate (0,2), stand (hopeful sit, 8 s), flower bed (eats one, looks up with a petal on his nose), bowl by the fire (it stands at (15.4,-23.5), he stops short of it), his patch of sun at (3,-24). At night he sleeps on his side by the fire, legs running, one sprout asleep on top. Once a day after a scratch: two laps of the Lantern flat out through the sprouts, then asleep.

**THE ELDER** (Lantern Town, house at (-184.6,71.8))
| hour | where | doing |
|---|---|---|
| 6.5 to 9 | porch rocking chair, seat at (-182.7,76), porch floor +.2, seat height .55 above it | rocks, sips |
| 9 to 12 | (-188,78)* | counts the lanterns with the cane: point, nod, next. Loses count, starts again |
| 12 to 14 | the rocking chair | asleep |
| 14 to 17 | fountain bench (-191.5,96.7), seat .56, facing the fountain | tells Pip a story with both arms |
| 17 to 19.5 | (-188,78)* | watches the lamps come on, chin up |
| 19.5 to 21.5 | supper, or the porch | |
| 21.5 to 6.5 | in | |
Rain: the porch, which is one metre away and always was.

**PIP** (stall at (-178,89.6); the little orange house, whose window drawing is Pip's)
| hour | where | doing |
|---|---|---|
| 6.5 to 14 and 15.5 to 20 | behind the counter at (-178,90)*, **standing on a crate, lifted .45 m** | sells, waves, plays with the jars |
| 14 to 15.5 | the ground in front of the Elder's bench (-189.6,98.4)* | listens, mouth open |
| 20 to 21 | (-188.2,95.4)* | draws you in chalk on the paving (drawings wash off in the rain) |
| 21 to 6.5 | in | |
**The shop never shuts.** Pip sells wherever you find Pip. When Pip is not at the stall the counter itself answers USE and opens the same buy and sell list, under a sign (C, Pip). Rain: under the stall roof.

**THE RANGER** (the lodge at (-210.6,97.4); the only person on the long empty roads). Placeholder: habits, no story.
Walks a four-day round, 1.6 m/s, about 7 hours of walking a day. Where he is on the road is worked out from the clock, so he is really there whenever you come by.
| day of the round | road | night |
|---|---|---|
| 1 | lodge door (-206.4,97.4)*, town bridge, Shore road to (-318,-28), an hour's rest on a rock, back | lodge |
| 2 | main street, Meadow road to (-8,75), south to (4,120), Hollow road | camp by the Hollow road at (118,145)* (clear the one tree; keep it within 3 m, PYTHORN passes 16 m away) |
| 3 | back to (4,120), north to Sunkeep, tea at the stand 11 to 12, out by the east gate | camp at (67,-32)* |
| 4 | through Sunkeep, Meadow, home | lodge |
At each Lantern post on the way he stops, straightens the post (it was straight), steps back, nods. Camp = bedroll, small fire, kettle: there only on that night. On days 1 and 4, 17 to 18.5: splits logs at (-212.4,105.6)*, stump at (-213.6,106.2)*. At his old spot (-200,96)* from 6.5 to 7 each lodge morning. Rain: hat down, walks on. He is the one who stays out.

**CORBIN** (id KISS; Squire's Woods, stump and crooked sign at (13.2,214.2)). Label "Corbin", never "Kiss".
- 7 to 19 at (10,215)*. Anyone who comes within 9 m, you, the Ranger, the gym goer, a calm buddy, gets him: he walks over to 1.8 m, holds out the rose, asks, waits 2.5 s, the rose droops, he walks back. You: at most once every 90 s, never while you fight, sneak or aim. With nobody about he asks the sign.
- 19 to 22 on his stump, smelling the rose. 22 to 7 asleep sitting against the signpost, puckered.
- Never leaves the woods except for supper after the ending, where he asks the whole table in order. Rain: stands in it. It is romantic.

**DEREK** (the Hollow to Wastes road, (262,62)*). **The truck becomes the Flow Pros VAN, still broken down, and he lives in it** (LORE.md).
The van stands exactly where the truck stood (266.6,61.2, yaw 2.62). Its open side door faces the road; the two seats on its sill are at (264.9,61.6) and (264.5,62.4), height .55, facing yaw -2.09.
| hour | where | doing |
|---|---|---|
| 5.5 to 6.5 | (262,62)* | stretches, kicks a tyre |
| 6.5 to 9 | the lake at (234,112)*, facing west; goes and comes by the road and the bridge | fishes with a length of pipe |
| 9 to 12 | the bonnet, about (268.3,58.3), facing back at the van | top half inside the engine |
| 12 to 13 | the sill | sandwich |
| 13 to 17 | (262,62)*, on odd days flat on his back half under the van, boots out; slides out when you come near | |
| 17 to 18.5 | from the second Sigil on: the grill beside the van | |
| 18.5 to 2 | the sill, with Marcus on even days | the fog (D7) |
| 2 to 5.5 | in the van, light on | |
Rain: in the doorway.

**The van has good days and bad days** (LORE.md; `src/home/life-van.js`, the interface `G.van` is written at its top; `tests/r7-van.mjs`). From the step `stone` on, not during the King, Bottie or the end:
- Even days are good. It leaves at 7.7 h with Derek at the wheel and backs into its old place at about 15.5 to 16.7 h. By turns: along the Wastes road to Sunkeep's east gate, where Marcus gets in, and the lake; or with Marcus from the start to the lay-by on the Hollow road, the town, and the lake. At every stop they get out and do something. Awning, grill, chairs and porch stay behind, with an oil stain and a sign.
- Every third even day it only gets so far and stands there, bonnet up, until the next morning; Derek and Marcus spend the day and the night at it, as they would at home. If the cold tub is built it goes to the lake and home instead.
- Odd days it is dead at its old place, as in the table above.
- USE behind it when it is dead: "Push". Ten metres, then it dies and rolls back, or it runs, does a lap and is home. Nothing is won or lost. A push that worked counts for that day (`save.d.life.van {day,ok}`).
- The van goes by the clock when nobody looks, and really drives when somebody does. Will in the road: it stops and honks. Everybody else steps aside.

**MAMA AND RUBY** (Dewmist Shore, picnic at (-331.6,-17.4)). Her white **Yukon** is parked on the sand at (-337.5,-22.5)*.
| hour | Mama | Ruby |
|---|---|---|
| 4 to 6 | walks the beach (-336,-5)* to (-340,-24)*, rocking | in the carrier, wide awake |
| 6 to 10 | (-330,-15)*, mug | carrier |
| 10 to 12 | picks up shells round (-333,-12.6)* | on foot, three times wider and faster than anybody, throws the red toy car, wants it back |
| 12 to 14.5 | asleep sitting up under the parasol, one hand out to stop Ruby | carrier, asleep |
| 14.5 to 18 | (-330,-15)* | on foot |
| 18 to 20 | loads the Yukon, unloads the Yukon | carrier |
| 20 to 4 | in the Yukon; one inside light. USE on the car: "Knock" | asleep |
Ruby on foot stays within 14 m of Mama and never goes in water. Rain: Ruby goes in the car; **Mama stays out with her eyes shut and her arms open.** Twice in the round of supper days she drives to town (put there unseen).

**KING BIBI** (throne at (178,-262)). At court day and night until the dome is down. No new words. Adjusts the crown, taps the chart with the marker, waves off a question nobody asked. 21 to 23: practises a speech to **three empty folding chairs** round (181,-260.2)*, not on evenings AURICORN is out (one of its hills is (185,-261)). After the dome is down: D12.

**THE GUARDS** (since Dec 31: GVIR is Ben Gvir, GUARD is the King's Servant; GUARD2 is gone). While the gates are shut both stand outside the east gate, one on each side of the road, day and night. Gates open: the King's Servant is at the gate from 6 to 20 and behind the throne at night; Ben Gvir stays. Dome down: Ben Gvir still guards the gate from 8 to 18, then sits in the court; the Servant sits there all day. Ben Gvir shouts at the gate through a megaphone every half minute or so, three times, louder each time (life-guards.js); the Servant falls asleep on his feet, wide awake the second you are within 9 m. Every second supper after the ending (day a multiple of 8) King Bibi and both men come (ROYAL in life-days.js). Once a day at the gate, and once in the evening at the court or the table, they remember the big day (MEMORIES), nobody says anything, and a sprout walks past.

**BOTTIE** nothing new this round.

### B2. The new ones (nine, each with a reason)

| id, label | home | why they are here | seen from 30 m |
|---|---|---|---|
| SCOUT "Scout" | a small tent with papers pegged on a string at (19,157)*, south Meadow, 20 m off the road | writes everything down, because the valley forgot who lit the Lantern. Placeholder: they/them, no story | a green cap and a red notebook flat in the grass, legs crossed in the air |
| THORN "Old Thornback" | asleep at (58,136)*, by the Meadow lake bridge | very old, very warm, very asleep. A neighbour, **never** a fifth Guardian: no light bar, no compass mark | a red hill with moss and a nest that is breathing |
| RUBY | with Mama | trouble | a very small yellow thing at full speed |
| BAKER "the baker" | THE BAKER'S HOUSE (-173.4,73.2) | feeds the street, hates everyone in it | white hat, tray, smoke before dawn |
| LAMPER "the lamplighter" | THE LAMPLIGHTER'S HOUSE (-203.8,116) | never stopped believing; the only one who works nights | long pole over the shoulder, lights coming on behind |
| HATS "the sprout lover" | THE SPROUT LOVER'S HOUSE (-163.4,108.6) | knits hats for sprouts. That is the whole thing | a cardigan, a hoop of wool, tiny hats on the washing line |
| GYM "the gym goer" | THE GYM GOER'S HOUSE (-162.2,73.6) | came second once and has been running since | shorts, headband, always jogging |
| SAV "Sav" | sells THE CORNER HOUSE (-158,94.6) | a normal guy. Selling property in a town everybody fled | navy coat, earbuds, a FOR SALE sign taller than Pip |
| GASGUY "Gas Guy" | wherever the view is best, in a folding chair | reviews the valley. Hates it. Never leaves | a red cap and folded arms in front of something beautiful |

**Their windows.** In `HOUSES` the baker's house wakes with the 1st Sigil and the lamplighter's and Pip's little orange one with the 4th, but these three are home from the start: set their `tier` to 0, and the tall thin house to 4, so the street still has one more to light each time. (`things`)

The slippers on the stairs, the big kitchen and the tall thin house stay jokes without bodies (B4, D). Nobody else is added this round: no KP, Nexx, Points, crow, River.

**SCOUT** appears once quest `bond` is done. Day: lies 14 to 18 m from something worth finding, writes, lifts the head, writes: first a running gathering (`G.finds.gathering`), else by day number one of (14.5,151)*, 16 m from Thornback on the road side, the Shore post, the Wastes post (never while BLOOMBOAR is out, its run passes there), in sight of a sprout patch you have not opened. Finding Scout means something is near; nothing says so. Dusk to 22: at the tent, reading the notes aloud to nobody. Night: in the tent, a torch moving behind the cloth. Stands up and backs away if a fight starts within 20 m. Rain: holds the notebook under the coat, gets wet.
**THORNBACK** never moves. Opens one eye at 9 m, both when you stand on him, watches the road at night. Your sprouts slide off his back when you stand still (D6). Something nests on him from the first Sigil.
**THE BAKER** 4.5 to 6: window lit, chimney thick. 6 to 7: three trips with trays from the door (-173.4,77)* to a table at (-169.2,77.7)*. 7 to 12 and 15 to 17.5: behind it at (-169.2,76.7)*, kneading, slapping hands away. 12 to 13: carries a tray round the square. 13 to 15: asleep on the doorstep, flour everywhere. 17.5 to 18.5: a pie on the table steams and Louie, if he is in town, sits in front of it and shakes. Then supper or in. Rain: drags the tray under the eaves.
**THE LAMPLIGHTER** 6 to 7.6: puts the lamps out, last to first. 12 to 16: asleep on the bench at (-179.8,106.4), cap over face. 16 to 17.4: trims the wick at (-201.2,113.8)*. 17.4 to 20: D1. 20 to 23: bench or supper. Then in. Rain: does the round in a hood and swears at each lamp.
**THE SPROUT LOVER** comes out with the first Sigil (before that: hats on the line, curtain moving). 8 to 9.5: pegs tiny hats on the line at (-163.2,103.6)*. 10 to 13: knits on the step (-166.8,109.9)*. 13 to 17: at (-169.4,110.6)*. If you pass within 4 m with sprouts and no hats on them, kneels and puts a hat on up to three. They wear them until next morning. No reward, no button.
**THE GYM GOER** before the second Sigil is only ever seen far from home, running the Shore road between (-232,38) and (-318,-28), 7 to 10 and 16 to 19, and does not stop. Second Sigil: moves back in. 6.5 to 9: town, arch, Meadow post, Sunkeep's south gate and back at 4.2 m/s. 9 to 12: press-ups at (-165,87.5)*, counting wrong. 12 to 13.5: watches the baker's table and does not take one. 17 to 19.5: Shore road and back. Run beside him and he races you. He always comes second, also against a sprout.
**SAV** beams down from the sky with the second Sigil and every time he appears (LORE.md; the beam is `G.moments.beam`); until then the sign stands alone at (-163.3,97.6)*. 9 to 12 at (-164.4,96.6)*: straightens the sign, opens the door, shows the inside to nobody. 12 to 13: water, bench (-192.1,106.5). 13 to 16: paints the door, waters one pot. 18 to 21.5: plays guitar on that bench. Rain: runs with the sign over his head. Third Sigil: SOLD is painted across it. Fourth: a second FOR SALE sign at the same house.
**GAS GUY** from quest `stone`. One place a day, all day and most of the night (blanket, still awake), only in lands you have visited: (84,103)* looking at the Meadow lake; the bench (-180.6,96.7) in the square; (-371,-68)* facing the sea stacks; (1,247)* facing the castle; (12,40)* facing your home; (301,22)* facing the mesa. After you talk to him he holds up two fingers for as long as it takes. Thumb down when you glide past. Rain: puts up two fingers at the sky.

### B3. What stays when you have helped (seen, never told)

| after | town | road, shore, home |
|---|---|---|
| start | Elder, Pip, Ranger, baker, lamplighter. He lights 4 lamps of 8 | Derek has a crate for a step |
| 1st Sigil | the sprout lover comes out; fountain runs; first supper; 5th and 6th lamp | awning on the van. A TIDEBUD puts a shell at Mama's feet each morning; the pile grows to 30 |
| 2nd | gym goer home, Sav out, 8 lamps | grill and a second chair at the van. A crooked FLOW PROS sign at Sunkeep; nobody ever fixes it |
| 3rd | SOLD; the slippers are one floor lower: a light goes down the tall house's windows at night | porch boards and a rail. Guests come to supper: Derek, Marcus, Mama and Ruby |
| 4th | the tall house lit, so now all ten; the supper table stays out for good | doormat |
| dome down | the King walks the main street every third day | Ben Gvir still guards the gate |
| ending | supper every fourth evening with everyone, Corbin and Gas Guy too. The tall house's door stands open and two slippers sit on the step. No owner | |

### B4. Supper in the square
"A long table, set for twelve. The chairs are waiting." It comes true. The evening after each Sigil, and as above afterwards. Table 6.2 x 1.1 m at (-186,109.4)*, long side east to west, twelve chairs. Out from 16.5 (put there unseen; if you are watching, the baker and the lamplighter carry it out in four trips), away by 6. People sit from 19 to 21.5, eat, lean over, laugh, one falls asleep. On a phone eight are seated at most (guests first, then neighbours by turns; the others eat on their own step). An empty chair is left at the west end: USE "Sit down". Will sits, the camera eases back to show the table, any move ends it. Heals nothing, gives nothing.

### B5. The ending

(Built differently: three rows with everybody you met, see `src/home/life-ending.js` and CONTRACT.md.)
While the quest is `end`, before you get home: everyone you have ever talked to, at most eight of ERIN MARCUS ELDER PIP RANGER MAMA RUBY DEREK SCOUT CORBIN BAKER in that order, stands on the paving south of the Great Lantern in an arc 10.5 m from (0,-52), angles from south ±.35 ±.7 ±1.05 ±1.4 (nudge off the flower beds at (±9.6,-45.2)), facing it, backs to the ending's camera at (14,y+7,-28). The middle is left for Will. Home crew shows at most 4 then. They cheer on the burst of light and stay until you have been away.

## C. Words

**How they are said.** Three ways, and no fourth:
- **BOX**: today's talk box, only when the player presses Talk. One or two short lines.
- **OVER**: a small bubble over the head, 2.4 to 3.2 s, one on screen at a time, **at least 12 s of quiet between any two** (a PAIR counts as one), only within 9 m, nobody twice in 45 s, never during a fight, a scene, a talk, a first meeting or a Guardian event. Every line of a person is used before any comes back.
- **PAIR**: two people within 5 m of each other and you within 14 m, both turn, one line each. Beyond 9 m you see them talk and hear the mumble, without words.
Sentence case on screen for lines that shout in the source. Source tags: 2D = `original-2d/`, SP = Sprouts, SO = See One Send One, RB = roster bible, OC = Outdoor Cat (short sayings only; nothing that names its creek, park, cat or plot), MD = master document, 3D = already in `src`. **NEW** = written for this plan.
Everything in a TALK list that comes from the 2D game stays exactly as it is.

**ERIN** BOX: her seven 2D lines and the 2D night line stay. OVER:
- "There he is." SO · "The soil is warm today." SP · "Louie ate a daisy again." SP · "Nice and steady." RB · "Go water yourself." RB
- morning, with the mugs: "I made two coffees. One's for you. The other one's also for me." SO
- to three flowers: "Good morning. You look great. You look great. You... we'll talk later." SO
- rain: "The garden's so happy. Listen to it." SO
- "Somebody pissed on the parsley. It was Louie or Marcus, and Louie looked sorry." NEW
- "We had a seating chart, Will. Marcus was next to the toilets. It was perfect." NEW
- "I'm not bossy. I'm right, loudly." NEW

**MARCUS** BOX: his nine 2D lines stay, plus first in the list: "Bro. I got an idea. Never mind. It was bad." OC. OVER:
- "Bro, perfect timing." SO · "Bro. I've got a guy. The guy is me." RB · "Next idea: a hot tub. Heated by Embers. Don't tell Erin yet." SP · "Long day, bro." SP (evening)
- at a pipe: "Who did this plumbing? A J did this plumbing." SO
- rain: "Bro. It's wet. Everything's wet. The dogs are VERY wet." SO
- after midnight: "Bro, it's late. Why are you awake. ...Why am I awake." SO
- watching somebody else carry something: "I push SPIRITUALLY, bro." SO
- caught at the parsley: "Bro. I'm watering." NEW
- dog walk: "Six dogs, bro. One bag. Do the math." NEW · "No lying down. It's a WALK. It's in the name." NEW
- at the van: "Derek's got a mattress and a view. That's Malibu, bro." NEW

**DEREK** BOX, 2D with truck changed to van: ["Yo! The Flow Pros van died. Again.", "Wild buddies chased me off the road. Your sprouts calm them down? Wild."] then "Tell Marcus the van is, uh, fine." OVER:
- "Yep." RB · "I drive the van." RB · "Parked it in one try." RB · "...Hey." SO · "The van is fine. Probably." SP · "Marcus owes me for gas." MD · "That is not up to code. None of this is." SP
- patting the van: "She does this. She just needs to know she's loved." SO
- rain: "...Van's got a good roof. Told you." SO
- fishing: "Caught a boot. It's my boot." NEW
- first time you come near the open door: "Don't use the bucket. ...Don't look at the bucket." NEW
- once there is a porch, BOX: "First thing I ever built that's meant to stay where it is." SO

**THE ELDER** BOX: three 2D lines stay, plus "When I was your size this was all dark." RB. The four lines of the `town` step stay. NOW lines, ours, replaced:
- one Sigil, was "The fountain is running. I had forgotten the sound of it." Now: "The fountain's running again. Wonderful. Now I have to piss all day." NEW
- four Sigils, was "Look at the street. Look at it! ..." Now: "Brightest street in the valley. Now I can see how ugly it is." NEW
- OVER: "Speak up." RB · "My hip." RB · "Sit down, little one." RB · counting: "Forty-one. Forty-two. ...Some little shit moved one." NEW · to Pip: "And the dragon said: I am not a dragon, I am your uncle." NEW

**PIP** BOX: three 2D lines stay, shop lines stay. OVER: "I am drawing you! You have six legs in it. You look great." OC · "The Elder says I can't say ass until I'm taller. ...Ass." NEW · "Buy something or stop breathing on it." NEW
Sign on the empty counter: "HONESTY BOX. I counted the berries. TWICE. -- Pip" NEW

**THE RANGER** BOX: "No battles at my lodge, ..." and "My buddies grew up in this meadow." stay; ours "The meadow is patient. So am I." goes, "Old stones hum at night." RB comes. NOW after the first Sigil, was "The castle is calm. I heard it from here. Well done, keeper." Now: "The castle shut up. First night I've slept since spring." NEW. OVER:
- "Roads are quiet." RB · "Stay on the path." RB · "Hm." RB · "Rounds. Somebody has to. Foxes don't check themselves." SO (dusk)
- "Morning. Did a loop. Saw an owl. Owl saw me. We agreed not to talk about it." SO (morning only)
- rain: "Good rain. The woods needed it." SO · at a post he has just straightened: "Straight." NEW · "That's bear shit. ...That is not bear shit." NEW

**CORBIN** BOX and OVER, for ever: "Can I get a kiss?" RB, and after a no "...Can I get a kiss?" RB. Nothing else.
*What he used to say.* The promise question goes to Pip and the Elder (first PAIR below), word for word. **Will should know this one:** they are his words in a new mouth, because Corbin may only ask for a kiss. **The hint about LEAF sprouts and thorns at the castle gate is dropped on purpose: it is false in 3D, the castle has no thorn gate** (`terrain-marks.js`, the gatehouse is open). What it was good for is still said: Marcus at the step `stone` ("Water and leaves wear stone down"), the notice board (Erin: "Stone hates water and leaves"), and every thorn gate itself ("A LEAF sprout or buddy could clear these").

**MAMA** BOX: her 2D lines stay. NOW, once the shells come: "They bring me shells again. Eleven today. One was a crab. It was in my bra." NEW. OVER:
- "Shhh. Nap time. Not you. Her." SO · "If you hear crying, it is me. Not her. Me." OC · "I need a nap. Not the kid. Me. I need the nap." SO · "Don't make me turn this Yukon around." RB
- you fight nearby: "Use your inside fists." RB · knocking on the Yukon: "Shhh. SHHH. She is sleeping." OC
- rain: "Leave me. This is my first shower since Tuesday." NEW · "She bit a crab. The crab is scared now." NEW
**RUBY** OVER only: "MINE!" SO · "NO NAP!" SO · otherwise a giggle (sound).

**KING BIBI** nothing changes, nothing new, no OVER. **THE GUARDS** BOX: 2D lines stay. GUARD at the gate while the gates are open and the dome still up: "He is right up the road. Do not say I let you through." 2D. NOW with the dome down, was "At ease, keeper. We are all at ease. It is very strange." Now: "At ease. Nobody's yelled at me all day. I took my pants off. It felt wrong." NEW

**SCOUT** BOX: "I'm writing this down. Somebody has to." MD · "Do NOT read page 12." OC · "Shh. Ladybug. ...Gone. That's all right. I got the spots. Seven." SP · "Derek said 'not up to code' eleven times. I counted. Noted." SP. OVER: "Science marches on!" OC · "Bugs love the dusk." SP · "A PEBBLIT pissed on me. I wrote down the angle." NEW · "Page nine is where they poop. Page ten is why." NEW
**OLD THORNBACK** OVER only (USE label "Say hello"): "...Oh. Hello, small one." MD (always first) · "...I am awake, you know. Go again." SP (sprouts sliding) · "The roots remember." RB · "...Ow." RB (you land on him) · night: "...The little ones are glowing tonight. That means they're happy. Or hungry." SO · "Something moved into my ass. It pays nothing. I don't mind." NEW
**THE BAKER** BOX: "It's berry. It's always berry. Everything here is fucking berry." NEW · "Dough is like people. Leave it alone and it's fine." NEW. OVER: "Get your nose off my glass." NEW · to Louie: "Can you read? It says NOT FOR LOUIE." NEW · supper: "Twelve chairs. Nine people I like." NEW
**THE LAMPLIGHTER** BOX: "Eight lamps. One ladder. No dental." NEW · while a lamp is still dark: "That one's out till its Guardian's lit. Don't look at me." NEW. OVER: "Everyone loves the light. Nobody buys the guy a drink." NEW · rain: "Light, you little bastard." NEW
**THE SPROUT LOVER** BOX: "I knit forty a week. I haven't been touched since spring." NEW. OVER: "Hold still. HOLD STILL. ...There. Now you're somebody." NEW (with the hat) · "Don't ask what the yarn is." NEW
**THE GYM GOER** BOX (you caught him resting): "Second place is first place with a better view." NEW. OVER: "On your left! ...Fine. On my left." NEW · at press-ups: "Ninety-eight. Ninety-nine. Four." NEW · after losing: "That sprout is on something." NEW
**SAV** BOX: "Cut the grass, paint the door, put a plant on the stair. It's not that deep." SO · "Long day. I sold a house to a guy who only asked about the mailbox." SO. OVER: "Hydrate." MD · "You good? For real?" SO · "Three bed, two bath, one curse. Price reduced." NEW · rain: "Listing sign! Listing sign is an umbrella! It's waterproof! It's a feature!" SO
**GAS GUY** BOX: "Two stars." RB, then by place, all NEW: lake "It's wet. That's the whole lake." · square "It pisses all day and they call it a fountain." · sea "Sand got in places. The places, one star." · castle "No roof. No bar. The ghost was rude." · your home "Smells like wet dog and good intentions." · mesa "Big rock. ...It's a nice rock. Two stars." OVER: "Would not recommend." RB · "Air is free." RB · sunset: "I reviewed the sunset yesterday. Too orange." OC

**PAIRS** (three or four a day is plenty; a pair does not repeat until all that could play have played)
1. PIP "Three thousand years ago this valley was promised to sprouts and buddies. Who keeps a promise that long?" 2D / ELDER "The light, I guess." 2D (Corbin's old words)
2. MARCUS "Erin. Erin. What if the garden was a business." / ERIN "It's a garden, Marcus." SO
3. RANGER "Saw a fox by your beds." / ERIN "Louie's going to be SO mad." SO (tea at the stand)
4. RANGER "Your dogs were in my woodpile." / MARCUS "They were inspecting it, bro. Free of charge." SO
5. PIP "Ranger! Can I come on patrol?" / RANGER "Mark your turns, kid." OC
6. MARCUS "Mama! Big idea." / MAMA "I have been up since four. No." SO (supper)
7. RANGER "Ma'am." / MAMA "Finally. Manners." SO · 8. MAMA "She is finally asleep." / ELDER "Then you sit too, dear." OC
9. MARCUS "Sav. Bro. Lazy river. Hear me out." / SAV "Hydrate, Marcus." SO · 10. SAV "You ever think about selling the cabin?" / RANGER "No." SO
11. SAV "You good? For real?" / MAMA "No. But thank you for asking. Nobody asks." SO · 12. GAS GUY "Your woods. One star. Something bit me." / RANGER "I know. I paid it." NEW
13. BAKER "You're late." / LAMPLIGHTER "It's dark. That's when I start." NEW
14. CORBIN "Can I get a kiss?" / MAMA "NOT near the baby, Corbin." OC · ELDER "On the cheek, you sweet boy." OC · GAS GUY "Two stars." OC · MARCUS "Bro. I'm flattered. I'm also taken. By debt." NEW · DEREK "Nope. ...Nice flower." NEW · GYM "I'm in training." NEW
15. MARCUS "It just needs a tap, bro." / DEREK "You hit it with a pipe Tuesday." NEW (at the van) · 16. BAKER "That's four." / GYM "Four is a warm-up." NEW

**Lines WE wrote elsewhere** (signs, caches, door looks, crew lines, story lines that are not 2D): rewritten by the `words` job as a before and after list, see job 4. Buttons, goals and how-to hints stay clear.

## D. Small moments nobody announces

Rules: D4 and D12 never at the same time, and none of these within 40 s of a fight, scene or talk. Nothing takes the camera or the controls. Nothing repeats two days running. No counter, no message, no reward.

| # | what you see | where | when, how often, how long | if you get in the way |
|---|---|---|---|---|
| 1 | **Lamps come on one by one.** The lamplighter lifts the pole, waits, light. At a lamp whose Sigil is missing: lifts it, nothing, pats the post, goes on | his round, job 1 | every dusk, 17.4 to about 20, 2.5 s a lamp. Far away or skipped: lamps follow the clock | he waits, looks at you, goes round |
| 2 | **Supper** | B4 | after each Sigil, 2.5 hours | they shift up; a fight in town ends it |
| 3 | **The dog walk.** Five dogs in a bunch, Marcus on six leads leaning backwards, a long gap, one slow dog | Sunkeep south gate, (0,14), (-2.6,48), (-3.4,64), (-7.4,76) and back | odd days, 17 to 18.6 | dogs flow round you, one sits on your foot |
| 4 | **The great escape.** A clank, six dogs flat out, nobody holding anything. Marcus after them if he is home. The slow one at a walk | south gate to the first bend and back, 25 s | about every 4th day, on even days 16 to 18 | they run through your sprouts, who fall over and get up |
| 5 | **The ring.** Buddies you calmed come in at dusk and sit on the paving facing the Great Lantern, a small one leaning on a big one, until dawn | 8.6 to 10 m from (0,-52), south half | every night from 20.5; 2 at first, one more per Sigil, up to 6 on a phone, **taken from the home crew's own number, not extra** | they look at you, shuffle, look back |
| 6 | **Sprouts being idiots.** Stand still 6 s: one tries on a leaf; three make a tower and fall; two chase a third; a queue forms behind LUCKY for nothing; near Thornback they slide off him; at a fire they sit in a row and the smallest drops off first; in rain EMBER steams, DEW dances, the rest hold leaves over their heads | anywhere safe | one game at a time, 6 to 14 s, 10 s between | you move: they scramble back, one always late |
| 7 | **The van fogs up.** Windows go white from inside, small clouds off the roof vent, an orange glow every 7 to 10 s, one cough, a hand wipes a hole and looks at you | the van | 19 to 24 every night Derek is on the sill or in | knock on the side: the glow goes out, silence, a giggle |
| 8 | **Marcus waters the parsley.** Nobody says anything. Erin, if she is weeding, looks up, looks at the sky, goes on | (23.2,-40.9)* | 9 sharp, every morning he is home, 8 s | he waves with the free hand |
| 9 | **Hats on the line**, blowing; when it rains the sprout lover runs out and saves the hats, not the shirts | (-163.2,103.6)* | mornings, and each rain | nothing |
| 10 | **Louie and the squirrel.** On the wall every morning. He barks. It does not care. He has never got it | Sunkeep wall by the south gate | the first time you are there after 6.5 each day, 15 s | it goes behind the wall and comes back out |
| 11 | **Birds go up** from grass, roofs and the road; gulls off the sand; a frog leaves with a plop; crabs step aside | everywhere | whenever something runs at them within 7 m | that is the point |
| 12 | **The King takes a walk.** Slow royal wave to nobody, GUARD three steps behind, Louie marching after them if he is near | town arch to the fountain and back | dome down, every third day, 12 to 13.5 | he stops, palm out, walks round you |
| 13 | **Doors and windows.** Somebody crosses a lit window; a light goes from room to room; the tall house's light starts down its stairs and gives up | town | nights, one house about every 40 s | nothing |
| 14 | **Chimneys keep hours.** Thick at 5 to 8 and 17 to 20, a thread otherwise, none over a house whose people are not back yet | town, cottage | daily | |
| 15 | **Fishing.** Derek with a pipe. Every third morning the line goes tight and he lands his own boot | (234,112)* | 6.5 to 9 | jump in and he packs up and looks at you |
| 16 | **Shells.** A calm TIDEBUD hops up to Mama, puts one down, hops off backwards | the picnic | mornings after the first Sigil, 10 s | it waits behind you |
| 17 | **Bugs.** The eight of Will's 2D game, no jar, nothing to collect: ladybug, woolly bear and mantis in grass, mayfly and hellgrammite at water, cicada on trunks, lightning bug and luna moth at night. Moths round lamps. Butterflies lift off a flower patch | by land, G limits | always a few | they get out of the way |
| 18 | **Will is asleep on his feet.** Stand still two minutes: his head drops, Louie lies down on his boot | anywhere safe | | any input |

## E. What comes across from Will's 2D game

All of it plays **without boxes**: speech over heads in the world, in order, 2.2 s or 14 letters a second whichever is longer, a tap on the words, or ACT when nothing else is in reach, skips to the next line, you keep control unless it says otherwise. If a fight or a talk begins it stops, and goes on from the same line when it is calm again. Narrator lines are a small caption at the bottom, same timing.
**Calm** (`G.life.calm() >= s`) = for s seconds: in play, no battle or Guardian, `G.guardians.event` empty, story not busy, no join, no first meeting, no talk, Will on the ground, not bonded, not gliding, swimming, frozen or dead, hour not being skipped.

**E1. The calling, at the first fire** (`sw-lore.js`, `sw-sunkeep.js`). From quest `home` on, the first evening (18 to 24) you are within 16 m of the fire, calm 3 s. Erin and Marcus are there (on an even day the tale brings Marcus home, unseen). MARCUS, over: "In here the Lantern keeps it off. Fire's warm, bro. The benches are free." Nothing more until you use "Sit a while" (the event `interact` with that label). Then the camera sits down with you, one slow shot of the three of them with the cracked Lantern behind:
caption "That night three people were called to Sunkeep. None of them knows why. Marcus left a Flow Pros job. Erin and Will left their wedding plans." · ERIN "You got here last, Will, so we will fill you in." · MARCUS "Whole sim glitched, bro. Lantern cracked, buddies went feral, the King hid in a dome."
About 12 s, any move ends it. Saved when it starts. Nothing here about Bottie wanting the light: the game already says those lines when he shows up after the first Sigil, and in 2D they also came after him. The seat's own small message ("You sit by the fire...") is held back that one time (`squad`: skip it while `G.tales.now`). Old saves get it at their next evening at home, whatever step they are on.

**E2. The cottage party** (`sw-scene.js`, Will's own design). The first `built` with k `cottage` and not an upgrade, calm 2 s after it, you within 30 m. Marcus has walked over while it went up and stands in front of the door with the rig on a crate. MARCUS "A ROOF! We built a HOUSE, bro. You know what this calls for." · torch 1.9 s, orange tip · he takes it, cloud 1.5 s · MARCUS "SEE ONE, SEND ONE, MY J!!!" · hands it over · Will takes it, bigger cloud, bends double · WILL "*cough* ...send one. *cough*" · LOUIE "(sneezes) Woof." · MARCUS "That's my guy. Dap me up. Waterpark is next, bro." · the dap. 16 s, controls stay on, the camera only nudges. Walk 14 m away and Marcus finishes alone. The story's own two Marcus lines come 10 s earlier, when the cottage is placed, and stay. Old saves that already have a cottage: counted as done, not played.

**E3. "That one's gone, keeper"** (`sw-open2.js` WWHY, `sw-v11.js` pacing). Armed by `lostBuddy` when quest is past `bond`, but not by the ones Bottie calls into his own fight (`wild.minion`). Plays out in the field, calm 6 s, not at Sunkeep and not inside an arena + 14 m. **Erin walks up**: put 14 to 20 m away behind the camera on ground she can cross, stops 2.2 m from Will, hands folded.
ERIN "That one's gone, keeper. The dark had it too deep." · "A buddy you can't show the light stays dark, and a dark buddy keeps the valley dark. Sometimes a battle is the only way to clear it." · "Nobody blames you for it. But catch them when you can. Showing the light is the real job."
She kneels and puts a flower where it stood. If there is no clear way to you, try again at the next calm. Walk off and she follows once, then says the rest from where she is. Old saves with `lost` above 0: waits for the next loss, never out of the blue. The small message "The light of X went out." stays.

**E4. King Bibi has an idea** (`sw-v10.js`). Straight after E3: Erin stays by the flower, you are free, calm 15 s and Erin within 25 m (else she walks to you first). A short cut-in, 6.5 s, any button skips it after 1 s, controls come back where they were:
0 to 1.0 s: the slanted yellow stripe, the King big, the word HASBARA · 1.0 to 4.4 s: his court, from the front; he scribbles on the marker chart, on it a drawing of Will with a ring round the head; captions, his own 2D words: "The little keeper is asking why." then "Give him an answer. Make it feel like his own." · 4.4 to 6.5 s: a pale blue beam leaves the dome, comes down out of the sky into Will's head, rings, a light bulb pops over him.
Back in play: WILL "...Huh." · WILL "What if their light isn't lost? What if somebody could keep it?" · ERIN "Where did that come from?" · WILL "My own head. Obviously." She looks at him, then at the sky, then goes home (walks out of sight). If the dome is already down the beam comes from the King wherever he is. Nobody ever explains it.

**E5. The soul lamp and J-lighting** (`sw-v10.js`). After E4, with a finished cottage and E2 done or counted as done: at Sunkeep, by day or evening, calm 25 s, he and Erin walk over (on an even day the tale brings Marcus home, unseen). n = `save.d.lost`.
caption "Unpacking in the new cottage, you find an old lamp at the bottom of your bag. It hums. Inside, one small light." (or "n small lights.") · WILL "Marcus. I had an idea. The buddies we lose: this lamp can keep their light. Their souls." · MARCUS "Bro. You're J-lighting again." · MARCUS "Making up a story and calling it yours. You're way too beholden to King Bibi." · WILL "It is MY idea." · ERIN "...It might still be a good one. Keep the lamp. Maybe one day we can show them the light after all." · caption "You got the SOUL LAMP. It keeps the light of every buddy you could not save."
From then on the lamp stands on a stone by the old founders' stone at (-16.9,-57.6)* (no-build ground, clear of the stone's own USE spot), with one small light in it for each lost buddy, up to 24 drawn. When another is lost, a small light rises from the spot and drifts to Will's bag. No words, no use, no reward: what it does later is Will's to decide.

**E6. Expeditions** (`sw-v10.js`). Opens when quest is past `home`. The wooden signpost that already stands inside the south gate at (4.4,1.2) gets four more crooked arrows, six in all. USE "Send sprouts": the ordinary choice list, one row per kind you have three of: "3 EMBER to the Ember Wastes". Six places and finds as in 2D: EMBER the Ember Wastes, 2 ore · PEB the Far Quarry, 3 stone · DEW the Long Lake, 4 berry · ZIP the Spark Hills, 3 fiber · LEAF the Deep Woods, 3 wood · LUCKY the Old Road, 15 petals. Always +1 heart. One party at a time, two with a BUDDY BARN. Two sprouts must stay with you. Nothing to send: Erin's or the sign's 2D sentence ("Keep a couple of sprouts with you.").
- **Leaving:** the three hop to the gate in single file, the first with a light held up, the others with tiny bundles, and walk down the road until they are out of sight.
- **Away:** 180 s of play. Neither sleeping nor waiting at a post counts: a night costs you nothing, so bed after bed would be free petals and hearts.
- **Back:** they come up the south road muddy, the find on their heads and something from there on them (ash, a pebble, a shell, a spark, moss, a petal). If you are not home they sit on the gate wall, legs swinging, until you are. They hand it over within 5 m of you: the find, the heart, a hop. No message.
- **The trim:** if your sprouts plus three are more than your squad holds, one stays out for good and two come home. Caption: "One stayed out there to carry the light on." 2D (there it is the game's own message, not Erin's). If there is still no room they go into the Lantern's soil, as trail prizes do. Nobody is ever deleted without that sentence.
- Saved: `save.d.exp=[{i,n,t}]`. Old saves have none, which is fine.

Order and gaps: at most one of E1 to E5 per 120 s of play, and none while the quest is `end` (people are pinned for the ending; it plays in `free`). E3 then E4 is the one chain. Saved in `save.d.life.t = {fire,dab,why,beam,lamp}`, 0 not yet, 1 started, 2 done or counted as done; 1 on load means play it again from the top (E1, E3, E5) or count it as done (E2, E4).

**Not now** (say so to Will, do not build): setting the Sigils into the steps, asks, house interiors, the bug jar, tool levels, Mama's keys.

## F. The world itself

From `scratchpad/surveys.txt` (near = second list, far = first list, number = rank). Read each finding's own text before starting. "Tested" means the surveyor tried exactly that.

**In, because they make places feel lived in**
| finding | do | file |
|---|---|---|
| near 14, doors never move | on "Look in" the leaf swings 35 degrees in .4 s, warm light behind it, shuts when the talk closes. One shared door mesh. Also used by people going in and out | home-kit.js, life-things.js |
| near 15, nothing people made moves | washing, hats, pennants, banners, strings sway in the wind like the grass, in the shader | home-kit.js |
| near 8, bare green carpets in town | let undergrowth (never trees) grow inside the town pad and, at half density, Sunkeep's west and north lawns; buildings already clear their ground: check. At most 6k triangles more in the square, and only after step one of `small`. Plus a worn path 1.2 m wide from the street to each of the ten doors | flora-plan.js; paths in town-models.js |
| near 9, strings across the camera | raise town strings 1.2 m, sag 1.1 to .6, and let them drop out within 2.5 m of the camera | town-models.js, home-kit.js |
| near 3, the road is a blank carpet | two wheel ruts (band .82 to .93, 20 percent darker, more contrast than the first try) and pebble flecks in the shader; pebbles from 2.9 m on the verge | terrain-ground.js, flora-plan.js |
| far 12, rain nobody notices | smaller, wider, closer rain on phones; snow with a pale blue second colour; a few splash rings near Will | sky-look.js, sky.js |

**In, because they are simply wrong and the fix is tested**
| finding | fix |
|---|---|
| far 1, slanted sea horizon | cut the outer sea into cells in `createWater`: x -1600,-1200,-950,-800,-690,-610,-560,-525,-500; z every 50 m inside ±500, 150 m outside; both side strips too. About 500 triangles |
| far 2, landmarks float in haze | far:.25 on GROUND, far:.3 on BACK, no more |
| near 1, sawn-off stumps and green tents | flora.js line 32: `vTh.x*max(smoothstep(.8,.98,vTh.y),uAll)` becomes `vTh.x`; keep the trunk of a tree within 1.2 m of Will |
| near 5, acid yellow lawns in town | TOWN's third tone '#d6cf68' to '#acd45e' |
| near 2, grey wall for a sky, upright | the ridge in `backdrop()`: 20+noise*150 to about 8+noise*62. Not the height.js half |
| far 8, no road under the dome | ROADC.GLOOM '#8a749c' to '#c0a4c8' |
| far 11, woven shadow on big rocks | sun.shadow.normalBias .14 on phones, .08 on computers |
| far 5, Bottie's tower like a bucket in snow | PADS add [-55,-389,17,34,88]. **Only after Louie's caches are frozen (job 3)**, then run tests/bosses.mjs |

**Out this round:** bridges (near 6, far 7), lava (far 3, 13: needs terrain.js), castle yard (near 10), roots over the camera in the Hollow (near 4, tested, needs terrain.js; tell the Guardian team, their PYTHORN event is played there), cliffs, snow, map edge.

## G. Limits

- **Frame:** 350k triangles and 180 draw calls in any view, phone settings, sideways, on a frame that redraws shadows. Measured in this copy with nobody added:

  | view, 844x390, phone | now | people and things this plan adds | without savings |
  |---|---|---|---|
  | **town square, looking north over the supper table** | **319k to 332k, 118 calls** (an earlier 249k was another angle) | 8 seated 74k as they are drawn today, 28k plain; sprouts 10k, buddy 7k, table and props 3k, grass 6k, small things 4k | **390k plain, 435k not: over** |
  | main street | 282k to 290k, 107 | 5 people 25k to 35k, the rest 20k | 345k |
  | **grown Sunkeep** | **414k, 171 calls** | dogs 6k, sprouts 4k, props 3k; Erin and Marcus were already there | **427k: over** |
  | Derek's van | 239k to 276k, 111 | Marcus 9k, grill and van 3k, a fight 35k | 325k |
  | Thornback, from 14 m | 252k, 102 | he himself 21k and 2 calls (measured standing there), Scout 9k, sprouts 10k | 292k |

  So two savings land before anybody adds a triangle there. `small` step one: the promise stones (13k) and bridges (6k) are single meshes as wide as the whole valley and are always drawn, and the Gloom's stone ring (9k) is drawn from 450 m away: split them by place and hide them beyond about 160 m (ring 300 m). Together with the town's own shadows that is about 40k, which puts eight at the table on 350k exactly, so eight is the most. The 28k holds in every view; the hiding was measured, the split was not built. `things` step one: the town throws 10k to 13k of shadow; lamps, benches, fences and strings stop casting on phones. `squad` step one: Sunkeep. If 350k cannot be reached, report the number; the square may never end over 350k (seat fewer people), Sunkeep never over 414k.
- **`plain`:** whoever sits at the supper, stands in the ending's arc or is beyond 10 m is drawn without the ink line and without a real shadow (a soft blob): 3.5k and 1 call each instead of 9.5k and 2.
- **People drawn at once:** at most 7 on a phone, 8 at a supper or the ending, 14 on a computer; only somebody more than 40 m off is ever left out, and if more would gather closer than that the timetable keeps one of them in the house. Nobody pops in or out near you. New bodies: at most 3,400 triangles without ink (SCOUT is 4,566 now: `looks` trims it). Dogs: all six in one draw call, 900 triangles each at most. Small animals: two draw calls, 8k triangles in view. Sprouts are free of draw calls: use them.
- **No new body in the first 6 s after loading and never two in one frame.** Bodies are sculpted ahead while a menu, talk, title or fade is up.
- **Time:** all of this together under 1.5 ms a frame on the test machine, nothing allocated per frame.
- **Nobody and nothing blocks:** no solid within 4.5 m of a road's middle, inside an arena + 14 m, 3 m round a nest, trail light, cache, promise stone, patch, post or gathering ring, or on a story spot. People are soft: if Will pushes for .4 s they step aside. In a fight within 15 m, people walk 20 m away or go in; nobody can be hit, thrown at, locked on to or used as cover.
- **BLOOMBOAR, PYTHORN and AURICORN walk their own paths** (`guardian-*.js` in the main tree). Keep camps off them: not 241,-74, 292,-53, 259,-248 or 185,-261.
- **No new pop-ups, messages, markers, map dots, quest lines, counters or menus.** The one list used is the ordinary choice at the signpost, asked for by the player.
- **Nothing gives loot for free.** Expeditions cost three sprouts for three minutes. Nothing else here pays.
- **Saves:** only new optional keys: `save.d.life`, `save.d.exp`. Missing = fresh. Every old save loads with everyone in place and no scene firing on load. Turning a save back to the old build must not break it.
- **Controls:** everything by touch, pad and keys through the existing `act`, `choice` and move inputs. Never two buttons at once.
- **Sound:** existing sounds first. New ones only: clang, cough, giggle, guitar, dogs, mumble. An unknown sound name must stay silent, so nobody waits for them. At most three voices at once.
- **Names and looks:** unnamed people are called by their job. Nobody from Mistake Bay (the still pictures in LORE.md 'The weird pictures' are the one exception), no David (Ben Gvir guards the gate, see LORE.md). No added lanterns beyond the lamps that stand there and Will's soul lamp.

## H. The jobs

### H0. Before anyone starts (coordinator, ten minutes)
1. Finish and commit the work already lying in this tree: `chars-people.js`, `chars.js`, `ui-art.js`, `thornback.js` (new Corbin, Mama, Derek, SCOUT, Thornback). SCOUT is in; RUBY on foot was not when this was written.
2. Create every new file below as a stub that exports the named function returning `{update(){}}`, and put the hook in town.js (H2, line c), so every job builds from the first minute and may land in any order. Names: life.js `createLife(G,T)`, life-voice.js `createVoice(G)`, life-things.js `createThings(G,T)`, life-pack.js `createPack(G)`, life-moments.js `createMoments(G)`, life-tales.js `createTales(G)`, world/small.js `createSmall(G)`, sprouts-out.js `createOut(G,S)`, sprouts-play.js `createGames(G,S)` (both made by sprouts.js); chars-town.js exports `TOWN` (id to body function), `MANNERS2`, `REST2`, all empty at first.
3. CONTRACT.md still says "Do not invent new named characters" and "No other studio games' lore". Add: LORE.md and LIVING.md are newer and win.

`createLife(G,T)` is called at the end of createTown and makes, in this order: `G.voice`, `G.things`, `G.pack`, `G.small`, `G.life` itself, `G.moments`, `G.tales`. Its update runs first in `T.update`, and calls the others, each in its own try. `G.ui` and `G.story` do not exist yet while these are created: read them when needed. Guard every call into another job (`G.things&&G.things.x`).

### H1. Shared names (exact)

```
G.life   calm() -> seconds everything has been quiet (E), 0 when it is not
         where(id) -> {x,z,key,act,in} | null          key: name of the place, in: gone in
         claim(id,by) -> bool   release(id,by)          by: 'tale'|'moment'. While claimed the timetable lets go. Released: walks back, or is placed if unseen
         send(id,to,{speed=1.6,act,item,face}) -> Promise<bool>   to: place key, [x,z] or [[x,z],...]. false: gave up, was taken over, or the clock jumped
         bring(id,{r=2.2,from=16}) -> Promise<bool>     put out of sight and walk up to Will
         seen(x,z,h=1.6) -> bool                        could the player see something appear here now (camera cone, 70 m)
         seat(key) -> person id | null                  who sits there: fireA (9.9,-24.4) fireB (16.5,-24.4) fireC (16.5,-19.6) fireD (9.9,-19.6), benchA..D, table0..11, sill0, sill1
         road(i|name) -> [[x,z],...]                    walking lines along ROADS and through town and Sunkeep (life-paths.js)
         jump(h)                                        tests: set the hour and put everyone in place
         D                                              save.d.life, made when missing: {v:1,said:{},t:{},mom:{},hats:0,shells:0,met:{}}
G.voice  over(id,text,{t,far=9}) -> bool                false: not now
         play([[id|'WILL'|'LOUIE'|'',text,{act,face,wait}],...],{need}) -> Promise<'done'|'cut'>     E's way of speaking. '' is the caption
         pass(id)                                       somebody walked by: picks an OVER line that fits hour, weather and act
         anchor(id,()=>Vector3)                         a speaker who is not in G.town.npcs (THORN, a dog)
         busy, stop()
G.things lamp(i,on)  lamps -> [{x,z,tier,on}] (the 8 street lamps, in the order of town-models.js)
         door(house,open)  window(house,mode)  table(on)  kitOf(name) -> {x,z,yaw}
         thorn (the Thornback object)  grow(who,n)      van, shells, soul lamp, sign, flower bed: n is how far along
         rig(on,{x,z})  camp(name,on)  chair(x,z,yaw)|null
G.pack   mode 'home'|'walk'|'escape'|'heap'; walk(path,leader); scare(pos)
G.small  spook(pos,r)  far -> what is out there (tests)
G.moments  now -> name|null; force(name) (tests); beam(id,x,z,{up=false,line}) -> Promise<bool>   light falls, the person floats down (or up and is gone)       G.tales  now, force(name)
G.sprouts  take(type,n) -> number really taken out of the squad (they walk off, not deleted)   games(on)   hat(sprout,on)
G.sprouts.out -> [{i,n,t}]   G.sprouts.send(i) -> '' or why not   G.home.crew.ring(n)
model    seat(h|null)  hold(name|null)  baby(on) (MAMA only)  play(<pose>)  plain(on) (no ink, no real shadow, a soft blob: see G)
npc      lift, far, hello, soft (may be talked to while walking), busy (by)      G.town.stall()  G.town.addNpc(id,label,x,z,yaw,charId)
events   lamp{i,on} · supper{on} · tale{id,step} · out{i,back} · arrive{id,key}
```
Poses, by exact name (job 3 makes them; until then `play` of an unknown name does nothing and returns 0): loops that hold until `play(null)`: `sip tend water knead serve sweep fish lean under chop polish knit write lie doze sleep rock carry leash guitar pushup count tired chart pee`. Once: `dab torch hatput straighten shrug salute stretch laugh kickit offer droop two thumbdown wipe`.
Things in hands: `mug mugs can tray crate rod pipe axe pole brush needles pie sandwich book guitar sign lead dumbbell torch rig marker bag toycar shell flower kettle`.

### H2. Small changes to files the other team is still working on
Each is the whole change allowed. Keep the lines short and separate so the merge is easy. Checked against the other tree on Dec 31: it has changed story.js, town.js, battle-boss.js, battle-buddy.js, guardian*.js, player.js, wild.js, ui-hud.js, ui-map.js, ui-notes.js, finds*.js, terrain.js and terrain-dome.js, and nothing else in `src`. `G.guardians` exists only there: always guard it. Not touched at all: main.js, story.js, ui-hud*.js, ui-map.js, ui-notes.js, finds*.js, terrain.js, terrain-dome.js, player.js, wild.js, guardian*.js, battle-*.js.

| file | who | exactly what |
|---|---|---|
| town.js | days | (a) label Kiss becomes Corbin; (b) `T.addNpc` beside `npc`, `T.stall=stall`; (c) one line after createLouie: `G.life=createLife(G,T)`, one at the top of `T.update`; (d) in the people loop: `n.far||92`, `n.to` also moves for people who are not drawn (or life moves them itself), `+(n.lift||0)`, no turning of the body while seated or busy, `n.hello` instead of the wave, soft push; (e) `when` lets you talk to a `soft` walker; (f) "Look in" calls `G.things.door`; (g) the farm stand without a box when Erin is away; (h) the USE on Pip's counter while Pip is elsewhere: `stall()`. **Not** the GUARD2 line, which the other tree has changed |
| terrain-water.js | small | the outer-sea quads in `createWater` |
| terrain-marks.js | small | step one of the budget only: stones, bridges (terrain-bridges.js) and the Gloom ring split by place and hidden by distance. The other team has not touched either file; `createDome` in it stays as it is |
| audio-sfx.js | tales | the six new sounds, added first |
| terrain-ground.js | small | two `far:` options, the TOWN tone, ROADC.GLOOM, the ridge numbers, the ruts in the 'rd' colour |
| story.js, ui-hud.js and others | coordinator, at the very end | text only, from `docs/JOKES.md` (job 4), by script, after both teams have landed |

### H3. The eight jobs
No file is in two jobs. Everybody: read LORE.md, this page and your parts of CONTRACT.md first; pictures at 844x390 and 390x844, phone settings; test alone with stubs; report what you did not check.

**1. `days` (G.life, the timetable).** Owns NEW `src/home/life.js`, `life-days.js` (tables only: places, hours, pins, rain places, who appears when), `life-paths.js`; `src/home/town.js` within H2.
Builds B: the director, walking along waypoints, seats, going in, rain, pins, claims, road walkers whose place comes from the clock, the ending's arc, people making room in fights, sculpting bodies ahead. Adds npcs SCOUT RUBY BAKER LAMPER HATS GYM SAV GASGUY. Corbin's asking lives here.
Tested walking lines (clear of solids): Erin to the fire (9,-34) (8.2,-28.4) (8,-24.4) (9.9,-24.4) · Marcus (14,-50) (14.6,-45.6) (12.9,-41) (8.4,-39.4) (8.2,-28.4) (8,-21.6) (9.9,-19.6) · to the east gate (8,-21.6) (2.2,-23) (2.2,-30) (8.4,-39.4) (12.9,-41) (14.6,-45.6) (12.4,-52) (13,-57.6) (27,-60.6) (37.5,-62) (52,-60) (62,-46) (67,-32) · lodge to the arch (-206.4,97.4) (-198,98.4) (-192,96) (-186.6,90) (-184,85.4) (-168,83.9) (-150,82.6) (-140.4,81.6) (-120,80) · Elder to his bench (-188,78) (-186.4,86) (-184.2,93) (-190,97.8) · Pip home (-184.6,95.6) (-191,99.5) (-190.5,105.5) (-190.6,111) (-190.8,119.2) · the King's walk (-141,82) (-160,83.4) (-178,84.8) (-185.4,90). Pip leaving the stall (-178,90) (-178.8,89.1) (-180.9,88.9) (-182.6,90) (-183.6,93.4) (-184.6,95.6) (-189.6,98.4) · **the lamplighter's round, about 170 m** (-201.2,113.8) (-201.4,108.6) (-199.8,106.2) (-197.6,104.8, lamp 4) (-194.6,105.6) (-193.4,109.6) (-190.6,111.3) (-186,112) (-178,110.6, lamp 5) (-175.4,109.4) (-174.6,103.4) (-169.8,101.6, lamp 7) (-168.2,96) (-164.6,89.4) (-155.5,86.8, lamp 1) (-145,79.6, lamp 0) (-155,83.4) (-167.2,81, lamp 2) (-181.2,81.4, lamp 3) (-190,84.6) (-197,87.9) (-201.6,92) (-202,95, lamp 6) (-200.6,99) (-201.4,108.6) home; lamp numbers are their order in town-models.js. On roads follow `ROADS` in height.js exactly: bridges are built along those lines. `world.free` says no on a bridge deck, but `walkTo` along those lines crossed all four bridges, both ways on three of them, dry and without getting stuck (tested). The Meadow post stands in the road at (-6,62): pass it on the east at x -3.
Tests `tests/next-days.mjs`: a whole game day at 1/30 s with nobody watching and one with the player in the square: every person ends each block within .6 m of the place or is in; nobody moves more than .5 m in a step while `seen`; no position in water or a solid; pins hold for each quest step; `waited`, `slept`, `loaded` put all in place in one frame; talk to a walker and he goes on; build a cottage on (8.3,-29.6) and Erin finds another spot; you can buy from Pip at 3 in the morning. Existing story, extras and voices tests still pass.
Pictures: town at 7, 12, 15, 18, 20, 23; Sunkeep at 7, 12, 19; a road with the Ranger; the ending.

**2. `looks` (bodies and faces).** Owns `src/actors/chars-people.js`, `chars-geo.js`, NEW `chars-town.js`, `src/ui/ui-art.js`.
Makes RUBY on foot (two heads high, yellow, pigtails, one shoe), BAKER (big, white hat, flour, forearms), LAMPER (thin, long coat, soot, cap), HATS (round, huge cardigan, needles in the bun), GYM (headband, shorts, very short shorts, moustache), SAV (short black hair, trimmed black beard, white earbuds, navy coat, sand trousers), GASGUY (red cap and shirt, grey ponytail, patch, scowl: the roster bible's look). Our style, not blocky; each told apart by outline alone at 30 m. 2,600 to 3,400 triangles each without ink. Exports `MANNERS2` and `REST2` from chars-town.js for chars.js to merge, and faces and names in `who` (labels BAKER, LAMPLIGHTER, SPROUT LOVER, GYM GOER). Pose joints exactly as in chars-rig so every pose fits every body.
Tests `tests/next-looks.mjs`: every id makes, plays every pose name, disposes; triangle table; no id falls back to WILL; talk faces differ. Pictures: a line-up in one row at 8 m and at 30 m, by day and night; the talk box of each.

**3. `hands` (poses, things in hands, dogs).** Owns `src/actors/chars.js`, `chars-rig.js`, `chars-dog.js`, NEW `chars-props.js`, NEW `src/home/life-pack.js`, `src/home/town-louie.js`.
FIRST, before anybody adds a solid: **freeze Louie's twenty caches** as a list in town-louie.js, in this order (old saves store the number): (-32.05,157.841) (54.891,150.32) (25.278,64.032) (-43.005,35.256) (-24.79,228.685) (80.646,284.537) (-11.927,299.464) (245.289,160.262) (156.154,174.972) (170.418,121.848) (351.074,-136.509) (320.856,18.702) (374.683,-90.462) (-311.12,-15.359) (-283.609,-46.584) (218.391,-222.294) (141.143,-239.37) (-24.642,-310.542) (-63.468,-281.683) (-204.031,130.107). Read out in this tree and, on the same day, in a copy of the other team's tree: identical.
Then all poses and things in H1, `seat(h)` (hips h metres up, feet down or dangling), `baby(on)`; the ink line off beyond 10 m instead of 14; no shadow for people beyond 20 m on phones. Dogs: one low body, six sizes and coats (near-black with a gold band, honey with blue, blue-grey with magenta, brown with green, tiny tan with pink, dark grey with yellow), one instanced draw, legs in the shader; modes home, walk, escape, heap. No names on screen. Louie's route, the zoomies, the night sleep.
Tests `tests/next-hands.mjs`: feet on the ground within 3 cm in every loop, no hand inside a body, mug in the hand and level; caches equal the list; dogs never in water, never inside Will; six dogs one draw call. Pictures: one sheet of all poses; the pack on the road from the side; the heap at night.

**4. `words` (everything said).** Owns NEW `src/home/life-voice.js`, NEW `src/home/life-lines.js`, `src/home/town-talk.js`, `src/ui/ui-talk.js`, `src/ui/ui-talk-face.js`, `src/ui/ui-menu.js` (the PEOPLE page only), NEW `docs/JOKES.md`, NEW `tools/jokes.mjs`.
G.voice, all of C, the pairs, the mumble by distance, new ids in the talk box. PEOPLE page: the new people, listed only once you have talked to them, one rude line each. **The rewrite Will asked for:** `scratchpad/life/newlines.txt` minus anything found in `original-2d/`, minus buttons, goals, hints and toasts that teach. Write `docs/JOKES.md` as a table: file, before, after, for Will to read. `tools/jokes.mjs` applies it by exact match, refuses a line that is not found once, and is run by the coordinator last. Louie's twenty cache notes and the ten door lines are in; the King's are not touched, 2D lines are not touched.
Tests `tests/next-words.mjs`: every line tagged with a source is in that source word for word (case aside); no line over 90 letters except quoted ones; bag never repeats early; nothing over a head during fight, scene, talk, meeting or Guardian event; bubbles inside the screen and off the thumbs at both shapes; King Bibi's list unchanged. Pictures: one over, one pair, one caption, each shape.

**5. `things` (homes, camps, what stays).** Owns `src/home/town-models.js`, `home-kit.js`, `home-models.js`, `src/actors/thornback.js`, NEW `src/home/life-things.js` and `life-things-*.js`.
The van in place of the truck with everything of B3, mattress, bucket, fog, and "Knock" on both the van and the Yukon; the Yukon; Thornback in the world with his colliders; Scout's tent; the Ranger's two camps and chopping place; the baker's table; Sav's signs; the supper table; three folding chairs; Gas Guy's chair; Marcus's crooked sign at (18.6,-48.4)*; moonblooms and Erin's small bed inside the no-build ground round her stand and beds; the founders' stone's soul lamp; the rig; four more arrows on the signpost at (4.4,1.2) (its USE belongs to `squad`); Pip's crate and counter sign (its USE belongs to `days`); hats on the line. Eight lamps lit singly: tiers 10 to 17 in the glow shader, on = lamp i, `G.things.lamp`. Doors, windows, chimney hours, swaying cloth, strings raised, door paths (F).
FIRST the town's shadow budget (G). Everything in few Places, at most 12 draw calls in all, none for a place out of view; new solids obey G and are added at start, never in play, except the table.
Tests `tests/next-things.mjs`: each lamp alone on and off; every new solid against the keep-clear lists; walk Will round and over Thornback; van in all five states; an old save with a building at Sunkeep loads without overlap. Triangles and calls before and after at the town square, Shore, van, Meadow bridge. Pictures of each, day and night.

**6. `squad` (sprouts, home buddies, expeditions, and Sunkeep's budget).** Owns `src/play/sprouts.js`, `sprouts-garden.js`, NEW `src/play/sprouts-out.js`, NEW `src/play/sprouts-play.js`, `src/home/home.js`, `home-crew.js`, `home-friends.js`.
FIRST the budget: buddies' real shadows only within 12 m of Will (a soft blob beyond), crew 6 instead of 8 on a phone while people sit at the fire, no ink beyond 10 m, what else it takes: from 414k toward 350k in the same view, before and after. Then E6 with its USE at the signpost, D5, D6, `take`, `hat`, and three sprouts that really live at Sunkeep once there is a cottage (six with a barn): one waters the beds, two carry crates from the stand to the Lantern, they nap at noon in the hay cart at (-15,-16.4). "Sit a while" is not offered on a seat somebody has (`G.life.seat`).
Tests `tests/next-squad.mjs`: no sprout lost in 200 random sends, returns, loads and full squads, except the one with its sentence; save in every phase; two parties with a barn; neither sleep nor waiting brings them home; games stop within .2 s of a move and never during aim, fight or sneak; triangles at grown Sunkeep on a shadow frame. Pictures: leaving, coming back, the ring at night, three games.

**7. `tales` (scenes and moments).** Owns NEW `src/home/life-tales.js`, `life-tales-beam.js`, `life-moments.js`, and `src/world/audio-sfx.js` for the new sounds, which land first.
E1 to E5 word for word, with old saves as written. D2 seating and mood, D4, D12, D16, D18. Uses claim, send, bring, G.voice.play, G.pack, G.things, G.fx.
Tests `tests/next-tales.mjs`: each tale by `force` and by its real trigger; a fight, a talk, a post, a sleep, a load and a bond started in the middle of every line; never two inside 120 s; an old save (lost 5, cottage up, late quest) loads silently, then gets E1 in the evening and E3 only after a new loss; skipping works by tap, pad and key. All five read against `original-2d/` by script. Pictures: every beat of E2 and E4, both shapes.

**8. `small` (small animals and the land's faults).** Owns NEW `src/world/small.js` and `small-*.js`, `src/world/flora.js`, `flora-plan.js`, `sky.js`, `sky-look.js`, `src/core/height.js` (the one PADS entry), and terrain-water.js, terrain-ground.js, terrain-marks.js and terrain-bridges.js within H2.
FIRST the far landmarks (G), with the picture from the square, the Meadow post and the Peak before and after. Then all of F marked in, one commit-sized step each with its before and after picture. D10, D11, D17: instanced, wings and legs in the shader, clearly tiny so nobody takes one for a buddy; the eight 2D bugs with their colours from `sw-bugs.js`. `G.small.spook` is called by runners and dogs.
Tests `tests/next-small.mjs`: draw calls and triangles; no animal inside a wall or under ground; flora nodes, wild spots and trails unmoved by the undergrowth change; the horizon level at (-420,230) and (-472,-20) and from the air at (-320,0); bosses test after the tower. Existing next-land and next-finds still pass.

### Landing order
H0, then the four step ones: `hands` (caches), `squad` (Sunkeep), `small` (far landmarks), `things` (town shadows). Then all at once. Merge: things, looks, hands, words, days, squad, small, tales. When the Guardian team has landed: merge into the main tree, run JOKES, run story early, mid and late, bosses, extras and every next-*.mjs, then play one game day in town, one at Sunkeep and one on the roads by eye on both shapes. The coordinator updates `README.md` and CONTRACT.md last.
If time runs short, keep: `days` with Erin, Marcus, Elder, Pip, Derek; Pip's crate; the van; words over heads; the lamplighter; E2, E3, E4, E5; the sea horizon and the stumps. Drop first: the gym goer, the King's walk, the Ranger's two camps.

### Only Will can judge
How it runs on his iPhone, whether the jokes land, and whether the valley is now too busy.

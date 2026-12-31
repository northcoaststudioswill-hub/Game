# Ten places to tell a friend about

Dec 31 2026. The world plan. LORE.md wins over this page. **Every name, sign, line and joke here is ours, a first pass, for Will to change.** The names of the places are only what they are.
Units: metres, +x east, +z south, yaw 0 looks south (+z). (calc) = a sum. "Stand-in" = plain boxes put into the running game to see size and sight lines; nothing here is modelled.

![where it is still just ground](world-empty.jpg)
![stand-ins, upright phone](world-places.jpg)

**The short of it.** The valley is pretty everywhere and says the same thing for long stretches: trees at even spacing on a lawn. What is missing is not more plants, it is things that DO something when you touch them.
The best find of the walk was free: **there is a perfect hill behind your own house.** 72 m long, 27 m down, hardly a tree on it, and it ends at the back gate of Sunkeep. We rode it in a washtub. Build that first.

---

# A. Where it is still just ground you cross

Measured in node on a 6 m grid: how far each dry spot is from anything you can see and remember (landmark, post, person, camp, pond, arena, patch). Then walked. Numbers match the first picture.

| rank | picture | where | bare circle | what you see there |
|---|---|---|---|---|
| 1 | 1 | Shore, north (-334,-232) | 108 m | lawn, two kinds of tree, for ever |
| 2 | 2 | Peak, west shelf (-220,-352) | 92 m | a big level shelf with a view, and nobody has a reason to go |
| 3 | 3 | Squire, west (-112,344) | 93 m | dark, lovely, empty wood |
| 4 | 5 | **Road, Sunkeep to the Wastes (84,-43) to (198,-53)** | 120 m of road | straight, uphill, nothing. The dullest road in the game |
| 5 | 4 | **Meadow road (2,113) to (2,196)** | 88 m of road | walked in the first ten minutes by everybody |
| 6 | 10 | Shore, river mouth (-364,122) | 91 m | the Rocky River just stops. No ending |
| 7 | 11 | Wastes, south (368,86) | 97 m | orange |
| 8 | 9 | Wastes, west ridge (254,-76) | 46 m | the first thing you see of the land, and it is a slope |
| 9 | 8 | Gloom, west (122,-250) | 54 m | purple on purple, level, inside the dome |
| 10 | 7 | Hollow, east (332,122) | 85 m | trees |
| 11 | 6 | **Behind Sunkeep (0,-120)** | 38 m | a flower slope nobody has ever been sent to |
| 12 | 13, 14, 12 | Squire east, Gloom north, Meadow south-west | 68, 100, 69 m | fine to leave quiet |
| 13 | 15, 16 | Shore inland, south of town | 71, 23 m | fine to leave quiet |

Two more dull roads: (214,-56) to (312,-68), 102 m, and under the Peak (71,-310) to (-17,-328), 94 m.
**Leave some of it empty.** A place is only a place if there is ground round it. This page fills eight of these rows (1, 2, 4, 5, 6, 8, 9, 11) and puts two more places near roads instead.

**What the pictures taught us about size:** held sideways, the camera shows nothing above about 6 m within 40 m of you. A tall thing near a road is seen as legs. So a landmark must either stand 60 m or more from where you first meet it, or have its joke at eye height. Upright shows twice as much sky.
In the Hollow, trees hide a 23 m wheel at 45 m; at 15 m from the road it is seen from 49 of the road points we tried.

---

# B. Rules for all ten

- **Nothing that exists moves.** No height changes, no road, pond, person, find or nest shifted. Where trees stand in the way they are hidden with `F.clearArea`, as at the river and the castle. Louie's caches are written down, and the sprout patches are placed by rules that never ask what is solid, so new solids cannot shift either (read in `town-louie.js`, `sprouts-garden.js`; the test must still compare all 23 patches).
- **One thing to do, found by doing it.** Signs of four words at most. No card, no banner, no name coming up, no goal, no mark on the map until you have been there, and even then only a small dot.
- **No loot, no counter, no list.** What you get is the ride, the joke, and one mark you left on the place. Kept in `save.d.places` (optional; missing = fresh). Old saves: nothing to convert. Somebody who saved inside a new thing is pushed out by `collide`.
- **Guests, not decorations.** Each place has one to three wild buddies who like it there: ordinary wild ones, at the level of the land, inside the normal limit of 16. You can light them. Tomorrow another one comes.
- Everything is off while a fight, a Guardian's event or day, a scene or an ask runs. USE is offered to Will, not to a bonded buddy, unless it says so.
- **Hidden when far:** as `watch()` in `terrain-marks.js` does it: sinks into the ground beyond its distance, no shadow beyond 60 m, small pieces dropped beyond 230. Anything that moves or listens sleeps beyond 70 m.
- **Budget:** the frames we looked at run 107,000 to 263,000 triangles and 57 to 126 calls, drawn small on the test machine, against 350,000 and 180. No place over 12,000 and 6. No two places are ever in one view, except the hill with home.
- No lanterns.

**Checked for every spot** (script, then again in the running game): height, slope, water, roads, landmarks and what people have parked, arenas with 9 m to spare, all three Guardian routes, the fixed places of all 18 big ones, gatherings, light trails, caches, sprout patches, posts, people's daily spots and paths, dome. Result: no overlaps, except where a spot says so.
Not checked: Bottie's random landing spots, PYTHORN's and STONESQUIRE's wandering signs (they steer round solids by themselves), how any of it feels under a thumb.

---

# C. The ten

## 1. THE HILL BEHIND THE HOUSE · Sunkeep · build first
*A town near Cleveland rolls its pumpkins down the main hill every autumn, slides after them, and gets the same fine every year. Next town over, they race boxes on wheels.*
- **Where:** heap and tub at the top (-2,-168), ground 39.7, one fir and one bush to hide, r 7. An outhouse at the bottom (-5,-104), ground 15.8, slope .2, nothing in the way. 108 m from any road. The last 60 m lie before Sunkeep's own back gate (0,-83.5), which exists and has never led anywhere.
- **From afar:** from your yard, over the back wall: an outhouse in the flowers, alone (seen in the stand-in). Whether the orange heap shows on the skyline is not checked. From the top: the Lantern, the pond, the castle. It is the best view of home in the game.
- **Do:**
  - USE at the heap: ROLL ONE. A pumpkin goes, bounces, gets fast and explodes on the first thing it meets. **Tested (calc in the real land): nine starts, nine arrive, 8 to 13 s, 9 to 11 m a second.**
  - Hit the outhouse and it rocks. Third hit: it goes over.
  - USE at the tub: GET IN. The hill does the rest; you lean left and right, JUMP hops. **Ridden in the running game with a quick stand-in: 7 seconds, 15 m a second, ordinary camera, no errors.** The back gate is 2.6 m wide. Thread it and you arrive in your own yard. Miss and the wall goes BONG. That is the whole game and it needs no words.
  - Six sprouts want in. Three fit.
- **Who:** two LUCKNUTs at the top, level 3 or 4. You set off, their husks snap shut, and they roll down beside you and win. At half past five in the morning one RETCHLING sits on the heap, on time.
- **Joke:** somebody is always in there. First hit: "Occupied." Second: "OCCUPIED!" Third, over it goes, the door falls open: nobody. The paper is still swinging. If you come back and just nudge it: "...Lower."
- **Leaves you with:** the tub stays in your yard where it stopped, until the next ride. The outhouse has no door any more, for ever; somebody hung a curtain.
- **Cost (calc):** 5,000 triangles, 5 calls (heap and bales, tub, outhouse, pumpkins 14 at once in one mesh, bits). Sees 190.
- **Files:** `world/place-hill.js`, `world/place-hill-ride.js`.
- **Care:** today **level 18 to 20 VOLTHAREs and ZIPWIGs walk on this slope**, because the code gives it to the Peak (seen in the running game). `G.wild.quiet` with a circle at (0,-128), r 46, keeps them out; guests are placed on purpose and are not stopped by it.

## 2. THE DRIVE-IN · Gloom Hollow · build second
*Late-night television, a white wall in a field, a car with one good headlight.*
- **Where:** middle (123,-257), ground 16.9, inside the dome, 40 m north of the west road. Screen 13 m in front (yaw 2.5, so it looks back at you coming from the road), the car with the headlight 11 to 14 m behind. Six trees, three rocks and a bush to hide; ground rises 2.9 m over 30, .6 at the steepest, so the cars stand crooked, as they should. 31 m from AURICORN's nearest hill, 45 from STORMHARE's lap.
- **From afar:** seen from the west road at once: the only white thing in a purple land.
- **Do:** walk into the headlight. **Your shadow is on the screen, and near the lamp you are nine metres tall.** Wave, dodge, throw: it does it too. BOND: now it is your buddy. A thrown sprout is a comet. KICK IT (the car): light off, light on.
  **This works. It was built as a test in the running game and the picture above is real:** a small second picture (256 by 144) of only you and the buddy, painted black, 3 calls and 15,800 triangles.
- **Who:** three rows of dead cars with an audience: VOLTHAREs in the seats, SOURPUFF on a roof pushing a cup off it. They cheer small tricks. When your shadow fills the wall they duck behind the dashboard.
  Every night, one NEIGHSAYER, 14 to 18. It walks into the light, turns to face the lamp and stands very still, because from there its head lines up with its neck. On the wall there is a whole horse. For two seconds. Then it sneezes.
- **Joke:** the board by the road: `TONIGHT: YOU`.
- **Leaves you with:** your last pose stays burnt into the wall, faintly, until your next show (48 by 27 dots, about 220 letters in the save).
- **Cost (calc):** 5,500 triangles, 3 calls, screen 1; the second picture only within 35 m, 15 times a second, at most Will, buddy, the horse and two more: about 30,000 and 6 calls (one buddy measured, the rest calc). The view there today is 220,000 and 95.
- **Files:** `world/place-show.js`, `world/place-show-shadow.js`.
- **Care:** needs three Sigils to get in. That is a reward for being there, but it means a new player does not see it for hours. The King's court is 54 m away: he says nothing about it, as always when we have no words for him.

## 3. THE FREE PILE · Meadow road · build with the first four
*In Cleveland the strip between pavement and street is the tree lawn, in Akron the devil strip. On garbage night it is a furniture shop.*
- **Where:** (-8,142), yaw 2.88 (alongside the road), 14 by 6, ground 8.3, rise .35, slope .1, 8.7 from the middle of the road, one bush to hide. 14 m from the nearest sprout patch, 22 from the DASH trail's lights, 62 from the first lesson. In the 88 dull metres.
- **From afar:** a bed. By the road. Four mattresses high.
- **Do:** jump on the bed. Press JUMP as you land and you go higher. **Tested on the spot: 1.6, 2.9, 4.6 and 6.7 m, landing without a scratch every time.** At the top hold JUMP and glide off across the Meadow. Your sprouts take turns. SIT on the sofa. KICK the television: six coloured stripes, then snow.
- **Who:** the wardrobe has a mirror. A PECKLET is fighting it. It has been winning since Tuesday. Later a LUCKNUT, staring at itself. It will not lose.
- **Joke:** `FREE`. Under it, smaller, another hand: `NOT STAINED. PATTERNED.`
- **Leaves you with:** the bed loses a leg the first time you reach the top. The mirror has one more crack each day you come, three at most.
- **Cost (calc):** 4,000 triangles, 3 calls. Sees 150.
- **Files:** `world/place-pile.js`.

## 4. THE RED LIGHT · the road to the Wastes · build with the first four
*The first electric traffic light in America hung in Cleveland, and the man who patented the one with a third position lived there. (From memory, not looked up. Look it up before a number goes in the game.)*
- **Where:** over the middle of the road at (128,-44.2), ground 16.6, slope .12; poles 5 m to each side. In the 120 dull metres, on the climb.
- **From afar:** a straight road, uphill, a red dot at the end of it. Clear from 30 m by day and at night in the stand-in; farther off not checked, but nothing stands in the way.
- **Do:** there is no crossing. It is red. It turns red when it sees you. Stand still at the line for six seconds and it goes green, for three. Or walk through: HONK. From right behind you. Nobody there. A post has a button, PUSH: click, nothing. It is connected to nothing. You will push it again. A thrown ZIP hangs on and all three flicker, then a long green, and everybody goes at once.
- **Your sprouts stop at the red.** They look at the light, they look at you, and they wait in a row until it is green or you CALL.
- **Who:** the ones who were here first: a TOADHOLE flat on the line, a PEBBLIT, and behind them one HONKOLITH with its little truck, waiting. It has the right of way. It has had it for years.
- **Joke:** the queue. One more joins every day you come by, up to four. On the first long green the HONKOLITH drives its truck through the air to the other side, very slowly. Next day it is standing over there. Waiting to come back.
- **Leaves you with:** tally marks on the button post, one for every time you ran it.
- **Cost (calc):** 1,500 triangles, 3 calls, one glow at night. Sees 190. Birds may sit on the wire.
- **Files:** `world/place-light.js`.
- **Care:** a road is where people, dogs, Bottie and buddies walk. Poles only, nothing solid on the road. Guests stand on the verge side of the wheel ruts.

## 5. THE WHEEL WITH THE TREE IN IT · Hollow
*An amusement park south of Cleveland closed, and the trees grew up through the Ferris wheel.*
- **Where:** (235,65), ground 4.8, rise 1.2, slope .23, 15.3 from the road (its edge 4.5), five trees to hide, two bushes. 31 m west of Derek's van. (The first idea, (277,112), is flatter and invisible: trees.)
- **From afar:** its crown shows from about 245 m of road (calc, with the trees in it). 23 m, twelve painted seats, a trunk through the middle, a crown on top.
- **Do:** throw sprouts into the seats. Three on one side and it groans and turns; six, and it goes. SIT in the lowest seat and ride up. Over the top it stops, because of the tree. You look over the Hollow into the Wastes. JUMP, hold it, and glide.
- **Who:** OHFER lives in the spokes, legs through the wheel, and is turned upside down twice a ride with great dignity. OOMPAPAW stands at the foot. It knows one song, and the wheel's speed is the song's speed.
- **Joke:** Derek, from the van, whenever it creaks: "I can fix that." (ours) He cannot.
- **Leaves you with:** after your first ride one seat falls off, BANG. It stays where it fell, facing the road. SIT.
- **Cost (calc):** 7,500 triangles, 4 calls. Sees 225. **Files:** `world/place-wheel.js`, `world/place-wheel-ride.js`.
- **Care:** the ride needs its own camera, and Derek and Marcus have a day near there: no guest within 14 m of the van.

## 6. THE LANES · Squire's Woods
*Every church basement between Cleveland and Akron had two bowling lanes and a bar.*
- **Where:** (40,215), yaw 2.09, 28 by 7, ground 13.9, rise .85, 32 m from the road, seven trees, a bush. You see it past Corbin, 27 m away. He does not bowl.
- **From afar:** a long yellow plank floor between two logs, going into the trees, ten white pins at the end.
- **Do:** tap THROW at the line. **Tested: the aim finds the pins and hits them from 8 m and from 14 m, eight out of eight; from 20 it takes the trees instead. So the line is 12 m from the first pin.** The sprout lands, curls up and rolls. PEB is slow and takes everything. ZIP is quick and takes the gutter. LUCKY leaves one standing, always. LEAF turns round half way. DEW leaves a wet lane. EMBER leaves a smell. DODGE on the boards and the ball is you. SMASH as a buddy: ten, and the back wall.
- **Who:** an OHFER. The board has 134 scratches beside it and not one pin. Knock them all down and it shakes your hand. Eight times.
- **Joke:** the board: `MARCUS 300`, in Marcus's writing. So is every other name.
- **Leaves you with:** all ten in one throw puts `WILL` on the board. Next day it says `MARCUS 301`. 300 is the most there is.
- **Cost (calc):** 3,500 triangles, 4 calls. Sees 150. **Files:** `world/place-lanes.js`.

## 7. THE STUCK SHIP · Dewmist Shore
*Freighters twice the length of the river's bends come up to Cleveland. Now and then one stays.*
- **Where:** across the river mouth, middle (-372,102), yaw -.14, 42 long, 8 wide, bow in the north sand, stern in the south, in water 2.6 deep. 44 m from the nearest gathering, 75 from the nearest sea stack, one tree and ten reeds. From the Shore post it is 135 m south along the beach; from there haze and trees hide it, from the beach it fills the picture.
- **Do:** it is a bridge now. Climb the rope, walk the deck, up the white house, up the mast, glide. PULL (the horn): every gull on the coast goes up. There is a hole in the side at the water line: swim in, DIVE, and stand up inside a dry, dripping, echoing room with a bed in it.
- **Who:** RIVETROUT, head against the hull, pushing. It wants to go upstream and this is in the way. Eight FLAMINGONEs on deck, never two in the same place twice. At night a HAGWASH sits on the anchor chain and sings to the ship.
- **Joke:** MAMA, up the beach, at the horn: "I had her DOWN. She was DOWN." (ours)
- **Leaves you with:** help push (six sprouts, or BOND something heavy) and it moves. One hand's width. RIVETROUT is beside itself. The line on the sand shows it.
- **Cost (calc):** 9,000 triangles, 4 calls. Sees 225. **Files:** `world/place-ship.js`, `world/place-ship-inside.js`.
- **Care:** first place with a floor over water: people, buddies and sprouts must get off it dry. The hole must stay open, or the river is shut for swimmers. BESSLING's water is not touched.

## 8. THE STACK · Ember Wastes
*Around here they blow a chimney up and everybody brings a chair.*
- **Where:** foot (231,-74), ground 28.5, rise .9, 15 m from the road; falls north-west to (216,-100), away from it, onto level ground 29.9. One tree, one rock. BLOOMBOAR's run passes 14 m from the foot: keep the foot's solid under 4 m and nothing on the ground beyond the fall line.
- **From afar:** 30 m of leaning brick on the ridge as you come up the road.
- **Do:** throw a PEB at the crack, or SMASH it, or a light bomb. It leans a little more. And more. Everybody runs. Down it comes, dust to the road. Then walk up the wreck and glide off the end.
- **Who:** one HONKOLITH holds up its palm: STOP. For the first time in its life there is a reason. DANGIT, whistling, a brick behind its back.
- **Joke:** next morning it is standing again. Same crack. A little more crooked. Nobody has ever seen who does it.
- **Leaves you with:** a band of paint for each time, five at most. It ends up very cheerful.
- **Cost (calc):** 3,500 triangles, 3 calls. Sees 225. **Files:** `world/place-stack.js`.

## 9. THE SHED WITH WEATHER · Zephyr Peak
*Akron's airship hall is so big that it rains in there.*
- **Where:** (-220,-350), yaw 1.83, 52 by 32 and 20 high, ground 47.4, rise 3.4 (the floor hides it), four ores, six trees, four rocks, a bush: the four ores must stay reachable, so shorten it by one bay or leave them inside. 166 m from any road: you see it from Bottie's ring, 40 m below you, and glide there.
- **Do:** inside there is a cloud. It rains. Iron gratings in the floor blow warm air: hold JUMP over one and up you go. **Tested as a trick: from the ground to 16 m in 4 s, and you can hang there.** (Let go up there and you fall 16 m and lose 23 health, so the draught must catch you at the bottom.) From the rafters glide out through the doors, over the whole west.
- **Who:** eight BLIMPLEs asleep against the roof like a lost birthday. By night the big ZEPPELOAF parks. Badly.
- **Joke:** the sign at the door: `WET FLOOR`. **Leaves you with:** it snows in there the next time, then fog, then a rainbow; the shed is always one day ahead of the valley.
- **Cost (calc):** 9,000 triangles, 6 calls. Sees 225. **Files:** `world/place-shed.js`, `world/place-shed-air.js`.

## 10. THE SALT · Dewmist Shore, far north
*Under the lake there is a dry warm white room the size of a town. They use it for driveways.*
- **Where:** (-337.5,-205), ground 5.1, rise 2.6 over 44 m, slope .19, four trees, two bushes, a rock; 150 m from any road. The emptiest spot in the valley.
- **From afar:** snow, on a beach, in summer. Two white hills, 17 and 10 m, and a crane that has given up. Not seen from the post (haze); seen from 60 m.
- **Do:** climb it and slide down on your belly into the grass. A crack leads into a white room with four white pillars, where every sound comes back twice. USE on the wall: LICK. Will does. His tongue sticks. JUMP, JUMP, JUMP.
- **Who:** NICKELKIDs. The wall has a hollow, worn smooth, exactly goat high. There is a queue.
- **Joke:** `DO NOT LICK`, licked. **Leaves you with:** you are white until you swim.
- **Cost (calc):** 4,500 triangles, 2 calls. Sees 225. **Files:** `world/place-salt.js`.

---

# D. Joy for the work, and who builds what

| | place | joy | work | seen how early | what is proven |
|---|---|---|---|---|---|
| **1** | **Hill** | 5 | 2 | minute one | ridden, rolled |
| **2** | **Drive-in** | 5 | 2 | after three Sigils | the shadow works |
| **3** | **Red light** | 4 | 1 | first hour | sight line |
| **4** | **Free pile** | 4 | 1.5 | first ten minutes | the bounce works |
| 5 | Lanes | 4 | 1.5 | second hour | the throw hits |
| 6 | Wheel | 5 | 3 | second hour | seen from the road |
| 7 | Stack | 4 | 2 | second hour | spot |
| 8 | Ship | 5 | 4 | later, far west | spot |
| 9 | Shed | 4 | 4 | late | the updraught works |
| 10 | Salt | 3 | 2 | later, far west | spot |

Work: 1 is a small job for one builder, 4 a big one. Guesses, not measured.

**First four: hill, drive-in, red light, free pile.** Three are met in the first hour, on ground Will walks every time he plays; the fourth is the one he will show somebody. The wheel is next, and it is the postcard.

## Before the four start: the ground (coordinator, one small job)
- NEW `src/world/places.js`: `createPlaces(G,W)` makes the list `[hill,show,pile,light]`, each `(G,W,K) => {id,x,z,r,update(dt,d)}` with `d` = metres to Will. Stubs for all four, so nobody waits. `W.places`.
- NEW `src/world/places-kit.js`, handed to each as `K`:
  `K.mark(name)` as `Mark` · `K.far(mark,{see,cast,sink})` the hiding · `K.clear([[x,z,r]])` on ready · `K.use({...})` interact.add with the rules of B · `K.sit({at,yaw,h,cam})`, taken from the river's sofa ·
  `K.guest({sp,lv,at,yaw,n,hour,act})` one a day by `G.wild.spawn`, only out of sight, only under the limit · `K.lend(n)` / `K.home()` sprouts borrowed with `S.leave(s,{lend:1})` and given back · `K.say(id|'',text)` one line over a spot · `K.mem(id)` its corner of `save.d.places` · `K.busy()` something bigger is going on.
- `src/world/terrain.js`, two lines: make it after `createMarks` and before `S.seal()`, update it after `marks`.
- `src/play/wild.js`, one branch in `think`: `w.post` (`{x,z,yaw,act}`) stands at its post and does its act instead of strolling. Everything else about a guest stays an ordinary wild buddy.
- NEW `tests/r6-places.mjs`: heights unchanged (the sum in `r5-river.mjs`), 23 patches and 20 caches where they were, trails unmoved, five old saves load, one frame count per place at 844x390 and 390x844.

## The four, no file twice
| builder | files | must show |
|---|---|---|
| **A. Hill** | `world/place-hill.js` (heap, pumpkins, outhouse), `world/place-hill-ride.js` (tub, steering, stopping), `tests/r6-hill.mjs` | thirty rides steered at random: always out, always dry, never in a wall; through the gate with four different saved yards; three hits and over; a pumpkin among the guests; the yard's view not heavier than allowed in ROUND5.md D |
| **B. Drive-in** | `world/place-show.js` (cars, wall, board, audience), `world/place-show-shadow.js` (the second picture, the burnt pose), `tests/r6-show.mjs` | shadow of Will, of a small and a huge buddy, with and without post effects; nothing drawn beyond 35 m; the horse's two seconds; time per frame on phone settings |
| **C. Free pile** | `world/place-pile.js`, `tests/r6-pile.mjs` | twenty bounces by touch, pad and keys; off the top and gliding; never through the bed; sofa with a buddy beside you; PECKLET and mirror |
| **D. Red light** | `world/place-light.js`, `tests/r6-light.mjs` | sprouts stop, CALL frees them, none is ever lost over 300 random crossings; wait, run it, button, ZIP; Marcus, dogs, Bottie and a fight on that road; the queue on day 1, 3 and 5 |

A builder who finishes early takes the lanes (E, `place-lanes.js`). Nobody edits `terrain-marks.js`, `wild.js`, `sprouts.js`, `player.js`, `audio-*.js`: the sounds exist (`honk`, `clack`, `burp`, `bounce`, `splash`, `rock_break`).

---

# E. Ten tiny fixes for ground that exists

1. **Level 20 at the back door.** The slope north of Sunkeep, (0,-100) to (0,-150), belongs to the Peak for the wild list, so a new player who leaves by the back gate meets VOLTHAREs of 18 to 20. `wild.js wildReg`: north of home to z -150 and x within 80 is MEADOW. Seen.
2. **The back gate leads nowhere.** A trodden path, paint only, from (0,-84) up to (0,-160). `terrain-ground.js paintAt`. Not a road: a road would change the height.
3. **Three forks without a sign.** Boards of two words each at (-10.6,80), (0,119.6), (203.6,134.6), and one at (42.2,-56.8). All four 3.8 to 4.1 m from the road, clear. One of them points at the ground: `HERE`.
4. **The Meadow bridge still crosses a lawn** (its south side, round (58,126)). Do not touch the pond; plant the dry side as an old wet bed: ferns, bells, flat stones. `flora-plan.js planUnder`. Seen.
5. **The Shore has one picture.** Undergrowth only, no tree moved: lines of driftwood and dune grass where old water stood, bare sand tongues inland, so (-222,-48) stops looking like (-325,-205). `flora-plan.js U.SHORE`. Seen.
6. **The edge of the map** at (452,100) is a camouflage slope with an invisible wall. A broken row of the boulders we have at 466 to 476, one mesh a side. Seen; known since the first survey.
7. **A blue-grey smear on the grass** by the Peak road, round (50,-338): the rock paint starts on ground that is not steep. Raise its lower limit a little. `terrain-ground.js`. Seen.
8. **Lava still lights nothing at night.** Twelve `G.sky.addGlow` points along it, as the survey said; no such call is in the code yet.
9. **Four free seats.** With `K.sit`: the top of the Lookout (-73,8), the Shore rock (-314.6,-31.4), Corbin's stump when he is away, the north wall of the castle. Sitting costs nothing and earns nothing, and that is the point. Today the river's sofa is the only seat out in the wild.
10. **Castle and tower flags hang like wood.** Two small meshes with the wind that Sunkeep's cloth already has (`home-kit.js cloth`).

---

# F. For Will

1. The voice in the outhouse: funnier if we never say who, or do you want it to be somebody?
2. You asked for decorations at Sunkeep. Should you be able to have your sprouts carry the sofa or the mattresses home from the free pile? It fits, and it is not in this plan.
3. A light in the road that everybody obeys except you. Yes?

**Not tested:** any of it by hand on a phone; anything after nightfall except the light and the drive-in; triangles (all calc except the shadow); whether a guest standing still looks alive; the ship, the stack, the shed and the salt beyond their ground. The stand-ins are boxes. Sources for the little histories are in the coordinator's scratchpad (`ohio/places.md`, `ohio/culture.md`) and come from search summaries; the traffic light and the church-basement lanes are from memory.

> NEWER, and it wins (Will, Dec 31, 20:20): do not spend work on OLD SAVES. They must not crash, nothing more. Skip every old-save test below.

# Will's computer: the plan

> **An old phone lets you BE your buddy for ten seconds, then throws you out. Will can fix that, but his computer is in pieces under the valley. You
> fetch it, he patches it, and one evening he looks at a sleeping buddy, looks at the screen, and says "...Huh."**

Brought up to date by the lead on the evening of Dec 31 2026: the phone and the transfer on it, BOND as a glitch and a patch, data scraps, weird pictures, Will's own moves, Will at the controls. **Part H is the job table: seven jobs, one tree.**
LORE.md wins over this page. This page wins over `house.md`, `bottie.md`, `phone.md` section 11 (files and jobs), `levels.md`. `decor.md` wins on everything outdoors. The little games have a paper of their own, LITTLEGAMES.md.
(calc) = a sum, not played. (read) = read in the code today. Every spoken line is OURS unless it says otherwise; in the code each gets a comment `ours`, so Will can strike it.
**In this tree today:** the phone prototype (`src/ui/phone*.js`, complete but with no button), `src/levels/` (first side view game, not hooked in). **Not in it:** BUDDYWORK's weights, long building times and "place first, pay later"; Ben Gvir and the King's Servant (built elsewhere, ids `GVIR` and `GUARD`); the van that drives (`G.van`, built elsewhere); `src/levels/shell.js` (built elsewhere). Nobody waits for any of them.

---

# A. The feeling, and the road

1. For ten seconds you were the animal. Then it spat you out. Now you want a computer.
2. A hole in the Meadow hums. Nine minutes, one uncle, four parts, home.
3. Your room fills with things you made, and with people who did not knock.
4. Scorched bits of a Data Center lie about. You never know what is on one until you plug it in.
5. You were standing there holding a carrot. Now your phone does something too.

Sunkeep stays THE home. The computer is a reason to come back to it, never a reason to stay inside.

## A1. From the glitch to the patch: the beats, with a clock
`G.bond.clock` counts seconds from the press, in play, talks and scenes, not in menus. It is saved. **20:00 is the limit (LORE), 16:30 the plan (calc).**

| clock | beat | whose | if it runs over |
|---|---|---|---|
| before 0 | The first wild one is lit, as today. ERIN's two lines and MARCUS' first stay. Then its two friends come, angry: **the first group, the first fight** | 2 | |
| **0:00** | "NEW DEVICE F0UND: CUYAPUP. PA1R?" You press it | 2 | |
| 0:10 | strips, "C0NNECTION L0ST", backside, smoke. Will: "That was a feature, not a bug." ... "...I can fix that." MARCUS: "Bro. You were INSIDE the dog." | 2 | |
| 0:30 | goal: 8 wood. Three or four trees on the way home (150 m) | 2 | |
| 3:00 | the cottage is placed. It stands after 10 s (read; 60 s once BUDDYWORK is merged: then it eats from the reserve) | | |
| 3:30 | the cottage party (exists, life-tales E2). You may walk out of it | | goal line moves on at once, party or not |
| 4:30 | in the door, 6 s of ERIN and WILL, THE BOX: one rubber duck. MARCUS: a hole, it hums | 1, 5 | |
| 5:15 | 91 m to the hole, down | 5 | |
| 5:45 | **the relay room, 9:00** | 5 | room 3 goes: 7:00 |
| 14:45 | up, and home in a line, 90 m | 5 | the walk is cut to the gate |
| 15:45 | the desk stands, one crash, it hums | 6 | |
| **16:30** | **BOND v1.0.** The button has a name. Reserve 3:30 | 2 | |

The crop plot is NOT in this road: it is asked for right after, by the step that asks for it today. LORE 7 says shorten the basics, not move the patch.
**After it:** kiln and four calmed buddies, town, first Guardian, as today · a fight goes badly: the carrot, SELFIE FLASH (E) · his first visit is over: MEETING · second Sigil: "...Huh." (D3).

## A2. How BOND goes
**Handing over the phone.** End of the opening, one line by itself after ERIN's old two, which stay word for word. ERIN: "You dropped this the night we were called. So did everything else." The phone's button is there from then on.
**The taste.** LORE stages it. What that needs:
- **There has to be a fight.** The first lesson never fights back (`w.staged` runs away, read). So the group comes: two of the Meadow's own kinds, level 2, from 16 m, 3 s after the talk. Run 40 m and they give up; it buzzes in the next fight.
- It buzzes 6 s into a fight or when Will is under half. The message stands 5 s and comes again until the fight ends. The word is only broken letters.
- **Nobody may die of it.** Too strong by far, but blows stop at a third of its health (`w.spare`, same rule as `w.staged`), then it sits and waits for light.
- MARCUS has the right animal: "the dog" CUYAPUP, "the fish" BESSLING, "the ape" GRASSKIN.
- Not pressed in three fights: it goes off by itself at the cottage door. Will has to have the idea, or nobody wants the computer.

**Torn.** The button stays, grey, wrong letters. Press it: one torn stripe, the buddy sniffs your hand. No box.
**The patch.** Its name appears for the first time. The first buddy gets closeness step 1 with it, free. MARCUS says his line now: "Old keepers could walk as their buddies, bro. Hold out your hand and BOND. Each kind can do something you cannot." (exists, only moves)
**Trust.** A buddy lets you in from closeness step 1 (`b.close`, exists). Two hearts, as today, or three moments: a fight won side by side, or a stroke, one stroke a day (`b.tr`, new). Not there yet: it steps back, offended, and the button shows the hearts it still wants. In a favor somebody asks of you it always lets you in.
**The word BOND is nowhere before the patch:** not on a button, in a goal, a hint, the guide, a page or a mouth. Until then a buddy page says CAN: GLIDE.

## A3. Everything that needs BOND today, or says the word
| place (read) | today | becomes | job |
|---|---|---|---|
| `player-bond.js` `B.start` | health and light | the one place that asks: new, torn, trust, inside, favor | 2 |
| `story.js` step `bond` | goal "Press BOND", ends with the first trail or after 14 to 40 s; MARCUS explains BOND | no goal line. Ends when the taste is over, or 75 s after the talk without a fight | 2 |
| `story.js` step `home` | ends with the cottage | ends with cottage AND patch, or with cottage, plot, kiln and four calmed (somebody who never goes down is not stopped) | 2 |
| `finds-trails.js` `first()`, line 51 | goal of step `bond`; "BOND and follow the light." | no longer a goal. Before the patch: "A trail of light. Something could follow it." | 2 |
| `ui-hud.js` 147, 151, 196 | the button, its hint, it pulses after 10 s | hidden · broken · grey · BOND, or hearts. Hint and pulse only after the patch | 2 |
| `ui-talk.js` 66, 74 · `ui-talk-meet.js` 31 · `ui-menu.js` 99 | "BOND: GLIDE" | `U.can()`: CAN before, BOND after | 2 |
| `ui-notes.js` 12, 15 | "BOND, then walk with wild ones", "BOND with it" | before the patch "???" | 2 |
| `home-friends.js` 24 | " is closer to you. BOND lasts longer." and the next one | before the patch only the first half | 2 |
| `ask-pebblits.js` (`flags.bonded`), `ask-parsley.js`, `ask-tub.js` | open by step, or once you bonded | `c.bond&&` in front. The taste sets `flags.bonded` too, so that flag means nothing any more | 2 |
| `asks.js` `be`, `K.bond` | any buddy | the same, with `{favor:1}` | 2 |
| the nine light trails, field note `kin`, DIG and SMASH short cuts | optional | seen early, remembered, done later | nobody |
| first Guardian, town, posts, home levels, Guardians' days, big ones, expeditions | no BOND (read; the fair test player of `bosses.mjs` never bonds) | nothing | nobody |
| the relay room | new | BOND off even for old saves: `G.inside.noBond` | 5 |

**No new step ids.** `asks.js`, `life-days.js`, `life-tales.js` count steps by number from lists of their own, and an unknown id counts as -1. So the box and the hole live INSIDE step `home`, and nothing slips.

**Old saves.** `save.js` fills missing keys from `DEF()` while loading, so a key put there can never be seen missing. Therefore nobody adds a key to `DEF`: each system makes its own on `newgame`, and on `loaded` when it is not there.
`d.bond` missing on `loaded` = an old save. Past step `bond`, or `flags.bonded` set: patched, and every buddy they own has at least step 1. Else: the new road. The hole is there, no goal line. Their first sheet: "BOND v1.0. FIXED: nothing. You have been doing this for weeks without it. HOW."
`G.startNew({skipIntro:true})`, which the test helper uses for nearly every test, starts patched and trusted by all (`d.bond.all`). `{skipIntro:true,fresh:true}` starts before the taste.

---

# B. The cottage inside (job 1)

**In.** USE at the door: "Go in" (today it sleeps). Black, .55 s, you are in. **Out:** walk into the doorway and keep pushing for .2 s. No button.
The bed stands two steps from the door: from the step to asleep in under 3 s, or we have made sleeping worse. Not offered while the cottage is going up, in a fight, or while a story, an ask or a Guardian's day has you.

**One room, 8 x 6 x 2.8 m, from day one.** Outside it is 6 x 5. In it, free: a straw mattress, a pillow with a pawprint, a crate, THE BOX: COMPUTER, THIS SIDE UP, upside down, one wet corner. A free wall 2.4 m wide for the desk.
**First time in** (once, 6 s, you keep the stick). ERIN: "It's bigger inside." WILL: "Works on my machine." ERIN: "It's a barn with a pillow." She hands you an empty picture frame to hang. That is the whole lesson in placing.

**Camera: a doll's house.** Upright 8.6 m away, looking down .82 rad; sideways 7.4 m and .62. The same drag as outside turns it. It looks at a point 65 % Will, 35 % middle of the room. A wall in the way sinks to a .18 m sill in .15 s with everything on it. Will walks 3 m/s, runs 4.4.

**Placing.** The BUILD way: walk to move it, TURN, PLACE, STOP; green or red. Paid when you put it down, and it stands at once: nobody builds a sofa for a minute.
- Hold USE .45 s on a thing: you pick it up. Moving, turning, putting away: free, always. Nothing is lost.
- Grid .25 m. Nearer than .4 m to a wall it snaps to it. Wall things take the nearest wall. Rugs lie under everything.
- Three refusals: "Something is already here" (exists) · "The door has to open." · "Then nobody gets to the BED." (flood fill: every thing and the door stay reachable).

W = on a wall. Triangles are the most it may cost. One USE each, and that is the joke. Things not learned are not listed.

| | thing | cost | size m, tris | learned | USE |
|---|---|---|---|---|---|
| 1 | MATTRESS | free | 1.6x2, 200 | | Sleep until morning, exactly as today |
| 2 | PICTURE FRAME, W, up to 12 | first from Erin, then 1 wood, 3 petals | .5, 40 | start | Choose a face you know. It keeps how it looked THAT day. Weird pictures go in the same frames |
| 3 | THE BIG BED | 12 wood, 8 fiber | 1.8x2.1, 700 | start | Sleep. JUMP on it: you bounce. Fifth bounce in a row a slat breaks. By morning somebody has fixed it, badly |
| 4 | TABLE, TWO CHAIRS | 8 wood | 1.6x1.8, 500 | start | Eat a berry sitting down. One leg stands on a note: IOU 1 LEG. -- Marcus |
| 5 | MUSHROOM LAMP, up to 4 | 2 wood, 2 fiber | .4x.4, 160 | start | On, off. Stays as you leave it |
| 6 | RUG, four patterns | 6 fiber | 2.5x1.8, 60 | start | Once an evening Louie drags his arse across all of it, looking you in the eye |
| 7 | THE COUCH | 10 wood, 8 fiber | 2.2x.9, 600 | Marcus came in | Sit. One time in six it farts. "It was the couch." It was not always the couch |
| 8 | LOUIE'S BASKET | 3 wood, 5 fiber | .8x.6, 250 | his first night inside | Pet him. At night he is in your bed instead |
| 9 | THE THINKING CHAIR | 8 stone, 1 ingot | .6x.8, 350 | first ingot | A toilet. In the living room. ERIN: "You put it HERE." WILL: "Open plan." |

**Later, same way** (nobody now): stove and kettle, rig table, sprout drawers, big cushion, four-string guitar, record player, favors shelf, wall and floor looks (numbers in `house.md` 6 and 7). **Limits.** 40 standing, 24 hanging ("That's a lot of furniture, bro.").

**Who comes in.** Three people, three buddies, Louie, three sprouts at most. Nobody stands in the door or in your way. At most one line every 20 s, over the head.
**Louie** pushes past you every time. **Buddies** walking with you come in. **ERIN** at night, in rain, and after a big new thing: one line each, once. **MARCUS**, uninvited, after 25 s, one visit in three, once a day. Boots on the table. "Bro. Nice couch. I've had worse." King Bibi and Bottie never come in.

## `inside.js`: one for cottage, relay room and every later inside
**An inside is a real floor far outside the map,** because Will, sprouts, throwing and the buddy all stand on `heightAt`. Cottage round (1200,-40), relay round (1200,400), z always under 540. While you are in there the camera sees 60 m. Same lights, no layers, no new shaders at the door. What has to be told (read today):

| where | today | one line |
|---|---|---|
| `core/height.js` | x 1200 is a mountain, 77 m high, WASTES | x > 1000: `heightAt` 14, `waterAt` null, `regionAt` and `placeAt` BASE for z < 200, else MEADOW |
| `terrain-space.js` 26 | **`collide` pushes everybody back to 478** | not for x > 1000. (Its grid ends at 560: what is beyond shares the last column. Works, keep it to some 60 boxes) |
| `player.js` | `EDGE` 492 twice in `slip` · `saving` writes `pos` | not for x > 1000 · saves the doorstep |
| `player-camera.js` | follow camera | first line of `C.update`: `G.inside.cam` if it wants the picture. It turns `P.camYaw` with `input.look`, so the stick stays right |
| `sky.js` | rain, fog and far hills go with the camera | one line: inside, no rain, own fog |
| `ui-menu.js` 172 | Will's dot | at the door |
| `home-friends.js` 38-47 | "he was away" by distance | not while inside, or friends run to greet you each time you come out of your own house |
Wild ones do not spawn beyond 470 (read). Home works in numbers while you are far from it (read), and x 1200 is far. Travel, faint, load, new game: `leave()` by itself.
**First, before anything is drawn:** in and out 200 times, never over .7 s, no new shader, mesh or light left over; throw, whistle and a sprout riding on something work at x 1200. Not proven after half a day: say so, and rooms hang as in `house.md` 2; job 5 has to know that evening.
`G.inside.add({id,door:()=>[x,z,yaw],size,build(slice),light,enter,tick(dt),leave,noBond})` · `in` id or null · `enter(id)`, `leave()` promises · `door` · `cam(dt,cam)` · `ready(id)`. Built within 14 m of the door in slices of 3 ms. Limit 65 draw calls, 110k triangles.

---

# C. The relay room (nine minutes, the first dungeon; job 5)

**The hook.** USE on the box: one rubber duck. WILL: "...I packed the duck." ERIN: "You packed the DUCK." MARCUS, in the doorway: "Bro. South gate, on the left, there's a hole. It hums. I didn't go in. I supervised it." Goal line: "The hole that hums, left of the south gate".
**The hole** at (14,50), ground 7.3, level to .25 m over 6 m, 18 m from the road, 91 from the middle of home (checked again; trees and caches there still to look at). An iron lid in the grass, green light round the rim. Louie will not go near it. USE: "Climb down."
**Rules.** No BOND, no wild ones, no hit points, none of Will's moves needed: the worst that happens is that you are swallowed and burped out. No words needed to finish. Fewer than five sprouts? A cracked pot at the foot of the ladder has as many as you lack. **Every part goes to the ladder first** and waits there. Climb out at any time; what lies at the ladder stays.
**Weights** 1, 3, 1; the tower rides on your buddy. The shared weights of BUDDYWORK 1a are not in this tree, so `relay-carry.js` does it: `G.sprouts.mark` to be thrown at, `leave(s,{lend:1})` to take the body, `back` to give it home. A lent one is safe over a save (read).
**Look.** Black above, walls 4 m, aisles at least 5 m wide. Green light from below, drips on the beat, racks like gravestones, moss on the keys. A sprout carries its own small light, so eight of them light your way.

| room | min | the one idea | the part |
|---|---|---|---|
| **1 THE DRIP** 14 x 10 | 1.5 | a big round button too high for Will. Throw a sprout at it: the shutter goes up. That is the lesson | **KEYBOARD**, weight 1, in a puddle. The one who carries it walks on it first: HHHHHHHHH on a dead screen |
| **2 THE COLD AISLE** 24 x 14 | 3 | something big does its rounds with a cone of green light. Stay behind the racks, or behind IT. A sprout in the socket on its back and it stops for 8 s | **MONITOR**, weight 3: three carry, two are left to throw, and he comes round again |
| **3 THE SCALE** 14 x 12 | 2 | the drum of cable hangs on one side, an empty pan on the other. Sprouts are weight, PEB counts double. Five and it comes down, tips over, and rolls through the wall it was meant to go round | **THE CABLE**, "the FIBER". It rolls, one sprout runs on top of it |
| **4 THE RELAY** 16 round, and a hall 50 m long | 2.5 | the last computer that still blinks. Lift it: the lights go red. Now it is a race | **THE TOWER**, on your buddy's back. It was not asked. In its slot sticks **data scrap 1** |

Without room 3 the cable lies in room 4, and nothing else changes.
**The uncle.** One creature for sneaking and for the race: the floor cleaner of the Data Center, 2.6 m wide, a brush for a moustache, one green lamp, very thorough. He does not hate you. You are dirt. Seen: slurp, two sprouts vanish, he turns, spits them out behind him, clean. Will: slurp, burp, back at the shutter without his trousers for a minute.
**The race.** Your buddy runs ahead with the tower, you and the five behind it. He eats racks, puddles, a chair. Three buttons: a sprout on one drops a shutter, he chews through it in 3 s. Caught: burped out at the last shutter, 5 s lost. Third time caught, he stops to cough.
**The end.** Up the ladder, everybody out, he comes up after you, and gets stuck in the hole at the hips. He stays there for ever, that is why nobody goes back down. Louie walks up, sniffs, lifts his leg. **Home:** the buddy with the tower, the sprouts in a line, the drum last, rolling.

**The speaker.** A rusty horn in each room. The name over the words is A SPEAKER: Bottie's entrance after the first Guardian stays his (`story.js` step `sigils`, not a word changes). Each once, nobody has to stop.
| when | A SPEAKER |
|---|---|
| foot of the ladder | "Welcome to the Data Center.\|Wipe your feet. The last guy didn't, and I NUKED it." |
| keyboard | "Hey! Put the piano back! I was LEARNING!" |
| the aisle | "That's my uncle. He's in sanitation.\|Don't bend over. He can't tell." |
| the cable | "Careful with that cable. I've been tied up in it.\|...At WORK." |
| the tower | "You're taking the TOWER?\|Fine. Mine's bigger." |
| the uncle is stuck | "You got my uncle STUCK in a HOLE.\|...I've never seen him this happy." |

---

# D. The desk (job 6)

## D1. It stands the moment the parts come in
A door on two trestles, the fat old monitor with a crack, a mug, the duck. Free: you carried it home. Louie moves in under it. Nobody asks what it runs on. Screen black, a cursor, one crash, and it hums. WILL: "It's alive." Whoever is there: SEE ONE, SEND ONE, 6 s, unless the cottage party was today.
Then `G.bond.patch()`, and the sheet:
> **BOND v1.0** · *Pushed to main.*
> FIXED: keeper falls out of animal.
> CHANGED: the animal has to like you first. Fair.
> KNOWN ISSUE: smell.

The phone lies on the desk while it hums; its bars climb: a signal, calls, chat (job 3 hears `bondPatch`).
**The page** (USE; the camera goes past his shoulder to the glass in .5 s; class `.pg`; never scrolls at 320 x 568). Tiles 296 wide: **SCRAPS** · **BOTTIE** (job 7) · **RUN** (only after D3; before that it is not there, not grey, not mentioned). The duck in the corner says one line when there is something to say. It never answers. It has seen things.
Size 1.8 x .8, 2,500 triangles, 2 draw calls, back to a wall, 1.2 x 1.6 m free before it. The screen is one canvas 256 x 144, redrawn at most 8 times a second.

## D2. Data scraps
Scorched bits of the Data Center: a black chip as big as a hand, one edge still glowing. USE picks it up. **You do not know what is on it until you plug it in.** Then the screen flickers, it loads (1.5 s, a bar that goes back once), and there it is.
The first lot is **25**. By number for ever, new ones at the end. Nothing missable, no trash to sort, no promise stones.

| what is on it | how many | |
|---|---|---|
| a part of one of Will's moves | 5 | FLASH 1 (scrap 1, from the tower) · BIKE LANE 1 · LASER 1 · HASBARA 2 |
| a weird picture | 6 | King Bibi · the wedding · Marcus · Louie · Lil Bottie · Ben Gvir (only while `G.town.npcs.GVIR` is there) |
| a piece of a game | 4 | two games, two pieces each. Put together: a box on the shelf |
| a tip about a buddy, or health | 4 | true, checked against the code, one joke line |
| a voice or a page from a long time ago | 3 | only what LORE has settled |
| junk | 3 | half a grocery list · forty photographs of a thumb · `untitled_1 (copy) (copy)` |
**Where:** relay room 1, the lands 20 (Meadow 4, Woods 3, Hollow 3, Wastes 3, Shore 3, Gloom 2, Peak 2), Bottie's drones 2, thanks for a favor 2. Parts of a move glow green and lie by a road everybody walks. Spots by script, like the caches: 3 m from anything solid, dry, never in an arena.
**Kept** in one place, SCRAPS on the page: a wall of small windows. A tap opens one again. Empty ones are not shown.

**The weird pictures** (LORE and PICTURES.md, exactly that much and no more). Still pictures, painted once with our own people drawn in their colours, 320 x 240. The one it is about comes to the desk and looks; everybody present sees it, he never does. "Who the hell are these people?" King Bibi is delighted: he comes to the DOOR for his, because he never comes in. The wedding: only Will and Erin, nobody else in the room, no date, Erin has the last word.
**HANG IT** puts it in one of your frames. **No name of anybody or any place from there, in the game or in the code:** they are `p1` to `p14`; a test greps for the names. Later eight more, never more than fourteen.
SAV, once, when three pictures are seen, Will's lines: "We saw you in those pictures. What are those?" / "I don't know, bro. I've been in so many fried places. Will keeps sending me to the most fried places."

## D3. "...Huh." and the one door to the little games
After the second Sigil, the next time you are in the cottage (8 s, any push of the stick ends it, it still counts). A buddy sleeps under the desk. Will looks at it. At the screen. At the buddy. "...Huh." ERIN: "No." WILL: "I didn't say anything." ERIN: "You said HUH." From then on RUN is on the page. Not been indoors for a day? ERIN, once: "Your box is making a noise."
**Will stays in his chair. The buddy goes in.** (LORE; wins over every "go in together".) Closeness step 1: it lets you steer.
**The door is one file, `home/desk-games.js`, and the only one that knows `src/levels/`.** It calls `createShell(G,makers,{buddies,store})` from `src/levels/shell.js`; the text at the top of that file is the contract, for both sides. While it runs `G.step` runs only shell, audio and input, as `levels/dev.js` does; the valley stands still. Coming back: mode `play`, `G.draw`, tone and clear colour as they were.
In: kinds with trust 1 or more, best time and marks from `d.desk.games`. Out: `{done,time,note,marks,pays}`. `pays` is given once a game and day. The first three finished runs of a day are a moment for that buddy (`G.party.moment(b,'game')`), whatever the game. Until `shell.js` is in the tree the file imports nothing and RUN stays away.

---

# E. Will's own moves, on the phone (job 4)

**The idea** comes after BOND v1.0, when a fight went badly for the second time (Will under 30, a buddy down, a faint), at the latest after the sixth fight. Three quiet seconds, then over his head: "I'm standing here holding a carrot." (LORE) He looks at his phone. Next time at the desk scrap 1 opens, and it is a patch: SELFIE FLASH v1.0.
Each move is a patch, earned by its scraps. No shop, no tree, no points. One is on the button, picked on the phone (an app MOVES, there from the first one on).

| move | in a fight (first numbers, to be tried) | back after | outside | from |
|---|---|---|---|---|
| **SELFIE FLASH** | phone up, wink, white. Everybody within 9 m who looks at him, 75 degrees either way: wind-up broken, 1.6 s blind, .45 of its balance gone. Who looks away sees nothing | 14 s | lights a dark corner for 6 s | scrap 1 |
| **BIKE LANE** | a green lane paints itself 14 m ahead, he rides through in .9 s, untouchable, everybody in it is shoved aside | 20 s | a short ride | first Sigil, Woods road |
| **MAZEL TOV LASER** | a line 10 x 1 m, three hits, together a QUICK blow of your buddy; pushes back. "MAZEL TOV!" | 22 s | a berry bush at 10 m drops its berries | Wastes road |
| **HASBARA** | the big one, once a fight. A soft beam; for 5 s they think stopping was their own idea. They sit | the fight | sprouts line up and salute | two scraps, Shore and Gloom, after the third Sigil |
- Closeness of the buddy beside you: 2, 4, 6 s shorter for steps 1, 2, 3. He never takes the last fifth of anybody's health: **the buddies stay the stars, sprouts still get thrown.**
- Guardians and Bottie are not stunned and lose no shield: their next blow comes 1.2 s later, that is all. Nothing in the story needs a certain move.
- **The button is USE.** On glass it is not even drawn in a fight (read). It still reaches whoever stands near (read), so `tricks.update`, which runs before `interact`, eats it while a foe is in the fight. On glass it comes back as a small phone with the move's word; E on keys, X on a pad. If a light bomb is offered, the bomb has the button. Not while bonded.
- The names are from the original Knockout and are never changed. New ones only after asking Will.

---

# F. Bottie, first small ways (job 7)

You do one, he lands and complains, he does one back, you throw a sprout at it. **A prank costs fiber, the plant you cut.** It waits until he next lands and never runs out. **Will answers him back.** That is never cut.

| card | opens | fiber | the card says | what happens |
|---|---|---|---|---|
| **ONE STAR** | with the desk | 2 | "Rate the Data Center. Be honest." | One gold star hangs over his head on a wire. He tries to rub it off. It follows him into the sky. Sent before you ever met him: it hangs there in his big entrance after the first Guardian, and nobody mentions it |
| **MEETING** | his first visit is over | 3 | "Invite him. Say it's a brand deal." | He comes TODAY, 8 to 20 h, once a day, outside the south gate when you walk out, at (10,30) or (-10,32) (ground checked). It counts as his visit and pays what a visit pays |
- One card at a time: a drawn picture 296 x 130, one sentence, one button **SHIP IT** with the price; over it his post of the day. Then the page closes and the prank goes out of the window on a paper plane.
- One prank hangs on him at a time. MEETING is sent on top. `why()` for a called visit skips only the day, the road and the goal. In the quests `bottie` and `end` he does not come at all (read): the card is away.
- His posts: "Day {n}. Still chrome." · "Fell on purpose. Nine out of ten." · "Not crying. Coolant." · "Grandma lifted a car today. Proud." · "My drones quit. Their loss." · "0 followers. It's called exclusive."

**What he does back.** On a morning after a prank that hit him (60 %, surely after three), never two days running, one at a time. A drone drops it at dawn; he never enters Sunkeep. It never takes, breaks, blocks or slows anything. One thrown sprout, one USE, or the next dawn, and it is gone. No message: you find it.
- **THE SIGN**, always first: over the cottage door, crooked, BOTTIE'S HOUSE (GUESTS WELCOME). Knock it down: 2 wood. It was a good board.
- **THE GNOME:** a chrome garden gnome of himself by the well. Look away and it is one step nearer the cottage. By evening it sits at your desk. A sprout: confetti, 1 ore.

| id | when | BOTTIE | WILL |
|---|---|---|---|
| D1 | first visit after the desk | "You got a COMPUTER? In a HUT?\|What does it even RUN?" | "Late." |
| D2 | cache 13 dug up: his bolt sits on the monitor | "I'm missing a bolt. Don't ask from where.\|...It's my ass. I'm missing my ass bolt." | "It's holding up my monitor." |
| D4 | ONE STAR | "ONE star? I've nuked places for TWO." | "The parking was fine." |
| D5 | ONE STAR again | "Who gives a MIRACLE one star?" | "Verified buyer." |
| D6 | MEETING, nothing else on him | "You said MEETING.\|I polished my PIPE for this." | "Could've been an email." |
| D7 | MEETING again | "Nobody ever calls me. They just scream." | "I can do both." |
| D11 | second visit after the relay room | "My uncle won't leave your lawn.\|He says that hole is WARM." | "That's Louie." |
| D19 | after THE SIGN | "I renamed your house. The office approved it.\|I'm the office." | "Then the toilet's yours too." |
| D23 | after THE GNOME | "You BROKE him? He had a NAME!" | "What name?" (Bottie: "...Bottie.") |
| D24 | no prank for four days | "Four days. Nothing. No stars, no calls.\|Did somebody DIE?" | "I went outside." |

---
# G. The phone (job 3), and what everybody shares

`docs/phone.md` is the design and stays right about how it looks, comes up, sounds and talks. For this round:
- **It grows with the story.** `phoneGiven`: the button is there, glass cracked, SOS; MAP, PEOPLE and TODAY work, BUDDIES and CHAT say NO SIGNAL, no calls. `bondPatch`: mended but for one corner, three bars, transfer, chat and calls. Old saves: patched means mended.
- **Only what works is on it:** MAP, PEOPLE, TODAY, BUDDIES, CHAT, and MOVES once Will has one. KNOCKOUT, LANTERN BAY and CAMERA are drawn but not built: their icons and tabs go until they are. "Drawn, not built yet." is never seen by a player.
- **The button:** N on keys, D-pad up on a pad when the moves are not on the screen, the taped phone on glass. The pause menu and M stay exactly as they are.
- **Marcus calls,** at most once a game day, never two days running, first the VAN in the first calm minute after the patch, then never the same kind of place twice running. Built: VAN, DIP 1, THE CAVE, MARCUS AIR. To add, in this order: SIX DOGS, EIGHT METRES, THE PARSLEY, BOTTLED POND WATER, DOG DAYCARE, half a shed at your last building site. In a real place he really stands (`G.life.claim`, `put`); on business he is nowhere until next morning, PEOPLE says "Away. On business.", and the next call says "We don't talk about that."
- **BUDDIES, the transfer (LORE: a must).** An app from the signal on: the ones with you above, the ones at Sunkeep below, what today's favor or goal needs first and marked. Tap one, tap one: `G.party.swap(pi,bi)`, the same function the pause menu uses, which stays as it is and swaps before the signal too. Then the show, under 2 s, a tap skips it: "SENDING PECKLET... 99%", it hangs, a rude pop, out of the glass backside first; the other one is sucked in. Not in a fight, a scene, a Guardian's event or BOND; else always and free. With fewer than three beside you: one tap. The last one beside you is never sent away alone. The favor card in TODAY gets a button straight to it: `open({app:'buds',want:'DIG'})`. Buddies do not work at home in this tree, so nobody has a place to go back to yet.
- **The van** has good days and bad days and is built elsewhere (`G.van`, `home/life-van.js`). `G.van` there and moving: the VAN call shakes and trees go by. Not there, or a bad day: it stands, they say they are on the road. No new line may say that it never drives. Calling Flow Pros for a job is a later round: leave room for a second button in Marcus' entry, not drawn yet.
- **Everybody else** in PEOPLE answers with the one line that exists. Nobody but Marcus rings in this round. DIP only as a third on the van's calls.
- **Chat:** the rows of phone.md 6 whose cause already exists as an event, thirty at least. The newest patch is pinned on top.

## G1. Shared names
| | owner | |
|---|---|---|
| `G.inside` | 1 | as in B |
| `G.cottage` | 1 | `enter()` · `has(k)` · `give(k,o)` for a deed or a picture (`give('frame',{pic:'p3'})`) · `spot(k)` -> `{x,y,z,yaw}` on the room's floor · `register(k,{size,make,use,update,free})` for a thing somebody else owns (the desk) · `faces()` who is inside · `page(u)` the BUILD list inside |
| `G.bond` | 2 | `on` patched · `torn` · `clock` · `may(b,o)` -> `''`, `'new'`, `'torn'`, `'trust'`, `'inside'` · `patch({quiet})` · `next` null or `()=>({text,pos})\|null`: the goal between cottage and patch, set by job 5 · `force('taste'\|'torn'\|'patch')` tests |
| `G.party.trust(b)`, `G.party.moment(b,why)` | 2 | 0 to 3 · `fight` and `stroke` once a day a buddy each, three together are step 1. From step 1 on only `game` counts, three a day: 6 to step 2, 10 more to step 3. Hearts (2, 5, 9) work as today, next to it |
| `G.patch` | 2 | `ship({v,lines})` shows a sheet, one at a time, a tap or 9 s · `last` · `list` |
| `U.can()` | 2 | 'CAN' or 'BOND' |
| `G.phoneUI` | 3 | as today, and `given` · `open({app:'buds',want:type or ability})` · `addApp({id,name,c,art,page,when})` · `wantsUp()` · `rings` |
| `G.tricks` | 4 | `own` · `cur` · `ready` 0..1 · `idea` 0, 1 had it, 2 told · `learn(id)` · `pick(id)` · `use()` · `label` |
| `G.relay` | 5 | `open` · `done` · `room` · `have` · `force(room)` |
| `G.desk` | 6 | `on` · `open()` · `tile({id,name,art,when,page})` · `duck(line)` · `play(gameId,uid)` · `force('huh')` |
| `G.scraps` | 6 | `have(n)` · `give(n)` · `plug(n)` · `list` |
| `G.pranks` | 7 | `ship(id)` · `live()` -> `{id}`\|null · `landed()` · `star(body)` · `answer` |
| `G.visits.call(kind)` | 7 | sets `d.visits.called` |

**Every call to a colleague is guarded** (`G.relay&&G.relay.done`): each job must run in a tree without the others. Wire things up on `ready`, not while being created.
**Events:** `inside{id|null}` 1 · `box{}` 1, the box was used · `phoneGiven{}` 2 · `bondBuzz{buddy}` `bondTaste{buddy}` `bondTorn{buddy}` `bondRefused{buddy,need}` `bondPatch{}` 2 · `patched{v}` 2 · `stroke{buddy}` 2 · `call{id,key,how}` 3, how: rings, answered, dodged, missed, over · `trick{id,n}` `trickIdea{}` `trickLearned{id}` 4 · `relay{part}` `relayDone{}` `relayHome{}` 5 · `desk{}` `scrap{n,kind}` `plugged{n}` `huh{}` 6 · `prank{id,on}` `answer{id,on}` 7. `levelStart`, `levelDone` come from the games.

**Saved** (missing = made on `newgame` or `loaded`, never in `DEF`; unknown names are kept and not drawn), all together under 5 kB:
```
d.bond={v:1,st:'new'|'torn'|'on',buzz:n,t:seconds,all:0}            b.tr={n:0..9,f:day,s:day,g:[day,n]}      d.patches=[{v,lines,day}] last 12          2
d.cottage={v:1,own:{couch:1},put:[['couch',4,-6,2]],wall:[['frame','n',3,1,['CUYAPUP','Beans',12]|['pic','p3']]],on:{lamp0:1},first:1,box:0,cam:[yaw,pitch]}   1
d.phone={v:1,got:1,seen:{VAN:day},last:day,miss:[],biz:id|null,chat:[[who,line,day,hour]] at most 40}                                                         3
d.tricks={v:1,own:{flash:1},cur:'flash',idea:0,bad:0,fights:0}                                                                                                4
d.relay={v:1,open,room,have:{keys,screen,cable,tower},done,home}                                                                                              5
d.desk={v:1,on:0,huh:0,games:{two_hills:{t,m:[1,0,0],day}}}         d.scraps={v:1,got:{7:1},seen:{7:1},hung:{p3:1},sav:0}                                     6
d.pranks={v:1,live:null,owe:0,back:null,backDay:0,said:[]}          d.visits.called                                                                           7
```
The cottage taken down: all of it is kept and stands again in the next one. "Take the cottage down" moves from the door to the last line of the BUILD list inside.

**Money.** Only the eight things in `RES`. The desk is free. One of each thing in the room: 36 wood, 8 stone, 29 fiber, 1 ingot, 3 petals. Pranks 2 and 3 fiber. Nothing expires, nothing nags.
**Controls inside.** Stick, USE, JUMP, BUILD, pause, phone. No THROW, DODGE, SNEAK, BOND, moves or compass in the cottage; in the relay room everything but BOND. Touch targets 44 px or more, text 15 or more.
**Budgets** (targets, nothing measured): room or relay room 65 draw calls, 110k triangles; the yard +2 calls. Nothing allocated per frame. New code at most 260 kB raw without the games (the file is 2.06 MB today).

---

# H. Seven jobs, one tree

Everybody reads LORE.md, this page and CONTRACT.md. New files are yours alone; a new file beside yours takes your file's name as prefix. **A line in a shared file: only the ones in H2, found by the text given there, one hook = one line or one phrase.** Read the file again right before the edit; somebody else may have been in it. No formatting, no moving. Needing another line: name it in the report. Other rounds touch the same old files elsewhere, so small edits are what makes merging possible.
README, CONTRACT, `story.mjs mid|late` and `tests/r7-road.mjs` (a new game to the patch with real steps, prints the clock) are the coordinator's.

## H1. Who does what
| job | owns | first thing to finish | hands over |
|---|---|---|---|
| **GROUND, all at once** | | | |
| **1 inside** | new: `home/inside.js`, `cottage.js`, `cottage-place.js`, `cottage-things.js`, `cottage-models.js`, `cottage-guests.js`, `ui/ui-cottage.js` | the floor, proven (B, last part). Then door, camera, bed, box. Then nine things | `G.inside`, `G.cottage`; `box` |
| **2 bond** | new: `play/bond.js`, `ui/ui-glitch.js`, `ui/ui-patch.js`. Old: `play/player-bond.js`, `core/party.js`, `core/story.js`, `world/finds-trails.js`, `home/ask-pebblits.js`, `ask-parsley.js`, `ask-tub.js` | `G.bond`, `trust` and the starting state for old saves and tests, so that nobody else's test breaks: within the first hour. Then the taste | `G.bond`, `G.patch`, `phoneGiven`, `bondPatch` |
| **3 phone** | all of `ui/phone*.js`, new `core/phone-line.js` | the button and three states, then the transfer. Calls and chat after that | `addApp`, `wantsUp`, `call` |
| **4 moves** | new: `play/tricks.js`, `tricks-flash.js`, `tricks-bike.js`, `tricks-laser.js`, `tricks-hasbara.js`, `ui/ui-tricks.js` | SELFIE FLASH whole, seen and heard, before the second is begun | `G.tricks` |
| **THEN** | | | |
| **5 dungeon** | new: `home/relay.js`, `relay-rooms.js`, `relay-carry.js`, `relay-uncle.js`, `relay-models.js`, `relay-lines.js` | rooms 1, 2 and 4 in grey, clock running. Then room 3, then looks | `relayDone`, `relayHome`, `G.bond.next` |
| **6 desk** | new: `home/desk.js`, `desk-model.js`, `desk-games.js`, `home/scraps.js`, `scraps-list.js`, `scraps-pics.js`, `actors/chars-pics.js`, `ui/ui-desk.js` | the desk stands, patches, scrap 1 opens. Then scraps in the valley, pictures, "...Huh.", the door | `G.desk`, `G.scraps` |
| **7 pranks** | new: `home/pranks.js`, `pranks-back.js`. Old: `home/bottie-visits.js`, `bottie-lines.js` | ONE STAR with his answer and Will's. Then MEETING, THE SIGN | |

**The game is whole after GROUND, without 5, 6 and 7.** Two stand-ins, each one line, taken out by the THEN job named:
- `bond.js`: on `box`, if there is no `G.relay`, Will kneels at the box for 3 s and `patch()` runs. (Job 5 makes `G.relay`, so it goes quiet by itself.)
- `tricks.js`: with the idea had and no `G.scraps`, SELFIE FLASH comes the next time he uses the box. (Quiet once job 6 makes `G.scraps`.)

**Between 5 and 6** (they work at the same time): 5 brings the parts through the cottage door and sends `relayHome`. 6 puts the desk up on `relayHome`, or on `loaded` if `d.relay.home`. 6 calls `G.bond.patch()`; if there is no `G.desk`, 5 calls it. Old saves have the patch already and get desk and scrap 1 the same way, from the hole, whenever they like; the box in their cottage tells them.
**Between 6 and 7:** 7 makes the BOTTIE tile and its page itself with `G.desk.tile`. Without a desk it does nothing.

## H2. The lines in shared files
| file | job | find this | do this |
|---|---|---|---|
| `src/main.js` imports | each | the end of the import block (above `const canvas`) | one import line of your own |
| `src/main.js` list `make` | 1 | `['visits',createVisits],` | behind it `['inside',createInside],['cottage',createCottage],` |
| | 2 | `['ui',createUI]` · `['story',createStory]]` | before the first `['bond',createBond],` · before the second `['patch',createPatch],` |
| | 4 | `['guardians',createGuardians],` | behind it `['tricks',createTricks],` |
| | 5 | `['town',createTown],` | behind it `['relay',createRelay],` |
| | 6 | `['home',createHome],` | behind it `['desk',createDesk],['scraps',createScraps],` |
| | 7 | `['party',createParty],` | behind it `['pranks',createPranks],` |
| `src/main.js` list `order` | 1 | `'story','player'` | `'story','inside','cottage','player'` |
| | 2 | `'party','home'` · `'audio','ui'` | `'party','bond','home'` · `'audio','patch','ui'` |
| | 4 | `'guardians','party'` | `'guardians','tricks','party'` |
| | 5 | `'town','visits'` | `'town','relay','visits'` |
| | 6 | `'visits','interact'` | `'visits','desk','scraps','interact'` |
| | 7 | `'interact','world'` | `'interact','pranks','world'` |
| `core/story.js` | 2 | end of `enter` of `wake`; step `bond`; `text`, `pos`, `done` of step `home` | A2, A3. After the cottage, `home` asks `G.bond.next`; without it "Look inside the cottage" |
| | 7, in THEN | `live.push(b);{const dx` in step `sigils` | behind `live.push(b);` one guarded call `G.pranks.star(b)` |
| `core/height.js`, `world/terrain-space.js`, `world/sky.js`, `play/player-camera.js` | 1 | table in B | table in B |
| `play/player.js` | 1 | `EDGE` in `slip`, the `saving` line | table in B |
| | 2 | `P.bond=b=>bond.start(b)` | `P.bond=(b,o)=>bond.start(b,o)` |
| `play/wild.js` | 2 | `w.staged?Math.ceil(w.maxHp*.3):0` | `w.staged\|\|w.spare?` ... |
| `play/battle.js` | 2 | the line `function lie(w)` | a line behind it: `C.lie=lie;` |
| | 4 | the line `function openUp(w)` | a line behind it: `C.rattle=rattle;C.openUp=openUp;` |
| | 3 | `function buttons(dt){for(let i=0;i<4;i++){` | behind it: skip `i===0` while `G.phoneUI.wantsUp()` |
| `play/battle-buddy-stroke.js` | 2 | first statement of `function joy()` | `G.emit('stroke',{buddy:A.data});` |
| `ui/ui.js` | 2 | the entry `ready:` of `U` | a line before it: `can:()=>G.bond&&!G.bond.on?'CAN':'BOND',` |
| | 3 | anything with `phone` in it | free |
| `ui/ui-hud.js` | 2 | `T(tb.bond._l,b?'STEP OUT':'BOND');` · `['bond','Bond with your buddy'],` · `bond:['bond']` in `NEED` | the button's states (drawn by `ui-glitch.js`) · only when `G.bond.on` · `bond:[]` |
| | 4 | `for(const a of['act','sneak','whistle'])tb[a].style.display='none'` · the last statement of `thumbsT` | USE stays and gets a free place while `G.tricks.cur` · its word and ring |
| `ui/ui-menu.js` | 1 | first statement of `build()` · `const P=G.player.pos` in `mapPage` | inside: `G.cottage.page(...)` · inside: `G.inside.door` |
| | 2 | `bondRow` | `U.can()` |
| `ui/ui-talk.js`, `ui-talk-meet.js`, `ui-notes.js` | 2 | table in A3 | table in A3 |
| `home/home.js` | 1 | `cottage:'Cottage: sleep'` · `if(b.k==='cottage'){const c=await` in `use` | "Go in" · `G.cottage.enter()` when there is one |
| `home/home-friends.js` | 1 | first statement of `update` after the clock | not while `G.inside.in` |
| | 2 | the three strings in `giveHearts` | table in A3 |
| `home/asks.js` | 2 | `return{q,quest:` in `facts` · `return!!P.bond(b)` in `K.bond` | `bond:!!G.bond&&G.bond.on,` · `P.bond(b,{favor:1})` |
| `world/audio-sfx.js` | 2, 3, 4, 5, 6, 7 | the lines `pluck:` · `whistle:` · `dodge:` · `mine:` · `plant:` · `notice:`, in that order | your own new sounds as a line behind it |
| `core/save.js`, `play/input.js`, `core/interact.js`, `home/life*.js`, `home/town*.js`, `ui/ui-css.js`, `src/index.html` | nobody | | styles: a `<style>` of your own, as `phone.js` does. N already arrives as `pressed('KeyN')` (read) |

THROW, DODGE, SNEAK, BOND, CALL inside the cottage: job 1 hides them with its own style by their `aria-label` and eats the presses in `inside.update`, which runs before the player.

## H3. Tests, and what goes first
Each job writes `tests/r7-<job>.mjs` and runs it, and the old ones named here. Pictures at 390x844 and 844x390, pages and the phone also at 1280x720 and 320x568, looked at. Write down what you did not test.

| job | its test shows | old tests | drop first, from the left |
|---|---|---|---|
| 1 | in and out 200 times by day, night, rain, running at the door; save inside, load on the step; asleep in 3 s; a random walker always finds the door; every thing on every side; faint, travel, new game inside; a buddy and eight sprouts come along; triangles of all things on a sheet | `r5-home` `r5-saves` `next-days` `next-screen` `next-friends` | guests but Erin, Louie, Marcus · THINKING CHAIR · patterns of the rug · BASKET |
| 2 | a new game to the taste with each starter, pressed at once, late, never; sneaking only; running away; nobody dies in the ten seconds (200 runs); a faint, a save, a menu in the middle; the word BOND nowhere before the patch (every text on the screen read, on glass, keys, pad); trust by hearts and by moments; the five saves of `r5-saves`, each with `d.bond` deleted, and one saved in step `bond`; three favors | `story early` `next-bond` `next-finds` `next-friends` `next-fight` `next-words` `r5-asks` `r5-saves` `r5-tag` | Marcus' second animal words · the strips over the picture (one flash instead) · it goes off by itself at the door |
| 3 | opens under .5 s in all three shapes; three states; turn the device while it is out, rings, in a call; N, D-pad up and glass; D-pad up in a fight does move one, out of one does not; M opens the map in one press; hang up at every beat of every call; a fight starts while it rings; dodge roll; 50 calls and no memory left; Dip not in PEOPLE; nobody jokes after `lostBuddy` until morning; 200 transfers with full, half and empty party, cut by a tap, a fight, a save: nobody doubled, nobody gone; a caller is never in two places | `next-screen` `r5-screen` `next-days` `next-fight` | the shed · DOG DAYCARE · chat rows past twenty · THE PARSLEY |
| 4 | each move against one, a pack, sleepers, somebody who looks away, a Guardian, Bottie; never below a fifth; a bomb keeps the button; not in BOND, water, air; the idea comes once, after bad fights, and by the sixth; `bosses.mjs` FAIR with and without moves, at most 10 points apart; a fight on glass, keys, pad | `next-fight` `bosses` `r5-tag` `next-throw` | outside uses but the flash · HASBARA · MAZEL TOV LASER |
| 5 | a scripted player with 0, 3, 5 and 8 sprouts, each starter, a buddy without health; a clumsy one (.25 s late, walks into the lamp every time) under 11 minutes; out and in again, save, load, faint in every room; no part can be lost, also when the lead is swapped by phone or pause menu with the tower on its back; the uncle never blocks a door; old save with BOND: off in here, back outside; the hole is outside MEETING's landing spots | `r5-saves` `next-land` `next-throw` `story` | room 3 · chairs and puddles eaten · the line home (they stand there when you come) |
| 6 | desk after the relay, on an old save, with no free wall (the box's corner is always kept); all 25 scraps reachable on foot, dry; plug each; text of every page fits 320x568; names from there nowhere in `src/`; King Bibi stays at the door; hang, take down, load; "...Huh." cut by the stick; a pretend game with done, not done, an error thrown: the valley comes back each time | `r5-saves` `next-land` `next-finds` `lvl-sim` `lvl-look` | SAV's lines · junk · pictures past three · voices |
| 7 | MEETING at 7:59, 20:01, in every quest, with a star on him; a prank over a save, a sleep, a faint; the star in his entrance; THE SIGN gone by sprout, USE, dawn; no line twice | `r5-visits` `bosses 4` `story late` | THE GNOME · D2, D24 · his posts |

**Order.** GROUND together. The coordinator looks at it: a new game to the patch over the stand-in, on glass. THEN 5, 6, 7 together. **First thing to show Will: from the taste to the patch, with a clock running.**
**Never drop:** go in, in half a second · free moving · the uncle stuck in the hole · BOND patched within 20 minutes · old saves · Will answering back · SELFIE FLASH · the transfer · call 1.

| risk | caught by |
|---|---|
| It feels like something taken away, not promised | 20 minutes at most; Will plays it with a clock. If he only misses it, the taste and the crash stay and the patch comes with the cottage (the stand-in is exactly that) |
| The floor outside the map breaks something that measures from home | job 1, before anything else |
| Will's moves make buddies unimportant | never below a fifth, one move, long pauses, `bosses.mjs` |
| Two jobs in one long line of code | H2; edit by phrase, read again first |
| The two friends of the first wild one scare a child of five or bore a player | they give up at 40 m, and pressing the button wins |

---

# I. What needs Will

1. **From the taste to the patch, on your phone.** Were those ten seconds something you missed, or something you wanted?
2. Erin's line when she hands the phone over is ours. Yours?
3. The toilet stands in the living room for good. Yes?
4. Bottie's uncle is a floor cleaner and stays stuck in the Meadow for ever. Is he family?
5. Is SELFIE FLASH strong enough to be fun and weak enough that you still want a buddy?

---

# K. Later, so it is not lost
- **The cable** (THE FIBER, 16 fiber, 2 ingots): from the cottage to a flat iron lid at (8.7,-44) beside THE PILE, lumps travelling in it like mice in a snake. **A seat:** a buddy with trust step 2 plays one WORK GAME a day alone and comes home **backside first**, stuck at the hips, one long wet rude pop. First table: 6 fiber, 4 ore or 3 ingots a day, one more for the right type. All of it as in the old E2, E8 and E9; it needs two finished games first.
- **Bottie:** FORK (his drones in Will's underpants) and THE DEFECTOR in the tower fight, BLAME, BILLBOARD, FOLLOW, the diss track.
- **Flow Pros by phone** ("I've got a job."), pipe jobs around the buildings, the lazy river as a favor at the Rocky River: LORE, decor.md 5.
- **Phone:** KNOCKOUT with the real finishers, LANTERN BAY, CAMERA, the other calls of phone.md 10.
- **Pictures** seven to fourteen. **Room:** the second lot of things, two bigger sizes, the window with the real yard, the wedding book (what is on its last page is Will's).
- **Derek's van starts for four seconds.** Three ZIP hits, wipers, horn, one long fart. DEREK: "...Best four seconds of my life." A favor of its own, for nothing.

# L. What was taken out, and why
| cut | because |
|---|---|
| POWER, batteries, wires; the RACK; bolt and drone's eye as parts | Will: no electricity. One dungeon does it, and it has an uncle in it |
| the three side view worlds, their feel tables and the prototype page | built, or replaced: Will wants every game to be its own. LITTLEGAMES.md and `src/levels/` |
| the FEED and PATCHES tiles, the whiteboard, a log | menus and corners. Two or three tiles, a duck and one line do it |
| new story steps `bed` and `relay` | three lists in the game count steps by number |
| a chalk outline for furniture you cannot afford | the crew that fetches is not in this tree. Later, with BUDDYWORK |
| the crop plot before the hole | it cost minutes on the one road that has a limit |
| a floor of its own height hung over the Lantern | neither carries a thrown sprout. Only the way out if job 1's proof fails |

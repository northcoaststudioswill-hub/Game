# THE DESK, AND FIGHTING BACK

Design only. Nothing was run in the game. Paths are inside `sproutwild3d/src/`. Metres, +x east, +z south.
"(height)" = checked with the game's own `core/height.js`. "(calc)" = a sum. Everything Bottie, Derek and Will say here is OURS, for Will to strike.
The room itself, the worlds and what buddies earn belong to the other designers. What I need from them is in part 9.

**In one breath:** you build a dead desk, you find four things for it, each one switches on something funny. Then you and Bottie play pranks on each other for ever.
You do one, he lands and complains, he does one back, you throw a sprout at it.

---

# 1. The road to a working computer

**Rules.** Parts come in any order. A part you find early waits in your bag (`have`) and goes in when you USE the desk. The step order below is only what usually happens.
No part can be missed. No part needs a visit to be won. The desk is not a story goal: no goal line, no mark on the screen. The duck says what is next (1.2).

| # | part | where from | open when | you do | costs |
|---|---|---|---|---|---|
| 0 | **THE DESK** | the build list inside the cottage. The box COMPUTER stands there from the first minute | a cottage stands and quest is past `plot` | build it | 12 wood, 4 stone, 1 ingot |
| 1 | **POWER**: the van's battery | Derek, an ask (1.3) | the desk stands | three ZIP hits | nothing |
| 2 | **THE BOLT**: Bottie's bent bolt | the hole he leaves when he lands, or Louie's cache number 13 on the Shore, which already holds it | his first visit (quest `sigils`, two days after the first Sigil), or any time by cache | pick it up | nothing |
| 3 | **THE EYE**: a drone's camera | 2 wrecked drones from his DRONES visit (he brings two, three from the third Sigil on) | his second visit | shoot drones down as today, each leaves a wreck | nothing |
| 4 | **THE FIBER**: the cable | you make it | desk and power | sprouts lay it (part 7) | 16 fiber, 2 ingots |
| 5 | **THE RACK**: one server that still blinks | the ruin of the Data Center on the Peak (1.4) | any time, but the Peak is level 17 to 22 | open the door, five sprouts carry it home | nothing |

Usual timing: desk and power around the first Sigil. Bolt and eye between the first and the third Sigil. Fiber any time. Rack around the third or fourth. So a player who wants it has it all BEFORE the tower. One who does not can start after the ending: every source stays open for ever.

**If he was ignored.** The bolt lies in the hole of every landing until you have it. The hole fades after 9 s today: the bolt stays till the next morning.
The eye: no drones shot down after his second DRONES visit? Then Pip has one: "DRONE EYE. Still blinks. 40 petals", one more row in `SHOP`. His speaker drone (A3, part 5) also counts as one wreck.
Old saves: cache 13 already dug (`d.town.tre[13]`) = you have the bolt. Quest past `bottie` = Pip has the eye from day one.

## 1.1 What each step gives, and how it looks half working

The desk: 1.8 wide, .8 deep, .74 high. One fat old monitor .62 wide. One coffee mug. One rubber duck. Under it a hollow where Louie sleeps.
About 2.5k triangles, 2 draw calls (solid, glow). The monitor is one canvas of 256 x 144, redrawn only when it changes, 8 times a second while something moves on it and Will is within 6 m.

| fitted | the screen | the desk | what it GIVES |
|---|---|---|---|
| nothing | black, one crack from corner to corner. You see Will's face in it | duck, mug, dust, a loose plug | Louie sleeps under it. The duck talks (1.2) |
| POWER | left two thirds glow amber. The right third is stripes that crawl | the battery on the floor, two crocodile clips, a fan that ticks | **TODAY**: one picture a day, who is worth a walk: today's big one (`G.wild.big.today`), else a gathering, else today's Guardian, else rain or sun. A photo and a land, no sentence |
| BOLT | the stripes shrink to a hand's width | the bolt is screwed in crooked on top. It sparks twice a minute and says bzzt | **ONE STAR** and **MEETING** |
| EYE | in colour. A green dead line down the middle | a drone's eye on a bent spoon, taped to the top. It looks at whoever moves | **THE FEED** (you see what he posts), **FORK**, **BLAME**, and the help in the tower fight |
| FIBER | the crack is still there. It is part of the family | a cable as thick as an arm goes out of the wall | **RUN**: the first world. Buddies can go |
| RACK | sharp, except one stuck pixel, always pink | the rack on its side as a bench, six lamps blinking. A sprout sits on it because it is warm | **BILLBOARD**, **PATCH NOTES**, all other worlds |
| after the ending | the same | the Big Red Button (part 6) | **FOLLOW**, and you choose what a MEETING is |

Any order works: fit the eye before the bolt and you get the feed first. Without POWER nothing lights; the parts just sit there looking hopeful.
Fitting a part: USE, one tap, .8 s, a spark, one line from Will over his head. Never a card.
- POWER: "It's alive. It smells like Derek."
- BOLT: "That was a feature, not a bug."
- EYE: "It can see me. Great."
- FIBER: "Works on my machine."
- RACK: "Shipped it."

## 1.2 The duck

Programmers explain the problem to a rubber duck. So Will does. Before there is power, USE on the desk = he picks up the duck and says ONE line to it, and that line is the hint for the nearest missing part. Later the duck sits in the corner of the screen and says the same.
- no power: "Derek has a battery. And no engine."
- no bolt: "Something fell off him. It always does."
- no eye: "Those drones have eyes. Two should do."
- no fiber: "I need fiber. For the fiber."
- no rack: "What did he leave of the Data Center?"
- all there: the duck says nothing. It has seen things.
The duck never answers. No arrow, no mark. With the EYE fitted the ruin gets one quiet dot on the map (`G.finds.marks`).

## 1.3 Derek's battery: `home/ask-battery.js`

One more ask in `asks-list.js`. Who: DEREK. When: the desk stands, no POWER yet. It is the only ask that hands you a thing.
- **DEREK:** "You need power? She's got power. She's got nothing else." / "Hit her with a ZIP. Right in the battery."
- Will: [I'll shock your van] [Not now]
- **You do:** step `hit`, target the open bonnet of the van at (266.6,61.2). Three hits with ZIP. Any other kind needs three times as many. Each hit does a bit more: one headlight, the wipers, the horn.
- **Third hit:** the van STARTS. It bounces on the spot for four seconds, both lights, wipers, horn, black smoke in Derek's face. Then it dies with a long fart.
- **DEREK:** "SHE'S ALIVE! MARCUS! SHE'S-" (it dies) "...Best four seconds of my life." / "Take the battery. She went out on top."
- **Stays:** chalk on the windscreen: DROVE IT ONCE. No van parts move, so the tub, the chairs and the solids stay right. Before that evening Derek is the only one who believes it.

## 1.4 The ruin of the Data Center: `world/terrain-ruin.js`

It is not in the 3D game yet. Will's 2D intro: "Under the Peak hummed the DATA CENTER, the machine that keeps the whole valley running."
- **Where:** middle at (-26,-278), ground 84.7, rise 1.9 across 14 x 10 (height). 23 m from the Peak post, 51 from the road, 78 from Bottie's ring. Trees, caches (one at (-24.6,-310.5)) and trails still to be checked.
- **What:** a burnt concrete front let into the slope, 9 wide, 4 high, half buried in snow. A double door of iron. Behind it one room 8 x 6 with ten melted racks, and one that blinks blue. In the middle an empty pedestal with a round hole: a button was here. Somebody took it.
- **On the wall:** DAYS SINCE LAST NUKE: 0.
- **Door:** three PEB hits, or SMASH as a bonded buddy (the finds' gates already work this way: `gateNear`, `hitGate`).
- **The rack:** weight 5. Throw five sprouts at it. They lift it, wobble, go round the corner in single file and are home in three minutes of play, like an expedition (`sprouts-out.js`, one entry with `rack:1`). Two sprouts always stay with you, so you need seven. Fewer: a small "3 of 5".
- Budget: 5k triangles, 2 draw calls, drawn within 130 m. Must not sit in the same frame as the tower fight.
- Bottie's visits already stay 160 m away from his tower, so nothing falls on you here.

---

# 2. The screen you use

USE on the desk: the camera goes over Will's shoulder in .5 s, the monitor fills the view, then the page comes up in the game's own menu style (`ui/ui-desk.js`, page class `.pg`, the gold `.hd` bar with the X). The room stays visible round it, dimmed. The game is paused as in any menu. X, the pad's back button, or a tap beside it: out.

## The desktop: three icons and a duck
| 320 x 568 | |
|---|---|
| gold bar | 50 high: WILL'S COMPUTER, X 44 x 40 |
| FEED | tile 296 x 84, his last post as a small picture |
| BOTTIE | tile 296 x 84, his face. A small star on it when a prank is waiting for him |
| RUN | tile 296 x 84, belongs to the level designer |
| duck | 52 px, bottom left, one line beside it, 40 letters at most |
Sum: 50 + 3 x 84 + 2 x 11 + 14 + 52 + edges = about 440 of 568 (calc). It fits without scrolling, also with a notch.
Held sideways (568 x 320): three tiles in a row, 172 x 150 each, duck under them.
An icon that does not work yet is not greyed out: it is not there. BOTTIE appears with the bolt, and only after the scene where he shows himself (quest `sigils`). With only POWER there are no icons, just TODAY's picture and the duck.
Text 15 px or more. Touch 44 or more. Pad and keys move through `.on` as in every page.

## BOTTIE: one card at a time
- A picture 296 x 130, drawn, of what will happen. Under it the name (17 px) and ONE sentence of 46 letters or less.
- Left and right arrows 44 x 56 at the edges, or swipe. Dots show how many. Six cards at the very most, one or two at the start.
- One button, 296 x 56: **SHIP IT**, with the price in it: a fiber icon and a number.
- Tap: "Shipped it." from Will, the fiber goes, the page closes, the light runs down the cable (part 7). You are back in the room within 1 s.
- While a prank waits for him: the card shows a sprout with folded arms and "He hasn't noticed yet." No button. Never a queue, never a list.

## FEED: one post
- The picture (256 x 144, the same canvas as his billboard) and his one line. No scrolling, no older posts, no comments.
- One button: ONE STAR. After the ending: FOLLOW beside it.
- A new post each morning. It fits what you did, from the save:
 - "Day {n}. Still chrome." (always works)
 - "Fell on purpose. Nine out of ten." (after a visit)
 - "Not crying. Coolant." (you hit him three times)
 - "Grandma lifted a car today. Proud." (always)
 - "My drones quit. Their loss. Their EYES." (after two wrecks)
 - "Who is Louie and why is he trending." (after the billboard)
 - "Sold my tower. To me. I got robbed." (ask `sold` done)
 - "0 followers. It's called exclusive." (until FOLLOW)

---

# 3. What you can do to him

One prank at a time. **It costs fiber, the plant you cut.** That is the joke and the whole economy: no new currency. Reeds give 2, three ZIP on an expedition bring 3, PYTHORN's gift 6.
A prank waits until he next lands. It never runs out. When he has reacted, the next card is free.

| card | needs | price | the sentence on the card | what happens |
|---|---|---|---|---|
| **ONE STAR** | bolt | 2 | "Rate Bottie. Be honest." | Next visit a single gold star hangs over his head on a wire, 1 m wide. He tries to rub it off all visit. It follows him into the sky |
| **MEETING** | bolt | 3 | "Invite him. Say it's a brand deal." | He comes TODAY instead of in two or three days (3.1) |
| **FORK** | eye | 5 | "Copy his drones. Change the flag." | His next drones all fly your flag: Will's old underpants, teal with hearts, .5 x .35 m. When he snaps his fingers one of them drinks from HIM. One drone fewer for you to shoot. He gets thin and grey for ten seconds |
| **BLAME** | eye | 3 | "Find out who broke it. It was Bottie." | Traces a glitched buddy (3.2). The useful one |
| **BILLBOARD** | rack | 4 | "Your picture on his tower." | The board on the tower changes (3.3). Three choices, three taps: LOUIE, your newest buddy, BOTTIE UPSIDE DOWN |
| **PATCH NOTES** | rack | 5 | one of four, they come in turn | One thing about Bottie is changed for one visit (3.4) |

## 3.1 MEETING: calling him down
- Between 8 and 20 h, once a game day. Later the card says "He's charging. Try after 8."
- He lands OUTSIDE the south gate when you come out: at (10,30) or (-10,32), 71 and 73 m from the middle of Sunkeep, 9 to 10 m off the road, rise .1 and .3 (height). He never lands in Sunkeep: that rule stands.
- He is on the way as long as you like, also tomorrow. No countdown. You walk out, you hear the scream, CLANK.
- He does not come in the quests `bottie` and `end`, exactly as today. The card is away then.
- It counts as his visit: the kind is his usual next one. After the ending you choose the kind on the card (a face, a drone, a purple buddy).
- Pays what a visit pays today (10 petals and 1 ore for the drones, 2 hearts for the glitched one). One a day, so nobody can milk it.
- New in `bottie-visits.js`: `V.call(kind)` sets `visits.called`; `why()` skips the day and road tests while it is set; the two spots come before `spot()`. Everything else that stops a visit still stops it.

## 3.2 BLAME: tracing the glitched ones
- Bottie glitched more buddies than the ones you see him do. BLAME finds one: a photo in purple static and the name of a land.
- A purple dot on the map. From 40 m a line of small sparks in the grass leads to it.
- It is `drones.minion(id,0,{wild:1,lv,after})`, exactly his glitched buddy without him: twitching, alone, fights only if you come within 8 m. Light or blows wake it.
- Which kind: one of that land you have not lit yet, if there is one (`WILDS`, `d.caught`). Lands: only those whose post is lit. Level: the middle of the land.
- Awake it is an ordinary wild buddy with .6 of its light already in (as `wear(m,.6)` does today). One or two more sprouts and it joins. And 2 hearts.
- It waits for ever. One at a time, a new one after two days. Nobody can be lost.

## 3.3 THE BILLBOARD
- He puts it up himself after his first visit, so it is his, not ours: a board 15 x 8.4 m between the two antennas on the tower's head, like a hat, bottom 54.5 m over the tower's foot, at (-55,-387). The SOLD sign hangs at 25.5 m: no clash.
- Seen from Sunkeep, the Meadow, the town, the Squire post and the Shore: the hills do not hide it (height). But it is far: from Sunkeep about 34 px wide on an upright phone (calc). From home you see THAT it changed and which colour. You read it from the Peak post (136 px) and in his ring.
- One canvas 256 x 144, two draw calls, 300 triangles, two pictures that flip once a second. Night: it glows. No new light.
- Default: his own face, winking. Yours stays up until he answers with A4, or until you change it.

## 3.4 PATCH NOTES
Will's notes, on the card like a real change log. Each lasts one visit. **And because it is Will's code, each one leaks into something of yours until the next morning.**
| note | Bottie | the bug |
|---|---|---|
| "1.1: Bottie is now actual size." | .55 as big, voice up, falls into his own hole and has to climb | Louie is 1.8 times as big. He loves it |
| "1.2: Removed brakes. Nobody used them." | every walk ends 6 m further, in a bush | your sprouts at home skid round the corners |
| "1.3: Gravity runs twice, for safety." | he gets up, dusts himself, and falls out of the sky again | whenever you jump, a second small dust ring lands after you |
| "1.4: Fixed voice. Fixed voice. Fixed voice." | the last word of every line sticks, three times | every door in Sunkeep and town creaks three times |
Next round starts again at 1.1, now called 2.1. Nothing here changes a number in a fight.

---

# 4. How a visit changes

`home/bottie-visits.js` stays the owner. The desk only answers questions: `G.desk.live()` gives `{id,arg}` or null, `G.desk.landed()` says he has reacted.
- His landing, the leg in the ground, the leaving: untouched.
- In `first()` the desk's line comes right after "you fainted". So a prank is always the first thing he talks about.
- **Will answers.** A line may have `w:'...'`. When Bottie's last bubble is gone, .35 s later Will says it with `G.voice.over('WILL',w,{now:1})` (WILL is already a speaker there). `speak()` adds its length so Bottie waits, and then his face goes to 'angry'.
- Walking past him is still fine. A prank he could not complain about counts as landed when he leaves.
- With no prank on, the thirty old lines go on as they are.
- After every visit he takes note: `desk.owe=1`. That is what part 5 reads.

---

# 5. What he does back

**Rules.** Small, seen in daylight, one at a time, and never on two days running. It comes on a morning after a visit in which a prank hit him: 60 percent, and surely after three.
He himself never enters Sunkeep. A drone drops it off at dawn. He never takes, breaks, blocks, empties or slows anything. Every one goes with ONE thrown sprout (`G.sprouts.mark`) or one USE, and all by itself at the next dawn. No message: you find it.

| # | what you find | how it ends | you get |
|---|---|---|---|
| **A1 THE SIGN** | over the cottage door, crooked, 2.2 m wide: BOTTIE'S HOUSE (GUESTS WELCOME) | a sprout knocks it down | 2 wood. It was a good board |
| **A2 THE FACES** | every sprout at home wears a cardboard Bottie face and does his dab. They are having the best day of their lives | USE on one, or wait. One of them has eaten his | nothing. Regret |
| **A3 THE SPEAKER** | a drone on the wall by the south gate plays his diss track, eight robot bars, quiet, only within 30 m | a sprout | 1 ore, or one EYE wreck if you still need it |
| **A4 YOU, ASLEEP** | the billboard shows Will in bed, mouth open, drooling, and Louie using the pillow. Only if you slept in the cottage | change the board, or it stays: he thinks it is his best work | nothing |
| **A5 THE WALLPAPER** | your desktop is his face with one icon stuck up his nose | hold a finger on his nose for one second. It goes honk | nothing |
| **A6 THE GNOME** | a chrome garden gnome of himself, .5 m, by the well. Its head turns after you. Look away and it is one step nearer the cottage. By evening it sits at your desk | a sprout. It pops into confetti | 1 ore |
First answer: always A1. A2 once and then not for five days. Bodies: A2 is one instanced mesh of 120 triangles, A6 is 900. All together at most 2 draw calls, because only one is ever there.

---

# 6. The tower, the ending, and after

**In the tower fight: THE DEFECTOR.** If the EYE is fitted. In phase 2, first wave, three drones come as always. After 1.5 s one of them drops its red lamp, unfolds the underpants and flies over to Will. The other two are still his.
- So it is two to break in the first wave, not three. The defector gives you its light at once (the 6 health a broken drone gives today), hangs over your shoulder until the wave is done, bows, and leaves for good. It never shoots.
- Bottie, on the hint line: B10 below. Shield, health, damage, waves two and three: not touched.
- In `battle-bottie.js`, only in the branch `waves===1`. Test before and after: `bosses.mjs 4 4 FAIR`, with and without the EYE. It may not move his win rate by more than about 10 points.
- Nobody needs it: without a desk the fight is exactly today's.

**The ending.** Not a word and not a camera changes. "Fine. The feed bows." stays his line. One thing at the back: once the ending is over, the billboard shows everybody who came, drawn from their faces (`U.photos`, eight at most), Will in the middle, until you change it.

**After: FOLLOW.** The feed has a second button. It costs nothing. You press it once. "0 followers" becomes "1". The number is never on screen again, it just stays 1.
- Next time you leave by the south gate he falls out of the sky, says nothing for two whole seconds, puts something down and takes off. It is **THE BIG RED BUTTON** from the Data Center. The one from the pedestal. (His own 2D line: "bzzt. Big red button. Do not press. ...Oops in advance.")
- It stands on the desk, .3 m wide, under a glass lid. Press it: every light in Sunkeep goes out for one second, every sprout jumps .5 m, one of them farts, everything comes back on. That is all it does. For ever. No cost.
- The war goes on, because both of them want it. Now you pick the kind of MEETING, and PATCH NOTES may be put on twice at once (two notes, two bugs).

---

# 7. The cable: `home/home-cable.js`

"The fiber" is both: you cut it in the reeds and it is the line the buddies travel on. Price 16 fiber and 2 ingots, asked on the desk as one tile: LAY THE FIBER.
- **From** the wall of the cottage nearest the desk, .4 m over the ground. **To** THE SOCKET: an old iron cap, .9 m wide, at (8.7,-44), 2.8 m right of THE PILE's middle (6.15,-45.55). Ground 14.0 (height). Check it against the flag at (9.6,-45.2) and the pile's posts.
- Before home level 4 there is no PILE: the socket stands there all the same and things land on the ground beside it.
- The socket was always there. When you pay, three sprouts dig at that spot: CLANK, a cap with a dusty blue light. It is the end of a line of the old Data Center, which ran the whole valley. Where it goes from there: down. Nobody asks.
- **Laying it** is a building site: it needs hands. One sprout pulls the end, each hand more makes it quicker, as with a scaffold. 12 s with one, 6 with three. Nobody throws for 60 s: a stand-in does it, as today.
- **The way:** a search on a 1 m grid inside the wall, round buildings, never through a door or a plot, at most 75 m. It lies ON the ground. Where it crosses the avenue or the space before a door it goes under three planks. No collider: nobody can trip or get stuck. New building on it, or the cottage moved: it lays itself again at once, free.
- **Look:** as thick as an arm (radius .07), green, braided like rope made of reeds, because it is. One mesh, at most 1.5k triangles, 1 draw call, no shadow. At night a faint light along the braid.

**What travels** (all in the vertex shader: up to four lumps, each a place along the line, a size and a colour; nothing is made per frame):
| what | looks like | speed |
|---|---|---|
| a prank | one hot red spark from the house to the socket, then up into the sky from the lantern side as a thin line towards the Peak | 14 m/s |
| a buddy going out | a LUMP the size of the buddy, .25 to .45, in the colour of its type, squeezing along like a mouse in a snake. You can hear it complain | 5 m/s |
| a buddy coming home | the same from the socket's side. It pops out, shakes itself, is a bit too long for two seconds | 5 m/s |
| what they earned | small square lumps, one for each thing, gold rim. They burst out at the socket and fall beside THE PILE as real wood, stone, ore. Sprouts carry them in | 7 m/s |
| his answer A5 | one fat pink lump, the wrong way, laughing | 9 m/s |
| nothing | now and then a tiny white dot. "Ping." | 20 m/s |
**The yard reacts:** sprouts jump over a lump, one tries to sit on it. Louie sniffs the cable once a day at the same spot and lifts his leg: the lump inside stops, thinks, goes on. A buddy asleep on the cable is lifted and put down again.
Off screen or far away: nothing is drawn, arrivals are only numbers.

---

# 8. The lines

For `home/bottie-lines.js`, ids from D1. `|` is a breath. All OURS. Will's answers are his own dry one-liners.

| id | when | BOTTIE | WILL |
|---|---|---|---|
| D1 | the screen works, first time | "You got a COMPUTER? In a HUT?\|Is the straw plugged in?" | "The straw IS the plug." |
| D2 | bolt fitted | "I'm missing a bolt. Don't ask from where.\|...It's my ass. I'm missing my ass bolt." | "I hold it to my ear every morning." |
| D3 | fiber laid | "You're on FIBER?\|What is it, GRASS?" | "Organic." |
| D4 | ONE STAR | "ONE star? I've nuked places for TWO." | "The parking was fine." |
| D5 | ONE STAR again | "Who gives a MIRACLE one star?" | "Verified buyer." |
| D6 | MEETING | "You said MEETING.\|I polished my PIPE for this." | "Could've been an email." |
| D7 | MEETING again | "Nobody ever calls me. They just scream." | "I can do both." |
| D8 | FORK | "Why are my drones wearing your UNDERPANTS?" | "It's laundry day." |
| D9 | FORK, he is being drunk from | "Stop SUCKING! I'm the one who SUCKS!\|...Don't post that." | "Shipped it." |
| D10 | the defector, tower fight | "That one's MINE!\|...That one WAS mine." | "I gave him weekends." |
| D11 | BLAME, you woke one | "You UNGLITCHED it? That was ART!" | "I reverted your art." |
| D12 | BILLBOARD, Louie | "There's a DOG on my tower.\|He's DROOLING on my tower. In 4K." | "That's how you know he likes it." |
| D13 | BILLBOARD, your buddy | "Your little freak got nine million likes.\|I got a COUPON." | "For what?" (Bottie, small: "...A hat.") |
| D14 | BILLBOARD, upside down | "I've been upside down for a DAY.\|My engagement DOUBLED. I'm furious." | "That was a feature, not a bug." |
| D15 | patch 1.1 small | "Why is everything so TALL?\|Why is my VOICE so-" | "You're actual size now." |
| D16 | patch 1.2 no brakes | "I can't STOP! I've been in the LAKE!\|TWICE!" | "Smooth scrolling." |
| D17 | patch 1.3 gravity | "The ground hit me TWICE!\|One of those was PERSONAL!" | "Retry on failure." |
| D18 | patch 1.4 voice | "I'm hot, I'm chrome, look at my big fat... fat... fat..." | "Works on my machine." |
| D19 | after A1 | "I renamed your house. The office approved it.\|I'm the office." | "Then the toilet's yours too." |
| D20 | after A2 | "Your babies wore my FACE. They CHOSE me." | "One of them ate it." |
| D21 | after A3 | "Did you like my track? It took me a YEAR." | "I thought the fridge was dying." |
| D22 | after A4 | "Eleven thousand people know you drool." | "That's my best angle." |
| D23 | after A6 | "You BROKE him? He had a NAME!" | "What name?" (Bottie: "...Bottie.") |
| D24 | desk full, no prank for four days | "Four days. Nothing. No stars, no dog.\|Did somebody DIE?" | "I went outside." |
| D25 | first visit after FOLLOW, he has put the button down | "Somebody followed me. ONE guy.\|I love him. I'd KILL for him." | "Never met him." |
| D26 | after the ending, any day | "So. The war. Same time tomorrow?\|...I've got nothing else." | "I'll put it in the sprint." |

Twenty-six. D13 and D23 have a third beat: `w2` in the row. D9 and D6 are the crudest; nothing is held back.
Things only seen, not said: the notes in 3.4, the feed posts in part 2, the signs in 1.4 and A1.

---

# 9. For the builders

**New files.** `home/desk.js` (parts, state, pranks, answers), `home/desk-model.js`, `home/desk-pranks.js` (one row per card), `home/desk-back.js` (A1 to A6), `home/home-cable.js`, `home/ask-battery.js`, `world/terrain-ruin.js`, `ui/ui-desk.js`. A row in `asks-list.js`.
**Small changes.** `home/bottie-visits.js` (`call`, `live`, `w:`, the bolt in the hole, size and pitch of his body), `play/battle-drones.js` (a wreck where a drone falls, 80 triangles, goes when picked up; a flag), `play/battle-bottie.js` (the defector), `home/town.js` (one row at Pip's), `world/terrain-marks.js` (the billboard's frame), `play/sprouts-out.js` (the rack on its way), `home/life-voice.js` (`o.pitch`).

**`G.desk`** `has(part)` · `parts` · `give(part)` · `fit()` · `live()` · `landed()` · `ship(id,arg)` · `next()` (the part the hints point at) · `answer` (what of his stands there now, or null) · `board(picture)` · `open()` · `force(...)` for tests.
**`G.home.cable`** `on` · `send({kind,type,size,dir,then})` · `length`. The level designer sends buddies and goods with this and nothing else.
**Events** `desk{part}`, `prank{id,on}`, `answer{id,on}`.
**Save** `d.desk={v:1,have:{},in:{},eyes:0,on:null,owe:0,back:null,backDay:0,patch:0,board:'bottie',blame:null,follow:0,said:[]}`, `d.visits.called`. Missing = fresh. The cottage taken down: the desk and all parts are kept and stand again in the next one.

**Together with `house.md` (read after this was written).** We agree on: THE BOX marked COMPUTER from the first minute (the monitor, the mug and the duck are in it), a desk that is a door on two trestles, back to a wall, 2,500 triangles, `G.house.view('desk')` for the camera, `register('desk',...)`, the light on the screen seen through the window.
To settle by the coordinator, my proposal first:
- *Order.* House: machine, power, fiber, on. Here: every part switches something on at once, in any order. Keep this one: a player who stops after two parts already has pranks. "Then it crashes. Then it works" belongs to the first POWER.
- *Power.* House: a ZIP in a wheel. Here: Derek's battery. Keep both: the battery starts it, a ZIP runs in the little wheel afterwards, for looks.
- *Room.* The house wants the cottage at level 2 for the desk. Fine, if that can be had before the second Sigil; else the desk goes into the level 1 room.
- *Hints.* The whiteboard draws the missing part, the duck says it. Same source: `G.desk.next()`.
- *Cable.* The house draws it inside along the skirting, `home-cable.js` outside. They meet at one hole in the wall, .4 m up. It goes to the socket by THE PILE, not into the Great Lantern: the Lantern is not a router.

**I need from the others.** The room: as above. The worlds: one world that runs with FIBER and no RACK, and it is the buggiest one. RUN is their icon, their page.

**Limits.** Desk 2 draw calls, cable 1, billboard 2, ruin 2, an answer 2. In the yard view at most +3 calls and +4k triangles: Sunkeep is the fullest picture we have. Under .1 ms a frame while nothing happens. No text page over 12 words besides his post.

**Order of building.** 1: desk, duck, battery, bolt, ONE STAR, MEETING, the lines with Will's answers. That alone is already fun. 2: eye, feed, FORK, BLAME, A1, A3, A6. 3: cable (the worlds need it). 4: ruin, rack, billboard, patch notes, A2, A4, A5. 5: the defector, FOLLOW, the button.
**Cut first, if it gets too much:** A2, A5, patch 1.2, the second picture of the billboard. **Never cut:** Will answering back.

**Tests.** Parts in three different orders, one with no visit ever answered. A prank waiting over a save, a load, a sleep, a faint. MEETING at 7:59 and 20:01, in rain, with a big one near. Every answer removed by sprout, by USE and by dawn. Cottage moved with the cable down and a lump inside. The desk page at 320 x 568, 568 x 320, 390 x 844 with thumbs. `bosses.mjs 4 4 FAIR` twice.

---

# 10. For Will

1. The battery, the bolt, the eye, the fiber, the rack: right five things? The van starts for four seconds and dies: yes?
2. Bottie wears a billboard as a hat on his tower, all day, seen from home. Is that all right with the look of the Peak?
3. The Data Center gets a small ruin on the Peak. It only existed in words until now.
4. FOLLOW and the Big Red Button as the end of the war: too soft, or right?
5. The socket by THE PILE is an old end of the Data Center's line. Fine as a small fact, or leave it out?

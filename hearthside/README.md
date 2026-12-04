# See One, Send One

A cozy street game in the Sprouts TV world, played in the same real-time 3D as the Sprouts TV cutscenes. It uses the same software renderer, the same low-poly cast, and the same fog, lamps and dithering. The cutscenes are staged live on the street with the Sprouts TV caption strip.

**Play:** open `hearthside/index.html` in a browser. It's one file with nothing to download, and it works on a phone, a computer or a TV.

## Files

- `src/engine3d.js`: the 3D renderer, the shapes and the cast and props, copied from Sprouts TV (`sprouts-tv/src/sprouts3d.js` on branch `claude/gifted-pascal-7d963q`). There are three small changes, each marked `HEARTHSIDE`: any dog's colours and size, and the van and hot tub can be placed anywhere.
- `src/game.js`: the game: the street, the rooms, the people, the hangouts, the menus and the controls.
- `src/shell.html`: the page and the touch controls.
- `src/phone.js`, `chores.js`, `home.js`, `town.js`, `extras.js`: the phone and FaceTime, lawn chores, home life, errands and shops, and everything else (Knockout on the TV, furniture, music, jobs, dogs, Louie's day, sprouts that help).
- `src/town2.js`: the bigger town (diner, gas station, theater, hardware store), date nights and the munchies run.
- `src/home2.js`: decorate mode, paint and floors, Marcus's room upgrades, Derek's deliveries, the favors board, the sprout house.
- `src/louie2.js`, `scenes2.js`: Louie 2.0, and the new cutscenes (pitch nights, Louie's big days, milestones).
- `src/crew2.js`: Erin's garden 2.0, Ruby's sleepover and toy cars, studio sessions with Sav.
- `src/sesh2.js`, `phone2.js`: rain, new sesh spots, game night; the phone's SHOP and THEME apps, more FaceTimes, meme coin 2.0.
- `src/sound2.js`, `polish.js`: settings, ambient sound and new music; the tutorial and save safety.
- `src/feel.js`, `studio.js`, `crew3.js`, `phone3.js`: round 3 (walking, faces and sitting; the game studio and sprout races; the crew; Louie's diary and memories).
- Hook points: later files add features with `on('tick'|'day'|'load'|'use'|'objsOut'|'objsIn'|'drawOut'|'room'|'overlay'|'menu'|'drawMenu'|...)`, so the core in `game.js` stays small.
- `build.py`: run `python3 build.py` after editing anything in `src/` to rebuild `index.html`. It also pulls in `../src/knockout.js`, so Knockout fixes reach Hearthside too.

## The street

Hearthside Street runs east to west, with the houses on the north side. Each house has a fenced backyard behind it, with a gate on the east side.

| House | Inside | Backyard |
| --- | --- | --- |
| Ranger's Cabin | wood stove, rocking chair, books, bed | tent, campfire (lit at sundown, with stories), woodpile, stumps |
| Will & Erin | kitchen, fridge, TV, couch, rig, Louie's bed, bed | Erin's garden: six beds, plus the moonbloom bed that opens at dusk, a hammock and a bench |
| Marcus's Place | plumbing tools, fridge, TV, couch, rig, six dog beds, bed | hot tub (heated by Embers in the evenings), doghouses, dog pool, fetch ball, grill, six bowls |

Across the road are the Great Lantern and Thornback. Marcus's truck is in his driveway. Derek has no house: he only ever lives in the Flow Pros van, on his own lot with an old couch, a grill and spare pipe. The berry meadow, with sprouts hopping about, is at the east end, and the pond is across from it.

Marcus has six dogs: Bear, Biscuit, Nova, Tank, Peanut and Diesel. They're in his yard by day and inside at night. Throw the ball and they all race for it. Louie follows you everywhere.

## A day

Everyone keeps a schedule (`SCHED`). Marcus is out on a Flow Pros job during the day, so the truck is gone then. In the evening he's in his yard by the tub. Derek is always in the van door, and asleep in the van after midnight. After dark the crew comes over for game night: to your place on odd days and to Marcus's on even days. Ranger lights the campfire at sundown. Erin waters the garden in the morning and watches the moonblooms at dusk.

## The phone and Marcus

Marcus isn't around much in person. Mostly he FaceTimes. A call rings a few times a day: answer it (A) and he pitches a business idea, calls you a J, and you both take a dab over video. Dodge it (B) and he spams the crew chat, and sometimes Louie answers instead. He comes over in person on some mornings to fix your plumbing (every third day). Every fourth day is a cookout bake-out at his place in the evening: use his grill. The phone has the crew chat, the J meter (times called a J, and why) and the wallet (shekels). Sell flowers, berries and snacks for shekels from the pocket with Y.

The dogs: PRINCE (who allows it), CHEECH (lying down, very relaxed) and DIESEL (slow) are Will's. BISCUIT, NOVA and PEANUT are placeholder names.

## Home life

- **Will's computer** (the desk at home, WILL-OS): launch a meme coin (20 shekels; pick a mascot: $LOUIE, $PEANUT, $PRINCE, $CHEECH or $THORN). Its price moves every night, Marcus buys in heavy and reports in the chat, and you can sell 25% or buy more. It's play money. You can also work on a project for an hour, for 12 to 30 shekels.
- **Cooking with Erin** (the kitchen counter, when Erin's home): good pasta (once a day), berry pancakes, munchies nachos and dog treats. Louie supervises and gets the first bite.
- **Couch night**: the TV, when it's just you and Erin. Blanket, a show, Louie asleep across both of you.
- **Grow tent** (in the backyard): plant strain seeds (Marcus sends them sometimes after a FaceTime), water it each day, and harvest after three nights. Smoke it from the pocket, or give it to Marcus.
- **Louie, evolved Shiba**: some days you come home to find him at the open fridge (he ate your snack), at your computer (he bought more coin), or watching a nature doc (do not change the channel).

## Out and about

- **Errands with Erin**: Erin's car is in the driveway. Between 9 AM and 7 PM, drive into town with her (Louie's head out the window). Town has six shops: grocery, nursery, pet store (treats and collars for Louie), smoke shop (strain seeds and rigs: recycler, big beaker, e-rig), thrift (caps and coats for Will) and furniture.
- **Fixing up the house**: furniture from town (lava lamp, beanbag, aquarium, monstera, arcade cabinet, record player, Knockout poster, string lights). Use it from the pocket at home, then walk the ghost to where you want it and press A to place it (or B to cancel). Use placed furniture to pick it back up. Erin has opinions.
- **Music**: the record player plays Lantern Lo-Fi, Couch Night or Bake-Out Funk. Marcus's place only ever plays Bake-Out Funk, and the van plays Van Radio.
- **Knockout on the TV**: the real North Coast Knockout cartridge (`src/knockout.js`) runs on any TV. Play it, play a match against Erin or Marcus when they're over (they react either way), or bet 10 or 25 shekels on a CPU fight (a win pays double). The arcade cabinet plays it too. SWAP CARTRIDGE takes you back to the couch.
- **Flow Pros jobs**: at the van between 9 and 4, once a day. Three mini-games at a client's place (find the leak, unclog the pipe, send it), with Marcus supervising. About 12 shekels per round, and a bonus for a clean job.
- **Dogs**: walk any of Marcus's dogs on a leash (one at a time). Take them to the meadow for dog-park zoomies. Teach Louie tricks with treats (SIT, PAW, SPIN, PLAY DEAD and SEND ONE, which he declines). He only does them when he feels like it. Some days the yard dogs get zoomies.
- **Louie's day**: he wants pate before 11 (feed him at his bed, or he will remember it), a walk in the afternoon, a nap in his sunny spot around 1 to 3, and he barks at the mail personally.
- **Sprouts that help** (lightly): pet a sprout and it follows you. A Dew waters beds and the grow tent, a Leaf makes beds grow faster, an Ember warms the hot tub, and a Zip picks berries.
- **Achievements**: 15 goals with shekel rewards, on the phone's GOALS tab.
- **Dreams**: some nights Louie dreams (a giant pate can, Marcus as a cloud, running with the pack).

## Split screen (Will and Erin)

Pick TWO PLAYERS on the title screen, or PLAYER 2 in the pause menu. The join screen is Drawerbound's connector: each device is its own player (keyboard WASD half, keyboard arrows half, and up to four Xbox controllers), and you press A on a device to take a seat. Will is player 1 and Erin is player 2. Player 1 can press Menu to play solo.

Each half of the screen is a whole screen for that player: their own camera, prompts, HUD, pocket, phone, shops and conversations, and their own door fades. When Erin is on her phone, Will keeps playing, and the world doesn't pause. Cutscenes, Knockout on the TV, Flow Pros jobs and Marcus's FaceTime take over both halves, and either controller drives them. Side by side on a wide screen, stacked on a tall one. The pocket, shekels and hearts are shared, and Erin is a player instead of an NPC while she's in.

Keyboard 1: WASD to move, F/Space/Z = A, G/Shift = B, C/R = X, V/T = Y, Q/E camera, Tab phone, Esc menu. Keyboard 2: arrows to move, Enter/L = A, K/right Shift = B, J = X, U = Y, O phone, P menu.

**Rule for every new feature:** player code reads `P` (and the camera, menu, talk and toasts globals). In split screen the game swaps each player into those globals (`swapTo` in `src/coop.js`), so anything written that way works for both players automatically. World code (the clock, dogs, NPCs, visits) runs once per frame.

## Mama and Ruby

Mama (from Knockout: RUNS ON NO SLEEP) and Ruby (curls, pigtails with green bows, pink hoodie) come to visit on day 2 and every fourth day after. Most visits, Mama backs the big white Yukon in at 1 PM, reverse beeper going ("I DID NOT SEE YOU!!"), parks out front, and they're at your house until 3 and in the backyard until 5. Other visits they meet you at the Lantern (Ruby wants to see the big red guy). Ruby runs around, throws a red toy car, and yells NO NAP! and MINE!. Louie hides. Nobody sessions with Ruby around. You can play Knockout against Mama on the TV while she's over. Mama loves snacks and pasta; Ruby loves pancakes, berries and daisies.

## Sav

Sav (from Grok Fable Astra, and the sitcom) lives in the house at the west end: Sav's Place, with a SOLD sign out front, a staged patio and planters out back, and a recording studio inside. He sells houses and makes music on the side. He's a normal guy, and he doesn't smoke, so he's never in a sesh (give him bud and he'll tell you to hydrate). His day: home in the morning, out front for showings until noon, gone from 12 to 3 ("I got a showing at three"), by the Lantern in the afternoon, in his studio from 6 to 9 PM, then the couch. His lines are his own from Astra: "You good? For real?", "Hydrate.", "3 bed 2 bath, nice yard. No portals.", and what he thinks of Marcus, Derek, Will, Erin and Louie. Talk to him twice in the studio in the evening and he plays you a track from his tape (one a day, seven in all: Closing Costs, Open House, Escrow, 3 Bed 2 Bath, Comps, Curb Appeal, Final Walkthrough). The tape then shows up on your record player. He loves pasta, pancakes, sunflowers and daisies.

## Seshes

Every sesh is generated fresh, as a live 3D scene. There are 12 spots: your couch, Marcus's couch, the van, the hot tub, the grill, the old couch on Derek's lot, the bench by the Lantern (at night, with Thornback watching), the meadow at golden hour, Ranger's campfire, the pond at dusk, your backyard bench, and a hotbox in Erin's car. The crew is whoever makes sense for the spot. The lines are put together from each character's voice: the opener, who loads the rig, everyone's hit (with a close-up and the torch glow), a couple of high thoughts (Marcus's business ideas, Will's dev brain, Erin and the moonblooms, Ranger and the stars, Derek and the van), Marcus calling Will a J, Erin shutting Marcus down, and side comments from Louie, Thornback, the dogs or the sprouts. Then a closer.

Seshes start from the rig at home or at Marcus's, from the van, or from the phone's SESH tab, which calls a random sesh at a random spot with a random crew (you end up there afterwards). The SESH tab tracks the spots you've been to, and there's an achievement for all 12.

## Chores

Will mows his own lawn, front and back, and edges his driveway. The push mower and the edger lean on the back of the house by the gate: pick one up with A, walk over the long grass (or along the driveway edges), and put it back with A. The grass grows every night and the edges every other night. Erin notices a mowed lawn, and mentions it when it gets shaggy. Marcus does his own: every third afternoon (4 to 5:30) he's out front mowing his lawn with his own mower, and he'll remind you that he edges his own edges.

## Things to do

- **Talk** to everyone once a day for a heart. **Gifts**: open your pocket next to someone. Everyone loves certain items.
- **Garden**: plant, water, and harvest the next morning: daisies, tulips, sunflowers and moonblooms.
- **Game night**: use the TV when the crew is over.
- **Dab sesh**: use the rig. "See one, send one." Afterwards you get a chill haze for a while, and people say different things to you. The haze can be turned off in Options.
- **Hang in the van** with Derek (and Marcus) in the evening.
- **Hot tub** at Marcus's in the evening.
- **Truck ride**: Marcus drives you and all six dogs down the street.
- **Moonblooms**: watch them open with Erin at dusk.
- **Dogs**: pet them, give them treats, throw the ball, fill the bowls.
- **Sleep** after 8 PM. The game saves when you sleep, when you go through a door, and from the menu.

## Controls

| | Keyboard | Xbox controller | Touch |
| --- | --- | --- | --- |
| Walk | Arrows / WASD | Left stick / D-pad | Stick |
| Go in / out | Up at a door | Up at a door | Stick up at a door |
| Talk, use, pet | Z / Space / Enter | A | A, or tap the screen |
| Run (hold), back | X / Shift | B | B |
| Pocket, gifts, sell (Y in the pocket) | C | X | X |
| Phone (chat, J meter, wallet) | I / Tab | View | Phone |
| Call Louie | V | Y | Y |
| Turn the camera | Q / E | LB / RB | |
| Menu | Esc | Menu | Menu |

On-screen prompts show the buttons for whatever you used last. Movement follows the camera. When the camera swings round behind a house, the stick keeps its old direction until you let go.

## Adding things

- `HOUSES`: each house's colours, its `furn` (the furniture inside, as `[type, x, z]` on an 11 by 7 floor) and its `yard` (the props out back). New furniture types go in `furn()`, and new yard props go in `yardProp()`. Both then get a line in `interact()`.
- `SCHED`: where each person is at each hour.
- `LINES`: what everyone says (`m` morning, `d` day, `e` evening, `n` night, `c` when you're chill, `g` at high hearts).
- `DOGS`: Marcus's dogs. The names and colours are placeholders.
- `ITEMS`: what you can carry, and who loves what.
- `CUTS`: the cutscenes. Each shot has a caption, a camera path and who stands where.

## Round 2 (the dev list)

- **Bigger town**: Erin's car offers RUN ERRANDS (9 AM to 7 PM), DATE NIGHT (6 PM to midnight: the diner, a movie where Will falls asleep, or a night drive with the car radio) and, after 9 PM, a MUNCHIES RUN to the gas station. Town now has a diner (crew breakfast, pie), a gas station (snacks, soda, scratch tickets), a theater (popcorn, a matinee with Erin) and a hardware store.
- **Decorate mode**: pause menu, DECORATE (at home or in your backyard). Walk up to furniture: A moves it, Y turns it, B finishes. Yard furniture (bird bath, flamingo, gnome, patio chair, fire pit, yard lights) goes out back. Louie's bed, the rug and the plants move too; the couch, TV, rig, bed, desk and kitchen stay put because the cutscenes use them.
- **Paint and floors**: buy them at the hardware store, use them from the pocket at home, pick a room (living room, office, bedroom).
- **Room upgrades**: hardware store kits. Marcus builds them the next morning between 9 and noon: a game room (second TV, beanbags, arcade), a dab nook (rig shelf, lava lamp, lights; its own sesh spot) and a garden shed.
- **Furniture on the phone**: the SHOP app. Derek brings it in the van about an hour and a half later (forty feet).
- **Neighbor favors**: a board by the Lantern with three small jobs a day. Finish all three for a bonus.
- **Sprout house**: from the nursery. Sprouts sleep by the door at night and sometimes leave a gift.
- **Louie 2.0**: a new nap spot every day between 1 and 3:30 PM (the couch, a sunbeam, Will's chair, Erin's garden), and he rates your outfits, food, visitors and dabs out of 10.
- **Cutscenes**: Marcus's pitch nights on your porch (every 5 days at 7 PM; back the idea for 20 shekels and see how it goes two days later; the plumbing app and the detail shop get their own scenes); Louie's vet trip, bath day, and meeting Thornback; milestones at 10, 30 and 100 days around the Lantern.
- **Erin's garden 2.0**: roses, lavender, tomatoes and peppers from the nursery, garden salsa to cook, and Erin's garden book (by the beds) with seven goals and rewards.
- **Ruby**: some visit days Mama asks if Ruby can sleep over (the fort, 3 AM, the pickup). Ruby leaves red toy cars around the house and yard; find them and give them back.
- **Sav's studio**: make a beat together on a step sequencer in the evening. Sav names it and rates it.
- **Rain**: about one day in five. The garden waters itself, and the back porch becomes a sesh spot.
- **More sesh spots**: the truck bed (tailgate, evenings), the van after midnight, the back porch in the rain, the dab nook.
- **Game night**: every 6 days Marcus comes over at 8 PM. He trash-talks. He loses.
- **Phone**: SHOP and THEME apps (seven themes to unlock), FaceTimes from the truck, a job, or the couch with all six dogs, and up to three meme coins with pumps and crashes.
- **Settings**: music, sound, ambience, text speed, day length, camera, chill haze, weather, tips, and RESTORE BACKUP.
- **Sound**: birds by day, crickets at night, rain, the street, and a hum near the Lantern. New music: car radio, a night theme, a rainy-day theme, and four records to unlock.
- **First day**: a short tutorial for whichever controls you're using. **Saves**: autosave every minute, the previous save is kept, a backup every morning, and a damaged save falls back automatically.

## Round 3

- **Walking and sitting**: walking is faster. The crew walks where they're going, through gates and doors, and waves and greets you by name. They stop to chat with each other, and sit on benches, stumps and the old couch. Sitting and standing animate. Louie hops up on the couch next to you.
- **Faces**: red eyes after a sesh, sleepy eyes after midnight, Louie's side-eye, and emote bubbles (hearts, a J over Marcus, ZZZ, sweat, music notes).
- **Louie follows better**: he steers around furniture and keeps up. Hold Y to make him stay; tap Y to call him.
- **Will's game studio** (WILL-OS, MAKE A GAME, once a day): pick a genre and a theme (some combos are hits) and decide on a Louie cameo (he wants royalties). Launch bugs happen. Fake reviews are under YOUR GAMES. Sales come in over three mornings, Marcus takes 10% of hits, and every game gets a box on the shelf over the desk.
- **Sprout races**: every 3 days, 3 to 7 PM at the meadow. Bet and watch. Marcus bets on the wrong sprout, and if you win he says you rig everything.
- **Mama and Ruby**: park day at the meadow, Mama's coffee order (talk to her to hear it, make it at the counter, give it to her), and Ruby's drawings on the fridge. Mama rants about her roommate on visits, and sometimes FaceTimes you in the evening just to rant.
- **Sav's open house** every 10 days, 1 to 4 PM: fake buyers, and Marcus pitching them a lazy river.
- **Marcus**: J reasons based on what you actually did, an evening dog walk with all six dogs (Diesel way behind), plumbing emergencies about once a week (urgent FaceTime, siren noises; pay him or he does it free and calls you a J), and FLOW PROS merch at the thrift store.
- **Erin**: sit on the couch with her in the evening for a couch talk (what-ifs or her day). Some mornings she puts on her playlist. New recipes: tacos, breakfast burritos, cookies, Mama's coffee. Louie sometimes steals the food.
- **Phone**: LOUIE (his diary: grudge list and food reviews) and MEMORY (big moments saved with a picture and a caption). The app bar scrolls.

## Knockout (the full arcade version)

- Every TV and the arcade cabinet run the reworked Knockout from the alt line (`claude/adoring-shannon-825i25`, `alt/src/knockout.js`): two-stage supers and full-meter cinematics (Will's HASBARA, Ruby Temper Tantrum, Louie Airlines, Nuke the Data Center), King Bibi, Arcade with the tower, Survival, Trials, Training, rules and difficulty. Hearthside keeps its own copy in `src/knockout.js`.
- **Two players**: in split screen, the TV has KNOCKOUT: WILL VS ERIN. Each player fights on their own controller.
- **The crew reacts** to supers from the couch; Marcus loses it at the HASBARA.
- **Trash talk**: Marcus texts the chat after every match, win or lose.

## Round 4: See One, Send One

- **The name**: the game is now **SEE ONE, SEND ONE** (the folder and street are still called Hearthside).
- **The opening**: a cold open in the slopverse. Will, Erin and Louie escape through a portal; Marcus and Derek drive the van through it at full speed; Sav beams down from the sky; the sprouts and Thornback fly in behind. They land on a street nobody knows. Louie claims a house, everybody picks one, and that night Marcus gives his speech on the couch. Then: back to normal.
- **Meet the crew**: the first time you talk to someone, a short scene with a name card, their slopverse memory and what normal means to them now. Erin's plays the first morning (in two-player too).
- **Direction**: what people want becomes a line at the bottom of the screen ("MARCUS WANTS: HELP ON A FLOW PROS JOB", with where). The phone's NORMAL app lists every want and checks them off. New features add a want with `addWant(id, text, doneTest, hint)` in `src/meet.js`. Turn the line off with Settings, TIPS.
- **Louie's bowl** (at his bed): did he eat or not? He begs at a full bowl. Ask Erin, and she may or may not have fed him. Switch his food on food-switch days (three a week), or he won't touch it.
- **Louie needs something**: Erin says so a couple of times a day. Check on him (talk to Louie); sometimes he really does.
- **Reading**: use the couch after 6 PM: READ A BOOK, or READ WITH ERIN.
- **Erin's flowers** grow out front, one more each day; every few days she finds a **baby sprout** to raise out back. When it's grown it joins the helpers.
- **Marcus's gym** (inside his place): mash to lift, three sets of five. He talks the whole time. Five workouts and Will runs a little faster.
- **Beats for Sav**: WILL-OS, MAKE A BEAT FOR SAV, then give the tape to Sav. Record him in his studio (press on the beat), and mix the files he sends every other day (WILL-OS, MIX SAV'S FILES).
- **Good Homes**: Erin's car in the daytime, GOOD HOMES WITH ERIN. A bookshelf (you can read at it), a floor lamp, candles, a mirror, and more.
- **Erin's humor**: HR jokes, sassy but firm, a good roast.
- **Two players**: every feature from rounds 2 to 4 now runs in split screen. Before this, the split-screen loop skipped the per-frame features: the walking crew, favors, builds, rain, pitch nights and more.

## Mildly aware

Everyone got out of the slopverse and is pretty sure this is real life. They have small doubts. Nobody says the word "game."
- **Hints**: now and then a line is a little too aware ("The fridge restocks every night. I'm not asking questions.").
- **A look at the camera**: sometimes someone nearby turns and looks right at you.
- **The pause**: people sometimes notice you paused ("WEIRD. I LOST LIKE A SECOND.").
- **One-time scenes** (`src/meta.js`, add more with `metaOnce(key, test, shots)`): the edge of the map with Ranger, Marcus repeating his catchphrase, Erin finding louie_final_FINAL_v2.js on Will's computer, Derek and the forty feet, Sav's third bedroom that is the second bedroom, Will and Erin noticing the split-screen line, Marcus after the Hasbara, and Thornback on who keeps the lights on.

## The hangout, robots, garden sprouts, Ranger

- **The hangout**: the empty lot across from Ranger's cabin is fenced off for the crew. Buy pieces at THE HANGOUT sign by the gate (they unlock as you play), place them inside the fence (decorate mode works there too, for both players): picnic table (lunch with whoever's there), cornhole, lounge chair, fire ring (a sesh spot at night), grill (snack in, burger out), a tree with a swing, basketball hoop, outdoor movie screen (after 7), the dab hut, and a little stage for Sav's show. With three pieces built, the crew throws an opening night, and after that Sav and Marcus hang out there in the evenings.
- **Things sit on things**: lava lamps, candles and the new table lamp go on top of the coffee table, desk, counter, shelves and the new coffee and side tables (Good Homes).
- **Little robots**: ten are hidden around the street and in three houses. Find them all.
- **The sprout patch**, out past the meadow: take one sprout of each kind home (one a day). They live in a row by the garden; once a day each helps: DEW waters every bed, LEAF grows them, ZIP picks the meadow berries, EMBER lights the hangout fire and warms the hot tub, PEB digs something up, LUCKY brings luck.
- **Ranger**: a normal guy with a job (8 to 5 on weekdays, home by five, a fire after dark), and his dog Scout, who came through the portal with him. Talk to him and he drops advice in little scenes; they happen to cover how things work (the NORMAL app, Louie's bowl, decorating, favors, the hangout, the sprout patch, money, sleep, rain, the robots).
- **Dialogue**: everyone has more to say, and nobody repeats a line until they've used the rest.
- **FaceTime**: Marcus won't call you while he's standing right next to you.
- Long choice menus scroll.

## Karaoke, dog park, Ruby playdates, more Mama, bedtime

- **Karaoke night** (every Thursday after 7, at the hangout; on the stage if you built one): Sav's banger, Marcus's Flow Pros jingle, Erin's power ballad, Derek's one note from the van door, then Will picks a song and the crew rates it.
- **Dog park day** (Sundays, 2 to 5 PM, the meadow): Marcus texts DOG PARK; all seven dogs plus Ranger's Scout run around. Throw the ball; whoever gets it brings it back. Diesel almost never does. Louie and Scout are best friends.
- **Ruby playdates** (talk to Ruby on visit days): hide and seek (she giggles when you're close) and "Louie is the bad guy."
- **Mama**: more of the roommate and pitbull saga, a Ruby update on every call, Ruby grabbing the phone, and you can call Mama (or Marcus) from the phone's CHAT app.
- **Bedtime**: Will and Erin go to bed together, with Louie at their feet.

## More to buy, fight night, the weekly mow

- **House** (Good Homes): painting, wall clock, neon sign (wall); photo frame, fishbowl, desk plant (these go on tables); armchair, floor cushions, Louie's toy basket, big rug.
- **The hangout** (the sign by the gate): umbrella table, hammock, cooler (a soda a day), tiki torches, foosball table, ping pong table, a sandbox for Ruby, a dog ramp.
- **Fight night at Marcus's**: use his TV when he's home, BET ON THE FIGHT WITH MARCUS. He tells you who he's got before you pick. Then you watch him, not the TV, and work out who won from how he reacts. Bet with him or against him.
- **The lawn grows about once a week** now, and Ranger will tell you about it: once a week, that's the rule.

## Erin's angle

- **Play as Erin** in single player: pick her when you start a new save, or use the pause menu's SWITCH CHARACTER any time. In two-player, player 2 is Erin.
- **When you play Erin by yourself, Will is a neighbor**: his own day (the desk in the morning, the yard, the couch at night, bed after midnight), his own lines, and his own meet card and wants.
- **Her first morning** is hers: she's up first, Will isn't, Louie very much is.
- **The crew talks to her differently**, and she roasts them back (HR is her).
- **Nobody calls Erin. Except her mom.** Marcus and Mama only ever call Will (when you play Erin alone, nobody rings at all, and a burst pipe sends Marcus over anyway). The one person who calls Erin is **KP**, her mom.
- **KP**: calls to ask how Erin's day is going (Erin's answer depends on what's actually happening: the bowl, the flowers, the HR file, Will's games), and they talk books, work, and recipes (she sends you a dish: lemon chicken, brown-butter cookies, tortilla soup). **Saturdays are theirs**: she calls in the morning and you pick where to go together (Good Homes, the bookstore, brunch, the farmers market, thrifting), each with its own conversation and something to bring home. Saturday afternoons she comes by the street, with her own meet scene.
- **Lantern Key Co**: Erin works HR from the desk (her laptop, not Will's; she never looks at his): run payroll (approve or flag the timesheets; Marcus bills for "supervising"), sort email, interview and hire someone, fire someone (nicely, with a snack), and post on **TakTok** (followers, the occasional viral post, and the crew reacting in the group chat). Every roast goes into **the HR file** as a write-up.
- **Her hands-on stuff**: she names her baby sprouts, plants one flower a day in the front bed and picks the color, does Louie's voice when she pets him, and has her own take on things around the street.
- **Her to-dos** (answer Mom, a Saturday with Mom, payroll, a TakTok, five flowers, naming a sprout) and achievements (SATURDAYS, THE FILE, PAYROLL QUEEN, TAKTOK FAMOUS, FRONT BED).
- **Louie follows whoever fed him or called him last.**
- **Her own scenes**: the HR meeting about the tulips, talking to her flowers, catching Louie begging at a full bowl, coffee with Mama and a plan for the roommate, playtesting Will's game, and a book about a guy who doesn't know he's in one; plus KP's first visit, Sav trying to list her garden, teaching Ruby to plant, and Will finding out her TakTok is bigger than his game.

## The street itself: town hall, the paper, the Lantern's glow

- **Town hall**: every sixth day at dusk **Mayor Bibi** (the mayor. Again.) holds a hall at the Lantern. The crew stands in a row, one issue is put to the council, the neighbors argue, and you vote. Votes change the street: its **name** (shows in the HUD), Marcus's speaker (use it to hear what the council decided), the van, the Lantern's hours, the dogs, the fences, mowing, and **who's mayor** (you can elect Louie). Issues come around again so you can change your mind. Works in split screen. Between halls Bibi does a photo op by the Lantern around lunchtime.
- **THE LANTERN LEDGER** (phone: PAPER): a fresh paper every morning. The top story comes from what you actually did yesterday (game nights, gym, calls, roasts, sprouts, Saturdays with Mom...) or from the last town hall; plus briefs, **coming up** (town hall, bake-out, visits, game night, open house, Mom day), classifieds, Louie's horoscope, and the rules the council has passed.
- **The Lantern's glow** (phone: GLOW) is the street's reputation, in the street's own terms: friendships, small wins (everyone's wants), the hangout, town halls, good deeds, nights out. Six levels (COLD, EMBER, WARM, GLOWING, BRIGHT, BLAZING), each with a perk: money, a phone theme, neighbors leaving gifts on your step, the **Key to the Street** (Bibi's ceremony) and the **Lantern blazing** (a cutscene). The Lantern itself glows brighter as the street does.

## Round 6: the mayor's office, campaign season, the night, cards, road trips

- **The Mayor's Office** (a little red-roofed shed by the plaza): the binder of talking points, the comeback tour map, a button that says "NEXT QUESTION", and during campaign season your HQ.
- **Campaign season**: every 18 days (days 14 to 17, election on the 18th). Posters go up; **back Bibi, Marcus (Flow Pros Party) or Louie (the Bowl Party)**; hand out flyers, host a rally (a cutscene), attend the debate the night before, check the polls. Election night is a cutscene with Erin reading the results. Whoever wins is mayor: it changes the paper, who opens the town hall, and Bibi's mood. Back the winner for a bonus. Votes at town hall now also pay a **card pack**.
- **Night**: fireflies in the meadow, by the pond and around the Lantern; a **telescope** on the plaza with **eight constellations** to find (alone, with Erin on a blanket, or with Ranger and Scout); and **night-shift neighbors** (Derek tinkering on the van, Ranger on his rounds, Marcus on "a normal late-night thing") who are awake after midnight and talk differently.
- **Sprout Cards**: 32 cards (the crew, the dogs, the garden sprouts, and the things that make the street the street), with COMMON, RARE and LEGEND rarities and foils. Packs at the grocery (₪12) and from town hall. At the **card table** on the plaza: open packs, view the **album**, **play a round** (pick 3 cards, best of three against a neighbor or Louie), and **trade** spares. HASBARA just wins.
- **Road trips**: take Erin's car out of town (with Louie) to six places, unlocked as you go: a lookout, a roadside diner, an antique barn, a lake, a drive-in, and the end of the road. Each is a little story with a choice and a keepsake; every trip saves a postcard in MEMORY. One trip a day.

## Round 7: the community garden, Ranger's trail, two chairs, Louie's secret life
- **Community garden** (`cgarden.js`): a fenced lot across the street. Six shared beds anyone can plant, water and harvest, plus four neighbor beds (Marcus' peppers, Sav's lavender, Ranger's tomatoes, Mama and Ruby's herbs) you can water for hearts. Put **garden sprouts** or **grown baby sprouts** to work in a bed: EMBER (extra growth), PEB (coins/seeds), DEW (waters), ZIP (waters and picks), LEAF (+1 stage), LUCKY (double harvest). 12 harvests earn a harvest party at the garden sign.
- **Ranger's trail** (`ranger2.js`): talk to Ranger (day 5+): mark four stakes, clear three brush patches, pick the bench spot, then the opening-day ribbon (Mayor Bibi, scissors, Louie runs first). Afterwards hike from the trailhead alone, with your partner, or with Ranger.
- **Two chairs** (`pov.js`): eight Will/Erin scenes, each told from Will's side or Erin's depending on who you play (alternating in split screen); neighbors also talk to each hero differently.
- **Louie's secret life** (`secret.js`): after midnight, the empty dog bed starts five nights of following Louie (Derek's van, the stargazing bench, the podium, the sprout patch, the hollow). Ends with his museum of lost things.

## Round 8: agility, gallery, tools, beauty
- **Louie's agility course** (south lawn, east of the garden): hoop, jump, tunnel, weave poles, pause table. Press each glowing obstacle in order against the clock; ribbons and a podium cutscene on first gold. 3 runs a day.
- **GALLERY** phone tab: postcards, ribbons, Will/Erin scenes seen, garden/trail/museum progress, achievement bar. Plus a dozen new achievements.
- **Mower and edger** now sit properly in the player's hands (arms raised to the handles).
- **Community garden** moved to the open lawn across the street so it is inside the map and clear of the hangout lot.
- **Beauty pass**: sidewalk planters, crosswalk at the plaza, bunting, hedges, birds on lamps, butterflies, window glow at night, puddles in the rain.

## Round 9: Flow Pros, Inc., and the second beauty pass
- **FLOW PROS stand** (`flowpros.js`): Marcus runs a stand between the houses, open Fri/Sat/Sun afternoons (baby dab ₪8, dab ₪15, Flow Pros tee). Closed if Ruby is nearby. First visit is a grand-opening scene (Sav, Bibi's permit clipboard).
- **Job board**: three or four jobs offered a day, two per day: flyer run, van load with Derek, six-dog walk, sponsor shoot, merch box, the books (a sum), and a shift at the stand (read three customers). Titles: Fresh Hire, Intern (3 jobs), Crew (8), Supervisor of Nothing (15), each +₪1 per job. Working the stand pays a share next morning.
- **Beauty round 2** (`beauty2.js`): ducks, reeds and dragonflies at the pond, mailboxes with flags, street signs, benches and bins at the lamps, a wandering sidewalk cat (pettable), drifting petals.
- **Polish**: cutscene cameras are kept at least 2.7 units from their subject outdoors; toasts cap at four.
- **Economy pass**: an instrumented 30-day max-grind run found Flow Pros jobs and agility paying about ₪71/day combined. Cut to about ₪44/day (agility pays on the first two runs only, jobs ₪6-15 plus ₪1 per title).

## Fix pass: clipping, mowing, Marcus's yard
- **Clipping**: removed hedges and north-side planters that sat on lawns, paths and Derek's lot; removed duplicate mailboxes; bunting now hangs between the two plaza lamps only; the Flow Pros stand moved clear of Will's car (board on its right); the garden moved west and a tree moved off the agility course; Ranger's trail rerouted around the berry bushes. New `fixes.js` gives colliders to the garden fence (with a gate), the stand, planters, benches, bins, signs, agility obstacles, card table, telescope and podium. Every outdoor interactable was checked reachable.
- **Mowing**: the mower cuts a swath from your feet to the deck, and grass the mower can't get to (walled in or under yard things) no longer counts. A GRASS LEFT counter shows while you hold the mower. A scripted sweep confirms every patch can be cut.
- **Marcus's backyard** is bigger: 3 units wider to the east and a little deeper, with a third doghouse, a hammock and a bench. His dogs, fetch ball and backyard label use the new bounds.

## Round 10: more cutscenes, no repeats
- **Street moments** (`variety.js`): 14 new random cutscenes that happen while you're outside, at most one a day: the popsicle wagon, Ruby's runaway balloon, pushing Derek's van, Bibi's megaphone, sidewalk chalk, a shooting star, Marcus's road sprinkler, a rain dash, the dogs' great escape, the sprout parade, Sav & the Bucket on the porch, morning fog with Ranger, Ruby's lemonade stand, and Thornback rolling over. Each one only fits its time of day and weather. You see every moment you haven't seen before any repeat, never the same one twice in a row, and each has three versions that rotate, so a repeat plays out differently. Lines adjust to whichever hero you're playing. Achievements: Street Life, Regular, Deja Vu (Not Really).
- **No repeated lines**: `pick()` is now a shuffle bag. Every random line in the game plays out its whole list before any line comes back, and never twice in a row.
- **UI check**: every screen was checked at 1920×1080, 1366×768, 1280×800, 2560×1080 and 1024×768. Toasts now hide (and pause) while a choice menu is open instead of showing through it, and the phone THEME list fits and scrolls instead of running into its hint line.
- **Repeatable scenes rotate whole versions**: the truck ride (4), Derek's van hang (4), hot tub (4 openings and 4 endings), moonblooms (4), passing out (4, hero-aware), bedtime (4 openings, 4 Thornback shots), solo games night (4), game night lines for Derek and Ranger, and every Flow Pros job (3 versions each).

## Cleanup pass
- **Knockout sounds were silent**: `crew2.js` declared a second `noise()` that replaced the one the Knockout cartridge uses for hits and whooshes, so they returned a buffer instead of playing. Renamed to `noiseBuffer()`.
- **Dead code removed**: an unreachable pocket-menu branch, `tvMenuOld`, `c3Beam`, `c3VanAt`, `atHome`, `CHORDS`, `RCOLL`, `placeYard`, `povSeenList`, `rallyShot`, `ribAng`, `introBeep`, Knockout's unused `limb`/`setF`/`WORDS`/`TBON`/`TBL`, `KO2`, `SIDE`, `SE2`, `LOTGATE` and an unused local. Found with ESLint over the built game. Every source file is part of the build; no orphans.
- **Per-frame cost** was profiled: add-on hooks total about 2.5 ms a frame, small next to the 3D renderer.
- **Bot playtest** (`PLAYTEST.md`): blind bots found a Knockout exit crash, Knockout's hidden exit, and that new players pass out most nights. Fixed: X leaves Knockout's title, the bed says when it opens, a late-night reminder, varied Lantern lines.

## Erin's phone games
Erin's phone has a new **GAMES** tab with three mobile-style games she plays every night (`src/egames.js`):
- **SPROUT POP** (match three): 7x7 board of sprout faces. Pick a tile with A, push an arrow to swap. Match 4 for a striped sprout that clears its row, match 5 for a lantern that clears a whole color. Cascades build combos. Hit the target score before you run out of moves. Levels get harder.
- **BLOOM MERGE** (merge + orders): a garden board that stays between sessions. Tap the watering can to grow seeds (the water refills as game time passes), match two of the same flower to merge up the chain (seed, sprout, bud, daisy, tulip, sunflower, moonbloom, lantern lily), then press UP to hand neighbors the flower they ordered.
- **TINY DINER** (cooking orders): grill patties (don't burn them), fry fries, pour sodas (pie unlocks on shift 3), load the tray and serve each customer before their patience runs out. Faster service means bigger tips.

She loves them: a daily login bonus with a streak, ₪ for each new level, chill, happy toasts when she wins, new evening lines, and app notifications in her chat. As Will, the tab says nothing is installed. Talk to Erin on the couch in the evening and she's usually playing; pick WATCH HER PLAY for a cozy couch cutscene (+Erin heart). Five new achievements. Works solo as either hero and in split screen (each player's phone is their own).

## Round 11: fishing, first-week pointers, fresher lines
- **Fishing at the pond** (`src/fishing.js`). Use the pond at the east end and pick FISH. Ranger leaves an old rod there with a note. Time the cast (a full bar casts long, which helps with rare fish), wait for a real bite (pressing early on a nibble scares it off), hit A on the "!", then hold A to keep the green bar on the fish until the catch meter fills. Chill makes the bar a little bigger.
- **Eleven things to catch**, depending on the hour and the weather: Pond Minnow, Sunny Perch, Blue Gilly, Lily Carp, Mud Whisker (night), Rain Trout (rain only), Golden Koi (sunrise), Moon Eel (late night), an Old Boot, Ruby's lost toy car (give it back to her), and **The Professor**, the pond's legend. Ranger tells you about him once you've caught a few fish; he bites at night, only once you know the pond (6 kinds caught).
- **Keep it or let it go.** Kept fish sell for ₪3 from the pocket (Y), make great gifts for Ranger and Derek, or become **fish tacos** with Erin at the counter. Letting fish go gives chill. The phone has a new **FISH** journal with sizes, counts, records and hints for what you haven't caught yet. Four new achievements. Works for both heroes and for both players at once in split screen.
- **First-week pointers.** Blind playtesters rarely found the community garden, the Flow Pros job board, Ranger's trail, the hangout or the telescope. From day 2 to day 9, if you haven't found one yet, a neighbor texts you about it (one a day, late morning) and a soft gold beacon marks the spot for the rest of the day.
- **Fresher object lines.** About twenty things you check often (picked berry bushes, grills, the hammock, the woodpile, the moonbloom bed, fish tank, bird bath and more) now rotate through new lines without repeating.
- Checked the reported indoor snag near the front door: the collision map is clean there.

## Round 12: Ranger's days (tree work, the evening smoke, River)
Ranger's dog is now **River** (was Scout) everywhere in the game. New in `src/ranger3.js`:
- **Walking River.** Every weekday evening after work (about 5:50 to 7 PM) and weekend mornings (8 to 10), Ranger walks River around the block on a red leash. Talk to him on the walk and pick WALK WITH RANGER AND RIVER for a short walk cutscene (River stories, a stick, a squirrel, Louie). +Ranger heart, chill. Once a day.
- **Smoking with Ranger.** After 7 PM, when he's at his fire, use the fire: SIT BY THE FIRE or SMOKE WITH RANGER. He rolls one of his own strains (or you share yours if you have bud, and he likes that more). Pick what to talk about: the slopverse, River, or the stars. Big chill, +Ranger heart. Once a night.
- **Tree work (three minigames).** When Ranger's off work and outside (weekends in the meadow, or right after work), he'll offer tree work once a day:
  1. **Fell:** swing three times low to cut the notch, pick your line so the tree falls into the clear (not on the truck or the cabin), then tap fast for the back cut. TIMBER. A stump stays out past the meadow.
  2. **Buck:** the two-person crosscut saw. Pull when the saw reaches your end, in rhythm with Ranger. Pull early and it binds.
  3. Pays about ₪5 to ₪10 depending on how clean it was, plus 3 firewood.
- **Splitting firewood** at Ranger's woodpile, any time: 30 seconds, hit the crack as the axe sweeps. Clean hits build a streak and speed it up. Half hits need a second swing. River sometimes steals a piece. First round each day pays, plus up to 8 firewood.
- **Firewood** sells for ₪2 and is a nice gift for Ranger, Mama and Derek. Four new achievements (TIMBER, LUMBERJACK, FIRESIDE, GOOD BOY), new Ranger lines.

## Round 13: the DAYS calendar
- New phone tab **DAYS** (`src/calendar.js`). TODAY lists everything happening on the street with start times: Ranger walking River, tree work, Ranger's fire, Marcus's dog walk, bake-outs, the Flow Pros stand, karaoke, dog park day, town hall, the open house, Marcus's pitch, game night, the sprout race, garden work days, Mama and Ruby's visits and picnics, sleepovers, campaign season and election results, movie night (if you've built the screen), moonblooms, stargazing, Erin's game time, and the rain if it's a rain day. What's on now is green, what's done is dimmed. Scroll to an event to see where it is and when it ends. A switches to THIS WEEK: the big events for the next seven days.
- It also shows how much real time is left in the day.
- **How long is a day?** The clock runs only while you're walking around: one game minute is 0.8 seconds (NORMAL), 1.25 (RELAXED) or 0.5 (QUICK), set in Settings. Talking, menus, phone games, minigames and cutscenes pause the clock. A day starts at 7 AM and runs to 2 AM (19 hours), so a day with no time-skipping activities is about 15 real minutes on NORMAL (24 on RELAXED, 9.5 on QUICK), or about 10 minutes if you go to bed at 8 PM. Activities jump the clock forward instead (fishing 5 to 30 minutes per cast, tree work 90, a walk with River 40, a smoke 60, a road trip 4 hours, and so on).

## Round 14: Day 100, the Lantern Festival, and David

The street now builds toward an ending, and you choose whether it ends.

- **Countdown.** The chat counts down to Day 100 (Bibi at 30 days, Marcus at 10, Erin at 3, Ranger the night before), and the DAYS calendar shows THE LANTERN FESTIVAL. On days 95–99 small things are wrong: a clock ticks that nobody owns, Thornback is awake at dawn, the Lantern flickers 7:01.
- **The Lantern Festival (Day 100, from 7 PM).** The whole street comes out. The lines depend on how your 100 days went (Flow Pros, the trail, the Professor, Ruby's car, who's mayor, how close you are). Everyone lets their lanterns go together. Then: **THE END OF DAY 100**.
  - **SEE IT TO THE END** – an epilogue card for each neighbor, the credits, then **YOUR STREET**: a detailed stats sheet (the basics, real time played, money earned, distance walked, every neighbor's hearts, home, the street, outdoors, games, everything else the game counted, and a timeline of which day you earned each achievement). It is kept forever in **YOUR STREETS** on the title screen, and you can save a copy as a text file (Y button). The save is sealed at the ending.
  - **GO HOME TO BED** – Day 101. *"7:01." "...Again, then."* A tall stopped clock appears on the sidewalk with a note signed D. The front flower bed bites. SEE ONE, SEND ONE: BLOOM, LEASH LASSO. A hatch opens, the slop comes up, a slop sprout FLOPs, and Will and Erin go down on their own front step while Louie barks at all of it. You wake in **David's Hour Garden**: falling blossom, ten pale souls, a gold throne, four stopped clocks. David, Oracle of Time, offers a deal.
    - **TAKE THE DEAL** – you stay on the street forever, "on account". Another you, in another timeline, does THE SEEP. You wake at 7:02 and the game goes on with no end. David's clock stays on the sidewalk, ticking forwards, and you can look at it.
    - **NO DEAL** – "Then go back up and do it properly. Bring the dog." *To be continued in THE SEEP.* Your sheet is saved and the save is sealed.
- If you quit partway through the finale, it picks up where you left off.
- New achievements: A HUNDRED DAYS, ON ACCOUNT.

## Dev menu: the scene gallery

**SETTINGS > DEV**, PIN **1111** (type it, or use the keypad with the arrows and the A button). It stays unlocked until you reload.

- **Scene groups:** STORY (the opening, every meeting, the big moments and the two-sides scenes), HOME, STREET, OUTDOORS (River walks, trips, KP outings, hikes), DAY 100 (festival, credits, Day 101 and the garden, both deal endings) and RECENT. RECENT holds the last 30 scenes you saw this session, including the ones that only happen on their own.
- **Nothing sticks.** Before a scene plays, your save is snapshotted. When it ends (including any menu or minigame it leads into), the snapshot is put back and you return to the list. Money, hearts, time, flags and follow-up messages from the scene are all thrown away. If the game autosaves during a scene, it saves the snapshot.
- A scene that only works in a certain place or moment says so instead of playing.

## Round 15: neighbor storylines, and the Seep coming

**Six neighbor stories** (`src/arcs.js`), four chapters each, spread across the 100 days. When a chapter is ready (late enough, and you're close enough with them), they text you. The next time you talk to them, it plays. Each chapter is staged where it belongs, and most have a choice that changes how the story ends.

| Story | Who | Chapters (about when) | The choice that matters |
| --- | --- | --- | --- |
| THE VAN | Derek | The map (10), It starts (30), Packed (55), The road (80) | Go, stay, or "your call, man". Staying leaves a porch on his lot |
| MARCUS'S DOGHOUSE | Marcus | The pitch (12), First client (35), The inspection (58), Open (82) | Invest ₪20 (paid back ₪40) or moral support; by the book or send in Louie. A sign stays out front |
| ONE NIGHT ONLY | Sav | The tape (18), Practice (40), Flyers (62), The show (90, at night) | Your advice comes back at the show |
| RUBY STARTS SCHOOL | Mama and Ruby | Big news (9), The backpack (30), First day (52), Show and tell (76) | Which backpack. Mama gets her own place |
| THE GREEN STAR | Ranger | Counting (14), A new one (38), A name (64), Counted (86), all at night | You name the star (Louie, River, Hearthside, or somebody he lost) |
| THE HISTORY OF HEARTHSIDE | Bibi | The interview (16), Chapter four (42), The title (68), The reading (92) | The book's title. The last page reads out your real numbers |

Finished stories show up at the Lantern Festival (up to three lines), replace that neighbor's epilogue, and get a STORIES page on the stats sheet. Seven new achievements (one per story, plus all six).

**The Seep, coming** (`src/omens.js`). Small wrong things now happen across the whole run, not just the last five days:
- **Day 20:** a purple sprout in Erin's garden that hums.
- **Day 33:** Louie growls at an empty patch of sidewalk (where the clock will be).
- **Day 45:** a man in a black hat at the east end at dusk, gone when you get close.
- **Day 58:** "LOST: ONE (1) HOUR. REWARD. -D." in Bibi's paper.
- **Day 66:** every clock in the house says 7:01.
- **Day 72:** Thornback awake at midnight, watching the sidewalk.
- **Day 80:** Ranger's purple puddle that slides away.
- **Day 88:** the man in the hat on the Lantern bench, and a note: NOT YET. -D.
- **Day 93:** Louie won't go near the front flower bed.

The dev menu has new STORIES (all 24 chapters) and SEEP SIGNS groups. Ideas not built yet, including weekly rhythms, are in `ROADMAP.md`.

## Round 16: pacing pass (from 100-day simulations)

A test now plays all 100 days like a real person would (talks to whoever's around, gives gifts, gardens, works), once as Will and once as Erin, and logs hearts, money, story chapters and quiet days. What it found, and what changed:

- **Hearts filled up too fast.** Before: everyone at 8.5 hearts by Day 15, so the heart gates on stories meant nothing. Now (`src/pace.js`) friendship grows fast at first and slows as it gets close: about 6.5 by Day 15, 8 by Day 40, 9 by the end, with favorites reaching 10.
- **Too much money, not much to spend it on.** Will's project could be worked forever (now: two good payouts a day, then a few shekels). Scratch tickets paid out more than they cost (now slightly less). Two achievements had duplicate names (renamed NEIGHBORLY and COME ON IN).
- **THE STREET FUND.** A jar by the Mayor's office. Put money toward things the whole street gets, one at a time as the days go on, each built overnight with a neighbor reacting in the chat: pond benches (₪40), welcome arches at both ends of the street (₪60), string lights over the plaza (₪90), a dog fountain (₪70), the big fountain (₪180), a birdhouse tower (₪120), and fireworks for Day 100 (₪250). The fireworks show up in the festival. Two achievements.
- **THE WEEK.** Every day of the week has its own thing and its own neighbor, on the DAYS calendar with a chat post that morning. Talk to that neighbor during it for a special line and extra friendship: Monday Reset (Marcus's three goals), Taco Tuesday (Mama on visit days, Derek's van otherwise), Errand Day (Derek's supply run, brings you seeds), Karaoke (Bibi keeps the leaderboard), Night at the Lot (Sav), the Big Day (Ranger's day off), Slow Sunday (your partner). Two new small scenes: Sunday pancakes at home in the morning, and Friday night at the lot after 8. Achievement for all seven.
- **BIRTHDAYS.** Everybody has one (Marcus 17, Derek 27, Sav 37, Bibi 48, Ranger 57, Mama and Ruby on visit days in the 60s and 70s, Erin 84, Will 23 when you play as Erin). On the calendar, announced in the chat; a gift that day counts double. Achievement for five.
- **Guidance.** When a story chapter is waiting, it's on the DAYS calendar ("TALK TO DEREK") and a yellow "!" floats over that neighbor.
- **Bug sweep.** A test walks every scene and uses every object at different days and hours (over 2,000 interactions per hero). No errors.

The dev menu has a new THE WEEK group, and a festival with the fireworks funded.

## Split-screen Q&A

A dedicated two-player test drives both halves with their own keys (Will on WASD + F/Z, Erin on the arrows + L/Enter) and checks the shared experience: shared money, hearts and Street Fund; each player opening menus on their own half while the other keeps moving; weekly hosts, Sunday pancakes, Friday at the lot and Seep sightings triggered by either player; story chapters and their choices started and answered by Erin; the dev gallery restoring both players. Fixes from it:
- **Button hints per player.** Each half now shows that player's own buttons (Erin on the arrow keys sees L / K / J / U, a controller player sees A / B / X / Y), instead of whatever device was pressed last.
- **After a cutscene, the next thing goes to whoever started it.** A choice at the end of a story chapter Erin started used to pop up on Will's half, where Erin couldn't answer it.
- **Place-based events check both players.** Sunday pancakes, Friday at the lot, and the Seep sightings used to only notice Will's position. The hat sighting message goes to the half of whoever saw it.
- **Neighbors move for both players.** When Erin was in a different place from Will, the neighbors around her stood frozen.
- Street Fund props are solid, and the big fountain is a little smaller so it doesn't block the plaza.

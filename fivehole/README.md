# FIVE HOLE — Pocket Lantern vs Mistake Bay, on ice

Arcade 3-on-3 hockey in the Pocket Lantern / Mistake Bay universe, built on the
Rootdeep 64 engine (the same engine, models and roster as the fighter), with
the systems from GOT NEXT and ON TWO.

`index.html` is the whole game: one file, no network, no build tools needed to play.

`HANDOFF.md` is for whoever works on it next: layout, build, tests, conventions.

`LORE.md` is the book of everything: every place, person, line, item and trophy, and what each one is a reference to.

## v0.84 — the hard yards

- **Board battles** (`src/boards.js`): a man with the puck against the wall and somebody on him, and they lock up. Tap SHOOT to dig: with it, you roll off him and go; on him, you dig it out. A direction and PASS kicks it along the wall to that side. A mate who gets there helps, and sometimes comes out with it. Leave it too long and it squirts loose. About three a game in computer-against-computer games; there was nothing to fight for along the boards before. Not over the Link.
- **Mastery** (`src/mastery.js`): each of the eight types has a ladder of ten steps, climbed by playing like one. HC, badge points, two titles, a stick nobody sells, and up to +3 and +1 on that type's two numbers whenever you skate as it.
- **The week**: three bigger contracts, Monday to Sunday, on the Board. All three pays more.
- **Three badges**: MUCKER, ROLLS OFF, BLOCKS THE SUN. And CORNER BOOTS, VELVET, TOFU (a goal effect), a career ladder for battles, and a toque, a scarf and a sweater you can only earn.

Probe `v84`.

## v0.83 — out the back, and a man in front

- **The back yard** (`src/yard.js`): buy the lot behind the crib from Edric and there are seven more things to put in it. THE SHOOTING PAD (five targets, thirty seconds, a game of its own), THE FIRE PIT (sit down and two of the cast are there, a different two every night, with something to say), THE FLAG FENCE (a flag for every rink you hold on the Coast), YARD LIGHTS, THE JUKEBOX (pick what plays at the Pond and in your games: three new records), SNOW YOU (Ruby made it), THE IGLOO (+2 PASSING).
- **The night market**: Bobby Ratchet, on the bank. Four things a night at 30% off, from up to two ranks above yours. Haggle once on each: half price, or back to full.
- **A man in front** (`src/mates.js`): when the puck is up high, one of them goes and stands on the keeper's toes, and a keeper who can't see it saves less. In test games with you carrying, there is somebody at the net 10 to 14% of the time (it was 3 to 4%), and about 1 shot in 20 goes through a screen.
- **They talk**: MAN ON, TIME, I GOT HIM. Only when it is true.
- They look for you a little more when they have it.
- Fixed: under about 13 frames a second, bodies in some poses could fly apart. They hold together now however slow it gets.
- Tried and left out: having teammates search for clear ice, come short, or cut away from a marker. None of it left anybody open more often than they already were (about 60% of the time in their zone).

Probe `y83`.

## v0.82 — goals worth scoring, and left-handers

- **The net** (`src/party.js`) is string now, and it gives where the puck hits it. The puck stays in the net after a goal (it could bounce back out).
- **It's your goal, skate it off**: the left stick goes where you like while you celebrate, SHOOT goes to the next celly you own, and if you hit the glass at speed you jump into it.
- **The last one**: everybody piles on whoever scored it, and the camera goes in for it. The man over the boards jumps for goals, and your keeper puts his glove up.
- **Replays**: four seats (the boards, behind the net, the slot, the roof), a different one each time. It slows right down as the puck goes in.
- **Left-handers**: SHOOTS LEFT in the builder. The whole man and every move are turned over. Twelve of the cast shoot left.
- **More body and style**: six more heads of hair (flow, mullet, afro, mohawk, braids, undercut), five beards, eight extras, SKATES LIKE (any type's stride, whatever type you are) and STANDS (five ways of waiting about).

Probe `r82`.

## v0.81 — a skater of your own, seven crews, and a real stride

The wrap around the game now works the way GOT NEXT and ON TWO do it.

- **Build your skater** (`src/career.js`): height, weight, one of eight types, a signature, where you came from, and twelve points to place. What you are sets a ceiling for each number (small is quicker, big hits harder); HC takes each one there in ten steps, and gear goes on top. Every build gets a name. Seven places to come from, one perk each. Players from before this, and roster players, keep the old numbers until they rebuild. The first rebuild is free, then 500 HC; HC, Respect, gear and upgrade levels all stay.
- **TAKE THE COAST** (ON TWO's Run the City): seven crews hold the rinks. Beat one at home and your flag goes up there, and you learn its captain's trick (one on at a time, it goes off by itself). Once a day one of them can want theirs back.
- **Messages**: the cast text you when things happen.
- **The stride**: the drive leg goes out and back until it is nearly straight, the other one takes all of him, and the first three steps are short and quick with snow off each. The outside skate really crosses over in a turn. Backwards sits right down and carves.
- **Crossovers**: hold a turn with your feet going and you keep your speed (it used to cost about 10%). Coast round it and you still lose some.
- **Speed**: the camera opens up as you go faster, and thin streaks go by at full tilt.
- Fixed: a player on the other side could also be sitting on their bench as his own spare.

Tried with the computer driving a build that upgrades as it goes, 66 to 148 games a crew: 86, 74, 53, 50% against the first four; 49 and 41% against the last two. THE ADMINISTRATION was 32% and has been eased since; that has not been measured again. A person will do better or worse than that.
Probe `c81`.

## v0.80 — goalies, rare drops, and gear that does something
- **Saves:** WINDMILL glove grabs, THE SPLITS, a head-first PADDLE save, stacked pads and kicks, picked by where the shot's going. Kick saves and stacks used to hang in the air; every pad is on the ice now.
- **The second effort.** A stop that leaves a rebound puts him on his knees reaching for it. He can rob you on the second one or smother it.
- **Four keepers.** Merv naps and takes up most of the net, Pappy stands up and swings his stick, the Elder doesn't move till he has to, Thornback goes everywhere and so does the puck. Pappy and the Elder used to be backups who never played; either one of a side's two can turn up now, and you can ask for yours at the Pro Shop.
- **Kit for your keeper:** 6 masks, 6 sets of pads, 4 gloves. A little better on the shots they're for.
- **Rare drops.** After a 3-on-3 win there's a chance of something found nowhere else: two at each rink, 12 in all. 12 in 100 at the Pond up to 32 on the First Ice, and never more than seven wins between them.
- **Gear that changes how you play:** 5 sticks and 5 pairs of skates that do something and cost you something. THE HOOK pokes further, THE WHIP loads faster, ROCKETS go faster and tire you sooner. Eight are rares, two are in the shop.
- About as hard to beat as before: level at the Pond, 1 to 4 more stopped in 100 at the Lot and the Dome (roughly 200 minutes of simulated play each).

Checked on the test rig with pictures of every save, and `k80.js`.

## v0.79 — two pads, three moves, and sticks that bend
- **TWO PLAYERS** (Pond menu): press A on the other pad and you're in. 1 ON 1 on half the ice, 2 ON 2 and 3 ON 3, against each other or on the same side. P2 picks a skater on their own pad. EVEN SKATERS brings P2 level with P1. The camera stays as close as it can with both of you in it, each pad shakes for its own hits, RUN IT BACK keeps the all-time score.
- **Three new moves**, bought at the Pro Shop or earned on the Road (steps 18, 24, 32), free to try in FREE SKATE:
  - **KICK TO STICK** (LB + A · B key · DEKE twice): back to the skates, kicked up ahead, and gone.
  - **SLAPPER DRAG** (wind up, then LB · L key · DEKE): he goes down to block it and you go round him.
  - **THE LONG REACH** (LB + RB · N key · DEKE + PASS): one hand, way out wide. In tight it tucks in behind a keeper going the other way. From in alone it scores about 1 in 2 at the Pond, 3 in 10 at the Dome.
- **Shots:** the blade comes down through the puck before it follows through, the shaft bows and whips straight, there's a proper backhand, and holding SHOOT for a pass has you wound up waiting.
- **Passes** look like what they are: hard ones driven, saucers scooped, drops left, backhands swept.
- **Fixed:** computer skaters walked into the front of the net when the puck was behind it. They go round.
- **Fixed:** rink stars. Any finished 3-on-3 gave you WIN THERE, even a loss, since v0.75.

Checked on the test rig with two pretend pads, `d79.js` and `c80.js`.

## v0.78 — hits you can feel
- **A check stops the man who throws it.** He used to keep driving for a quarter of a second after it landed and ride along with whoever he hit, ending up stood on top of him. Now he plants, drives up through him and rocks back on his heels, and the other man goes.
- **Getting hit has a direction and a size.** From the front you fold over it, from behind your head snaps back, from the side you bend round the shoulder. Hard ones take you off your feet. Nobody ends up inside anybody.
- **YARD SALE.** About once every seven minutes of play a hit is big enough that the stick and gloves go flying. They lie there till he gets up.
- **Pokes are a lunge** down the length of the stick, with chips off the blades when it lands. The man who loses it gets his stick knocked aside and looks round for the puck.
- Hits happen as often as they did (about 3 knockdowns a minute between computer skaters) and win rates haven't moved.

Checked on the test rig, filmed frame by frame, and `h78.js`.

## v0.77 — somebody go and get it
- **Computer skaters go for loose pucks again.** Since v0.69 the man picked to go was told to keep his spacing between decisions, so he got pushed off the puck he was going for. In simulated all-computer games about a quarter of live play was a puck nobody touched, once for three and a half minutes. It's now next to none, and shots went from about 6 a minute to 8 to 10. Checkers close on the carrier properly too.
- Still no bunching: two men from the same side on the puck 1% of the time or less, over hours of play.
- A computer carrier wedged against a keeper steps out sideways.
- Win rates, everything owned, computer driving (70 to 90 games a rink): Cage 88%, Dome 86%, Valve Works 64%, First Ice 31%. These replace the ones below.

## v0.76 — weight: the dekes, the shots and the puck, again
- **Every deke is four beats now:** sell it the wrong way, plant on the outside skate, bring the puck across with the whole man, drive out. Deke, toe drag, between the legs and spin-o-rama all redone. A toe drag used to carry you about 4 feet sideways; it's 11.
- **The puck stays where you put it.** After a toe drag or between the legs it used to snap back across your body in a twentieth of a second. It moves at the speed of hands now, always, including a pass gathered in off the skates.
- **Shots load and drive.** Down on the back leg, coiled; through it onto the front knee; the back skate kicks up behind and you ride it out.
- **The puck is a disc.** A hard bounce or a bad landing can stand it on its edge: it rolls, curls off line, wobbles faster as it falls, and lies down.
- **Edges.** Turns drop the hips in and keep the shoulders level. Stops sit right back against it. Snow comes off the skate you push from, and quick hands leave a faint streak.
- Balance, measured again with more games (computer driving, everything owned, 86 to 129 games a rink): Cage 73%, Dome 70%, Valve Works 52%, First Ice 31%.

Checked on the test rig, stepped by hand and filmed frame by frame, and `q76.js`.

## v0.75 — two more rinks, and rink stars
- **THE VALVE WORKS** (opens at IMMORTAL): pipes, furnaces, a valve wheel behind each net. One of four vents rumbles, glows and blows every eight seconds. Be on it and you're shoved off and lose the puck. Off over the Link.
- **THE FIRST ICE** (opens at FOLKLORE, 16000 Respect): standing stones under the northern lights. Nothing slows down on it, and a stone lights for every goal.
- **Why:** a skater with everything had nothing left that was hard. (The win rates first given here came from too few games. Better ones are under v0.76.)
- **Rink stars.** Win, win by 3, a hat trick, a shutout, win on LEGEND: five at each of the six rinks. Each pays once, and all five gets you that rink's sweater. 10, 20 and 30 stars get a trail, a goal horn and the Elder's own skates.
- Two ranks past IMMORTAL: FOLKLORE and OLDER THAN THE POND.
- After a goal, the two who skate over take a side of the scorer each instead of standing in each other.

Checked on the test rig with pictures, and `s75.js`.

## v0.74 — more to earn, and how it fits together
- **Skates are gear now.** 13 pairs, from THE RENTALS to FIRST ICE, each with something in it (ZOOMERS are +6 SPEED) and its own look. A colour from the closet still goes over the top. **9 more sticks**, 4 tapes, 4 pucks, 3 steels, 8 more clothes.
- **Three new kinds of thing.** GOAL HORNS (10: what plays when your side scores), GOAL EFFECTS (10: confetti, lanterns, a fountain of pucks, raining perch, northern lights) and TRAILS (10: what comes off your blades at full tilt). All in the Pro Shop, and picking one plays it.
- **Upgrades reach perks.** At +9, +18 and +30 an attribute gives you a free level of a badge.
- **Badges reach LEGEND.** Not for sale: ice one out, then do the thing it's about enough times (20 one-timers, 120 checks). One more level, and it turns pink. 4 new ones too: PUCK HOUND, FREIGHT TRAIN, SOFT HANDS, DRAW KING, for 21. The menu starts with HOW THIS WORKS.
- **Career ladders.** 16 of your numbers, six steps each, paying up to 1500 HC. What you've already done counts.
- **The collection.** Every kind of thing, counted. Half of a kind pays, all of it pays more.
- **The Road is a hundred steps** (was forty).
- **EVERYTHING YOU CAN EARN**, near the top of the Pond menu, has all of it in one place and says where it comes from.
- 4 more cellys, 4 more emotes, 11 more titles, 8 more trophies.
- No offside in your very first game: skating straight ahead was getting new players whistled within seconds.

Checked on the test rig with pictures, and `g74.js`.

## v0.73 — the Road, and a home you can do things in
More to earn, with new animations as the best of it.
- **The Road.** Forty steps, climbed with Respect, so every game, drill and odd job moves you along. Every step pays something you keep: 8 cellys, 8 emotes, 7 pieces of clothing you can't buy, 3 things for the crib, 5 titles, badge points and HC. The signpost is on the bank; it's also top of the Pond menu, and the results screen tells you when a step comes up. Pick up a new move and you do it on the spot. The Respect you already have counts, so there may be a pile waiting.
- **10 new cellys and 14 new emotes**, 18 and 21 in all: ROW THE BOAT, RIDE THE STICK, BELLY SLIDE, SHEATHE IT, THE CONDUCTOR, STILL MAD, PUSH-UPS, ZOOMIES... **Locker Room > CELLYS AND EMOTES** has every one, and plays it for you while you look. The cast now celebrate with all of them too.
- **Things to do in the crib.** THE HEAVY BAG (hit it as the ring closes, fifteen seconds), THE GUITAR (it plays; you hit the big ones), FIVE HOLE '86 (a whole little cabinet game), THE HOT TUB (a soak is +3 STAMINA for the day), THE FISH TANK (everything you've caught, swimming) and THE SWEATER WALL.
- **Outfits.** Nine of them. Wear every piece for a bonus; three come with an emote. Closet > OUTFITS puts a whole one on.
- **18 titles**, shown under your name and on the VS screen.
- **4 new badges:** CLUTCH, EDGE WORK, SECOND WIND, SHIN PADS. **9 new trophies.**
- Fixed: the SNOW ANGEL emote had been lying under the snow since the legs got longer.

Checked on the test rig with pictures of every new animation and each thing at home, and `e73.js`.

## v0.72 — no press gets lost
- **Fast monitors were eating button presses.** The game steps 60 times a second, but the screen can draw 120 or 144. A press that landed between two steps was kept for some buttons and thrown away for others. Measured on v0.71 at 144 Hz: P1's pad lost two of every three RB presses (saucer, drop, poke) and half the LT releases (spin); couch players P2 to P4 lost two thirds of everything. At 30 frames a second those buttons fired twice instead.
- **Presses in a hit freeze count.** A press made while the game was frozen on a big hit used to vanish for everybody. It now goes through when play moves again.

Every press now reaches the game exactly once at 30, 60, 75, 120, 144 and 240 Hz, for P1 and the couch (`i72.js`).

## v0.71 — polish: faces, chirps, names, ice
Watched full games on the PC and phone layouts and fixed what looked unfinished.
- **Faces in the portraits.** Since the legs got longer (v0.55) every portrait was framed on the chest: the VS screen, pick cards, fight bars. All 42 of the cast have their heads back, dogs and turtles included.
- **Chirps you can read.** Speech bubbles were drawn with the game's thick dark outline on dark letters, so they read as a smear. Now a rounded bubble with a tail, up to two lines, clear of the scoreboard, the big banners and each other.
- **Names don't pile up.** Yours is placed first, then the puck carrier, your mates, theirs. One that would land on another steps down a line; if there's no room it's left off and the ring does the job.
- **The board matches the rings.** Your side blue, theirs red, and the pass arrow blue.
- **Nobody blocks the camera.** Your own keeper, or somebody cutting right in front of the lens, goes see-through.
- **Cleaner ice.** Skate marks are lighter and fade sooner, and hockey stops leave a dusting instead of white stripes.

Checked on the test rig with pictures from both layouts, and `p71.js`.

## v0.70 — three on three, played like three on three
Read up on how 3-on-3 is coached (keep the puck because you may not get it back; man to man, goal-side, protect the middle; angle the carrier; the last man back plays the pass) and taught the computer skaters each of them.
- **Keep it.** Computer carriers take far fewer hope shots through traffic. In the attacking end with a man on them and nothing on, they put it back to the high man (if he's inside the zone) and go again.
- **Man to man.** One defender is on the puck. The other two each take one of the men without it: the one of theirs nearest the net goes to the one of ours nearest the net, goal-side and a shade to the middle.
- **Angling.** The man pressuring comes at the carrier from the middle of the ice, so the boards are the only way left.
- **The last man back against two** stops chasing the puck: he sits between the two of them nearer the net, takes the pass away and leaves the shooter to the goalie.
- **Offside, loosened for the computer.** v0.68/v0.69 left computer games with almost no offence: mates waited too far behind the line, so the carrier went in alone against three. They now ride the line and go the moment the puck is over; the carrier only holds up for a mate who is properly inside.

Same two-minute game between computer teams, before and after: shots a minute 15.8 (v0.67, no offside) / 2.2 (v0.69) / 11.5 (now); puck in an attacking end 64% / 37% / 76%; three or more on the puck 13.8% / 1.7% / 3.4%. A second game agreed (9.8 shots a minute, 72%). `t70.js` fails if the offence dies again.

## v0.69 — one man on the puck
You said everybody goes for the puck at once. Measured it first: with a person chasing the puck the whole time, three or more skaters were on top of it 27% of the time and two teammates were within a stride of each other 36% of the time.
- **One goes, the rest play a spot.** On a loose puck only the nearest skater on each side goes for it. When the other side has it, one man pressures. The second-nearest only joins when the nearest is a person who isn't going (standing off or skating away). Two computer skaters never both chase.
- **Working room.** Anyone who isn't the one going keeps their spot clear of the puck and clear of their teammates: if where they're headed is on top of a mate, a mate's spot or the puck, it moves out to working room on the side they're already on.
- After: three or more on the puck 5% of the time (was 27%), teammates bunched 7% (was 36%). In an all-computer game teammates bunched 13% (was 22%). Goals and shots still come at about the same rate in the samples.

Measured on the test rig; `s69.js` keeps it measured.

## v0.68 — who's who, offside, fights with room, and legs that don't quit on you
From your notes after v0.67.
- **Running out of LEGS doesn't stop you.** The turbo speed used to switch off the instant the bar emptied, and a spent skater folded over as soon as he slowed. Now the extra speed bleeds off over about a second, turbo comes back sooner (at 16, was 26), a spent skater only folds over when you've let go of the stick, and skating into someone lying on the ice eases you round him instead of stopping you dead.
- **Fights have room.** The fight was still spaced for the old shorter bodies. The two now stand about 40% further apart, never closer than arm's length however far a punch lunges, everyone else backs well off and nobody stands between the fight and the camera, and the camera sits higher and further back so heads aren't cut off.
- **The faceoff starts from straight overhead** and comes down to your normal camera as the puck drops.
- **Offside.** Team games now have it: the puck has to cross the attacking blue line before any attacker does. If you're in ahead of it you get OFFSIDE! GET BACK over your head; if the puck crosses while a teammate is still in there, it's a whistle and a faceoff outside the line. Computer skaters wait at the line, carriers hold up for mates to clear, and they don't pass to a man who's over it. About one a minute between computer teams on the test rig. Off in 1 on 1, half ice, drills, shootouts, the Pond and online. OPTIONS > OFFSIDE turns it off.
- **Who's who.** Looked at what players of the big sports games complain about: dull rings, opponent colours too close to your own, losing your own man. So: your side is **blue**, theirs is **red**, you are **gold**, whatever anybody is wearing. Each skater stands on a filled pad of that colour with a thick bright rim. **Whoever has the puck** gets a white ring pulsing round the outside and a white dot over the head. **Names sit under the ring** in the side's colour instead of over the head; over your own head there's just the arrow.

Checked on the test rig with pictures of a fight, the faceoff and a full game, and `v68.js`.

## v0.67 — skating that looks lived in
Watched a full game through the game camera, then added three things real skaters do.
- **Stride, stride, glide.** Nobody pushes without a break. At a steady cruise without the puck, skaters take a few pushes and then coast on both skates before the next ones.
- **Out of legs.** A skater low on stamina skates more upright with the chest heaving and the head dropping. Fully spent and stopped, or at a whistle, he folds over at the waist with the stick across his knees.
- **Bracing for the boards.** Coming into the wall with speed, a skater sits back on his skates, bends the knees and turns a shoulder to it.

Checked on the test rig with side-on pictures of each, and `r67.js`.

## v0.66 — brushing by
You said bodies should react to players brushing past instead of clipping.
- **Skaters feel each other.** When someone goes by inside arm's reach, each skater leans off them, turns that shoulder in, tucks the elbow and glances over. The closer the pass, the more they give.
- **Shoulder room.** Two skaters who are just skating ease apart to about a shoulder's width more than before, instead of standing in each other. Hits, pokes, pins and faceoffs are unchanged: a check still reaches.

Checked on the test rig with pictures of two skaters passing shoulder to shoulder, and `b66.js`.

## v0.65 — hits, falls and bodies that don't overlap
Filmed an open-ice hit, a hit into the boards and a poke check from the side, frame by frame.
- **The hitter stops on the hit.** A check that puts someone down used to leave the hitter at full speed, skating on over the body. Now the hit takes most of his speed and the man he hit goes further.
- **Nobody stands on a fallen skater.** Someone lying on the ice takes up more room: skaters are eased off his legs instead of standing in them.
- **Fallen skaters stay inside the boards.** A body lying by the wall used to poke through it. It now lies clear of it and is back at the normal distance once it's up.
- **Tripping over a fallen skater works again.** It broke quietly when the space around each skater got bigger (v0.57): nobody could get close enough to trigger it. Skate at a man who's down at full speed and you can go over him. The one who just hit him is safe for a moment.

Checked on the test rig with pictures and `h65.js`.

## v0.64 — the stick in the hands, and the puck on it
Filmed every stick move from behind (how you play it), from the front and from the side.
- **No more stick across the back.** Two things were drawing a stick over the carrier's own back: the see-through outline of the carrier's stick (meant to show it through *other* players) was nearly solid, and the butt end stuck out past the top hand through the body whenever the skater crouched. The outline is now faint, and the stick ends at the top hand like a real one.
- **Hands lower.** The top hand holds the stick at the belt on the off side instead of up at the chest.
- **The puck rides a little further out front** when you carry with two hands, so the stick has room.
- **Sticks go to loose pucks.** Any skater within a couple of strides of a loose puck puts the blade out to it before it gets there.
- **Dekes start with a lie.** The head and the lead shoulder go the wrong way for a beat, then the puck goes.
- **The puck wobbles in the air.** Saucer passes flutter; shots tumble a little.

Checked on the test rig with pictures (deke, toe drag, between the legs, spin-o-rama, skating without the puck) and `m64.js`.

## v0.63 — skater types: everyone skates and plays their own way
NHL 14 sorts skaters into builds (sniper, playmaker, power forward, grinder, enforcer, two-way). Ours now do the same, in our own way, with eight types. Everyone in the cast has one, picked by hand from who they are, and it shows on their card.
- **Each type has its own stride.** Speedsters (Louie, Ruby, Brick, Trish) are low with quick short pushes and pumping arms. Enforcers (Ben Gvir, Byron, Hank, Big Merv...) are upright, slow and long with the shoulders rolling. Power forwards (Gary, Lil Bottie, King Bibi) take long heavy strides. Grinders (Marcus, Derek, Beef, Bobby Ratchet) are low and choppy. Snipers glide calm and tall. Danglers roll the shoulders over the puck. Playmakers skate head up, and it swivels when they carry.
- **And a bit that's only theirs.** On top of the type, each skater's tempo, lean, knee bend, arm swing and stance are nudged a little, so two snipers still don't move alike.
- **The computer plays to type.** Snipers shoot more and pass less, playmakers look for the pass, danglers try more moves, enforcers, grinders and power forwards throw more checks and deke less.
- Two new styles for your own skater in the creator: POWER FORWARD and GRINDER. Your own skater moves like the style you picked.

Checked on the test rig with side-on pictures of four types at full speed, and `ty63.js`.

## v0.62 — the blade is on the puck, and skaters stand over their skates
You said the puck floats off the stick and the bodies move funny. Filmed the carry up close from the side, the front and behind, and found two things:
- **The stick was too short on screen.** When the bodies got taller (v0.55) the stick the hands hold got longer, but the stick that gets drawn didn't, so the blade stopped about a puck and a half short of the puck on every carry, pass and shot. The drawn stick is now the full length: the blade sits on the puck.
- **The skating lean tipped the whole body.** At speed the skater pitched forward from the ice up, about 65 degrees, with the feet trailing behind the hips like a fall. Read up on stride mechanics (a flexed knee on the gliding leg, the lean coming from the hips and trunk, the push leg extending out and back): the lean now comes from the waist and the knees, about 48 degrees at full speed, hips over the skates and the knee over the toe. Hard starts lean less wildly too.

Checked on the test rig with pictures: straight at speed, a full circle of turns, and stop-and-go.

## v0.61 — goalies and contact, from the NHL 14 research
Read up again on what NHL 14 changed (collision physics off FIFA's impact engine, goalie saves out of the butterfly and the post stance, incidental contact with the keeper) and added what we were missing:
- **The post seal.** Puck down by the goal line off to one side: the keeper puts the post-side pad up against the iron, lays the other along the line and pulls the hands in tight.
- **The butterfly slide.** Going across hard with the puck in close, he drops onto the lead pad and pushes off the back skate instead of shuffling.
- **Getting back up.** After a low save one skate comes under him first; the other knee stays down a beat.
- **Off the keeper.** Skate into the goalie flat out and you bounce off him and stumble; he rocks back with his arms out.
- **The push check.** Throw a check with no speed and it's two hands into the chest rather than the shoulder. (Speed still decides how hard it lands.)

Checked on the test rig with pictures (`g61.js`). In a 90-second all-computer game: the seal and the slide each show about 2 to 3% of the time, and skaters bounced off a keeper 5 times before I raised the speed it takes.

## v0.60 — the couch
- **Local multiplayer.** THE COUCH on the home menu (after FREE SKATE): up to four on one screen. P1 plays as you; P2 to P4 each take a pad (or the keyboard, if P1 is on a pad), pick a side (with P1 or against) and a skater from the cast. The CPU fills out each side to three.
- Everybody gets the full controls: the skill stick, one-touch dekes, the NHL pad layout, fights. Each player reads only their own device.
- The camera goes to the TV view so the whole couch can see. Tags over each head: ▼ P1 yellow, P2 blue, P3 pink, P4 green.
- The game counts for P1's profile (pay, numbers, goals for contracts). Guests don't pad P1's lifetime stats.
- Not on the phone: touch is one player. Plug pads into the PC.

## v0.59 — the gear room, personalities and ice instincts
- **Stick work** at the Pro Shop: flex, curve and tape. **Pucks** of your own for every game you host. **Steel** for your blades.
- **Sharpening**: games wear your edges down, rough ice faster. Dull edges cost speed and hands; Mort's wheel puts them back. Pick your hollow: deep bites, flat glides.
- **Personalities**, one at a time, out of GOT NEXT, ON TWO and North Coast Knockout: WINNERS STAY, CALLS FOR IT, DAY ONE, BIG GAME, HIGH ROLLER, GLOVES OFF.
- **Ice instincts**: every member of the cast plays to one of their own (Louie's ZOOMIES after a takeaway, Zeke's SHIP IT, Mayor Glenn's IT'S IN WRITING with the lead...). It pops over their head when it kicks in. Learn theirs and wear two, three at CERTIFIED.
- More for the closet: 10 sweaters, toques, gloves, scarves, skates and guards from the lore.

## v0.58 — polish
- **Dekes keep you facing up ice.** The sideways push used to swing the whole body round toward it; now the puck goes wide while you stay square, then ease back.
- **Less hunched with the puck**, so the stick and the puck read from the game camera.
- **Replays stay outside the glass**: no more camera inside the crowd or behind a head in the box. Phone buttons hide while a replay plays.
- Skaters keep a little more room off the goalie's pads.
- Free Skate no longer tells you that you LOST THE DRAW with nobody to lose it to.

## v0.57 — moves that fit the bodies
- **Dekes, toe drags, between-the-legs and spin-o-ramas redone** for the taller skaters: a low knee-bent carry with the shoulders turning after the blade, hands that slide down the shaft instead of riding up past the shoulder, and moves that lean without folding in half.
- **Bigger ice** (202 x 108, was 185 x 98) and a wider personal-space bubble, so a scrum doesn't turn into a pile of overlapping bodies.
- **Smaller heads.**
- **Third-person camera on the Pond.** It settles in behind the way you're skating and backs away when you skate at it. Right stick (arrow keys, or a drag on the right of a phone screen) swings it round by hand when you aren't carrying a puck.

## v0.56 — the idea cards

Everything from the idea cards except bench life on line changes and pulling the goalie.

**Animations**
- **Goalies react.** A high shot to the glove side can get snagged: the glove goes straight up and holds it (SNAG!). A shot at the blocker gets punched out to the side, a live puck. Off the crossbar, the keeper looks up and shrugs.
- **Faceoff tie-ups.** If neither centre wins the draw clean, they lock sticks over the puck for about a second. Mash pull (down arrow, right stick down, J / X) to win the scrum.
- **Wraparounds.** Skate in behind their net and shoot coming out the other side: it goes in tight along the ice to the post, WRAPAROUND.
- **Wind-ups and follow-through by shot.** Slappers and one-timers finish high and turned, wristers stay over the puck, the head comes up for a high shot.
- **Skate-to-stick catches.** A pass that lands in your feet gets kicked up to the blade with a skate.
- **Falls you get up from.** Big hits and trips slide you on your belly, then you scramble up on one knee. Good legs (speed and stamina) get you up sooner, and holding turbo gets you up quicker. Skate full speed into someone who's down and you can go over them (TRIPPED UP).

**Mechanics**
- **Stick lift from behind.** Poke from behind the carrier and it's a stick lift: hands up, the puck stays with you. No penalty shot, it's clean. The computer does it too.
- **Rebounds you can crash.** High and hard shots leave more live rebounds in front, and they come out slower. The computer sends a man to the crease when there's a rebound in their end. The **CRASH** play now sends your line to the crease on every shot you take.
- **Drop to block.** Without the puck, hold **B** (keys), **LB + RB** (pad) or hold **POKE** (phone) to go down in the shooting lane and stay down. It blocks a wider lane but uses legs. If the shooter fakes it you stay down a while longer (BIT ON THE FAKE). The computer drops when you wind up and it's in your lane.
- **Tips on purpose.** Park on their crease while a teammate has it and hold shoot: you plant the blade on the ice. Shots off it change height, a TIP-IN gets called, and the keeper reads it worse than a lucky tip.

**Feel**
- **Goal camera.** A top-shelf goal or the winner gets a short slow-motion push-in on the puck in the net, then snaps back for the celly.
- **Ice that wears in.** Snow builds up through a game from every stop and the minutes on it. Worn ice slows the puck, and at full turbo the puck jumps off your blade now and then (BOBBLED). The Pond starts roughest and the Dome smoothest. Once it's about halfway worn, the next stoppage gets **THE FLOOD**: Mort and the Flood Crew go down the sheet and the ice behind them comes up new.

**Modes**
- **Highlight reel.** After a game, the three best plays (goals, top-shelf goals, the winner, glove snags, stick lifts, fakes that put someone on the ice, big hits) replay in order, with Hal and Nigel calling them. Tap to skip each one.
- **Skills night at the Pond.** Three new drills on Merv's board: HARDEST SHOT (your hardest goal from the hash marks; skating into it adds to the reading), FOUR CORNERS (hit the lit corner; the top two need lifting, the bottom two flat) and FASTEST LAP (nine gates round the sheet, behind both nets). The marks to beat are June's, Brick's and Merv's. Beat Merv in all three for a new trophy, SKILLS NIGHT.

Marks were set on the test rig: a full-charge shot standing still reads 148 km/h, and a bot skating flat out does the lap in about 9.1 to 9.5 seconds. Merv's marks are 156 km/h and 9.0 seconds. Worth trying on a real phone and pad to see if they feel right.

## v0.55 — taller skaters, real faceoffs, lifted shots

- **Taller, slimmer skaters.** Longer legs and arms, a narrower and longer body, thinner limbs and a smaller head, and everyone is drawn about 12% bigger on the ice. You can see the legs stride and the arms move instead of a round blob with a hat. Goalies stay the size they were.
- **Faceoffs you can win by watching.** The puck now hangs over the dot and you see it drop. A gold ring on the dot closes in and lands with the puck: pull back (down arrow, right stick down, or J / X on buttons) as it hits the ice. Before, only a pull made *before* the drop counted, so reacting to it did nothing. Now anything from a moment before to a moment after works, and dead on is a PERFECT DRAW. You're told if you lost it, and whether you were early or late.
- The two centres stand further apart, so they square up instead of standing in each other. If you win the draw, the left stick picks which teammate gets it; otherwise it goes back to your defender.
- **Lifted shots.** Every shot aims for a height on the net. Skate at the net as you shoot (move stick toward their goal) and it goes **top shelf**, up under the bar. Skate away and it stays on the ice. Otherwise snapshots go low to mid, and wrist shots rise with how long you held. High shots trail, and a top-shelf goal says so. The computer players lift it too.
- In computer-vs-computer games, scoring went up a little (shooting 21% before, about 25% now). Worth feeling out in a real game.

## v0.54 — the first five minutes

A brand-new save, walked through the way a stranger would play it: title, WHO ARE YOU, the roster or BUILD YOUR OWN, FIRST TIME ON THE ICE, Stick School, and a first game. Fixes from that:

- **Quick key taps always count.** A key pressed and released inside one frame used to be lost, so a fast tap on Enter or Space sometimes did nothing. The key now stays down until the game has seen it. (Touch already worked this way.)
- **The name box no longer covers YOUR NAME.** When you type your name it sits inside the panel, under OK, on a phone or a computer.
- **Your first game tells you how to skate.** The first hint is now W A S D (or the left stick, or drag on the left on a phone) and turbo. Once you've skated for about two seconds it moves on to the shooting and checking hints.
- Not changed: on the BUILD YOUR OWN screen the face is lit from behind, so light skin can look grey and darker skin very dark. It's the lighting on that screen, not the skin colours. Worth a look on a real phone.

## v0.53 — penalty shots

- **Penalty shots.** If you're on a breakaway and someone checks you from behind, the whistle goes. Everybody else waits at the boards, and you get the puck at centre ice, alone with the keeper. It works the other way too: catch somebody from behind on their breakaway and they get one on your goalie. It replaces the penalty. A goal counts; a save, a miss, a dead puck or eight seconds and it's a faceoff. Not in RUCKUS (no whistle), the drills, the shootout, half-ice 1 on 1 or online games.
- Hal and Nigel have lines for the call, the goal and the save.
- In six minutes of computer-vs-computer 3 on 3 it came up once in about 13 to 20 breakaways, so it should stay a rare moment.

## v0.52 — team sweaters

- **Team sweaters.** In team games (3 on 3, RUCKUS, the Cup, the Pond Classic), if you're wearing a sweater from the closet, your whole line wears it too, and the other side wears theirs: the other side's home sweater, or whichever of POCKET LANTERN HOME / MISTAKE BAY AWAY you're not in. Two teams, two uniforms. Turn it off in OPTIONS · TEAM SWEATERS. Nobody changes if you wear no sweater.
- Skaters in a dress (Erin, the Elder, the Oracle, Mort, and others) now get the sweater too, shaped to fit, with a number on the back.
- **More bug hunting.** Two new fuzzers came back clean: one opens every station and bank spot and presses menu rows at random, with a rich save and a broke one; one throws hundreds of random one-, two- and three-finger touches at an emulated iPhone in the Pond, a 3 on 3 and a 1 on 1.

## v0.51 — no more freezes from a bad frame, and saved looks

- **Freezes.** Before this, any one error in a frame stopped the game loop for good: the picture froze and nothing answered. Now the loop always carries on. The error is logged and toasted once (HICCUP), and if something keeps breaking during a game for two seconds, you're taken back to the Pond instead of being stuck.
- **OPTIONS · HICCUPS** shows how many there have been and the last one (what broke, where, on which version). If the game hiccups on your phone, that line tells the developer what happened. Press it to clear.
- **Phones dropping the 3D.** iPhones throw away the 3D context when the game is backgrounded or memory runs short, which also looked like a freeze. The game now saves, shows a card, and reloads to get the ice back.
- **Soak test.** A new probe mashes random sticks and buttons through every mode, every drill, Stick School, the Cup and the Pond for a long stretch and lists every error. It came back clean.
- **Saved looks.** THE CLOSET · LOOKS: save what you have on into one of three looks (every slot and your number), and put a whole look on in one press.

## v0.50 — sweaters, and drip from the lore

- **Sweaters** are a new closet slot: a hockey sweater over your clothes, with sleeves, stripes at the hem and elbows, a crest, and your number on the back in a colour that reads on it.
- **Eleven sweaters from the North Coast:** MERV'S PRACTICE GREY, POCKET LANTERN HOME, MISTAKE BAY AWAY, GAS-N-GO OIL CHANGE, DRAIN DADDIES, GARY'S VAN, THE CAGE, UP SINCE FOUR (Trish), THE DOME · TEMPORARILY, and two you have to earn first: GOLDEN PERCH (catch it) and NORTH COAST CUP (win it). You can still try those on in the store.
- **More lore drip:** FLOOD CREW TOQUE (Mort), DRAIN DADDIES TOQUE, GAS-N-GO SCARF, DOME SCARF.
- Every lore piece has a line on its tag, shown in the store.
- **Fixed: shared trophy ids.** The bank's five trophies (GOOD NEIGHBOUR, THE WHOLE BANK, SNOW DAY, GONE FISHING, PAPPY WAS WRONG) shared ids with five of Merv's (RINK RAT, PODIUM, ALL GOLD, DAY ONES, THE MICHIGAN). Earning one ticked the other without paying it. They have their own ids now. Old saves are fixed on load: a trophy whose counter isn't there comes off so it can be earned and paid properly, and nothing pays twice.

## v0.49 — try it on, and Edric's deal

- **Try it on.** At the corner store, the closet rows show you wearing the thing you're on, before you buy it.
- **Two taps to buy on a phone.** The first tap on anything at the corner store only selects it (and tries it on). The second tap buys. No more spending HC by brushing a row.
- **Edric's deal.** One thing a day, 30% off, at the top of the store. It's picked from what you don't have yet and can buy at your rank, and it stays that thing all day. Once you buy it, it says SOLD until tomorrow.
- The corner store sits on the side of the screen now, like the closet, so you can see yourself.
- Fixed: closing every menu at once now runs each menu's close step, so the closet's stand-in camera can't get stuck on.

## v0.48 — more to buy: toques, skates, a snowmobile

Edric's corner store has twenty more things for the closet and two for the crib.

- **Toques** are a new closet slot: GREY, RED POM, LANTERN, BAY, BARBER POLE (rank 2) and GOLD POM (rank 3). A toque takes the place of whatever hat your skater came with. Hair-only heads, like Erin's, keep their hair under it.
- **Skates** are a new closet slot: WHITE, TAN RETROS (rank 1), ROYAL and GOLD (rank 3). The boot changes colour.
- **More gloves, guards and scarves:** WHITE, FOREST and BUBBLEGUM gloves; ORANGE, ICE and GOLD guards; MOSS, NIGHT SHIFT and FIVE HOLE scarves.
- **For the crib:** the POND CLASSIC POSTER (90 HC) by the door, and a SNOWMOBILE (750 HC, rank 1) parked in the front yard, +2 STAMINA. You can't walk through it.
- Fixed: the closet and BUILD YOUR OWN cameras hid your skater behind the menu. You now stand on the open side of the screen, and in portrait you're framed above the menu.

## v0.47 — 1 on 1 is half ice

1 ON 1 (the regulars on the Pond) and THE LADDER now play on half the sheet, the way it's played on an outdoor rink.

- **One net.** One goalie, cones across the red line, and the boards stop you at the cones.
- **Take it back.** Whoever doesn't have possession has to carry the puck back past the blue line before they can score. The HUD shows TAKE IT BACK ◂ PAST THE BLUE LINE, then CLEARED · GO.
- **No cheap goals.** A goal from the side that hasn't cleared gets whistled down: NO GOAL / TAKE IT BACK FIRST, and the other side checks it at the top.
- **After a goal** the side that gave it up gets the puck at the top of the zone. The goalie switches sides with possession.
- Fixed: 1 on 1 no longer shows the same name for both sides on the scoreboard.

## v0.46.3 — the wrist shot is the quarter circle, like NHL 14

The right stick, checked against the NHL 14 manual, stroke by stroke:

| NHL 14 | FIVE HOLE |
|---|---|
| Stick down: wind-up | The same: hold it and the slap loads |
| Down, then up: slap shot | The same, harder the longer the wind |
| Wind-up, then let go: fake | The same |
| A quarter circle from a side up to the top: wrist shot | **Fixed.** It was coming out as a weak snap. Now it is a WRIST, and it goes harder the longer the puck sat out at the side first (loading it) |
| Straight up from the middle: the quick one | SNAP |
| To a side, then pull back: toe drag | The same (again straight away: double) |
| Side to side: stickhandle, dangle | The same |
| Hold to a side, let go | OUT WIDE, then PULL ACROSS (v0.46.2) |

Measured on a phone with real touches (puck speed off the stick): snap 238, quick wrister 251, loaded wrister 280, short slap 273, long slap 294.

## v0.46.2 — hold the stick, then let go

- **Holding the right stick to a side now does something when you let go.** Before, only a quick flick to a side and back was a deke; hold it there and let go and the puck just came back to the middle. Now:
  - **Flick** to a side and back: DEKE that way, as before. The window is measured on the time the stick is actually out at the side (under 0.35 s), so a slightly slow thumb no longer misses it.
  - **Hold** it to a side: OUT WIDE. The puck stays out on that side, away from a checker's stick on the other side (pokes from there were already cut to a third).
  - **Let go** after holding: PULL ACROSS. The puck comes back across and you cut the other way, wrong-footing a defender who leaned to the wide side.
- Same on the phone and on a pad's right stick. The SKILL STICK page in HOW TO PLAY lists it.
- Fix: a deke from the DEKE button after a stick deke could go the old stick deke's way instead of where you were steering.

## v0.46.1 — the bank comes alive

- **Marcus rides the hill.** He walks round the van, climbs the steps, sits at the top for a moment and rides it out (he steers right at the bottom). Then he does it again. While you are on the sled he waits at the top.
- **Mort floods the pond.** Every two and a half minutes on the pond (never once late) Mort walks out of the east gate pulling a barrel on a sled, goes up and down the sheet with the hose, and the ice behind him comes up new: the skate cuts and footprints are gone. MORT · FLOODING shows over him. He skips it while you are doing Brick's crossbar.

## v0.46.0 — the hill and the crossbar

- **The Hill.** Derek's sled run, east of the corner store. Walk up and press A: one sled from the top, two bumps to catch air off, and a long coast out onto the bank. Steer with the stick. Gary's van is parked right at the bottom of the line, so go straight and you meet it; steer right and you run on past. The score is how far down you get (in feet). The first run of the day pays 20 HC, a new best 40 HC.
- **Crossbar.** Brick's challenge at the east net, on the pond. Five pucks from behind the orange line: bar down is 3, a post is 1, in the net is nothing. In this one the wind-up is the height, so a longer wind-up lifts it higher; a meter on the right shows the net and the gold bar, and where this shot is headed. The regulars stop skating and watch from the boards. First go of the day pays 6 HC a point, a new best 30 HC.
- **The crossbar is real now**, in every game: a puck just over the top of the net rings off the bar and drops back out (BAR!), with the same ping, goalie and shooter reactions as a post.
- The hub menu's ON THE BANK list has THE HILL; CROSSBAR is a station on the pond with the others.
- Fixes: Trish's shovel was being drawn at the Shack (it followed the wrong person after the Shack and the Classic were added); the tin-can fence moved a little west to make room for the hill.

## v0.45.0 — hit variety, board pins, goalie reactions

- **Hits land different ways.** A hit from the side knocks the skater over sideways, away from the hitter; a lighter hit can drop them to their knees. Staggers lean the same way.
- **Spin off a check.** A puck carrier caught at an angle by a light hit can spin off it (SPUN OFF!) and keep the puck. Better hands spin more; the AI does it a little less.
- **Board pins.** A light hit on a carrier near the boards can pin them there: both skaters are locked for about a second, the puck squirts free, PINNED! pops.
- **Goalie reactions.** A hard save can end with a glove flash out to the side; after the puck rings the post the goalie taps it with the blocker and looks over.
- Online: the pin state is synced; the goalie flash and post tap are drawn locally only.

## v0.44.0 — three gaits, the open-ice carry, and reactions

**Skating at three speeds.**
- *Cruising* (under about 30): upright, head up, short pushes. Now and
  then a skater without the puck coasts on one skate with the other
  trailing behind, the way people do on a pond.
- *Skating* (the middle): the stride as it was.
- *Flying* (over about 55, or on turbo): knees deeper, every push long
  and full, the shoulders swinging more and the free arm driving.

**The open-ice carry** (an NHL 14 look): at speed with nobody within 30
feet, the carrier goes to the top hand only and pushes the puck out in
front on the forehand, a touch quicker (3%). A man coming, a move, a
stickhandle, protect or vision skating and both hands go back on. About
one-seventh of carrying time in an all-AI game.

**Reactions**, over the top of the skating (the legs keep going):
- a save on a chance from the slot: head back, a glove to the helmet
  (or, as before, the stick slammed);
- off the post: bigger, the head rocking back;
- getting up after being flattened: shaking it off, a hand to the lid;
- landing a big hit: a fist pump, and mates nearby tap their sticks;
- a shot blocked: mates tap their sticks;
- getting the puck taken: the head drops (or the stick slams).
Measured in an all-AI game: stick taps about 4 a minute across the ice,
the rest one or two.

Checked on the test rig with pictures (`an1.js`: each gait and each
reaction, posed and photographed) and counts over a game (`an2.js`).
Online, the other player's screen does not show reactions yet.

## v0.43.0 — feel it: hits, posts and goals

What happens to you now comes through your hands, not just the camera:
- **A flash at the screen's edge:** red when you get hit or go into the
  boards, white when you land one, blue off the post, gold for your goal,
  a dim one for theirs. Stronger hits flash harder.
- **Phones buzz.** Android browsers vibrate. iPhone Safari has no vibrate
  in web pages, so the game flips a hidden switch, which some newer
  iPhones answer with a small tick; older ones will just flash.
- **Pads rumble** (Chrome and Edge with an Xbox pad): short and sharp for a
  hit, a long roll for a goal.
- SETTINGS → FEEL turns it off. Screen shake is still its own setting.

Checked on the test rig only (`fe1.js`: a real check on you and one you
land, boards, goals for and against, FEEL off; Android-style vibrate and
the iPhone switch path both counted). The post flash was not set off in
the test; it runs from the same place the post sound does. Whether the
iPhone tick happens on your phone, and how the rumble feels, can only be
told on the real things.

## v0.42.0 — the Pond Classic

A weekly tournament on the bank. Pappy's bracket board stands by the path
(a chalk bracket on a slate, a blue sign), and it is on the hub menu under
ON THE BANK.

- 60 HC to enter. Pick two linemates for the week; Pappy draws an
  eight-team bracket: yours and seven local teams made from the cast
  (the Drain Daddies, the Gas-N-Go Night Shift, the Dome Committee, the
  Van, the Good Boys, the Seers, the Algorithm and Friends, the Lantern
  Hill Kids, the Other Side of the Bay).
- Quarters, semis, the final, all on the Pond, first to 5. Your game is
  against that team's three. The other games play themselves (the better
  side usually wins) and the bracket fills in with the scores.
- 80 HC for the quarters, 140 for the semis, 500 to win it. Lose and you
  are out; the rest of the bracket plays out so you see who won. Walk out
  of a Classic game and you are out. A new bracket after the week turns.
- POND CLASSICS counts in your numbers. LORE.md has the teams.

Checked on the test rig (`pc1.js`: entering, the bracket, the real game
against the right team, the run to the title, a loss, walking out, pictures).

## v0.41.0 — line changes and shift fatigue

- **Shift fatigue:** time on the ice wears your legs down. Turbo wears them
  fastest, gliding or standing gives some back. The more worn you are, the
  slower LEGS refills and the less of it comes back (down to about 62% at
  the worst). Better stamina wears slower. Every stoppage is a breather.
- **A spare each side:** in 3-on-3 games each team has one skater waiting
  over the boards by its own gate. You can see them standing there.
- **Line changes:** a tired AI skater changes at a stoppage, or on the fly
  when the puck is up in the other half: he skates to the gate and the
  fresh one steps on there. LINE CHANGE shows when it is your side. You
  are never changed; your linemates are. The box score lists everyone who
  played. Not in online games, drills, shootouts or one-on-ones.

Checked on the test rig (`ln1.js` over a game: about 5 changes in a minute
and a half; `ln2.js` pictures of a change at the gate).

## v0.40.0 — the AI uses the new moves

- **Vision skating:** an AI carrier in its own half with a forechecker
  coming head-on may turn and skate it backwards facing up ice, away from
  him, for about a second, then open up (the pivot) and go. Gets out of it
  early if the checker gets within 9 feet. Needs decent hands.
- **Double toe drags:** a toe drag with the defender still in front, and good
  hands, goes again the other way.

The moment for vision skating is rare in a real game (a forechecker
head-on in your own half is about a tenth of carrying time), so you will
see it now and then rather than all the time. Checked in set scenes
(`ai12.js`): double in 4 of 10 toe drags with the man in front; vision in
3 of 10 head-on forechecks.

## v0.39.0 — the AI defends with gap control

The defender nearest a carrier used to skate straight at him. Now, when a
carrier comes at our net and the defender is goal-side of him outside our
zone, the defender skates it backwards facing him and holds a gap: about
8 to 16 feet, wider the faster he comes, tighter nearer our net. Inside 12
feet, or once he slows or gets past, the defender pivots and attacks with
the poke and the check as before. Your AI linemates do it too.

Measured on the test rig over all-AI games (`ai10.js`, `g2.js`):
- on a rush, the defender is gapping about 38% of the time and faces the
  carrier 91% of that time;
- games run longer with fewer hits (1.05 a minute, was 1.64 on the same
  run of the old build). Goals a minute: 0.92, against 0.91 and 1.35 from
  two runs of v0.38, so it is inside the noise.

## v0.38.0 — protect the puck, on the phone and by the AI

- **Phone:** hold DEKE with the puck (without pulling the move stick back)
  and you protect it, like A held on the pad: low, shoulders turned, free
  arm out. Pokes on you work less than half as often (×0.45), you skate
  a little slower (×0.84), and you stand up better to hits from behind. A
  move on the right stick still goes while you hold it. Pull back as well
  and it is vision skating, as in v0.37.
- **The AI protects too:** a carrier with a chaser on its back shoulder
  shields the puck for about a second. Better hands read it sooner. Measured
  over a whole game it is on in about 15% of the time someone is on their
  back, and scoring is unchanged (0.91 goals a minute, was 0.88).
- HOW TO PLAY · SKILL STICK and the CONTROLS description list it.

Checked on the test rig only: `tc1.js` (phone, real multi-touch) and the
new `ai9.js` (AI protect over a game).

## v0.37.0 — the skill stick is back on the phone

The phone gets the two-stick skill stick again, with everything added since:
the left stick skates, the right stick is the stick. It is the default on
touch; SETTINGS → CONTROLS switches to BIG BUTTONS (the old one-stick layout).

- **Right stick with the puck:** flick ▲ to snap, pull ▼ then ▲ to slap,
  ◀▶ to dangle. Pull ◀▼ (away from the forehand) for a toe drag; do it again
  straight away for a DOUBLE TOE DRAG.
- **DEKE button** is shown on the phone again. Tap it, then move the right
  stick: ◀▶ between the legs, ◀▲▶ lacrosse, ▲ chip, ▼ pull. Held, the right
  stick is the move grammar (spin, toe drags).
- **Vision skating:** hold DEKE with the left stick pulled back away from
  their net and you skate backwards facing up ice. Let go of DEKE at speed
  and you OPEN UP (the pivot from v0.34). Flick cuts on the left stick are
  held off for a moment so the pivot is what happens.
- **No puck:** the button reads STANCE. Hold it to square up and shuffle;
  flick the right stick at the carrier to check.
- **HOW TO PLAY · SKILL STICK** in the menu lists all of it.

Checked on the test rig only (iPhone 13 emulation, landscape and portrait,
real multi-touch through the browser), not on a real phone: `tools/probes/tc1.js`.

## v0.36.0 — arms out of the body, slimmer skaters

You asked for arms that don't clip through the bodies so much, and slightly slimmer characters.

**Why the arms were in the body.** The stick's top hand aimed at a point fixed to the skater's feet. Skating, everybody
leans forward and twists, so the chest swung forward onto that point, and the glove (and the arm with it) ended up inside
the chest. In a controlled test of carrying, gliding, dangling both ways, winding up and skating without the puck, the
top glove was deep inside the chest in about half the frames.

**The fixes:**
- **The grip follows the body.** The stick's top hand now aims at a spot in front of the belt in the chest's own frame,
  carried through the lean, the twist and the crouch, so it stays in front of the body whatever the pose. Gloves deep in
  the chest went from 5,702 frames to 139 in the same test.
- **Elbows find a clear line.** The elbow can sit anywhere on a circle round the shoulder-to-hand line. Its habit is out
  and back; if that puts the upper arm or forearm through the chest, it swings round the circle to where it's clear.
- **Arms posed by angle** (swinging while skating, celebrating, fighting) lift out to the side just enough to clear the
  body when they would have gone through it.
- In the same test, arm draws passing right through the body went from 9,448 of about 11,500 (82%) to 2,120 (18%). Some brushing remains in tight
  poses (both hands low across the body); it's much less.

**Slimmer:** the torso is 10% narrower and 6% shallower, shoulders and hips come in with it, and arms and legs are 8%
thinner. Heads, gloves and skates stay the same size.

Checked on the rig with `tools/probes/arm2.js` (the controlled test, pictures from three sides, old and new) and
`arm1.js` (a whole auto-played game, counting), plus the full regression. Not yet seen on a real screen.

## v0.35.0 — wide gates, the Shack, a brighter bank

You asked for bigger exits off the ice and a better hub. This round:

**The gates are twice as wide.** 30 across instead of 16, moved out a little (x = ±38). Each gate is two half-doors
swung open onto the bank now, and once you're in the gate you have room either side.
- **They steer you in.** Skating at the boards near a gate, or walking back at them from the bank, nudges you into the
  gate instead of stopping you dead on the boards. On the rig, skating straight at the boards from up to 30 off the
  gate's centre still took you through.
- **Arches over both gates**: two posts, a beam with coloured bulbs, and a lit board. The label reads TO THE BANK from
  the ice and TO THE ICE from the bank (it used to only say GATE, and only on the ice).
- Wider mats from each gate up to the path.

**THE SHACK**, between the bench and the store, run by GAS GUY (*"AIR IS FREE. THE COCOA IS NOT."*). One snack in your
pocket for the next game, eaten at the puck drop:
- HOT COCOA 30 HC: +6 passing. HAND WARMERS 45: +6 hands. THE BIG PRETZEL 45: +6 shot. GAS GUY CHILI 55: +6 checking.
- One at a time; buying another swaps it. Free skate and the hub don't eat it. It stacks with a last-call boost.

**A brighter bank:** four lamp posts along the path now, with lit heads. Bulbs on the gate arches.

**Quicker to get around:** MENU in the hub has ON THE BANK: the corner store, the bench, the Shack, the fishing hole.
Pick one and you're standing at it.

Checked on the rig (`tools/probes/hub1.js`): out through a gate from four different lines, back in from the bank off
line, the menu jump, buying a snack, and the snack's +6 showing up in the next game and then gone. Pictures of the arch
and the Shack at player height. Not yet tried on a real phone or pad.

## v0.34.0 — skating with weight: switch skating, pivots, stops, toe drags and bracing

You asked for more of NHL 14's feel: dekes and toe drags, the LT skating, the ice physics, turns, stops, starts,
momentum and collisions. This round builds on what was already there:

**LT switch skating** (pad LT, DEKE held on other schemes; with the puck, LT held is vision control):
- The strafe now has momentum on each axis. You're quickest going the way you face, a bit slower backwards (about 9%
  slower), slowest across (about 16%). To change direction the edges dig in and stop you first, then you get going the
  other way, so a hard change of direction takes a moment, as it should.
- **Pivots.** Press LT at speed: a quick pivot to face the play, your speed carried. Let go of LT while skating
  backwards: you open up and face the way you're going in about a tenth of a second, and if you're pushing that way you
  drive out of it a little faster. The screen says PIVOT and OPEN UP. It works with the puck too (vision control).

**Ice physics:**
- **Weight.** Bigger, heavier bodies get going and turn slower. Top speed doesn't change. From a standstill to 62: a
  light skater 0.37 s, a heavy one 0.47 s.
- **Tired legs.** Under a quarter of your stamina you push off weaker (0.42 s fresh, 0.50 s nearly empty).
- **Turbo carves wider.** At full burst you can't turn as tight. Let go of turbo to cut.
- **A short stop.** Reversing at medium speed (16 to 34) is now a quick snow-plough stop and back, not a slow loop.

**Dekes:**
- Toe drags, between the legs and spin-o-ramas now make the defender in front guess, like the one-touch cuts. Guess
  wrong and he's leaning the wrong way with no poke and no hit for half a second (BEAT HIM).
- **Double toe drag:** a second toe drag straight out of the first goes back the other way.
- **Out of the toe drag** you push off past him (about +13 speed).

**Collisions:**
- How ready you are matters. Squared up in the strafe facing the hitter, or protecting the puck (A) with your back to
  him, you take a hit better. Turned away and not ready, worse: in the probe, the same 80-speed hit put a turned-away
  skater down half the time and never a squared-up one.
- Glancing contact drags a little speed off both bodies, so rubbing shoulders slows you a touch instead of nothing.

Checked on the rig with `tools/probes/sk3.js`, which measures every one of these (pivots driven through the faked Xbox
pad), plus the full regression. Not yet tried on a real pad or phone.

## v0.33.0 — real skating: edges, pivots, backwards, and longer limbs

The skaters' legs now skate like hockey players, not like they're walking on ice:

- **Toes turn out on every push.** The hip rotates, so each stride pushes off the inside edge to the side, and the skate comes back under the body pointing forward.
- **Explosive starts** (click the left stick from a standstill) are a V-start: toes wide, short hard pushes. They stop once you're up to speed, instead of hanging on.
- **Skating backwards** is C-cuts: toes in, the skate pushes out in an arc and pulls back under. Turning backwards crosses the legs over. Knees lower, sitting deeper.
- **Two different stops.** Skating forward you get the hockey stop, skates sideways. Skating backward you get a backward stop: heels out, toes in, a V.
- **Sideways** (LT held, skating across the play): the lead leg reaches and the back leg crosses over, chest square to the play.
- **Pivots.** Forward to backward turns on a mohawk, heels together, the lead skate opening right round. Backward to forward opens the hips, then drives out of it with a crossover push.
- **Turning on the spot**: small steps round instead of a slide.
- **Longer arms and legs.** Legs are about 38% longer and arms about 28%, for closer to normal proportions. Gloves, skates and heads stay the same size. Sticks, sitting on benches and seats were adjusted to match.

Checked on the rig with film strips of every move from the side and from behind (`tools/probes/sk1.js`), a 90-second auto-played game counting pivots and stops (`sk2.js`), old-vs-new close-ups of skaters and goalies, and the full regression set. Not yet seen on a real screen.

## v0.32.0 — more hockey on the bodies

New animations, all on the rig the skaters already had:

- **Protect the puck** (hold A on a pad): low, shoulders turned away, the free arm out as a bar, the stick one-handed on the far side.
- **Body checks** load up, drive through with the shoulder and finish. **Hip checks** (click the right stick, and about a quarter of the computer's checks) go in low and sideways, hip first, stick out wide.
- **Calling for the puck**: two hands on, tap-tap-tap on the ice.
- **Robbed**: when the keeper stops a good shot, the shooter throws the head back, then slams the stick on the ice.
- **Taking a pass**: the knees give and the hands go soft on the catch.
- **Scored on**: three ways to take it. Slam the stick, hands on the knees, or stare at the roof.
- **Goalies with nothing to do**: with the puck down the other end they stand up, rest the glove, stretch a leg out to each side in turn and shake the head loose.
- **Three new cellys in the Pro Shop**: THE SALUTE (300 HC), BOW AND ARROW (600), AIR GUITAR (900).
- The computer's skaters each have their own celly now, not all HANDS UP.

Checked on the rig with close-up stills of every pose and a full auto-played game (21 checks, 10 of them hip, shooters reacting to saves, a pass call, three different cellys, all three goal-against reactions). Not yet seen on a real screen.

## v0.31.1 — an Xbox pad on a desktop, every screen speaks pad

The game now notices which you used last, keys or a pad, and every piece of text follows it. Touch a key and it reads keys again.

- Title: **PRESS A**. Hub tags, the talk panel, the fishing hole and the fight bar all name pad buttons (A, X, Y, RT, LT, the sticks).
- Coach hints in a match: *RIGHT STICK ▲ SHOOTS. ▼ THEN ▲ FOR A SLAPPER. RT PASSES.* and so on. On the buttons scheme they say X, A and B.
- Faceoffs: *RIGHT STICK ▼ AS IT DROPS*. Dropping the gloves: *Y*.
- Stick School lessons are written for the pad.
- HOW TO PLAY on a pad opens the NHL 14 pad list. The emote menu drops its number keys.
- The perf HUD says PAD.

Checked on the rig with a virtual Xbox pad at 1280×720: title, character pick, hub menu (Start or Back opens it, D-pad and left stick move, A picks, B backs out), stations, fishing (A reels, left stick gets up), snowballs on X, talking, pause menu and controls page, and every NHL 14 input in a match. No keyboard words showed on any pad screen. Not yet tried on a real controller.

## v0.31.0 — team shape: the computer plays the bigger sheet like hockey

The positions the computer skaters (your linemates and the other team) take were tuned for
the old 150 x 86 rink. They now read the zones of the 185 x 98 sheet:

- **On the rush** the winger takes the far lane, wide, and holds at their blue line until the
  puck crosses it, so an entry has a man coming late; the D trails as the outlet.
- **In their zone** the D holds the point, one forward goes backdoor (or up to the high slot
  when the carrier is low behind the net), and nobody parks on top of the puck. Support
  hustles in once the puck is over the line.
- **The cycle:** a carrier pinned low with a stick on him and nothing on curls back up the wall
  and comes again, instead of forcing it into bodies.
- **The set-up:** in their zone, a mate alone in the slot with a clear lane gets the pass, for
  the one-timer.
- **Shot choice:** from mid-range they shoot when the lane to the net is clear and hold it
  when it's blocked.
- **Defence:** the first man pressures on an angle (shading him to the outside), the others
  mark goal-side of their man, and the last man protects the slot when the puck is deep.

Measured over 6 all-computer 3-on-3 games each (per minute of live play):

| | v0.27 (old rink) | v0.28 (bigger rink) | v0.31 |
|---|---|---|---|
| Goals | 1.46 | 1.24 | 1.11 |
| Shots | 4.8 | 5.3 | 4.3 |
| Passes | 11.5 | 11.4 | 12.6 |
| Average possession | 3.6 s | 4.5 s | 4.2 s |
| Skaters within 30 of the puck | 1.84 | 1.65 | 1.76 |

Calmer than the old rink, with more passing. Games run longer than they used to (to 5 goals
takes about 7 to 8 minutes of play against 5), which is the point, but say if it drags.

## v0.30.0 — snowball fights, ice fishing, gifts from the bank

### Snowball fights

Hit Trish, Ruby, Gary, Desmond or Nexx twice inside a few seconds and they throw back: a
25-second SNOWBALL FIGHT, most hits wins (the score and clock are up top). They lead you, so keep
moving. A win pays 30 HC and some Respect, once per person per day. Hank and Edric won't fight
(Hank has thrown before. It was a whole thing). Getting hit puts snow on the screen.

### Ice fishing

Out west of your crib there's a patch of open ice with a hole in it. Walk up, open THE BUCKET,
FISH. Sit, wait, and when it bites (**!**) press PASS (K). Then press again each time the closing
ring lands on the line: once for a perch, three times for a lake trout. Two misses and it's gone.
Move to get up. Nine things live down there, from a mitten to THE GOLDEN PERCH (Pappy says it's a
myth). Edric buys the first six catches a day at full price; after that his freezer is full.
The bucket keeps your catalogue.

### Gifts and trophies

Help the bank and things turn up at your crib (see MY CRIB > GIFTS FROM THE BANK):
RUBY JR. on your porch (3 jobs), the THANK-YOU CARD (a whole day of jobs), HANK'S OTHER STOOL
(10 jobs), THE GOLDEN PERCH, MOUNTED over the tube, and THE FIGHTING MITTEN (3 fight wins).
Five new trophies: GOOD NEIGHBOUR, THE WHOLE BANK, SNOW DAY, GONE FISHING, PAPPY WAS WRONG.

Rig-checked: a fight start to finish, four catches with the reel timing, getting up, all gifts
and trophies, plus the v0.29 jobs again.

## v0.29.0 — odd jobs on the bank, and snowballs

Off the ice, the Shore has work. Each day four of the bank's people need a hand (a yellow
**!** over them). Walk up, take the job, do it, come back (a green **?**) and hand it in.

| Who | Job | What you do | Pays |
|---|---|---|---|
| Trish | DIG OUT THE PATH | kick through six snow drifts on the shovelled path | 50 HC · 10 |
| Ruby | COAL FOR RUBY | find three bits of coal (glinting) on the bank | 45 HC · 10 |
| Gary | GARY'S KEYS | find his keys (a gold glint) | 60 HC · 10 |
| Hank | FIREWOOD | three logs, one at a time, from the stack by your crib to the fire barrel | 55 HC · 12 |
| Desmond | LACES | get laces from Edric at the corner store, bring them back | 40 HC · 10 |
| Nexx | CONTENT | DANCE or FLEX in his pink ring by the boards | 50 HC · 15 |
| Edric | TIN CANS | knock five cans off the fence behind the store with snowballs | 50 HC · 12 |

(The second number is Respect.) Finish all of the day's jobs for a 100 HC bonus. Where the coal
and the keys are hidden changes every day. Hank's and Edric's jobs come up in the bench and
store menus. Your jobs and how far along they are show under TODAY.

**Snowballs:** on the snow, SHOOT throws one (J on a keyboard; the phone button reads THROW).
They lob, aim themselves at a can or a person in front of you, and everybody on the bank has
something to say about being hit. Knocked-down cans go back up after a bit.

Rig-checked: every job end to end, the bonus, the cans, hits, the phone's TALK and THROW. New
file: `src/bank.js`.

## v0.28.0 — a bigger sheet, and big buttons on the phone

### More ice

The rink grew from 150 x 86 to 185 x 98 (about 23% longer, 14% wider; the corners round a
little wider too). Skating speed is unchanged, so there is more room between bodies and the
play spreads out instead of piling up. The goals sit 26 back from the end boards as before;
the blue lines, end-zone circles and neutral-zone dots scale with the sheet. The Shore moved
with the boards: the two skaters lacing up on the bank now sit just outside the bigger rink.

### The phone, rebuilt: big buttons

Two sticks on a phone are gone. The left thumb skates anywhere (the floating stick); the right
thumb has four big buttons, and everything else is a swipe across SHOOT.

| Do | How |
|---|---|
| Snap shot | tap SHOOT |
| Wrist, then slap shot | hold SHOOT, let go (longer = harder) |
| Let it go now | while holding, swipe ▲ off SHOOT |
| Deke | swipe SHOOT ◀ or ▶ (you go the way you swiped) |
| Toe drag | swipe SHOOT ▼ |
| Fake shot | hold SHOOT a moment, then swipe ▼ |
| Spin-o-rama | hold TURBO at speed, swipe SHOOT ◀ or ▶ |
| Cut / pull back | flick the move stick hard sideways / forward to back at speed |
| Pass / saucer | tap PASS / hold PASS |
| Pass to anyone | tap them on the picture |
| One-timer | a mate has it: hold SHOOT as the pass comes |
| Body check | no puck: SHOOT becomes CHECK (it lines up on a close carrier) |
| Poke check | no puck: SUPER becomes POKE |
| Drop the gloves | after a hit: SUPER |
| Scrap | SHOOT jab, PASS big one, BLOCK and TURBO grab |

The SHOOT button shows `◀ DEKE ▶  ▼ TOE` above it while you have the puck. A tap counts as a
snap however slow the frame, and a swipe never fires a shot by accident. The defensive stance
still comes on by itself. Online guests get the same buttons. A pad or the keyboard still
plays two sticks (and the Xbox pad is still NHL 14).

### Playtest checklist (iPhone, v0.28)

Turn on PLAYTEST HUD. The third line now reads `SHOOT HELD / WIND n% / SWIPE ◀/▼40`.

| Try | How | LAST should say |
|---|---|---|
| Snap | tap SHOOT | SNAP |
| Slap | hold SHOOT about a second, let go | SLAP |
| Deke | swipe SHOOT left, then right | DEKE (going that way) |
| Toe drag | swipe SHOOT down | TOE DRAG |
| Fake | hold SHOOT, swipe down | FAKE (you keep it) |
| Spin | TURBO held, swipe SHOOT sideways | SPIN-O-RAMA |
| Check | no puck, tap CHECK near the carrier | (they go down) |
| Poke | no puck, tap POKE | |
| One-timer | hold SHOOT as a pass arrives | OT PERFECT / GOOD / EARLY |

Rig-checked only (all of the above in tall and wide on an emulated iPhone 13, plus the full
regression). Nobody has played it on a real phone yet, and the rig draws at 11 to 15 fps, so
how a swipe feels and the iPhone frame rate are unknown until you try it.

## v0.27.0 — the Xbox pad is NHL 14, button for button

With TWO STICKS on, an Xbox controller on the ice is now NHL 14's default Skill Stick layout, taken from
the official Xbox 360 manual's Complete Controls (not from memory). The phone keeps its own touch scheme;
the keyboard is unchanged. In menus and on the pond, A still confirms and B goes back.

| | NHL 14 (Xbox 360, Skill Stick) |
|---|---|
| Skate · hustle | LS · click LS (hold) |
| Deke / stickhandle | RS ◀ ▶ |
| Wind up · shoot / slap · wrist | RS ▼ · RS ▲ · RS quarter-circle up |
| Fake shot (leg kick) | click RS |
| Pass (tap soft, hold hard) | RT |
| Saucer pass · drop pass · dump | RB · RB tap with LS let go · RB hold + RS ▲ |
| Slap pass | RS ▼ then RT |
| One-touch dekes | LB + flick LS |
| Jump-defender deke · drop to skate | LB + RS ▲ · LB + RS ▼ |
| Loose-puck / modifier dekes | LB + RS |
| Spin · vision control / skate backwards | LT tap · LT hold |
| Protect puck | A (hold) |
| Quick plays | D-pad |
| **Defense:** switch | RT (with LINE CONTROL; otherwise it calls for the puck) |
| Body check · hip check | RS at him · click RS |
| Poke check · stick lift | RB · A |
| Block pass · dive/block | LB · LB + RB |
| Instigate fight | Y (also our SUPER with the puck) |
| Faceoff | RS ▼ as it drops (go for puck) |
| **Fighting:** grab · overhand · uppercut · block · dodge | LT · RS ▲ · RS ▼ · RT hold · RT tap |

B and X do nothing on the ice, as in NHL 14. The D-pad no longer skates. Not in this game (no system for
them yet): boardplay (Y near the boards), pin to boards, chop/sweep with RB + RS, last man back, goalie
controls, net battles, celebrations on buttons. The Moves screen shows this layout whenever a pad is plugged in.

Rig check: a virtual Xbox pad pressed every input above through real frames, and each did its job
(including a poke pressed without the puck not turning into a drop pass if you win it meanwhile).

## v0.26.2 — dekes on the stick alone

On a phone the dekes had no way in once the DEKE button went. Now, the NHL way:

- **Flick the right stick to a side and let it snap back = DEKE**, a quick step round them with the
  puck. Hold it there instead and it is plain stickhandling.
- **Swing it fast side to side = DANGLE**, and the word now shows over you so you know it took.
- **Side, then pull back = TOE DRAG** (unchanged); **side, down, round = SPIN-O-RAMA**.
- DEKE and DANGLE now pop their names over your skater like the other moves.
- The stick hint under the right stick on a phone reads: FLICK ◀ DEKE · ◀▼ TOE DRAG · ◀▶◀ DANGLE · ▲ SNAP · ▼▲ SLAP.

Rig check: a flick either way is a DEKE (also when the whole flick lands inside one frame), a held side is not,
side-to-side is DANGLE, and toe drag, spin and snap still come out.

## v0.26.1 — the skill stick sees a quick flick

The skill stick did nothing on a real phone because the game read the right stick once per frame
and zeroed it the moment the thumb lifted. A quick flick can land, move and lift between two frames,
and more easily when the phone runs below 60 fps, so the game never saw it. The buttons already had a
latch for this; the stick didn't. Now every change of the right stick's position (middle, a side, up,
down, and how far) is recorded, and the following frames play it back one step each, the lift
included. Rig check: a snap delivered entirely inside one frame did nothing before and shoots now;
fast slap, wrist, toe drag and check the same.

## v0.26.0 — phone controls like NHL: two sticks, no DEKE button

On a phone everything is on the sticks now, the way NHL plays on a pad. The DEKE button is gone
(it comes back as BLOCK in a scrap). Buttons: PASS, TURBO, SUPER / POKE.

| | How (phone) |
|---|---|
| Skate | left stick |
| Stickhandle / dangle | right stick side to side |
| Snap · wrist · slap · fake | flick ▲ · ▼ round ▲ · ▼ then ▲ · ▼ and let go |
| **Toe drag** | right stick to a side, then pull back (shoot straight after: off the deke) |
| **Spin-o-rama** | right stick side, down, round to the other side |
| **Cut** | flick the left stick hard sideways at speed (a steady steer never fires it) |
| **Pull back** | flick the left stick from forward to back at speed |
| One-timer | no puck: hold the right stick ▼ as the pass comes |
| Body check | no puck: flick the right stick at them |
| **Defensive stance** | automatic: a carrier coming at you, you between him and your net; TURBO breaks it |

Toe drag and spin also work from the stick alone on a pad and keys now. Between the legs,
lacrosse, the one-handed reach and the chip stay on the DEKE modifier (pad LB, key L).

**Touches that lose their lift.** iOS can drop a finger's lift event, for example when the controls
hide under your thumb for a goal replay or a menu, or when a system swipe takes over. Before, that
could leave a stick ignoring every new touch, or TURBO stuck on. Now, when the last finger leaves the
screen, every button and stick is released, and a stick whose finger is gone takes the next finger
that lands. Leaving the app does the same, and pinch-zoom is blocked.

Rig-checked with real multi-touch on emulated iPhones, tall and wide. Still not tried on a real phone.

## v0.25.0 — the phone playtest build

This build is for playing on an iPhone and reporting back. Every skill-stick gesture was driven
on emulated iPhones with real multi-touch (two fingers down at once where a move needs it),
and the phone screens were checked on three sizes, tall and wide. What changed:

- **Slap shots survive a thumb.** Pulling the right stick down and pushing it up used to lose
  the slapper if the thumb sat in the middle for more than about 80 ms on the way through. A
  wound slap now keeps its path until the fake would fire (0.17 s).
- **No phantom shot after a check.** If you check or poke the puck loose and pick it up while
  your thumb is still pushing the right stick, it no longer fires a shot. Let the stick come back first.
- **Touch words from the first frame.** On a phone, hints, the fight bar and the HUD
  say thumbs (RIGHT STICK, DEKE, TURBO) from the start, not keys. The drawn MENU box no longer
  doubles up with the touch MENU button.
- **Taps under a stick zone survive a slow frame.** A quick tap on a teammate inside a stick zone
  (wide screen) is now timed by the touch's own timestamps, with 260 ms allowed, so a frame hitch can't turn it into a stick hold.
- **Bigger MENU target.** It looks the same, but its touch area is now 46 px tall.
- **Name tags stay under the scoreboard.** In a scrap close-up, ▼ YOU no longer runs into the score.
- **PLAYTEST HUD** (Options, or add `#playtest` to the end of the link; `?playtest` also works on a local copy): frame
  rate, screen size, what both sticks read, DEKE (HELD / ARMED), the right stick's gesture path
  (D, L, R, U, WOUND) and the last four shots and moves the game recognised, e.g.
  `SLAP < CUT < OT PERFECT`.

### Playtest checklist (iPhone)

Turn on PLAYTEST HUD, play a 3-on-3, and try each of these. Note any that don't come out
the way your thumb meant, and what the LAST line said instead.

| Try | How | LAST should say |
|---|---|---|
| Snap | flick the right stick up | SNAP |
| Wrist | right stick down, round the side, up | WRIST |
| Slap | right stick down, hold, push up | SLAP |
| Fake | right stick down, let go | (nothing fires, you keep it) |
| Deke | flick the right stick to a side and let it snap back | DEKE |
| Dangle | swing the right stick side to side fast | DANGLE |
| Stickhandle | hold the right stick left / right | PATH shows L / R |
| Toe drag | right stick to a side, then pull back | TOE DRAG |
| Spin | right stick side, down, round to the other side | SPIN-O-RAMA |
| Cut | skating fast, flick the left stick hard sideways | CUT (again: DOUBLE CUT) |
| Pull back | skating fast, flick the left stick from forward to back | PULL BACK |
| One-timer | without the puck, hold the right stick down as a pass arrives | OT PERFECT / GOOD / EARLY |
| Tap to pass | tap a teammate on the picture | (pass goes to them) |
| Check | no puck, flick the right stick at the carrier | (they go down) |
| Stance | no puck, a carrier skating at you | (you square up and face him; TURBO breaks it) |
| Scrap | in a fight: ▼ jab, ▲ big one, ◀▶ duck | |

Also worth a note: the fps on your phone (it's red below 45), anything you can't read, any
button your thumb hits by mistake, and whether tall or wide feels better.

Rig-checked only, no real phone yet. The test machine draws in software at 11 to 15 fps, so
frame rate on a real iPhone is unknown until you try it. One known cosmetic item: on the
smallest phones (SE-size) held wide, the hint bar runs a little under the translucent PASS button.

## v0.24.0 — LINE CONTROL: play the whole line

Options → **LINE CONTROL**. **YOUR PLAYER** is the default and plays exactly as before: you're your own skater all game.
**THE LINE** is NHL '94-style control, built for 3-on-3 where you'd otherwise be stuck out of the play:
- **You go with the puck.** The moment your pass leaves the stick you're on the receiving end, so you take the one-timer
  ring yourself. A linemate who picks up a loose puck becomes you.
- **On defense you're the man nearest the puck.** It's sticky (it waits until another linemate is clearly closer, and never
  flips more than once in 0.7 s), so it doesn't flicker. In a minute of hands-off play control changed 7 times.
- **Switch by hand:** press PASS without the puck to jump to whoever is nearest it, or tap a teammate on the picture.
- The ▼ YOU marker and the camera follow whoever you're on, with a quick ▼ over the new man when you switch.
- **Pay and records follow your own skater:** his goals, assists and hits, whoever was steering him at the time. The box
  score still marks him with ▸.
- Not used in online games, drills, the shootout, Stick School, free skate or one-on-one.

**Found and fixed while testing:** a single PASS press could switch twice in the same instant (to the nearest man, then
straight back), because the newly controlled skater read the same press. A switch now uses up the press.

**Not tested:** how it feels to play a whole game on THE LINE with real thumbs.

## v0.23.0 — linemates who play with you

The computer skaters on your line now do the things a good linemate does.

**They call for it.** When you're carrying and one of them is in a good spot (in range of the net, nobody near, and a clean
lane from you), he shouts: HEY! / HERE! / TAPE! / I'M OPEN! / YEAH YEAH!
- Calling also moves the ▲ pass marker onto him, so PASS goes to the open man.
- Each one shouts at most every couple of seconds.

**They one-time your passes.** Pass to a linemate in shooting range with nobody on him and he'll often hit it first time
instead of stopping it. Better shooters do it more. On the rig it was 13 to 14 one-timers from 20 feeds into the slot.
The other side does this too, off their own passes.

**Give-and-go.** Pass, then drive the net. If you're open and closer to the goal than him (or level and flying at it), he
gives it straight back ("GO!", "GIVE AND GO!"). On the rig it came back 9 times out of 12.

**Tested and dropped:** I also tried support players hunting for open ice around their spot. Paired all-computer games
showed no measurable extra room (about 30 units either way), so I took it out.

All-computer games score about as before: 7 goals over three 90-second games, against 10 on the old build.

**Not tested:** whether the shouting gets annoying over a full session, and how often the give-and-go feels right with
real thumbs.

## v0.22.0 — timed one-timers, see-and-tap passing, keepers that tire

Three ideas from the hockey-controls research I set aside last round for NHL 14.

**Timed one-timers (from NHL 25's skill one-timer).** When a teammate passes to you, a ring appears round your feet and
shrinks as the puck gets closer. It turns blue in the last moments and gold if you're already on the shot.
- Hold SHOOT into it (or flick the right stick up/down before it arrives, as before) and you're graded when it lands:
  - **PERFECT**: you got on it in the last 0.3 s. Hardest shot in the game short of a SUPER, tighter aim, and the keeper's
    save chance drops.
  - **GOOD**: you got on it up to 0.65 s before, or snapped it the instant it landed.
  - **EARLY**: you'd been holding it a while. A weaker, looser shot.
  - **LATE**: you took it then shot a beat after. Still counts as a one-timer, but most of the extra pace is gone.
- Rig numbers from the same pass: PERFECT 339, GOOD 315, EARLY 294, LATE 224.
- A PERFECT one-timer goal gets its own call. There's a new trophy, ON THE TAPE (5 of them), and a daily contract.

**See-and-tap passing (vision / icon passing).**
- While you carry, a small ▲ floats over the teammate your PASS button would go to right now, so you know before you press.
- On a phone, or with a mouse, **tap a teammate on the picture to pass straight to him**, wherever you're facing.
  Taps go through the stick zones too: a quick touch that doesn't move isn't a stick input, so it counts as a tap on the
  picture. Only the actual buttons (PASS, TURBO and the rest) keep their own taps.

**Goalie fatigue (from NHL 24's Exhaust engine).**
- Every shot a keeper faces tires him, and shots within a few seconds of each other tire him twice as fast. A tired keeper
  saves less, up to 20% less when he's spent.
- At about 70% he's **GASSED**: it flashes over him and Hal and Nigel notice.
- He gets his breath back slowly while play goes on and quickly at any stoppage.
- Keep the pressure on and keep shooting.
- Five quick saves on the rig took a keeper from 0 to 0.82.

**Tested** with real touch taps in a phone-sized landscape page: above the sticks, under the left stick zone and under
the right one all passed to the tapped teammate.

**Not tested:** the ring's timing with a thumb on a real iPhone, or whether the windows are generous enough at phone frame
rates.

## v0.21.0 — NHL 14 controls: one-touch dekes, explosive skating, the defensive strafe

You asked for the best hockey controls ever, then pointed at NHL 14. NHL 14 shipped one-touch dekes, a second year of True
Performance Skating (explosive first strides, quicker pivots, lateral strafing for defense), momentum-based Collision
Physics and the Enforcer fighting engine. Momentum hits (closing speed times body size) and fights were already in this
game, so this round brings over the other three, done in FIVE HOLE's own way.

**One-touch dekes.** Hold DEKE (pad LB, key L; on a phone tap DEKE and you have about a second) and *flick* the **left**
(move) stick. The right-stick moves still work exactly as before.
- **Flick to a side: CUT.** A hard 45-degree cut that way with the puck dragged across. There's no wait between cuts, so
  they chain: CUT, DOUBLE CUT, TRIPLE CUT. Third and fourth cuts can get away from you if your hands aren't good.
- **Flick back: PULL BACK.** The puck goes to your heel and you brake, so a defender who lunged goes past.
- **Flick forward from a still stick: CHIP AND CHASE.** You chip it past him, he can't touch it for a moment, and you go
  and get it.
- It has to be a flick. A slow steer with DEKE held never fires one, so you can still skate normally.
- Whoever is in front of you has to guess. If they guess wrong they're wrong-footed for half a second (no poke, no check)
  and it pops BEAT HIM. Better hands make them guess wrong more.
- A shot right after a cut counts as off a move, so it beats goalies more often (same as the right-stick moves).
- The computer's skaters with good hands cut too.

**Explosive first strides.** From a standstill or slow glide your first few pushes are much harder. You reach 62% of top
speed in the first sixth of a second (it was 46%). Top speed is unchanged.

**Quicker pivots.** Your body turns faster at low and medium speed, so changing direction in tight reads right.

**The defensive strafe.** Hold DEKE *without* the puck: you square up to the play, always facing the puck (or the
carrier), and shuffle any way you push. You give up a fifth of your top speed, and your stick is in the lane, so passes get
picked off from further away. Let go to turn and skate.
- Two-stick scheme: checks were already on the right stick, so DEKE without the puck is now only the strafe.
- Buttons scheme: a quick tap of DEKE without the puck is still the body check (it fires when you let go). Hold it
  and you strafe.

**Online:** the strafe and the one-touch dekes go over the Link too.

The moves list (MENU, THE MOVES) has the new entries.

**Tested on the rig, not on a phone.** A probe holds the real keys:
- L + a side flick cuts 52 degrees, and the chain reads CUT, DOUBLE CUT, TRIPLE CUT with the puck kept.
- Pull back takes 67 down to 32. The chip goes 76 and you skate onto it inside 1.3 seconds.
- Holding L and skating straight fires nothing.
- The strafe faces the puck within 1 degree while sliding sideways at 58 (cap 59).
- The defender bit on 3 to 7 cuts in 30 tries, depending on the run.
- The full regression suite passed.

**Found while testing:** on a phone, if the camera is still swinging round behind you (straight after a faceoff, say), a
sideways flick can read as forward and give you a chip instead of a cut. Not tested: how the flick timing feels with a
thumb on a real iPhone, and whether cuts are too strong.

## v0.20.0 — tips, blocks, power plays and breakaways

This round is all hockey: the things that happen in front of the net and the swings in a game.

**Tip-ins.**
- A shot that goes past a teammate in front of the net can get redirected. The tip goes at a corner,
  after the keeper has already set for the first shot, so tips are harder to save.
- Yours: hold SHOOT (or flick the right stick up) as the shot comes through and you'll get a blade on it
  far more often. The computer's skaters tip one now and then, more if they have good hands or GARBAGE MAN.
- The tipper gets the goal. The shooter gets the assist.

**Shot blocks.**
- A shot that hits an opponent is a block now, not a random bounce. The puck dies and pops up off the pads.
- The blocker drops to a knee for half a second, gets a bit of SUPER for it, and Hal calls it.

**Power plays.**
- A cheap shot still sits you for 15 seconds. Now the other side is told it's a POWER PLAY, and the
  scoreboard shows "POWER PLAY {team} · 0:xx", flashing, until it ends.
- A power-play goal lets the player in the box out early. A goal by the side that's a man down is SHORTHANDED.
- If both sides have someone sitting (a scrap), nobody is a man up.

**Breakaways.**
- When the carrier gets past centre with nobody back but the keeper, it's a BREAKAWAY: a call on screen, Hal,
  the crowd, and a short slow-motion beat if it's you.
- The keeper comes out of the net to cut the angle while you're still far away, then backs in as you close.
  Make him commit and go around him, or shoot early before he's set.
- In the one-on-one Ladder there's no call (every rush would be one), but the keeper still comes out.

**Rebounds.** A goal within a second and a half of a kick-out save is a rebound goal.

**Game point.** At the faceoff after a goal, the scoreboard calls GAME POINT for a side that's one away. At
deuce (win by two, so it's "next goal wins") Hal says so.

**The booth** has new pairs for all of it: tips, blocks, power-play and shorthanded goals, breakaways,
breakaway goals, rebounds, game point and next goal wins.

**Records.** Blocks, power-play goals, breakaway goals, shorthanded goals and rebound/tip goals count toward
your life stats. Five new trophies (SHIN PADS, GARBAGE COLLECTOR, MAN UP, ONE ON ONE, CHEEKY) and four new daily
contracts. Three or more blocks in a game get a line on the results screen.

**Tested on the rig, not on a phone.** A probe forces each situation in a real 3-on-3:
- Tips: 21 tips from 40 point shots past a computer teammate, 9 of them goals.
- Blocks: 20 from 20 shots into a defender, each one into the kneel.
- Power play: called, the clock shows, a goal frees the boxed player.
- Breakaway: called, the keeper comes out about 8 units, goes back home after, and the goal counts as a breakaway goal.
- Rebound goal, game point and the win-by-two rule all check out.
- The full regression suite passed.

Not tested: how any of this feels in your hands, whether tips are too easy or too rare in real games, and fps on an iPhone.

## v0.19.0 — the Shore: walk off the ice, your crib, and skaters in real gear

**Skaters wear hockey gear now.**
- Real skates: a boot, a white holder and a steel blade that catches the light. Everybody stands on their blades.
- Hockey gloves on both hands.
- A number on the back of the sweater (stencil digits, outlined so they read on any colour).
- Breath in the cold: a puff every couple of seconds on the Pond and the lot, quicker when you're working.
- Everybody still looks like themselves: the gear goes over each character's own clothes.

**Two gates in the near boards.**
- Skate through one and you step off the ice onto the bank. Guards go on your blades, the stick goes up on your
  shoulder, and you walk: no edges and no glide.
- Turbo is a jog. Footprints stay in the snow behind you.
- Walk back through a gate and you're skating again. The puck stays on the ice.

**The Shore, the bank behind the near boards:**
- **Your crib.** A log cabin with lit windows and a smoking chimney.
  - Walk in through the door: the roof comes off and the near wall goes, so the camera can see you inside.
  - It starts with a wood stove, a bunk and a closet. The rest you buy.
- **The corner store.** Edric Sorrel, clerk, sells 13 things for the crib and 11 for the closet.
- **The bench.** Hank, a fire barrel, and one story a day. Sit with him once a day for +15 Respect.
- Gary leans on his van. Ruby builds a snowman. Trish shovels the path. Desmond laces up on the boardside bench
  (one question: which one is the left skate). Nexx films all of it.
- Walk up to any of them and they say their piece.

**The crib's things, and what they do:**

| Thing | What it does |
|---|---|
| The rug | Nothing. It ties the room together. |
| Stick rack | Every stick you own, on the wall. |
| String lights | Bulbs along the eaves. You can see them from centre ice. |
| Trophy shelf | A cup for every trophy you've won. |
| Tape bench | +2 hands |
| Skate sharpener | +2 speed |
| Weight bench | +2 checking |
| The kettle | Every game starts with a quarter of a SUPER. |
| The flag | Games pay +10% HC. |
| Record player | Games pay +10% Respect. |
| Couch and the tube | Sit down once a day for +15 Respect. |
| Neon sign | FIVE HOLE in pink over the TV. |
| A pup | Follows you round the bank, and waits at the gate while you skate. |

**The closet.** Glove colour, blade-guard colour, a scarf, and your number on your back (1 to 99).

**Emotes.** Wave, stick tap, shrug, flex, sit, dance, and a snow angel (on the snow only).
- From the hub menu, or keys 1 to 7.
- Moving stops one.

**Hub menu:**
- GO HOME puts you straight inside your crib.
- EMOTES opens the emote list.

**Rig-checked, not yet felt on a phone:**
- Walking on and off at both gates.
- The walls, the store, the van and everything in the crib you can't walk through.
- Every crib perk on the stat sheet and in the payout.
- Closet changes showing on the model.
- Emotes.
- The full regression suite.

Not tested: a real iPhone, how the walking feels, or the frame rate with the Shore's extra characters on screen.
Shore characters behind the camera are skipped to save frame time.

## v0.18.0 — real skating: momentum, hockey stops, cut-up ice, and a puck that lives on the blade

**Skating has weight now.**
- You push along your blades and the edges grip sideways. Your speed carries: turns are arcs, not snaps.
- The faster you go, the wider the tightest turn you can hold. Leaning into a turn scrubs a little speed off.
- Let go of the stick and you glide a long way, like real ice.
- From a standstill you can still go any direction straight away.

**Hockey stops.**
- At speed, pull the stick the opposite way: blades turn across, snow fans out ahead of you, and you stop in about a
  quarter of a second, then push off the way you asked.
- The CPU does the same thing, so you'll see everybody stopping and starting instead of turning on a coin.

**Backwards defence.** A CPU defender backing up on a puck carrier turns to face them and skates it backwards.

**The ice gets cut up.**
- Every skate leaves a mark. A stride is a V of pushes out to the side; a glide is two straight lines.
- A hard carve digs the outside edge deeper and kicks up a little snow.
- A hockey stop scrapes a wide white band.
- The sheet starts clean every game and fills up as you play; old marks fade out after about a minute.

**The puck on the stick.**
- Carrying, the puck rocks heel to toe on the blade in time with your stride, and the blade goes with it.
- The puck is on a spring to the blade, not glued:
  - it swings out wide on a hard turn;
  - it gets dragged on a stop, then comes back;
  - a pass coming in is cushioned onto the blade instead of snapping there.

**Stick School** squares you up to the screen and settles your glide for the stick lessons, so left on the stick
is still left on the blade now that the ice carries you.

**Passes and shots.**
- The puck now leaves from where it actually is on the blade, instead of popping out a stick-length ahead.
- Every release kicks up ice chips. A hard shot (slapper, one-timer) gets a crack of light off the blade and a
  streak behind it.

## v0.17.0 — NEXT-GEN: real shadows and a proper picture

A new renderer pass on top of Rootdeep 64. It's on by default: OPTIONS > GRAPHICS > **NEXT-GEN**.

**Real shadows.**
- Every skater, goalie, goal frame and the boards now cast a real shadow on the ice, from the venue's key light.
- They also shadow themselves (the far side of a body sits in shade).
- Before this, everybody stood on a round dark blob. The blob stays, lighter, as a contact shadow under the skates.
- How it works: the light draws the scene into a 2048 depth map each frame, and the ice and bodies read it back with
  smoothed edges. It works on plain WebGL1, so no extensions are needed.
- Each venue's light was tilted so the shadows fall long and to the side, where the camera can see them:
  - the Pond's moon and the dome's lamps come from the right;
  - the cage's hangs from the left.

**Bloom and lamp streaks.**
- Lamps, the bonfire, string lights, fireworks, sparks and the ice's lamp glints now glow into the air around them.
- Bright lamps get a soft sideways broadcast-lens streak.
- Only things that actually give off light glow. The scene marks them as it draws, so the white ice doesn't haze over.

**A film grade per venue.**
- The Pond is cool moonlight with blue shadows.
- The lot is sodium-warm.
- The cage is gritty, with more contrast and grain.
- The dome is clean broadcast white.
- A real lens vignette and a fine film grain replace the old painted-on vignette.

**FXAA.** Edge smoothing now happens in the final pass, so it works through the new offscreen pipeline.

**The three settings.**

| Setting | What you get |
|---|---|
| NEXT-GEN | Everything above. |
| SHARP | v0.16's picture: full resolution, no shadows or post. |
| RETRO 240 | The old console look. |

**On a slow phone.** If the frame rate stays low even at the lowest resolution, the game drops shadows first, then the post pass,
by itself, and climbs back up in resolution.

## v0.16.0 — STICK SCHOOL

Big Merv teaches you the sticks on the Pond, one thing at a time. Each lesson waits until you've actually done it.

**Where it is:**
- the first-time menu when you arrive on the Pond;
- Merv's DRILLS (top row, marked START HERE until you finish it);
- MORE on the home screen.

**The lessons (two sticks).**
1. **Skate:** skate into three glowing rings.
2. **Turbo:** hold TURBO while you skate.
3. **Stickhandle:** right stick left, then right, four times.
4. **Snap shot:** flick up.
5. **Slap shot:** pull down, hold, push straight up.
6. **Wrist shot:** down, roll round a side, then up.
7. **Deke:** tap DEKE, then push to a side.
8. **Pass:** two passes to Merv. He gives it back.
9. **Body check:** one of theirs wanders around with the puck. Skate up and flick at them.
10. **Beat the goalie:** score one. He is mostly asleep.

On the buttons scheme the stick lessons are swapped for SHOOT (hold, let go), DEKE and CHECK with the buttons.

**The stick diagram.**
- A little stick on the left of the picture plays the motion over and over in blue.
- Your own thumb (or arrow keys) is drawn on top in pink, or yellow for the left stick, so you can see whether
  you're doing what it's doing.
- Lessons that use a button show it, and it lights up while you press it.
- A shot of the wrong kind gets a word from Merv ("THAT WAS A SNAP. CLOSE. AGAIN.") instead of counting.

**Skip and pay.**
- Stuck for 20 seconds? A **SKIP ›** button shows up.
- The first time through pays 200 HC (20 after that).
- Finishing without skipping gets "NOTHING SKIPPED: MERV IS IMPRESSED. HE IS ALSO ASLEEP."

## v0.15.0 — the regulars play you, fireworks over the Pond

**Challenge the regulars.**
- Erin, Louie, Zeke and Saphhy skate laps on the Pond. Skate up to one and they stop, turn to face you, and a
  green **1 ON 1** tag goes up over them, with their line:
  - ERIN: "NICE AND STEADY. ONE ON ONE, FIRST TO 3?"
  - LOUIE: "WOOF. WOOF? (HE HAS BROUGHT YOU A PUCK. FIRST TO 3.)"
  - ZEKE: "QUICK THING: YOU, ME, FIRST TO 3. THEN I'M BACK TO WORK."
  - SAPHHY: "HI. (SAPHHY IS ALREADY HOLDING A PUCK.)"
- Press A (or tap the panel) and you play them: **1 ON 1 · THE POND**, first to 3, win by 2, goalies in, on
  the Pond. It pays a bit less than a full game, counts for rivalries, trophies and Rink Smarts, and the
  results show your record against them ("ON THE POND vs ZEKE: 3-1"). The record shows on their panel next
  time too.
- The others keep skating while one talks to you. If you're playing as one of the regulars, a spare (Marcus or
  Bottie) skates in your place.

**Fireworks.**
- A goal on the Pond (in a game, or just shooting around the lobby) sends up fireworks.
- The home screen sets one off every few seconds.
- They're placed off to the side of whatever camera is up, so they don't burst behind the logo.

**For phones.**
- When the game has had to lower its resolution to keep the frame rate up, the extras thin out first: half the
  snow, fewer sparks off the fire, no glow round the bulbs, smaller fireworks.

**Online.**
- Guests now see the same save the host's goalie makes (glove, blocker, kick, stack and so on). Before, a
  guest always saw the default butterfly.

## v0.14.0 — sticks that work on a phone, a home that's alive, and a better picture

**The phone sticks.**
- **Phone held tall: the left stick was dead.** The touch area for the move stick had shrunk to zero height,
  so only a thumb landing exactly on the drawn circle registered, and anywhere else did nothing. Now the whole
  left half of the deck under the picture is the move stick: put your thumb down anywhere and drag. Held
  sideways it was already a big area, and it still is.
- **The right stick floats too.** Wherever your right thumb lands (anywhere on the right that isn't a button)
  is the centre, and the stick reads from there. A flick from anywhere now reads true. Before, landing off the
  centre of the pink circle already counted as a push, so a thumb that came down low started a wind-up.
- **Nothing sticks.** If a menu pops up under your fingers, both sticks let go.
- The hub no longer draws a second MENU button under the touch one.

**HOME.** The title screen is now the Pond at night instead of an empty barn:
- your player stands at centre ice;
- the regulars (Erin, Louie, Zeke, Saphhy) skate laps;
- the hosts wait at their lit booths, the bonfire crackles behind them, and the northern lights move overhead.

With a player saved, three tiles take you straight there:
- **HIT THE POND**
- **QUICK GAME** (pick-up 3 on 3, right now)
- **MORE** (options, how to play, new player)

Your card shows rank, HC and the day's event, and the hosts take turns saying their lines along the bottom.
First time on? It's still TAP TO LACE UP. Phone held tall: the home screen now fills the whole screen (the control deck only appears on the ice).

**The Pond (hub)** gets the same world:
- a booth with a striped awning and a sign behind every host;
- lamp posts with strings of coloured bulbs between them;
- the bonfire with sparks going up, and snow coming down;
- the regulars skating laps.

**Graphics.**
- **A real sky** over the outdoor rinks: a gradient dome with stars, and the northern lights over the Pond.
- **Snow** falling on the Pond.
- **Light shafts** from the Dome's roof lamps.
- **Worn ice:** skate cuts, carved turns and frost on every sheet.
- **Highlight roll-off** in the lighting, so the brightest ice stops clipping to flat white and the texture shows.
- **A soft vignette** at the screen edges (off in RETRO 240).

## v0.13.0 — goalies that move like goalies, and skaters that look alive

**Goalies.**
- **Gear on the bones.** The leg pads used to be two white blocks floating in front of the goalie. Now:
  - leg pads strap to the shins, with knee blocks and a team-coloured stripe;
  - thigh guards ride the thighs;
  - the catching glove sits on the left hand, the blocker on the right.

  They all move with the legs and arms.
- **Stance and tracking.** A wide, low stance with knees in and the glove open. The goalie turns square to the
  puck, sinks deeper as it comes closer, follows it with their head, and T-pushes along the crease when they
  move side to side (one leg pushes, the other steps).
- **The save fits the shot.** Before, every save was the same splits. Now the goalie reads where the puck is going:
  - **BUTTERFLY:** low, in tight. Down on the knees, pads flared.
  - **KICK SAVE:** low and wide. One pad shoots out to the post.
  - **PAD STACK:** very wide. Laid out across the crease.
  - **GLOVE:** high, glove side. The glove snaps out.
  - **BLOCKER:** high, stick side. The blocker punches it away.
  - **BODY:** high and straight at them. Arms in, take it in the chest.

  On a goal the goalie still makes the attempt, just late, then **slumps** onto their knees, head down, and
  slaps the stick on the ice. On the rig, one CPU game came out at 13 butterflies, 8 kicks, 7 blockers, 4 body,
  2 stacks and 1 glove.
- **Freezing it.** A glove save **shows you the puck in the glove**, held out to the side. Anything else gets
  covered: down in the butterfly, glove over it on the ice.

**Skaters.**
- **Eyes on the puck.** Every skater without the puck turns their head to follow it.
- **Starts and glides.** A hard start from slow is choppy and fast: up on the toes, leaning out, the free arm
  pumping. Let go of the stick at speed and the skater glides on both blades, legs together, and stops striding.
- **Leaning into turns.** The skater leans further into a turn the faster they're going.
- **Taking a pass.** The blade goes out to meet a pass on its way to you, and your head turns to watch it in.
- **Faceoffs.** Centers crouch over the dot with the blade down. Whoever wins the draw twists and sweeps it back
  with a real draw stroke.
- **The pile-in.** After a goal, the scorer's teammates skate in and grab them (arms round, everyone bouncing)
  instead of each celebrating alone.

**CLOSE FOLLOW camera** (Options > Camera): the follow camera pulled in tight so you can see the hands, the
stick and the skates. FOLLOW YOU is still the default.

## v0.12.0 — a real skeleton, contact, and Knockout rules for the scrap

**The skaters got a new skeleton.** The stick used to be a one-hand fighter weapon that never went near the puck,
so a deke looked like nothing. Now it's a real hockey stick:
- **The blade is locked to the puck.** Wherever the puck is (pulled across on a toe drag, behind you on a
  between-the-legs, round you on a spin-o-rama), the blade is on it.
- **Both hands hold the stick, solved every frame with arm IK.** Top hand at the knob, bottom hand down the shaft.
  The shoulders slide toward the stick like a real clavicle.
- **Wind-ups and follow-throughs per shot.** A slapper raises the blade over your shoulder and finishes high; a
  snap is a short wrist roll; a wrister drags and rolls the blade over. Passes sweep, pokes lunge one-handed, and
  a fast skater without the puck carries the stick one-handed.
- **The puck rides out wide** (at the blade, not under you), and the dangles carry it right across the body, so the
  follow cam behind you can see it move. The puck and your stick also show as a faint silhouette when your own
  big head is in the way.

**Skating.** A real stride: the push leg opens and drives back, the knee tucks on the way back, the free arm swings,
and the shoulders counter-rotate. **Crossovers** on hard turns (the outside leg steps over), a **hockey stop**
(body swings sideways, knees deep) when you brake hard, and **backward C-cuts** when you skate backwards. The
crouch is deeper the faster you go, and deeper again on turbo.

**Contact.** Skaters have weight now. Before, they slid through each other with a soft shove. Now:
- **Collisions carry momentum.** Weight comes from size and the CHECK rating. Skate into someone hard and someone gives:
  - **SHAKEN UP:** off balance. You can't shoot or pass for a moment, and you might cough up the puck.
  - **Down:** flat on the ice. Hit from behind and you go face first; hit from the front and you land on your back
    with your skates in the air. Either way you slide and spin.
- **The boards are a weapon.** Go down into the boards and it's a CRUNCH: the camera shakes and the booth calls
  *INTO THE GLASS* ("{m} PUTS {n} INTO THE GLASS!" / "YOU COULD HEAR THAT IN THE CAR PARK, HAL.").
- **Hit-stop.** Big hits freeze the frame for a few hundredths of a second, the way the fighter does, and a comic-book
  word (POW! WHAM! CRUNCH! OOF!) pops over the hit.
- **Body checks** now have a middle result: a near miss staggers instead of flattening.
- On the rig, 4 CPU-vs-CPU games (15 minutes of play) had 154 staggers, 39 knockdowns and 4 board crashes.

**The scrap is North Coast Knockout now.** Same cast, same move names, on skates:
- **JAB, JAB, UPPERCUT:** tap SHOOT (J) three times. The third is the big one.
- **BIG ONE:** PASS (K). A haymaker: slow, and it knocks them back.
- **BLOCK:** hold DEKE (L). You take a scratch instead of a hit, and it builds meter.
- **DUCK:** flick the right stick to a side. A heavy blow whiffs over you.
- **GRAB:** TURBO (Shift). Grabs the sweater and pulls it over their head, then you go to work underneath.
  It beats a block and loses to a punch.
- **SPECIAL:** SUPER (I). Push the stick as you press it for the second special. The eight Knockout fighters bring
  their own specials:
  - Will: SELFIE FLASH, MAZEL TOV LASER
  - Erin: TOWEL WHIP, LEASH LASSO
  - Louie: ZOOM ZOOM ZOOM, TURBO ZOOM
  - Lil Bottie: CLANKER GUNS, CHAIN STUN
  - Gas Guy: THUMBS DOWN, TIRE PRESSURE. He still knows them. They cut him anyway.
  - Corbin: CAN I GET A KISS, SNEAKY KISS
  - Marcus: DAB CLOUD, DOUBLE OR NOTHING
  - Mama: BOTTLE TOSS, MOM VOICE

  Everyone else swings their own weapon once (Zeke's MECHANICAL KEYBOARD, Brick's PLUNGER, Desmond's FORK...) or throws a GLOVE FLURRY.
- **SUPER:** when the meter glows, SUPER (I) throws your Knockout super, with its name: BIKE LANE, SPROUT STAMPEDE,
  JUDGEMENT, AIR SUPPORT, FREE AIR, 007, HYDRO JET, BEAN ON THE MOVE. The camera moves in.
- **FINISH IT.** Empty their bar and you get a moment to press SUPER for your **-ALITY** finisher (SELFIE-ALITY,
  GARDEN-ALITY, BORK-ALITY...; everyone else gets their own name plus -ALITY). New trophy: **FINISH IT** (250 HC).
- **Health and super bars**, Knockout-style, and a 22-second clock. If time runs out, the higher bar wins.
- **Hit-stun decays** if you keep landing the same combo, and after five hits in a row they shrug it off,
  so nobody gets jab-locked.
- **Drop the gloves yourself.** For four seconds after someone flattens you, press SUPER without the puck
  (*I: DROP THE GLOVES* flashes over you) and you go after whoever did it. Up to three scraps a game.
- On the rig, 10 CPU-vs-CPU scraps all ended in a KO and a finisher, at 17 to 25 seconds each. A test with a robot
  mashing the buttons against a tier-3 CPU stayed close (81 to 85 at the halfway mark).

## v0.11.0 — the computer gets hands, rivals talk, and P-U-C-K

**The computer stickhandles.** CPU carriers now use the same analog stickhandling you do: the puck rides on the
side away from the nearest stick, and the better a skater's hands (and the harder the rink), the more often they
**dangle** when someone closes in. That's the same double-crossing whip a person does, so poke checks against it
land at the lower dangle rate. Their shots are mixed: **snap** shots off the rush, **wrist** shots
(the rolled, truer one), **slappers** when they have time and room, and the plain wind-up. On the rig, six
CPU-vs-CPU games came out at 80 snaps, 112 wrists, 17 slappers and 65 plain shots, with 99 dangles. v0.10 was 11 snaps and
132 plain wind-ups with no dangles.

**Fixed:** after your first wrist shot, every later wind-up also counted as a wrist shot (the roll flag never
cleared). It clears every frame now.

**Rivals.** Every Pocket Lantern face has an opposite in Mistake Bay (Will and Zeke, Erin and June, Marcus and
Brick...). When opposites are on the ice against each other:
- the booth opens on them (*"BAD BLOOD TONIGHT: WILL, ZEKE." / "I'VE SEEN THE GROUP CHAT, HAL. YOU DON'T WANT TO."*)
  and the Mistake Bay one gets the first word in;
- flattening your rival gets its own call (*"{n} LEVELS {m}!" / "THAT'S NOT HOCKEY, HAL. THAT'S HISTORY."*) and a burn;
- a goal on your rival's shift gets its own call, +15 juice, and usually a burn.

The burns are the trash-talk lines that sat unused in Mistake Bay's line book, plus new ones written for Pocket
Lantern in each skater's voice (Will: *"PATCH NOTES, ZEKE: YOU LOST."*). Any big hit has a one-in-five chance of a
burn at whoever went down. Your record against your own rival is kept forever and shown on the results screen.
Beating them five times is the new trophy, **BAD BLOOD** (300 HC).

**P-U-C-K** (in Merv's drills): the playground letters game, on ice, against Big Merv.
- The setter shoots from anywhere. Make it and the other one has to match it: same spot, same shot (SNAP, WRIST or SLAP).
- Miss a match and you take a letter. Four letters spells PUCK.
- Merv calls his own spots out loud ("THE POINT. SLAP. LIKE IN THE OLD DAYS.") and you match from a glowing ring.
- With the buttons, a tap is a SNAP, a short wind is a WRIST and a full wind is a SLAP. The word shows as you wind, green if it's the call.
- Medals for winning with letters to spare. If you are Merv, you play Old Thornback.

On the rig, with a robot shooting for you, makes ran 40–55% for both sides, and a game takes one to four minutes.

## v0.10.0 — the real skill stick, a sharp picture, wider ice

**The skill stick, done the way EA's NHL games do it** (NHL 25's own control list: snap shot = right stick up,
wrist shot = down then roll up, slap shot = down then up; the deke modifier on LB). The right stick is now the
stick itself, not a set of gestures:

| | Right stick |
|---|---|
| Stickhandle | hold it left / right: the puck goes there, out wide at full tilt (pokes from the far side mostly miss) |
| Dangle | whip it across the middle twice inside 0.6 s: pokes work about 40 % less for a moment (46 % → 28 % measured) and a shot straight after is OFF THE DEKE |
| Snap shot | flick up: quick, from wherever the puck is |
| Wrist shot | down, round a side, up: a third tighter on target (measured scatter 1.09 → 0.72) |
| Slap shot | down, then straight up; hold down longer for more |
| Fake | down, let go |
| One-timer | hold down or up before the pass gets there |
| Body check (no puck) | flick at them |

The named moves (deke, toe drag, between the legs, spin-o-rama, lacrosse, one-handed reach) now need the **DEKE
modifier**, the way NHL keeps them on LB, so ordinary stickhandling never sets one off by accident. Pad: hold LB
(SUPER moved to Y). Keys: hold L. Phone: your right thumb is already on the stick, so DEKE is a tap: tap it (it
lights up), then do the move within a second. The DEKE button now shows in two-stick mode, above the right stick
(it is CHECK when you do not have the puck). The line under the stick, HOW TO PLAY and THE MOVES all say the new
inputs. Online: the guest's stickhandling and wrist shots go over the Link.

**A sharp picture.** The 3D used to be drawn at 240 lines and stretched, which is the fuzz. It is now drawn at the
screen's own resolution (up to 2x on a phone, capped at about 1.7 million pixels) with smoothed edges (MSAA). If the
frame rate drops under about 42 fps for a second and a half it steps the resolution down 15 % at a time (to 45 %
at the least) and climbs back when there is room. OPTIONS > GRAPHICS: SHARP or RETRO 240 (the old look). (v0.17 adds NEXT-GEN, now the default.)

**Better light.** Lighting is worked out per pixel now, not per corner: a soft sky/ground ambient, a key light that
wraps, a specular sheen and a rim light on everybody. The ice is glossy: it catches glints off four lamps in the roof
and gets a sheen at low angles.

**Reflections in the ice.** Skaters, goalies and the puck are mirrored in the sheet (drawn only where the ice
is, faded as they get further from it, 20 % strong), on every rink and on the Pond. OPTIONS > ICE REFLECTIONS.

**Wider ice.** The sheet is 172 wide instead of 144 (about NHL-to-Olympic proportions), same length; corners a
touch rounder, faceoff circles moved out with it. Everything built off the rink's size (boards, glass, crowds,
the Dome's walls, the Cage's fence, the Pond's snow banks) follows.

Also: the PLAY chip no longer overprints itself on sharp screens.

Rig: every right-stick motion driven frame by frame (stickhandle both ways, slow swing, dangle, snap, snap from the
side, wrist both ways round, short / long / through-the-middle slap, fake, all six modifier moves held, the phone
tap-then-move, a late tap that has run out); poke odds against a dangle; wrist vs snap scatter; landscape and
portrait phones (iPhone 13 emulated) on the Pond, Lot and Dome; the whole regression set (flows, AI soak in every
mode, online two-tab, fights, Cup, drills, replays, badges). Not tested: a real phone's GPU and frame rate with the
new resolution, and how the stick feels under a real thumb.

## v0.9.0 — rink smarts and replays

Two more from GOT NEXT, done for hockey.

**RINK SMARTS** (GOT NEXT's street smarts badges). Every game you finish earns XP in four kinds of hockey, from
what you did in it: FINISHING (goals 30, shots 5), HANDS (moves 7, goals off a move 20), PLAYMAKING (assists 30,
passes 3), DEFENSE (checks 12, takeaways 15); a win is worth 25 % more. 100 XP is a point. Points buy badge tiers in
LOCKER ROOM > RINK SMARTS: BRONZE, SILVER, GOLD, ICED OUT for 1, 2, 3 and 4 points, each tier also needing one of
your attributes at a set level (the GOT NEXT rule). Thirteen badges, all real in the sim, all small per tier:

| Badge | Kind | Per tier |
|---|---|---|
| SNIPER'S EYE | Finishing | shot spread 8 % tighter |
| QUICK RELEASE | Finishing | wind-up loads 12 % faster |
| ONE-TIMER | Finishing | goalie 3 points worse on your one-timers |
| GARBAGE MAN | Finishing | goalie 3 points worse on your shots from in tight |
| SILK MITTS | Hands | moves come back 10 % sooner |
| VELCRO | Hands | pokes and lifts on you 4 points less likely |
| FLASH THE LEATHER | Hands | goalie 3 more points worse on a shot off a move |
| TAPE TO TAPE | Playmaking | passes 15 % truer and 4 % quicker |
| VISION | Playmaking | goalie 2.5 points worse on shots off your passes |
| PICKPOCKET | Defense | your pokes and lifts 4 points more likely |
| THE WALL | Defense | +6 checking power |
| IRON CHIN | Defense | 12 % shorter knockdowns |
| MOTOR | Defense | turbo burns 8 % slower |

Only your own skater carries badges, and not online (the Link stays even).

**Goal replays.** After a goal (not in the shootout, drills, free skate or online) the last 3.5 seconds play again
at 60 % speed from low on the boards, letterboxed, with REPLAY and who scored. Tap or any button skips it.
OPTIONS > GOAL REPLAYS turns them off.

Rig: a goal goes to the replay and then the faceoff; skip works; replays off, shootout and drills record nothing;
badges bought through the menu (points spent, attribute gate, not-enough-points refusal); a save without the new
fields loads; XP and points show on the results; SNIPER'S EYE ICED OUT measured at about half the shot scatter
(80 shots each); a 12-game AI soak with every badge at ICED OUT and with none, no errors; the full old regression
set and the two-tab online game pass.

## v0.8.0 — the moves

Modelled on the skill-stick moves in EA's NHL games (EA's NHL 21–25 control lists: toe drag, between the legs,
lacrosse deke, spin, one-handed dekes, saucer and drop passes, puck protection, stick lift). Everything is on the
right stick as a short motion, starting with a side flick:

| Move | Right stick | What it does |
|---|---|---|
| Deke | side | quick stickhandle that way (as before) |
| Toe drag | side, then pull back | puck dragged back across you; can't be poked; shot right after it is OFF THE DEKE |
| Between the legs | side, then the other side | through your skates; can't be poked; checks miss 70 % |
| Spin-o-rama | side, round the bottom to the other side | full turn with the puck; can't be poked; checks miss 85 % |
| Lacrosse | side, over the top to the other side | puck up on the blade for 1.6 s, can't be poked; flick up to throw it in. From beside the net (the Michigan) the goalie saves less than half as often |
| One-handed reach | hold a side | puck out wide; pokes from the other side work a third as often |
| Shot off a deke | side, then up | deke and shoot in one motion |

- **OFF THE DEKE**: a shot within 0.7 s of a toe drag, between the legs or spin goes higher and the goalie saves 12
  points less often.
- **Saucer pass**: hold PASS and let go. It flies over sticks; only the man it is for can take it in the air.
- **Drop pass**: PASS while pulling the left stick back against your skating. Left for whoever is behind you.
- **Stick lift**: a poke from behind works better (about 70 % against 55 % from the front). A slow carrier half
  turned away from you is protecting it (worse odds).
- **Buttons scheme**: DEKE twice fast = between the legs, DEKE pulling back = toe drag, DEKE with TURBO held =
  spin, hold DEKE = lacrosse (SHOOT throws it).
- The computer's carriers use them too (about 2.5 moves a minute in a 3 on 3, and the odd lacrosse try behind the net).
- The move's name pops up over your skater as you do it. MENU > THE MOVES and DRILLS > THE MOVES list them all.
- Online: the guest's moves go over the Link; the lacrosse and reach show on both screens.
- Trophies: THE MICHIGAN, OFF THE DEKE, DANGLER.

Rig: each gesture driven frame by frame and checked (deke, toe drag, between the legs, spin, lacrosse and the throw,
reach, shot off a deke, and the old wrist / slap / fake); pokes against each move (0 % steals during a move, 55 %
from the front, 70 % from behind); saucer, tap pass and drop pass; the four button-scheme moves; a guest's moves
reaching the host; AI soak of 8 games (save percentage about 60 %, one lacrosse goal).

## v0.7.0 — drills, homies, play calls

- **Merv's drills** (GOT NEXT's drills board). Merv's door is now DRILLS: the Shootout plus four more, each with
  bronze / silver / gold. The work pays every time (base + per point); a medal pays once, the first time you reach it.
  - TOP SHELF: pucks dropped round the zone, 45 s, skate to one and shoot at the empty net. Lit side of the net 2,
    the rest 1, nothing from inside the hash marks. Medals 10 / 16 / 22.
  - ONE-TIMERS: June feeds from the corner, a minute against a goalie. Medals 3 / 6 / 9 goals.
  - THE WEAVE: six gates with the puck, then score. Fastest time. Medals 11.5 / 9 / 7.6 s.
  - KEEP-AWAY: two checkers, 45 s, a point for every second it is on your stick. Medals 12 / 20 / 30.
- **Homies** (GOT NEXT). Every game with a linemate counts: 3 games LINEMATE (+2 to all their attributes on your
  line), 8 HOMIE (+4), 20 DAY ONE (+6). A win with them pays CHEMISTRY (12 HC per level on the line). MENU >
  YOUR LINE lists them. Not counted online.
- **Play calls** (GOT NEXT's 1 / 2 / 3, ON TWO's huddle). Tap the PLAY chip under MENU, or keys 1 / 2 / 3:
  SPREAD (normal), CRASH (both linemates go to the net when your side has it), HOME (they stay back).
  Only in 3 on 3, and only your AI linemates listen. No pad binding yet.
- Four trophies: RINK RAT, PODIUM, ALL GOLD, DAY ONES. No scraps during drills.

Rig: each drill run start to results by scripted input (a near-perfect script gets 25–28 in TOP SHELF, 6.0 s in
THE WEAVE, 4 in ONE-TIMERS; a deliberately bad one gets 3–8 s in KEEP-AWAY), so the medal lines are estimates
until a person has played them.

## v0.6.0 — a bigger barn

- **Bigger ice**: skaters, sticks and the puck carry are drawn at 0.8 on the sheet (goalies a little bigger), bodies
  bump at 8.2 instead of 9.4, so the same rink plays about a quarter bigger: more room to pass and cut. Menus,
  line-ups and the draft still show everybody full size. `SKS` in `rink.js` is the one number.
- **The Dome is a building now**: stands behind both nets (what you look at all game with the new camera), an upper
  deck down both sides, walls all round, a lit board and banners over each end, lamps in the roof. The Cage gets the
  end stands too.
- **Hockey dressing**: ads along the inside of the boards (Lot, Cage, Dome), posts holding the glass, a red lamp
  behind each net that strobes on a goal, a centre-ice logo, neutral-zone dots.
- **Ice**: each skater leaves a faint smear of team colour on the sheet (reads as wet ice), snow sprays off the
  blades on a hard stop or cut.
- **Puck**: drawn 30 % bigger, and a loose puck has an orange ring pulsing round it.
- Camera retuned for the smaller skaters (back 97 / up 54).

Rig numbers after this: you on screen 100 %, puck 98–99 % (Dome, both orientations); AI soak in every mode finishes
with ordinary scores; flows, gestures, online and scraps re-run clean.

## v0.5.0 — the GOT NEXT camera

The camera now sits behind your skater and looks up the ice at the net you shoot on, in both phone orientations,
the way GOT NEXT's match camera works: it follows you, leans 25–42 % toward the puck (more on a shot or a loose
puck), leads your skating a little, the aim point never jumps, it drops back if the puck gets behind you, pushes in
a touch on a rush and in slow motion, and pushes in on the scorer after a goal. Up on the left stick is always up
the ice. Online, each player sees it from their own end. The Pond is a third-person chase camera that swings round
behind you as you skate. Options > CAMERA: FOLLOW YOU (default) / TV (SIDE ON) / HIGH UP-ICE (the two old ones);
saves from before this version are put on FOLLOW YOU once.

Rig numbers (AI playing your skater, a full game): you on screen 100 % of live play, puck 98 % in both orientations.

## v0.4.0 — two sticks

The default controls are now two sticks, modelled on the Skill Stick scheme in EA's NHL games: the left stick is
your feet and the right stick is your stick. Options > CONTROLS switches back to buttons; the buttons (and J/K/L)
keep working in both.

| | Right stick | Keys |
|---|---|---|
| Wrist shot | flick up | Up arrow |
| Slap shot | pull back (it winds up), then push up | Down, then Up |
| Fake shot | pull back and let go (the goalie may bite) | Down, release |
| Deke | left / right, the way your skater is facing | Left / Right |
| One-timer | hold up while a linemate has it | hold Up |
| Body check | flick at them (no puck) | arrows |
| Win the draw | pull back as the puck drops | Down |
| Scrap | up big one, down jab, left/right duck | arrows |

Touch: PASS, TURBO and SUPER stay as buttons; SUPER turns into POKE when you do not have the puck. A line under
the right stick says what it does right now. Pad: RT pass, RB poke, LT or L3 turbo, LB super.
Shots use "always up" (the stick's own up is toward their net) whichever camera is on; checks go where you point
on screen. Aim with the left stick. Faceoffs are now a timing draw for everybody (SHOOT on the drop in button mode).
The guest's stick gestures travel over the Link too.

## v0.3.0 — the loop, checked against ON TWO and GOT NEXT

Loop: title (CONTINUE / NEW PLAYER) -> build or pick -> the Pond -> a door -> HOW HARD / WHERE / BET / LAST CALL ->
draft against the other captain -> game -> pay, grade, box score, RUN IT BACK -> back out of the same door -> spend -> rank up.

- From ON TWO: HOW HARD (Rookie x0.7 / Pro / Legend x1.5 pay, AI and opponents scale), alternating draft from one
  shared group on the boards (you pick, their captain picks, AUTO available), bets pay more the bigger they are
  (x1.5 / x2 / x2.5 / x3), puck of the game, records.
- From GOT NEXT: title Continue / New player, RUN ONE NOW for a first-timer with button hints during the first game,
  "WIN ≈ HC · Respect" on the setup panel, your line grades you A–F (A +60, B +35, C +15), box score, one daily event
  the same for everyone (Payday, Big Crowd, Ruckus Night, Breakaway Day, Bad Blood, Vern's sale, Open Cup),
  Shootout medals, auto-pause when the tab is hidden, you come back out of the door you went in by.
- Not carried over (deliberately, so far): homies / crews, crib, drip closet beyond sticks and cellys, drills board,
  local two-pad head to head, play calls for your line.

## v0.2.0

- **Gloves off**: flatten the same skater twice and they may come looking for you. A close-up scrap in the
  fighter's style: JAB (shoot), BIG ONE (pass, slow, hits for two, a jab stops it), DUCK (deke). Four hits each.
  Winner gets a full SUPER meter, loser sits twenty seconds. One a game, two in Ruckus. Works online.
- **The North Coast Cup** (The Elder, bottom of the pond): 150 HC to enter, three rounds of 3 on 3 at the Lot,
  the Cage and the Dome, a new draft each round, lose once and you are out. 2000 HC for winning it.
- **Percent done** on the Board: trophies, Ladder, rank, sticks and cellys, the Cup.
- Four more trophies, one more contract, name tags stay on screen, page thumbnail.

## What is in v0.1.0

- **Who you are**: pick any of 40 roster faces (their supers come with them) or build your own
  (name, side, style, skin, hair, hat, colours, height, build, face).
- **The Pond** (walk-around lobby, like the Block / the Corner): skate up to a host.
  - June — PICK-UP 3 ON 3 (first to 5, win by 2, cheap shots sit 15 s)
  - Beef — RUCKUS (no whistle, power-ups on the ice, first to 7, pays x0.75)
  - Mayor Glenn — THE LADDER (1-on-1 + goalies, six rungs per side)
  - Merv — SHOOTOUT (five breakaways, 20 HC a goal)
  - Lil Cache — THE LINK (online: see who has the page open, VERSUS or SAME TEAM)
  - Pappy — THE BOARD (three daily contracts, 20 trophies, your numbers)
  - Mama — LOCKER ROOM (upgrades, stick, celly, change player)
  - Vern — PRO SHOP (sticks with buffs, cellys; rank-locked)
- **Setup like ON TWO**: choose the rink, bet with Brick, buy a one-game boost, then
  draft two linemates off the boards.
- **Money and rank like GOT NEXT**: HC (start 600), Respect, 8 ranks (Nobody → Immortal),
  4 rinks that open by rank (The Pond, Gas-N-Go Lot, The Cage, The Dome) with tougher AI and bigger pay.
- **The booth**: Hal and Nigel call it.
- **Save**: on the device, to the cloud when the page allows it, and as a text save code (Options).

## Controls

Two sticks (the default, Options → CONTROLS):

| | Touch | Keys | Pad |
|---|---|---|---|
| Move | left stick | WASD | left stick |
| The stick: stickhandle / shots / checks | right stick | arrow keys | right stick |
| Deke modifier (+ right stick: moves; + flick left stick: one-touch dekes) / defensive strafe without the puck | tap DEKE, then the move | hold L | hold LB |
| Turbo (hold) | TURBO | Shift | LT / L3 |
| Pass / call for it (hold = saucer) | PASS | K | RT |
| Poke check | POKE | J | RB |
| Super (meter full) | SUPER | I | Y |
| Menu | MENU | Enter | Start |

Buttons scheme:

| | Touch | Keys | Pad |
|---|---|---|---|
| Move | left stick | WASD | left stick |
| Turbo (hold) | TURBO | Shift | RB / RT |
| Pass / call for it | PASS | K | A |
| Shoot (hold, let go) / poke check | SHOOT | J | X |
| Deke / body check (tap) / defensive strafe (hold, no puck) | DEKE | L | Y |
| Super (meter full) | SUPER | I | LB / LT |
| Menu | MENU | Enter | Start |

Phone held tall: the controls sit on a deck underneath the picture; the left half of the deck is the move stick
and the right half (between the buttons) is the stick, both floating, so start a drag anywhere. The camera is behind your skater either way;
Options → CAMERA has the old side-on and high cameras.

## Building

    python3 build.py      # src/* -> index.html

`src/engine.js`, `src/roster.js`, `src/models.js` are lifted unchanged from
Pocket Lantern vs Mistake Bay (the fighter) so the look is identical; the hockey
stick replaces each fighter's weapon. Everything else is new:
`core.js` (save, sound, input), `rink.js` (data, custom player, skating poses, rinks),
`world.js` (sky, aurora, snow, bonfire, lights, booths, the regulars), `sim.js` (the game, AI, camera), `stick.js` (two-stick gestures), `moves.js` (dekes and skill moves), `ui.js` (screens), `scrap.js` (scraps, the Cup),
`loop.js` (setup, draft, results), `drills.js` (drills, homies, play calls), `net.js` (the Link), `main.js`.

## Roster notes

- Bibi and Ben-Gvir are on the fighter's roster but are left off the ice here
  (`cut` flag set in `main.js` boot). One line to put them back.
- The fighter's super-scene extras are not built.

## State of testing (rig, not a phone)

Verified in headless Chromium: title → roster pick / creator → pond → station → setup →
draft → a full game → results and pay; all four rinks, Ruckus, Ladder rungs 1 and 6,
Shootout by AI-vs-AI soak (games run 2–4 minutes, no errors); keyboard play (scored a goal by hand);
iPhone-13 portrait layout with touch deck; two-tab online game with a mocked room (invite →
accept → guest pad drives their skater → final horn → both get results).

v0.2.0 rig checks: a scrap played by touch on the iPhone-13 layout, AI soak with scraps, all three Cup rounds paid out, online regression.

v0.11 rig checks: CPU stickhandling and shot mix by CPU-vs-CPU soak, rivalry calls and burns in a Will-vs-Zeke game, the
rivalry record and BAD BLOOD trophy through a Cup run, P-U-C-K played to the end by a scripted shooter (both outcomes), and the
button shot types (tap / short / full wind) by keyboard.

v0.12 rig checks: posed contact sheets of the stick rig (carry, every deke and move, every shot's wind-up and
follow-through), the stride, stop and backward skating, the hit reactions (stagger, face-first and back falls), and every
scrap pose; a contact soak (4 CPU games); a scrap soak (10 CPU scraps across the Knockout eight and two others); a
scripted human scrap (knocked down, DROP THE GLOVES with I, jab-jab-jab, big one, block, grab, special, finisher);
and the full regression set.

v0.13 rig checks: goalie contact sheets from the shooter's view (stance, near crouch, shuffle, all six saves, glove show, cover,
goal-against slump) with a pose-override harness to place the glove; the skater sheets (faceoff crouch, draw, receiving,
glide against burst, hug, turn lean); a CPU game on CLOSE FOLLOW; a save-type count by soak; and the full regression set.

Not verified: feel on a real iPhone, real claude.ai room latency, cloud save against the real db.
Online is host-authoritative with no guest-side prediction, so the guest will feel the lag.

v0.14 rig checks, on emulated phones (390×844 tall, 844×390 wide) with real multi-touch events:
- a drag that starts away from the drawn circle moves your skater;
- the right stick reads from wherever the thumb lands;
- three right-stick flicks with the puck, phone held tall, were three shots;
- the home tiles open the Pond and a quick game;
- the full regression set passed with no page errors.

Not checked: a real iPhone's touch, frame rate with the extra skaters, snow and sprites on the Pond, and how
the new sky and lights look on an actual phone screen.

v0.15 rig checks:
- skate up to a regular and they stop and offer the game;
- the others keep lapping;
- a full 1-on-1 against Zeke ran to the final horn and the record was saved;
- playing as Zeke swaps him for a spare;
- fireworks show up over the Pond after a hub goal and on the home screen;
- regressions passed.

The online save sync was checked on the snapshot itself, not in a two-phone game.

v0.16 rig checks:
- Stick School was played start to finish on the keyboard with real inputs: every lesson cleared, including the
  three shot kinds read correctly, passes to Merv and a body check.
- GRADUATED paid out and was saved.
- The card and diagram were checked on phone layouts held tall and sideways.

Not checked: a real thumb on a real phone, which is the whole point of it. Tell me which lesson fights you.

v0.17 rig checks:
- same-frame A/B screenshots, NEXT-GEN against SHARP, in all four venues, the hub, the home screen (wide and tall), the
  roster screen and the fireworks;
- a debug render of the shadow term alone, to confirm skaters, goals and boards cast and that bodies self-shadow;
- zero WebGL errors in all three graphics settings, and switching between them;
- the slow-phone fallback stepping down (shadows off, then post off);
- portraits still captured correctly with post on;
- the full regression set.

Not checked: frame rate on a real iPhone (the rig's software GPU can't tell us that), and whether the shadows and bloom
look as good on a real phone screen as in the rig. If it stutters, GRAPHICS > SHARP is the old picture.

v0.18 rig checks:
- A skating probe with real stick input:
  - full speed (69) in about a second;
  - a hard reverse triggers a hockey stop: about 0.25 s from full speed, 16 units of ice, then a push-off the
    other way;
  - a 90° turn at speed carves in about a third of a second;
  - letting go glides (69 to 40 over a second);
  - the puck stays on the blade through all of it.
- A 15-second CPU game: 27 hockey stops, about 1,700 cut segments, checked from overhead and up close.
- A close-up of a hockey stop (pose, snow fan, scrape) and of a slap shot release.
- The full regression set.

Not checked: how the momentum feels under a real thumb, which is the part that matters. If turns feel too wide or stops
too twitchy, tell me which and I'll tune the numbers.

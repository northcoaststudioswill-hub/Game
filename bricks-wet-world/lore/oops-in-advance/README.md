# OOPS IN ADVANCE

**Sending it to someone?** See [HOW-TO-PLAY.md](HOW-TO-PLAY.md) for how to open and play it.

**Picking it up?** [LORE.md](LORE.md) is the world and the rules, [SCRIPT.md](SCRIPT.md) is every line in the game, and [HANDOFF.md](HANDOFF.md) is how it's built and tested.

A Mistake Bay platformer. Zeke and Beef start it, but the whole town gets a turn: June, Vern, Gary, Mayor Glenn, Mort, the Clerk (Kael) and Lil Cache each star in a cutaway act, and everyone else is in the back of the shot. No Pocket Lantern, only the show's own world, plus the Reedkin from *Hold That Note!*, who've come up out of the town's pipes.

Patch 0.47 and Lil Cache's one button met in the middle, and now Mistake Bay is full of little hat-wearing spawns. Zeke is going to fix it himself. Beef is going to do most of it.

## Play

Open `index.html` in a browser. It works on a phone, held either way (see **On a phone** below).

| | Keyboard (and mouse) | Xbox or any controller | Phone or tablet |
|---|---|---|---|
| Move | Arrows or A/D | Left stick or D-pad | The round pad, bottom left |
| Jump (hold to go higher) | Z, Space or Up | A | JUMP |
| Throw a zucchini, or ring the tuning fork | X | X | THROW |
| Press the big red button | C | B or Y | PRESS |
| Talk to someone in the background | Down or S | Stick or D-pad down | PRESS, or the pad down |
| Pause | Esc, Enter or P | Menu (☰) | PAUSE |
| Sound | M | Options menu | ♪ |

In menus: Up/Down (stick, D-pad or arrows) to choose, Left/Right to change a setting, Z/Enter/A to pick, Esc/B to go back. On touch the pad chooses, JUMP picks and THROW goes back, and every menu also works by tapping.

### On a phone

**Upright, it's a handheld.** The screen runs across the top, full width, and the controller deck fills the rest:
- **Captions:** a big closed-caption panel shows what's being said in play and in every cutscene, readable at arm's length. The small caption box comes off the game screen, so it never covers the action.
- **The pad:** a round d-pad that goes four ways and diagonally. Slide your thumb around it; the arrow under your thumb lights up. Down looks, slides in a run and talks.
- **The buttons:** big JUMP, THROW and PRESS, sized to the phone.
- **PAUSE and ♪:** at the bottom of the deck, clear of the game.
- **Under the logo:** what's on (the episode and act).
- **The feel:** buttons click with a little buzz on phones that support it.

**Sideways** gives a bigger picture: the same pad and buttons sit over the corners of the screen.

**The mouse** works everywhere outside the action: point at a menu row, an episode, a file, a couch vote or a bonus answer to pick it, click to choose, right-click to go back, and roll the wheel to move through a menu. Clicking a cutscene moves it on. You play the acts on the keyboard.

### The control strip

A slim pill along the bottom edge always says what the buttons do **right now**, in whatever you're holding: keys, Xbox, PlayStation or the touch buttons. It changes with the mode and the moment:
- **Side-on acts:** jump (or swim in water, float as Beef, hover as Lil Cache, double-jump as Gary), throw (only when you're carrying something: zucchini, the tuning fork, Beef's bark), THE BUTTON when you have it, and talk when someone's close.
- **Runs and chases:** lanes, jump, spin and slide.
- **Boss fights:** a reminder to stomp it when it opens up.
- **Everything else:** CAMERA TWO, the couch, Mort's wheel, the bonus round, the act cards, cutscenes and the credits.

It sits under the action, centred between the touch pad and the touch buttons, and captions move up to make room for it. With a mouse or a finger, its chips are buttons: **SKIP SCENE**, **WALK AWAY** from the wheel, **PAUSE**. You can turn it off in Options.

### Controllers

Plug in or pair any controller. Off-brand and older pads that don't report the standard layout still work: the game reads their D-pad hat and treats their first four buttons as A, B, X and Y. The game spots it, shows a "connected" note, and switches every on-screen prompt to that controller's buttons. Prompts follow whatever you last touched, so they flip back to keys when you type. The game understands Xbox pads (and anything with the standard layout; PlayStation pads get their own symbols). Several controllers can be plugged in at once, and any of them drives Zeke.

- **Rumble** on hits, deaths, explosions, stomps and power-ups, with a strength setting (0 turns it off).
- **Unplugging during play pauses the game** (you can turn that off in Options).
- **Switching tabs or apps mid-level pauses too**, and the sound goes quiet until you come back.
- **Release touches**: the page has its own icon (Zeke) and share text, and a crash in one frame is reported but never stops the game.
- **One file, works offline**: the two fonts (Luckiest Guy and Patrick Hand, both SIL Open Font License) are built into `index.html`, so the game looks the same opened from Messages or Files with no internet. It makes no network requests at all.
- **On a phone**, How to play shows the on-screen buttons, and on an iPhone the sound plays even with the ring switch on silent (the ♪ button mutes it).
- **Button layouts**: Standard (A jump, X throw, B/Y press), Swapped (A jump, B throw, X/Y press) or Shoulders (A jump, RB/RT throw, LB/LT press).
- **Stick dead zone** you can set, for worn sticks that drift.
- **Controller test** (main menu, pause menu or Options): a live picture of the pad: every button, both sticks with the dead zone, the triggers, and what the game hears. LB+RB tests the rumble; hold B to leave.

Browsers keep controllers hidden until you press a button on one, so press something if the game hasn't noticed yours.

### Menus

Title → **Pick a file** → **Main menu**: Continue (or Start the season), Episodes, Options, How to play, Controller, Credits (after the finale), Change file. Pausing opens **Resume, Restart act, Options, How to play, Controller, Quit to main menu**. **Options**: music and effects volume, sound on/off, vibration, stick dead zone, button layout, button prompts (Auto, Xbox, PlayStation, Keyboard), screen shake (Full, Low, Off), the control strip on or off, pause when a controller unplugs, and reset. Options are kept for the whole browser, not per file.

## Cutscenes

Every bit of story is staged like the show:
- **The set:** the cast stands on the episode's set and talks in speech bubbles. Anyone new walks on from the wings, and Beef is never far from Zeke.
- **The camera:** it cuts between a wide shot, a two-shot and a close-up on whoever's talking.
- **Narration:** it reads at the bottom, on the narrator's card.
- **Special sets:**
  - **The booth's open:** Hal and Nigel at their desk, with the episode out the window and the ON AIR light.
  - **Zeke's garage:** the cold open at 3:04 A.M., with the workbench, the laptop glow, Beef's bed and the Dome Day calendar.
  - **"Across town":** the town at night.
  - **Channel Six:** the news at the blue desk.
  - **Cutaways and PREVIOUSLY:** the warm memory look.
- **Show touches:**
  - Gary's lines are stage directions on a script card.
  - A yellow MISTAKE BAY paper wipe goes between scenes.
  - The studio audience laughs at Beef's translations and at the button of every scene, and a LAUGH sign lights up. TONIGHT'S GOAL gets APPLAUSE.
- **The new scenes:** each episode has three, played once before acts 3, 5 and 8:
  - **Act 3:** the town by the road. Scapula rates Zeke's running, Triston holds hay for a friend, Big Keith apologizes to the farm.
  - **Act 5:** a scene somewhere else in town. June and Vern at the corn maze, Trish and Volt in the parking lot, Linda in her cistern, Kael's recount.
  - **Act 8:** a lead-in to the boss, in which Zeke works out its weak spot out loud.

### Quick jobs

Some scenes stop and hand you the controls for a few seconds. Somebody in the cast gives you a job, they talk at you while you do it, and the scene goes on with how you did. A win pays pate.

| Episode | The job | How |
|---|---|---|
| 1 | June's incident report: file it in order | Press the buttons shown, in order |
| 2 | Vern's pump: stop at $20.00 | Press to stop the counter on the number |
| 2 | Park Trish's Yukon at the curb | Press to stop the counter on the number |
| 3 | Brick's plumbing job: plunge the clog on Main | Mash the button to fill the bar while Brick supervises |
| 4 | Glenn's press conference: dodge Kyron's question | Press the buttons shown, in order |
| 4 | Kael's recount: count faster | Mash |
| 5 | Officer Todd's report: hold still | Press nothing while Todd writes |
| 5 | Mort's hourglass: stop the sand on the line | Press while the needle is in the green, twice |
| 6 | Turn the red valve for Kael | Press while the needle is in the green, three times. The green gets smaller each time |
| 7 | Lil Cache's button: do NOT press it | Press nothing, whatever Lil Cache says |

They work on every input. On touch, a tap counts as a press, and the sequence jobs use the touch buttons and the pad. The control strip says what to do, and SKIP SCENE skips the job along with the rest of the scene.

## Brick's Market

The Drain Daddies van, side door open, in the main menu and the pause menu. It takes **J tokens**: a J goes in your bank the first time you ever find it (finding it again on a rewatch doesn't count). Everything is **half up front**. The other half is invoiced, and the next Js you find go to Brick until the tab is paid. The tab tops out at 12.

| Item | J | What it does |
|---|---|---|
| Visor, lightly used | 4 | +1 life |
| Gary's spare cans | 4 | Two cans that each take a hit |
| Mort's minute (resold) | 5 | The next death doesn't happen, once |
| Pate, wholesale | 3 | +30 pate |
| Tuning fork | 3 | Three rings that silence the Reedkin |
| Drain Daddies ad | 8 | The commercial, to watch in Extras |

Bought in the pause menu, it's yours now. Bought from the main menu, it's waiting at the top of the next act you play.

## The end of every episode

Before Channel Six:
- June cashes in the swear jar at five dollars a swear, into the wedding fund. The fund grows all season.
- Zeke picks a date: Monday.
- Brick sends a Drain Daddies invoice for the quick jobs he supervised, plus a reminder of anything you owe from the market.

Channel Six reports the invoice, the wedding fund ("DATE: STILL MONDAY") and the week's *Hold That Note!* rumour. The wedding has still not happened.

## Hold That Note!

The game show's flyers are stapled up in every act, and Channel Six closes each episode with a story about it. After the finale's credits, one week later, every television in town turns on: the network wants one show, all of it, *HOLD THAT NOTE!*. The crew goes down the pipes to the stage under the town, and Zeke holds the note in a new quick job: hold the button (or the screen) to raise the note and let go to drop it, keeping it in the moving band. June gets a promise: a wedding date, after the show.

## Extras

In the main menu:
- **Scenes:** watch again any scene you've reached, staged: each episode's open, the three new scenes, the cutaway and the ending. Plus the Drain Daddies ad, Mort's garden (at 100%) and the post-credits scene.
- **Cast:** the gallery, with each person's portrait, how they move and one line about them. Diane is not pictured.
- **Jukebox:** every song in the game.

## Access & assist

In Options:
- **Assist:**
  - *Kinder bosses:* bosses take about a third fewer hits, and you start each fight with two cans.
  - *Kinder everything:* also, you never run out of lives.
- **Text speed:** Slow, Normal, Fast or Instant.
- **Colour-safe:** the quick jobs and Brick's bonus round use blue and orange with ticks and crosses, instead of green and red.
- **Keys:** put jump, throw and the button on any key. Space and Up always jump, and the arrows and WASD always move. Button prompts show your keys.

## Season 1: seven episodes, fifty-six acts

Each episode is framed like an episode of the show. Hal and Nigel open from the booth ("Welcome back. Day 1468 under the Dome, which remains temporary."), then comes PREVIOUSLY, tonight's goal and the cold open. At the end: "Nobody learned anything," the Channel Six headlines (built from how your episode went: deaths, swear jar, the Dome's day count) and Vern's star review. Each episode has eight acts:

1. A side-on act.
2. **A run:** the camera goes behind Zeke and he runs into the screen down three lanes.
3. A side-on act.
4. **A CAMERA TWO act** (2D and 3D in one act, see below).
5. A side-on act.
6. **A chase:** Zeke runs toward the camera and something enormous rolls after him.
7. **A CUTAWAY:** a memory, played as somebody else (see below).
8. A side-on act that ends at the boss.

Every act has its own three J tokens (and its own *Who's That J?* round), three patch notes and checkpoints. The side-on acts also have something to find behind a fake wall.

A first play-through is about three to four and a half hours. That's an estimate from a test bot, not from timing real players: see [How long is it?](#how-long-is-it).

| # | Episode | Where | Something new | Boss |
|---|---|---|---|---|
| 1 | June's Farm Stand | The farm | Fake walls, hay bales, Vern's wagon | The Sun Hat Swarm |
| 2 | The Gas-N-Go | Vern's station at night | Oil slicks, springs, a ride in Trish's Yukon | Pump Four. Jump on it when it overheats, not before. |
| 3 | Drain Daddies | Under the town | Swimming, sludge, the first Reedkin, the tuning fork | The Calliope |
| 4 | Election Day | Town Hall, mid-tear | Glitch blocks that take turns, Glenn's float, the void | The Grand Organ (use the springs) |
| 5 | The Dome | The top of the Dome at dawn | TEMPORARY planks that drop when you land, Officer Todd the Dome Guard | The Press Conference. Mayor Glenn always comes back. |
| 6 | Down the Pipes | Under Drain Daddies, all the way down to the *Hold That Note!* stage | Steam vents on a timer, red valves that shut them off, the Keynote | The Metronome. Stomp it when it runs down. |
| 7 | 3 A.M. | The Data Center under the hill | Floor fans that blow you up, live wires, and every hazard from the season | Patch 0.47 itself. Stomp it while it installs. |

While a boss is open (stunned, overheated, tired, ducking, wound down or installing), bumping into it doesn't hurt you. Its shots still do.

| Episode | 1 | 2 (run) | 3 | 4 (camera two) | 5 | 6 (chase) | 7 (cutaway) | 8 (boss) |
|---|---|---|---|---|---|---|---|---|
| 1 | The Front Yard | The Tractor Lane | The Barn and the Silo | The Farmers' Market | The Corn Maze | The Runaway Bale | The Morning of the Hat (June) | The Back Forty |
| 2 | Pumps One Through Three | The Shoulder | The Car Wash | Vern's Drive-Thru | The Mini-Mart | The Yukon | Vern's Night Shift (Vern) | The Canopy |
| 3 | The Manhole | The Storm Drain | The Overflow | The Pump Station | The Old Cistern | The Flush | Gary's Day (Gary) | The Main Line |
| 4 | The Polling Place | The Parade Route | The Campaign Trail | The Debate | The Recount | The Landslide | The First Election (Glenn) | The Tear |
| 5 | The Scaffolding | The Rim | The Glass | The Gift Shop | The Maintenance Ladder | The Big Sign | Mort's Garden (Mort) | The Very Top |
| 6 | The Valve Room | The Bass Pipe | Under Under | The Rehearsal | The Orchestra Pit | The Crescendo | The Clerk's Count (Kael) | The Stage Door |
| 7 | The Server Floor | The Data Bus | The Cooling Tower | The Loading Screen | The Backups | The Progress Bar | The Night It Shipped (Lil Cache) | The Button Room |

What chases Zeke in each episode:

- June's last hay bale, wearing her sun hat.
- Trish's Yukon, reversing with nobody in it.
- The whole town flushing at once at halftime.
- Glenn's landslide, which turns out to be ballot boxes.
- The TEMPORARY sign off the top of the Dome.
- A note from the Keynote, coming down the pipe.
- Patch 0.49's progress bar, installing itself four minutes early.

### CAMERA TWO: 2D and 3D in one act

In the show, the writers' room drops notes into the middle of an episode, and Hal says "Roll it, Gerald." This season the network sends a second camera, and a man named Gerald to carry it. Act 4 of every episode is the network's act: it runs side-on until Zeke reaches Gerald's camera on its tripod, a WRITERS' ROOM note comes in ("Shoot the next bit from behind him. Like a movie."), the picture swings round, and the same act carries on as a run into the screen. Then it swings back to side-on, then round to the front for a chase, then back to side-on to finish. That's five pieces, one act card, one save, and three J tokens and three patch notes spread across them. Lose your last life and you re-shoot from the piece you were on.

### The camera

The side-on camera sits closer than it used to and pulls back to a wide shot by itself when you need to see more: on long drops, at speed, in Beef's float, and for every boss fight. Hold **Down** while standing still for a wide shot of your own. Options → Camera picks Close (the default), Closer, or Wide (the old, fully zoomed-out view).

### Runs and chases

Zeke runs on his own. LEFT and RIGHT change lanes; tap once for one lane, or hold. JUMP jumps. THROW spins: a quick whirl that smashes crates, bonks spawns and knocks rolling things off the track. DOWN (or PRESS) slides under things that hang low.

The track isn't flat or straight any more. It climbs, drops, bends left and right, and runs along bridges and planks with nothing either side. The camera cranes down behind Zeke at the start, follows his lane and the ground, leans into bends, opens up when he hits a boost, and holds still at the gate so he can run out of shot. In a chase it starts wide on the thing behind him, then pulls in, and the screen edges go red when it's close.

| Thing in the road | What to do |
|---|---|
| Holes and drops | Jump them, or take a lane that has floor or a plank |
| Crates | Spin them, land on them, or run into them and stumble. Each pays pate |
| Stacked crates | Two crates high: spin them for both, or knock off one at a time |
| Blue bounce crates | Land on one to bounce high, up to five times; spin it for the rest |
| Red BZZT crates | They go off. Jump over them or go round. Don't spin them |
| Barriers | Go round them |
| Hurdles | Jump them |
| Things overhead | Slide under them (laundry lines, CLEARANCE 6FT, GLENN! banners, cable bundles) |
| Vents | They go off on a timer: wait, jump through the gap, or change lane |
| Things rolling across | Spin them away, jump them, or time your lane |
| Spawns | Stomp them or spin them |
| Green boost strips | Speed you up. In a chase, a boost buys distance |
| Yellow launch pads | Throw you over a long gap |

**Crates.** Every run counts its crates (the box under the progress bar). Break them all and you get an extra life at the gate, once per run. Crates you break before a checkpoint stay broken when you die; the ones after it come back.

**Every world has its own ground.** The fields beside the track have their own stripes and clutter (grass tufts on the farm, parking lines at the Gas-N-Go, puddles in the sewer, lawn at Town Hall, bolts under the Dome and in the pipes, blinking LEDs in the Data Center). Raised kerbs come in each world's colours, the far end of the track fades into haze, and pits show their far wall so you can read the gap. The sky behind stays put while you run and only swings on bends. The town turns out along the course and waves when Zeke goes by, out of his way. Crates and barriers Zeke has already passed fade as they near the camera instead of filling the screen, and so does scenery right by the lens in a chase. In a chase the progress bar and crate count sit under the score, so nothing covers what's behind him. The how-to line at the top shows on your first run per save file only; the control strip covers it after that.

**Every world has its own places.** About half of each run is built from set pieces made for that episode, and the scenery and arches change with them:

| Episode | Set pieces |
|---|---|
| 1 Farm | The fence line, through the barn, windmill hill, the creek on planks, the tractor lane, the corn maze |
| 2 Gas-N-Go | The forecourt under the canopy, the car wash, the on-ramp jump, the highway shoulder, under the price sign |
| 3 Sewer | The tunnel of pipe rings, the sludge river on planks, the pipe slide, the grates, the overflow |
| 4 Election Day | The parade under bunting, the podium float, the recount, the grand stair to Town Hall, the balloon arch |
| 5 The Dome | The rim (nothing either side), the scaffold, under the ribs, TEMPORARY, the crack |
| 6 The pipes | The bass pipe of brass rings, the valve room, the descent, the organ loft, the Keynote's stage |
| 7 Data Center | The server aisle, the firewall, the packet bus, the progress bridge, the crash |

Beef keeps up along the side of the track the whole way.

In a chase, stumbling lets the thing behind you catch up, and the bar at the top shows how close it is. If it catches you, that's a death. Mort's minute rewinds you a little way.

### The back of the shot

Mistake Bay doesn't stop while Zeke is on camera. Every side-on act now has the rest of the town standing around in it, doing their thing:

- **The cast in the background.** June runs her stand, with a NO HATS sign. Brick sells drains, half up front. Vern takes notes. Mort sells minutes off a crate. Gary mops, or holds a flashlight that follows you through the dark. Trish and Glenn wave picket signs. Kael counts on a clipboard. Volt streams with chat scrolling up his phone. Lil Cache hovers and beeps.
  - Each episode has its own line-up, and each act shuffles who stands where.
  - In a cutaway, the person you're playing isn't also standing in the back.
- **They react.** They turn to watch you, and they have something to say when:
  - you walk up;
  - you sprint past (Vern: "We walk at this establishment.");
  - you stand around;
  - you die near them (June: "That's going in the incident report.");
  - you find a J. They cheer and hop, and Vern throws stars.
- **Speech bubbles make room.** When two people talk at once, or someone talks over Zeke, the bubbles step up out of the way instead of piling on top of each other.
- **The cut.** An act opens on a cartoon iris around Zeke, and so does every respawn. Every other change of screen fades up.
- **Zeke reacts too.** Leave him standing still and he starts talking ("Is the camera still on?"). He kicks up dust when he runs, stretches on the way up, and squashes when he lands hard.
- **Wildlife that leaves.** Each theme has its own animals, and they scatter when you get close or land hard nearby:
  - hens on the farm;
  - pigeons at the Gas-N-Go and Town Hall;
  - gulls on the Dome;
  - rats in the drains and pipes;
  - actual bugs in the Data Center.
- **Weather per set:**
  - leaves on the farm;
  - blowing receipts at the Gas-N-Go;
  - bubbles in the drains;
  - confetti on election day;
  - dust in the light on the Dome;
  - steam down the pipes;
  - rising ones and zeroes in the Data Center.
- **Moving backdrops:**
  - a windmill and a passing flock;
  - flickering OPEN neon and traffic;
  - eyes blinking in the sewer dark;
  - searchlights for the candidate;
  - press flashes down in the town;
  - pipes venting steam;
  - a progress bar that never reaches 100%.
- **Drive-bys.** Every so often somebody goes past the back of the shot, shouting:
  - Gary's hay wagon;
  - Trish's Yukon (honking, turning it around);
  - Brick on the Drain Daddies raft;
  - Glenn's float;
  - Vern leaving the Dome, slowly;
  - Lil Cache on jets, running late.

**The town's paperwork.** Every act also has lore props standing in the back, and some of them read the act as you play it:

| Set | On the walls |
| --- | --- |
| Farm | June's chalkboard ("A SLOW DAY IS STILL A GOOD DAY", "GO WATER YOURSELF"); Mort's garden, where the flowers are clocks (DO NOT PICK THE MINUTES); Beef's house, with a pate bowl and an (OUT) sign; Z + J carved into the fence |
| Gas-N-Go | Vern's receipt reviews (SLUSHIE MACHINE: WOULD NOT RECOMMEND); AIR IS FREE; Trish's Yukon, parked. Walk up to it and she honks and yells, with Diane on speaker |
| Drains | The Drain Daddies van (SEE ONE. SEND ONE.); a sticky note from Brick's wife ("BRICK. NO."); a sign for THE GUTTER (YOU ARE IN IT) |
| Election Day | The ballot box, counting up the weekly election; The Clerk's Office ("I'M EARLY. YOU'RE HIGH."); the H.O.A. TRIBUNAL, in session today and always; MORT: STILL ALIVE. HOW TEDIOUS. |
| The Dome | A Channel Six screen with a live crawl ("LOCAL MAN FALLS AGAIN (x3)"); the THIS DOME IS TEMPORARY plaque; the Stale & Unfit podcast's ON AIR sign |
| Pipes | Valve tags ("SOMEBODY HAS TO FIX THE VALVES. - K. (#413)"); a pressure gauge reading VIBES; Channel Six |
| Data Center | DO NOT PRESS THE BIG RED BUTTON. - EVERYONE; Zeke's patch notes ("KNOWN ISSUE: EVERYTHING"); Lil Cache's live SPAWN REPORT; IT IS NOT STEALING. IT IS TRAINING. |

**Brick's Lines** turns up in most sets: a live odds board for the act you're in. ZEKE DIES THIS ACT pays out when you die. ALL THREE Js shortens as you find them. GARY SPEAKS is +9000.

**More of the town:**
- **Triston** sniffs ("allergies") and holds a bag for a friend. His aura is 937 quintillion.
- **Big Keith** is live on K9K9 and apologizing for it.
- **Kyron Strains** questions every number the Mayor says.
- **Scapula** rates Zeke's face. It's a four.
- **Trish** carries baby **Saphhy** on her hip. Every so often Saphhy goes into RAGE MODE.

**Pairs.** Some of the cast stand together and talk among themselves when you come near:
- Brick and Mort's Haters' Hour;
- Vern and Volt ("chat is air free");
- Brick supervising Gary;
- Glenn and Mort on the ballot ("I'm on every ballot, meat. In the other timelines.");
- Glenn and Kyron ("That is not a real number.");
- Kael counting Gary's valve work as his;
- Lil Cache training on Volt's stream.

**Talk to them.** Walk up to someone in the background and press **down** to talk (**PRESS** on touch). Each cast member does one favor per act:

| Who | What they do |
| --- | --- |
| June | Six county zucchini, free |
| Vern | A coffee can (takes a hit) for 10 pate. No pate? "Air is free." |
| Gary | A can, wordlessly |
| Trish | A can. Diane sent cans. Diane always sends cans |
| Mort | Sells you a minute (rewinds you once on death) for 25 pate |
| Brick | Brick's Lines: bet 15 pate that you reach the door without dying. Pays 45 at the door, and the odds board shows your bet |
| Kael | Counts what's left: how many Js remain and how many steps away the nearest one is |
| Lil Cache | Scans for Diane's stash: how far, which way, "smells like cans" |
| Glenn | 5 pate of campaign finance, plus an I VOTED (AGAIN) sticker |
| Volt | 10 pate of sponsor money ("use code ZEKE") |
| Big Keith | 3 pate, as an apology |
| Triston | Sells you a course for 10 pate. You get +1 AURA, and that's all you get |
| Kyron | "Source?" |
| Scapula | Rates your face |

**Everywhere else too:**
- **Runs and chases:** the episode's cast lines the road, hopping and shouting as you go by ("I got the over, bro! RUN!", "Source on that speed?").
- **Boss fights:** a few of them stand at the edge of the arena. They cheer every hit and lose it when the boss goes down. (Not June at the Sun Hat Swarm, or Glenn at his own press conference: they're already in those fights.)
- **Act cards:** after each act, the card for the next one has Vern's receipt for the act you just played: deaths, pate, Js, swear jar, time, and a star rating with a review. That runs from "Would not recommend." to "Five stars. Do not tell anyone. I will deny it."

**GARY SAYS SOMETHING.** Once an episode, from act three on, Gary says one real sentence ("I know what the J stands for."). The screen shakes, and Brick's book pays out.

**Linda.** Stay in the water long enough and Linda comes up for a word, sunglasses pushed up: "Divorced. Thriving."

None of it touches the player. It's set dressing with a mouth.

### Cutaways: the other half of the cast

Sitcoms cut away, so this one does too. Right before every finale, Hal says "Before the finale, Nigel, a cutaway," and you play a memory as somebody else. Each one shows how the thing Zeke is about to fight got that way, and at the end it cuts back to now and Zeke gets told about it. The picture goes warm and soft at the edges, and a lower-third says when it is.

| Episode | Who you play | When | What they can do | What you find out |
|---|---|---|---|---|
| 1 | June | This morning, 5:58 A.M. | Throws county zucchini, as many as she likes | At six exactly somebody pushed a patch, the wind came on, and her hat left |
| 2 | Vern | Last night, 2:12 A.M. | Walks, never runs. Two coffee cans each take a hit | Pump four made its first noise. He reported it at 2:14. Nobody came |
| 3 | Gary | This afternoon, 1:00 P.M. | Brought a ladder: jump again in the air | Brick supervises on the radio. Gary finds the calliope and says one sentence |
| 4 | Mayor Glenn | Nine years ago, election number one | Always comes back: falling or getting hit puts him back, no death | He lost his first election, to a write-in for "anyone else". Then he came back |
| 5 | Mort | No particular time. His garden | Grows minutes: one rewinds a hit, and another grows back | He saw the crack before it cracked, and sold tickets |
| 6 | Kael | Last week, down the pipes | Always early: a bit faster, jumps a bit further | Four hundred and fourteen steps down, a metronome that counts back |
| 7 | Lil Cache | The first 3:04 A.M. | Jets: hold JUMP to hover | The night 0.47 shipped, and the first time she pressed the button. She meant it |

Each cutaway has its own three J tokens, three patch notes from back then (0.0.1 for Glenn's first election), two checkpoints and pate. Old save files move forward by themselves: if you'd reached a finale, you get the cutaway first.

### The couch, Mort's wheel, Volt and the overnights

The show is steered by the couch, so the game is too.

- **The couch decides.** Before acts 3 and 5 of every episode, the couch votes on what happens next: ship the patch or test it, let June have had enough, call Diane, go dark, the Tribunal, press the button early. You have 15 seconds; if nobody picks, the couch picks for you. Every answer changes the next act: **low gravity**, **double pate**, **go dark** (the lights go out and every pate counts three times), **Gary's cooler** (two cans that each take a hit), **Mort's minute**, or **fast forward** (runs go faster and pate counts double).
- **Mort's Wheel of Fortune.** Before the chase in every episode, Mort spins the wheel: an extra life, two lives, thirty pate, two cans, a minute, a soul contract, nothing (yet), or a tax. It costs twenty pate, or it goes on credit. Hold JUMP to slow it down.
- **Volt goes live.** During runs and chases, Volt streams it. Chat reacts to what you smash and how you die. At eleven viewers he gets banned. Every time.
- **The overnights.** After Channel Six, the episode's ratings share, worked out from what you found and how often you died. RENEWED, ON NOTICE, or moved to 3 A.M. The best share shows on the episode's card.

The silo, the campaign trail, the glass, the maintenance ladder and the cooling tower are tall acts: they climb well above the screen.

The story: patch 0.47 and Lil Cache's button met in the middle at 3:04 A.M. Episodes 5 to 7 follow the crack in the Dome down the pipes to the Keynote, then to the Data Center, where Zeke has to reach his laptop before 0.49 pushes itself at exactly the moment Lil Cache presses the button again.

### Post-credits

After the finale's credits, `POSTCREDITS` (in `src/story.js`) plays: one week later, the town is called down the pipes to *Hold That Note!* and Zeke holds the note. Cards use the same shape as a cold open (`{ who, text, set }`).

### The Reedkin crossover

The pipe creatures from *Hold That Note!* turn up in Episodes 3, 4, 6 and 7: piccolos, striders, springs, bellows and kites. Episode 6 ends on the game show's own stage, at the Keynote. Near them the music goes muffled. The tuning fork holds three rings that silence nearby Reedkin, and it is what really hurts the Reedkin bosses (the Calliope, the Grand Organ and the Metronome).

### Things to find

- **Pate cans:** 100 of them are an extra life.
- **Three J tokens in every act:** grab all three for Brick's game show *Who's That J?* Get all three answers right for an extra life.
- **Three hidden patch notes in every act.**
- **Diane's stash, once an episode (in Act 1):** find it behind a fake wall. Diane is Trish's roommate and is never seen. Her room has a lamp, her chair with the dent in it, and a pyramid of cans. She leaves you a life and a note.
- **Secret rooms in the other side-on acts:** a fake wall with a roof over it, a few pate and a patch note inside.
- **Power-ups:**
  - Zucchini to throw.
  - Vern's cooler, a three-can shield.
  - Mort's minute, which rewinds one hit.
  - The big red button, which clears the screen.
  - The sock: Beef takes over and floats the long gaps.

Power-ups you're holding carry over from one act to the next. Game over restarts the act you're on, not the episode.

Deaths get a time card, Hal and Nigel's booth commentary, and a coin in the swear jar.

### Saving and 100%

There are **three save files**. Each one shows its completion %, where it picks up (episode and act), which episodes have aired, play time and when it was last played. Pick a used file to Play, Copy it to another file, or Erase it (both ask first). A save from an older build of the game moves into File 1 by itself.

Progress saves in the browser, including the furthest act you've reached: Continue picks up at that act.

**Going for 100%:**
- **Pick an act.** Choose an episode you've already been into on the episode strip and you get its act list. Every act you've reached shows the Js and patch notes you've found there (or ✓ all found). Play from any of them, or Continue where you left off. The panel beside the list counts everything in the act under the cursor: Js, notes, pate and Diane's stash.
- **The act card says what's left.** Before an act you've played, the card shows what you've found there so far.
- **Found ones are see-through.** Js and patch notes you picked up on an earlier visit show faintly, in the side-on acts and in the runs, so the solid ones are the new ones.
- **Pause tells you what's still out there.** It lists the Js, notes and Diane's stash still missing from the act you're in, counting this visit.

The episode menu shows a completion % for each episode:

| Part | Worth |
|---|---|
| Clearing it | 30% |
| J tokens | 15% |
| Patch notes | 15% |
| Diane's stash | 10% |
| Pate | 30% |

Beat Episode 7 for the credits. Hit 100% on everything to unlock Mort's cards from the other timeline: they play the moment you get there, whether that's after the finale or on a replay later.

## Dev menu (for building, hidden from players)

It isn't in the game players see: no menu has it and its shortcuts do nothing. To use it, open the game with `?dev` on the end of the address (for example `index.html?dev`). Then <kbd>`</kbd> (the key left of 1) or <kbd>F2</kbd> opens it anywhere, View + LB opens it on a controller, and a DEV button appears at the top of the screen on a phone. God mode, infinite lives and unlock-all only work in that `?dev` build; a normal visit switches them off.

| Option | What it does |
|---|---|
| Episode, Act | Pick any of the 56 acts. The list says whether it's side-on, a run, a chase, a CAMERA TWO act, a cutaway (and who you play) or the boss act |
| Start at | The beginning, or 25%, 50%, 75% or 90% of the way through (in a CAMERA TWO act, which of the five pieces) |
| God mode | Nothing hurts you. Holes put you back instead of killing you, and chasers can't catch you |
| Infinite lives | You never drop below 9 lives |
| Unlock all episodes | Every episode on the menu is playable |
| Play this act | Starts it, skipping the cold open |
| Go to the boss | Starts the last act with the boss fight already begun |
| Give every power-up | Zucchini, tuning fork, cooler, button and Mort's minute (while you're playing) |

While you're playing with dev mode on, <kbd>N</kbd> skips to the next act (in a boss fight it finishes the boss), and <kbd>B</kbd> jumps to the boss. The settings are remembered in the browser. A small DEV tag in the bottom corner shows when it's on.

## Building

The game is split into readable files in `src/`. `python3 build.py` stitches them into the single `index.html`:

| File | What it holds |
|---|---|
| `engine.js` | Screen, keyboard/touch/controller input, settings, rumble, button-prompt glyphs, synthesized sound and music, paper-drawing helpers |
| `art.js` | The cast, the props, the farm, glitch-block timing |
| `art2.js` | The Reedkin, the gas station, the sewer, Town Hall, the Dome, the pipes, the Data Center, vehicles, fans, vents, valves, more portraits |
| `levels.js` | The Act 1 map of each episode, and the map-making helpers |
| `run.js` | The runs and chases: the pseudo-3D engine with hills and bends, the camera, the spin and the slide, crates, the track builder and every world's set pieces and scenery, the seven chasers, and the fourteen runs' writing |
| `acts.js` | The other side-on acts of every episode, built from a kit of set pieces (hills, plank pits, pools, rides, the sock, crate stacks, steam runs, fan pits, secret rooms) |
| `story.js` | Every line of writing: episodes, booth lines, Diane's notes, the game show, credits |
| `camera2.js` | The seven CAMERA TWO acts: pieces, writers' room notes, Gerald's camera, the swing between angles |
| `cutaway.js` | The seven cutaways: who you play and what they can do, their maps, the booth's lead-in and the way back, the memory look |
| `extras.js` | The back of the shot: the cast standing around each act and what they say, the wildlife, the weather, the moving backdrops, the drive-bys, Zeke's idle lines and squash |
| `town.js` | The lore props (some live), the background people the show never puts up front, Gary's sentence per episode, Linda |
| `scene.js` | Cutscenes: turning the story cards into staged scenes (sets, blocking, the camera, bubbles, the booth, Channel Six, the garage, wipes, the laugh track) and the 21 new scenes |
| `moments.js` | The quick jobs inside cutscenes: the six kinds (mash, stop, zone, sequence, hands off, hold) and the jobs |
| `ctl.js` | The control strip, the mouse (hover, right-click, wheel), pads without the standard mapping |
| `season.js` | Brick's Market and J tokens, the end of each episode (the swear jar, the invoice), Extras (scenes, cast, jukebox), access and assist (text speed, colour-safe, key remapping, kinder bosses), *Hold That Note!* (flyers, news, the post-credits scene and its quick job) |
| `show.js` | The show around the game: the booth's open, PREVIOUSLY, Channel Six, Vern's review |
| `couch.js` | The couch's votes and what they change, Mort's Wheel of Fortune, Volt's stream, the lights out, the overnight ratings |
| `game.js` | Physics, enemies, the three save files, the episode strip, the game show, the screens' logic |
| `boss.js` | The seven bosses |
| `dev.js` | The dev menu |
| `menus.js` | File select, main menu, options, how to play, controller test, pause menu, connect/disconnect notes |
| `draw.js` | Drawing every screen |

Edit the files in `src/`, then rebuild.

To add or change an act, edit its function in `acts.js`: each line is one set piece, left to right. The `ACTS` list at the bottom says which acts make up each episode, and each episode's `acts` list in `story.js` gives the titles and Zeke's opening line.

## How long is it?

An estimate, built from these measurements:

| Part | Measured | Estimate for a first play-through |
|---|---|---|
| 28 side-on acts | A bot that enemies can't hurt runs them all in 20 minutes | 3 to 5 times that for a person: 60 to 100 minutes |
| 7 CAMERA TWO acts | The bot runs them in 15 minutes, without a death | 30 to 45 minutes |
| 14 runs and chases | The bot runs them in 16 minutes, without a death. Runs go at a fixed speed, so the extra time is deaths and checkpoint restarts | 25 to 40 minutes |
| Seven bosses | A fighting bot takes 20 seconds to 3 minutes each | 15 to 25 minutes, with retries |
| Booth opens, cold opens, endings, Channel Six, credits | About 200 cards | About 15 minutes |
| 7 cutaways | The bot runs them in 3 minutes, without a death | 15 to 25 minutes |
| *Who's That J?* | Up to 56 rounds | 15 to 35 minutes |

That comes to about 3 to 4½ hours for a first play-through. Going for 100% takes longer. Nobody has timed a real player yet, so treat this as a guess with numbers behind it.

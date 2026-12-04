# The drawer game: design notes (Nov 29, 2026)

A brand new game, worked out with Will through decision cards. Will said "build" on Nov 29; v0.1 is the first playable (see the bottom).

**Title: Drawerbound** (Will, Nov 29). Check trademarks and stores before going public.

## How we work (Will's standing rules)

- **Decisions go through cards.** Every choice is offered as a decision card. Will answers in the cards.
- **Save builds locally; publish only when Will says so.** (Will, Nov 30.) Each build is committed and pushed to GitHub, then saved as `drawer/index.html`. Do not publish an artifact or update the arcade until Will says "make it an artifact" (or similar). The account has a daily publish limit (200), and publishing every build used it up on Nov 29.
- **Live links (update these only when asked):**
  - Drawerbound on its own: https://claude.ai/artifact/Q6H3necSCWEKtAQQhmNdDb
  - North Coast Arcade (the console one): https://claude.ai/artifact/XDSKCj4ppXmMLvVL4RVzys. Drawerbound is the `drawerbound` entry in `hub/catalog.js`; the game is at `games/drawerbound/index.html` and the play sheet at `games/drawerbound/docs/playsheet.html`. Other sessions update this arcade too, so re-read its files right before publishing.

## Decided

- **What it is:** an original party board game with minigames. The ideas come from party board games, Monopoly and Life, but the rules, board and cast are our own.
- **Where it runs:** one HTML file in a browser on a TV or laptop, played with Xbox controllers. Couch play, one shared screen.
- **Players:** up to 4. CPU players fill the empty seats, so there are always 4 on the board.
- **Who plays it:** Will and his partner or roommate, usually. Long sessions, pick up and play.
- **Depth:** pure pick-up-and-play. No unlocks or campaign.
- **Length:** you pick the number of turns when the game starts.
- **Luck:** balanced. Minigame skill matters most; the board adds surprises.
- **Will dislikes:** games that are too random, a leader who snowballs away, and turns with nothing to decide.

### The world and story

- **Setting:** a junk drawer. Every character is a random thing living in it.
- **Story, "Escape the Drawer":** the most-loved item gets carried out of the drawer into the house. Everyone wants out.
- **Score:** **Fans.** Fans are how loved you are.

### The cast (12, all look-only: everyone plays the same)

Art style: cartoony objects with big eyes, a mouth and little arms and legs.

| Tech | Paper and art | Living | Misc |
| --- | --- | --- | --- |
| AA Battery | A Doodle | A Bug | A Coin |
| Dead Phone Charger | Crayon Stub | Lint Moth | Paperclip |
| Old Remote | Receipt | Sprouted Seed | |
| Earbud (single) | | | |

### The board

- **Board rule (default, can change):** Countdown Hand. Everyone holds move cards 1 to 6, each used once, then the hand resets. Used cards are face up, so you can read what others have left. No luck in movement.
- **Catch-up:** a bounty on the leader. Beating or passing the leader can take something from them. The exact rule is still open.
- **Paths:** not a big deal to Will. Paths just need to look good; the cards are the decisions.
- **From Life:**
  - **Payday:** pay comes from your stuff (scales with what you own and your crew).
  - **Crew:** the cast members nobody picked show up as crew you can recruit.
  - **Big events:** The Hand (a giant human hand reaches in and shakes things up), The Drawer Slams (everything slides, players move, coins spill), New Junk Drops In (a new space, shortcut or crew member appears).
- **From Monopoly:** buying things on the board. What you buy is still open.

### Minigames

Variety in the minigames matters most. The board can stay simple.

- **Formats:** free-for-all, 2 vs 2, 1 vs 3, co-op.
- **Controls:** vary per game. Some are one button, some fuller.
- **Kinds:** ring-out brawls (Will's favourite moment: throwing them off), survive the stage (the map does it), button mash and timing, races, sports and ball games.
- **First playable:** just a few core minigames plus the board.

## Layout and score (decided)

- **Coins buy, fans win.** Coins are money: buying, paying, payday. Fans are the score and you need them to escape. Some spaces and buys turn coins into fans.
- **Layout: Loop then Escape** (Will said yes). Circle the drawer collecting fans, with payday at the start. Reach the fan goal and the path to the drawer's opening unlocks for you. First one out wins. Others can still drag you back. It fits the Monopoly loop, the Life events and the escape story, and gives a clutch ending.

```
+---------------------------+
| S > o > ? > $ > o > o     |
| ^                     v   |
| o      DRAWER LOOP    o ===> OPENING
| ^                     v   |   (needs the fan goal)
| o < $ < o < ? < o < o     |
+---------------------------+
```

## Buying, bounty, minigame timing (decided)

- **Buy with coins:** hangouts (others pay you when they land there), fans directly at a Fan Booth, trick cards at a shop, and crew (unpicked cast members; crew raises your payday).
- **Bounty: exit tax.** The closer the leader gets to escaping, the more everyone else earns from minigames.
- **Minigames: both.** One at the end of every round, plus duels when you land on a duel space.

## Tricks, hangouts, the exit (decided)

- **Trick cards:** Drag Back (pull a player off the exit path back onto the loop) and Fan Heist (steal 3 fans).
- **Landing on someone's hangout:** pay the owner, or challenge them to a 1v1 duel and the winner takes the pot.
- **Fan goal to unlock the exit:** scales with the turn count chosen at the start.
- **Someone always escapes:** the fan goal drops as the last turns run out, so the game can't end without a winner.

## Spaces and first minigames (decided)

- **Loop spaces:** Coin +/-, Junk Pile (draw a surprise: good, bad or weird), Duel (challenge anyone 1v1). Plus hangouts, the Fan Booth, the shop and payday from earlier. No Event spaces: The Hand, the Drawer Slams and New Junk Drops In happen on their own (timing still open).
- **First minigames (4):**
  - **Spinning Fidget** (ring-out): a fidget spinner spins faster and faster; shove each other off its arms.
  - **Soap Bar Slide** (ring-out): everyone on a slippery wet bar of soap.
  - **Vacuum Cleaner** (survive): a nozzle sweeps across and sucks up anyone too close.
  - **Dust Bunny Dodgeball** (sport, 2v2): throw dust bunnies at each other.
- **Passed on for now:** all mash and timing ideas (Will said no to the batch), Desk Edge, The Hand Comes, Battery Charge, Coin Flip Hoops, Tape Roll Race, Lint Storm, One Against Three, Rubber Band Slingshot, Stapler Sumo, Glue Spill, Sharpener Storm, Junk Avalanche, Marble Run, Eraser Hockey, Paper Plane Race.

## Still open

- Card decks beyond the move cards.
- Title (see the research below).

## Ideas that were offered and passed on

So the next bot doesn't re-offer them: floppy physics as a must, the four early pitches (Lighthouse, Ghost Diner, Rope & Roof, Tide Tactics), online play, d20 systems (the d20 was only Will's example of a great invented system), per-board rules, character perks.

## Title research (Nov 29)

Will asked for research on marketability. A web check found:

- **Junk Drawer**: taken. A 2023 tile-laying board game of the same name and theme (1 to 4 players) is on Board Game Arena, and itch.io has several. Avoid as the title; fine as a tagline.
- **Get Me Outta Here**, **Odds & Ends**: taken by several games, and very generic. Avoid.
- **The Last Drawer**: free, but reads sad or horror.
- New ideas that look free: **Bric-a-Brawl** (top pick: a junk pun plus party brawl), **Drawerbound**, **Drawer Brawl**, **Junk Jamboree**, **Knick Knack Knockout**.
- A web search is not a trademark check. Do USPTO and store checks before picking a final title.

## v0.1: first playable (Nov 29)

`drawer/index.html` is the whole game in one file. Open it in Chrome or Edge on the laptop or TV and plug in or pair Xbox controllers. Source is in `drawer/src/`; rebuild with `python3 drawer/build.py`.

- **Controls:** stick or d-pad to move and pick, A to choose, B to back out, START to begin. Keyboard backup: WASD + Space (P1), arrows + Right Shift (P2), Enter to start.
- **Join:** press A on a controller to join, left/right to pick a character, A to lock in, up/down to set turns (10, 15, 20, 25), START to play. Empty seats become CPU.
- **Practice one minigame:** open `index.html?mini=fidget` or `index.html?mini=vacuum`.
- **In this build:** the loop of 24 spaces, payday, coins +/-, Junk Pile (8 surprises), duels, six hangouts (pay rent or duel the owner), two Fan Booths, the Trick Shop (Drag Back, Fan Heist), Lost & Found crew, the three random events, the exit tax, the falling fan goal, and the Hand's pick if time runs out.
- **Minigames in this build:** Spinning Fidget and Vacuum Cleaner. Duels use them 1v1. Soap Bar Slide and Dust Bunny Dodgeball are next.

### Changes made while building (Will to confirm)

- **Two gates, not one** (Will: keep it). With Countdown Hand, everyone moves exactly 21 spaces every 6 turns. With one gate, you passed it about once per game, before you had the fans, so nobody ever escaped in tests. A second gate, a crack in the drawer floor on the left, tunnels to the way out. Now nearly every game ends with a real escape.
- **Fan goal:** 2 fans per turn chosen (30 for 15 turns), dropping to 75%, 50% and 25% over the last three rounds.
- **Rewards:** minigame places give 3/2/1/0 fans and 6/4/2/1 coins. Payday is 4 + 2 per hangout + 2 per crew.
- **Spinning Fidget tuning:** shoves were too strong (3 CPUs fell off in 9 seconds). Now there's a 2.5 second no-shove start, a REVERSE at 15 seconds and a HOLD ON! sudden death after 25.

### Tests

`drawer/tests/`: `cpu-game.js` (whole all-CPU games), `pad.js` (a fake Xbox controller joins and plays), `mini-stats.js` (how long minigames last), `shots.js` and `mini-shot.js` (screenshots). Run with `node`.

## Will's verdict on v0.1 (Nov 29)

- **"The graphics are horrifying. I want 3D, Party Animals quality."** The 2D canvas look is out. The game goes 3D.
- Next minigames: Soap Bar Slide and Dust Bunny Dodgeball.

## v0.2: the 3D rebuild (Nov 29)

Will's call: three.js in one file, characters built in code, all four Party Animals qualities (soft light and shadows, wobbly bodies, expressive faces, camera and effects), everything at once.

- **Look:** warm soft light, soft shadows, glossy toy materials with reflections, fuzzy sheen on the moth and dust bunnies, ACES tone mapping.
- **Cast:** all 12 rebuilt as 3D toys from rounded parts. Big glossy eyes that blink and look around, mouths that change (smile, grin, frown, gasp, KO eyes), arms and legs that walk, cheer and flail. Each toy springs and wobbles: it leans into runs, tips over when hit, and squashes when it lands.
- **Board:** a 3D wooden drawer with chunky tokens, hangouts built from junk (an eraser, batteries, a tape roll, buttons, rubber bands, a thumbtack), a pencil and tape lying around, glowing gate rings, the floor crack, and a lit gap in the front wall for the way out. The Hand is 3D. Card previews light up the path on the board.
- **Minigames (4):** Spinning Fidget, Vacuum Cleaner, **Soap Bar Slide** (new: slippery, tips toward the heavy side, dissolves as you play) and **Dust Bunny Dodgeball** (new: 2v2 in the round minigame, 1v1 in duels; A throws, B dodges, two hits and you're out).
- **Feel:** slow motion on knockouts, camera shake, dust puffs, splashes, a camera that follows the action.
- **Menus:** the title, join, intro, results and winner screens use a lit 3D stage with the toys on it. Text and the score bar stay flat on top.
- **Practice links:** `?mini=fidget`, `?mini=vacuum`, `?mini=soap`, `?mini=dodge`. `?toys` shows the whole cast.
- **Honest gap to Party Animals:** no real ragdoll physics (the wobble is springs, not a physics engine), no fur shader, no hand-made animation. Those are the next steps if the look is close but not there.

## Will's notes on v0.2 (Nov 29)

- **Characters need work:** too stiff and simple, the faces need more personality, not cute enough. **Keep the glossy toy look** (not plush).
- **Board needs work:** too flat and busy, and it doesn't feel like being inside a drawer.
- **Next:** real ragdoll physics, and grab and throw.

## v0.3: ragdolls, grab and throw, cuter cast, the drawer (Nov 29)

- **Ragdoll physics (written into the game; three.js has none):** each toy's body is a pendulum held upright by "muscles". A hard hit or a throw turns the muscles off, the body really falls over under gravity, lies there, then springs back up. Arms and legs are two-segment verlet chains with gravity and inertia, pulled toward a pose (walk, cheer, carry, flail). When a toy is limp they flop freely, and when it runs they trail behind.
- **Grab and throw (Fidget, Soap, Vacuum):** B grabs whoever is in front of you and lifts them. B again throws them in an arc through the air; they tumble, land and get knocked down. While held, mash A or B to break free (about 7 presses, or 2.4 seconds max). You walk slower while carrying someone. Dash hits now knock people down too.
- **Cuter cast, still glossy:** chubbier rounded bodies, chunky arms and legs with mitten hands and bean feet, bigger eyes with two highlights, eyebrows that move with the mood, blush, and new mouths (open smile with tongue, big grin, gasp, determined line, cat mouth). ^ ^ eyes when cheering, X eyes when knocked out.
- **The board as a drawer:** spaces are crimped bottle caps, the floor is a patterned drawer liner, the walls are tall and dark with shadowed edges, the front panel has a brass knob, light comes in through the gap with dust in the beam, and the junk sits in the corners (batteries, a key, coins, tape, an eraser, rubber bands, a pencil) instead of the middle. Price labels are gone from the board; prices still show when you land.
- **Tuning:** CPUs grab only when someone is near the edge (or near a vacuum), and hold long enough that a held player can mash free. Knockdowns on soap are short (0.3 s), because the soap is slippery.
- **Still not like Party Animals:** no full-body physics collisions between toys (bumping uses the game's own push rules), no fur, no hand-made animation.

## v0.4 and v0.5 (Nov 29)

- **v0.4 polish** (Will: "closer, still off", then "good, keep going"): arms and legs in each toy's own darker color, squatter toys, bigger faces, quieter brows and blush. A red yarn trail joins the spaces, a gold one leads to the way out, and a faint line marks the floor-crack tunnel. Moodier light. Round info and messages moved to the bottom edge. The camera zooms in on a hopping piece and pulls back after. Landing on coins or fans bursts gold or pink, the toy cheers, and the space bounces.
- **v0.5:**
  - **Music:** a bouncy toy-box band built in Web Audio (music box, plucky bass, kick, woodblock, shaker). Tracks for the title, the board and minigames, plus a winner fanfare. M mutes the music. The sound effects use the same instruments.
  - **Junk Avalanche** (new minigame, Will's pick): the drawer tips more and more toward an open edge. Batteries, erasers, dice, spools and tape rolls tumble down (a red marker shows where each will land) and knock you down the slope. Grab and throw work here too.
  - **Event scenes:** The Hand swoops in, lifts a toy, carries it across the drawer and drops it, with the camera following. The Drawer Slam shakes hard, dust bursts along the walls, and everyone falls over. New Junk falls in from above and bounces into place.
- **Private link:** publishing failed because the account hit its daily limit of 200 publishes (it resets at midnight UTC). Until then, play by downloading `drawer/index.html`.

## v0.6: two more minigames (Nov 29)

Will's picks: Stapler Sumo and Rubber Band Slingshot. There are now 7 minigames.

- **Stapler Sumo** (ring-out): fight on the red top of a giant stapler. It rattles ("IT'S GONNA SNAP!") and then snaps, launching everyone into the air with a small random sideways push. Land on the stapler or fall off. Snaps come faster and harder over time. Shove, grab and throw work too. With CPUs a round runs 19 to 35 seconds.
- **Rubber Band Slingshot** (ring-out): everyone starts on a floating eraser. Hold A to pull back the rubber band, aim with the stick (dots show exactly where you'll land), and let go to fling yourself. Hit someone in mid-air and you knock them flat and slide them. Landings stick, and missing an eraser means you fall. From 14 seconds on, an eraser crumbles every 9 seconds. With CPUs a round runs 6 to 35 seconds (about 10 on average). People will last longer, since CPUs launch a lot.

## v0.7: Glue Trap (Nov 29)

Will kept the late-game escape race (the falling fan goal stays) and picked Glue Trap. There are now 8 minigames.

- **Glue Trap** (ring-out): everyone is on a big book (an atlas) floating above the desk. A glue bottle drifts overhead and drips puddles that spread. In glue you move at a third of your speed; stand in it 1.1 seconds and you're stuck (glue strands, "MASH A!"). Mash to wriggle free, and if someone shoves you loose you fly further than normal. At 25 seconds a GLUE FLOOD doubles the drips, and from 30 seconds the book starts closing from the left, pushing everyone right. With CPUs a round runs 14 to 45 seconds.

## v0.8: Party Animals-style brawlers (Nov 29)

Will asked for more fight minigames like Party Animals' and picked three. On "add punch to the older games?" he said "analyze for me", so I decided: punch goes in every game that already has grab, except Spinning Fidget (see below). There are now 11 minigames.

- **Punch (X; keyboard E or R for P1, ' or L for P2):** a short-range hit with a little knockback. Three hits within 2.5 seconds make someone dizzy (stars, 1.7 seconds stunned and knocked down), which sets up a grab and throw. Punching someone who is carrying a player makes them drop that player. Controls are the same in every fight: A dash, B grab and throw, X punch.
- **Left out of Spinning Fidget:** with it, rounds dropped to about 8 seconds, because being dizzy on a fast spinner is an instant ring-out. It isn't in Dodgeball or Slingshot either, since they already use those buttons.
- **Drawer Brawl:** a free-for-all in an open drawer; you get knocked out by being tossed out of the open front. Weapons lie around, and you pick one up by walking over it: a pen (more reach, dizzies faster), a ruler (wide swing) and a big eraser (huge knockback, 4 uses). Each breaks after its uses run out, and new ones spawn. With CPUs a round runs 5 to 21 seconds (about 14).
- **King of the Mug:** a mug sits in the middle of a saucer floating in coffee. Stand on top of it alone to score (a crown appears) and pick up points every second. Falling into the coffee costs a point, and you climb back out 1.6 seconds later. 40 seconds; most points wins.
- **Tape Roll Joust:** everyone rides a rolling tape roll on a round table, steering with momentum and boosting with A. In a crash the harder hitter stays on and the other is knocked off and out. Gentle bumps just bounce. With CPUs a round runs 7 to 23 seconds.

## v0.9: fight moves, two more brawlers, hats and colours (Nov 29)

Will's picks: more brawlers, better fight feel, characters. Moves: headbutt/dropkick, jump, climb back up. CPUs: easy. There are now 13 minigames.

- **New fight controls** (every brawl game): **A jump, X punch, B grab and throw, Y dash.** Keyboard P1: Space jump, E/R punch, G/Q grab, F/Left Shift dash. Keyboard P2: . jump, ' or L punch, , or / grab, ; or K dash. Dodgeball, Slingshot and Joust keep their own buttons.
- **Jump:** about one shelf high, with some air control. **Dropkick:** punch while in the air. You fly forward; whoever you hit is launched, stunned and knocked down ("KAPOW!"), but you land flat on your back.
- **Climb back up** (Soap, Stapler, Glue, Brawl, Avalanche, Fan, Shelf): go over an edge and you grab it and hang on, with a climb bar. Mash any button to pull yourself back up (6 presses in 1.7 seconds). A punch or dropkick knocks a hanging player off ("BYE!"). You can't catch the edge if you were thrown, are stunned, or just climbed up.
- **Fight feel:** a punch sound, POW / BAM / BOP / WHAM pops, a tiny freeze on each hit, slow motion on dizzy and dropkicks, DIZZY! pops.
- **Easy CPUs:** they think less often, and dash, grab and punch less.
- **Desk Fan Gale:** a desk fan sweeps across a desk and blows players toward the edge, with a GUST every few seconds; wind streaks show where it's blowing. CPUs throw people downwind. With CPUs a round runs 10 to 43 seconds.
- **Shelf Climb:** three shelves step up toward the back (books on top). Jump to climb up, walk off to drop down, and if you fall to the floor you're out. With CPUs a round runs 13 to 50 seconds.
- **Hats and colours:** on the join screen, Up/Down picks a hat (party hat, bow, crown, chef hat, top hat, beanie, flower, cap) and Y or X picks a colour (Classic, Teal, Pink, Purple, Gold, Blue, Lime). CPUs get random looks. Looks show everywhere: the board, minigames, the score bar portraits and the menus.
- **Victory dances:** each toy has its own (hop, wiggle, spin, flip, twirl). It plays on the winner screen, after minigames for the winners, on the results screen and on the join screen once you lock in.
- Practice links: `?mini=fan`, `?mini=shelf`. `?toys&looks` shows hats and colours, and `?toys&dance` shows the dances.

## v1.0 check: a working game and UI (Nov 29)

Will's last round: a full playthrough check, a clearer board HUD, and the final build pushed to GitHub only (no published link).

- **Board HUD:** the bottom-left panel shows the round, whose turn it is (in their colour) and the fan goal. Each player's panel says how many more fans they need, or "EXIT OPEN" / "ESCAPING!". While picking a move card, a line under the cards says exactly what you'd land on (for example "Eraser Lounge: buy it for 8 coins", "Payday on the way (+6)", "The gate opens for you!", or "ESCAPE!"), and trick cards show what they do.
- **Full playthrough test** (`drawer/tests/playthrough.js`): two humans, one on keyboard and one on a fake Xbox pad, join with hats and colours, then just keep pressing A through a whole game. **Passed:** title → join → 15 rounds on the board → 17 minigames (Stapler, Fan, Glue, Mug, Soap, Joust, Shelf, Dodgeball, Vacuum) → results → winner screen → back to the title, with zero errors and no dead ends.
- **Each minigame also passes on its own**, all 13 of them via the `?mini=` links and `tests/mini-stats.js`. The four the playthrough didn't land on (Fidget, Avalanche, Slingshot, Brawl) were checked that way.
- **Known gap:** the test pressed Down to set 10 turns but the game played 15. The turns setting changed in earlier checks, so this is probably the slow test renderer dropping the press, but it isn't confirmed.
- **Still untested:** nobody has played with a real screen and controllers yet. All checks ran headless in a slow software renderer (about 1.5 frames per second).

## v1.1: graphics and looks only, before the playtest (Nov 29)

Will asked for a round of visuals with no new features. His picks: fix parts that poke through or float, characters that look more like their names (real object details), a board map that's more 3D and more fun (hills and heights, living junk, bigger landmarks, a lower camera), sticker-style panels, and more squash and stretch.

- **Board map:**
  - **Hills:** the path climbs a blue book ramp up the left, runs along the top of a long row of colourful books, slides down a giant ruler on the right, and crosses raised spools at the bottom. The way-out path steps down. Pieces hop up and down between heights.
  - **Living junk:** a wind-up robot waddles around the middle with its key turning, a phone buzzes and lights up every 7 seconds, a pen rolls back and forth, and the tape roll turns.
  - **Landmarks:** hangout pieces are 1.6× bigger.
  - **Camera:** lower and more dramatic, so the drawer's depth shows.
- **Characters:**
  - **Battery:** a "+" on the cap, an "AA +" band and a "1.5V" stripe.
  - **Charger:** a USB port and a seam.
  - **Remote:** an IR window, a d-pad and a volume rocker.
  - **Earbud:** speaker grill dots and a silver tip.
  - **Crayon:** a zigzag wrapper reading "CRAYON / ORANGE".
  - **Receipt:** line items, a TOTAL 9.99 and a barcode.
  - **Coin:** a ridged edge and an embossed "1" on the back.
  - **Seed:** seed-coat stripes on the sides.
  - **Bug:** shell shine, and its side legs moved to sit on the shell.
- **Panels:** every panel is now a sticker: a soft drop shadow, a white die-cut border, the coloured edge and a glossy top.
- **Squash and stretch:** toys stretch while moving fast up or down, squash harder when they land on the board, and squash on minigame landings based on how hard they hit.

## v1.2: second graphics pass (Nov 29)

Will's picks: rim light and shine, fix stretched wood, room backdrops, a title screen glow-up, dust that settles. Looks only, no new features.

- **Rim light and shine:** every 3D scene has a warm back light, so toys get a bright outline glow. Toy plastic is glossier (stronger, sharper clear coat).
- **Wood fixed:** rounded boxes map textures flat per face, so wood grain no longer smears at the edges and printed faces (signs, book spines) stay sharp. The Joust table uses a top-down wood map.
- **Room backdrops:** every minigame sits inside a softly blurred room (a window glow, a lamp, shelves of clutter) instead of an empty void, with a mood per game: warm, cool (Vacuum, Glue, Fan), sink blue (Soap), sunset (Mug, Joust, Slingshot).
- **Title screen:** a big wooden 3D sign with the DRAWERBOUND logo hangs over a lit two-tier shelf with all 12 toys. They glance around and take turns doing their victory dances, under a spotlight with the room glowing behind.
- **Dust that settles:** dust from landings, slams and hits drifts out, slows, sinks, flattens on the ground and fades, instead of popping and vanishing. Glowing sparks and coins still burst as before.

## v1.3: must-fixes before the playtest (Nov 29)

Will's picks from the "absolutely needs tackling" cards: sound with only controllers, pause and quit, the turns setting bug, merging to main, and a private link.

- **Sound splash:** browsers only allow sound after a click or a key press, and a gamepad button doesn't count, so with only controllers the game would be silent. The game now opens on a "Click anywhere or press any key to start" screen. Pressing A there also continues, but without sound. If sound is still off, the title screen says "No sound? Click the screen once."
- **Pause:** START on any joined controller, or Esc, pauses during a game or practice minigame. The menu has Resume, How to play (a one-page rules card) and Quit to title (reloads the page). B or START resumes.
- **Turns setting:** the setting wrapped around (Down from 10 jumped to 25), which explains the earlier "picked 10, got 15" result. It now stops at 10 and 25. A test that holds Down for 6 seconds lands on 10.
- **Tests:** `tests/pause.js` covers the splash, the turns setting, pause, help and resume. `playthrough.js` and `pad.js` were updated for the splash screen.
- The play sheet was updated with the click-to-start step and the START pause button.

## v1.4: Will's playtest notes, physics, bigger maps (Nov 30)

**What Will saw in the playtest:** "We went around the whole board with the most fans, and a guy with no fans came to the end and won. We were waiting for more fans, not knowing we could leave. The skeletons were coming apart. The maps need to be bigger."

**Why the rules broke:**
1. The Junk Pile "static cling" card and the Hand could swap a player with no fans onto the exit path.
2. The fan check only applied on the very last exit step.
3. When the turns ran out, the exit path beat fans.
4. The fan goal dropped to 25% in the last round.
5. Nothing on the board told you the gate was open for you.

**Will's answers in the cards:** keep the current exit, and you can't finish until you have the fans. Fans give a crowd boost in minigames and level up hangouts. Use a real physics engine, tighter controls, 2–3× bigger arenas with cover, and a bigger board. He also mentioned "clipping in the board". Physics first.

- **Physics:** cannon-es 0.20.0 (MIT) is embedded as `vendor/cannon-es.js`, with one line patched for browsers. `src/ragdoll.js` makes each toy in a minigame an active ragdoll: a physical body plus 8 jointed limb pieces with ball joints. A hard joint correction after every physics step keeps every joint shut. The test (`tests/ragdoll.js`) measures the worst joint gap over 45 s of Brawl, Stapler, Fidget and Joust at 0.001 units, down from up to 2 units before the fix. Standing toys follow the gameplay and their limbs are pulled by muscles. Knocked down, thrown, held or falling, the whole body goes physical, lands on its own floor and tumbles, then blends back upright. The board, menus and title still use the lighter limb animation.
- **Tighter controls:** soft auto-aim turns your punch or grab toward the toy you're roughly facing, and a dashed ring in your colour marks that target. Both are for people only.
- **Bigger arenas:** every arena is about 1.5× bigger in each direction, and Dodgeball has 5 bunnies and Brawl up to 5 weapons. A shared follow camera frames everyone, zooming in when they bunch up and out when they spread.
- **Cover:** solid props in Brawl, Fan, Dodgeball, Glue and Joust. Toys bump off them, hard slams into them stun, dodgeballs bounce off, and in Fan Gale they block the wind behind them.
- **Bigger board:** 32 spaces instead of 24, two hangouts more (Sock Lounge is new on the bottom row), and the drawer is 35% bigger relative to the toys. The Crack is space 4 and the Gate is space 20. The ramp was tilted the wrong way and covered the first spaces; it's fixed.
- **Board clipping:** hangout props sit at the back of their tile and toys stand at the front. Toys sharing a space are spread wider.
- **Fan rules:** the goal never drops. Every exit step needs the fans. Swaps (Static cling, the Hand) put anyone without the fans back at the gate. When the turns run out it's OVERTIME until someone with the fans walks out; a safety stop at round 60 picks the most fans. On your turn with enough fans, big arrows point at both gates and your panel says GO TO A GATE!
- **Crowd boost:** up to +12% speed and dash, and a longer edge-hang, scaled by fans / goal. It shows on the minigame intro.
- **Hangout levels:** at 10 fans the owner's hangouts are level 2 and at 20 fans level 3. Rent multiplies by the level, payday gives 1 plus the level per hangout, the prop grows, and stars show next to the name.

## v1.5: traits, specials, perks and personal animations (Nov 30)

**Will asked for:** "The games need more animations for each character, some have benefits and perks to them, and a trait scale too." **Cards:** traits Speed, Power, Weight, Grip shown 1–5 on the join screen. Each toy gets a minigame move and a board perk. Balance by trade-offs, so every toy has the same total. All four kinds of animation: personal idle and walk, attack animations, emotes and reactions, board animations. Second cards: the special goes on RB, emotes on the D-pad, and Will kept the proposed specials and perks lists as they were.

- **Traits** (`src/traits.js`): every toy's four traits add up to 12. Speed changes run speed by ±7% per point. Power changes punches, kicks, dash bumps, throws and specials by ±12% per point. Weight changes how much you get shoved (by hits, bumps, wind, the vacuum, the tilting soap and the closing book) by ±11% per point, and how far you fly when thrown. Grip changes edge-hang time by ±22% per point and adds or removes a mash needed to escape your grabs.

| Toy | Spd | Pow | Wt | Grip | RB special | Board perk |
|---|---|---|---|---|---|---|
| AA Battery | 4 | 3 | 3 | 2 | ZAP: shock ring | Quick Charge: +1 step on a payday turn |
| Dead Charger | 2 | 4 | 4 | 2 | CORD LASSO: yank someone in | Fast Charge: payday +2 |
| Old Remote | 3 | 3 | 3 | 3 | PAUSE: freeze nearest toy 1.1 s | Rewind: once a lap a 4/5/6 card comes back |
| Lone Earbud | 5 | 2 | 2 | 3 | SOUNDWAVE: cone push | Eavesdrop: +2 coins whenever anyone duels |
| Doodle | 4 | 2 | 2 | 4 | ERASE: blink 150 forward | Redraw: -3 spaces give +1 |
| Crayon Stub | 3 | 4 | 3 | 2 | SCRIBBLE: slippery trail 2.6 s | Pick a Color: Junk Pile shows 2, pick one |
| Receipt | 4 | 3 | 1 | 4 | PAPERCUT: spin hit, adds a daze | Coupon: tricks cost 2 less |
| Bug | 2 | 3 | 5 | 2 | ROLL UP: armored 1 s roll | Hard Shell: immune to the Drawer Slam |
| Lint Moth | 5 | 2 | 1 | 4 | FLUTTER: slow float jump | Light Flier: needs 2 fewer fans to get out |
| Sprouted Seed | 1 | 3 | 4 | 4 | ROOT: can't be moved or grabbed 2.2 s | Grower: +1 fan at Fan Booths |
| Coin | 2 | 5 | 4 | 1 | COIN TOSS: flip the toy in front | Interest: +3 spaces give +4 |
| Paperclip | 3 | 2 | 2 | 5 | SPRING: big bounce, boom on landing | Connector: crew costs 6 |

- **Specials:** RB (keyboard C for player 1, P for player 2) with a 5–8 s cooldown, shown as a ring under your toy that fills and then says RB. They work in all 13 minigames. CPUs use them when someone is in range. A special that has no target (Lasso, Pause, Coin Toss) refunds most of its cooldown.
- **Emotes:** D-pad up waves, right taunts (spin), down sulks, left dances, each with a speech pop. Keyboard: 1–4 for player 1, 7–0 for player 2. In minigames the D-pad no longer moves you (use the stick); on menus and the board it still navigates.
- **Personal walk and idle:** each toy has its own bounce, waddle and lean when walking, and its own idle: Battery buzzes, Charger sways, Remote taps, Earbud grooves to a beat, Doodle wiggles, Crayon leans, Receipt flutters, Bug twitches, Moth hovers, Seed breathes, Coin wobbles like a spinning coin, Paperclip boings. These show everywhere: title shelf, join screen, board and minigames.
- **Attack animations:** punches wind back and twist through, dropkicks lunge, throws rear back and heave, plus spin, slam (squash and stretch) and roll for the specials.
- **Reactions:** whoever knocks someone out cheers ("GOTCHA!") and everyone else gasps. Dizzy toys now stay on their feet and stagger in woozy circles instead of falling flat. On the board, your toy waves when your turn starts, cheers when it gains coins or fans, sulks when it loses them, and everyone gasps when an event hits.
- **Join screen:** each slot shows the trait bars, the RB special and the board perk. The minigame intro shows each player's special.

### Tests
- `tests/perks.js` calls the board code directly and checks all 12 perks: all pass.
- `tests/mini-stats.js` now also counts specials. Brawl, Fan, Soap, Dodgeball, Joust and Fidget ran with no errors and CPUs firing specials.
- A full all-CPU 10-turn game ran with no errors: Doodle escaped in round 7 with 20 fans.

## v1.6: a longer board over the junk, and four trait minigames (Nov 30)

**Cards:** Will wanted a longer board running through the drawer over a book, an old can and an ashtray, plus more minigames. Specials stay as they are, emotes stay on the D-pad, and the build stays local. Second cards: 48 spaces. The landmarks are the book, the old can and the ashtray, each with a shortcut and a hazard. The minigames come first as trait showcases.

- **Board:** 48 spaces instead of 32, laid out by distance along a route. Up a ruler onto a red hardback ("Tales from the Drawer"), across the cover, down the fanned pages, along the top past a soup can lying on its side, down the right side (the Gate, space 25), and around the inside of a glass ashtray. The Crack is space 4. The shelf, ruler slide and spools are gone. There are two new hangouts: Bookworm Nook (on the book) and Glass Dish Diner (in the ashtray).
- **Shortcuts** (asked when you pass or land on the entrance; leftover steps continue from the far end):
  - Bookmark Zipline, 5 → 13, costs 2.
  - Can Tunnel, 18 → 25 (the Gate), costs 3.
  - Ashtray Hop, 33 → 45, costs 2.
- **Hazards:**
  - Page Slide (14): back to space 6, -2 coins.
  - Can Roll (20): -3 coins, which spill into a pile two spaces ahead.
  - Ash Pit (39): pick between -4 coins and -1 fan.
- Labels for hangouts, shortcuts and hazards place themselves so they don't overlap. Tiles are a little smaller to fit 48.
- **Minigames** (17 now):
  - Ruler Rush (Speed): a 4,600-wide race with sweeping erasers, boost pads and cover. The camera rides with the pack.
  - Coaster Sumo (Weight): belly bumps only, on a coaster that shrinks after 15 s.
  - Drawer Quake (Grip): warned tilts slide everyone toward an edge.
  - Cap Crusher (Power): timing swings, 5 pitches, distance scales with Power.
- **Grip** also lowers the mashes needed to climb back up from a ledge (6 at Grip 3, down to 4 at Grip 5).
- **Physics fixes:**
  - After a knockdown, the toy's body stayed offset from its ring. It now snaps back every frame; this was there before v1.5.
  - Teleports (blink, shortcuts, pushes out of walls) could fling a ragdoll far away. Speed is now capped and a stray ragdoll is pulled back.

### Tests
- `tests/landmarks.js`: all three shortcuts and all three hazards pass.
- `tests/perks.js`: all 12 pass.
- `tests/ragdoll.js`: the worst joint gap is still 0.001.
- `tests/mini-stats.js`:

  | Game | Round lengths (s) |
  |---|---|
  | Ruler Rush | 23–29 |
  | Coaster Sumo | 22–25 |
  | Drawer Quake | 28–47 |
  | Cap Crusher | about 20 |
- A full all-CPU 10-turn game on the 48-space board ran with no errors: Bug escaped in round 9 with 21 fans.

- **Published (Nov 30):** v1.6 is live on the standalone page and in the North Coast Arcade (the catalog entry now says v1.6 and lists the 17 minigames, and the play sheet was updated).

## v1.7: 1-on-1 duels between the main minigames (Nov 30)

**Cards:** Will chose "one v one more often between main", 4 new minigames, a fully random rotation, and a playtest checklist afterwards (save locally).

- **Rival Showdown:** after the minigame in every even round, the two players closest in fans play a 1-on-1. The winner takes 1 fan and 3 coins from the loser.
- **Four duel-only minigames** (they never come up as the 4-player round game). In CPU tests, Quick Draw rounds ran 9–17 s, Hair Tie Tug 20–25 s, Pencil Fencing 15–23 s and Hot Battery 16–31 s.
  - **Quick Draw:** reflexes, first to 2. An early press loses the round.
  - **Hair Tie Tug:** mash A to pull. HEAVE! windows triple each pull, and Power and Weight help.
  - **Pencil Fencing:** a fight on a giant pencil with edge-hangs, first to 2 rounds.
  - **Hot Battery:** tag. The holder is 10% faster, and the fuse lasts 7–11 s. First to 2.
- **Duels** (duel spaces, hangout duels, showdowns) use the duel games 70% of the time and a regular minigame otherwise.
- **Rotation:** round and duel minigames come from shuffled piles, so nothing repeats until the pile is used up, and the same game never comes up twice in a row.
- The minigame intro can now show an RB button icon. `?mini=` practice runs a duel game with 2 players.
- `PLAYTEST-CHECKLIST.md` lists what to try in the next couch session.
- Tests: all 12 perks and all landmark checks pass. A full all-CPU 10-turn game with Rival Showdowns ran with no errors: Paperclip escaped in round 9 with 21 fans.

## v1.8: physics props, more poses, no board clipping, signature attacks (Nov 30)

**Will asked:** study Party Animals and physics-based levels, add more animations for the cast, make sure nothing clips into the board, and give the characters animations while playing. Then: "the attacks and hits per character need to be defined and full of character per unique guy", and have a game expert review the board game.

**What the research said:** Party Animals is built on physics-driven characters (active ragdolls whose joints are pushed toward animation poses every frame, which is what produces the wobble). Its maps each have their own hazards and gimmicks that get stronger as a match goes on (for example a black hole that pulls harder over time, where you hold on to things). Race maps have slippery turns and hidden shortcuts. Arenas are full of objects that react to players. Sources: GamesRadar review (gamesradar.com/party-animals-review), Gaming Trend review, PC Gamer ("It's no Gang Beasts killer..."), Wikipedia, and the Game Developer article "8 tips for animating active ragdolls".

- **Physics props** (`src/props.js`): loose junk with real physics in Brawl, Fan Gale, Drawer Quake, Coaster Sumo, Ruler Rush and Hot Battery. That's dice, marbles, buttons, crumbs, sugar cubes and bottle caps. Toys shove them around, the fan's wind and the quake's tilt push them, they fall off open edges, they bounce off cover, and one flying faster than 7 units/s knocks over whoever it hits ("BONK!"). Physics costs about 2.5 ms a frame with props (measured).
- **New poses** in `toyTick`:
  - Jump: knees tucked, arms up.
  - Attacks: the striking arm jabs and alternates sides while the other arm guards.
  - Dash: lean in, arms swept back.
  - Bracing against wind or a quake tilt: lean back, arms forward.
  - Hanging: arms up, legs kicking.
  - Thinking: a hand scratches the head while choosing on the board.
  - Eyes: they track the nearest rival, and glance around when idle.
- **Board:** waiting toys turn to watch whoever is moving.
- **Board clipping:** `tests/board-clip.js` checks every space against the book, the can and the ashtray rim, and checks that spaces and hangouts don't overlap. It found 8 problems: tiles in the book's sides, two touching the can, four crossing the ashtray rim, and two pairs at corners that overlapped. The route was re-laid. The book is now 100–500 × 128–300 and the ramp ends at its front edge. The can moved. The ashtray is smaller (radius 138), with two notches in the rim where the path crosses, so it no longer pokes through the drawer's front wall. The test now reports no clipping.
- **Signature attacks** (`ATTACKS` in `src/traits.js`): every toy's X attack has its own name, reach, speed, power, daze, hit cone, swing animation, spark colours, hit words and sound. Every toy also has its own hurt squeak and voice pitch. There was no punch sound before (the code called a sound that didn't exist); now there are 12 hit sounds plus punch, kick, thud and swing.

| Toy | Attack | Character |
|---|---|---|
| AA Battery | Jolt Jab | quick; one hit in four zaps the target still for 0.25 s |
| Dead Charger | Cord Whip | +40 reach, wide |
| Old Remote | Button Mash | 0.2 s between swings, weak |
| Lone Earbud | Bass Drop | headbutt, ×1.2 |
| Doodle | Scribble Slap | hits a half circle |
| Crayon Stub | Wax Poke | +26 reach, narrow, ×1.2 |
| Receipt | Paper Cut | fast and weak, 1.5 daze per hit |
| Bug | Shell Bash | short, ×1.4 |
| Lint Moth | Dust Flap | very wide and light, with a dust cloud |
| Sprouted Seed | Sprout Whip | +30 reach |
| Coin | Coin Chop | slowest (0.55 s), ×1.5 |
| Paperclip | Spring Jab | +44 reach, recoils you back |

- No more than 3 hit words stack in one spot. The join screen shows each toy's X attack next to its RB special.
- Tests: board-clip reports no clipping, landmarks and perks all pass, and the ragdoll worst joint gap is 0.001. A full all-CPU 10-turn game ran with no errors and went to overtime: Bug escaped in round 11, while Coin sat on 26 fans without heading out. That last part is worth the expert review looking at.

## v1.9: the expert review's fixes (Nov 30)

**Expert review** (`docs/review/EXPERT-REVIEW.md`; simulation in `docs/review/board-sim.js`, 10,000 four-player CPU games per setting). The main finding: where you stood decided the game more than fans did. The player with the most fans won only 43% of games, overtime came up in 53% of 10-turn games, coins piled up unused, and Lint Moth won 31% (25% is fair). It also found a rule gap: the exit was only offered when you arrived on a gate, so someone who started a turn on a gate with the fans walked past it.

**Will's cards:** all the exit fixes, Call the Hand plus more paydays, the expert's perk tune-up, duel side bets and smarter CPUs.

- **Exits:**
  - There's a third gate, the Ash Chute (space 40), which tunnels to the exit path like the Crack.
  - Being on any gate with the fans (arriving, passing, or starting your turn there) puts you on the way out. There's no "keep looping" choice any more, because looping could never win.
  - In overtime, anyone with the fans starts their turn on the exit path.
- **Coins:**
  - Call the Hand: once you have the fans, pay 20 coins at turn start to be lifted onto the exit path.
  - Gate payday: 3 coins plus 2 per crew member at space 25.
  - Crew pay 2 coins every round.
- **Perks:**
  - Lint Moth needs 1 fewer fan (was 2).
  - Fan Heist steals 2 for 8 coins (was 3 for 7).
  - Rewind resets when your hand refills.
  - Fast Charge is +1 coin every round.
  - Redraw also turns hazards into +1.
  - Paperclip's crew costs 5 and pays 1 more each round.
- **Duels:** every player watching can bet 2 coins on who wins; a right guess pays 4.
- **CPU:** once within 4 fans of the goal, CPUs weigh how close their move leaves them to the next gate, and they no longer prefer small cards.

**Projected results** (the expert's simulation, run with the recommended package, which is nearly the same as what was built):

| | Before | After |
|---|---|---|
| Overtime, 10-turn games | 53% | 6.5% |
| Game length, 10-turn games | 9–13 rounds | 8–10 rounds |
| Player with the most fans wins | 43% | 74% |
| First to the goal wins | 47% | 69% |
| Leader after round 3 wins | 31% | 36% |

The leader after round 3 still wins only 36%, so there's no runaway leader. **Still open:** Lint Moth projects around 32% even at 1 fewer fan, so it may need a different perk after a real playtest.
- **Tests:** `tests/exit-rules.js` checks starting on a gate, the Ash Chute tunnel, Call the Hand, the overtime lift, side bets and the Gate payday, and they all pass. The perks (14 checks) and landmarks also pass.
- A full all-CPU 10-turn game ran with no errors: Coin escaped in round 9 with 22 fans, the most of anyone.

## v2.0: every toy acts like itself (Nov 30)

**Cards (4 rounds of 4):**
- **Personalization:** the focus is how each toy moves and acts. Cosmetics are bought with leftover game coins, saved per toy, and are looks only.
- **Acting:** a fully unique walk for every toy; win/lose moments, hit reactions, idle quirks and personal taunts; rivalries; and gibberish voices.
- **Roster:** stay at 12 and go deeper, with a favourite hangout for each toy. Each toy is a family-friendly version of North Coast's deepest characters, kept in a character bible and a lore bible. Will later approved AA Battery, Lint Moth, Sprouted Seed and Coin as character archetypes, and asked for the other eight to be personalities built from the object itself.
- **Picking a toy:** playstyle roles, minigame strengths, personality, and body shape and movement. There are hidden stats and a 1–3 star difficulty. Roles, difficulty and mastery are to be decided later.

**Built:**
- `CHARACTER-BIBLE.md` and `LORE-BIBLE.md`.
- `src/acting.js`:
  - A unique walk for each toy. Battery sprints. Charger bobs its plug. Remote marches stiffly. Earbud bops to a 75 bpm beat. Doodle jitters. Crayon waddles. Receipt flutters. Bug scuttles low. Moth flutter-hops. Seed sways. Coin rolls on its edge. Paperclip boings.
  - Idle routines every 5–10 s. Battery chases its tail and flops. Charger tries to plug in. Remote clicks and rattles. Earbud listens, then dances. Doodle draws itself. Crayon colours the floor. Receipt checks its total and gasps. Bug nibbles a crumb. Moth circles the light. Seed waters itself. Coin flips itself. Paperclip bends into a shape.
  - A personal taunt on D-pad right, with its own line.
  - A win line and a lose pose with its own line at the end of every minigame. Results screens also show the lose pose.
  - A hit flinch for each toy: Receipt crumples, Coin rings and wobbles, Paperclip bends, Bug ducks into its shell, and so on.
  - Gibberish babble voices with each toy's own pitch, wave and rhythm, played on turns, emotes and win/lose lines.
  - 12 rival pairings with lines. They speak when the two share a board space, and the knocker uses its rival line on a KO.
  - Favourite hangouts: owning yours gives +1 rent, +1 payday and a 3-coin tip with a dance.
  - Hidden stats: jump, dash length, get-up speed, grab reach and turning.

**Tests:** perks (14), exit rules (6), landmarks (8) all pass. Brawl and Hot Battery ran with no errors. A full CPU game ran with no errors: Bug escaped in round 8 with 20 fans.

**Next:** a cosmetics shop for leftover coins. Roles, difficulty and mastery wait for Will.

## v2.1: skeletons stay together (Nov 30)

**Will:** "Make sure their arms and legs and body skeletons stay together."

**Found and fixed:**
1. **Menus, board and duel stages (no physics):** attack swings, dances, losing poses and flinches bent the body *after* the arms and legs had been placed that frame, so the limbs lagged by up to 1.4 toy-sizes (worst in the roll). Every body move now happens inside `toyTick` before the limbs are attached. Dances and losing poses are passed in as `dance` and `lose` instead of being applied afterwards.
2. **Minigames (ragdolls):** the physics joints always held (gap 0.001), but the *drawn* shoulders could be up to 0.7 toy-sizes from where the arms joined, for three reasons:
   - The shoulder joint points applied the body's tilt twice.
   - Squash and stretch moved the drawn shoulders but not the joints. The joints now follow the body's scale every frame.
   - The standing body was carried a step ahead by the velocity it uses to push junk, and it kept the spin from its last tumble. It's now pinned back onto the drawn body (position and rotation) after every physics step, and its spin is cleared when it gets up.

**Tests:**
- `tests/limbs.js` (new) checks every toy in every animation state: walk, idle routines, jump, punch, dash, hang, think, dance, lose, 10 attack swings, 6 emotes and hit flinches. All 12 toys measure a gap of 0.
- `tests/ragdoll.js` now also measures the drawn gap. In all 18 physics minigames the worst joint gap and the worst drawn gap are 0.001 or less.

## v2.2: more personality (Nov 30)
- Each toy has its own eyes: eyelid height, blink rate and pupil size. Sleepy lids pop open when surprised.
- Personal effects float around each toy: Battery's sparks, Earbud's music notes, Moth's dust, Crayon's wax flecks, Bug's crumbs, Seed's leaves, Coin's and Paperclip's glints, Doodle's pencil lines and Receipt's "$" marks. Charger has a plug light that shows its mood, and Remote has an IR light that flashes when it clicks.
- Every toy now has three idle routines, picked at random.
- Sleepy toys nod off with drifting Zs if left standing: Charger, Moth, Remote, Seed and Coin.
- Catchphrase speech bubbles with babble. On the board, waiting toys chat every 6–12 s, and rivals within 2 spaces jab at each other and answer. On the join screen, a toy says a line when you scroll to it and its win line when you lock in.
- Specials are voiced in each toy's babble.
- Tests: limbs (0 gap), perks, exit rules and ragdoll (0.001) all pass. A full CPU game ran with no errors: Remote escaped in round 7.

## Drawer Digest guide book, and v2.2 published (Nov 30)
- `drawer/GUIDEBOOK.html` is the interactive player's guide in the style of an old game magazine. It's built by `drawer/guidebook/build.py` from `guidebook/data.json` (pulled from the game by `guidebook/extract.js`), `CHARACTER-BIBLE.md`, `LORE-BIBLE.md` and the pictures in `guidebook/img/` (toy portraits come from `guidebook/portraits.js`). Sections:
  - Cover
  - How to play
  - Board atlas: a clickable map drawn from the game's real coordinates, with a guided tour of the route
  - Coins & fans
  - Events
  - Minigames, with a filter
  - The roster: a full profile per toy
  - Tale of the tape: a sortable comparison
  - Pro tips
  - The world
- **To rebuild after a game change:** run `node guidebook/extract.js guidebook/data.json`, then `python3 guidebook/build.py`.
- **Live links:**
  - Guide book: https://claude.ai/artifact/6984fhZ1vRsdEebgwj6KAn
  - Game (v2.2): https://claude.ai/artifact/Q6H3necSCWEKtAQQhmNdDb
  - Arcade: Drawerbound v2.2, plus a new "Drawer Digest" entry at `games/drawerbound/docs/guidebook.html`

## v2.3: movement tech, moods, stances, getting up, friends, victory party (Nov 30)
**Cards:** every toy gets movement tech that isn't simply better (a trade-off, not an upgrade). Mood swings during the game. Personal fight stances and getting-up styles. Friendship moves and a victory party. All of it is in `src/acting2.js`, and the per-toy details are in `CHARACTER-BIBLE.md`.
- **Movement tech** (`TECH`, `techTick`): Overcharge, Plug Brake, Channel Flip, On the Beat, Go Flat, Wax Skid, Curl Roll, Hunker Down, Glide, Plant Feet, Edge Roll, Pogo. Each one gives something and costs something. They use hold-dash or hold-jump where needed. The minigame intro shows each player's tech.
- **Moods** come from the board: cocky, nervous, sulky or beaming. They set posture, bounce and expression in every scene, show on the HUD, and add lines to the board chatter.
- **Fight stances** for all 12 toys, with new guard, high-guard, cord-back and shadow-box arm poses.
- **Getting up:** 12 get-up styles, with a line sometimes.
- **Friendships:** 6 friend pairs. They high-five when one gets back up nearby, and chat on the board.
- **Victory party:** everyone on the winner screen reacts in character with a speech bubble.
- The guide book data now includes tech, stances, get-up lines and friends (rebuilt locally, not published).
- **Tests:**
  - `tests/limbs.js` now also covers stances and the four moods: gap 0.
  - Ragdoll: 0.001. Perks and exit rules pass.
  - A full CPU game ran with no errors: Crayon escaped in round 8 with 22 fans, the most.
- Not published (saved to GitHub only, per the standing rule).

## v2.4: personal limbs (Nov 30)
- **Will:** "All their limbs need personalization."
- `LIMBSTYLE` in `src/toys.js` gives every toy its own arm and leg segments: rubber, cable, wire, pen line, wax with a paper band, paper strip, jointed insect, fuzzy, twig, copper or bent wire. Each toy also has its own hands (gloves, plug prongs, buttons, earbud tips, scribbles, rolled paper, pincers, paws, leaves, wire loops) and feet (sneakers, pads, blocks, tips, stubs, flat paper, claws, roots, hooks). The table is in `CHARACTER-BIBLE.md`.
- Hands now turn to follow the forearm, in both the animation and the physics drawing.
- Bug's middle pair of legs now scuttle with its walk.
- Tints still recolour the limbs while gloves, shoes and plugs keep their own colours.
- **Tests:** limbs (all states, gap 0) and ragdoll (Brawl, Mug, Hot Battery, 0.001) pass.

## v2.5 (in progress): clipping pass on the board
- `tests/clip.js` checks for toy surfaces inside solid scenery. `board` mode covers every toy on every space (alone and four together) and every hop, including shortcuts. `mini <ids>` mode covers minigames: toys inside cover or walls, and feet through the floor.
- **Fixed so far:**
  - Coin no longer edge-rolls on the board or mid-air.
  - Hops start from where the toy actually stands (they used to start from the tile centre, inside a hangout's prop).
  - Bottom-row hangouts (31, 47) put the prop on the right and the toys on the left, so no toy is pushed into the front wall.
  - Toys shrink a little when 3–4 share a space.
  - Every foot rests on its sole line.
  - Sock Lounge, Bookworm Nook and Glass Dish Diner got real props.
- **Board result now:** about 600 shallow spots, the deepest 0.21 (they were up to 0.56). Remaining: legs dipping about 0.1 into caps and hangout bases (the leg chain can sag below the tile top), and Battery when four share space 17. The minigame clipping run is still to do.
- **Clipping pass, finished:**
  - **Board:** 18 shallow touches left, all 0.13 or less, from 1,687 at the start.
    - Legs stop at the tile top, not the drawer floor.
    - Everyone stands in front of a hangout's prop.
    - Hangout props are scaled 0.86 and set back further.
    - Seed's leaf hands are smaller.
  - **Minigames:**
    - Toys keep their whole drawn width out of cover and walls (`vr` 34, against the bump radius `r` 24).
    - Swings, flips and lean-backs lift the body so nothing goes below the ground.
    - Drawer Quake toys ride the tray's tilt.
    - King of the Mug toys step up onto the rim visually; scoring is unchanged.
    - Dodgeball pushes toys back out of cover after its side limit.
    - Knocked-down physics bodies have a box the size of the real body.
  - **Left over:**
    - A brief dip into the floor during the first ~0.3 s of getting up in Sumo and Rush.
    - Shallow foot touches.
    - One unexplained joint spike (24) in Ruler Rush that didn't repeat in 3 reruns.

## v2.6: refining the minigames (no rule changes)
- **Controls:**
  - People get a 0.15 s input buffer for attack, grab and jump, so a press made slightly early still counts.
  - People steer 1.3× faster.
- **Hit impact:**
  - A short hit-stop that scales with the attack's power.
  - The victim squashes on contact.
  - Knockback is scaled by power (0.8 + 0.4 × pow).
- **Camera:**
  - The follow camera eases toward its target (lerp 0.12) instead of snapping.
  - At the finish, the camera moves close in on the winner while the game runs in brief slow motion.
- **CPU styles (CPUSTYLE in src/refine.js):** each toy has aggro, evade, special and tech values.
  - Battery, Crayon and Coin charge in.
  - Moth and Earbud back off when crowded, but only when they're more than 170 px from an edge, so they never retreat off it.
  - Remote loves its special.
  - Moth, Clip, Coin and Doodle use their movement tech in character.
- **Game reactions:**
  - Each game reports how close a toy is to its danger (edgeDist hooks in brawl, mug, joust, fan, sumo, quake and fence, plus the vacuum's pull and the fan's wind).
  - A toy in danger gasps and shouts its PANIC line.
  - A toy that climbs back to safety says its PHEW line.
- **Commentary:** when only two are left (free-for-all games), both say their LAST2 line.
- **Tests:**
  - tests/syntax.js checks that every built script parses.
  - All suites pass: limbs, perks, exit-rules, ragdoll (brawl, fan, sumo, quake, fence) and two full CPU games.

## v2.7: playable on a phone, upright or sideways
- **On-screen controller (src/touch.js):**
  - Shows on touch-screen devices, or anywhere with ?touch.
  - It's one more player device ("Touch screen"), so a phone joins like a controller by tapping A.
  - A floating stick (it appears where your thumb lands), plus A jump, B grab, X hit, Y dash, RB special, ❚❚ pause/start and ☺ emote.
  - Quick taps between frames still count, like keyboard taps.
  - The phone gives a light buzz on each press where vibration is supported.
- **Upright:**
  - The game sits full-width near the top and a handheld-style controller fills the space below.
  - Small text is drawn up to 1.4× bigger (fsz), because the whole game is drawn small.
  - txtFit shrinks a line back down where that would spill out (the join cards and the fans-to-go label).
- **Sideways:** the game fills the screen and the controls float, see-through, over the corners.
- **On phones:**
  - Rendering is capped at 1.5× pixel density to keep it smooth.
  - Pinch zoom, scrolling and the long-press menu are turned off.
- **Unchanged:** controllers and keyboards work as before; the touch device is off in tests and on desktops.
- **Tests:** tests/phone.js (emulated iPhone 13, upright and sideways).

## v2.8: falling off is clear (from Will's playtest: "the fall off the stage animations are not good, and it's unclear what falling off is")
- **The fall:**
  - The toy tumbles head over heels outward, away from the stage, and keeps moving out as it drops.
  - Before, it sank straight down at the edge and vanished.
  - This applies to every game you can fall out of (FALL_OFF_GAMES in src/refine.js).
- **The spot:**
  - Where the toy went over, a ring in its player's colour spreads out and a big bouncing arrow says "P2 OUT" (or "CPU OUT").
  - A dashed line follows the toy down.
  - A puff in the player's colour bursts at the edge.
- **The banner:** at the bottom of the screen, "P2 · Coin FELL OFF!" (or "IS OUT!" in games without an edge), then how many are still standing.
- **Before the fall:**
  - A toy close to an edge gets a flashing red warning ring, and a "!" when it's very close, so the edge reads as the danger.
  - Fidget, Soap, Stapler and Glue now report how close a toy is to the edge (edgeDist), so they get the warning and the in-character panic lines too.
- **Earlier fixes for "too easy to knock off" (for the record):** bigger levels, the hang-on-and-mash-to-climb ledge, and more differences between the toys' weight and grip.

## v2.9: party-game falls (Will: "stage deaths should look funny and be more fun, like party animals")
Card answers: all four exit styles, all four crowd reactions, the instant-replay box, ghost hecklers. Code in src/party.js.
- **Cartoon pause (0.55 s):** the toy hovers just past the edge, turns to the camera and holds up its own sign on a stick, e.g. Receipt "NO REFUNDS", Coin "WORTH IT", Moth "eep.".
- **The fall:**
  - Every toy gets a big pop up into the air, then a floppy ragdoll fall in its own style (the FALLSTYLE table: weight, flutter, spin and trail colours).
  - Battery fizzes with sparks and lands with a firework burst.
  - Moth and Seed float down slowly, fluttering.
  - Receipt drifts like paper.
  - Coin spins hard and lands with a ding.
  - Paperclip boings off the rim once.
  - Off the far edge, where the landing can't be seen, the toy blasts off into the sky and disappears with a twinkle.
- **Splat:**
  - Side and front falls land below the stage with a dust burst, a small shake and the toy's own landing sound.
  - The toy flops on the floor with dizzy stars, then poofs away.
- **Crowd (quick):**
  - The toy that did it taunts and says its line.
  - Friends sulk ("NOOO!").
  - Rivals cheer ("HA!").
  - Everyone else gasps.
  - CPUs within reach stop for half a second and turn to peek.
- **Instant replay:**
  - During minigames the 3D view is copied, small, into a one-second ring of frames.
  - A knock-out plays the moment before plus the launch in slow motion, in a box at the top right (REPLAY with a blinking dot and old-TV scanlines, zoomed on the toy that went out).
  - Off in tests unless ?replay.
- **Ghost hecklers:**
  - Out toys float back as little sheet ghosts with their face, near where they fell.
  - People can drift the ghost with the stick; A throws confetti at the nearest toy and B or X shouts BOO (it makes them gasp).
  - Both are harmless; CPU ghosts do it now and then.
- **Banner:** a compact card at the top left ("Coin FELL OFF! · 3 still standing"), so front landings aren't covered.
- **The camera** keeps a falling toy in the shot until it lands, in the games that use the follow camera.

## v2.10: getting vacuumed (Will: "it would be awesome if the vacuum sucked them up and it animated it")
- **Grabbed:** the toy sticks to the front of the nozzle and gets pulled in backwards, stretched long like a noodle, leaning and rattling, arms flailing.
- **SHLOOP:** it spins and squeezes into the nozzle with a rising slurp sound and a "SHLOOP!".
- **Gulp:**
  - The vacuum head bulges, there's a deep thump and a puff of dust, and the screen shakes.
  - A lump travels down the hose, swelling each ring as it passes, rattling like the toy inside: Coin clinks, Battery buzzes, Remote clicks, Earbud thumps.
- **Burp:** the vacuum says *BURP* and the toy comes back as a dusty ghost heckler.
- **Camera:**
  - The camera zooms in on each slurp and eases back out after.
  - The banner says "Crayon Stub GOT VACUUMED!".
  - The OUT ring and arrow are skipped here, because the vacuum moves on.
- **Rules unchanged:** rounds still end at the same moment; the show plays over the top.
- **Test:** the ragdoll test reports a drawn gap of 0.42 during the noodle stretch. That's the deliberate squash and stretch, and the joints stay at 0.001.

## v3.0: clobbering (minigame upgrade stage 1; see MINIGAME-PLAN.md)
- **Haymakers:**
  - Hold X to wind up: the toy leans back and twists, slows down, a ring in its player's colour fills up with rising ticks, and "FULL!" flashes at full power.
  - Let go to swing. A tap is still the normal jab.
  - A haymaker hits 1.4× to 3× as hard with more reach, launches the toy into the air, and shakes the screen.
  - A big one gets a brief slow-motion camera punch-in.
  - CPUs wind one up about 30% of the time they would have jabbed (more for the aggressive toys).
- **Knocked out:**
  - Being knocked dizzy twice within 7 s, a full-power haymaker, or any haymaker on a dizzy toy leaves the toy floppy for 3.2 s ("KNOCKED OUT!", circling stars, a "z", a wake-up bar).
  - A knocked-out toy can't wriggle free. It gets carried over the head and thrown.
  - CPUs go for knocked-out toys and carry them to the nearest edge.
- **Heavier hits:**
  - Every punch is 20% stronger.
  - Every hit leaves an impact ring on the floor, bigger for haymakers.

## v3.1: ledges and falls (minigame upgrade stage 2)
- **Hanging on:**
  - A toy that goes over an edge now grabs the real lip of the stage. It's placed just outside the edge, facing in, with hands on the lip and body below, instead of half inside the stage.
  - Ledges are now on in Spinning Fidget, Tape Roll Joust and Coaster Sumo too. On the fidget, a hanging toy spins with the arm it's holding.
  - A normal bump still lets you grab the edge. Throws, haymakers and knock-outs don't.
  - Climbing back up plays the toy's get-up move.
- **Ledge fights:**
  - Standing toys stomp fingers: the first punch on a hanging toy hurts ("MY FINGERS!", less time to hang on), the second sends it down.
  - A hanging toy can grab an ankle (X or B) when someone stands right above it. It pulls them over the edge and climbs up past them.
  - CPUs try this now and then.
- **Teetering:** right at an edge, toys pinwheel their arms and look scared.
- **Real falls:**
  - A falling toy now drops with real gravity and lands on whatever is really underneath (found by casting a ray down).
  - It bounces off rims, props and the floor up to twice on the way, with a thunk, dust and a tumble. Paperclip is springy.
  - Before, it stopped at a fixed height, so some toys hung in mid-air and others sank under the floor.
  - Most stages have a drop of about 4.
  - Coaster Sumo's coaster now stands on a tall jam jar so its falls are as long as the others'.
- **Camera:** it follows a falling toy for its first 1.6 of drop, then lets it go.
- **Clipping fix:** a floppy toy whose physics body ended up under its own floor (after climbing back from a ledge) used to stay trapped there. It's now put back on top.
- **Left over:** some toys' get-up moves still dip into the stage for a moment (Soap, Coaster Sumo, Fidget). Lifting only the physics body separated it from the limbs (drawn gap 0.47), so that fix was undone.
- **Tests:** tests/ledge-fight.js (ankle pull and finger stomp). The clipping test now also checks hanging toys.

## v3.2: pickups and party gags (minigame upgrade stage 3; src/pickups.js)
- **Where:** in the fighting and ring-out games (Brawl, Mug, Joust, Fan, Coaster Sumo, Quake, Fencing, Soap, Stapler, Glue).
  - An item drops in about every 6 to 9 s (at most 3 on the stage), away from edges and toys, with a sparkle and a chime.
  - Walk over it to take it.
  - CPUs go for nearby items too, though not all of them, all the time.
- **Silly weapons** (they replace your punch until they break, with their own sound and words):
  - Squeaky Hammer: heavy, SQUEAK!, 4 swings.
  - Pool Noodle: long, wide, FWUMP!, 6 swings.
  - Fly Swatter: quick, dizzying, SWAT!, 8 swings.
  - Drawer Brawl keeps its own pen, ruler and eraser and only gets the power-ups and gags.
- **Body power-ups** (7 s, with a glowing ring and a countdown):
  - GIANT: bigger, heavier, hits harder, slower.
  - TINY: small, fast, easy to knock flying.
  - IRON: almost can't be pushed.
  - SPRING: jumps 1.7× as high.
  - The toy grows and shrinks smoothly.
- **Party gags:**
  - Slippy Puddle: three puddles splash out around you; anyone running through slides and spins ("WHOOPS!").
  - Whoopee Cushion: left behind you; whoever steps on it gets PFFFT-launched while everyone laughs.
  - Confetti Cannon: a burst that pushes everyone near you back ("SURPRISE!") and fills the screen with confetti for a moment.
- **Known:** a giant toy's physics body keeps its normal size, so the drawn gap can reach 0.12 while it's giant.

## v3.3: the show around each minigame (minigame upgrade stage 4; src/show.js)
- **Drop-in entrances:** during the 3-2-1 countdown the toys drop into the arena one at a time with a thump, a dust puff, a cheer or taunt, and their name.
- **Photo finish:**
  - The moment a game ends, the final frame is captured with a camera shutter and a white flash.
  - It slides in as a taped-on polaroid ("PHOTO FINISH · Coin wins!") under a big FINISH!.
- **Last-place gag (friendly):**
  - If last place is still standing, a paper cup drops onto its head (BONK) and it sulks.
  - If it's a ghost, it gets a "TRY AGAIN!" sticky note.
- **Highlight reel:**
  - Every knock-off replay is also kept as a small clip (the last 3 per game).
  - After the photo they play one after another in a HIGHLIGHTS box, like an old tape.
- **Finish length:** it now lasts 2.6 s plus the reel, and A skips. The live replay box hides once the photo is up.
- **Camera:** every game except Ruler Rush (which has its own race camera) already uses the follow camera. It keeps everyone on screen and moves and zooms with the action.

## v3.4: CPU goofs and minigame audio (minigame upgrade stages 5 and 6; src/audio2.js)
- **CPU goofs:** about every 10 to 20 s each CPU messes up once, in a way that fits the moment:
  - Showing off at an edge: it taunts the crowd ("WATCH THIS!") and almost half the time slips toward the edge ("UH OH.").
  - Tripping while running: it face-plants ("OOF!").
  - Whiffing: it spins around punching nothing ("WHIFF!").
  - Wasting its special: "WRONG BUTTON!".
  - The crowd laughs at each one.
- **Music:**
  - Five minigame themes instead of one: ring-out (bouncy), brawl (punchy, minor), survive (tense), race (fast), duel (sparse, standoff).
  - In the final ten seconds the band speeds up 20%, a big red FINAL 10! flashes, and the timer blinks red.
- **Announcer:**
  - A synth voice (the browser's speech voice where there is one, plus a two-note blip) calls "Ready?", "Go!", ring-outs and knockouts ("Ring out!", "Overboard!", "Knockout!"), "Final ten!" and "Finish!".
  - It's throttled so it doesn't talk over itself, and it's silent when the music is muted (M).
- **Crowd:** a tiny synth audience. It goes "ooh" when someone grabs a ledge or a big haymaker lands, cheers knock-outs, and laughs at goofs and whoopee cushions.
- **Meatier hits:** every hit gets a low thump under it, bigger for harder hits.

## v3.5: minigame graphics (minigame upgrade stage 7; src/dress.js)
- **Arena dressing:**
  - About 34 bits of drawer junk are scattered on the floor around each arena: pencils, crumbs, sticky notes, paperclips, bottle caps, tape rolls, coins, rubber bands.
  - They go only on the floor below, never on the stage, and falling toys can bounce off them.
- **Lighting and mood:**
  - Every arena gets a warm desk-lamp glow off to one side that flickers gently.
  - In the final ten seconds a red light pulses over the arena.
- **Effects:**
  - Running toys kick up little dust puffs (more when faster).
  - Dashing or flying toys get white speed lines behind them.
- **Tidier tags:**
  - Player tags are now coloured pills with a pointer ("P1").
  - CPUs get a smaller, quieter "CPU" pill.

## v3.6: game by game (minigame upgrade stage 8; src/pergame.js)
- **Clear goals:** for the first 3.5 s every game shows its goal in one big line, low on the screen so it never covers a scoreboard ("HOLD THE TOP OF THE MUG!", "SURVIVE THE SNAP!", "PASS THE BATTERY!").
- **A twist on some rounds** (about half the time, in 12 of the games), shown under the goal:
  - SLIPPERY FLOOR: grip ×0.35.
  - EXTRA BOUNCY: knockback ×1.35.
  - ITEM RAIN: pickups every 2 to 3 s, up to 6 at a time.
  - EVERYONE TINY: smaller, a bit faster.
  - HEAVYWEIGHTS: knockback ×0.7.
- **Ruler sweep** (Drawer Brawl, Tape Roll Joust, Coaster Sumo, Pencil Fencing):
  - Every 10 to 15 s, "RULER SWEEP!" is announced.
  - A flashing dashed line with arrows shows where it starts and which way it goes.
  - Then a giant ruler sweeps across at chest height and shoves everyone it passes ("SWEPT!").
- **Per-game reactions:** toys shiver in the Desk Fan's wind and tug side to side when their feet are stuck in Glue Trap. Dizzy toys already wobble.
- **Still to do:** see MINIGAME-PLAN.md.

## v3.7: bodies that hold together through every animation
Will: "Make sure their bodies can handle the unique animations and don't get disjointed", then "what if limbs could have some stretch".
- **Rubbery limbs:**
  - In the minigames, the physics still swings each elbow, knee, hand and foot.
  - Each drawn arm or leg segment now stretches between them, always starting exactly at its shoulder or hip on the body as drawn.
  - So a limb can stretch a little in a fast move, but can never visibly come apart (stretchSeg in ragdoll.js).
- **No over-stretching:** if a standing toy's limb gets dragged past 1.45× its length (Bug flipping over, a spin, a size change), it snaps back to its animated pose (reposeLimb). Knocked-out, floppy toys keep their physics.
- **Size changes:**
  - GIANT, TINY and the Everyone Tiny twist used to leave the physics skeleton at the old size.
  - Once the toy settles at its new size, its skeleton is taken apart and rebuilt at that size (ragDrop).
- **Vacuum noodle stretch:** it now stretches the body itself, which the shoulder and hip joints already follow, instead of stretching the whole toy unevenly.
- **New test tests/stress.js:**
  - Forces 17 states onto all 12 toys with physics running: walk, haymaker wind-up, shiver, struggle, teeter, dizzy, hanging pose, knocked out, carried overhead, GIANT, TINY, get-up, taunt, dance, vacuum stretch, ledge hang, drop-in.
  - It measures the drawn chain: shoulder → upper limb → lower limb → hand.
  - Result: all 12 toys under 0.04 in every state (worst 0.038, Receipt as GIANT), and limbs stretch at most about 1.5×.
- **tests/ragdoll.js** now also measures the drawn chain. It reads 0 in Coaster Sumo, Desk Fan Gale and Stapler Sumo.
- **Testing aid:** `?mini=<game>&cast=coin,moth,...` picks which toys play in practice mode.

## v3.8: from Will's playtest (join screen, Coin's roll, full screen)
- **Join screen:**
  - The toys were hard to see behind the tinted panel and the text.
  - Each slot now has a clear window in the middle with the toy shown bigger.
  - The four stats sit in two compact rows on a small dark backing at the top.
  - The name, X attack, RB special and board perk sit on a backing underneath.
  - The speech bubble moved above the toy's head.
- **Coin rolls like a coin (coinRoll in acting.js):**
  - Before, he flipped 90° in a single frame whenever his speed crossed a line, and back the moment it dipped, so steering made him jerk around.
  - Now he eases up onto his edge after a short run-up and rolls along, spinning with the distance he travels, with his arms and legs tucked into his body.
  - Small slow-downs and turns don't knock him out of it.
  - When he stops, he finishes the turn he's on so he ends upright, then pops out: a hop, arms flung out wide, a squash as he lands.
  - Anything that needs his hands (punch, grab, carrying, being held, hit or knocked about) pops him out straight away.
  - The tucked limbs shrink toward the shoulder, so the drawn chain stays connected the whole way (tuckLimbs).
  - Tested with a wobbly human-style circle: he rolled in once and out once, with no flicker.
- **Full screen, no black bars:**
  - The 3D scene now fills the whole window at any shape. A wider or taller window shows more of the room around the same view.
  - The on-screen info stays in the middle 1280×720.
  - Name tags, labels and touch targets line up at any size (toScreen and worldAt use the full window).
  - Replays and the photo finish still capture the middle 16:9.
  - An upright phone keeps its game-on-top, controller-below layout.
- **Tests:** tests/limbs.js understands tucked limbs.

## v3.9: from Will's second playtest (announcer, Coin's wobble, attacks you can see)
- **The announcer is gone.** announce() is now a no-op: no voice and no blip. The crowd, music and FINAL 10 alarm stay.
- **Coin's roll is steady:**
  - He used to spin around his feet, which swung the whole disc around.
  - Walking bobs, leans and stance tilts also stacked on top, and the floor lift kept pushing his square bounding box up and down as it turned.
  - Now he spins around the centre of his disc, with the bottom of the disc on the floor, and everything else fades out while he rolls (coinRollFinal).
  - Measured: the disc centre held exactly the same height (0.767) through the whole roll.
- **Whole-body attacks:**
  - With rubbery limbs, arm punches were hard to see, so every toy's X attack is now a big body move (ATK_POSE in traits.js; see the table in CHARACTER-BIBLE.md).
  - Crayon pokes with his tip, Receipt spins for a paper cut, Coin flips onto them, Battery body-checks with a crackle.
  - The hit lands early in each move and the follow-through is big.
  - Haymakers use the toy's own move too, just harder.
  - Arms only go into a punch pose when swinging a picked-up weapon.
- **Battery's zap no longer freezes anyone.** It hits like a normal punch.
- **Tests:** the limb test covers the 12 new attacks (all attached). The body stress test is clean (worst 0.019). The ragdoll test reads 0 in Brawl, Coaster Sumo and Fencing.

## v4.0: real physics bodies (Drawer Brawl first)
Will's playtest: edges unclear; toys felt like they did nothing and didn't respond to presses; stiff, not floppy; hits made toys teleport; collisions weren't fun.
Card answers: real physics bodies; tall platforms, bright edge trim, rails in spots; instant attacker motion, big hit confirm, momentum movement, bump fights; unique movement and unique grab and throw per toy (next).
- **Physics bodies (src/physrun.js):**
  - In Drawer Brawl every toy is now a real physics body: a ball weighted by its Weight stat (heavy toys win collisions).
  - You steer it with forces: it speeds up over a moment, skids to a stop, drifts in turns, and has almost no control in the air.
  - Hits, throws, jumps and bumps launch it on real arcs, and it bounces off the walls, the props and other toys.
  - The game rules still use u.x / u.y. Each frame the body's position is read in. Anything the rules move by hand (holds, ledges, respawns) is written back into the body.
  - Held, hanging and out toys are parked.
- **No more teleporting:** in a 2-minute test the fastest any toy moved fell from 75 to 17 units/s. The old 75 came from position jumps; now even the hardest hits travel on a believable path.
- **Bump fights:**
  - Running into each other is a real bouncy collision.
  - A hard one (over 7 units/s) knocks the lighter toy over ("BONK!") and makes it drop whatever it's holding.
- **You always see your press:** the attacker lurches forward the moment you press X, with a dust kick, hit or miss. Haymakers lurch further.
- **Hit confirm:**
  - The hit-stop is about twice as long.
  - A white flash bursts on the toy that got hit, and it folds floppy for a moment (a short hit-stun).
- **Momentum lean:** every toy's body tips with how it's speeding up, braking and turning.
- **Looser limbs:** standing muscles are softer (60, was 90), so arms and legs swing and flop more.
- **Drawer Brawl arena:**
  - The drawer now sits high in a tall cabinet with the floor far below.
  - A bright glowing trim runs along the open front edge.
  - Two red rails guard parts of the front, leaving open gaps in the middle and at the ends.
  - The camera is pulled back so the front edge is always in view.
- **Fight rate:** 0.29 landed hits per game-second, against 0.20 before.
- **Tests:** physics now keeps up when tests run the game faster.
- **Next:** roll the physics bodies out to the other fighting and ring-out games (each needs its stage as colliders), then unique movement and unique grab and throw per toy.

## v4.1: how to play every game, a slimmer board HUD, cameo toys on the board
- **How to play, every game (howToPlay in screens.js):**
  - Before every game, after the join screen, three pages explain the game.
  - Each page has to be confirmed by every person playing (A), so the rules are confirmed three times before the start.
  - Each person's box turns green with "GOT IT", and nothing counts in the first second, so a held button can't skip it.
  - Page 1, HOW TO WIN: collect N fans; get on the way-out path (a gate: the Crack, the Gate or the Ash Chute, or pay 20 coins to Call the Hand); reach WAY OUT first; overtime after the last turn.
  - Page 2, YOUR TURN: move cards, coin and fan spaces, hangouts, duels, crew and tricks.
  - Page 3, EVERY ROUND: minigame payouts, fight controls, edges, and the goal once more.
- **Slimmer board HUD** (Will: the UI got in the way of the board):
  - The player cards are shorter (62 tall, was 88) and see-through when it isn't that player's turn.
  - The round, whose turn and the win goal are on one slim line at the bottom-left ("Round 3/10 · P1 Coin's turn · WIN: 20♥ then a gate").
  - The message bar is slimmer and only shows when there's something to say.
- **Cameos (cameos.js):**
  - Three toys who aren't playing this game wander the drawer floor.
  - They find clear spots by looking straight down, so they never walk into props, the path or the way out.
  - They stop to idle, turn to watch whoever is moving, wave or cheer when a player lands near them ("GO COIN!"), and now and then say a catchphrase in a speech bubble.
- **Tests:** perks, exit rules and board clipping all pass (no clipping).

## v4.2: accounts, records ("the Toy Box"), and what leftovers are for
- **Leftovers:**
  - At the end of a game, each person's leftover coins go into their account's bank, saved for the toy shop (outfits and cosmetics, coming later).
  - Their fans become fame, plus 10 for the winner. Fame levels the account up (level = 1 + √(fame/12)).
  - The win screen shows each account's "+coins banked · +fame" and LEVEL UP.
  - The how-to-play guide explains it ("Leftovers are kept").
- **Accounts (src/profiles.js):**
  - Four couch accounts are saved in this browser.
  - After pressing A to join, each player picks account 1-4 (one each), then their toy as before.
  - Y renames the account with an on-screen keyboard: stick to move, A types, B deletes, START or OK to finish.
  - The player slot shows the account name with the controller.
- **Records, "the Toy Box"** (Y on the title screen; stick ◀ ▶ for pages, ▲ ▼ for player, Y renames, B goes back):
  - OVERVIEW: level and fame bar, games, wins and win %, average place, placements, win streak and best streak, coins in the bank, favourite toy, most-played and best minigame, and a playstyle read ("PLAYS LIKE: THE BRAWLER / HEAVY HITTER / THROWER / BOUNCER / SURVIVOR / GAMBLER / LANDLORD").
  - HISTORY: the last 15 games (date, toy, place, fans, coins, turns).
  - MINIGAMES: every minigame played, won and average place.
  - PLAYSTYLE: hits, haymakers, grabs, throws, knock-offs, falls, knock-outs given and taken, ledge climbs, ankle pulls, pickups (totals and per game).
  - BOARD & BETS: side bets placed, won and lost, net coins from betting, duels won and lost, hangouts bought, rent earned and paid, Called the Hand, gates, coins and fans earned.
- **Recording:** every count is made where it happens (board.js, minis.js, clobber.js, pickups.js), and only for seats with an account. Nothing is saved in tests.

## v4.3: physics in the other games, and every toy moves, grabs and hits its own way
- **Physics bodies in 11 more games:** Spinning Fidget, Soap Bar Slide, Stapler Sumo, Glue Trap, King of the Mug, Desk Fan Gale, Coaster Sumo, Drawer Quake, Pencil Fencing, Vacuum Cleaner, Junk Avalanche.
  - Each toy gets its own invisible floor plate. It sits under the toy at the game's own stage height (tilting soap, the mug step, the quake tray) while the toy is over the stage, and drops away past an edge, so it really falls.
  - The plates are placed before the countdown so nobody falls through early.
  - Not yet: Tape Roll Joust (ride-on rolls), Shelf Climb (stepped shelves), Ruler Rush, Rubber Band Slingshot, the dodgeball game and the reflex duels keep their own movement.
- **Grab and throw per toy** (GRABSTYLE in styles.js; table in CHARACTER-BIBLE.md):
  - Reach, where the victim is held, how long they can't wriggle, how hard they are to escape, throw distance and arc, and a throw effect.
  - Examples: Charger lassos from twice as far and reels them in, Bug carries on its back and bucks them high, Paperclip clips on (hard to escape), Receipt wraps them up, Coin flips them sky-high.
  - CPUs now grab nearby rivals now and then and throw toward the nearest edge.
- **Jump attacks per toy:**
  - dive: a flying kick (Crayon's Tip Spear is the strongest).
  - pound: drives straight down, with a shockwave that knocks everyone within reach away (Coin, Bug, Earbud, Paperclip; Paperclip bounces back up).
  - spin: spins in the air, hitting everyone around (Receipt, Doodle, Moth; Moth's dust makes people dizzy).
- **Hit reactions per toy:** launch, spin, push, pull (Charger yanks you in), trip, jolt (Battery: sparks, no freeze), float, stagger.
- **Movement:**
  - Battery: Charge Sprint (hold dash to charge, let go to blast off).
  - Coin: Edge Roll rams anyone it rolls into ("COIN RAM!").
  - Bug: Scuttle (fast after a slow start, slips out of grabs half the time).
  - Moth: Glide now works with physics bodies.
- **Tests:**
  - A forced test ran every toy's jump attack, grab and throw with no errors.
  - All 11 games finish rounds (at 3× test speed: Fidget 17 s, Coaster Sumo 24 s, Stapler goes the full 45).
  - Joints hold, limbs stay attached, perks pass.

## v4.4: glowing edges on every stage
- Every fall-off stage now has a glowing yellow trim along its real edge: Spinning Fidget, Soap, Stapler Sumo, Glue Trap, King of the Mug (the saucer edge), Desk Fan Gale, Coaster Sumo, Drawer Quake, Pencil Fencing, Tape Roll Joust. Drawer Brawl already had its own trim and rails.
- **How the edge is found:** from the middle, it steps out in 64 directions to where the game's edge distance reaches zero. Where a wall is in the way the line simply breaks.
- **Height:** it sits on the stage's real surface, found by looking straight down.
- **Moving stages:** the Fidget spins, Soap tilts and dissolves, Coaster Sumo shrinks and Drawer Quake tilts. These redraw the trim 4 times a second so it follows the edge.
- **Pulse:** it pulses gently, and faster and brighter in the final ten seconds.

## v4.5: records checked in a real game; moves on the minigame intro
- **tests/records.js:** plays a short CPU board game where every seat has an account (?recall, tests only), then prints what was recorded. In a 3-turn game it recorded:
  - placements and the win, coins banked and fame, level 2 for the winner
  - 3 minigames each
  - hits, grabs, throws, knock-offs, falls, ledge climbs and pickups
  - hangouts bought, side bets with net coins, coins and fans earned
  - the history entry (toy, place, fans, coins, turns)
- **Minigame intro:** in grab games each player's card now also shows their jump attack and grab ("A+X Heads Down · B Coin Flip Toss"), under their special and movement trick.

## v4.6: Shelf Climb gets physics bodies
- Shelf Climb joins the physics games (13 now). Each toy's floor plate follows its shelf height, so:
  - jumping up lands on the higher shelf (tested: jumped 83 px and landed on the 62 shelf)
  - walking off a shelf drops down for real
  - the game's own blocking still stops you walking into a taller shelf without jumping
- Still on their own movement: Tape Roll Joust (ride-on rolls), Ruler Rush (race), Rubber Band Slingshot (flinging), the dodgeball game, Cap Crusher and the reflex duels.

## v4.7: a picture of how to win on every minigame intro
- **The picture:** each minigame intro now has a small looping picture in its top-left corner showing the goal at a glance (goalPic in pergame.js):
  - ring-outs, brawls, sumo and hang-on: someone gets shoved off the stage ("OUT!")
  - survive: dodging falling junk
  - races: running to a checkered flag
  - swing: hit it farthest
  - duels: 1 on 1, best of 3
  - team sport: a ball thrown between two teams
- **Fixes:** long minigame names shrink to fit beside the picture, and the five-button control rows now fit inside the panel (Move used to start off its left edge).

## v4.8: the Drawer Digest guidebook brought up to date
- **Data:** guidebook/extract.js now also pulls GRABSTYLE, AIRATK and REACT from the game, and data.json was refreshed from the current build (21 minigames, 48 spaces).
- **Toy pages:** each toy's page now lists Grab & throw (name, reach, throw power, lock and escape), Jump attack (name and kind) and what its hit does.
- **How to play:**
  - The controls say X can be held for a haymaker and that A then X is the toy's own jump attack.
  - Every toy grabs its own way.
  - Two new paragraphs: Accounts (pick 1-4, Y renames, the Toy Box) and Leftovers (bank and fame).
- **Rebuilt:** GUIDEBOOK.html (940 KB). It isn't in the arcade until the next push.

## v4.9: signature hazards for King of the Mug and Shelf Climb
- **King of the Mug, STEAM** (every 7 to 11 s): the mug top flashes red and hisses with wisps of steam for 1.3 s. Then a burst blasts whoever is on top up and outward ("TOO HOT!"), so being king is never safe for long.
- **Shelf Climb, PENCIL** (every 8 to 12 s):
  - "PENCIL!" and a flashing arrow show which shelf and which way.
  - A big yellow pencil then rolls across that shelf.
  - Anyone on that shelf in its path is bowled toward the front, the drop side ("BOWLED!", "STRIKE!").
- **Shared code:** both are switched on with g.hz in each game's setup (hazardTick and hazardDraw in pergame.js).
- **Arenas without a signature hazard:** none left among the fighting games. Drawer Brawl, Tape Roll Joust, Coaster Sumo and Pencil Fencing have the ruler sweep; the rest had their own already.

## v4.11: arms that visibly grab, hits that land

Will: "The arms really need to visibly grab and hits need to look good like party animals."

- **Hands go to the target.** While a toy holds someone, both hands reach onto the victim's body. On a punch, the striking hand (left and right alternate) reaches the victim. On a grab press, both arms shoot forward. The arm is drawn from the aimed pose and stretched like rubber to reach. When the grab or hit ends, it hands back to physics from wherever the arm is.
- **Held close.** Grab hold distances were cut roughly in half, so victims are held chest to chest instead of floating out front. Overhead carries (a knocked-out toy, Moth's hug) put the hands under the victim.
- **Comic impact stars.** Every hit pops a star burst in the attacker's colour, sized by the hit's power.
- **Safety.** A reaching arm stretches at most 3.2× and never comes apart. The stress test now shows no breaks for all 12 toys, max stretch 3.2× (it was 8× with a Moth break). limbs.js and ragdoll.js pass.
- **Measured.** Hands land about 0.5 units from the held body. Strikes land within 0.3–0.8 when the target is in range.
- **Follow-up fixes.**
  - Punches aim at the middle of the target's body, worked out from its height.
  - A punching arm can reach 3.6× its length, and only for that moment.
  - If the target is just out of reach, the attacker takes a small step in so the fist lands. A bigger step tore the Stapler ragdoll's joints apart in the ragdoll test, so it was kept small.
  - A toy carrying someone gets up off the floor right away.
  - A carried toy never bump-fights its own carrier.

## v4.10: physics bodies in Ruler Rush, Dodgeball and Hot Battery
- Ruler Rush, Dust Bunny Dodgeball and Hot Battery now use physics bodies too: momentum, real bumps, arcs. 16 minigames in all.
- **Round lengths:** they still finish normally (at 3× test speed: Rush 25 s, Hot Battery 20 s). Dodgeball varied between 7 and 25 s in both the old and new builds.
- **Kept on their own movement on purpose:**
  - Tape Roll Joust: you ride a rolling tape roll; the roll's own speed and crash rules are the game.
  - Rubber Band Slingshot: you fling yourself between islands.
  - Cap Crusher: batting, no running.
  - Quick Draw and Hair Tie Tug: reflex and mashing duels, no running.

## v4.12: physics everywhere, giant swings, bigger arenas, the ending show and the toy shop

Will: "Keep developing the game." Picked: physics for the rest, bigger arenas for 4, a balance pass, better throws, an ending show, cosmetics.

- **Physics for the last holdouts:**
  - Tape Roll Joust: the rolls are physics bodies now. They slide (low grip), crash into each other, and a hard enough crash unseats the rider.
  - Rubber Band Slingshot: the fling is a real launch, calibrated so it lands where the aim arc says. Smashing into someone shoves their body.
  - Cap Crusher: a hit cap is a spinning physics disc that slides down its lane. The distance is where it actually stops.
  - Quick Draw and Hair Tie Tug: the loser goes floppy and tumbles.
  - Fixed: minigame music never started (the line was swallowed by a comment).
- **Better throws:**
  - Hold B to spin a grabbed toy round (a giant swing), let go to throw. The longer the wind-up, the harder the throw, up to almost double.
  - Hold it too long and you get dizzy and let go anyway.
  - A thrown toy bowls over anyone it hits ("BOWLED OVER!", two or more is a "STRIKE!") and bounces off walls ("BOING!").
  - CPUs wind up too.
- **Bigger arenas for 4:** Stapler, Soap, Glue, Mug, Fan, Sumo and Quake are 15% bigger with 3 or 4 players, and the camera pulls back to match.
- **Bookshelf Scramble:** deeper shelves, a gentler pencil, and CPUs that know where the edges are. Rounds last 15 to 30 seconds instead of ending almost at once.
- **CPUs and edges:** in every physics game, CPUs stop steering outward when they're near an edge and lean back in.
- **Balance pass (CPU games, about 40 rounds per toy):**
  - Paperclip (49% wins) and Seed (47%) were well ahead of the field (24 to 38%).
  - Seed's ROOT cooldown goes from 8s to 11s, and its plant shrugs off less knockback.
  - Paperclip's pogo bounces drop from 3 to 2, and its grab escape is slower.
- **The ending show** (finale.js): before the results screen,
  1. The escape: the drawer slides open, light pours in, and the winner springs up and out onto the desk with confetti while the others cheer or sulk.
  2. The awards: up to four cards with the number that earned each one. Candidates are Minigame Champ, Knockout King, Heavy Hitter, Toy Tosser, Landlord, High Roller, Duel Master, Coin Hoarder and Most Loved. Ties don't count, and no one gets more than two.
  3. The best bits: the best knock-offs of the whole game, replayed.
  - A skips each part.
- **The toy shop** (shop.js): press X on the title screen.
  - Leftover coins banked by each account now buy cosmetics. Bought items stay with that account.
  - New hats: Cowboy, Pirate, Propeller cap (it spins), Viking helmet, Wizard hat, Halo (it floats).
  - Outfits, a new slot: Scarf (free), Bow tie, Backpack, Hero cape (it flaps, more when running). Each outfit is fitted to the toy's own shape.
  - Paints: Ruby, Midnight, Chrome (metallic).
  - Prices run from 30 to 120 coins.
  - On the character screen, up/down picks a hat, Y a colour and X an outfit, from the free ones plus what that account owns.
  - CPUs wear anything, as a shop window.
- **Test hooks:** `?shop=200` opens the shop with 200 coins in account 1. `?test&findemo` jumps straight to the ending show. `?toys&looks=N` shows the cast in hats and outfits.

## v4.13: arena combat, party-brawler style

Will: "Keep working on the in arena combat." Picked: dodge roll; hits that feel "more like party animals, research that game"; CPU personalities and grudges; a dizzy meter; fight stats on the results.

**Research.** The guide pages themselves were blocked from the build machine, so this draws on search snippets and on how that genre plays. Party brawlers feel the way they do because of:
- heavy, wobbly hits, and a flying dropkick;
- a headbutt that can knock you out too;
- a stamina bar that limits rolling, carrying and climbing;
- knock-outs that leave you open to being carried off;
- mashing to recover.

Drawerbound already had the dropkick (A then X), the haymaker, carrying and throwing knocked-out toys, and the three-hits-and-dizzy count. This update adds the rest, in combat.js, for every game with grab:

- **Hit-stop:** the game freezes for a few hundredths of a second when a hit lands. Bigger hits freeze longer: a jab about 0.06s, haymakers, dropkicks and headbutts up to 0.14s.
- **Stumbles:** a toy that gets hit staggers back a step and can barely steer for a moment.
- **Stamina:**
  - Shown as a ring at the toy's feet, only when it isn't full.
  - A roll costs 22.
  - Charging a haymaker, carrying someone, and giant swings drain it. So does getting hit.
  - It refills after half a second of rest, but not while you're carrying.
  - Below 22 you can't roll ("TOO TIRED!"). At zero, a haymaker fizzles, a giant swing lets go, and you drop whoever you're carrying ("TOO HEAVY!").
- **Dodge roll:** Y is now a quick tumble-flip. For 0.22s punches, kicks, thrown toys and grabs pass straight through you ("DODGED!"), and whoever whiffed stumbles.
- **Headbutt:** press X while carrying someone. It adds 1.6 dizziness to them and makes it harder for them to wriggle free. It adds 0.7 to you, and 12% of the time you see stars too ("OUCH, MY HEAD!").
- **Dizzy meter:** three pips over a toy fill as it's hit. They drain slowly after 1.4s without a hit; before, they reset all at once after 2.5s. When all three fill the toy goes DIZZY, with stars circling its head. A second dizzy soon after knocks it out, as before.
- **Knocked out:** mash any button to wake up sooner. People see "MASH!" over their toy; CPUs mash too.
- **CPU personalities (FIGHTSTYLE):** each toy has its own appetite for rolling, haymakers, grabs, giant swings, dropkicks and headbutts, and a distance it likes to keep.
  - Battery rushes in, and Coin gambles on haymakers.
  - Earbud counter-punches (rolls a lot, then hits hard). Moth kites from range and dropkicks.
  - Seed turtles and headbutts. Paperclip and Charger grapple.
  - CPUs roll sideways out of a haymaker wind-up, an incoming punch or kick, or a giant swing, away from the edge.
- **Grudges:** a CPU that gets hit goes after whoever did it for a few seconds ("YOU!", "OH, IT'S ON!"). How long depends on the toy, from 3s for Moth to 9s for Seed. It won't chase them off an edge.
- **Fight stats:** the finish screen of every fighting minigame shows up to four untied leaders: most hits, knockouts, throws, ring-outs, dodges and headbutts.
- **Control hints:** each fighting game's hints now read "Y Dodge roll" and "X Punch (in air: dropkick · carrying: headbutt)". The rules and pause help mention mashing awake and the dizzy pips.

## v4.14: physics the Party Animals way

Will: "Research its physics via articles." The articles themselves are blocked from the build machine, so this research comes from search excerpts.

**What the sources say:**
- **Own engine, physics-driven characters:** Recreate Games built its own physics engine. Their Dev Log 03 says they use "full dynamics-driven animations instead of traditional state machines". That broke normal event-triggered audio, so they built a physics-based sound system.
- **Computed punches:** in a Goomba Stomp interview the developer said "the effect of a simple punch will vary based on your position, your enemy's position, speed, stamina, and where you land the punch."
- **Heavy punch:** from the developers on X, "a heavy punch costs a lot more energy than a regular punch… also slower", but it knocks out or launches.
- **The feel:** reviewers describe "a giant stuffed animal, arms and head flopping", flopping even while running.
- **How the genre does it** (community breakdowns of Gang Beasts and Human: Fall Flat, not confirmed for Party Animals): a hip spring, an upright PD torque (a spring-and-damper force), and legs that only step for the look.
- **Watch out:** GamesRadar warns the physics can slide into "missed connections and grimace-inducing randomness". So the hit areas and aim assist stay as they are; physics changes how hard a hit lands, not whether it lands.

**What Will picked, and what changed:**
- **Running punches hit harder:**
  - Knockback scales with how fast you're moving into the target, dashing included. The bonus starts above 120 px/s and maxes out at 280 px/s, for up to ×1.6 knockback and +0.6 dizziness.
  - A "RUNNING PUNCH!" callout shows when it's a big one.
- **Hits from behind and the side:**
  - From behind (the target facing away): ×1.35 knockback and +0.6 dizziness, with a "FROM BEHIND!" or "SNEAK ATTACK!" callout.
  - From the side: ×1.12 and +0.25.
  - Sneak attacks are now one of the fight stats.
- **The haymaker costs energy:** releasing one costs 12 to 35 stamina, depending on charge. Charging drains less than before (14/s instead of 26/s), so a whiffed full haymaker still leaves you tired.
- **Wobblier bodies:**
  - The body's balance spring is softer and bouncier (stiffness 90 → 62, damping 8 → 5.2).
  - Speeding up, braking and turning push on the spring itself, so the toy overshoots and wobbles back like a stuffed toy, instead of only leaning.
  - Hits flop the body a third further.
  - Steering and movement are unchanged; only the look is wobblier.
- **Physics-based sounds:** impacts make the sound, and how hard things meet sets how loud, deep and long it is.
  - Toy-on-toy bumps are a soft squishy thud.
  - Landings from a jump or fall thud by how hard you came down.
  - Hitting a wall knocks hollow wood; bumping a prop clacks.
  - The biggest impacts add a body thump.
  - At most three play at once, so it never turns into noise.

## v4.15: rough edges

Will picked "Fix rough edges" from: a live tuning panel, a balance re-run, a training room, and fixing rough edges.

- **Arms over-stretching while carrying:**
  - The stress test showed carriers' arms at the 3.2× stretch cap. Two causes: a knocked-out toy was carried at a fixed 2.0 units up, and the arms flew out to the cap for the split second a grabbed toy was being reeled in.
  - Now a knocked-out toy rides just above the carrier's own head, scaled to that toy's height.
  - Carrying has its own lower cap (2.5× stretch, reach 2.3× arm length).
  - The steady carry sits at about 2×: the rubbery look, with hands still on the toy.
  - The stress test now sets up carries from right in front of the carrier, as in real play.
- **CPUs never timed a dodge.** They used to roll at random moments, so they almost never rolled out of a real hit. Now each CPU reads the moment an attack lands and decides once per attack whether it sees it:
  - a haymaker about to be let go (for a CPU attacker, its last 0.07s of charge; for a person, past 75% charge);
  - a dropkick flying straight at it;
  - a giant swing about to let go nearby;
  - a toy thrown its way.
  - How likely it is to roll is 75% × the toy's roll trait. Earbud and Moth almost always roll; Seed rarely does.
  - The roll's protection window goes from 0.22s to 0.26s.
  - In 3 CPU Brawl rounds, dodges went from 0 to 3.
- **Fight-stats card:**
  - It now fills up to four slots from twelve stats, in order of excitement: knockouts, ring-outs, hits, throws, sneak attacks, dodges, headbutts, haymakers, grabs, comebacks, rolls, pickups.
  - Two-way ties share a slot, with both portraits and short names. A three-way tie is skipped.
- **Fixed during this work:** an inline comment had swallowed the end of a line again, so the game failed to load until it was fixed.

## v4.16: Fight School, a bigger toy shop, polish, and the handoff

Will picked, for the last update before handing the game to another agent: a polish and bug sweep, a fight tutorial, more shop items, and a handoff document (`HANDOFF.md`).

- **Fight School** (`src/school.js`; **B** on the title screen):
  - Pick a toy, then nine short lessons with a sparring dummy: move and jump, punch, haymaker, make it dizzy, grab and throw, headbutt, sneak attack, dodge roll, ring-out.
  - Each lesson checks the real move through the minigame's own fight stats, so it can't be passed by accident. A tip appears if a lesson takes more than 16 seconds.
  - The dummy stands near the middle and turns to face you. In the sneak-attack lesson it stares at the wall. In the dodge lesson it winds up a slow, soft jab, with a ring around it that closes as the swing comes. A roll up to 0.45s before the swing counts, so the lesson is forgiving.
  - Anyone who falls out comes straight back ("BOING! BACK IN!"), with no out banners or replays.
  - Graduating shows a diploma. The dummy then fights back for real for free sparring; START, then Quit to title, leaves.
  - It reuses Drawer Brawl. The dummy is a CPU seat with `u.dummy` set, and the CPU fighter code skips it (minis.js, clobber.js, combat.js).
  - The how-to-play page points new players to it, and that page now has room for three lines per row (the fight controls text used to be cut off at two).
- **The toy shop grew from 12 to 23 items**, and now scrolls three rows at a time:
  - Hats: Graduation cap (50), Bunny ears (65, they sway), Bobble antennae (75, glowing bobbles), Unicorn horn (110), and a Rainbow with clouds (180).
  - Outfits: Gold medal (60), Fairy wings (140, they flutter), Jetpack (200, the flames grow when you run).
  - Paints: Mint (45), Bronze (120, metal), Gold Leaf (250, metal). Metal paints are a little less mirror-like than Chrome, so their colour still reads.
- **Bug sweep:**
  - Three tests had gone stale and failed on v4.15 too: `pad.js`, `pause.js` and `playthrough.js` predated the account-picking step on the join screen and the how-to-play pages, so they never started a game. They now confirm the account and press through the pages.
  - `pad.js` also used fixed waits, which were flaky under load. It now waits for each screen before pressing. `pause.js` held Down long enough to auto-repeat past "How to play" onto "Quit to title"; it now taps.
  - The how-to-play fight controls row was cut off after two lines. It now fits in three.
  - Tidied a misplaced comment in `profiles.js`.
- **Tests:** the new `tests/school.js` plays all nine lessons with real key presses and checks graduation and respawning: all pass. The full suite was re-run and every test passes: cpu-game (3 games), playthrough (title to winner and back, 13 minigames, 0 errors), pad, pause, records, perks, exit-rules, landmarks, ledge-fight, stress, limbs, ragdoll, mini-stats, phone and school.

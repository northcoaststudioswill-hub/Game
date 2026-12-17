# LBA: Lantern Bunting Association

Pocket Lantern vs Mistake Bay, playing bunt-only baseball in small places. 3D, one page, plays on a phone or a keyboard.

Open `index.html` (it loads `three.min.js` from the same folder). No server, no downloads.

## The house rules (Will's, as given)

- Four bases in a small place: a basement, a side lot, a living room.
- The pitcher does an exaggerated windup, then pitches. The hitter can **only bunt**: SOFT, AIMED or POWER.
- **3 balls** is a walk. **2 strikes** is an out. **A foul is always a strike.** 3 outs a side, 7 innings.
- A team is **a pitcher and 4 hitters**. Teams can be drafted.
- Runners go with the hitter. Runner on second, bunt, hitter safe at first: first and third. Hitter out at first: the runner still takes third.
- **Tag the base**: get the ball to a base before the runner going there.
  - the hitter is out
  - a runner who had to go (someone is taking the base behind them) is out
  - a runner who did not have to go is **held** and goes back. Tag third and it stays first and second.
- **Tag the runner** between bases and they are out.
- If the hitter stretches it to a **double**, every runner gets two bases and the base to tag is the one further on. Runner on second, hitter reaches second: the run scores unless the ball gets home first, which leaves second and third.
- **Home run**: on the fly off the home run wall. The far wall in the Basement, the fence in the Side Lot (off it or over it), any fair wall of the house in the Living Room.
- **Ground rule double**: a ball that rolls or bounces into a wall.

## In the field: JUST THE PITCHER or FULL FIELD

Will, Dec 11: "when me and my buddy played as kids, there was no fielders", then "try it without throwing to bases, you field and run to where you need to go".

- **JUST THE PITCHER** (the default now). The pitcher is the whole defense. Nobody throws. The pitcher fields the ball and runs it to a base (tap the base) or at a runner (TAG). The other four stand along the third base wall and react.
- **FULL FIELD.** The first version: the four hitters cover home, first, second and third, and you throw.

The rules are the same in both (tag a base, tag the runner, holds, forces, doubles). To keep JUST THE PITCHER from being a home run derby the ball is deader, runners are a little slower, the pitcher is a little quicker, and POWER has a smaller sweet spot. Those are the `s...` numbers in `TUNE` in `src/core.js`. In simulation it is the easier game to hit in: a decent player hits about .48 against .34 with a full field.

Two things the rules needed that Will did not spell out, so they are ours and easy to change:

- **Lantern ghost.** With four hitters and three bases, the hitter due up can still be on base. Their ghost holds the base and they come to bat.
- **A pop-up caught in the air is an out**, and runners go back.

## How it plays

- **Pitching.** Pick a pitch (HEATER, FLOATER, HOOK, or the pitcher's signature for 30 HYPE), drag the target, press WIND UP, press again to LET GO. Let go in the green band for the most speed and the best aim. Past the top is wild.
- **Hitting.** Set your aim with the arrows, then tap SOFT, AIMED or POWER as the ball reaches the plate. Leave the bad ones alone. Timing decides contact; early pulls it toward third, late pushes it toward first.
  - SOFT dies near the plate. AIMED goes where you point and is quick out of the box. POWER can reach the wall, pops up when mistimed and has the smallest timing window.
- **Fielding.** (FULL FIELD wording; in JUST THE PITCHER the buttons run the pitcher to that base instead of throwing.) Fielders chase the ball on their own. You decide where it goes: tap 1ST, 2ND, 3RD or HOME, or TAG to run at the nearest runner. You can press before the pickup. The game slows for a moment when the ball is picked up; if you press nothing, the coach makes the call.
- **Running.** Runners go on their own. GO! sends everyone one more base.
- **HYPE.** Strikes, outs, hits and runs fill your meter. A full meter gives the hitter a SUPER BUNT (a much bigger timing window and more power).

Keys: pitch with 1 to 4, arrows and Space. Hit with left and right, A soft, S aimed, D power, Q super. Field with the arrows (right is first, up is second, left is third, down is home) and T to tag. Space sends the runners.

## What came from the games that inspired it

Looked up again before this pass, and where each idea landed:

- **Backyard Baseball.** You name your team, pick its colours and take turns drafting against the computer, and every kid has a 1 to 10 card, a personality, a theme song, and good and bad days.
  - Here: TEAM NAME and COLOUR on the setup screen when you draft; the draft shows whoever you tap standing on a stage, showing off; ratings are ten dots; everybody has a **walk-up tune** (made from their name, so it is always theirs); and each game some players are **HOT TODAY** or **COLD TODAY**, shown on the lineup card.
- **MLB Slugfest.** Seven innings, a turbo meter, a funny two-man booth, and players who catch fire after reaching base twice running.
  - Here: HYPE is the turbo meter; reach safely in two straight trips and the hitter is **ON FIRE** (better numbers, bigger timing window, flames) until they are put out; a pitcher who strikes out two running is on fire (signature pitch costs nothing) until a run scores; and there is a **two-voice booth** under the scorebug.
- **PS2-era baseball (MVP Baseball).** The pitch meter with a green zone, a "hitter's eye" that tells you the pitch, walk-ups and signature motions.
  - Here: the windup meter already works that way; on ROOKIE and VETERAN the ball flashes its pitch colour out of the hand (white heater, green floater, red hook, purple signature); every hitter **walks up** on a close camera; five windup styles.

## The roster

All 42 fighters from Pocket Lantern vs Mistake Bay, in their 21 opposite pairs. `src/roster.js` is generated from that game's data and is not edited by hand:

```
node tools/extract-roster.js <lanternbay/src/data.js> <lanternbay/src/lines.js> > src/roster.js
```

**As written, from the fighter:** every name, tag, pairing, colour, weapon, special and super name, and every line anybody says (win, hurt, burn and hello lines, and what opposites say to each other). Nothing is reworded or left out.

**How the fighter's data is used here:**

- Everybody bunts with **their own weapon**. Gary bunts with THE COOLER, Kyron Strains with THE TABLE. Louie, Old Thornback and Big Merv use teeth, claws and flippers, so they bunt bare.
- A pitcher's **signature pitch** is named after their first special, and flies the way that special works in the fighter (a shot is a laser, a blink disappears, a cloud hides in smoke).
- The **SUPER BUNT** is named after their super.
- When a hitter faces their own opposite on the mound, both say their lines from the fighter's VS screen.

## What is ours (new for this game, so it can be struck)

- **The five LBA numbers** (POP, TOUCH, WHEELS, ARM, GLOVE). Worked out from each fighter's own power, speed, health and weapon class. See the top of `src/core.js`.
- **The 3D bodies.** All new. Each character's colours, hair, hat and gear come from their look data, but the models, faces and animation are built here (`src/models.js`). The builds (who has a belly, who is hunched) are ours.
- **The three arenas** and everything in them (`src/arenas.js`). Names on the props come from the two games: the ALL GAS, BRO. sticker, the TOMATOES 2 FOR $5 sign, the GAS-N-GO sign, the van past the fence, the Dome on the horizon, LOUIE on the dog bed, the Pocket Lantern on the TV stand.
- **What the booth shouts** (STRIKE!, HELD!, HOME RUN!) and the arena sub-lines.
- **The two-voice booth lines** (`BOOTH` in `src/ui.js`), the team names and colours for drafted sides, and the walk-up tunes.
- **Back-of-shirt numbers** (`NUM` in `src/models.js`). Taken from each one's own lines where there is one: Louie 18 (est. 2018), Byron Pains 40, Mayor Glenn 35 (an election every thirty-five seconds), Gary 300, Lil Bottie 404, Kael and Edric both 11.
- **Who moves how** (`WSTYLE`, `CELEB`, `MOPE`, `IDLEP` in `src/models.js`): windup style, celebration, how they take an out, how they stand around. Mama yawns, Nexx and Volt film it, Will and Zeke keep typing, the robots do the robot, Ruby and Saphhy throw a tantrum.
- **ON FIRE and HOT / COLD days** as rules (see above). Easy to switch off in `src/core.js` (`reach`, `fail`, `st`).
- **The preset teams**: Will pitching with Erin, Marcus, Louie and King Bibi; Zeke pitching with June, Brick, Beef and Mayor Glenn.

## Files

| File | What it is |
|---|---|
| `index.html` | The built game. |
| `three.min.js` | three.js r149, loaded by the page. |
| `build.py` | Builds `index.html` from `src/`. Run it after any change. |
| `src/roster.js` | The 42, generated. |
| `src/core.js` | Rules, ball, fielders, runners, CPU. No drawing, so it runs headless. |
| `src/models.js` | Bodies, faces, bunting bats, poses. |
| `src/arenas.js` | The Basement, the Side Lot, the Living Room. |
| `src/view.js` | Cameras, ball, effects, portraits. |
| `src/audio.js` | Sound, all synthesized. |
| `src/ui.js` | Menus, draft, scorebug, buttons, the booth. |

## Tests

```
node test/soak.js 150        # 150 CPU-vs-CPU games headless: checks nothing jams, prints the rates
node test/human.js 60 0.1    # hitters with human timing error against the CPU, by skill and by bunt type
node test/full.js <outdir>   # whole games inside the real page, one per arena (needs Playwright)
node test/play.js <outdir>   # walks title, setup, draft and the first pitches, with screenshots
```

Add `SOLO=1` in front of the first two to test JUST THE PITCHER.

Last run: no jams in either mode, 13 to 15 minutes of game time for seven innings, a little over 3 runs a side between two CPU teams.

## Character detail and animation (second pass)

- Bodies: shaped limbs (thigh, calf, forearm), hands with thumbs, name and number on the back of the shirt, painted faces that blink and change (grit in the windup, grin on a hit, a long face on an out).
- Hair, ponytails, capes and long beards swing; tails wag; the Oracle's time rings turn.
- Hitters walk up, stand in side-on with the bat up, and square around when the pitcher starts. Runners slide when the play is close. Fielders dive for hard ones, leap for high ones and swipe tags. The catcher throws it back. Players who are put out walk off. Everybody has their own celebration and their own way of sulking.

## Stances and hands (third pass)

Will, Dec 11: "They stay in their stances till the pitch and they have flair and character. Keep making sure each item is in hands too."

- **Everybody has their own stance** and holds it until the ball is actually on its way, then squares around to bunt and goes back to it after the pitch. `STANCE` and `STN` in `src/models.js` (ours): Will takes a selfie with the stick, June taps the skillet in her palm, Corbin offers the rose, King Bibi and Byron Pains call their shot, Marcus and Brick wiggle, Gary and Kyron hoist the cooler and the table, the Elder leans on the cane, Pappy pushes the walker, Mort dangles the pocket watch, Nexx and Volt film it, Zeke holds the keyboard like a guitar, the robots stand stiff and scan, Louie does a play bow, Beef shakes the sock, Ruby and Saphhy wave theirs over their heads.
- **The item is in their hands.** It is attached to the top hand and pointed where the stance says; the other arm is bent to reach its grip (`ikArm`, `holdItem`, `batterGrip`). Long things are held knob-in-bottom-hand with the top hand sliding up to bunt, wide things (cooler, table, keyboard, car seat, walker) get a hand on each end, small things stay in one hand. The grip points are worked out from each item's own shape. They carry it in hand on the walk-up, and on the draft stage they show the stance and the bunt.

## Breaks, walk-ups, menus, lore (fourth pass)

Will, Dec 11: fixes (Louie's tail, Ruby and Saphhy smaller, Erin's dress), "more between inning character and banter and walk offs with the stats and breakdowns, flair in walk ups, nicer menus, make sure the draft looks nice on mobile, keep adding details all over the game deep in lore".

- **Fixes.** Louie's tail is a curl over his back and wags side to side. Ruby and Saphhy are toddler-sized (`KIDS` in `src/core.js`, the fighter's sizes times about 0.73). Dresses and robes are their own piece that tilts and stretches with the legs, so legs stay under them.
- **Between innings.** The star of the half and their opposite number stand out front and have words (their own lines from the fighter: opposites say their VS lines to each other). The card shows the line score, what the half was (runs, hits, left on, struck out), each one's day so far, the pitcher's line and who is due up. Tap to skip. Everybody else lines the walls.
- **After the game.** Full box score for both sides (AB, H, R, HR, K, BB), each pitcher's line, player of the game, and WALK-OFF! when the home side wins it in their last turn.
- **Walk-ups.** A banner with their number, name, tag and day so far; their own way of walking (`GAITN` in `src/models.js`: strut, shuffle, skip, stomp, robot, zoom, toddle, glide, tired, typing); and they tap the plate with whatever they are holding before settling into the stance.
- **Menus.** The title has somebody showing off behind it. Setup is three numbered steps with a picture of each arena. The draft has a ten-pick track across the top, the character on a stage with their ratings beside them, and a bar that stays at the bottom with DRAFT on it, sized for a phone. THE LEAGUE on the title is a browser for all 42: what they bunt with, what they throw, what they wear, what they say, what they say to their opposite.
- **Lore on the walls** (names from the two games, placement ours): the Recount-O-Matic in a tote (out of order, again), a Screwdriver Podcast poster and a Drain Daddies magnet in the Basement; Gary's 300 trophy from Gutter Lanes and a third notice from the H.O.A. Tribunal in the Living Room; the six sprouts along the Side Lot fence in their own order and colours (EMBER, PEB, DEW, ZIP, LEAF, LUCKY, colours from `src/sprouts.js`) under a sign that says SPROUTS WORK. BUDDIES FIGHT.
- **THE LEAGUE OFFICE** paragraph in the league browser is ours; the facts in it (the promise under the Great Lantern at Sunkeep, lil Bottie and the Data Center, the Dome, Mistake Bay being the show of opposites) are from the lore bible.

## Quirks, pitching forms, things that happen (fifth pass)

Will, Dec 11: "Keep adding detail to the roster and their pitching form and unique characteristics like backyard sports and unique animations stances, more that can happen."

- **A quirk each** (`QUIRK` in `src/core.js`). The name is something they say or are; what it does here is ours. Opposites share the mechanic and keep their own words. Shown on the draft card, in THE LEAGUE and on the walk-up banner.
  - Will / Zeke: signature pitch costs 20. Erin / June: never bobble. Marcus / Brick: win the close ones at the bag. Louie / Beef: faster once on base. Lil Bottie / Lil Cache and Bobby Screwdriver / Bobby Ratchet: after a strike the hitter's sweet spot shrinks. King Bibi: better when losing. Mayor Glenn: his first strikeout of the game does not count (RECOUNT!). Mama / Trish: better from the fifth on. Corbin / Desmond: pitchers lose their aim. Derek / Gary: never a cold day, aimed bunts dead straight. Gas Guy / Vern: better with two outs. Nexx / Volt: double HYPE. Ranger / Hank: quicker in the field. Old Thornback / Big Merv: big zone, big bat. Ben Gvir: runners start slower when he pitches. Officer Todd: hot or cold, a new coin flip every time up. The Elder / Pappy: trick pitches do not fool them. The Oracle / Mort: always see which pitch is coming. Kael / Edric: more pop with runners on. Byron Pains / Kyron Strains: more pop, less touch, a zone to match. Ruby / Saphhy: a tiny strike zone. The Algorithm / The Feed: the first foul of each trip is not a strike.
- **The strike zone fits the hitter** where their quirk says so (tiny for the toddlers, big for the big ones). The box in the room and the aiming pad both change.
- **Twelve pitching forms** (`WSTYLE`, `WNAME` in `src/models.js`): the big kick, the windmill, the corkscrew, the double pump, the submarine, the hesitation, the quick hop, the spin, the float, the granny, the piston, the royal wave, each with a delivery to match. And **mound habits** between pitches (`MHAB`): Marcus and Brick rip a dab, the dogs kick dirt, Corbin blows a kiss, King Bibi and Mayor Glenn wave, the robots scan, the elders stretch.
- **More that can happen.** PLUNKED! (a pitch that hits the batter: first base and 20 HYPE). WILD PITCH! with runners on (everybody moves up). RALLY! on three straight hits. A bat flip on a perfect power bunt. And about one half in three the room does something (`CONDS`): the pipes are not fine, a bulb blew, the sprinklers came on, somebody mowed, somebody waxed the floor, the fan is on high. It is announced at the break and it changes how the ball rolls or what you can see.
- **Card detail.** THE LEAGUE and the draft show each one's home (the stage they call home in the fighter, as written), their quirk, and how they wind up, stand, walk up and celebrate.

## Heads, mouths, running, the crowd (sixth pass)

Will, Dec 11: "Keep working on characters and cast and animations."

- **Heads follow the play.** Fielders, runners, the bench and the side along the wall watch the ball when it is live and the pitcher when it is not.
- **Mouths move** on whoever is speaking, in the speech cards and in the banter at the break.
- **Everybody runs like themselves** (`RUNK` in `src/models.js`, ours): Louie and Beef drop to all fours and gallop, the Algorithm and the Feed glide, the robots pump their arms at right angles, Ruby and Saphhy flail, the Elder, Pappy, Mort and the Oracle hobble with a hand on their back, the big ones lumber. The dogs and the toddlers slide head first.
- **Runners take a lead** off the base, low and side on, instead of standing with their arms folded.
- **The stare-down.** The first time a hitter meets their own opposite on the mound, the camera goes to the pitcher's face before the walk-up.
- **A hitter who takes a called strike shakes their head about it.**
- **The sprouts are the crowd.** The six of them (EMBER, PEB, DEW, ZIP, LEAF, LUCKY, in that order, colours from `src/sprouts.js`) sit on the workbench in the Basement, along the fence in the Side Lot and on the back of the couch in the Living Room. They bob along and hop when something happens.

## Idle business, and no bunt until it is called (seventh pass)

Will, Dec 11: "Idle stance animations and they don't lay a bunt down till they press it."

- **Nobody squares around until the bunt is pressed.** The hitter holds their stance through the windup and the pitch. Press SOFT, AIMED or POWER and they square and lay it down in one move; take the pitch and they never leave the stance. CPU hitters square just before contact, and only when they have decided to bunt.
- **Idle business in the box** (`BITS`, `BITL` in `src/models.js`, ours). Every few seconds a hitter does something: taps the plate, digs in, rolls the shoulders, points the item at the pitcher, stretches it overhead, twirls it, fixes their hat, looks back at the bench, shakes loose. Which ones they have depends on how the item is held (two hands, one hand, a hand on each end, or nothing). The quiet stances (the cane, the walker, the dangle, the hover, the robots, Corbin's offer) only look around and dig in. They go still once the pitcher is well into the windup.

## Hips, outfits, clipping, cast idles, windups, supers (eighth pass)

Will, Dec 11: "Erin's hips and some of the hips still pop thru clothes. The cast needs a pass of detail outfits clipping idle animations wind ups and supers", then "Brick and Gary are slim" and "Louie should hold a big bag of pate as his bat".

**From Will (his calls, not ours):**
- **Brick and Gary are slim.** Their bellies are gone and their builds are lean (`BODY` in `src/models.js`). The fighter data still says `w:1.14` for both; the override sits in `BODY` so the generated roster is untouched.
- **Louie bunts with a big bag of pate.** `BATS` in `src/core.js` swaps his item and the "BUNTS WITH" line (the fighter has him on TEETH; the generated roster still says so). The bag is `case 'pate'` in `buildWeapon`. The label wording on the bag ("BIG BAG · GOOD BOY SIZE") and his new stance (hugs the bag, has a sniff of it now and then) are ours.

**Ours:**
- **Hips.** The seat of the trousers is one piece the colour of the legs, as wide as both thighs, with the thigh tops flattened so nothing of the leg rises above it. Shirts stop at the waist over it with a darker hem, tucked shirts stop at the belt, overalls carry their own colour to the ribs. A dress or robe has no seat under it at all; the skirt is one shape from waist over hip to hem. Checked for the whole cast standing, in stance and running.
- **Bellies are part of the shirt.** The torso is pushed out at the front instead of having a ball stuck on it, and everything worn on the chest (ties, sashes, zips, suspenders, straps, bibs, pockets, badges, the baby carrier, hi-vis) asks where the cloth is and lies on it. Hi-vis vests and overall bibs are a second skin over the shirt.
- **Outfit detail.** Back pockets and a fly on trousers, belt buckles, cuffs on long sleeves, brass buttons on overall straps.
- **Everyone standing around does something** (`LOAF`, `loafOf`, `castIdle`). The bench, the wall in JUST THE PITCHER, and the fielders between pitches each run a few bits every few seconds: their own mound habit, clapping, talking to the next one along, rolling the neck, up on the toes, tossing a ball that is not there, a lunge, a yawn.
- **Windups.** Four new forms: THE SLINGSHOT (Edric), THE TORNADO (Kael), THE FLAMINGO (Ranger), THE HAMMER (Hank, June). Every form now rocks back off the rubber, comes up on the toes, and shakes when wound all the way; the two spins finish coiled. Sparks come up off the floor around the pitcher as the meter fills, white at the top, and the release kicks dust.
- **SUPER BUNT has a moment.** Arming it holds the game for a second: the camera cuts to the hitter, a band slides across with their face, the super's own name and one of their lines, and the booth says something. A ring burns under the hitter until the pitch. On contact there is a flash, a shockwave, a short freeze, and the fielders flinch. What comes off the bat follows the kind of super the fighter gave them (`suk`, now exported by `tools/extract-roster.js`): a pillar of light, a beam, a stampede of dust, a geyser, speed lines, or a mushroom of smoke. The CPU's supers get the same treatment.

## Menus: Pocket Lantern x Mistake Bay (ninth pass)

Will, Dec 11: "Change the menus to a new branding based around mistake bay and pocket lantern. Ui UX pass."

The branding is **ours**, built on two facts from the lore bible: the Pocket Lantern is a pocket console with cartridges, and Mistake Bay is "the show".
- **Two marks.** Pocket Lantern is a cartridge label: pixel lettering, valley green, a small lantern (its tag line became THE VALLEY in the tenth pass). Mistake Bay is a title card: sitcom script, coral on curtain plum, a red ON AIR light. Every menu is split down a diagonal between the two, with the LBA in lantern amber on the seam, and a bar across the top carries both marks.
- **Title.** The two marks face off over the LBA. Whoever is on show gets a caption in their own side's style: "FROM THE VALLEY" for the valley's people, "Tonight" for the show's.
- **Play Ball.** Pocket Lantern is a cartridge, Mistake Bay is a title card, the draft is both. The three places are pictures in a row with one description under them. The field rule explains itself under the options. The bar at the bottom says what you have picked.
- **Draft and The League.** The faces are a strip you swipe sideways, straight under the character, so the one you are looking at stays on screen; details sit below. The side filter wears the two marks.
- **Tonight's game.** Both line-ups under their own colours (the two casts in their own lettering), hot and cold days on their own line, the opposites as chips, the house rules for the place.
- **Time out.** One panel: score, back to it, rules, quit, sound.
- **Fixes that came with it.** Changing an option no longer jumps the page back to the top. Sound moved to one small button on the title and the time out panel. Buttons are bigger and no longer slanted. The in-game HUD keeps its layout and picks up the new colours.

## A new tag line, more canon, super cards, one of each animation (tenth pass)

Will, Dec 11: "I just don't like the console tag line call it something else in its lore and keep adding more canon and lore and make specials even better for some like the looks and keep animating the game so more unique animations on the cast members not so much re used."

- **Pocket Lantern's tag line is THE VALLEY** now (was THE CONSOLE), "THE VALLEY · UNDER THE GREAT LANTERN" on its card, and the valley's people are captioned "FROM THE VALLEY" on the title. All three are from the lore bible's own words for the place.
- **More canon on screen.**
  - The title rotates facts from the lore bible (`BUL` in `src/ui.js`): the promise under the Great Lantern at Sunkeep, lil Bottie and the Data Center, the Iron Dome, "Show them the light", the sprout order, Zephyr Peak, the bramble, the van's top speed, the brass crown. They are the bible's facts said plainly; the wording is ours.
  - The League shows each person's two special moves from the fighter, every one of their lines, and every hurt line.
  - Six more team names for a drafted side, all places from the bible: SUNKEEP, LANTERN TOWN, CROOKED HOLLOW, GUTTER LANES, THE PIER, GAS-N-GO.
- **SUPER BUNT cards** (`SCARD` in `src/ui.js`). When a super connects, that fighter's own finisher from Pocket Lantern vs Mistake Bay plays in miniature as the thing it is: Louie's BEST IN SHOW scorecard stamped VERY JUDGED, Marcus's parlay slip stamped PAID., Zeke's PATCH NOTES window, Gary's script page, Pappy's silent-film cards, Glenn's breaking news, Hank's road signs, Todd's citation, and so on for 38 of the 42. **Every word on a card is from that finisher** as the fighter's canon ledger describes it; how the cards look here is ours. King Bibi, Ben Gvir, Byron and Kyron have no card because the ledger gives their finishers no card words.
- **Looks that belong to one person** (ours, after the ledger): a very large Louie lands on the infield and sits (JUDGEMENT: "the giant Louie lands"), likewise Big Merv and forty-foot Byron; Brick's LAZY RIVER floods the floor; the room goes dark for FIRST LIGHT, OLD STONES and 007, sepia for Pappy, gold for Kael's Gilding, red at the edges for Ruby and Saphhy.
- **One of each animation, per person** (`CEL`, `SIG`, `MOP`, `CELN` in `src/models.js`, all ours). All 42 now have their own celebration, their own way of standing around, and their own way of taking it badly: 126 in all, none shared. Will types then throws his hands up, Erin twirls, Marcus counts the money, Louie gets the zoomies, lil Bottie's head goes all the way round, Mama gets one fist pump in before she needs her knees, Gary nods. The League card names each celebration. The old shared ones are only a fallback.

## Faces, materials, hands and grips (eleventh pass)

Will, Dec 11: "Keep refining the player models faces and clothing to look nicer better materials. Louie's tail is clipping. Make sure all the bats look nice in hand. They grip them and different grip animations."

All of this is ours.
- **Louie's tail** curls up behind him and no longer passes through his back. The dogs' seats are smaller.
- **Hands are fists now.** The back of the hand, four curled fingers and a thumb, and the fist turns to wrap whatever it holds (`gripTo`). The long items have tape and a knob where the hands go. The cooler and the car seat have side handles, the walker is held by both rails, the keyboard and the table by their ends, the pate bag by its crimps. Beef's sock is big enough to see.
- **Everyone holds theirs their own way** (`GRIP`, named on The League card as HOLDS IT): Marcus chokes up, Brick is cross-handed, Ranger splits his hands the way you chop, Erin holds the rake like a rake, Kael is wide on the ram. When they square to bunt the top hand slides up like anybody's.
- **Grip animations.** In the box the hands let go and take the handle again, slide up and back, wring it, or roll it in the fingers, and between those each hand gives a quick squeeze every couple of seconds.
- **Faces.** Bigger eyes with coloured irises, catch-lights and proper lids; warmth in the cheeks and nose; a lower lip; lines round the eyes for the old ones. The eye colours that the roster does not give are shared out by us.
- **Materials.** Every body material has a soft light round its edges so limbs and folds read against each other. Trouser seats are flatter and the back pockets sit flush.

## Louie, grips that hold, people watching, a cast in the menus (twelfth pass)

Will, Dec 11: "Louie's model needs work and the grips need to hold the items not collide thru them and add more animations on the field for people watching and observing and in the menus keep working on the cast."

All ours.
- **Louie is a shiba now**, not a man in an orange suit: a real muzzle with the red running down the bridge, white cheeks that run into it, eyebrow dots, big pricked ears with pale insides, a white chest that follows his body, white paws, and a thick curled tail with a white underside. Beef kept his bulldog head and got the same fitted chest patch.
- **Hands hold things instead of passing through them.** Every item has a part made to be held and the fist opens to its thickness (`rad` on the hold): a rubber sleeve on the wrench, Kael on the ram's two handles, Mama on the bag's strap, Glenn with a loop of the scissors in each hand, the keyboard by a bar at each end, the table by two of its legs, the giant thumb on a stick, the stamp and the screwdriver by slimmer handles, Ruby's car resting on her fist, the bell by its ring, Saphhy's visor by the band.
- **People watch the game** (`WATCH`, `watchPose` in `src/models.js`). The bench and the wall turn to follow the ball. For the pitch they lean in, bite their nails, clap or chatter through cupped hands; with the ball in play they point, shade their eyes, hold their heads under a fly ball, windmill the runner round or jump up and down; some call it safe with their arms or ring him up when the out is made. Not everyone does the same thing, and who does what changes with the pitch count. The sprouts squash down as the windup charges, do a wave when things go well, and spin on a big one.
- **The menus have people in them.** The title shows a pair of opposites sharing the floor: one celebrates while the other takes it badly, they talk, then one takes their stance while the other winds up. Behind every other menu the room has six of the cast in it, a pitcher throwing to a hitter and the rest watching, and they change every so often. A character looked at alone in the draft or the league now also walks their walk and takes it badly, so everything that is theirs gets shown.

## Hit words, opposites, careers, chatter, carries and tells (thirteenth pass)

Will, Dec 11: "Keep developing the cast lore and characters bat holds animations and gameplay."

**From the fighter, as written (canon to that game):**
- **The word each item makes when it lands** (`HITX`, `HITW`, now carried over by `tools/extract-roster.js` from the fighter's `fight.js`). A bunt pops its item's own word: SHLOOP for the plunger, CLANG for the skillet, CTRL+Z for the keyboard, DENIED for the stamp, DING for the bell. Soft, aimed and power take the first, second and third word. Louie's pate bag uses his TEETH words (CHOMP, NOM, GRRR); Saphhy's visor has none in the fighter and takes one of the general eight.
- **Chatter.** Every so often somebody on the bench or the wall says one of their own lines; if their opposite is at the plate or on the hill, it is one of the lines the fighter gives them for that.

**Ours:**
- **Opposites count for more.** While a hitter faces their own opposite, everything either side earns in hype counts half again. The name plate says so.
- **Careers.** What each character has done for you is kept between games (games, hits, home runs, runs, strikeouts thrown) and shown on their card in the draft and The League.
- **Carrying it to the plate** (`CARRY`): on the shoulder, dragged behind, under the arm, straight up, over the head, twirled, walked on like a cane. One each, named on the card as CARRIES IT.
- **A tell in the windup** (`WTELL`, on the card as THE TELL): on top of the sixteen shared forms, all 42 have a small thing of their own while they wind: Marcus shimmies, Mama nods off halfway, lil Bottie's head snaps left and right, Todd looks both ways, unsure, Gary does nothing.
- **Hands.** Fingers open outward to fit a thick handle without getting fatter, so a taped bat no longer looks like it is held by a stack of sausages. All 42 were looked at in their stance and squared to bunt.

## Franchise, firing, and the book on you (fourteenth pass)

Will, Dec 11, three messages: a franchise mode (six sides, a fantasy draft where your first pick is your GM and stays, fifteen games at three against each, free agents, trades, contracts in shekels with two-season deals as the first and the longest, no rookies, adds and cuts, development on performance, full stats, records, ten awards, pitcher swaps game to game, a three-team playoff with his play-in rule); a firing system; and "a whole VIP-like system, like NBA 2K5 or NFL 2K5, really deep on statistics, tendencies, patterns".

**His rules, as built** (`src/franchise.js`, `FRX`):
- Six sides, a five-round snake draft from all 42. Your first pick is your GM: never cut, never traded, re-signed automatically. Everyone drafted signs for two seasons; two is the longest deal. Nobody new ever arrives.
- Fifteen games, three against each. You choose who throws before every game; the other four of your five bat.
- Playoffs: first place goes straight to the championship. Second and third play one game for the other place unless they finished more than three games apart, and even then they play if their run difference a game is within two. **How I read that last part:** the run-difference test can only rescue the play-in, never cancel it. In seven test seasons it was never skipped, because sides that far apart on wins are rarely that far apart on runs a game. Say if you meant it the other way.
- Firing: last place two seasons running, or three seasons in the bottom half winning under four in ten, and the GM is let go; a new one is picked from the free agents and the side put back together. If it is yours, you pick the new GM (or start a new league) and your book as the one in charge carries on, listing each GM you ran, the side, the seasons, and how it went.

**Ours:**
- The six names (SUNKEEP, LANTERN TOWN, CROOKED HOLLOW, GUTTER LANES, THE PIER, GAS-N-GO: places from the lore bible), rosters of five to six, a 230 shekel cap, asking prices from an overall rating, how the other sides judge a trade (a little more coming back than going out, a legal roster, cap room, somebody who can pitch), the other sides' own signings and swaps.
- Development: after each season every player's five numbers move with how they hit and pitched against the league, plus a little luck; those who sat get slightly worse.
- Ten awards, named from the lore: THE GREAT LANTERN, THE GOLDEN BUNT, OFF THE WALL, THE WHEELS, THE HILL, THE BIG WINDUP, THE IRON DOME, FIRST LIGHT, THE FRONT OFFICE, SHOW THEM THE LIGHT.
- Season and all-time stats for everyone, single-game and single-season records, banners, a news feed.
- **THE BOOK** (`TRK` in `src/core.js`, screens in `src/frui.js`). Every pitch and bunt is written down: pitch mix, a nine-box map of where, what is thrown on each count, favourite one-twos; bunt mix and average by kind, first-pitch habit, chase and take rates, early or late, where it is pointed. It then says the habits in words.
  - **On you** (from the title, across every mode): on VETERAN and LEGEND the other side reads it once it holds 40 pitches. Their hitters sit on your count pitch and see the ball better where you live; their pitcher throws what gets you out, goes off the plate if you chase, comes in if you watch strikes. When you sim your own franchise game, your side plays from it.
  - **On every side and every player** in a franchise (the SCOUTING tab). Each CPU side also plays the way its GM is built.

**Tests:** `node test/franchise.js [seasons]` runs the league headless and checks the books; `node test/franchise-page.js <out>` walks the mode in the real page.

## Franchise balance, offers, the Lantern Game (fifteenth pass)

Will, Dec 11: "Keep developing the game." All ours.
- **Why one side ran away with it.** Measured it: who was pitching barely moved the score, but a side's style did. A GM whose style kept the ball in the zone and down gave up half the runs of one whose style did not, so the draft's first pick decided the league. A side's style now changes what it throws and how it bunts, and only nudges where. Simulated seasons went from 14-1 and 2-13 to mostly 10-5 through 5-10.
- **Arms count a little more.** A strong arm now takes a tenth off the ball's flight time instead of a twentieth, so who you send to the hill is a real choice.
- **Nobody keeps what they gained for ever.** What a player has come on by drifts back a little every winter.
- **The other sides ring you up.** Now and then one offers one of theirs for one of yours, about even, good until your next game.
- **THE LANTERN GAME.** Halfway through each season the valley's best that season play the show's best: Pocket Lantern against Mistake Bay, which is what this was always about. You play it as your GM's side or sim it. It counts for nothing but who gets to say so, and the results are kept.

## The strike cam, hot and cold zones, the tracker, and their own move names (sixteenth pass)

Will, Dec 11: "research mlb 2005 mvp like the strike cam. Game dev overall keep animating and unique and lore. Canon."

**What MVP Baseball 2005 actually had** (looked up): Hitter's Eye (the ball flashes a colour for the pitch type as it leaves the hand: already in this game since the first research pass), hot and cold zones in nine parts of the strike zone, a pitching meter with a small green window, an owner mode, and a hitting and a pitching mini-game. I could not find a feature in it called a strike cam, so the one here is built from the name.

**From the fighter, as written:**
- **The three bunts carry the hitter's own move names** (`MOVES`, carried over whole from the fighter's `moves.js` by the extractor). Will's are TAP, SWIPE LEFT and FORCE PUSH; Louie's BORK, NIP and HELICOPTER TAIL; Gary's power bunt is YEP. Which three of their sixteen go on which bunt is ours (their Y for soft, X for aimed, back-X for power). They show on the buttons and on The League card.

**Ours:**
- **THE STRIKE CAM.** On a strikeout the game holds for a second, the camera comes round to the side of the plate, the zone lights red and the ball hangs where it crossed.
- **Hot and cold zones** (`hotCold` in `src/core.js`). Every hitter has two hot ninths and two cold ones, fixed per person: big hitters like it up, soft hands like it down. A bunt in a hot ninth comes off better, in a cold one worse. They tint the pad you aim with when you pitch, and the CPU pitches to your cold ones more as the difficulty goes up.
- **THE TRACKER.** A small zone in the corner shows where every pitch of this turn at the plate crossed, numbered: red a strike, green a ball, amber put in play, over the hitter's hot and cold ninths.

## Holding what they hold, and bodies in motion (seventeenth pass)

Will, Dec 11: "Keep developing and working on making sure everyone holds their bags right and their bodies look right in motion." Read here as bats and held items in general (Louie's bag of pate, Mama's bag, the cooler, the table), not only the bags.

All of this is ours; nothing canon changed.

- **A measuring tool** (`node test/audit.js [cm]`, page `test/audit.html`). For all 42, over time, through stance, squared to bunt at every aim, the carry to the plate, run, walk, windup, delivery, celebration, signature, mope, watching and the field poses, it measures: how far each gripping hand is from where it should be on the item, how deep the item goes into the head or the trunk, how deep a hand goes into the trunk or head, and how far a foot goes through the floor. Before this pass it found 109 cases over 2.5 cm. It now finds none over 1.5 cm.
- **The item settles in the hands every frame** (`holdItem` in `src/models.js`). If the pose leaves it inside the trunk or the head, or out of the other hand's reach, the right hand is moved until it is not. A wide thing held in both hands (table, cooler, keyboard, walker, car seat, the pate) is centred across the chest. On rails and legs each hand takes the one on its own side. On a plain handle the bottom hand takes it where it can reach.
- **Kyron's table** is 72 cm instead of 90, so both hands reach its legs. **Zeke** carries the keyboard hugged to the chest (a new carry) instead of under one arm with a hand that could not get there.
- **Nobody goes through the floor** (`applyPose`). Poses are written for a grown human's legs; the short, the scaled and the deep crouches are lifted until the lower foot, toes included, is on the ground. Laid out flat, the head stays above the floor and a hand that would go through it is planted on it.
- **The slide sits on the ground.** It used to hang in the air off one foot. Now: seat down, lead leg flat, other knee up, a hand down behind.
- **The dogs gallop on four legs.** Louie and Beef ran bent over with their front paws hanging at shin height. Hind legs fold under, front paws reach the ground through the stride.
- **Algo and The Feed** (cones, no legs) no longer tip over or sink when a pose asks them to dive or slide.

## The count after a foul, the dress, the box, between pitches, and what the bat does (eighteenth pass)

Will, Dec 11: "After a foul they'll walk back up and have no strikes. Also keep fixing Erin's dress it rolls up on her. Beef stands over the plate. Add between pitch animations. Pop ups more ways hits can happen more pitch types and what's missing."

All of this is ours except the house rule it repairs.

**Fixed:**
- **A foul keeps the count.** Every dead ball used to start a brand-new trip to the plate, so a foul with no strikes was wiped (balls too) and the walk-up played again. Will's rule is that a foul is always a strike. Now the same hitter stops, walks back to the box and stands in with the count as it was (`resumePA` in `src/core.js`). `node test/foul.js` plays 40 games and checks every foul. This makes strikeouts more common than they were.
- **Erin's dress** (and the Elder's, the Oracle's, Mort's). It turned with the thighs and shortened in a crouch, which rolled it up the legs. It now hangs plumb whatever the body does, keeps its length until the hem meets the floor, spreads over the lap in a crouch, and lies along the legs when she is laid out flat. Under a dress a knee no longer comes up past the lap.
- **Beef stood over the plate.** Anyone whose head or belly would hang over it (the dogs, Thorn, Merv) now sets up further back in the box by that much.

**Between pitches:**
- **The hitter** does one of nine things after a call, chosen by what the call was: steps out and takes a practice square, stares in, asks the wall, nods, looks at the ceiling, knocks the shoes with the bat, breathes, hitches up, checks the bat (`BTWL` in `src/models.js`).
- **The pitcher** is pleased with a strike (a small fist, flips the ball, rubs it up) and put out by a ball (hands on hips, kicks the floor, wipes the brow, rolls the neck).
- **The catcher** puts a sign down. **The fielders** clap after a strike, and the corners creep in as the pitcher winds. **The men on base** clap after a ball.

**What the bat does to it** (`kind` on the bunt, `TUNE.kind` to turn each up or down). Where the pitch was and how well it was timed decide whether you get the bunt you meant or one of these:
- **POP UP**: got under a high one. Usually caught. Indoors it can reach the joists, which is a live ball. Now and then it is **dropped**, and a dropped one is live.
- **CHOPPER**: a low one beaten into the floor; it comes up high and everybody waits.
- **LINE DRIVE**: a well-timed aimed bunt on a rope. A hit or caught, not much between.
- **BLOOPER**: a mistimed power bunt over the infield.
- **NUBBER**: off the end of the bat, slow, towards a line.
- **SPINNER**: rolls in a curve.
- **DEAD FISH**: the perfect soft bunt.
- **TIPPED BACK**: mostly a foul into the floor behind the plate, sometimes a pop the catcher gets under.

**Three more pitches**, for everyone: **SINKER** (falls off late), **SCREWBALL** (breaks the other way to the hook), **CHANGEUP** (looks like the heater, is not). Six and the signature. The CPU throws them, the Hitter's Eye colours them (off-speed green, breaking red, sinker pink), and the book counts them.

**What was missing** (my picks): the booth now calls a **SQUEEZE** when the man on third scores on a bunt, a **SACRIFICE** when the hitter is out and the others move up, a **DOUBLE PLAY**, and the **PAYOFF PITCH** at two balls and a strike.

**Numbers after this pass** (150 CPU games each): full field 2.74 runs a side, pitcher-only 3.59. Runners in pitcher-only were slowed a little (`srun` .86 to .83) because the new contact was worth more against one fielder.

## Trousers, and a bug hunt (nineteenth pass)

Will, Dec 11: "The dress is also rolled up her waist it looks funny. Start looking for bugs." Then: "Can dress people just wear pants that work with canon."

**Trousers (Will's call; the cut is ours).** The four people the fighter draws in a dress or a robe (Erin, the Elder, David the Oracle, Mort) play ball in trousers: same top, same colours, the trousers a darker cut of the same cloth, the gold cord kept as a belt, the hem's trim moved down to the cuffs, Erin's apron kept. The fighter's look data is not changed (`dress=1` is still what the roster says); `buildChar` in `src/models.js` dresses them for the league. The canon ledger has David in a dark teal robe; here that is a dark teal tunic and trousers. The Algorithm and The Feed have no legs and stay as they are. The dress code that was fixed in the last two passes is still there for those two.

**The bug hunt.** Three new tools, all ours:
- `node test/fuzz.js [games] [seed]` plays games with random "human" input on either or both sides, at uneven frame times, calling things at the wrong moment on purpose, and checks the game every frame: positions are numbers, outs, balls and strikes in range, one hitter, nobody sharing a base, bases and runners agree, the line score adds up, hits never exceed at-bats, the batting order is kept, every trip to the plate ends in something before the next starts, a half is three outs, nothing sticks for a minute.
- `node test/monkey.js [presses] [seed] [game]` opens the built page and presses whatever is on screen at random, in the menus or during a game, collecting page errors.
- `node test/foul.js` (last pass) checks the count after every foul.

**Found and fixed:**
- A windup could last forever. If a windup was started for a CPU pitcher that had not yet chosen a pitch, the release point was never set and the meter ran on. It now has a default.
- A pitch name the game does not know crashed the windup. It is refused now.
- The tracker counted a fouled bunt as two pitches, which put every later number on that hitter out by one. (This only showed once a foul stopped ending the turn.)
- A side's style taken from a book only knew the three old pitches; it now counts all six.

**Found nothing:** 300 fuzzed games over five seeds after those fixes, an eight-season franchise simulation, and about 950 random presses on the page (590 in menus and franchise, the rest during play).

## Controllers, two players, tired arms, replays, walk-ups (twentieth pass)

Will, Dec 11: "we need total 2-player control in franchise and main play ... this game needs to work on Xbox controller on desktop and work well and have good controls, like MVP 2005." Also: pitcher fatigue, replays, the four missing super cards, bats that do not cover the pitcher's face, tiny bats a little bigger ("the size of the bat shouldn't affect if it can get hit ... it's just all about aesthetics"), Louie's PATE label where it can be seen, the walk-up camera backed out on a phone, walk-ups of their own, more on the three stages. On a see-through bat: "I think that's stupid ... just make their batting stance change."

All ours except where it says.

**Controllers** (`src/pad.js`; any pad the browser's Gamepad API reports, laid out as on an Xbox pad the way MVP Baseball 2005 does it):
- Pitching: the stick aims. Every pitch has its own button and the same press starts the windup: A heater, X floater, B hook, Y sinker, LB screwball, RB changeup, RT signature. Any of them again in the green lets go.
- Hitting: A soft, X aimed, B power as the ball reaches the plate. LB and RB (or the stick) aim it. Y is the super.
- In the field: the four face buttons are the four bases (B first, Y second, X third, A home). RT tags. On the bases: A sends everybody one more.
- Menus: stick or d-pad moves, A presses, B goes back, START pauses. The pad rumbles are not wired to events yet.
- The hint line under the field shows the buttons when a pad is plugged in.

**Two players, one screen** (PLAY BALL, YOU BAT: 2 PLAYERS; in franchise, PLAYER 2 TAKES THE OTHER SIDE on the next-game card).
- A pad each is best. With one pad, player 1 has the keyboard. With none, both are on the keyboard (the hitter aims with , and . and sends runners with G).
- Same camera for both. Because the hitter is looking at the same screen, the pitcher's target and pitch are not drawn: the stick is the spot itself, and letting go is down the middle.
- The draft takes turns. Only player 1's play goes into the book on you.
- Not built: two people each running their own side in one franchise league. Player 2 is a guest in your games.

**Tired arms.** Every pitch counts against the arm; a big arm lasts longer. As it goes the green on the meter shrinks, the ball loses a little, and it goes where it likes. There is an arm bar under the hype bars. TIME OUT lets the side in the field send a hitter out to pitch (the pitcher bats in their place); the CPU does it once a game when its arm is gone. Everyone who pitches gets their own line in the box score and the franchise books; the win or loss goes to whoever started. In franchise an arm carries part of yesterday into today, so the same pitcher every game is tired by the middle innings, and CPU sides rest a sore one.

**Replays.** After a home run, a double play, a squeeze or a dropped pop up, the last few seconds are shown again at half speed from behind third. A tap, a key or A skips it.

**Bats and what they hold:**
- **Size is looks only.** Whether a bunt connects has never depended on the item; that is unchanged. The small ones are bigger in the hand: Ruby's toy car about double, Saphhy's visor, Bottie's mic, Todd's baton, Edric's stamp, Corbin's rose, Desmond's fork, Gvir's club, Mort's watch.
- **Louie's bag** is stood up on end and held by the crimp like a bat, so PATE faces the camera behind him instead of his chest.
- **Off the pitcher's face.** If from behind the plate a hitter's item sits across the pitcher's head, their stance changes for good: the item comes back and down and they stand a little further off. (It was see-through for about an hour. Will: no.)

**Walk-ups.** On a phone the walk-up is shot from further back, so the hitter comes up in the clear part of the screen above the card. Twenty-seven of them have a way of their own of coming to the plate (Will films his, Bibi does the royal wave, Mort checks the watch, Thorn shakes the floor, Louie prances), named on the card, with gold, petals, time or dust in the air for some, and they say their own canon hello more often.

**Super cards for the four the ledger had none for:** King Bibi, Ben Gvir, Byron, Kyron. The layout is ours; every word on them is one of their own lines, specials or super names from the fighter, as written.

**The wall behind the plate** in each room, which is what every walk-up is shot against: the league's bedsheet banner, the six places' pennants and the door up to the Hearth in the basement; the garage with a strike zone chalked on the door and MIND THE VAN in the side lot; the fireplace with the lantern on the mantel, the house rule in a frame and coats in the six places' colours in the living room. They face into the room only, so the camera behind the plate looks straight through them.

**Tests added:** `test/pad.js` (two pretend controllers through the menus and a two-player half inning), `test/replay.js`. The build now syntax-checks every source file and stops if one is broken.

## The trot, the rooms, two owners (twenty-first pass)

Will, Dec 11, picking from a list: "2 3 5 6". That was: lore animations in play; more on the three stages; two owners in one franchise; the smaller things (rumble, a replay switch, tired arms on the roster, the test that failed now and then).

All ours.

**The trot.** A home run used to end with everybody standing at the plate. Now whoever hit it goes round the bases, the runners ahead of them, and each of the 42 does it their own way (`TROT` and `TROTN` in `src/models.js`): Marcus counts the money, Bottie does it in right angles, Byron folds his arms and looks down on it, Mort taps the watch, Louie has the zoomies. The camera goes round with them from inside the diamond and the booth says what the trot is. Correction to what I told Will: the strikeout reaction was already one each (the 42 mopes from the tenth pass), so that half of the item was already there.

**The rooms.**
- Things that move. Basement: the box fan on the bench, a bulb swinging on its cord, the drip Marcus says is fine. Side lot: a plane going over, a duck going round the paddling pool. Living room: the robot hoover doing its rounds, the pendulum clock.
- One more thing to hit in each: the paint cans, the paddling pool, the coffee table. They are in `obs` in `src/core.js`, so a ball off one is live like the rest of the furniture.
- The light follows the game (`mood` on each room). By the last inning the basement windows are dark and the bulbs flicker; the side lot has gone to dusk with the lanterns on and the Dome showing; it is night in the living room window and the lamp and the TV light the room.

**Two owners in one league** (FRANCHISE, A SECOND OWNER on the new-league screen).
- Each owner drafts their own side (the first pick is still the GM), signs, cuts, trades with the CPU sides, sets who throws, and has their own book as the one in charge, firings included.
- The office changes hands by itself: in the draft to whoever's pick it is, in the season to whoever has not played today, in the playoffs to whoever's game it is. There is a HAND OVER button as well.
- A day does not turn over until both owners' games are in. When the two meet they play each other, a pad each, pitch hidden.
- SIM IT sims only the game of whoever is in the office. SIM TO THE PLAYOFFS plays both out.
- Not built: trades between the two owners (they can each trade with the CPU sides), and trade offers come only to whoever is in the office.
- A league made before this pass is a one-owner league and is untouched. `node test/owners.js` runs three two-owner seasons and checks the books; it also checks a one-owner league still turns its days over.

**The smaller things.** The pad rumbles on letting go, on contact (more on a perfect one), on a strikeout, an out, a catch, and both pads on a home run. REPLAYS ON/OFF is on the PLAY BALL screen. Arms that are tired or sore from yesterday are tagged on the franchise roster. The franchise page test no longer clicks a button that is being redrawn.

## Lights, liners, close plays, hands on the ball (twenty-second pass)

Will, Dec 11, after playing: "I had the lights start flashing in the 6th and 7th inning. I didn't like that. Also, way too many hits are just line drives back to the pitcher. And the out detection, sometimes they look safe when they get out. Also, we should focus more on making the fielding look good too, like the ball and how the players interact with it."

All ours.

- **No flashing.** The basement bulbs flickered late in the game. Gone. The light still changes through the game; it does not flash.
- **Liners back at the pitcher.** Three causes, three changes.
  - With the aim left in the middle, every well-timed bunt went dead straight back. Now the middle goes with the pitch: an inside one is pulled, an outside one pushed, one down the pipe goes 8 degrees or more to one side. With the aim set, the pitch still nudges it a little.
  - A power bunt that was not perfect came off on a line at chest height. It is mostly on the floor now.
  - A hard one that does go back at the man who just threw it is no longer an automatic catch: he snags it some of the time (better hands, more often), and otherwise it goes OFF THE PITCHER and is live.
  - Measured over 60 CPU games with only the pitcher fielding: drives caught by the pitcher went from 92 to 19, with 47 off him. Pop ups are still his.
- **Looking safe and being out.** Two causes.
  - A slide was drawn from the hips, so the lead foot was on the bag half a metre before the runner was. The body is now set back so the foot is where the runner is.
  - The tie goes to the runner: within 28 cm of the bag when the ball gets there, he is in (`TUNE.tie`). A play that close either way gets BANG-BANG PLAY or BEAT IT BY A STEP, and a replay. Tags need to be a little closer than they did (50 cm, was 62).
- **Fielding.** Whoever is near a loose ball gets down to it or up to it, and their hand goes to where the ball is: on the floor for a grounder, over the head for a fly, out in front for a throw coming in. A picked-up ball goes off the floor into the hand instead of appearing at the shins, and a thrown one leaves from the hand that threw it. The ball has stitches and turns as it goes.

Scoring after this (120 CPU games each): 2.97 runs a side full field, 3.51 pitcher-only.

## The run to first, feedback, the restat, the fighter's endings (twenty-third pass)

Will, Dec 11: "Runners like slow down on the way to first idk why but I don't like how that looks. Need more hit feedback, timing feedback, the strike cam, more replays, more canon and lore. Also make the big guys worse and restat the players. Louie is good don't change him. But reconsider the rest."

**The run to first.** Found it: the hitter was drawn cutting from the box onto the baseline over the first few steps, which covered half as much ground again as the rest of the run, so they started quick and then looked to ease up. It is now one straight line from the box to the bag at one speed. Nobody slides into first any more either; you run through it.

**The restat (ours, at Will's say-so).** The five numbers were worked out from the fighter's power, speed and health, and came out lopsided: ten of them hit as hard as anybody alive and could not bunt at all, and the two biggest bodies in the game had the best arm and the best hands. They are now set by hand from who each of them is (`RESTAT` in `src/core.js`). The big ones (Thorn, Merv, Byron, Kyron, Hank, Gary, the Algorithm, the Feed) hit it hard and do little else well: slow, heavy-handed, short on touch. Louie is not in the table; his numbers are the old ones, untouched. The fighter's own numbers in `src/roster.js` are not changed.

**Feedback.**
- **The timing bar.** After every bunt, a bar shows where in the window you were, how many milliseconds early or late, what you made of it (PERFECT, SQUARE, SOLID, GOT A PIECE, WEAK, or why you missed), how hard it came off and what kind of ball it is.
- **Contact.** A ring off the bat, bigger and whiter the squarer it was hit; a knock to the camera on the hard ones; a held frame on a solid one.
- **Taking a pitch.** GOOD EYE when you lay off one that just missed. The booth says so when a called strike caught the corner.
- **On the hill.** Every release says how it was let go: IN THE GREEN, A LITTLE EARLY, A LITTLE LATE.
- **The strike cam** now runs, shorter, on every strike taken looking, not only the last one.
- **Replays** also follow a ground rule double, a leaping catch, a liner or blooper caught, one off the pitcher, and a tag at the plate. And any play can be seen again while the ball is dead: the SEE IT AGAIN button, R, or X on a pad.

**From the fighter:** each of the 42 has an Arcade ending there (`endings.js`, a title and a paragraph). They are carried over whole by the extractor as `ENDING`. That file says of itself that the endings were written for the fighter and are **not canon**; they are shown here as what they are: on each one's page in THE LEAGUE, and under the player of the game after a win.

Scoring after the restat (150 CPU games each): 2.70 runs a side full field, 3.10 pitcher-only.

## More to say, and banter (twenty-fourth pass)

Will, Dec 11: "Give everybody more lines that they say. There's a lot of floor to draw from. Banter. And more." ("Floor" read as "lore".)

**From the fighter, as written, not used here before** (the extractor now carries them; `node tools/extract-roster.js data.js lines.js fight.js moves.js endings.js pod.js`):
- The rest of what the show's cast say (`lines.js` `MBL`): what they say after a win, what they shout at the crowd, and the ones for after dark. Nothing is sanitized; they are in as written.
- **The Screwdriver Podcast** (`pod.js` `POD`): Bobby and a guest, a sheet for each of the 42.
- **Brick's J lines** (`JL`): the twelve, what J means (fourteen answers), and what Zeke, Mort, Glenn and Marcus say back.
- **The manosphere questions** (`MIS`) that Kyron and Byron ask, and what June, Trish, Mama and Erin answer.
- **The HASBARA desk's talking points** (`HBTP`), which are Zeke's.
- That takes the fighter's lines in use here from about 370 to 636, plus 184 podcast lines.

**Ours (`src/lines2.js`, kept apart from the fighter's file and marked):** 714 new lines, for the same people at a ball game instead of a fight. Each of the 42 has lines for stepping in, reaching base, a home run, being put out, striking out, striking somebody out, giving one up, and watching from the bench. Written from who the fighter says they are. The ones who only ever say one thing still only say that thing (Corbin, Desmond, Derek, Gary, the dogs, the babies). **King Bibi and Ben Gvir get no new words:** every line of theirs is one of their own from the fighter, word for word, put to a new moment; the build check confirms it.

**When they talk.** More often than before: on the way up, on a hit, a home run, an out, a strikeout (either side of it), and from the bench every eight to seventeen seconds instead of thirteen to twenty-five. A line is their own or one of ours, half and half, and never the same one twice running.

**Banter.** Two people, one line each, between pitches and out front between innings. In order of how they are found:
- opposites: the fighter's VS lines;
- Bobby and anybody: a question and answer off that guest's podcast sheet;
- Brick and anybody: a J line and what comes back, or somebody asking what J stands for and Brick telling them;
- Kyron or Byron and June, Trish, Mama or Erin: the question and her answer;
- anybody with a line about somebody on the other side, and that somebody's reply.
`node test/lines.js` checks every line resolves for everybody and that banter finds an exchange in 300 random rooms of ten.

## Who they are standing still (twenty-fifth pass)

Will, Dec 11: "keep giving more personality to all the characters. Keep improving their models."

Looked at all 42 side by side first. Three things stood out: every one of them stood exactly the same way, every face rested in the same expression, and they all had the same black shoes and two fists. All four tables below are ours and live in `src/models.js`; the fighter's look data is not touched.

- **Posture** (`POSTURE`). Each has their own way of standing, laid over every pose they are ever in while upright: Marcus and Brick chest out with the elbows wide, Zeke and Derek slouched, Bibi and the Oracle chin up, Byron with his arms half folded, Mama with her weight on one hip. And their own fidget: Ruby bounces, Trish and Todd jitter, the Elder and Pappy have a small tremor, Gary barely moves, Bottie does not move at all. Everybody breathes.
- **Resting faces** (`FACEP`). Brows (stern, worried, raised, one up), lids that hang for the tired, the bored and the smug, and new mouths (smirk, pout, a small o), plus bags under the eyes, freckles and stubble where they fit. Bibi scowls, Mama and Trish look like they have been up since four, the Oracle and Mort look down their noses, Todd looks worried, Vern and Gary can barely keep their eyes open.
- **Shoes** (`SHOE`). Sneakers with a toe cap and laces (Nexx's pink, Volt's lime), work boots that come up the ankle (Marcus, Brick, Ranger, Hank), shined dress shoes (Bibi, Glenn, Kyron), Erin's green garden clogs, slippers for the Elder and Pappy.
- **Hands** (`RELAX`). Empty hands hang a little open instead of every hand being a fist; how open is theirs (Kael's nearly shut, Thorn's and the babies' wide open). A grip closes them.
- **In the box** (`MYBITS`). The business a hitter does while waiting used to be dealt out by what they held, so everyone with a two-handed bat did the same eleven things. Twenty-nine of them now have three of their own.

## The Hitter's Eye, the desktop and the controller, and sound (twenty-sixth pass)

Will, Dec 11: "I know you did the hitter's eye for pitching, but I think it should be more like MVP, where it shows a color so you can like learn the different pitches" and "you also just need to do a playing on an Xbox controller desktop pass ... I haven't played or seen desktop screenshots to know how we aim the ball, how we hit, which the buttons are." This came in the middle of a list (sound; each one's own way of fielding; trades between two owners; faces for the dogs, robots and big ones; a stats screen). Sound was already built and is in. The other four are not started.

**The Hitter's Eye** (after MVP Baseball 2005; white for the heater and red for the hook as there, the rest ours so all seven can be told apart; `EYECOL` in `src/core.js`).
- Every pitch has its own colour now. Before, the floater and changeup shared one and the hook and screwball another.
- The colour goes off like a flashbulb at the pitcher's hand and rides the ball out, brighter than before. It shows for longer on ROOKIE than VETERAN, and briefly on LEGEND (it used to be off there).
- A key to the colours is on screen while you are hitting, the pitch buttons carry the same colours when you pitch, and after every pitch it says which one that was, in its colour. That is how you learn them.

**Desktop with a controller.** `node test/desktop.js <dir>` plays the game at 1280x720 with a pretend pad plugged in and saves a screenshot of each thing a player does; those are what Will was sent.
- Every button on screen wears the pad button that does it, in that button's colour (green A, red B, blue X, yellow Y). The fielding buttons already sat in the same diamond as the pad's face buttons.
- **CONTROLS**, from the title and from TIME OUT: every action with its pad button and its key.
- Found by looking at the screenshots: from behind the plate on a wide screen the catcher's back filled the middle of the picture, over the plate, the aim arrow and half the zone. From that camera you are looking through his eyes now and he is not drawn; every other camera shows him. And the walk-up card sat on top of the hitter; on a wide screen it is on the right.

**Sound** (all synthesized, `src/audio.js`). Each thing they bunt with sounds like what it is made of (wood knocks, metal rings, plastic clacks, the sock and the bag thump, the hourglass chimes, the plunger squeaks), brighter and louder the squarer it is hit. Everyone has a voice for their speech cards: a few notes, the same voice every time, high for the babies, low for the big ones, square for the robots, a bark for the dogs. The room has a murmur that swells with the spot, and each place has its own: the basement hums and drips, the side lot has birds and then crickets as it gets dark, the living room has the clock.

## The rest of the list: their own way in the field, owner trades, new faces, your record (twenty-seventh pass)

Will, Dec 11: "6 7 8 10 11", then "Keep going". Six (sound) went in with the pass above; these are the other four. **All of it is ours**; none of it is canon, and none of it is in the generated `src/roster.js`.

**Their own way of throwing and of waiting** (`THROWS`, `THROWK`, `READYS`, `READYK` in `src/models.js`; the view asks `throwOf(c)` and `readyOf(c)`). Looks only: how hard and how true a throw is still comes from the numbers.
- Eight throws: over the top, sidearm, underhand (the dogs, Derek, Gary), a shot put (Bibi, the two shells, Byron, Kyron), a lob (the old and the small), the robots' piston, a wrist flick (Mama, Edric, the two eyes) and a sling.
- Six ways of waiting for the ball: set, hands on knees, arms folded, bouncing, down low, and dead still (the robots and the eyes).

**Trades between the two owners** (`trade` and `answerProp` in `src/franchise.js`; the card is in `frMain` in `src/frui.js`). An offer to the other owner's club is no longer judged by the machine. It goes onto their desk, they find it when the office is theirs, and they take it or turn it down. The money still has to work before it can be sent.

**Faces for the ones who are not people** (`faceTex` in `src/models.js`).
- The robots' screens were one fixed picture. Bottie and Cache now blink, grin, sulk, grit and talk on them.
- Louie has his smile with the tongue showing. Beef has a heavy brow, jowls and two bottom teeth.
- Thorn's brows tip up in the middle. Merv's eyes are half shut.
- The Algorithm and the Feed are no longer the same eye in two colours: the Algorithm's has a ring in the iris like a lens, the Feed's pupil is a pinprick under a worried crease. Both have lids now, so they blink, narrow and droop.

**YOUR RECORD**, from the title. Single games only; franchise games stay in the franchise. Won and lost, the run you are on, runs for and against, a line per room, who has hit and who has pitched for you, and the last twelve games one by one. WIPE THE RECORD asks twice. Games played before this pass count in the totals but are not in the game-by-game list, and their strikeouts and pitch counts show as a dash.

Checked on this build, all headless: `test/record.js` (new: two games played out, the screen read back at 390 wide and at 1280, the wipe), `test/owners-page.js` (now offers a trade across, turns one down and takes one), `test/owners.js 3`, `test/full.js` at 390x844, `test/play.js`, `test/franchise-page.js`, `test/pad.js`, `test/replay.js`, `test/lines.js`, `test/desktop.js`, `test/audit.js 1.5` (0 over), `test/fuzz.js 30 71`, `test/franchise.js 3`, `test/foul.js`, `test/soak.js 60` (no jams, 2.70 runs a team). The new faces, four of the throws and three of the waiting stances were looked at in stills.

## Bigger rooms, looser timing, and what the TV showed (twenty-eighth pass)

Will, Dec 11, after playing on the TV with the controller: "the fields need to be wider and deeper, but we need to keep the gameplay speed the same", "loosen the timing window a little bit for bunts", the hitter's-eye colours "all just kind of glow", the meter for pitching "above their head too", "Beef's bat goes over the strike zone", Thornback and Merv "just a little smaller", on short hits toward first "everyone slows down and then they speed up", and three photos of menus where the characters were cut off. **All of this is ours.**

**Bigger rooms** (`GROW`, `RMX`, `RMZ` in `src/core.js`). Every room is 3.2 m wider and about 2.8 m deeper. The bases, the mound and every running, fielding and ball speed are what they were.
- The furniture was placed by hand against the old walls. Anything that stood by a side wall or the far wall is carried out with that wall when the room is built (`setArena` in `src/view.js`); the obstacles in the rules move the same way. Wall art keeps its place across the end walls. The side lot's van, trees, pole and sign went back with the fence.
- The field camera sits a little further back.
- A perfect power bunt carries about a fifth further in the pitcher-only game (`TUNE.spow` .92 to 1.12), because the far walls are that much further away and home runs had nearly stopped.

**Looser timing** (`TUNE.win` in `src/core.js`): a first increment. Every bunt window is 12% wider; wider again for a person (ROOKIE 1.45 to 1.55, VETERAN 1.15 to 1.25, LEGEND 1 to 1.08); the perfect window .03 s to .036 s; and a bunt goes bad more slowly as it gets off time (it was a straight line, so half-late was half-quality; now half-late keeps about two thirds).

**Off the mark.** Nothing was changing the game's speed on short hits toward first (measured frame by frame). What was there: after contact the pitcher stood still for his reaction time and then ran flat out from the first frame, and the hitter did the same out of the box. On that play those two are the whole picture. Both are now drawn building up to speed, arriving where the rules have them at the moment the rules have them there, so who is safe does not change.

**The Hitter's Eye you can read.** The colour was additive light on a cream ball and washed out. While the eye is open the ball itself is painted the pitch's colour and wears a flat disc of it with a dark rim.

**The meter over the pitcher.** The same windup meter, with its green, floats over the pitcher's head while you wind up.

**Beef** shakes the sock up by his shoulder instead of holding it out across the plate. **Thorn and Merv** stand about 1.15 (were 1.26 and 1.30); looks only.

**Wide screens.** On the title the two on the floor stood behind the logo; in the draft whoever you picked had their head behind the heading. The title is two columns on a wide screen, and the view fits whoever is on the floor into the space the menu leaves for them (`View.fitEl`). Phones are as they were.

What it did to the game, pitcher-only, machine against machine, 150 games: 3.10 runs a team before, 3.82 now; batting average .317 to .349; home runs .27 a game to .37; ground rule doubles about the same (3.2 to 3.3). The rooms alone barely moved scoring; most of the rise is the timing.

Checked on this build, all headless, no page errors: `test/full.js` 390x844, `test/play.js`, `test/pad.js`, `test/desktop.js`, `test/franchise-page.js`, `test/owners-page.js`, `test/replay.js`, `test/record.js`, `test/lines.js`, `test/audit.js 1.5` (0 over), `test/fuzz.js 30 71`, `test/franchise.js 3`, `test/owners.js 3`, `test/foul.js`, both soaks (no jams). Each room was looked at from above and from three sides, and in the batting and field cameras on a wide screen and a phone.

## Three pitches each, four pitchers with their own stuff, feet on bags, the house in play (twenty-ninth pass)

Will, Dec 11: "Hitting felt better. And fields. Next dig thru lore and use context to evolve a couple pitchers. Will, Zeke, brick, Corbin. Go back to 3 pitches and their unique pitch ... The house is in play in the alley level write it on the walls a hitter or runner should walk back to the group not disappear. Base running needs a total pass and hit detection on bases with fielders and the foot's actual hit box ... A player who gets a super should get an extra strike ... the aim bunt could be a different type of bunt action because the two other work with aim."

**Everything here is ours** except the names quoted from the fighter (move names, specials, things they say), which are used as written.

**Three and their own** (`REP`, `repOf` in `src/core.js`). Every pitcher throws three of the six pitches, and their signature. Which three is ours, chosen for who they are. The buttons, the controller (A, X, B, then Y or RT for the signature), keys 1 to 4, the machine's pitch calling and the colour key all follow the pitcher. The key on screen while you hit now lists only what this pitcher throws.

**The four on the hill** (`ACE` in `src/core.js`). Their three pitches wear names from their own move lists, and each has something that is only true when they pitch:
- **Will**: FORCE PUSH (heater), ROLLBACK (changeup), MERGE CONFLICT (screwball). *CTRL C, CTRL V*: the same pitch twice running, and the second goes right where he puts it.
- **Zeke**: PUSH TO PROD (heater), ALT F4 (sinker), BETA (floater). *SHIPS IT BROKEN*: everything is quicker than it should be, and wilder. His signature SHIP IT has its own flight: it gets most of the way, hangs, then arrives all at once.
- **Brick**: ALL GAS, BRO (heater), FULL FLUSH (sinker), BACKFLOW (hook). *I AM THE HOUSE*: the quickest heater in the league, costing his arm half again; and with him pitching a tie at the bag goes to the house ("TIE GOES TO THE HOUSE. HOUSE RULES, BRO. I AM THE HOUSE.").
- **Corbin**: FOR YOU (floater), LEAN IN (hook), WINK (changeup). *...CAN I GET A KISS?*: every pitch the hitter lets go by, the next is closer to where he wants it. His signature is blown in: one long sweep out wide and back.

**The super gives a third strike** for the rest of that trip to the plate. A third dot lights in the count.

**The middle bunt is a DRAG** (was AIMED; soft and power already go where you aim). Bunted on the run: quickest out of the box, a medium roll, toward first unless pointed elsewhere, a tighter window than the soft one. Inside the code it is still `aim`, so the books and saves carry over.

**The house is in play** in the side lot. Off either house, fair, is a live ball; it is painted on both. Only the back fence is a ground rule double now.

**Feet and bags** (`BAG`, `reachRun`, `reachFld`, `reachTag`, `cvpos` in `src/core.js`). An out at a base is decided by feet: the runner has it when his front foot can reach the bag, the fielder when his can, and a tag is as long as the arm. All three go by the character's size. A fielder taking a throw stands beside the bag with a foot on it, not on top of it.

**Running** (`src/view.js`). Runners round a bag they are going through instead of turning a square corner. The hitter runs through first, pulls up down the line and walks back. A fielder who beats the runner to the bag plants a foot on it and shows the ball. And nobody disappears: an out takes it in where he stands, then walks back, and the bench shuffles along on foot when somebody leaves it.

**A little reading first.** From Backyard Baseball: named trick pitches and a shorter list of pitches per kid, which is where "three and their own" already pointed. From Banana Ball: the search confirmed the two-hour limit, a point for winning an inning, and a fan catching a foul being an out; that it bans bunting is from memory, and is the joke this league is the other side of. Nothing was copied from either.

Pitcher-only, machine against machine, 200 games: 4.09 runs a team (3.82 before), average .347, home runs .44 a game. The drag bunt is a hit 54% of the time, the soft one 49%, power 40% with the extra bases.

Checked on this build, all headless, no page errors: `test/full.js` 390x844, `test/play.js`, `test/pad.js`, `test/desktop.js`, `test/franchise-page.js`, `test/owners-page.js`, `test/replay.js`, `test/record.js`, `test/lines.js`, `test/audit.js 1.5` (0 over), `test/fuzz.js` (two seeds, 70 games, nothing found; it now knows about the third strike), `test/franchise.js 3`, `test/owners.js 3`, `test/foul.js`, both soaks (no jams).

## Getting there on foot, and a bunt you can see (thirtieth pass)

Will, Dec 12: "Add missing animations." **Ours.**

To find them, `node test/jumps.js [games] [solo|full]` (new) plays games in the page and writes down every time a drawn character moves further in one frame than anybody can run, or vanishes. Before this pass it found, in three games: the pitcher put back on the mound after every play (141 times, up to 7.7 m), the next hitter appearing at the start of his walk-up (143, up to 4.8 m, and 9.7 m when he had been standing on a base his ghost took over), runners put back on their base after a foul or a caught fly, put on second by a ground rule double, moved up by a walk or a wild pitch, and anybody who scored placed where the side gathers.

All of those are one thing, and `goto()` in `src/view.js` is the fix: if he was somewhere else last frame, he takes a step toward where he belongs. So now:
- the pitcher jogs back to the mound, and a new pitcher comes in from the wall on foot;
- the next hitter walks up from wherever he is standing, at a run if it is a long way;
- runners walk back to their base after a foul, jog to the base a call gives them, and jog off to the others when they score;
- a fielder steps across to the bag for a throw.

**The bunt.** A person's bunt happened on the frame the button went down and the hitter was running on the next, so there was never a bunt to see. For a quarter of a second he now squares and pushes it with the thing still in his hands, and lets go of it after. **The drag** has its own: turned up the line and striding as he does it.

**The two new signatures have something to look at**: Zeke's SHIP IT throws bits of itself about while it hangs; Corbin's leaves petals.

After: no jumps during play in three games with just the pitcher or three with fielders. What is left is at the cut between half innings, where both sides are simply in their new places when the camera comes back, the catcher being left out of the wide-screen batting view on purpose, and a lantern ghost going out when its man comes home.

Checked on this build, headless, no page errors: `test/full.js` 390x844, `test/play.js`, `test/pad.js`, `test/desktop.js`, `test/franchise-page.js`, `test/owners-page.js`, `test/replay.js`, `test/record.js`, `test/lines.js`, `test/audit.js 1.5` (0 over), `test/fuzz.js 20 71` (nothing found), pitcher-only soak 60 games (no jams, 4.17 runs a team). The soft and drag bunts were looked at frame by frame from behind the plate.

## More on foot, and more of the world (thirty-first pass)

Will, Dec 12: "Keep adding missing animations and more like world building and presentation value."

**Animations (ours).**
- **Taking the field.** After the break between halves the two sides are no longer simply in their places: the pitcher jogs out to the mound and the rest walk to their walls from where they stood during the break. `test/jumps.js` now finds no jumps at the start of a half either; what is left is the one cut into the break.
- **The power bunt** has its own motion: he steps into it and the shoulders come through.
- **Safe.** On a close one that goes his way the runner puts his arms out and says so himself.
- **High-fives.** Whoever has just scored walks down the line with a hand up, and each one he passes puts one up.
- The hit word no longer lands on the hitter on a wide screen, and comes a beat after contact, so the bunt can be seen.

**World building.**
- **WHERE THEY ARE FROM**, from THE LEAGUE. Every place in the two casts' worlds, the line under its name, the word the fighter says when you go off its edge, and who in this league calls it home. All of it is the fighter's data as written (`STG` in `lanternbay/src/data.js`), carried into the generated `src/roster.js` as `HOMES` by `tools/extract-roster.js`. The regenerated file was checked to be the old one plus that one constant.
- **The read.** Mistake Bay is the show, and between halves one of the Bay's own places gets its name read out with its own line: "THE TOP OF THE 1ST WAS BROUGHT TO YOU BY MORT'S CELLAR OF GOLD. THE FIGHTING PIT UNDER THE CELLAR. BY APPOINTMENT." The places and lines are canon; reading them out as sponsors is ours.
- **The neighbour** (ours). When a ball comes off the neighbour's house the dark window lights and somebody stands in it with their arms folded for a few seconds. The booth says not to look.
- **The four pitchers say their thing when it happens.** Will's CTRL C, CTRL V flashes when the repeat lands. Corbin asks "CAN I GET A KISS?" each time the hitter takes one, and "...CAN I GET A KISS?" the third time. Brick says "TIE GOES TO THE HOUSE. HOUSE RULES, BRO. I AM THE HOUSE." when a tie goes his way. The lines are theirs.

**Presentation.**
- **The gun.** After every pitch, with its name and colour, how fast it really went from the mound to the plate. It is a basement; the heater is in the teens.

Checked on this build, headless, no page errors: `test/full.js` 390x844, `test/play.js`, `test/pad.js`, `test/desktop.js`, `test/franchise-page.js`, `test/owners-page.js`, `test/replay.js`, `test/record.js`, `test/lines.js`, `test/fuzz.js 30 71` (nothing found), `test/franchise.js 3`, `test/owners.js 3`, `test/foul.js`, pitcher-only soak 100 games (no jams, 4.04 runs a team), `test/jumps.js 3 solo`. The places page was looked at on a phone screen and the neighbour's window from close up.

## A nicer map, joints, weight, and the take (thirty-second pass)

Will, Dec 12: "The where they are from is cool but I think it could be nicer can you keep working on animations and character models improving them."

**WHERE THEY ARE FROM, again.** Each place now has a plan of itself drawn from the fighter's own numbers: its true proportions (or a circle for the round ones), a solid line where there is a wall and a broken one where you can go off. Each side has its own header, the places with people in the league come first with their faces, and the rest are listed smaller under "also on the map". Tap a face to read about them. Two columns on a wide screen. The shapes and edges come over in `HOMES` through `tools/extract-roster.js`; the regenerated `src/roster.js` was checked to differ from the last one only in that constant.

**Models (ours).** Knees and elbows. The thigh and shin were two tubes meeting at a seam, and a bent leg showed the gap; the same at the arm. A round joint the colour of the limb closes both. The robots already had theirs.

**Animations (ours).**
- **Weight.** Nobody leaned: a man went from standing to flat out with his back straight and stopped the same way. The body now goes with the change of speed, forward into a start and back on the heels pulling up (`applyPose` in `src/models.js`). It applies to everyone, everywhere they run.
- **The take.** A hitter who let a pitch go did nothing. Now he leans back off an inside one and steps off a really inside one, ducks a high one, and lifts the front foot over one in the dirt.
- **The scoop.** A fielder no longer stops dead to pick the ball up: his weight carries him a step over it and back as he comes up with it. The rules still give him the same time.

Checked on this build, headless, no page errors: `test/full.js` 390x844, `test/play.js`, `test/pad.js`, `test/desktop.js`, `test/franchise-page.js`, `test/owners-page.js`, `test/replay.js`, `test/record.js`, `test/lines.js`, `test/audit.js 1.5` (0 over), `test/fuzz.js 20 71` (nothing found), `test/jumps.js 3 solo` (no jumps in play), pitcher-only soak 60 games (no jams, 4.17 runs a team). The places page was looked at on a phone and a wide screen; the knees and elbows in stills of four people crouched and eight running.

## The last out, off the field, dust, and more on the screen (thirty-third pass)

Will, Dec 12: "Keep working on animations and presentation." **Ours.**

**Animations.**
- **The last out.** The game ended and everybody stood where they were while the camera went round. Now the side that won runs to the mound with its hands up and jumps about on it, and the side that lost walks to its wall and stands there with its head down. A tie: nobody does anything.
- **Off the field.** On the third out the pitcher starts for the wall instead of waiting for the cut.
- **Dust.** Every stride kicks something up: dust off the basement floor, bits of grass in the side lot. The living room floor is clean.

**Presentation.**
- **Which half it is.** Each half after the first opens with TOP or BOTTOM OF THE nth and the score, and LAST INNING or LAST UPS when it is.
- **The scorebug jumps** when a run goes up.
- **Home runs are measured**: the call carries how far it went, in feet.
- **Off the bat**: the line under the timing bar already gave the speed; it gives the angle now too.
- **Things worth saying once.** The booth notes a hitter's third hit, a second home run, and a pitcher's fifth and eighth strikeout.

Checked on this build, headless, no page errors: `test/full.js` 390x844, `test/play.js`, `test/pad.js`, `test/desktop.js`, `test/franchise-page.js`, `test/owners-page.js`, `test/replay.js`, `test/record.js`, `test/lines.js`, `test/fuzz.js 20 71` (nothing found), `test/foul.js`, `test/jumps.js 3 solo` (no jumps in play), pitcher-only soak 60 games (no jams, 4.17 runs a team). The end-of-game scene was looked at in one still (the winners at the mound).

## The menu on a phone, and three more small motions (thirty-fourth pass)

Will, Dec 12: "Can't see menu on mobile now keep animating."

**The phone.** I could not make the menu disappear entirely on an emulated iPhone, so this fixes what was found there rather than a confirmed cause:
- **The title had grown taller than a phone.** With five small buttons it needed 793 px on a 664 px screen (less inside an app with its own bars), so the bottom of the menu was off the screen. The floor where the two of them stand now takes whatever room is left instead of a fixed quarter of the screen, the small buttons sit three and two, and on a short screen the logo and big buttons give a little. It fits with nothing cut off at 760, 664, 560 and 520 px tall. The two on the floor are fitted into that space on a phone as well.
- **After a game, the title had the finished game still going on behind it**, the end-of-game huddle close to the camera and across the logo. The title clears it now.
- A super card left up from the last hitter sat on top of the between-halves card. It is taken down at the break.
- WIND UP ran 6 px off the right edge of a phone. It does not now.
- The names on the relief buttons ran into the numbers after them.

**Animations (ours).**
- A fielder who catches one on the fly holds it up where everybody can see it.
- A lantern ghost holding a base hangs over the bag instead of standing on it.

Checked on this build, headless, no page errors: `test/full.js` 390x844, `test/play.js`, `test/pad.js`, `test/desktop.js`, `test/franchise-page.js`, `test/owners-page.js`, `test/replay.js`, `test/record.js`, `test/lines.js`, `test/jumps.js 2 solo`. The title was looked at on an emulated iPhone at four heights and on a wide screen; the pitching and batting controls, TIME OUT, the break card and the end-of-game screen on the emulated iPhone.

## A new ball, a tired arm, and how it is shown (thirty-fifth pass)

Will, Dec 12: "Keep animating and adding presentation." **Ours.**

`test/jumps.js` watches the ball now as well as the people. It found two things: after every play that ended with the ball somewhere else, the ball was simply in the pitcher's hand again; and a pitch that was taken went from the plate to the floor behind it in no time.

**Animations.**
- **A new ball.** Somebody along the wall lobs one in after a play, with a throw of their own, and the pitcher catches it.
- **Past the hitter.** A taken pitch carries on past him and bounces on the floor behind; with a catcher it goes into the glove from where it crossed.
- **A tired arm shows.** As the pitcher's arm goes he blows between pitches, bent over, and when it is nearly gone his hands go to his knees.
- **He looks the runner back.** With somebody on, the pitcher has a look at them before he goes.

**Presentation.**
- **The camera leans in** behind the plate as the windup builds, and further on the pitch that could be strike three.
- **A close play holds for a moment** and leaves a ring on the bag, green if he beat it and red if he did not, so you can see who got there.
- **Replays are shown between two black bars.**

Checked on this build, headless, no page errors: `test/full.js` 390x844, `test/play.js`, `test/pad.js`, `test/desktop.js`, `test/franchise-page.js`, `test/owners-page.js`, `test/replay.js`, `test/record.js`, `test/lines.js`, `test/fuzz.js 20 71` (nothing found), `test/jumps.js` (three games with just the pitcher, two with fielders: no jumps in play, ball included), pitcher-only soak 60 games (no jams, 4.17 runs a team).

## Looked at, and everybody names their own pitches (thirty-sixth pass)

Will, Dec 12: "Keep developing."

**Looking at what had only been measured.** A tool to look at a chosen moment from a chosen camera (kept in the scratchpad, not the repo) was pointed at things earlier passes added without watching:
- the bunt and the lean out of the box: the hitter squares, lets go of the bat, and leans into the run; the pitcher leans into his;
- a new ball being lobbed in from the wall and the pitcher turning to catch it;
- the end of a game: the winners run to the mound with their hands up and jump about, the losers stand along their wall;
- the hitter's take on an inside pitch (it is slight);
- the between-halves card with the place being read out, and the end-of-game screen on a wide screen.
Nothing needed fixing in those. The high-fives were not caught: nobody scored in the game the tool played.

**Everybody names their own** (`pitchName`, `PNI` in `src/core.js`). The four on the hill had their pitches named from their move lists by hand; the other 38 now take theirs from their own lists too, three of the sixteen names the fighter gives each of them and never the ones already on their bunts. Erin throws WEEDING, TRANSPLANT and OFF MY BEDS; Bibi throws NO COMMENT, I ALWAYS COME BACK and MY OWN GUY. The plain name is still shown underneath and the colours are what you learn. The names are theirs, as written; which name goes on which pitch is ours.

**Wording.** "THAT WAS X · HIS HEATER" said "his" of whoever was pitching; it says "THE HEATER". "GIVES HIMSELF UP" on a squeeze is "GIVES UP THE OUT". One quirk card said "he" of two characters whose pronouns are not stated; it says "they".

**The controller check cannot take the game down.** Some browsers refuse to list controllers inside a frame and throw. That is caught now: no controllers, not a dead game.

Checked on this build, headless, no page errors: `test/full.js` 390x844, `test/play.js`, `test/pad.js`, `test/desktop.js`, `test/franchise-page.js`, `test/owners-page.js`, `test/replay.js`, `test/record.js`, `test/lines.js`, `test/fuzz.js 20 71` (nothing found), `test/franchise.js 2`, pitcher-only soak 60 games (no jams, 4.17 runs a team).

## Characters: bodies, faces and how they move (swarm, thirty-seventh pass)

Will: "make it feel more like a kids game for adults ... lock into giving it character, lore and life." All of this is in `src/models.js` and all of it is ours (no canon line, name or look value was changed; `src/roster.js` was not touched). Existing table names and signatures (POSE, CELEB, MOPE, SIG, IDLEP, WALKF, TROT, applyPose, animExtras, setFace) are unchanged.

**Toy proportions.** Every head is bigger (`TOYH`, people 1.28x; dogs, the two shells and the robots a little), so faces read from the far end of a phone. Hands are a size up. Ruby and Saphhy have a toddler's build: a much bigger head, a tummy, chubbier limbs, shorter legs (`BODY` gains `leg`). Byron stands 13% taller than his look data says (`BODY.tall`): he is forty feet tall. Trish's head is a touch smaller than everyone else's (`BODY.hd`) so the car seat clears it in her stance.

**Faces that fit them** (`FXP`): where the everybody-face was wrong, each has their own happy / sad / bearing-down face. Gas Guy is still mad when he wins (gritted teeth), Gary's celebration is a heavier eyelid, Glenn keeps the grin on in defeat, Zeke's "this is fine" is a grimace, Corbin puckers (a new `kiss` mouth), Bibi, Byron, Kyron and the Oracles look pleased with themselves, the Bean screams either way, Todd is unsure even when it goes well. A wound-up happy face now lets out an open-mouthed whoop every few seconds.

**Squash and stretch** (`jelly`, called from `animExtras`; two springs a body, no new meshes): the body stretches when it moves up or down fast, squashes when it stops (landings, the bottom of a hop) and wobbles back; the moment someone lights up they squash and spring ("boing"), and a bad moment lets the air out of them. The head lags bounces and turns like a bobblehead. Pivots at the feet. Robots barely give, the eyes give most. The robots' heads glitch (skip a few frames sideways) every few seconds, more when excited. The Algorithm's eye looks about; the Feed's pupil scrolls down, and down, and snaps back to the top. The Oracle's rings spin faster and wobble when pleased. The plain idle bobs and sways a little more.

**One thing each that says who they are**: Corbin has a rose behind his ear; Desmond has a napkin tucked in (YOU GONNA FINISH THAT?); Big Merv wears a scarf (JUST WANTS TO BE WARM). Draw calls per body are unchanged (baked); vertices +0.6% over the roster.

**Walk-ups for the fifteen who had none** (`WALKF` / `WALKFN`, shown on the walk-up card): Gas Guy shakes a fist at nobody, Ranger watches the road, the Elder goes slowly toward the light, Kael wipes the soot off, Bobby Screwdriver walks with a hand on the cans, Brick does finger guns, Lil Cache nods to the beat, Trish points (you know who), Vern takes one last drag, Desmond has his hand up with one question, Todd is not sure about any of it, Pappy has a hand on the bad hip, Edric stamps the air and regrets it, Bobby Ratchet reads a statement (yours), Saphhy has two moods on the way. Cache throws sparks and Kael soot as they walk (`WALKFX`).

**Standing around**: Brick now works an invisible plunger; Corbin holds a hand out to whoever is nearest and leans in, in case.

**Fixed**: Erin's apron was a flat board that stood off her chest when she leaned and stuck out from her trousers like a shelf; the bib now lies on the shirt and the skirt of it hangs close. With bigger heads a hand could go into a face (a yawn, a salute); `applyPose` now stops a raised hand on the face instead (only checked while an arm is up).

Checked on this build, headless: `test/full.js` 390x844, `test/play.js`, `test/pad.js`, `test/desktop.js`, `test/replay.js`, `test/record.js`, `test/franchise-page.js`, `test/owners-page.js`, `test/lines.js` all "no page errors"; `test/audit.js 1.5` total over threshold 0; `test/fuzz.js 20 71` nothing found; `test/foul.js` OK; `test/franchise.js 2` OK; pitcher-only soak 60 games no jams, 4.17 runs a team; `test/jumps.js 2 solo` only the half-inning cut and the same odd vanish/ball lines the previous build shows.

## Presentation, menus and sound (swarm, thirty-seventh pass)

The wrapper now behaves like a kids' sports game box. All of it is ours unless it says canon; no canon name or line was changed, and every quoted line on screen comes from the roster (`q`, `hurt`) or `ENDING`.

- **Screens bounce in** (ours). A new screen pops in piece by piece: the heading drops in like a sticker and settles a little crooked, the rest rises in a stagger, the bottom bar slides up. A redraw of the same screen (tapping a face in the draft, changing a setting) does not animate. On the title the LBA drops and squashes, the lockup and ribbon follow, and the LBA glows slowly. `UI.show` keys this on the screen's heading. Turned off for anyone with reduced motion set.
- **Buttons have give** (ours). The big buttons have a shine across the top, lift on hover, and squash when pressed; the in-game buttons, the segmented settings and the pills squash too; picking a side or a place gives a little bounce. Faint dots behind every menu.
- **Their own colour** (ours). The draft and league card has a bar and a dot in the character's own colour (`col` from the roster); the faces on the TONIGHT AT screen have it as a border and a stripe.
- **The end of the game is a moment** (ours, with canon lines). The result is big and bouncy (a win wobbles, a loss deflates), the score is two big team tiles with FINAL between them, confetti falls on a win. Then **STARS OF THE GAME**: the three best days on either side, hitters and arms, gold, silver and bronze tags, each with a canon line: one of what they say (`q`) if their side won or tied, one of what they say when it goes wrong (`hurt`) if it lost. Under them the canon arcade ending (`ENDING`) of the winners' top star, as before. How a star is scored is ours. The old single PLAYER OF THE GAME card is gone; YOUR RECORD still keeps its own top hitter per game.
- **Between halves** (ours). The card comes up a piece at a time, the heading bounces, TAP TO PLAY ON pulses, and a call word or super cut-in left over from the last play is cleared off it.
- **HUD** (ours). A ball, strike or out light pops on when it lights; a base pops when a runner reaches it; a full meter rolls stripes and its label says FULL!. **Long pitch names now fit their buttons** (MERGE CONFLICT, ROLLBACK were cut off): the label shrinks to fit (`UI.fitPt`).
- **A phone on its side** (ours). At 750x340 the title went 517 px tall for a 340 px screen; it is now two columns (logo and the two of them on the left, buttons on the right) and fits. The pitching pad there gave the pitch buttons about 20 px each next to a huge WIND UP; the aim pad and WIND UP are narrower now and the pitch names can be read.
- **Sound** (ours, `src/audio.js`). Everything goes through a compressor, so stacked sounds hit harder and never clip (the loudest contact sound peaked at 0.75 before; nothing peaks above 0.45 now in an offline render of every sound). The sounds are toys now: a wood-block menu click, a toy piano (`mar`) for picks, the draft, outs, runs and the walk-up tunes, a slide whistle (`sw`) for strikeouts, home runs, the super and a loss, a glove pop on strikes and outs, fireworks crackle on a home run and a win, somebody whistling in the crowd on big moments. A short **title sting** plays before the menu loop, and the menu loop now hops (bass, a thump, a wood block, toy piano on top) and is quieter. Every sound is wrapped so blocked or broken audio is silence, never an error, and the same sound twice inside 30 ms plays once. Sound names did not change.

Looked at: every screen at 390x664, 390x600, 390x844, 750x340 and 1280x720 in stills (title, setup, draft, vs, league, where they are from, record, controls, rules, franchise hub, pitching, windup, a call, the break, time out, the end). The title fits without scrolling at 390x600, 390x664, 390x844, 750x340 and 1280x720.

## Game feel, the camera, the big moments (swarm, thirty-seventh pass)

Will: "upgrade it, overhaul it, make everything about it better." This part was how a play feels and how the camera tells it. Everything here is ours (code and choices); the only words added to the screen are canon. All of it is in `src/view.js`, plus a two-line hook in `src/ui.js`. No rules, numbers or timing in `src/core.js` changed.

**The hit.** On contact the game holds for a blink, longer the better the hit (0.025 s for a dribbler up to 0.12 s for a perfect one). The view asks for it (`V.hs`) and ui.js takes the longer of that and its own stop. The lens kicks in and settles, the ball goes flat on the bat and comes round again, there is a flash where they met and dust off the hitter's feet. A hard power bunt wobbles the picture like a cartoon. A late bunt meets the ball past the plate; it now leaves from there instead of jumping back in front.

**The ball you can read.** It squashes on every bounce, with a puff of dust on the hard ones. A ball in the air has a ring on the floor where it is coming down, tightening as it drops.

**The field camera is a director now** (`View.focus`). It used to hang over the whole floor, which on a phone made everybody a few pixels tall. It now keeps in shot what matters at that moment: the ball, where it is going, whoever is chasing it, the bag a throw is headed for and everybody running. It gets as close as they all fit between the scorebug and the cards at the bottom (a separate fit for a phone and for a TV), eases in slowly and backs out quickly. On contact it holds on the plate for a tenth of a second and then cuts to the field instead of swinging across the catcher.

**Close plays get a cut to the bag.** When a throw and a runner are going to reach the same bag within a breath of each other, the camera cuts down to the bag, low and from outside the base path. It holds through the call and then goes back out. The slide throws up a proper cloud.

**Home runs.** If the rules' own flight path says the ball reaches the far wall in the air, the camera rides up behind it to the wall. When it hits or goes over, the game holds, the picture wobbles, stars come off the wall, and the camera looks at where it went before the trot. A catch at the wall puts the camera back on the field.

**Strikeouts.** On a phone the strike cam is now from over the umpire's shoulder: the zone square on and filled red, the ball where it crossed, the hitter beside it (it was side-on, and the hitter's body covered the zone). After it there is a short look at the pitcher being pleased.

**Opposites facing each other** (the hitter's opposite on the hill) get three cuts in place of one shot: the hitter walking up, the camera backing away in front of them; the pitcher, close; then over the hitter's shoulder at the pitcher, pushing in, with the air between them crackling in both colours.

**A walk-off** holds the game, wobbles the picture, fires a confetti cannon each side of the mound for a few seconds and swings low round the pile before the usual slow orbit.

**Everybody's super looks like them.** Each of the 42 throws their own cut-out shapes off the ball (`SUPX`, `SHPD`): Erin's sprouts, Will's trees, June's zucchini, Gary's, Derek's and Trish's wheels, Vern's stars, Volt's unread badges, Desmond's plates, Glenn's feathers, Pappy's tents, Mort's and the Oracle's clocks, Zeke's glitch bits, Kael's gold leaf and gears, Ratchet's receipts, Edric's stamps, Feed's ads, Saphhy's flames, and so on. A stampede runs along the floor. The super's name pops up in big letters over the hitter, and for those whose fighter super calls something out, those words come off the ball: Zeke's patch notes, Vern's HM., Mort's ALREADY HAPPENED., Desmond's NOM, Ratchet's CLICK, Todd's HALT. and the rest. Those words are canon, from the fighter's finishers.js, unchanged; the shapes, colours and pairings are ours. Bibi and Gvir get no shapes or words of their own beyond their super's name.

**The crowd.** The sprouts already hopped on `cheer`. Close plays, strikeouts and walk-offs now raise it too. If the room offers `react(kind, amount)` (arenas.js, optional; checked with typeof), the view calls it on a hit, a super, a catch, a close play, a strikeout, a home run, a walk-off and the last out.

Checked on this build, headless, no page errors: `test/full.js` 390x844, `test/play.js`, `test/pad.js`, `test/desktop.js`, `test/replay.js`, `test/record.js`, `test/franchise-page.js`, `test/owners-page.js`, `test/lines.js`; `test/fuzz.js 20 71` nothing found; pitcher-only soak 60 games no jams, 4.17 runs a team; `test/foul.js` OK; `test/franchise.js 2` OK; `test/audit.js 1.5` total over threshold 0; `test/jumps.js 2 solo` and `1 full` show the same list as the build before this pass (see below). Stills of contact, a close play, a home run, a strikeout, a super, the stare and a walk-off were looked at on a 390x844 phone, and the close play and home run on 1280x720.

## The three rooms and the world (swarm, thirty-seventh pass)

Everything here is set dressing and life in `src/arenas.js`. None of it is hit by the ball: the obstacles in `ARENAS` in core.js were not moved, added or removed. All the new things sit in one group per room marked `keep`, placed against the walls as they are now (so view.js does not carry them out a second time). One line was added to `src/view.js`: `on(e)` now calls `this.ar.react(e,this)` if the room has one, which is how the crowd and the animals hear about the game. Optional: a room without `react` is unaffected.

**The crowd (ours).** The six sprouts (EMBER, PEB, DEW, ZIP, LEAF, LUCKY, in that order and those colours, as before) are a third bigger and have arms. The view still bounces each one's group with the cheer; inside it is a body the room moves (`crowdCtl`): they turn to watch the ball while it is live, lean in on the windup and pitch, take turns waving between pitches, put their arms up with the cheer, put their hands on their heads at a strikeout, a whiff or a hit by pitch, flinch at a foul, a wild pitch or a ball off the house, and duck properly when the ball comes within about a metre and a half of them. They hold up cards, spelled left to right as seen from the plate whichever wall they are on: HOMER! on a home run, SUPER! on a super, RUN! when one scores, a red K on a strikeout, GG at the end. A card-holder stays facing the plate while the others spin.

**The basement** (cream-painted blocks with a red and yellow waist band, warmer light, warmer concrete):
- DRAIN DADDIES poster on Marcus's wall. CANON words: ALL GAS, BRO. (Brick's tag), FREE ESTIMATE and SEE ONE, SEND ONE (Brick's moves). The J drawn over it in marker is ours.
- Marcus's transactions from the podcast, taped up under READ ME YOUR TRANSACTIONS. (CANON: Bobby's special; the lines are read from `POD.marcus` itself) with IT'S A WATER FEATURE. (Marcus's line).
- THE JAR on its own shelf under RULE ONE: DO NOT TOUCH THE JAR. (CANON, Marcus's garage).
- The POCKET LANTERN cartridge poster: the six sprouts by name and SHOW THEM THE LIGHT. (CANON, Erin).
- Ours: the breaker panel and its labels (WATER FEATURE, DO NOT, ALSO ?, THE JAR), a dartboard with a J in the bull and every dart in the wall, a four square court and a hopscotch painted in the far corners, bunting in the sprouts' colours along the joists.
- Moving (ours): a valve on the copper pipe that puffs steam, moths round the bulbs, a spider on a thread who goes back up when the ball comes near or the ceiling is hit, an orange cat on the washer who watches the ball and swishes harder at a foul.

**The side lot:**
- The back fence redrawn for the wider lot: HOME RUN across the top half and four boards along the bottom. CANON words on the boards: GAS-N-GO / AIR IS FREE, DRAIN DADDIES / ALL GAS, BRO. / FREE ESTIMATE, THE SCREWDRIVER PODCAST / HOW SCREWED ARE YOU?, JUNE'S FARM STAND / TOMATOES 2 FOR $5. The boards are ours.
- THE GREAT LANTERN on a hill past the trees, cracked, light leaking from the crack, brighter as the day goes (canon that it cracked and went dark; the look is ours).
- A GAS-N-GO canopy down the road (GAS-N-GO · AIR IS FREE on the fascia, GAS STATION SUSHI / IN STOCK from Vern's sheet: CANON words), lit at dusk.
- On the neighbour's siding a notice from THE H.O.A. TRIBUNAL: THE PEOPLE VERSUS THE MAYOR. POSTPONED. (CANON) RE: THE BUNTING. FOURTH NOTICE. (ours). On our siding a MAYOR GLENN poster (MAYOR. AGAIN. AND AGAIN., CANON tag) and a LOST: ONE BALL flyer (ours).
- Moving (ours): birds on the lantern string who fly off when the ball comes up near them or off a wall and come back, a squirrel running the top of the fence, two butterflies over the tomatoes, a black and white cat on the AC unit, a kite stuck in a tree.

**The living room:**
- The back wall redrawn for the wider room, so OFF ANY WALL = HOME RUN is no longer under the curtain; a LOUIE · EST 2018 plaque under the shiba (CANON: Louie's tag). The Dome and the Lantern are out of the window (ours).
- A MISTAKE BAY poster (CANON words: CITY HALL, UNDER THE DOME. TEMPORARILY.), Erin's A SLOW DAY IS STILL A GOOD DAY. in cross-stitch (CANON), GUTTER LANES: FOUR LANES. THREE WORK. THE GUTTERS WORK FINE. (CANON, the stage), a map of THE VALLEY (CANON places: Sunkeep, Lantern Town, Crooked Hollow, Squire's Woods, Zephyr Peak), a calendar (GAME NIGHT, PICKUP AT 3, 3 HRS. NO EDITS., H.O.A.: POSTPONED are canon words; BUNTING!! and the calendar are ours), a shelf with a goldfish and a GAS-N-GO CUSTOMER REVIEWS card: TWO STARS. WOULD NOT RECOMMEND. (CANON).
- Ours: the felt L.B.A. pennant over the couch, the FIRST and SECOND notices under the third, two strings of bunting across the ceiling, three balloons in sprout colours tied to the couch.
- Moving: the phone on the coffee table goes off every few seconds with YOU HAVE 400 UNREAD (CANON, Volt), the mug steams, the fish goes round, a white cat on the windowsill watches the ball (ours).

**Cost.** Counted from the batting camera at 960x600, whole scene (characters included), before then after: basement 132 to 154 draw calls, side lot 150 to 185, living room 112 to 140; at 390x700 112 to 127, 125 to 151, 101 to 106. Meshes in the room after bake: 71 to 104, 69 to 118, 52 to 96; sprites 4 to 9, 27 to 28, 3 to 7. New lights: none. Signs are single planes cut out by alpha (no sorting), textures 64 to 512 px except the fence (2048x256) and the living room's back wall (1741x266, as before but wider). Static props are plain colours in groups, so `bake()` merges them; bugs are one `Points` each; cards and flying birds' wings are hidden until used. Nothing in the per-frame code allocates.

## Voice and lore (swarm, thirty-seventh pass)

Will: "a kids game for adults ... the adult humor and the lore and lock into giving it character, lore and life." This pass is the words: everybody sounds like themselves all game, opposites talk to each other, the booth has two people in it, and the world reads its notices out. No gameplay was touched.

**Everybody has twice as much to say** (`src/lines2.js`, ours). 1,502 lines for the 42, from 714: about five a moment (stepping in, on base, home run, out, struck out, a strikeout on the hill, giving one up) and six to eight on the bench. Each is written from that person's own sheet in the fighter: Will's one tree, fourteen domains and the game he deleted for being too basic; Zeke's nine users, the Recount-O-Matic and the Department of Explaining; Brick and Marcus and the J, the van at 29% and the truck at 31%; Corbin still only asks for a kiss and Desmond still only asks if you are going to finish that (the bracketed stage directions are ours); the Oracle's sixty-seven percent a minute, his four hundred stopped clocks and late fees, against Mort's twelve watches and the Thursday; the Algorithm and the Feed and your screen time; Kael counting to eleven; Edric narrating himself; Gas Guy's stars; Trish's nineteen minutes in the driveway. The few-word people (Derek, Gary, the dogs, the babies) keep to their words with ours in brackets. June's tomatoes are back to the canon price (2 for $5); a few lines that said "him" of whoever was batting say "that one" or "they".
**King Bibi and Ben Gvir have no new words.** Theirs are their own lines, their own move names (NO COMMENT, SNAP ELECTION, FILIBUSTER, REMEMBER. THAT. ...) and King Bibi's own answers on the podcast sheet (THE PODIUM IS FAMILY., FOUR THOUSAND TWO HUNDRED AND SEVEN.), put to new moments.

**Opposites talk to each other** (`src/lore.js`: `LORE_VS`, `LORE_VSX`, ours). Batting against or pitching to their own opposite, about half the time a person says something meant for that one (203 lines: Erin on June's skillet in the tomato bed, Marcus's TIME TO REMOVE THE J., Glenn and the podium, Mort seeing it eight seconds ago). When opposites chat or meet at the break, the canon VS pair comes first in a game and then 68 more exchanges of ours ("WHO APPROVED YOUR PR?" / "YOU DID. WE ARE THE SAME GUY."). The break used to show the same VS pair every half; it now goes through the same helper (`loreVsPair`), which is the one-line hook in `brk()`.
**People with history** (`LORE_PALS`, 36 exchanges, ours with their own lines where they have them): Marcus and Derek, Brick and Gary, Mama and Ruby, Trish and Saphhy, Will and lil Bottie, June on Zeke's battery, the Mayor and Officer Todd, the Mayor and Volt's 4 a.m. like, Pappy's gnome at the H.O.A. Tribunal, and more. They come up in the bench chatter and at the break.

**The booth is LEN and BEV** (ours). LEN calls it straight and has read the Association's rulebook, all four pages; BEV lives under the Dome, has twenty on the game with a guy (the guy is Marcus) and a fence case at the H.O.A. Tribunal. Each booth line now carries a small name. What changed in `bt()`:
- 67 more lines across the moments, and nothing comes round again until the others have (the fixed lines elsewhere in ui.js, like "That caught the corner.", get alternates the second time they come up: `LORE.alt`);
- once a game, as each person steps in, a line about who they are (84, King Bibi's and Ben Gvir's quote their own words only);
- now and then the room (the water heater, the neighbour at the window, the coffee table) or the world: 36 asides from the valley and the Bay, most of them the places' own lines (Gutter Lanes: three lanes work, the gutters work fine; the Hour Garden; Gvir's Prison; geese at the Pier);
- a running gag, one beat at the start of each half: three of five per game (BEV's fence hearing, postponed; LEN's lamp; BEV's bet with Marcus ending on the podcast; the rulebook; the weather under the Dome);
- memory: a second home run names the first one and its inning, a second strikeout for the same person says when the first was, the strikeout and walk counts, the game's first run.

**The break read is four kinds in turn** (`sponsor()`): a Bay place and its line as before; a valley place and its line; one transaction off somebody in this game's Screwdriver Podcast sheet, word for word ("WAS PAID FOR BY ZEKE, ACCORDING TO THE SCREWDRIVER PODCAST. APP STORE FEES: -99/YR."); or a notice of ours (the Tribunal, City Hall, the Data Center, Derek's van). In a seven-inning game no read repeats.
**Title bulletins**: fifteen more canon facts from the bible and the places (TOMATOES 2 FOR $5, THE DOG PARK: NO MAYORS. BEEF RUNS IT., DEREK IS NOT A PLACEHOLDER) and nine of ours, shuffled each time the page opens.
**Nobody repeats themselves** for a while: `lineFor()` skips the last few things each person said (`loreFresh`).

What was ours vs canon is marked in comments in `src/lines2.js` and `src/lore.js`. ui.js pieces touched: `BUL`, `lineFor`, `banter`, `bt`, `booth`, `sponsor`, plus the one-line hook in `brk()`. `src/shell.html`: one include line (`lore.js`, after `lines2.js`). New test: `test/voice-watch.js <outdir> [room] [innings]` watches a game and prints every booth line, speech card and break read.

Checked on this build, headless, no page errors: `test/full.js` 390x844, `test/play.js`, `test/pad.js`, `test/desktop.js`, `test/replay.js`, `test/record.js`, `test/franchise-page.js`, `test/owners-page.js`, `test/lines.js`, `test/voice-watch.js` (a twelve-inning game in the living room: 264 booth lines, 212 different, 220 speech cards, 23 break reads with none repeated), `test/fuzz.js 20 71` (nothing found), `test/foul.js` (OK), `test/franchise.js 2` (OK), pitcher-only soak 60 games (no jams, 4.17 runs a team).

## The swarm, put together (thirty-seventh pass)

Will, Dec 16: "Can 5 agents swarm this game and upgrade it, overhaul it, make everything about it better. Make it feel more like a kids game for adults with the adult humor and the lore and lock into giving it character, lore and life."

Five agents worked at once, each in its own copy of the game and its own part of it: voice and lore, the characters, the three rooms, presentation and sound, and game feel. Their sections are above. Merging them:
- Two agents had each built a way for the crowd to hear about the game. The view's second one handed the room a word and a number where it expects the whole event; it now does nothing, and the room hears every event once, through `on(e)`.
- A call from the last pitch (STRIKE!, CAUGHT LOOKING) could still be across the middle of the screen while the next bunt was in play. A ball put in play clears it now.
- Every King Bibi and Ben Gvir line in the new writing was checked word for word against their canon lines: all of them are.

Checked on the merged build, headless, no page errors: `test/full.js` 390x844, `play.js`, `pad.js`, `desktop.js`, `replay.js`, `record.js`, `franchise-page.js`, `owners-page.js`, `lines.js`, `voice-watch.js`; `audit.js 1.5` 0 over; `fuzz.js 20 71` nothing found; `foul.js`, `franchise.js 2` OK; pitcher-only soak 60 games, no jams, 4.17 runs a team; the title fits a phone at 520 to 760 tall.

## Moving (character swarm, thirty-eighth pass)
All ours (no canon text added or changed; motion only). Code in src/ch_move.js; small hooks in src/view.js; a lane gallery in test/move.html.
- RUNNING WITHOUT SKATING. runPose is replaced by a stride cycle: a foot goes down in front, stays put while the body goes over it (the sweep is worked out from each model's real leg length, read off buildChar, and the distance the rules move them per step), lifts and swings through. The body sits at the height that keeps the planted foot on the floor, plus some air between steps. Speeds and timings in core.js are untouched.
- A run of their own for all 42 (MVRUN): style presets (sprint, jog, bro, pump, lumber, toddle, hobble, prim, lope, skip, walk, gallop, robo, glide) plus each one's business from the bible: Will films his own run at arm's length, Nexx films from over his head, Volt films then doesn't then does; Marcus and Brick's head-nodding bro run; the dogs' bound with Louie's zoomies lean and Beef's bulldog roll; the robots' piston march in counts of eight (Cache keeps a hand on the beat); the babies' quick steps and fall-forward stumble (Ruby flaps, Saphhy comes fists-down); the Elder with a hand on his back and a stiff knee; Pappy's hands out where the walker would be; the Oracle with his hands behind his back, tiny steps; Mort never runs, he power-walks (never once late); Thorn and Hank lumber; Merv hugs himself because he is cold; Corbin skips; Desmond waddles with a hand on the belly; Mama keeps the baby to her chest; Trish points; Glenn waves to a crowd that may not be there; Todd keeps checking; Ranger carries the axe on his shoulder and watches the road; Bobby Screwdriver holds his headphones on; Bobby Ratchet reads the statement as he goes; Gary does not swing his arms; Vern does the least running possible; Zeke's run ships broken for a frame now and then; the Algorithm runs arms-back flat; the Feed buffers.
- Walking (gait) uses the same planted foot at walking pace, with the old walk kinds laid on top.
- Dust comes off the foot that lands (view's step() asks mvStep for the footfall).
- THROWS: every kind has a wind, the let-go at the moment the rules release the ball (e=.85; the view now passes f.at/.2 unclamped) and a follow-through. New kind: the dogs fling it with the head (THROWN.fling). More characters given a kind.
- READY: a stance of their own for all 42 on top of the six old ones (dogs play-bow, Beef sits and gives THE LONG LOOK, Mort checks the watch, Pappy cups an ear, Gary has a cold one now and then, etc.).
- DIVE/SCOOP/CATCH/TAG/STOMP/LEAP (MVF) now play over time with anticipation and a squash, by group: dogs pounce and nose it up, robots fall like a plank and fold at one hinge, babies belly-flop and squat, the old ones go down on one knee and bend at the waist, the shells go over on their backs, the eyes swoop; catches squash then come in to the chest (Corbin kisses the ball, Will checks it like a build); tags commit low; the bag stomp lifts and stamps (big ones harder, babies jump on it with both feet, Beef sits on the bag, Louie spins on it).
- SLIDES: feet first, head first (Marcus, Brick, Kael, Gas Guy, June, Trish, Nexx, Volt, Kyron), belly flop (dogs, Ruby), plank (robots), a turtle spin on the shell (Thorn, Merv), a hover (eyes), and no slide at all for the old ones (hands on knees; Mort checks the watch). A pop-up at the end. The safe sign is their own; an out lets the air out (a beat of disbelief, then a sag) before the mope.
- Fielders chasing a fly look up and get the glove up as it comes down. Runners and running fielders are eased with the quick rate so the stride is not smeared.
- Hooks in src/view.js (one-call edits): step() dust timing; fielder throw/dive/scoop/catch/tag/stomp/leap calls to MVF; mvChase on the fielder run; mvSlide replacing the dive/slide pick; mvSafe for the safe sign; mvOut for the out runner; quick ease on the runner run line. No changes to models.js (all overrides are in ch_move.js: runPose, gait, THROWS, THROWK, THROWN, READYS/READYK, buildChar wrapped to record leg sizes).

## Personality in motion (character swarm, thirty-eighth pass)

All of this is ours (no canon text was written or changed; the habits are read off the roster bible's tags, lines and endings). Code: `src/ch_soul.js`, plus five one-line hooks in `src/view.js`.

- **Idles that do not loop.** `castIdle` is replaced: their habit (SIG) is still most of it, but every slot (3.0 to 4.1 s, the length is theirs) a coin toss can give one of their own two or three BEATS instead, or something from the general pile, and the same beat does not come twice in a row. 124 beats, at least two for each of the 42: Will ships something from his phone and gives it a small fist; Zeke has both hands on his head (production is down) or a grimacing thumb up; Erin weeds; June wipes the skillet and stares at Erin's side; Marcus licks a thumb and counts cash he does not have, or is on the phone to his guy; Brick flips a coin and does not look; Louie sniffs the floor and does a small spin; Beef flops and kills the sock; the robots scan the room (Bottie also freezes in a glitch); Bibi straightens the crown; Glenn cuts a ribbon and shakes hands with nobody; Mama rocks the baby and shushes everybody; Trish checks her watch (pickup at three); Corbin blows a kiss and leans in eyes shut; Desmond stares at your food and eats from nothing with the fork; Derek jingles the van keys; **Gary sits on his cooler** and has a can out of it; Gas Guy holds up two fingers; Vern squeegees the air and takes another break; Nexx and Volt film things; Ranger reads a trail map; Hank directs traffic; **Thorn barely moves** (a blink, one nod a season long); Merv dozes and wakes; Todd sweeps the floor with the flashlight and is not sure about halt; the Elder cups an ear; Pappy shakes a fist at the ceiling and nods off; **the Oracle holds up the hourglass**; Mort checks the pocket watch; Kael counts to eleven on his fingers; Edric stamps; the Bobbys read your statement; Byron rises on his toes to look down at you; Kyron talks into the mic for three hours; **Ruby refuses the nap** (the head drops and she stamps herself awake); Saphhy waves once and never again, or sits down where she is; the Algorithm turns the eye on somebody; **the Feed scrolls**, faster and faster.
- **Small props**, made the first time somebody needs one and shown only on the frames that ask (a pose sets `p._prop`): a phone, a wad of cash, a pocket watch, an hourglass, a sheet of paper, a can, a goji wrap, Gary's cooler (on the floor, under him). Will, Marcus, Nexx, Volt, the Oracle, Mort and Gary also hold theirs in their celebrations.
- **Reactions with a wind-up and an overshoot** (`SOUL.rx`, the bench and the wall group): a good moment starts with a squat (arms back, head down, a surprised face), then a hop into their own celebration, which comes in too far and settles; a bad one starts with a flinch (head back, hands up), then the air goes out of them a bit too far and back. The line ripples, not all at once. Big moments (a home run, a strikeout) are bigger and the slump lasts longer. Toddlers hop highest, Gary and the shells barely leave the floor. During a close play at a bag everybody watches through their fingers, faced at the bag, until it is called.
- **Opposites see each other.** When your opposite is the pitcher who struck your side out, or the hitter your pitcher just struck out, or the one who hit it out: you turn and look straight at them. Gloats and seethes are theirs where theirs is better than pointing and laughing: Will types the patch notes at Zeke; Marcus and Brick do the finger guns; Corbin blows Desmond a kiss; Ruby stamps (MINE); Saphhy applauds; Vern gives one slow clap; Byron and Kyron fold their arms and look down. Seething: Will asks who approved that, palms up; Zeke has his hands on his head; Corbin's hand is still out; Gary does nothing at all.
- **The break: having words with the hands** (`SOUL.brk`). The one talking turns to the other and gestures by what the line says (a question: palms up; BRO: open hands; IDIOT, SCREWED, NEXT: a finger wag; a number: counting on fingers; I/MY: hand on the chest; YOU: a point; KISS: Corbin's kiss), alternating with their own talking habit. The one listening listens their way (Will on his phone, Nexx and Volt filming it, the Elder and Pappy with a hand to the ear, Trish checking the watch, Byron looking down). The rest of both sides along the walls use the new idles. The dogs bark on all fours.
- **The end** (`SOUL.end`). The winners crouch and jump together on three, every 5.2 seconds, between their own celebrations. The losers slump against their wall, then each loses their own way, in and out: head on the wall (Will, Zeke, Kael, Edric, Todd, Trish, Mama, Erin, June, Ranger), sat down on the floor (Thorn, Merv, the Elder, Pappy, Saphhy, Ruby asleep, Gary, Vern, Derek; the dogs lie down), kicks the wall and hops about holding the foot (Gas Guy, Brick, Marcus, Hank, Gvir, Desmond), declares victory anyway, facing the winners (Byron, Kyron, Bibi, Glenn, Mort, the Oracle, the Algorithm: nobody agreed, that is how you know), films the winners (Nexx, Volt), or stares at them with the arms folded.
- **Faces in motion.** Every human has a surprised face now (FXP `w`; theirs where the everybody-face is wrong: Gary's eyebrows go up and nothing else moves, Byron and Kyron smirk, Glenn keeps grinning, the Oracle and Mort are unimpressed); the robots, dogs, shells and eyes borrow one they have. Beats choose their own face (Marcus grins over the cash, Gas Guy grits, Thorn and Merv blink slowly). **The talking mouth** goes in syllables (a few quick ones, then a held one) instead of a steady flap, and between syllables keeps the face they had (pleased, sore, flat).
- The dogs no longer clap while they watch (they bounce on all fours when it is live and sit otherwise); the shells lean in.
- Hooks (`src/view.js`, one line each): the break's front pair (`SOUL.brk`) and its walls (`castIdle`), the final (`SOUL.end`), the bench and the wall reactions (`SOUL.rx`). `applyPose`, `animExtras`, `castIdle` and `watchPose` are wrapped from `ch_soul.js`, no edit to `src/models.js`.
- Test page: `test/soul.html` (ours) loads the five character files and shows everyone in one moment: `pose=cel|mop|sig|beat&k=0..2|gloat|seethe|talk&g=point|rx&kind=cel|mop&u=seconds`.

## The models: the look (character swarm, thirty-eighth pass)

All of this is ours: nothing below is in the fighter's look data and `src/roster.js` is not touched. The work lives in `src/ch_look.js`; `src/models.js` got two one-line hooks in `buildChar` (`lookPre` before the body is built, `lookAfter` after), five rebuilt bats in `buildWeapon` and one `bake(g)` at its end. Every addition is read off the character's own lines and endings in the roster bible; the reason sits next to each one in the code.

- **One worn thing each that says who they are** (the last swarm gave Corbin, Desmond and Merv theirs): Will a laptop backpack with stickers (low, so the name still shows); Erin green gardening gloves and a trowel and seed packets in the apron; Marcus a gold chain and the dab pen behind his ear; Brick yellow drain gloves to the elbow ("I'VE HAD MY WHOLE ARM IN PLACES...") and knee pads; Marcus and Brick both show a sliver of plumber over the belt at the back (close-ups only); Louie cheek tufts, a ruff and a tail puff (a toy dog, not a fox); Beef a spiked collar under the jowls and the brown patches on his back, so he is not a white blob from behind; Lil Bottie the CLANKER GUNS on his shoulders and the CHAIN STUN chain across him; Lil Cache a rapper's chain with a #1; Mama a burp cloth over the shoulder and a pencil and loose strands in the bun; Trish a claw clip and sunglasses pushed up on her head; Corbin lipstick on the cheek (somebody said yes), a heart and a chain; Desmond a fork in his headband, the mirror of Corbin's rose; Derek the van keys and his cap on backwards (Gary, the other van driver, wears his forwards); Gary a toothpick, a bowling wrist brace (three hundred, did not mention it) and keys; Gas Guy a red shop rag and Vern a blue one, out of the back pocket and swinging with the leg; Vern the EMPLOYEE OF THE MONTH button; Nexx the phone on a chest harness; Volt a bolt on the hoodie he made himself; Ranger binoculars; Hank a bandana and a rock in his shirt pocket; Old Thornback moss and two mushrooms on the shell ("Moss started on him. Things nested."); Big Merv a bobble hat to go with the scarf; Officer Todd a helmet a size too big, sitting on his brows, its strap undone, and a bead of sweat; Pappy a flat cap; the Elder a small lit lantern on the cord; Mort the watch chain; Kael a red valve wheel on the belt, more soot, and a scarf tail that flies when he runs; Edric reading glasses, a pencil behind the ear, sleeve garters and the gold-thread buttons from his ending; Bobby Ratchet the bank statement coming out of his pocket; Bobby Screwdriver an ON AIR light on the cap and a chain; Kyron studio headphones round his neck; Byron a hoodie pocket, longer legs (forty feet tall) and big white sneakers (I STEP ON A LOT OF THINGS); Glenn the mayoral chain of office; June the county-fair rosette and a zucchini in the bib pocket; Zeke a lanyard and an earbud; Ruby a dummy on a clip; Saphhy a bib with juice down it; the Algorithm a red 99+ notification badge; the Feed a loading wheel over its head that turns (it uses the Oracle's ring spinner).
- **Faces:** noses are no longer one button for everyone (bigger on the old and the loud, smaller on the babies); white bushy brows on the Elder, Pappy and Hank (and white brows for Mort); grease on Gas Guy, soot on Kael, lipstick on Corbin, sweat on Todd. These are painted on after the usual face, so the happy, sad and gritted faces keep them.
- **Bats:** the tire iron is now a four-way lug wrench, the pump nozzle has a grip, trigger guard, bent spout and hose, the mic stand has a real mic in the clip, the ratchet has a rubber grip and a socket head, and the Feed's GIANT THUMB is a white thumbs-up fist with a pink cuff. Every bat is now baked like the bodies: bat draws across the roster went from 320 to 104 (Zeke's keyboard was 51).
- **Cost:** baked body draws 895 to 913 across all 42 (+18; the shiny chain medallions, the lantern's glow and the Algorithm's badge are the separate ones), parts per body up by about 7 on average; Byron's draws went down by two (sneakers instead of shiny shoes). `node test/audit.js 1.5`: total over threshold 0. The jump test lists the same things as before this pass.
- **Kept as they were, on purpose:** King Bibi and Ben Gvir get nothing new (real people; they keep the canon look). The Oracle already had his rings and clock.
- Test pages: `test/gallery.html` and `test/audit.html` now load the five `ch_*.js` files, and the gallery takes `el` (raise the camera) and `ly` (move what it looks at) for head close-ups and the game's high angle.

## At the plate (character swarm, thirty-eighth pass)
All ours (no canon text added or changed). Code in src/ch_bat.js, with small hooks in src/view.js.
- **Stances for everyone.** 33 of the 42 shared a stance with somebody (five stood in the same shot-put pose). Each now has their own, from their tag and weapon (PST in ch_bat.js, named on the card via SNAME): Erin rakes the plate like a bed that wants weeding; Marcus has the wrench on his shoulder with his hips going; Bottie holds the gold mic up to his grille, head moving in steps; King Bibi holds the scepter upright with a hand on his hip; Mama nods off and jolts awake; Derek checks the mirror; Gas Guy squeezes the nozzle into a tank that isn't there; Nexx films himself waiting; Ranger shades his eyes and watches the road; Thornback hunkers down, claws snapping; Ben Gvir slaps the baton into his palm; the Elder trembles on the cane, hand to his hip; the Oracle looks at his nails; Bobby Screwdriver uses the screwdriver as a podcast mic; Byron stands back and looks down at you; Ruby vrooms the car; the Algorithm rings the bell; Brick bounces and does finger guns; Gary stands dead still with the cooler; Cache tips the mic stand like a rapper; Glenn holds the scissors open for a ribbon that isn't there; Trish rocks the car seat; Vern wipes the air; Desmond leans in with the fork; Volt changes pose every second and a half; Hank holds up the stop sign and a flat hand; Merv dozes and yawns; Todd sweeps the flashlight around, unsure; Edric stamps the air; Bobby Ratchet reads your statement and clicks the ratchet; Kyron leans on the table like a studio desk; Saphhy swaps between two moods; the Feed scrolls. Everyone also breathes and shifts their weight at their own pace (BREATH).
- **The bunt, wound up and snapped.** batterPose and batterGrip are replaced in ch_bat.js. When the computer is batting, the hitter squares a little earlier (BUNTM.lead, 0.3 s instead of 0.17 s; display only, the rules timing is unchanged) and cocks it: hands back to the chest, shoulders coiled. Then the hitter snaps it at the ball. When a person is batting, the snap starts on the button press. SOFT gives at contact, like catching an egg. DRAG angles the item down the line. POWER punches through and steps in. Each kind of item is bunted its own way (BCLS): long ones square across, short one-handed ones are held out like a paddle, tall ones (stop sign, mic stand, tripod, hourglass) are stood up like a wall, and wide ones are shoved off the chest. Some characters also add their own move (BUNTP): the robots move in steps, Thornback leads with the shell, Merv with the belly, and so on. Near contact, the business end turns toward where the ball is, or where it will be (from the pitch path), so the item meets the ball.
- **Reactions.** 25 new box bits (facepalm, fixes it live, checks the take, wags the finger, salutes, goes in the shell, writes it up, counts to eleven, blows a kiss, head spins all the way round, glitches, stomps, brushes it off, checks the watch, nods off, and more). Every character has three of their own for waiting (MYBITS, now including the calm ones). Each also has their own reaction to a strike, a foul and a ball (MYREACT, used on two calls in three). Hit by a pitch now hurts in each character's own way (plateHurt). It used to reuse the strikeout mope.
- Hooks in view.js (box/bunt section only): `batHook(...)` before the hitter's pose in the box and at the bunt moment; BUNTM.lead in the squaring window and a slower squaring for the computer; plateHurt for a hit by pitch. test/gallery.html now loads the five character files and takes t, push and quiet for pose=bat.

## Pitching (character swarm, thirty-eighth pass)

All of this is ours. The code is in `src/ch_pitch.js`.

**What was wrong.** The windup, the delivery and the follow-through had not been on screen since the twenty-eighth pass. The tired-arm block in the fielder loop (`view.js`) started a fresh `if`. Its `else` chain then caught the pitcher in `windup`, `delivery` and `flight` and put the fielder's ready crouch on top. So every pitcher stood in the crouch while the ball left from a fixed point in the air. The before sheets show it. Fixed with one `else if(P&&pitchy);` ahead of the catcher's branch.

**How a pitch is drawn now.** A pitch has four beats, and every pitcher does each one their own way:
- **Windup** (`windupOf(c,t,p,m,G)`, still their WINDS form and their WTELL tell from `models.js`). The pitch type shows in it. The heater kicks higher. The floater winds smaller. On the hook, screwball and sinker the glove comes over the grip.
- **Delivery** (`deliverOf`, `G.pt/.3`). It blends out of the windup pose the pitch was let go from, taking angles the short way round. The arm runs down, back, up behind the head and through. The arm reaches the release pose at 86% of the delivery, so the ball never leaves from a hand that is still behind the head. The hand ends near `G.S`, where the rules start the flight; `test/pitch.html` prints how far off each pitcher's hand is. The **paths**: over the top / three-quarters, sidearm, underhand and submarine, the softball windmill, the straight-armed push, the dogs' whole-body flick, two-handed (granny from the knees, or overhead), the hammer and the stamp, the big slow heave, and the float loop.
- **Follow-through** (`followOf`, the whole of `flight`). The arm keeps going past the release with an overshoot, holds for each pitcher's own length, then springs back into their fielding crouch. It sags into hands-on-knees when the arm is tired. Robots and clocks settle in clicks.
- **Between pitches** (`resetOf`, every other pitch) and **a tired arm** (`tiredOf`) are their own. So is **the new ball** coming in (`catchOf`): Byron catches it one-handed with the arms still folded, the podcasters and Nexx without putting the phone down, Mama and Trish with the baby still on the hip.

**The pitch changes the throw.** Heater: more stride, more twist, a deeper finish with the back leg up. Floater: let go out front, soft, and held there like a wave goodbye. Changeup: same windup as the heater, elbow still bent at release, and the arm pulls straight down after (it pulls the string). Hook and screwball: the wrist turns over at release, the hook across the body and the screwball out to the arm side. Sinker: from lower, and the finish ends by the shin. **Signature**: each pitcher's own special delivery, below.

**Each of the 42** (path / the joke / the signature):
WILL push, hunched over it typing, looks both ways, straight up with the arm by the ear, PUSHES TO MAIN, holds the finish and checks the phone / MAZEL TOV LASER: points the whole left arm at you and fires along it. ZEKE over the top too hard: it glitches and he falls off the mound, then shrugs / SHIP IT: both hands slammed down like ENTER. ERIN sidearm like scattering seed, holds the finish and tidies the apron; sweeps the mound with a foot / TOWEL WHIP: a crack of the wrist. JUNE sidearm forehand, SERVICE!, a skillet flip in the windup, wipes her hands after; a pinch of salt between pitches / GO WATER YOURSELF: flipped up out of the pan. MARCUS ALL GAS, the biggest stride, lands in a dab; dabs on a strike / DAB CLOUD: the dab comes first. BRICK the softball windmill, twice round, pumps both fists / RIP A DAB: one more time round, and the dab. LOUIE crouched, head wagging, the whole dog snaps it out and pounces, then the play bow; scratches an ear / ZOOM ZOOM ZOOM: all the way round first. BEEF the same, lower and heavier, a body check and then he sits / ZOOMIES. LIL BOTTIE the arm in six clicks, stops dead, settles in clicks; low battery when tired / CLANKER GUNS: both arms level, recoil. LIL CACHE five clicks on the beat and drops the mic (the arm falls dead), points / BZZT: freezes and glitches first. KING BIBI chin all the way up, the wave to the room after / RED LINE: draws one with the free arm first. MAYOR GLENN snip snip with both hands, underhand, then the photo op turned to the room / TEMPORARILY. MAMA the baby on the hip the whole time, nods off halfway up, lobs it like a bottle, bounces the baby / BOTTLE TOSS: without looking. TRISH the car seat on the hip, a throw that snaps, then the finger: one / SNACKS: into the back, without turning round. CORBIN turns his back, kisses the ball at the top, blows one after it / CAN I GET A KISS: the whole pitch is a blown kiss. DESMOND eyes the ball like food, stabs it out like a fork, looks at the empty hand / YOU GONNA FINISH THAT?: offered underhand, leaning in. DEREK tossed like the van keys, one slow nod and a hand to the cap / TOOLBOX: two hands from the hip. GARY barely winds, a cold one underhand, a nod / A COLD ONE: right down into the cooler for it. GAS GUY shakes his head the whole way up, squeezes the nozzle twice, points at you after / TWO STARS: holds up the two. VERN a lazy squeegee wipe and he has turned away before it gets there / BLUE: wipes twice. NEXX films it: the phone up at his own face from the windup to the finish, checks how it came out / GOJI WRAP: wraps right round. VOLT the ring light up high, the pose after, hand on the hip / HOODIE DROP. RANGER one leg like a heron scanning the road, long and steady, a nod / TRAIL MARKER: points out the road first. HANK the free hand up flat, STOP, the whole windup, down like a hammer, waves the next car through / BOULDER: two hands. OLD THORNBACK a slow two-claw heave from low and a step after it like he forgot to stop / THORN VOLLEY: the shell goes round. BIG MERV a flipper slap, pat pat / JUST WANTS TO BE WARM: face turned up to the warm. BEN GVIR double pump, chest out, as hard as it goes, a finger at the floor after; arms folded between / the signature two-handed. OFFICER TODD a half-hearted push, a look, a shrug / HALT: a hand up first. THE ELDER a hand on the small of the back, trembling, slow from the hip, the hip after / OLD STORY: a finger up first. PAPPY both hands from between the knees, a hand to the ear after / SPEAK UP: both hands. THE ORACLE on a clock: the arm ticks round twelve to the turn, the release is quantised, and he looks away / FORESIGHT: turns the glass first. MORT on a clock and early: through the throw at three quarters, holding it there till the ball catches up, then the pocket watch / I KNEW YOU'D SAY THAT: nods first. KAEL BRENNICK coils low, drives it like a valve ram, down to one knee and RISES / HOOK LINE: the arm swings out wide. EDRIC SORREL peers over the glasses, down like the stamp, then a second smaller stamp / I'M EARLY. YOU'RE HIGH.: three stamps. BOBBY SCREWDRIVER the forearm screws it in, points after it / READ ME YOUR TRANSACTIONS.: reads the phone, does not look. BOBBY RATCHET the arm goes back in clicks, then forward in one, glasses / SIT. OTHER CHAIR.: points you to it. BYRON PAINS barely moves, flicks it from up there, the arms are folded before it lands / IDIOTS.: does not even look. KYRON STRAINS two hands down on the table, leans into the mic / IDIOT. NEXT.: and the finger. RUBY both hands over the head, a wild toss, sits down hard / MINE!: hugs it and stamps first. SAPHHY still, a stare, a small deadpan toss, applauds / HI.: waves first. THE ALGORITHM autoplay: the arm loops and never stops / RINGS OF CONTENT: three times as fast. THE FEED a thumb swipe up, then pull to refresh / RECOMMENDED FOR YOU: swipes twice.
(The names of signatures and moves are canon; every action above is ours. King Bibi and Ben Gvir get motion only, no words.)

**Hooks outside `ch_pitch.js`** (all in `view.js`, each a call into `ch_pitch.js`): the windup passes `G`. The delivery calls `deliverOf`, and the flight calls `followOf` for the whole flight; both use `k=1` so the snap is not smoothed away. The new ball and the ball back from the catcher go to `catchOf`. Between pitches goes through `resetOf`. The tired block goes to `tiredOf`. The chain fix is `else if(P&&pitchy);`. The pitcher-only stage calls `deliverOf`. And in the ball section: on the one frame where the rules have let go but not yet moved the ball, it stays in the hand. Before, it dropped to the waist for a frame and jumped up.

**Looking at it.** `test/pitch.html` is ours: a sheet of any pitchers at any beats, from the throwing-arm side, with the ball in the hand and a red dot where the flight starts. Examples: `?beats=w:.95,d:1` (top of the windup and the release), `?ids=marcus,marcus&ks=heat,float`, and beats `r:` (between pitches), `z:` (tired) and `c:` (catch).

## The character swarm, put together (thirty-eighth pass)

Will, Dec 16: "Can you do another 5 agent swarm that's solely focused on the characters, their models, animations, pitching deliveries and unique movements for different characters."

Five agents, each on one part of the 42 characters, each with its own new file (src/ch_look.js, ch_pitch.js, ch_move.js, ch_bat.js, ch_soul.js, loaded after models.js) and only short hooks into models.js and view.js. Their sections are above. They merged without a code conflict; the README and one test page needed joining by hand.

## Patch (thirty-ninth pass)

Will, Dec 17: "Patch the game." Fixes for what the two swarms left (ours):
- **Pappy's hands went into his chest** when he squared up behind the walker (the one case over the line in `test/audit.js`, 4.6 cm). Squared, his arms sit a little lower now; the audit is back at 0.
- **The walk-up card** could still be up in the corner as the first pitch of a trip came in. It goes when the pitch is let go, and when a ball is put in play.
- **On a phone the booth's box sat under a super card.** While a card is up the booth steps aside.
- **The pitch hopped on its first frame** for sidearm, two-handed and the babies' releases, which let go up to half a metre from where the rules start the flight. The ball now leaves the hand and joins the flight over its first stretch.

Checked, headless, no page errors: `test/full.js` 390x844, `play.js`, `pad.js`, `desktop.js`, `replay.js`, `record.js`, `franchise-page.js`, `owners-page.js`, `lines.js`; `audit.js 1.5` 0 over; `fuzz.js 20 71` nothing found; `foul.js` OK; pitcher-only soak 60 games, no jams, 4.17 runs a team. The release was checked by the jump test, not watched.

## Lighting and rendering (graphics swarm, fortieth pass)
All of it is ours, and all of it is in `src/gx_light.js`. Nothing in `view.js` or `arenas.js` was edited: the file wraps three `View` methods (`resize`, `setArena`, `setGame`) and the renderer's `render()`, and re-tunes the lights each room already builds.
- **A tone curve and a grade per room, with no extra pass.** three.js leaves one slot for a custom tone curve and hands it one number (the exposure). That number now carries the room as well (whole fours) so the curve, which runs inside every material's own shader, can lean shadows one way and lights the other per room (basement: cool shadows, amber lights; side lot: blue-violet shadows, gold lights; living room: plum shadows, peach lights), lift the colour a little and roll bright things off softly instead of clipping. The strike zone, the pitcher's target, the hitter's arrow, the landing ring, the pitch-colour disc and the comic words are left out of it (`toneMapped=false`), so the hitter's-eye colours are exactly what they were.
- **A light rig per room**, laid over the room's own lights and set as a smooth function of how late the game is (the room's `mood(k)` is wrapped; nothing flickers or flashes). Basement: warm bulbs, a warm key from the front and a cool rim from behind the far wall. Side lot: the low sun is the rim, the sky is the fill, plus a low warm bounce off the near house. Living room: lamps, and daylight from the window on the far wall that fades as the evening comes on while the lamp comes up. The view's own dimmer for a dark-room game is honoured.
- **Depth haze** (`scene.fog`): a faint dark warm tint toward the far wall indoors, a peach haze over the town on the lot that turns blue at dusk. The ball, the signs for the player and all additive glows are kept out of it.
- **Soft contact shadows.** Every character's blob and the ball's are now a tight dark core with a wide soft skirt, tinted per room rather than black, fading and spreading when someone leaves the ground. On the side lot they lie long, away from the sun. The ball's shadow stays straight under the ball in every room, because it is how a fly ball is read. Measured against a shadow map: a character is about 19 meshes, so ten of them in a shadow pass is about 190 more draw calls a frame on a frame of 110 to 200; the blobs cost none (one call each, as before). So: blobs.
- **The lantern's pool**: the ball throws a small warm pool of light on the floor under it, stronger late in the game. One additive quad.
- **A stray shadow fixed**: a new game threw the old models away but left their shadows on the floor (a black blob sat in the batter's box all game). They are taken out now.
- **A vignette** that is one still CSS layer (`#gxv`) between the canvas and the HUD, tinted per room. No pass.
- **How sharp to draw, and a governor.** Pixel ratio is the screen's own, never over 2, and never more pixels than a budget (4.2 million on a big screen, 2.6 on a phone, 1.5 on a very small one), so a 4K TV is not asked for 8 million pixels a frame. If real frames average slower than 23 ms for 90 frames the ratio steps down 14% (floor 0.55); if they hold under 17.6 ms for a long while it steps back. At most 8 steps a session, each at least a second apart. Quality tier (`GXL.q`: 0, 1, 2) is picked once from the screen size; tier 0 does not add the rim light. The light count never changes mid-game, so shaders are never recompiled during play. `GXL.auto=false` switches the governor off.
- **Frame cost** (renderer.info, one pitch frame and one fielding frame, before -> after; games are random so the frames differ a little): phone basement 130/84 -> 131/83 calls, side lot 159/86 -> 165/85, living room 113/77 -> 111/69; TV basement 171/192 -> 165/177, side lot 204/188 -> 202/178, living room 156/163 -> 160/165. Triangles unchanged. Added per frame: one quad (the pool), one directional light, a few instructions per pixel for the curve.
## The rooms (graphics swarm, fortieth pass)

All of it is in `src/gx_room.js` (ours). Nothing the rules read was touched: room sizes, walls, obstacles and RMX/RMZ are as they were, and no lights were added. The file wraps the builders in `arenas.js` from outside (`ARENA_BUILD.*`, `floorTex`, `wall`, `chalkLines`, `backArt`), so `arenas.js` itself has no edits. The old painters still run first, so every lore mark stays (four square, hopscotch, the drain, the fence boards, the posters, crowd, critters, `react`/`poke`).

- **How it is built.** New trim and clutter is poured into one merged mesh with a colour per vertex per room (`gxMB`), plus one for things on the ceiling so they hide with it. Surfaces are repainted on canvas with a fixed seed, so a room looks the same every visit.
- **The basement.** The floor is concrete now, not beige: cooled, mottled, saw cuts, cracks, an old coat of blue-grey floor paint worn through along the base paths, rust from the water heater running to the drain, a puddle mark under the drip, paint spilled by the cans, sawdust by the bench, a doormat at the stairs, grime at the walls. Block walls with a shade per block, lit mortar lips and chipped paint; the strip of shadow at the foot of each wall became a whole-wall grime layer (damp, runs, dark under the joists) with a grey-green gloss coat below the red band on the side walls. The ceiling plane is floorboards. Clutter: a kid's bike, a sled, a shovel and a coil of cord on the wall, the drain stack, a soap shelf and the dryer hose, boxes in the corners behind the plate (labels "XMAS (not the lights)" and "CABLES. PROBABLY." are ours), a crate with an old TV and board games, a card table; in the joists a branch duct, duct seams, conduit from the panel, a dead shop light, cable runs, cobwebs. Chalk lines have dust either side.
- **The side lot.** The lawn has blades, lush and dry patches, clover, mower stripes, dirt paths with stones in and ragged edges, damp round the pool, dead grass at the AC, earth beds along both houses, the hose left out, and the garage's concrete apron behind the plate. Lap siding with a lit top and shadowed lap per course, butt joints and nails; brick footings; grass standing up against the houses and the fence so the lawn does not end in a ruled line. Shutters on every window, flower boxes under the top ones, corner boards, downspouts, a dryer vent, a gas meter, a gnome by the tomatoes (ours). The fence has a cap rail and kick board. Past it: the gravel alley the van is parked in, back fences, five houses with gable roofs and some windows lit, a garage, a second pole, a bin, fuller trees, and a painted far distance on a curved card (hills, tree line, roofs, a water tower, pylons; no names on any of it) that goes to dusk with the sky. The Great Lantern, the Dome and the Gas-N-Go are left in clear view.
- **The living room.** Wallpaper with a small lantern motif (ours) over a chair rail and boarded dado, skirting and cornice, on the three green walls; the fireplace and coat paintings behind the plate have their flat green cut out so the paper runs behind them. Real skirting, rail and cornice stand off the side and far walls. Boards with grain, knots and a shine from the window; the rug has pile, wear along the base paths and a shadow under its edge; tape lines have an edge and a pressed middle. A kitchen doorway on the third base side with the kitchen through it (painting ours), a shut front door on the first base side with a "SHOES OFF." mat (CANON words, the room's own line) and the shoes, a radiator under the window, sockets and the lamp's cord, the dog's ball, bone and bowl, blocks and a toy truck, papers under the table, and books you can see on the bookshelf (they were shut inside it). Plaster ceiling with a rose round the fan.
- **Also.** The wide paintings behind the plate (the garage, the basement banner) are drawn at twice the dots.
- **Cost** (the room alone, no characters, SwiftShader, 1280x720; before to after): basement pitch view 88 to 99 draw calls, 22.8k to 25.9k triangles, high view 92 to 93 calls; side lot 121 to 128 calls, 73.4k to 80.9k triangles; living room 79 to 82 calls, 50.7k to 52.8k triangles. Textures in memory: +3 basement, +4 side lot, +2 living. Nothing new runs per frame.

## Skin: how the 42 are drawn (graphics swarm, fortieth pass)

Everything here is ours (`src/gx_skin.js`, plus the small hooks listed); `roster.js` and the fighter's look data are not touched. The aim: finished toys, not grey-box primitives. Nothing runs per frame, no lights were added.

- **One toy material for characters.** `buildChar` is wrapped: every body material is swapped for a character-only copy with a soft two-tone ramp (lit side comes up fast and holds, a short soft turn into shade, nothing wraps past the terminator so shadow maps are unaffected), the rim light they had (now mostly from above), and a soft dark edge at grazing angles that draws each part's outline. The rooms keep their own materials (they shared the old one).
- **Cloth, drawn on a canvas and wrapped round the trunk** (512x256, one per body): `GXS_CLOTH` says what each shirt is made of. Heather tees, twill work shirts with a stitched button band, pinstripe suits (the king, the mayor, Pappy), Ratchet's loud check, June's gingham, fleece with a ribbed waist for the hoodies, piped tracksuits for Corbin and Desmond, pressed uniform shirts with pocket flaps for Ranger, Hank and Todd, a polo placket for Kyron, dots for Saphhy, woven robes with pleats (Erin's has a stitched vine, the two oracles' a few stars), cells on the Feed (a spreadsheet), fur on the dogs, scales on Thornback and Merv. All get collars, hem and side stitching and painted shade under the arms and at the waist.
- **Shapes.** Limbs are 14-sided (were 10). Boxes big enough to see are bevelled. Shoes are a shaped shoe with a sole that follows it and a rounded toe cap. Cap bills are a curved bill (they were a triangle turned thirty degrees off). Hands are mittens: one wide curl for the fingers, a fatter thumb, a rounded back, and the hole through the fist filled. Beads, buttons and joints use far fewer triangles than a head.
- **Hair sheen** is painted into the vertex colours when a body is folded (a light band near the crown, darker underneath).
- **Faces** (`faceTex` in models.js): human eyes are drawn 1.24x about their own middles, brows are heavier and a touch higher, mouth lines heavier, so faces read at a fielder's distance.
- **Fixes from the front/side/back checklist of all 42:** knees no longer scallop (the ball was the same size as the tubes); the name-and-number strip is cut to each back (it stood off slim backs like a sandwich board, and bellies came through the bottom of the number: Gvir, Glenn, Hank); the print sits lower under a hood (Nexx, Volt, Byron, Ruby had the name hidden); a white ball that hung in the air behind Louie is gone; Merv's hat bands no longer stand out past the hat like wire hoops; the neck is part of the shoulders.
- **Cost.** Per character, folded as in the game: 21.5 draws / 16.4k triangles before, 21.4 draws / 13.4k after. A pitch frame at 1920x1080 with the same people in it: basement 148 draws both ways (60k to 56k triangles), living room 139 to 141 (88k to 83k), side lot 184 to 183 (107k to 114k triangles in that earlier run, before the triangle trims; a later side lot run caught a different moment with an extra runner and is not comparable). Five more shader programs, compiled once. Portrait bodies now free their folded meshes.
- **Switch:** `?gxs=0` on the page or the test gallery draws the bodies as they were (the face and the two ch_look fixes stay).
- **Hooks outside gx_skin.js:** models.js `faceTex` (eye size, brow and mouth weight, `EYEK`); ch_look.js (Louie's stray tail ball removed, Merv's hat band radii); test/gallery.html and test/audit.html load gx_skin.js. gx_skin.js itself replaces `bake` and `gLimb` and wraps `buildChar` and `View.prototype.portraitOf`.

## Effects (graphics swarm, fortieth pass)

All in `src/gx_fx.js`. Everything here is ours: the pictures are drawn on a canvas in code, no canon text is drawn, no rules or balance are touched. No edits were made to view.js or any other file: the file replaces `View.prototype.burst` and `.bit`, and wraps `View.prototype.on` and `.camera`.

- **One pool.** view.js kept 90 glow sprites, 48 cut-out sprites and 10 trail sprites, each its own draw call. They are taken out of the scene. Every effect is now one instanced mesh (640 quads at most, flat typed arrays, nothing made per frame) with one 512px picture sheet: 27 cells of ours (dot, puff, star, spark, ring, streak, paper, sweat, anger vein, steam, !, ?, gloom lines, spiral, scuff, crack, smudge, X, chevron, heart, note, leaf, fluff, curl, diamond, popcorn, glint) plus the 35 cut-outs view.js already had (SHPD). One blend covers both glowing and solid particles. A quad can face the camera, lie on the floor, or sit on a wall. `burst()` and `bit()` keep their arguments, so every effect the game already had still fires from the same place.
- **Bunt contact by kind.** SOFT: a cotton puff and a small ring. DRAG: dashes on the floor the way it went and a low puff. POWER: spikes, stars and a hard ring. A perfect one adds six glints; a super uses fire colours; a whiff is two curls of air. The old ring of dots and the big white flash at contact are replaced by these.
- **A trail per pitch**, in the hitter's-eye colour: heater a tight comet with sparks, floater bubbles, hook turning curls, sinker dashes that fall away, screwball a corkscrew, changeup a dotted line that lingers, signature diamonds and glints. It shows its kind only where the colour is allowed to show: while the eye is open, or when nobody human is hitting. After the eye closes on a human hitter every pitch has the same plain cream trail, so the trail gives away nothing extra. A ball on its way out leaves gold stars.
- **Seams.** The ball has a stitched seam (painted white hide, so the eye colour still tints it true) and turns by pitch: backspin on the heater, tilted for the hook and screwball, barely for the floater, like a top for a signature. The old spin was ten turns a second, a smear.
- **Marks that stay a while.** A slide leaves a scuff on the floor (chalk dust on the lot, tape scuff in the basement, carpet nap in the living room) and drags dust; a dive kicks dust and lands in a scuff; a ball that lands leaves a print; a foul leaves a red X for two seconds; a ball off a wall or the ceiling leaves a crack and a ball print that fade (bigger for a home run).
- **Glove pop** (ring and five ticks), **tag spark**, chalk off the bag, stars at the plate on a run.
- **Home run per room, calm.** Basement: paper streamers come down. Side lot: leaves and dandelion fluff go by on the wind. Living room: popcorn and feathers. The old burst of 40 glowing dots is now paper. Nothing flashes.
- **Super armed:** arrows climb round the hitter in their colour and two rings open on the floor. **Walk-up:** glints in the hitter's colour follow them in.
- **Comic marks over heads:** vein and steam on a strikeout, a sweat drop on a strike (hitter) or a ball (pitcher), steam on a walk, spiral and stars on a hit batter, gloom lines for the pitcher on a home run and the hitter on a fly out, sweat and ! on a bobble or muff, ! on a hold or a wild one, ? on a recount.
- **The final:** paper confetti over the mound in the winner's colour; the old confetti cannon throws paper too.
- **Frame cost** (960x540, draw calls in a pitch frame / a live frame / worst frame seen in 2500 frames): basement 157 / 188 / 350 before, 138 / 170 / 200 after; side lot 198 / 213 / 266 before, 171 / 203 / 217 after; living room 147 / 196 / 344 before, 129 / 168 / 218 after. Triangles unchanged apart from the two hoops taken off the ball.

## Cameras (graphics swarm, fortieth pass)

All of it is ours and all of it is in `src/gx_cam.js`. `view.js` still decides which camera is on and where it wants to stand; every shot then goes past `gxShot()` before it is eased (one line added in `View.camera`), and `View.camera` is wrapped so the camera can be touched once more after it is placed. No rule, no timing and no number of the game is changed; nothing is drawn, so draw calls and triangles are what they were.

- **The pitch is rock steady.** Behind the plate, from the start of the delivery until the pitch is over, the camera does not move, turn or zoom at all (measured: 0 over three thousand pitch frames in each room; before, the release shook it up to 4.7 cm and a quarter of a degree of lens a frame while the ball was in the air). The windup's lean-in is held where it got to and let go afterwards. No drift, shake, wobble or lens kick on this camera.
- **Shake is calm.** The old shake was random noise every frame. It is now a short damped sway, capped (a home run used to ask for 2.5 times the cap), and the cartoon roll is capped too. With `prefers-reduced-motion` there is no shake, no roll, no lens kick and no drift.
- **A slight handheld drift** (about a third of a degree, slow) on every shot except the pitch view and the menus' character stage.
- **The high camera never looks past the wall behind the plate.** On a tall phone the bottom fifth to half of the screen was black under the floor during a ball in play. The camera now slides up the picture (sideways to the lens, so nobody gets nearer or wider) until the bottom edge is on the floor.
- **Nobody runs out of the picture.** The high camera eases after the play, so a fast runner could get ahead of it: the lens now opens just enough to hold the ball (at its real height) and everybody running, head and feet. Lead runner out of frame while the ball was live, phone, basement: 3.6% of frames before, 0 after; TV side lot: 2% to 0.2%.
- **Wide screens: the hitter is off the pitcher.** The plate camera stands a step to the right in landscape, so the hitter's head and hands clear the pitcher (checked for the hitters that came up in the test games, both shapes of screen).
- **Close shots are framed off the model's real height.** The pitcher after a strikeout was a torso with the head off the top (TV) or under the call (phone); the walk-up on a TV had the head under the scorebug. Both now put feet and head (and raised arms) on chosen lines of the screen.
- **A walk has a shot.** It was the back of the hitter's head. Now a cut to the hitter from the front, backing away in front of them if they set off down the line.
- **The welcome at the plate after a home run** is shot from the infield, looking home: whoever hit it comes in face on. It was shot from behind the plate and they stood with their back across the lens.
- **The inning break on a TV**: the two having words were half off the left edge; they are in, clear of the panel.
- **Coming down from the high camera into a room with a ceiling is a cut**, not a glide through the joists and lamps. Low cameras are kept inside the room and out of the rules' furniture boxes.
- **Replays.** One fixed corner of the room became a tripod picked for the play when it starts: near where it ended, side on to the way it came in, looking up the room, clear of the benches, the walls, the furniture and the lally column; it pans with the ball and zooms in as the ball gets to where the play ends. A home run is shot from out on the floor, starting on the hitter and following the ball to the wall. The last half second runs a little slower again (0.3 speed, eased, from 0.5). **The wipe**: a dark band with an amber and red edge crosses the screen into and out of a replay and the cut happens under it (never white, never a flash; with reduced motion it is a plain dip). On a phone the replay aims over the heads so they sit under the scorebug and cards, not behind them.

Hooks outside `gx_cam.js`: one line in `src/view.js` `camera()` (the call to `gxShot`). `ui.js` is not edited: `rpGo`, `rpStep` and `rpEnd` are wrapped from `gx_cam.js` at run time.

Cost, a pitch frame at 390x844: basement 112 calls / 45k triangles, side lot 142 / 95k, living room 92 / 47k, the same before and after (within the particles on screen). The camera's own script time went from about 0.002 to 0.004 ms a frame. No per-frame allocations.

Looked at: every camera in the basement at 390x844, 1920x1080 and 844x390; the side lot at 390x844 and 1920x1080; the living room at 390x844 and 1920x1080 (stills taken out of scripted games, plus counts over 25,000 to 40,000 frames a room of the ball and lead runner leaving the frame, the pitch camera moving, and a low camera inside furniture or outside the room: none).

## The 2D: HUD, cards, menus (graphics swarm, fortieth pass)

All of this is ours (no canon text was changed; the only new words on screen are the radar chip's layout of words that were already there). The look lives in one block at the end of the CSS in `src/shell.html` ("ONE SYSTEM") and in `src/gx_hud.js`.

- **One system.** One panel (dark glass, ink outline, round corner, hard drop shadow, a hair of light on the top edge), one set of corner sizes, one type floor (nothing on screen under 11px), the same chunky key for every button. The HUD lost its slanted broadcast boxes and wears the menus' toy-box panels: scorebug (team tabs, boxed scores, inning block, bases, count lights), hype meters, pause, who is up, the booth, the zone tracker, the pads.
- **The mark.** "LBA" is three toy-block letters under a string of bunting with a lantern on the end of the string (`GXH.logo()`: text plus one small SVG, sized in em). Title and loading screen. The ribbon under it is unchanged words.
- **Picture cards for all 42.** Each 3D snapshot came back on one flat colour. `GXH.dress()` swaps that flat colour for a backdrop in the character's own colour: a pixel-grid sky for Pocket Lantern (the console), a studio sunburst for Mistake Bay (the show). Done once per face at boot from pixels the snapshot already read back (a wrap of `View.portraitOf`), so every place a face is shown gets it.
- **Big screens.** Menus and HUD are scaled as a whole (`--z`: 1.2 from 1100x700, 1.35 from 1500x800, 1.6 from 1800x950, 2.2 and 3.2 for 4K) so a TV across the room reads like a phone in the hand. At 1920x1080 the smallest text is about 17px and body text 24px or more; before it was 11 to 15px.
- **A phone on its side.** It was broken: the big-screen title rules also matched an 844-wide phone and pushed PLAY BALL off the bottom; in a game the pitch buttons, the walk-up card, the chat card and the call word sat on top of each other and on the hitter. Now: the title is mark and floor on the left, buttons on the right, nothing to scroll at 844x390 and 667x375; aiming is under the left thumb and the four pitches are a two-by-two block in the right corner with the throw button, so the plate and the target stay in view; chat goes between the scorebug and the meters; the walk-up card takes the name plate's place for its two seconds.
- **Things that sat on each other.** The pitch name and the radar gun ("THAT WAS THE HEATER, 16 MPH") used to be drawn across the middle of the screen through the call's second line: it is a chip in the right column under the zone tracker now. The hitter's-eye colour legend used to float over the left of the field: it is a strip on top of the bunt buttons, part of the pad. The timing word sits on top of the timing bar instead of on the zone. `GXH.layout()` measures the two columns when the layout changes (never per frame) and hands the CSS the lengths.
- **Time out.** The HUD fades while the pause card is up, so the card is the only thing to read.
- **Calm.** The pulses are slower and smaller (the full hype meter, the on-air dot, the draft track, TAP TO PLAY ON), a run on the scorebug bumps without the brightness pop, the call word no longer starts at 2.6x size, the title's glow breathes over 4 seconds, and the "flash" signature pitch swells to a warm glare and fades instead of popping to pure white.
- Small text raised to the floor: pitch descriptions on the pitch buttons (were 8px on a phone), bunt-button notes, the legend, tags on the line-up cards, place-card tags, stat bars.
- Narrow phones: a row of choices too wide for a 320 to 360 wide phone wraps instead of running off the side (franchise "a second owner", "you bat").

Hooks outside `gx_hud.js`: `src/ui.js` (title() uses `GXH.logo()`; layout() ends with `GXH.layout()`; eyeSaw() writes the chip's markup with `GXH.saw()`; the flash pitch's glare fades in and out); `src/shell.html` (the CSS block; `#eyekey` moved from the HUD layer into the bunt pad). No change to what any menu or button does.

Looked at: every menu, the pitching and batting HUD in all three rooms, a call, time out, a super card, the break, the final, and the franchise walk, at 390x844, 844x390, 1280x720 and 1920x1080; the title and every menu measured at 17 sizes from 320x480 to 1920x1080 (buttons reachable, nothing off the side, smallest text). Frame cost: none of this is in the 3D frame. No draw calls, triangles or shadow casters added; the only per-frame DOM work is what was there before.

## The graphics swarm, put together (fortieth pass)

Will, Dec 17: "Put 6 agents on this game", then: "all 6 must be graphics focused." Six lanes, one file each (`src/gx_light.js`, `gx_skin.js`, `gx_room.js`, `gx_fx.js`, `gx_cam.js`, `gx_hud.js`, loaded after `view.js`), written up in the six sections above. No rules, balance, sound or lines were changed. All of it is ours.

Merged one lane at a time; the only conflicts were this file and the built page. After the merge, headless, no page errors: `test/full.js` 390x844, `play.js`, `pad.js`, `desktop.js`, `replay.js`, `record.js`, `franchise-page.js`, `owners-page.js`, `lines.js`; `audit.js 1.5` 0 over; `jumps.js 2 solo` the same kinds as before. Looked at after the merge: the title on a phone, and a pitch frame in each room at phone and TV size. Not looked at together: replays, home runs, the final, franchise screens, phone on its side.

## Pitchers bat, and a round of bugs (forty-first pass)

Will, Dec 17: "pitchers need to bat too idk how I never realized they don't. Also do a round of bug fixing."

**Pitchers bat** (ours). Each side has an order of five: the four hitters, then whoever started on the hill (`t.order` in `core.js`, set once). A change of pitcher moves nobody in it; the old rule, where the one who came off the hill took the reliever's spot in the order, is gone, and the time-out card says so. The box score lists all five, and the pitcher is in the bench chatter when their side is up. Everything else (the bench, the walk-up, the walk back) already drew whoever the rules sent up. `test/fuzz.js` checks the order of five.

**Bugs**, found by stepping whole games at phone and TV size and reading the frames, and by `test/jumps.js` (all ours):
- The walk-up camera stood on the bench's side of the plate, so whoever was on the bench stood in front of it (a back across a third of the screen). It stands on the other side.
- On a wide screen the walk-up card came in on top of the name card and the booth. They step aside while it is up. On a phone the name card does the same for a super card.
- From the high camera the haze greyed the whole floor, because it was measured from the lens. It starts further out when the camera does.
- A slider hopped half a metre onto the bag the moment the rules said ON.
- A batter a step short of first when the play ended was put on the bag and run through from there. They run the last step.
- A dead ball straight above the mound was simply in the pitcher's hand again (the check for "throw a new one in" measured along the floor only).
- The super bunt's glare is a third as strong (Will: no flashing).

Checked, headless, no page errors: `full.js` 390x844, `play.js`, `pad.js`, `desktop.js`, `replay.js`, `record.js`, `franchise-page.js`, `owners-page.js`, `lines.js`; `audit.js 1.5` 0 over; `fuzz.js 20 71` and `40 71` nothing found; `foul.js` OK; pitcher-only soak 60 games no jams, runs a team 4.47 / 3.80 / 4.10 by room; `jumps.js 3 solo` nothing but the cuts at the change of sides. The walk-up was looked at again at 1280x720 and 390x844.

## Due up shows the pitcher (forty-second pass)

Will, Dec 17: "The next up batters do not show the pitcher still, but he does bat now." The DUE UP list on the break between halves still counted four hitters. It reads the order of five now (`ui.js`), and the house rules page says the pitcher bats fifth. Ours. Checked headless at every break of a seven-inning game: the list matches the order, the pitcher included. `full.js`, `play.js`, `desktop.js`, `pad.js`, `replay.js` no page errors; `fuzz.js 20 71` nothing found.

## Patch (forty-third pass)

Will, Dec 17: "let's just run a simple patch on the game and look for bugs and do bug fixing." Fixed (ours):
- **HOUSE RULES had no way out on screen.** Its BACK button sat under the bottom of the page on a phone and on a TV; you had to scroll to leave. It is in the bar that stays on screen now, like every other page. (The random-press test got stuck there too: it pressed 10 different things in 1,500 presses before, 103 in 400 after.)
- **The timing word broke onto two lines over the pitcher** ("STRIKE 1. BACK IN THE BOX."): centred from the middle of the screen it was only allowed half the width. One line now, a little smaller on a narrow phone.
- **Old names for the DRAG bunt**: the keyboard help still said "S aimed", and the page's description said "aimed" bunts.

Looked at and left alone: the catcher is not drawn on the pitch view in a full-field game (on purpose, the camera is their eyes); the walk-up card was only caught mid-slide; the NaN in `test/franchise.js` output is the test's own 0/0.

Checked, headless, no page errors: `full.js` at 390x844, 844x390 and 320x568, `play.js`, `desktop.js`, `pad.js`, `replay.js`, `franchise-page.js`; `monkey.js` 400 presses from the title, no errors; `franchise.js`, `owners.js` OK; `audit.js 1.5` 0 over; `fuzz.js 20 71` nothing found; `jumps.js 2 full` nothing new.

## PC roster fits, and an Xbox controller check (forty-fourth pass)

Ours. Will: on a PC you should see the whole roster without scrolling (phones can still scroll), and check the game works on an Xbox controller.

- New `src/fit.js`, loaded last. On a wide screen (1000px or more, landscape) every menu is measured after it opens and shrunk just enough to fit, never below half size. Phones and portrait screens are left alone.
- THE LEAGUE on a PC: the 42 faces sit in 14 columns, the 3D stage is shorter, and the write-up under the faces sits in its own small box that scrolls by itself, so the faces and buttons never move. The franchise trade lists show two to a row on a PC.
- Checked headless at 1920x1080, 1366x768 and 1280x720: setup, lineup, The League, franchise start, draft, hub, standings, free agents, trades, league office, roster, season two and the book fit with no page scroll. Long reports still scroll: scouting report, stats, box score, contract offer, playoffs.
- Controller: the pad could not reach the franchise trade rows (they are not buttons). Fixed: the d-pad now reaches anything clickable in a menu. The right stick now scrolls a menu (or The League's write-up box).
- One pretend Xbox pad, nothing else, at 1280x720: title, The League (grid moves, pick a face, reach the 42nd, B back), PLAY BALL to a game, START pause and resume, a whole inning pitched, bunted, run and fielded to the final with a replay; franchise draft, TRADES tab, a trade row picked. All passed. A real controller and TV were not used: nothing here is checked on a real pad yet.

## Not done yet

- (fortieth pass) The six lanes were each measured alone under software rendering. How the whole thing runs on a real iPhone is not known; `GXL.auto` steps the picture down if frames run long, and that has never been seen working on a device.
- (fortieth pass) On a tall phone the hitter's head still covers part of the pitcher's body for some pairs; the wide-screen camera was moved for this, the phone one was not.

- Rooms (fortieth pass): looked at in headless Chromium stills (fixed cameras, the pitch camera at TV and phone sizes, late-inning light), not on a real phone or in motion; texture memory was counted, not measured on a device. The two wide back paintings are now 2048 wide (about 4 MB each before mipmaps). New clutter has no collision, as before: the ball passes through the bike, the boxes and the shoes. Bases, the scoreboards and the home run wall art were left as they were. The far wall of the living room has no dado (it keeps its own painted wall). No chain-link anywhere. Nothing here casts or receives shadows on its own account: that is for the lights lane to switch on (meshes are named gxBasement, gxBasementCeil, gxSidelot, gxSkyline, gxLiving, gxLivingCeil; walls are named wL wR wB wF, overlays wLo wRo wBo).
- Skin (fortieth pass): checked in gallery stills of all 42 from the front, side and back and in game frames in the three rooms at 1920x1080 and 390x844 under software rendering, not on a real phone. Cloth patterns stop at the shoulder (sleeves and trousers are plain colour). Props that are handed to a character during play (ch_soul.js) and the rooms keep the old material, so they lack the dark edge. Names on the back are still hidden by long hair (Erin, the Oracle), June's hat and bob, Kael's scarf and the baby carriers' straps. Will's and Erin's cap peaks are still slabs. Frame cost was compared on unseeded games, so the before and after frames are close but not identical.
- (effects, fortieth pass) Wall marks are placed from the rules' wall positions: on the side lot's back fence the mark could not be seen in a test still (it may sit behind the signs), and a ball that clanks off furniture in the room gets no mark. The pitch spin is drawn the same for a human hitter after the eye closes (a 6cm ball; judged not readable, not measured). Effects were checked in stills and short frame runs under SwiftShader, not on a real iPhone. The `word()` pop-up letters are still 5 separate sprites.
- Cameras (fortieth pass): judged from stills and from counts, not watched moving on a phone or a TV; the drift, the sway and the wipe's speed may want turning. The pitcher-and-hitter overlap check on the plate camera covered only the hitters who came up in the test games, not all 42. Replay tripods avoid the furniture the rules know about (the `obs` boxes) and keep off the walls; a room prop the rules do not know about can still stand in a replay's foreground. The side lot and living room were not looked at in 844x390. On a phone the high camera now shows more empty floor above a play near the plate (it used to show black below it). The portrait walk-up, the duel stares, the strike cam, the super cam, the trot and the last-out cameras were looked at and left as they were. The white flash on a super bunt and on the "flash" signature pitch is ui.js's and was not touched.
- (2D lane, fortieth pass) Checked in headless Chromium only, not on a real iPhone or a real TV. The big-screen scale uses CSS `zoom` (Chrome, Safari, Firefox 126 and later); an older Firefox shows the old small sizes. The setup, line-up and franchise screens still scroll on a 720p or 1080p screen (they did before; they are taller now that the text is bigger). On a phone on its side taller menus scroll, as before. The super cut-in band and the seven super card skins were kept as they were apart from their place in the right column. The portraits are still 128px renders, so the big card on a TV is a little soft. The "flash" signature pitch still covers the screen for about half a second (it is the pitch's whole trick); it is warm and eased now, not white and instant.
- Moving (thirty-eighth pass): the slide pose is only as long as the view's "hot" window, so a fast slide is short on screen; the stride match assumes the view's phase rates (3.3 per metre for runners, 3.2 fielders, 3.0 walking) and slips at the walk-in's fixed rate; the dogs' gallop and the robots' march are not foot-matched; the Feed's buffer and Zeke's glitch are poses only; test/move.html loads all five ch files but test/gallery.html was left alone (to avoid colliding with the other lanes).
- (bat lane, thirty-eighth pass) Walk-ups and home run trots were checked for all 42 and left as they were (all already had their own); the walk-up close-up cuts off the tallest heads (Byron, Kyron), which is camera framing and was not touched. The plate camera only holds for about 0.1 s after contact, so most of the follow-through is seen from the field camera. Trots were not looked at in a real home run.
- Personality in motion (thirty-eighth pass): watched in frame sequences from scripted games (bench through a strikeout and a forced home run, the wall group, a break, the end), not on a phone. The break's gestures read the two lines off the break card on screen (`#brk .bq span`); if the card's markup changes they fall back to each character's own talking habit. Opposite reactions only fire between the batter and the pitcher (in the solo game nobody else is on the field); a fielder's own celebration is the old one, without the wind-up. The anticipation is softened by the bench's pose easing; it shows, but less than in the test page. The losers who sit on the floor were placed by eye for the human builds; the toddlers and the tallest may sit a little high or low.
- Look pass (thirty-eighth): most of the new worn pieces are for close-ups, walk-ups and replays; at a fielder's distance they are a few pixels and the outlines are still carried by hats, hair and colours. Beef's collar and Kyron's headphones are partly behind the head and beard from the front. The plumber's crack only shows from close behind. Shiny tracksuits and fur were not done (each would cost draws). Nothing was watched moving on a phone; the scarf tail and the Feed's wheel were seen in stills only.
- Thirty-eighth pass, pitching: watched in frame sequences, from the side, from the front and from the plate camera, not moving on a phone. The finishes and resets may want their timing turned. Sidearm, two-handed and the babies' releases still sit 0.3 to 0.5 m off the flight's start point (`G.S` is the same spot for everybody), so the ball takes a small jump there on its first frame. Between-pitch routines that use the free (left) arm are mostly hidden from the plate camera.
- Thirty-seventh pass, characters: the squash and stretch and the head lag were measured (springs stay within about 15%) and seen in stills, not watched moving on a phone; the amounts may want turning down or up. The bigger heads were not checked against every camera framing (close-ups at the plate look right). Byron being taller is looks only; hit and catch heights were not changed. The fifteen new walk-ups were seen in one still each.
- **Nobody has heard the new sound either.** It was checked by rendering every sound offline (peaks, no broken values), not by ear. The toy piano, the slide whistle and the sting may be charming or may be annoying; the levels are a guess.
- The screen animations and the end-of-game stars were seen in stills, not watched moving on a phone. The stars-of-the-game scoring is a first guess.
- The landscape pitching pad was fixed for the short phone size; the who-is-up card and the hint line still touch each other there.
- Thirty-seventh pass (camera and feel): the jump test still lists what it listed before this pass: the cut at the half-inning switch, the catcher who is not drawn behind the plate on a wide screen (by design), and now and then a runner who has scored or been put out leaving on the frame the next hitter comes up, and the new ball arriving at intro. None of those were fixed here.
- The super cut-in banner and the big call words (ui.js) sit across the middle of a phone screen, and in the home-run ride and the stare they cover what the camera is showing. That is the UI's to move; the camera puts the ball and faces in the clear part below where it can.
- The pitcher shot in the stare is from the plate side; if the pitcher is still walking back to the hill it is a back, not a face, for its first moment.
- Arenas do not offer `react()` yet, so the crowd hook does nothing until they do.
- The home-run wall shot in the side lot looks at the fence; the ball that went over is not drawn going on into the neighbour's.
- The walk-off was seen by firing the walk-off event on an ordinary last out, not in a real walk-off.
- Rooms (thirty-seventh pass): the crowd was checked in stills and by numbers over whole games (no NaN; waving, cheering, ducking and cards all happen), not watched moving on a phone. The side lot's sprouts rarely duck: a ball near the back fence is usually already a home run.
- The side lot costs the most new draw calls (+35 at 960 wide). If the phone stutters there, the birds, butterflies and the sprouts' arms are the first things to merge or drop.
- The Gas-N-Go canopy is small and partly behind the trees from the plate; the H.O.A. notice and the flyers are small from the batting camera. The pole the old flyers were meant for is hidden by the neighbour's house.
- The fence is drawn on both sides, so from behind (a fly ball's camera) its words are mirrored, as they were before.
- **Voice pass:** about 2,000 new lines were written in one sitting. A watched seven-inning game (191 booth lines, 160 different) was read back, but most single lines have only been read in the file, not met in play. Some will be off for the person: say which and they go.
- The booth's name labels make each booth line a few characters longer; on a phone the box was seen in stills, partly under the super card when one is up (as it was before).
- Canon "hi" lines in sentence case ("Hi, everybody. Nobody touch my seeds.") still show in sentence case next to the capitals; left as written.
- Thirty-eight sets of pitch names were assigned by position in each move list and read through once. Two were changed by hand (Gvir, Edric); others may read oddly on a particular pitch.
- Long pitch names wrap inside the buttons on a phone; that was not looked at for every pitcher.
- Nothing in the thirty-fifth pass was looked at. It was measured by the jump test and runs without errors.
- The ball that was lying on the floor after a play still just goes when the new one is thrown in.
- **The phone menu is not confirmed fixed.** The emulator never lost the menu, so if it is still missing on the real phone the cause is something an emulated iPhone does not show; which screen it is, and whether the phone is upright or on its side, would narrow it.
- The catch held up and the ghost hovering were not looked at.
- The losing side at the end, the walk off on the third out, the dust, the half-inning banner, the scorebug jump and the milestone lines were not looked at; they throw no errors.
- The lean, the take and the scoop were not watched moving. The lean is the one most likely to need its amount changed.
- The knees and elbows were looked at on people. The dogs and the two big ones have them too and were only seen running, small.
- The high-fives, the safe sign, the power bunt and the walk out to the field were not watched; they pass the jump test and throw no errors.
- The between-halves read was confirmed in the page's text, not seen on the card.
- The cut into the break is still a cut: nobody is seen leaving the field.
- The jogging back was measured, not watched. A pitcher who is a long way from the mound can still be on his way when a quick pitch starts.
- The start of the bunt is under the hit word that pops up on contact, so the first few frames are hard to see.
- The running was checked by numbers (the hitter is drawn 0.75 m past first and comes back) and in two strips of small stills. Rounding the bags, the foot on the bag and the walk back were not watched moving, and not for every size of character.
- Zeke's and Corbin's new signature flights were written from the maths and not watched.
- **The with-fielders game got worse for hitters**: 2.39 runs a team, from 3.63. Fielders now stand where they can reach the bag and the drag bunt is easier for an infield to handle than the old aimed one. It is not the default and was not tuned.
- Which three pitches each of the other 38 throws is a first go.
- **Fielding was not weakened.** Will said to do the field first and see. With the bases where they were, a bigger room does not by itself make a short hit safer: the pitcher still gets to it and to the bag at the same speed. If it still feels like the fielding wins too much, the next step is the pitcher's reaction time.
- The slow-then-fast look: the cause was not certain. The fix is for the stop-and-go starts. If it still happens, the other candidate is the automatic replay of a close play at first, which shows a REPLAY badge.
- The rooms were checked in stills. Something may still stand a little off a wall, and the far corners are emptier than they were.
- The meter over the pitcher and the painted ball were seen in stills on a wide screen only, not on a phone and not moving.
- The with-fielders game got the bigger rooms but not the extra carry; it was not tuned.
- The throws and waiting stances were seen in stills of eight characters each, not moving and not for all 42. Arms folded took three goes to stop looking like a boxer; others may still be off on unusual bodies.
- The new faces were seen from the front in stills. Whether the robots' screens read from across the room in a game was not looked at.
- Owner trades were scripted, not played by two people.
- **Still no real controller.** The desktop pass was screenshots and a pretend pad. How the stick feels, and whether the aim moves at the right speed, is for a real one.
- Nobody has listened to the sound. It was built blind; levels and whether the voices are charming or annoying are unknown.
- The fidgets and the breathing were not watched moving; the postures, faces and shoes were seen in stills.
- The 714 new lines were written in one sitting and not read back in the game. Some will be off for the person; tell me which and I will strike or rewrite them.
- Speech still shows one card at a time, so a two-line exchange is two cards in a row, not two people on screen together.
- The restat is a first go by hand. Nobody has played with the new numbers; franchise payrolls and who goes first in drafts will have shifted with them.
- The timing bar and the short strike cam were each seen in one still.
- The fielding was looked at in six close-up stills (a reach, a pickup, a throw, a catch at the bag, a fly, a slide). Tags, dives and bobbles were not looked at, and none of it was watched moving.
- Hits with the aim in the middle now spray by pitch location; whether that feels right in the hand is for Will to say.
- The trots were seen in one still (Marcus). The other 41 have not been looked at.
- The rooms' new props were placed from the code, and seen in six small stills; nothing was checked for overlapping what was already there.
- Two owners: tested by script (three seasons headless, one season through the page). Nobody has played it. An owner-against-owner game was created but not played by two people.
- Rumble needs a real pad to mean anything.
- **No real controller has been plugged in.** The pad code was driven by pretend controllers through the browser's own interface. Stick feel, dead zones and button comfort on an actual Xbox pad are unverified.
- Two-player was tested for a half inning by script, not played by two people.
- Arm fatigue numbers are a first guess; scoring in simulation is 2.5 runs a side full field and 3.45 pitcher-only with it on.
- Lore animations of their own in play (beyond the walk-ups) were not added this pass.
- The stage additions are the back walls only.
- The random presses rarely get deep into a franchise season or a full game on their own; most of what they cover is menus.
- The trousers were looked at standing, crouched and sliding, front and back, not in a game.
- The between-pitch animations were seen in a handful of stills, not watched. The small ones (nod, stare) barely show on Beef.
- The new kinds of contact are balanced by simulation only. Bloopers are still caught two times in three.
- `test/franchise-page.js` failed once in three runs on a button that redraws during the CPU's draft picks; it passed on the reruns. Looks like test timing, not checked further.
- The audit measures spheres and an egg for the trunk, at sampled moments. It does not know about clothes, hats, bellies in profile or skirts, and a pass through it is not the same as looking right. The stills looked at this pass: every carry, every squared hold, slides, dives and the gallop, from one angle each.
- A skirt still shows a little through the floor at the edge when its wearer slides.
- The super cut-in camera sits close on a phone-shaped screen; the hitter's head is near the top panel.
- The grip animations and the new hands were checked as still frames and in short headless runs, not watched at length.
- Franchise balance is checked by simulation only, not by play.
- The book on you was only seen empty and, through the scouting tab, filled by simulated games; the part where the other side adapts to you has not been felt in play.
- MVP 2005's two mini-games have no equivalent here yet.
- **Not played on a real phone.** Everything was checked in a headless browser at phone and desktop sizes. Timing windows, button sizes and frame rate on an iPhone are unverified.
- Balance comes from simulation, not from play. The numbers to turn are `TUNE` in `src/core.js`.
- One player against the CPU only. No two-player.
- No saved season, only a win/loss record.
- The swarm's work was tested together but not watched together on a phone or a TV: the squash and stretch, the new cameras, the crowd, the sound and the screen transitions all at once.
- The five character lanes were tested together but not watched together moving on a phone or a TV.
- Lighting (fortieth pass): frame time was only measured as draw calls and triangles under SwiftShader; the governor and the pixel budget have not been run on a real iPhone or a real TV. The thresholds (23 ms down, 17.6 ms up) are a guess for 60 Hz screens.
- Lighting: the room thumbnails and the portraits are drawn to off-screen targets, which three.js does not tone map, so they keep the old flat look and do not get the grade or the new rig.
- Lighting: shadows are blobs, so furniture and held items cast none, and a character lying down still has a round shadow. The basement's ceiling bulb glows (the room's own sprites) read a little hotter under the new curve.
- Lighting: there is no menu switch for quality; it is automatic only.
- (forty-first pass) A pitcher who makes the last out, or is left on base, walks to the hill like anybody else; nothing was done about how tired a pitcher is from running the bases.

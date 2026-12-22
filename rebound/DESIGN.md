# Kip & Moxie: Concrete Kingdom · design plan

The README says what's built. This file says what the finished game is meant to be, how the loop holds
together, and how far along we are. Everything marked **(built)** is in the game today; everything marked
**(planned)** is design only. Names and story beats marked **(planned)** are proposals: change anything.

## The pitch in one line

Kip is nobody's kid with half a skateboard. Moxie is a living ball that fell out of the sky. Together they
skate Scrap City from the rooftops down, and by the end the whole city knows their names.

**Theme:** the city's motto, carved on the Founding Stone: *"If it's broke, it's ours."* Kip, the city
and Moxie are all things someone threw away. The game is about them turning out to be worth something,
and about Kip finding out he was never really nobody's.

## The story

### What's already planted (built)

- **Kip's notebook** (City Story behind the billboard): *1. Find a board that doesn't fall apart.
  2. Skate every spot in Scrap City. 3. Win the Concrete Crown. 4. Find out whose hoodie this was. It was in
  the box with me.* Items 1–3 happen in play today. Item 4 has no payoff yet.
- **Moxie** fell out of the sky "like it came all this way for you specifically". Where from is never said.
- **The Ironworks**: the factory the city was built around. It shut, the trains stopped, and Clanky the Tin
  Man's head sits in the plaza (his eyes "flicker when somebody lands something big"). A shrine on the west
  edge holds a photo of four hundred workers in overalls.
- **The lights are dying.** Something in the south lots is drinking the power. That turns out to be Grimlamp,
  and beating it brings the city's lights back.
- **The Clank gang** run the junkyard and stole Moe's Golden Doorbell.

Mister Gilt ties them together, and Act 3 (built Dec 22 2026) ends the story: see below for what each part became.

### The shape of the whole game (built)

Three acts and a finale. All of it can now be played from the opening to the credits.

**Act 1 · Nobody's Kid** (built: opening → Doorbell Heist → Construction Tower → Galleria)
Kip meets Moxie, rolls into the plaza, and does odd jobs for people who never used to notice him. Moxie
learns Rubber, Heavy and Sticky.
*To add:* after the Bulwark falls, Kip finds a work order in the junkyard. The Clank gang weren't after the
doorbell; it was cover. **"GILT HOLDINGS. Find the thing that fell from the sky. Big reward."** Someone
is looking for Moxie.

**Act 2 · Lights Out** (built: LUX Lightworks → Grimlamp; rivals and Two-Minute Runs open up)
Flicker teaches Crystal; Kip takes down Grimlamp and the city lights come back on.
*To add:*
- Grimlamp becomes the main path, not optional. It's the Act 2 climax.
- Its wreck has a **Gilt Holdings** plate, and a fat cable runs from it north, under the canal, toward the
  Ironworks. Grimlamp wasn't wild. Someone built it to drink the city's power and store it.
- **Mister Gilt** (planned antagonist) makes his first appearance: a stoat in a white-and-gold suit who used to own
  the Ironworks (see "The villain" below). He is smooth, generous and never quite threatening. He shows up at the plaza, praises Kip's
  skating, and announces he's sponsoring this year's Concrete Crown.
- The locals' gossip turns to Gilt: Nana goes quiet about him, Glint has seen his trucks at night, Pinch
  says his ships are back at the docks.

**Act 3 · The Gilding** (built: `js/gilding.js`, `js/act3.js`; differences from this plan are listed after it)
With the lights back on, Gilt makes his move. Overnight he **gilds the city**: gold paint over the murals,
skate-stoppers bolted onto every rail and ledge, NO SKATING signs, Polisher drones buffing the colour off
the walls, and Gilt Guards on scooters. Each district goes flat, gold and quiet, and its music drops to a
muzak version of itself.
1. **Reclaim the city.** Kip takes it back one district at a time: Shop Row and the plaza, the canal, the
   skatepark, the docks. In a gilded district:
   - Grinding over a skate-stopper knocks it off; a Heavy slam pops a whole row.
   - Kickflipping off a NO SKATING sign knocks it flat.
   - Bouncing on a Polisher drone splats it, and the colour floods back round it.
   - Gilt Guards chase Kip when they see him skating. Lose them over a gap or up a drainpipe.
   Fill the district's meter and it snaps back to colour, the locals come out cheering and the real music
   returns. Each district's rival (Dot, Vex, Gully, Bramble) helps take back their own patch, so the rival
   sessions become story. **This is the main Act 3 loop. It reuses every district we already have, and its
   grey-to-colour before and after is the best trailer shot the game will ever have.**
2. **The sponsorship.** Halfway through, Gilt invites Kip to his gold limo and offers him a contract: a
   gold-plated board, his face on every billboard, and he'll call off the Guards. The player gets a real
   choice: SIGN or WALK AWAY.
   - **Walk away:** Gilt smiles and says "everybody signs eventually."
   - **Sign:** the game cuts to a fake ending. "Kip skated for Gilt Holdings forever. THE END." Five
     seconds of gold-on-black credits roll, then Moxie spits the contract out, chews it up, and the game
     carries on.
   This is the moment people will clip and share.
3. **The Crown.** Gilt sponsors this year's Concrete Crown to look like the city's friend. Kip enters
   anyway; the rivals skate against Kip but cheer Gilt's name with gritted teeth.
4. **The ceremony.** Gilt presents the crown on the plaza stage and announces he's reopening the Ironworks:
   jobs, lights, a city run properly at last. All it needs is a spark to relight the great furnace. Then
   his crane drops a cage and takes Moxie.
5. **Kip alone.** The first section with no Moxie: no board and no forms, just Kip's own feet (run, big
   jump, wall jump, drainpipes, ledges). It's a rooftop chase after Gilt's truck across Shop Row and down to
   the canal. It's short and tense, and it shows how much Moxie added by taking it away. The controls
   panel shows the on-foot set.
6. **The reveal** (Nana Rivet, back at the fountain). She was the Ironworks' furnace keeper. The furnace was
   alive in its way: the night Gilt shut it down to sell it off, she let its last spark go up the chimney so
   he couldn't have it. That spark has been bouncing round the clouds ever since, and it came down when the
   city started dying. That spark is Moxie. And the hoodie in Kip's box? She knitted one for every furnace
   worker. The box was left at the Ironworks gate on the last night, and the crew all took turns looking in
   on that kid until the city scattered them. *Nobody's kid* was always *everybody's kid*. (How much of
   Kip's origin to tell, and how sad to make it, is your call. This version keeps it warm and open.)
7. **Rally the city.** Kip can't get into the Ironworks alone. Each ally does one favour, built on systems
   the game already has:
   - Ladle drives Kip through the gate in the delivery van (a skitch section).
   - Gully's gulls and Cal's pigeons scout the guard routes (a Rush Delivery-style route under a clock).
   - Chip builds a ramp over the wall (a Playground piece used in the world).
   - Flicker's searchlight blinds the gate (a Crystal beam puzzle).
   - The rivals each hold a line open (short challenge runs).
   - The Clank gang switch sides: Gilt stiffed them on the doorbell job, and the Bulwark rams the gate.
   You need some of these, not all, so players choose their way in.
8. **The Ironworks** (new district, north-west past the shrine): rail sidings, conveyor lines, a slag-heap
   bowl, catwalks and the furnace hall. It's the best skating in the game and uses every form.
9. **Finale: Clanky Reborn.** Gilt has rebuilt the Tin Man's forty-foot body round the furnace and put Moxie
   in it as the heart. Clanky waves at Kip the way he used to wave at the trains, because Clanky was never
   the villain. The fight has three phases, and Kip gets Moxie back mid-fight to finish it with every form:
   - Phase 1, on foot: climb the body.
   - Phase 2: grind the arm rails.
   - Phase 3: Moxie freed, all forms.
10. **Ending.** The furnace is relit, owned by the city ("if it's broke, it's ours"), and the lights stay on
   for good. Clanky's head goes back on the plaza with its eyes lit. Nana gives Kip a new hoodie with his
   name on it. Credits roll over a free-skate, and the notebook gets a last line in Kip's handwriting:
   *5. Keep skating.*

**What was built differently from the plan above:**
- The four districts are the plaza (with Shop Row), the skatepark, the canal and the docks. They can be won back in any
  order. The rivals don't help skate their patch; one pal per district calls in when it's free.
- Stoppers come off under a grind or a slam near them. Signs go down when he rides, spins or kicks into them.
- After the Gilding the Crown opens to Kip whether or not he's beaten three rivals, and the field eases off a little
  after each loss, so nobody gets stuck on the story.
- The chase runs over Shop Row's four roofs and ends on the road, not in the canal.
- The favours are: 6,000 points in the canal (Cal), 8 seconds of grinding (Chip), five mooring lights against the
  clock (Pinch), five gold crates (Glint and the Clank gang) and four doorbells (Moe). Any three open the gate.
- The Ironworks has no gaps, tapes or rival of its own yet, and the Bulwark has no gold armour.
- Clanky's three phases: the mended board (grind a stuck arm up to the cage, three times), every form (Heavy on two
  plates, then Crystal against Gilt's lamp, twice), and one last grind up an arm he offers.

**After the credits (built: free roam, morning sky, Kip's new hoodie, the Ironworks stays open. The rest is planned):** the city stays open. The Crown can be defended yearly (rematches),
everything unfinished is still there, Gilt's gold limo becomes a new skitch line, a few gilded rails are left for the post-game to clean up, and the Ironworks keeps its
gaps, tapes and a rival. A "New Game+" isn't needed.

## The villain: Mister Gilt (built)

**Mister Aurelius Gilt** of Gilt Holdings. *"Everything shines when it's mine."*

- **Who:** a stoat in a white suit with gold trim, white gloves and gold teeth. His walking cane has a little
  lamp on top, and Grimlamp's eye is the same lamp, scaled up, because he built it. He polishes things
  while he talks. He rides in a gold armoured limo, the **Gilded Carriage**.
- **What he wants,** in a line a ten-year-old gets: *he wants to own the lights, own Moxie, and own Kip.*
  The longer version: he owned the Ironworks, shut it down to sell its living furnace spark to a richer
  city, and lost the spark when the furnace keeper let it go up the chimney. He has spent years building
  machines (Grimlamp) to soak up the city's power instead. Now the spark has come back down as Moxie.
- **Why he's a good villain for this game:** skate culture's oldest enemy is whoever says "no skating
  here". Gilt is that, made into a character. His crime is literally taking the colour and the skate spots
  out of the city, which the player can see and undo.
- **How he's different from the bosses:** Gilt never fights Kip directly until the end. He's charming, he
  pays for things, and the locals are half-tempted to like him. He fights through what he owns: the Clank
  gang (Act 1, hired), Grimlamp (Act 2, built), the Gilding (Act 3, bought), and finally Clanky Reborn
  with himself at the controls.
- **His people:**
  - **Polishers:** round janitor drones that buff the colour off walls and the city's art.
  - **Gilt Guards:** rent-a-cops on gold scooters who chase skaters.
  - **The Bulwark:** rehired after Act 1, now in gold armour (planned; in the game he changes sides and rams the gate).
  - **The Clank gang:** they turn on him in the rally.
- **Where he shows up:**
  - Act 1: the work order after the Bulwark.
  - Act 2: the plate on Grimlamp, then his first scene on the plaza.
  - Act 3: the Gilding, the contract, the Crown, the ceremony.
  - Finale: Clanky Reborn.
  - Every act also gets his billboards and his gold.

## The game loop

### Moment to moment (seconds) · built
Skate a line: push, ollie, flip, grab, grind, manual, wallride, lip, caveman, post spin, skitch. Transfer over a lip
or acid drop into a ramp (RT). Everything scores into one combo, and variety builds the multiplier. Land to bank
it (square is Perfect, past 45° is Sloppy); bail to lose it. A full HYPE meter lights up for about 25 seconds
of free specials. The numbers follow the series (RESEARCH.md, "the feel"). On foot, Kip
platforms (big jump, double jump, wall jump, drainpipes). Moxie's five forms change the physics. **This layer
is the game's strength** and the most finished part.

### Activity loop (minutes) · built
The objective tracker always points at something, and the pause menu lists the rest. A session picks from:

| Activity | Count | Length | Pays |
|---|---|---|---|
| Story missions | 7 + opening | 5–15 min | forms, story, Playground pieces |
| Rival sessions | 6 (incl. S.K.A.T.E.) | 1–3 min | bolts + a Playground piece |
| Two-Minute Runs | 6 spots × 3 medals + 12 spot goals | 2 min | bolts |
| Rush Deliveries | 9 jobs × 3 medals | 0.5–1.5 min | bolts |
| Concrete Crown | 1 contest | ~4 min | bolts, crown on Kip |
| Gaps / tapes / loose bolts | 23 / 9 / 130 | exploring | bolts, hoodie colours |
| City Goals | 19 | anywhere | bolts, gold hoodie |
| Locals / City Stories | 6 / 15 | exploring | bolts, story, tips |
| Photo shoots | 3 tripods | 40 s each | bolts, a real picture in the album |
| Tags | 10 walls | in passing | bolts, KIP on the wall for good |
| Grout's DIY | 3 pours | a few min each | bolts, the spot grows |
| Places | 22 | exploring | a title card, a bonus for all |
| The Playground | build mode | open | your own skate spot |

### Progression loop (hours) · partly built
- **Forms open the map (built).** Rubber reaches the tower, Heavy opens the Galleria, Sticky climbs to
  hidden tapes, and Crystal unlocks the Lightworks. This is the strongest long loop we have.
- **Bolts (built: the Galleria, `js/mall.js`).** They reopen the dead mall's shops (750 in all) and buy what those shops sell
  (about 3,000 for everything): hats, shoes, Moxie's paint, trails and tapes. All cosmetic, never stats. This replaced the planned
  Scrap Shop at the junkyard: spending your money on bringing a place back suits the story better than a new shop would.
  They still buy Playground pieces.
- **After the story (built, `js/shift.js`).** The Ironworks is the prize for finishing: the place Gilt took is running again, and it
  needs what Kip is good at. Noise lit the furnace in Nana's story, so noise is the job. The time card pays off "You were EVERYBODY'S".
- **How scenes are shot (built, `js/cine.js`, `js/film.js`).** Faces on a longer lens with the city soft behind them; wide shots stay
  sharp, because the place is the subject. Everything skips, nothing interrupts a combo, and big moments happen once.
- **Reputation (built, `js/rep.js`).** The opening calls it "a city that never noticed you"; Rep is the city noticing. One number fed
  by everything, five ranks (Nobody, Local, Regular, Somebody, Legend), and each rank changes the city, not Kip's stats: posters,
  an OUR KID mural, a fan club, a parade balloon. The mural plants Nana's line in Act 3 ("You were EVERYBODY'S"). Being a
  Somebody is a second way into the Crown; three rivals still works.
- **Getting around (planned, small).** The city is about 300 m across. Once a district is visited, let the
  City Map send Kip there ("hop the bus"), so medal retries and deliveries don't mean long skates home.

### Why someone keeps playing
In the first hour, story and new forms pull you along. In hours 2–4, medals, rivals and the Crown fill the
time. After that, it's the Playground, gold everything and cosmetics. The planned story ending gives that
middle stretch something to aim at, and the shop gives the bolts somewhere to go.

## Our niche and what sells it

**What the game is, in a sentence:** an all-ages cartoon skate platformer where your skateboard is a living
pet that shapeshifts, set in a city you win back trick by trick.

**The niche:** the space between three audiences that each buy games but rarely get one made for them:
1. **Arcade skating fans.** Combo-driven, stylish, forgiving skating, not simulation. Most skate games
   today are realistic sims; arcade skating with a story and a world to explore is rare.
2. **3D platformer and collectathon fans.** A hub city, collectibles, forms that open new areas, bosses.
3. **Cute-companion players and families.** A lovable pair (Kip and Moxie), no blood, readable controls,
   touch support, short sessions that still feel like progress.

**The hooks, in order of how well they sell:**
1. **Your board is alive.** Moxie is the board, and also a rubber ball, a wrecking weight, a goo pack and a
   crystal. Nobody else has this. It belongs in the first three seconds of every trailer.
2. **Win the city back.** Grey and gold turning back into colour as you skate (the Gilding) is a picture
   that needs no words.
3. **Kip and Moxie.** Two characters people can draw, plush and dress up.
4. **A villain to hate.** Gilt, his contract and the fake ending.
5. **Play it in a browser, right now.** A link that starts the game in seconds, on a phone or a TV, is a
   demo nobody else's skate game can offer.
6. **Build your own skate spot.** The Playground, once layouts can be shared as a code or link.

**What it needs to sell** (beyond finishing the story), roughly in order:
1. **A look people stop scrolling for.** Kip, Moxie and the cars now set the bar; the city's lighting,
   colour palette and key art need to match it. Store page and trailer art are judged in one second.
2. **Music with an identity** (Will is making it; brief in `MUSIC.md`). Today's soundtrack is synthesized placeholder. Skate games are remembered
   by their music. This needs composed or licensed tracks: the one thing on this list that can't come from
   code.
3. **A 30-second trailer and short clips**, cut from the replay system. Moxie changing form mid-combo, a
   gilded district snapping back to colour, Gilt's contract gag.
4. **A desktop build for Steam,** with Steam Deck controls (it's controller-first already),
   achievements from the City Goals, cloud saves and more than one save slot.
5. **A free browser prologue** (Act 1) as the demo: on our own page and web game portals, with a
   "wishlist the full game" end screen.
6. **Real hardware testing:** controller feel, TV, phones, and the open "won't start on my phone" report.
7. **Shareable Playground layouts** (codes or links), for players and creators.
8. **Translations:** at least Spanish, Portuguese, French, German, Japanese and Chinese. The text is
   written straight into the code today, so this needs a strings pass first.
9. **The name. Done:** the game is now **Kip & Moxie: Concrete Kingdom** (it was "REBOUND", a common word
   that's hard to search for).

## Where we are (my estimate, Dec 22 2026)

**Overall: about 80% of a finished game.** The story now has a beginning, a middle and an end. What's left is mostly
things only people and real hardware can settle, plus a shop and the store build.

| Area | Done | What's there | What's missing |
|---|---|---|---|
| Skating and platforming feel | ~85% | 39 board tricks, lips, grinds, manuals, vert, skitching, focus, drainpipes, 5 forms, hoops | tuning on a real pad and phone |
| Story | ~90% | three acts, 3 bosses, the contract, the fake ending, the chase, the favours, the ending and credits | the voice recordings; a person playing it through |
| Side content | ~85% | rivals, runs, deliveries, gaps, tapes, goals, locals, tag walls, DIY, photo shoots, the Crown, the Playground | Ironworks gaps, tapes and a rival |
| Progression and economy | ~65% | forms gate the map, bolts buy pieces, fast travel, a city percentage and a Rep rank on the Style page | nothing known |
| World | ~95% | Scrap City and six districts, including the Ironworks; dusk, night and morning | |
| Art and audio | ~75% | the painted look in every district, a synthesized track for every chapter | composed music for the published version, real-device performance |
| Ship-readiness | ~45% | menus, settings, accessibility options, save, TV and touch layouts, credits | real-device testing, more than one save, a store build |

**How long it is:** I can't measure this from bots. My guess is 2–3 hours of story and 7–9 hours for everything.

**Biggest risk: not content, but that nobody has played it on a real controller, TV or phone.** Every
number (jump heights, time limits, rival scores, medal times) is a bot's first guess. One evening of you
playing on the TV with the pad would be worth more than any feature on this list.

## Recommended order (planned)

| # | Work | Size | Why now |
|---|---|---|---|
| 1 | ~~**Story glue:** Gilt's work order after the Bulwark, his lamp on Grimlamp, Grimlamp on the main path, Gilt's first scene, act title cards, locals' Gilt gossip~~ **Done** (Dec 5): voiced cutscenes (`js/cine.js`, `VOICE.md`), the work order, the plate and the limo scene, act cards, Grimlamp no longer optional, gossip from Nana, Puddle, Glint, Pinch and Chip | S | gives the existing game its villain and one story |
| 2 | ~~**The Gilding, first district** (skate-stoppers, NO SKATING signs, Polishers, Guards, grey to colour)~~ **Done** (Dec 22) | M | the main Act 3 loop and the trailer shot; prove it on one district first |
| 3 | ~~Scrap Shop~~ (built as the Galleria), **Rep** ranks, **fast travel** | M | gives every activity a payoff |
| 4 | **Look pass:** city lighting and palette, title logo, key art | M | everything marketing needs starts here |
| 5 | ~~**The contract, the Crown under Gilt, the ceremony, the chase, Nana's reveal**~~ **Done** (Dec 22) | M | the emotional turn and the shareable gag |
| 6 | ~~**The Ironworks** district and **Rally the city**~~ **Done** (Dec 22) | L | the last big place to skate |
| 7 | ~~**Clanky Reborn**, the ending and credits~~ **Done** (Dec 22) | L | finishes the game |
| 8 | **Steam build** (desktop wrapper, Deck, achievements, cloud saves, save slots) and a **browser prologue** | M | how it gets sold |
| — | **Real-device testing** (needs you: a pad, a TV, a phone) and **music** (needs a composer or licences) | — | as early as possible, alongside everything else |

## Decisions for you

1. ~~The antagonist~~ **Decided: yes, a villain.** Mister Gilt as designed above. Change anything you like.
2. **Moxie's origin.** (Built as the furnace's last spark. One scene to change if you'd rather not.) Is Moxie the furnace's last spark (sent up the chimney, came down when the city
   started dying), or would you rather keep Moxie a mystery?
3. **Kip's hoodie.** (Built as the warm version.) The warm version above (the furnace crew all looked after him; Nana knitted it), a
   different answer, or leave item 4 unanswered?
4. **Grimlamp on the main path.** Should Grimlamp stop being optional?
5. **Rep ranks** as the single progression number. (Built; for the Crown it's either a Somebody or three rivals.)
6. **The contract choice.** Built, with the fake ending. Keep it?
7. ~~The name~~ **Decided: Kip & Moxie: Concrete Kingdom.**
8. **Where it's sold.** A paid Steam game with a free browser prologue (my recommendation), or free in the
   browser with ads?

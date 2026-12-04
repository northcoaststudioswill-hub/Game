# THE SEEP: playtest sheet

Build under test: the one published at https://claude.ai/artifact/FyFmqFuAG3RtfjwdnkSUJh
(same file as `seep/index.html` on branch `claude/sprouts-rpg-game-dlopz7`).

Status: **rig-verified, awaiting your verdict.** Everything below was checked by script and by reading screenshots. Nobody has played it by hand.

## How to start

- Open the link. Keyboard, gamepad and touch all work. Start a NEW STORY as Will or Erin.
- A full run is roughly 6 to 8 hours on the main story and 11 to 13 with everything. That is an estimate from content counts, not a measured time.
- To see the newest work quickly, play the first 45 minutes: the opening walk, the first fights, the first channel bleed, and the neighbour at number 9.

## What to look at, in the order you will meet it

0. **The intro movie.** A new game now opens on a dream that shows pieces of the whole game, then the hero wakes and tells the other one. START or P skips it. Is it too long? Does it give away too much? Is David's line the right note to end on?
1. **The first morning.** You should be able to leave the house, walk down to the Lantern, and watch the crew notice the wider valley and the deep before the first enemies seep up. Is it too long? Too talky? Does the camera ever sit behind somebody's head?
2. **Fights.** Is anything on screen covering something you need? Are the move tiles readable? Does the description panel get in the way?
3. **The first channel bleed** (Brick and Marcus in the road), a couple of fights after Marcus joins.
4. **Number 9.** After act two starts or four fights, a light comes on at the east side of Hearthside. Build the neighbour. Does the form feel like the game, or like a menu? Are four trades enough? Do you want more looks?
5. **Home.** PAUSE > HEAD HOME from anywhere. Whoever is not with you is at the Lantern. Talk to one and swap them in. The signpost by the Lantern takes you back.
6. **Chance scenes.** About one every four minutes outdoors, once each. Tell me which ones you got and whether the rate feels right.
7. **Mistake Bay** (east end of the North Coast, pointed to after the third bleed). The fight, then the three-way choice.
8. **Loose ends.** Talk to each of the ten at their jobs after their fight. Do the choices feel like they matter?
9. **The ending.** The lines should reflect what you chose. Tell me any that contradict what happened.

## New since the last sheet

- **THE LOST HOUR.** From act two there is a stopped clock in each of five places, all at 7:02. Wind it or smash it. Does the choice feel real? Is David's running commentary too much? In the final fight, smashing takes clocks away and winding gives you glow: tell me if either is too strong.
- **LOST AND FOUND.** A box behind the diner. Carry things to whoever you think owns them. Try giving one to the wrong person.
- **THE DELIVERY.** Once Derek is with you, a parcel on a crate in town. Switch the lamp on (a fight) or keep it shut, then pick where it goes. Three endings. Is the moth fight too easy at tier three?
- **Co-op menus are personal.** One player can open the bag, party, journal or map in their own half while the other keeps walking. Does that feel right, or should some screens still stop everyone?
- **The porch.** If you promised to say it "after" at the porch rail, an evening at home now brings it back.

## Co-op (rebuilt)

**New this round:** player two gets everything player one gets. Each half of a split screen has its own quest tracker, money and party. Press Y while the other player is talking to LISTEN IN. Walking through a door asks the other player first (A go together, B not yet). Both players find places and hear people. Also new: Y pings a spot for everyone, holding X catches you up to the other player, arrows at the edge of your half point to the others, and fights say whose turn it is. Tell me: is the door question welcome, or would you rather doors just take everyone?

**Auto teammates.** OPTIONS > AUTO TEAMMATES: the game plays everyone but you, or everyone. AUTO THIS TURN on the move wheel; B takes a turn back. On the couch each player keeps their own lead. Does it play well enough to trust with your teammates?

**Newer still: apart at the same time.** Two of you can talk to two different people at once. A fight only takes the players near it; anyone far off keeps exploring in a small window and can walk over and press A to JOIN THE FIGHT. At a door, B now means GO IN ALONE: you go inside on your own, and walking back out (or the others following you in) puts you together again. Saving while one of you is inside alone now remembers it: load the save and that player is back where they were. Tell me: is about 30 metres the right distance for being left out of a fight? Is the side window big enough to steer by?

Start with two or more in the lobby, or have a second controller hold START mid-game. Walk apart: the screen should split, and join again when you meet. Each of you should be able to talk to people, open doors and start fights on your own. PAUSE > WHO PLAYS WHOM is where you divide the party between you: each of you claims members with your own cursor, and LB/RB swap between your own while walking. Things to tell me: does the split happen too early or too late? When one of you talks to somebody, that talk should play on their side only while the other keeps walking. Should a door take only the player who walked through it rather than the whole party?

Checked by script with a faked second controller: joining mid-game, the split and the rejoin, each player's own camera and third-person view, swapping party members, player 2 holding a talk on their own side while player 1 keeps walking, any player advancing a shared story scene, who plays whom in a fight, and three- and four-player layouts. Also checked: one player in the bag, party, journal or map while the other walks, both players in menus at once, and WHO PLAYS WHOM still stopping everyone. Not checked: real controllers, and a full co-op playthrough.

## What was verified for this build

| Check | Result |
|---|---|
| Source validator | Clean |
| Will's campaign, auto-played start to ending | Reached the ending |
| Erin's campaign, auto-played start to ending | Reached the ending |
| The opening from a true new game, through to the first fight | Plays through; five slop pools and three enemies as designed |
| Every talk script reaches an end | 97 of 97 |
| Characters standing inside walls, in every area | None (Bessie in her lake and David on his throne are on purpose) |
| Characters standing on top of each other | None |
| Exits that land you inside something | None |
| Save, reload, continue with the neighbour and the regulars in the party | Works; one bug found and fixed (the neighbour loaded grey until the first step) |
| 70 seconds of random walking with dialogs and fights | No errors |
| Ending scrolls to the end with every optional line present | Yes; one bug found and fixed (wrapped lines overlapped) |
| Desktop UI at 1280x720 and 1920x1080: title, menu, how to play, cast, options, controls, lobby, explore, dialog, choices, cutscene, pause and all six sub-screens, fight (choose, aim, win) | Reviewed; three fixes (a toast covered the win banner; conversations at the crowded Lantern showed the backs of heads; the unbuilt neighbour was listed in THE CAST) |
| Phone portrait and phone landscape | Reviewed; two fixes (pause label too wide, party header clipped) |
| Every branch of the ten loose ends and the three Mistake Bay outcomes | Played by script |
| All twelve chance scenes | Played by script |
| Neighbour builder: every step, typed name, all four trades in a fight | Played by script |

## Balance by auto-play (new)

`tests/balance_sim.js` walks the story and plays every story fight 6 times with the new fight brain on every hero, from the same party, place and level. It also benches every hero in the fourth slot at the Bottie fight and the shades fight. These are numbers from a sensible auto-player, not from people.

- **A bug it found, now fixed:** 39 moves had no target side set, so their attacks never landed. That covered NUDGE (everyone has it), DOOMSCROLL, GO VIRAL, every attack of the four regulars and the four neighbour trades, and the Mistake Bay regulars' own attacks when you fight them. All of them hit now, so Mistake Bay will be harder than before.
- **On KEEPER the main story looks easy with sensible play.** Both Will's and Erin's runs won every story fight in all 6 tries, mostly in 2 to 3 rounds (the longest about 5), with no wilts and usually over 80% health left. The party reaches level 10 by the Burrows, about halfway through.
- **Who carries the fights:** Will about 55 damage a turn and Louie about 45; Erin about 26 plus about 10 healing; Marcus about 27.
- **Bench, the same three plus one:** nobody loses. The weakest picks by health left are Bottie at her own fight (wilts twice, 48% left), and the Roofer, Gas and Grok at the shades (64 to 69%). The Baker and the Beekeeper keep the party highest at the shades.
- **Not covered:** Mistake Bay and the loose-end fights are not on the sweep's path, and these are KEEPER only.

- **Fights off the story path** (wild fights, Mistake Bay, Pages, Bibi, the Grub Mother, and more: 28 found and played, with the level set from the fight's tier) are just as easy on KEEPER. Mistake Bay, now that the regulars' attacks land, is won every time in about 4 rounds.
- **SMART SLOP** (new option, off by default) lets the fight brain play the slop. It barely changes the numbers, so the ease comes from the numbers, not from slop tactics.
- **SLOPCORE was not hard.** Even SLOPCORE with SMART SLOP won every fight with 80 to 100% health left. **I changed SLOPCORE only:** the slop now has 2× health and hits 2.2× (was 1.3× and 1.3×). On auto-play the regular fights are still won, Bottie is won about 2 times in 3, the shades leave about a third of your health, and the last fight is won about 1 time in 3. KEEPER and PORCH are untouched. The numbers are in `DIFFK` at the top of `35_combat.js` if you want them moved.

**Still your call:** do you want KEEPER, the default, harder? Options: raise KEEPER foe health and damage, slow levelling so level 10 comes later, or leave KEEPER gentle and make SLOPCORE the real fight. I have not changed any numbers.

## Known rough edges

Fixed since the first version of this sheet: the Lantern no longer gets crowded late in the game (people waiting there spread out round it); phone dialog text is larger; sign labels stay off the HUD; the fight tutorial names the right keys; each of the ten says plainly that they have a job when they throw in with you; the chance roll was verified with a mocked clock; the bible doc is up to date.

Still open:

- **Balance is now measured by auto-play** (see above), but not by people.
- **Old note: balance was by numbers, not by play.** The four regulars and the four neighbour trades were compared stat by stat against the main six and their supers and top moves were raised to match. An attempt to measure it by auto-playing fights was too slow and too noisy to use (the auto-player picks moves at random), so nobody has confirmed how they feel in a real fight.
- **The Mistake Bay fight has not been played turn by turn** with tactics in mind.
- **Play time is an estimate**, and has not been re-estimated with the newer content in.

## Yours to keep or strike

Everything here is new lore I added and have not had approved:

- The sitcom's Lantern crack and David's rewinding being two leaks into one place; David and Mort knowing about each other.
- The bracket matchups for North Coast Knockout, and Louie as final boss of both streets.
- The three Mistake Bay outcomes.
- All ten loose-end resolutions.
- Number 9 and a neighbour the street fills in from a form.
- The street lamp lighting itself for Bottie.
- THE LOST HOUR: David's stopped clocks are hours taken from specific people (Derek's van time, Mama's morning, the Ranger's daylight, Channel Six's airtime).
- LOST AND FOUND: Derek's spare van key, Mama's order pad with your order on every page, the Ranger's TRAIL CREW whistle, Bottie's crown (king of the server for nine minutes), Marcus's wrench engraved BRO, and Sav's unused SOLD sticker saved for a house he actually wants.
- Louie has been "holding the ten" for four hundred mornings and gives it out on the porch.
- THE DELIVERY: the lamp Derek has carried for a hundred days was ordered by the other one, for the porch, "so you would come out and sit"; the slop moths that come for anything that is on; a moth tree in the woods.
- The opening dream: the hero has seen the whole game before it starts and says "again" without knowing why. This leans on David's rewinding; it implies the dream is a leak from a previous loop.

## How to report

Anything is useful. Most useful: where you were, who was in the party, and what you expected instead. A screenshot settles most things.

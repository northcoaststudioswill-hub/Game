# THE TEST VERSION: play from any point
**The client, 06:02: "Make a version that lets me play from different points in the game."** This comes before everything else on the menus until it is out. DOV builds, ADA checks with pad, keys and thumb, ECHO starts the finished file from the disk. **In the client's hands by 06:25.**

## What the client does with it
Opens the page, sees at once a list of points, picks one, is playing there within a few seconds, and at any moment jumps to another one. That is all. It must be boringly reliable; beauty does not matter, but it has to be readable from a couch.

## How
- One new file, `game/src/dev/jump.js`, loaded ONLY in the test build. The real game does not change by one line that shows: `node tools/build-single.mjs skytide-test.html --jump`. `skytide.html` stays without it.
- After loading: the list, instead of the title. At any time again: **View button (the two squares) on Xbox, Tab on the keyboard, a small "Jump" button at the top right on touch and mouse.** It pauses the game. Closing it goes on where one was.
- Works with pad (stick or cross, A, B), keys, mouse, thumb. Two columns at most: left the chapter, right its points. The last choice stays marked, and "Again from here" is the first line.
- **Its own save**, another key than the game's: everything open, all bells to wear, nothing of the client's own save is read or written.
- The state at each point is as a player would have it there: checkpoint set, hits full, doors and lamps before it already solved, or the point is no use. Try every single one.

## The points
1. **Story:** opening on the wave · the prologue in the town · main menu as on the first evening · main menu with everything open · the ending · credits · the bridge into High Tide
2. **Coral Mesas · Wreck Graveyard · Lantern Deep · Kelp Cathedral**, each: arrival and start · every bell post, in order, with a name that says what comes there ("3: the gongs over the gorge") · just before the great bell · the ride home
3. **The Hermit:** arrival · the fight · the middle of the fight (the hat, the theft, when they are in) · the last blow and what follows
4. **High Tide:** the four places, from the bottom · and one from half way up
5. **The Peal:** from the bottom · a good way up

## Then
Post the file and a list: which points you have started YOURSELF in the finished file, which not. A point that does not work is taken out of the list and named in the post, never left in. The Leader puts it on a page of its own beside the game.
The tree it is built from must boot and pass test-journey (NODE=1 where possible); take a state that holds, not the newest one.

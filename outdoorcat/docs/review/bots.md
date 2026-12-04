# Cleanup and blind-bot report

## Cleanup (scan of the whole game)

Tools: ESLint over the built bundle, a dead-globals pass, and a pass that finds functions a later file replaced outright.

- **10 functions that were replaced wholesale by later patch files were folded back into their first definition:** perchNear, hudStash, miniBuild, hudTitle, drawBlds, sceneTitle, hudTut, stashTabs, bldGC and moveCat. The patch copies were deleted.
- **Unused builders removed:** shop, lot, block, playground, house (world.js) and dupFence (backyards.js), all from the old hand-built town.
- **Unused colours and constants removed:** ALLEY, DIRT, WATER, CURB, JOINT, DECKZ, deployT, MS, MINIW, bldInWay and a local palette.
- **About 25 unused locals removed**, plus a self-assignment (`C.homeX=C.homeX`).
- **A real latitude was hardcoded in tools/osmextend.py.** It is now a required argument and is no longer in the repo.
- **Total:** 30 files, about 150 lines fewer. All 55 tests pass.
- **Kept on purpose:**
  - engine-side dead code, because the engine is shared;
  - cmPalette, because the character editor uses it;
  - two wrappers that look unused but are installed via eval.

## Blind bots (`node test/bots.js [trips] [seed]`)

Five bots know the genre but not this game:

| Bot | Play style |
| --- | --- |
| explorer | wanders far, stays late |
| looter | goes for bins it can see |
| fighter | goes after any animal |
| sneaker | always sneaking |
| masher | random buttons everywhere |

What the bots can see:
- the button prompt, their health and how full the pack is;
- animals and bins on screen;
- the home arrow;
- the tutorial marker when it is in view.

They get no map and no coordinates. Each starts from a fresh save at the title screen and plays 3 trips. Over the runs, 30 bots on 6 seeds made about 270 trips in total.

### Found and fixed (worst first)

1. **Crash: yard life.** Once a leaf pile was the first thing searched on a trip, `yardLifeTick` threw every frame for the rest of the trip (3,076 errors in one run). Fixed.
2. **Cat stuck on tree trunks.** Clipping the edge of a trunk or post stopped the cat dead, with no slide. In the woods the home arrow walked bots into trunks, and 8 of 30 bots froze until long after dark (one for 13 minutes). The cat now eases round anything a 10px sidestep clears. After the fix: 0 freezes on trunks.
3. **Crash: the intro.** Tapping past the last card of the intro threw an error. Fixed.
4. **Tutorial never finished.** The tutorial waited forever on SNEAK, so the search, jump and get-home tips never showed for 24 of 30 bots. A tip nobody takes now moves on after 45s; getting home still always counts. After the fix: 30 of 30 bots finish it.
5. **Trapped in the PLAY TOGETHER lobby.** A lone player who pressed A (as the screen says) took a seat, the "B: back" hint disappeared, and B only moved the cursor. Bots sat there for up to 34s. B now leaves the seat from any row, and a hint shows when you are there alone.

Regression checks for all five: `node test/botfixes.js`.

### Seen, not changed (worth a look)

- **Leaving home is slow for a first-timer.** First trip out took a median of 70–100s, and the worst was 420s (the masher). Between trips bots spent a mean of about 250s in the yard, house and den. The gate hint only shows before the very first trip.
- **What ended the lost trips:** cars (5), catnapper (3), knocked out (3), dog, garbage truck, caught. That is 14 of 90 lost in the last batch, which seems fair for blind players.
- **Inside rooms, the home arrow points at a door that needs A** ("GO BACK OUT"), not a circle to stand in. That is fine for people who read the prompt.
- **The den's (8,8) corner can hold a wandering bot.** This is mostly the bot's fault.

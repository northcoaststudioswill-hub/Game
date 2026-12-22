# Blind-bot playtest: findings and fixes

`tests/blindbot.js` plays the game the way a stranger would. The bots know how to play this kind of game: walk, talk, follow a marker, fight, roll, use the bow, read tips. They know nothing about Starhaven's maps or story. They press real keys and see only what's on screen:

- the goal line, the prompt, the marker (its position, edge arrow and distance), dialogue and choices, toasts, the hint card, the boss bar and the wings
- people, foes and glowing things in front of the camera
- warning rings on foes

There are three styles: explorer, fighter and cautious. Each run is up to 6 minutes of real-time play per chapter. Run it with:

```
node tests/blindbot.js OUT [part:style ...]
```

Round 1 was 32 runs, two styles for each of the 16 chapter starts. Round 2 re-ran the failures after the fixes. Nothing was tested on a real phone or controller.

## Ranked findings (worst first)

| # | Where | What a new player hit | Status |
|---|-------|-----------------------|--------|
| 1 | Tide's Bay, start | You arrive on the pier and the marker points east across deep water at a chain 148 m away. The only way off the pier is west, away from the marker, through the city. The explorer bot spent 6 minutes at the pier's end. | **Fixed.** The marker routes off the pier, south through the city, then out to the shore. |
| 2 | Library | No marker at all. A bot wandered for 4 minutes without finding the ladder glass. | **Fixed.** The marker shows the glass on your gallery, then the ladder, then Thane's desk. |
| 3 | Rooftops | No marker for "Follow Vesper". Both bots stalled. | **Fixed.** The marker is on Vesper. |
| 4 | The Climb | No marker. Also, the 3.5 m "you're there" cutoff hid the marker exactly when the next shard was close but still a jump away. | **Fixed.** The marker shows the next shard, then the road, then the door, and while climbing it stays up until you land. |
| 5 | Night of Glass | No marker for the three fires or the four trapped people. In 6 minutes the bots freed people but put out 0 fires. | **Fixed.** The marker shows the nearest fire still burning or person still in the glass. |
| 6 | Lamplighter | No marker for the dark lamps. The bots relit 2 of 4. | **Fixed.** The marker shows the nearest dark lamp. |
| 7 | Hanging Vault | No marker. The goal names a room ("the cistern, west of the atrium") but nothing points there. | **Fixed.** The marker shows the room, door or stair the goal names. |
| 8 | Prologue, frozen creek | The marker pointed at the snare across the creek instead of the knot you have to shoot. After the pine fell, nothing pointed at the log bridge. | **Fixed.** The marker shows the knot, then the near end of the log, then the far end. Checked: Tab locks the knot, holding B shoots it, and the pine falls. |
| 9 | Umbra | Island edges stopped you dead with no sliding. Two of three bots spent 5+ minutes pressed against the Weighing's rim beside the 2 m bridge mouth (same at the cell exit). | **Fixed.** You slide along the edges, as in the Vault and the bay. Confirmed: the bot now reaches the Climb. |
| 10 | Tether | A failed shield round repeated forever at the same speed. A player who can't get the timing is stuck for good. | **Fixed.** Each retry sends the sparks a little slower and further apart. |
| 11 | Training Ring | Same for the parry lesson: unlimited retries, no easing. Both bots got 0 of 3 in 6 minutes. | **Fixed.** The parry window widens a little with each missed swing, and the tip repeats every 7 misses. |
| 12 | Ash Yard, first fight | Wisps keep their distance and spit embers, and nothing says a strike sends an ember back. The cautious bot died 11 times there. | **Fixed.** A tip appears when the wisps rise. Confirmed: the bot cleared the fight in 22 s. |
| 13 | Ash Yard, brutes | Cuts clang off the door-shield with no explanation. The cautious bot died about every 20 s. | **Fixed.** A tip appears on the first clang ("get round it, or roll into its slam"). |
| 14 | Anywhere | No pointer to the Easy setting for someone dying again and again. | **Fixed.** After the 3rd time down, one toast says where Easy is. |
| 15 | Night of Glass | "TALK to undefined": the freed townsfolk had no names. | **Fixed.** They're named, with a fallback so no prompt can say "undefined" again. |
| 16 | Chapter 1 mural | The "click the marks" tip vanished after 6 s, then nothing on screen said what to do. | **Fixed.** The tip stays 30 s. |
| 17 | HUD | The edge marker could sit underneath the hint card, the wings or the goal line (seen top-left, hidden by "Look around"). | **Fixed.** The edge marker steps clear of those panels. |

Smaller item, also fixed: the Hound's bite pose dipped its chest about 0.4 below the road (this was already wrong before this pass). Its chest and head now count when it's kept above ground, and the boss suite passes all 63 checks.

## What played cleanly

- **The North Wall:** both bots finished the chapter, in 160 s and 180 s, with one death each.
- **The Evening:** finished in 24 s.
- **Dawnhold:** played through into the Umbra.
- **The Wood fights:** no deaths in the prologue runs.

## Not confirmed yet

Round 2 ran partly on an older build. Fixes 2–7, 10, 11, 13 and 16 haven't been replayed by a bot. The Ring and Tether bots also still lose on timing, which is the bots' own reaction limit as much as the game. Next time, re-run:

```
node tests/blindbot.js OUT jumpTide:explorer jumpLib:explorer jumpRoofs:explorer jumpClimb:explorer jumpSiege:fighter jumpLamps:explorer jumpVault:explorer jumpRing:fighter jumpTether:explorer
```

## Round 3 (playtest patch)

Nine 5-minute runs on the parts whose fixes hadn't been replayed. No run finished its chapter in 5 minutes, partly
because the test machine plays the game in slow motion. What they showed:

| Where | What the bot hit | Status |
|-------|------------------|--------|
| Every part | A hint card that times out came straight back. "Look around" stayed up for the whole 5 minutes and kept every later hint from showing, including the Climb's "jump" hint (on desktop the touch JUMP button is hidden, so that card is the only cue). | **Fixed.** A hint that has had its 14 s now steps aside for the session, so the next hint can show. |
| Night of Glass | Better than round 1: 2 of 3 fires out and all 4 people freed (round 1: 0 fires). The fire and person markers help. | Improved |
| Lamplighter | 2 of 4 lamps, the same as round 1. | **Fixed (not replayed by a bot).** The third lamp will not cut until the glass heart above it is shot, and that was said once, for 7.5 s. Now the goal and the marker both name the heart until it breaks, and the tip comes back. |
| Tide's Bay | The bot got off the pier and into the city (round 1 never left the pier), then got stuck twice on something south of the city (around x 4200, z −105 to −111). | **Not a snag.** That spot is the first shoal on the way to the wreck. Walked by script, beach to bar and back over all five painted bridges, with a PAINT prompt at each one: no catch anywhere. The bot stood on the shoal without painting the next bridge. |
| Hanging Vault | Stuck for 150 s near the first room's chest while fighting, with the marker shown 59% of the time. | **Fixed (not replayed by a bot).** With the first shell key in hand, the goal still said to find it and the marker pointed back into the cleared room. Both now turn to the shell door. The marker also goes opening by opening, to where a bridge is painted, to the key's own chest, and to the nearest foe in a sealed room. |
| Library | Repeatedly pressed paint at the ladder glass without clearing it. | **Fixed.** A ward lands 2 m ahead and must sit within 2 m of the glass, so painting from beside it or facing away did nothing. Painting within 4 m of unmelted glass on her gallery now turns her to face it, as it already does for a nearby foe. |
| Rooftops, Ring, Tether | No progress. The Ring and Tether are timing games the bot can't react fast enough for. | Bot limit |

## Bot false alarms (not game bugs)

- Early "prompt did nothing" notes on TALK prompts were a bot bug: it looked for the dialogue after it had already handed the turn to it. Fixed in the bot.
- "Crashed" Evening and Wall runs were chapters ending: those parts reload the page. The bot now keeps its report across the reload.

## Code cleanup (same pass)

Removed dead and unused code across about 30 files:

- old `muralUI()`
- an unused `S.hyp`, `FX.timeScale`, `A.setOn`, `Td.inBand`, `Vt.floorAt` and `roomOf`
- no-op lines (`&& false ?`, `|| true`, a self-assignment)
- the Alpha's leftover mane and scar on the plain wolf model
- dozens of unused locals

Also stopped two timers that kept running after the Hollowmere dawn scene. Lint is down to 3 intentional warnings. All chapter regression suites pass on the final build. A few checks (Wall's Garrick bash, the Ash wisps, the Rooftops fight start, two boss poses) fail only when many suites share the CPU at once. Each passes when run on its own.

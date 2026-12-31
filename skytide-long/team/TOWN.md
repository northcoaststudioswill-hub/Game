# STEP TWO: THE FIRST TOWN, GREY
**The client, 31 December: "can you start work on the next biggest piece of work we had talked about".** That is the town. He has not chosen the new move yet; so the town is built so that it is good WITHOUT it, and gets better with whichever wins.

His words that decide (LONG-GAME.md): after the first boss, some story, "open up to like that town, and then you could interact with people there. So that'll slow you down because you want to explore a little bit, and you can use your mechanics to move around and find things there. And then also in that area, it kind of acts like Super Mario 64, and you can go into levels from there."

## What is built first
One town one can walk, climb and fly through, grey but whole, with the hand of 1.0:
- **The place** (Pip's draft): a bowl open to the harbour, the old street up to the church, the TOWER visible from everywhere; west terraces with gardens and washing, east the shipyard with the Hermit's ship across two roofs, north a shut gate, below a half-flooded cistern. Three floors: water, street, roofs. A fall costs nothing. SMALL: from one end to the other in 40 seconds, but 15 minutes full. It begins as the town of the ending (chars/, prologue and epilogue), so that one recognises it.
- **Getting about must be a joy without a task:** gongs, bells, awnings that throw, ropes, slopes to slide, a round over the roofs that never touches the street.
- **People, seven,** who speak when one comes near: two short sentences, no button, no wall of text; each wants something, and says something else afterwards. Bubbles that one can read on a phone.
- **Things to find,** each one seen from the place of the one before: ten letters, three small ones who hide, the evening song on seven roof gongs. From every thing found one sees two more.
- **Five doors** into the levels, each with its own place in the town, three open. In the grey version one goes through and stands on a small terrace with the view of what will come, and back. No level is built yet.
- **What changes:** one switch in code per level cleared (a window lights up, one thing works again, one voice more), so that it can be seen before the levels exist.
- **Three places left open for the new move,** marked: a line of hooks, a loose heavy thing, a hole one is too big for.

## Not decided, therefore not nailed down
The grandmother is Pip's draft and the client has said neither yes nor no. People may MISS somebody, and may say that not everybody has come home; who it is stays in one file (words), changeable in a minute.

## Measure
A stranger set down in it: how much has he seen after 5 and after 15 minutes, where does he stand and not know on? And the client's own question: does one want to explore? Only he can answer that. Under two minutes until he takes the first door and we begin the town again.

## NEW, from the client a minute later: "ok hire as many agents as you need to make it beautiful"
So not grey first and paint afterwards: the place and its looks grow side by side. But the ORDER stays: what one walks on decides, and the looks follow it, never the other way round.

**What beautiful means here:** it is Skytide (art/, the pictures in platformer/release-parts/pictures), not a new style. One picture one remembers: stepping out at the top of the street, the whole town below, lit windows, boats, the tower, the sea come home behind it. Every house somebody's. Nothing copied twice so that one notices. Things are where people have put them. At a phone's distance still readable. And it changes: morning, evening, and brighter with every level cleared.

## Who writes what. One file, one owner
| file | owner | what |
|---|---|---|
| world/levels/town.js, town/plan.js | MOSS | shape, paths, collisions; plan.js = every house, wall, door and place as plain DATA, for everybody |
| art/town.js | VERA, says what it looks like | the colours, light by the hour, mist, the one picture; yes or no to every other look |
| town/houses.js | IDA (new) | the houses: walls, roofs, windows, chimneys, stairs, the church and the tower, from plan.js |
| town/dress.js | JORIS (new) | what people put there: market, washing, pots, gardens, boats, ropes, signs without words |
| town/water.js | OTTO | harbour, canal that fills, cistern, reflections of the windows |
| town/people.js | BO | seven people one tells apart from afar, faces, bubbles |
| town/words.js | NOOR | what they want and say |
| second wave, about 04:30, when one can walk | KIT finds, GIL how people move, NIA animals, FINN the music that gains a voice, RAE speed and phone, HANA list and freeze, JUNO lens in streets, TESS stranger, ADA hands | |

**Limits for everybody:** it must run on a phone: the whole town in view at LOW under 220 thousand triangles and 160 draw calls, merged and instanced, far houses simple. 1.0's art functions first (art/materials.js, chars/build.js) before inventing one. Two browsers in the whole house, announced, under 40 s; four cores for everybody. LOOK at your own work, large, before you say done; say what you have not seen. Short posts, no long counts: the weekly allowance is new, not endless.
**Clock:** 04:00 plan.js as data · 04:15 walkable · 05:00 dressed, first film · 05:30 the client walks in it.

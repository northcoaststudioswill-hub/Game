# The overhaul: live it again (target: playtest 6, C.1)

Binding design for the overhaul, from the player's own answers. It replaces the earlier "no fighting" rule. ART.md still binds the look.
Two games are the inspiration for feeling only (Majora's Mask: a doom everyone can see; Way of the Samurai: short lives that split by whose
side you take). Copy none of their content: no moon, no three days, no masks, no songs of time, no samurai.

## What was chosen
1. **Live it again.** When the hundred days run out, Ilse wakes on day 1 and only she remembers. A life takes 60-90 minutes.
2. **The Stillness closes in.** A silent grey stillness creeps in from the edge of the city and freezes streets, roofs and people.
3. **Whose side you take.** Three groups, joinable, playable against each other, or refusable. Each has its own scenes, jobs, endings.
4. **Harsh but fair.** Main characters can be lost for that life and paths can close for good, always with a clear warning first.
5. **Combat that feels like Zelda:** lock on, circle, read the tell, strike the opening. Weapon: a winding-key blade. Opponents: people of the
   three sides, and grey figures out of the Stillness.

## The world's rules
- **What carries over a life:** what is in Ilse's head (facts, names, routes, techniques, the timeline page) and the key-blade, which she wakes
  holding. **What doesn't:** trust, things, post, repairs, who lived.
- **The Stillness** follows the Heartwell: its edge is a function of `reserve`, so winding pushes it back and waste brings it on. Day 1: a grey
  band on the horizon. About 0.7 left: the far city. 0.45: the street ends. 0.3: the Low Water's far quays. 0.12: the streets. 0: the plaza,
  then the Heartwell, at midnight on day 100. It takes places visibly, with days of warning (frost-grey dust, stopped birds, silence first).
  Nobody taken is dead: they are stopped mid-gesture. It is matte grey, still and quiet, never gory and never a fog wall.
- **The three sides** grow from the existing council question (`S.policy`):
  - `watch`, the List (Vesna, Casimir): order; decide who is wound, and hold the line.
  - `share`, the same for everyone (Ulric, with the Low Water: Marrow, Nettle): nobody goes above anybody.
  - `mend`, whoever needs it (Fen, Quill): stop keeping score; open the works and mend the thing itself.
  Each is right about something and wrong about something. None is the villain. `null` is a real path too.
- **The way out** of the loop needs something learned on each of the three sides, brought together in one last life.
- **Losing a fight:** to people, she wakes later, carried home, with a real cost. To the Stillness, or in a duel marked as mortal, this life can
  end early: offer "Try it again" (the fight restarts) or "Let it stand" (the life ends, day 1). Always say beforehand that a fight is mortal.
- Nobody fights a child or anyone frail. Beaten people are stopped or yield; the key can spare, still or wind them. No gore: cracks, springs, dust.

## Contracts between modules (names are fixed; add to them, don't rename)
- `G.loop` (src/game/loop/): `life` (1..), `knows(id)`, `learn(id, line)` (kept for ever, toasts and journals), `ended(kind, how)` records the life
  and starts the next, `lives` (array of { life, side, ending, day, lost, turns }), `save/load` in its own localStorage key, separate from the
  life's save. New game wipes both, after a double press. Old saves load as life 1.
- `G.still` (src/game/still/): `edge(reserve)`, `at(pos)` 0..1 how still a point is, `taken(placeId)`, `next()` what it will take next and in how
  many days, `on('taken', fn)`. Walking and navigation respect it.
- `G.fight` (src/game/fight/): `start({ foes: [key | { kind, n, level }], place, mortal, can: { spare, yield, flee }, music }) -> Promise<'won' |
  'spared' | 'stilled' | 'yielded' | 'fled' | 'lost'>`, `busy`, `armed`, `techniques`, `learn(id)`, `foeKinds`. Ilse's health is her spring,
  shown as turns, scaled so late lives aren't unfair. An assist setting: Full, Easier, Story (fights resolve in a short scene).
- `campaign.S.side`: 'watch' | 'share' | 'mend' | null; `S.standing = { watch, share, mend }` (-5..5); `C.side(id)`, `C.lose(key, why)`.
- Each owner ships a tiny working stub of its contract as its FIRST commit, so others can be tested against it. Until merge, guard calls with `?.`.
- Controls (pad first): A act, B leap/dodge, X strike (hold to charge), LT lock on and guard, RT run, Y as now, d-pad down whistle. Keys: mouse
  left strike, right or Q lock/guard, C dodge. Fighting must never swallow the normal prompts when no fight is on.

## Who owns what
- **fight:** src/game/fight/, src/animation/clips-fight.js, the key-blade, foes, combat camera and sounds.
- **loop:** src/game/loop/, src/game/still/, the campaign calendar (CAMPAIGN_DAYS and day skipping), saves, ending and waking screens, timeline page.
- **sides:** script.js, cast.js, new src/game/sides/, council, endings, side jobs, what must be learned.
- Meanwhile **people** (src/character, animation polish) and **light** (look, sky, post, city, quarter scenery) are finishing the polish round.

<<<<<<< HEAD
## Calendar (proposed by "sides"; "loop" owns the skipping, script.js `DAYS` holds the list and the words)
Fifteen played days: **1, 2, 6, 10, 14, 22, 30, 40, 50, 60, 70, 80, 90, 96, 100**. All the tenth-day windings are played.
| Day | What it is for |
| --- | --- |
| 1, 2 | The parcel, the needle, the queue at the stools |
| 6, 10, 14 | Each side asks a small favour: the Menders' oil, the Watch's chair, the light over the canal. Corra falls on 14 |
| 22 | The order. Each side asks her to come in with them. Promises can be made to more than one |
| 30 | The council. She votes, and commits, pretends, or refuses |
| 40, 50 | The first work for a side; what the vote costs; the letter; Lantern Night (a promise made twice is found out by 50) |
| 60 | The turning point: stay, change sides, or sell them out |
| 70 | Who the city was least careful of. Kesh's letter |
| 80 | The night at the stools, held or broken according to who holds power |
| 90, 96, 100 | The last ten days, different for each side; the endings; in a last life, the way out |
Days in between can still be slept through one at a time: beats have an `until`, so nothing is tied to the skipping.

## The sides' contract (campaign.js, sides/)
`C.side()` reads and `C.side(id)` sets `S.side`; `C.stand(id, n)` changes and returns a standing; `C.warn(key, text, until)` must come before any
`C.lose(key, why)`, and is shown at bed and in the journal; `S.losses` = [{ key, why, day, warned }]. What is learned for ever:
`watch.ring`, `share.passing`, `mend.catch` (the way out needs all three), and small facts (`king`, `corra`, `clutch`, `cellar`, `bridge`, `names`).
**Why she wakes again:** when the Heartwell runs out by itself, the catch slips and the mainspring flies back a hundred days; whoever holds the
winding key isn't wound back with it. **The way out:** give the order that lets go the third ring (Watch), pass one winding from hand to hand through
the whole city while it stands still (Share), and mend the catch while it is stopped on purpose (Menders). Then wind it, together. Day 101.
Endings: `list-line`, `list-gate`, `share-passed`, `share-hungry`, `mend-open`, `mend-broken`, `none-post`, `none-door`, and `out`.
=======
## Fighting, as built (src/game/fight/, C.1)
**Calling it.** `G.fight.start({ foes, place, mortal, can, music, words, teach })`. `foes`: a cast key, a kind, or `{ kind, n, level }`. `place`: a
campaign spot id, `{ x, z }` or nothing (where she stands). `can`: `{ spare, still, yield, flee }`, all true unless said (`flee` is false when mortal).
- Kinds: `watch` (shield and halberd), `low` or `share` (hooks, poles), `mend` (tongs, wrenches), `hired`, `grey`; or one of `halberd shield hook pole
  tongs wrench cudgel`, `patient echo door toller file`, and the big one, `lamplighter`. Level 1 is a first meeting, 2 ordinary, 3 hard.
- Named, each with a style: `vesna marrow casimir rosamund brann osric perrin`. Casimir, Osric and Perrin give in early, on their feet. Anybody else
  of a fighting trade borrows a style; elders, youths and children don't fight (`start` leaves them out and says so in the console).
- It resolves with the contract's six words. `won`: only grey ones, or `can.spare: false`. When people are beaten the player chooses: let be or wind
  (`spared`), or still (`stilled`; a cast member is then run down in the ordinary way and can be helped up). `G.fight.last` has the rest:
  `{ verdict: 'spared' | 'wound' | 'stilled' | 'stands', turns, from, time, tries, mortal, foes }`.
- `lost` and not mortal: she is standing where she fell, much of her spring gone; the story says what it cost. Mortal: "Try it again" is handled here;
  "Let it stand" resolves `lost`, then calls `G.loop.ended('fell', { foes })` if there is a loop.
- The clock, the events and the errands stand still for as long as `busy`.

**What she keeps.** `armed`, `techniques`, the assist setting and the hints already given are in `lhd-fight`; `forget()` wipes them (New game).
`learn(id)`: `count` (Vesna), `lean` (Marrow), `second` (Brann), `catch` (Fen), `gaff` (Nettle), `hush` (Corra). Sparing or winding Vesna, Marrow or
Brann teaches theirs by itself (`teach: false` to stop that). `G.fight.lesson.begin()` is the first lesson; Brann offers it once she is armed.

**Checking it.** `?fight=kind&n=2&level=2&place=gauge&mortal&assist=story`, `?fight=lesson`. `node tools/fight.cjs watch:2:2,vesna --skill all --runs 12`
fights with the pad only; add `--shots out.jpg` for pictures. `node tools/strip.cjs out.jpg '[["fgCut1",["keyblade"]]]'` lays a clip out in frames.
`tools/player.cjs` fights whatever the story starts.
>>>>>>> wt/fight

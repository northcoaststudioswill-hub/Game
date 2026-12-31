# Round five: the build plan

Dec 31 2026. Written by reading only: nothing here was run in the game. Will's answers at the top of `next-round.md` win over this page, then LORE.md, then this page.
Paths are inside `sproutwild3d/`. Function names were read in `/home/user/Game-lore` at about 13:00 while seven people were still changing it. **[RE-READ]** = read it again after the living valley lands.
Coordinates marked * were put through the game's own `height.js`: dry and level (under 2 m of rise across 8 m), and the land does not hide them from the road. Trees and solids were NOT checked. Numbers marked (calc) are sums, not measurements.
Frame: +x east, +z south, metres. A game day is 14 minutes; one hour is about 39 s by day, 28 s by night.

---

# A. What the player notices

1. At minute eight a FERNHOWL twice Will's height is asleep beside the Meadow road. You cannot have it yet. You will think about it.
2. You throw a sprout at a building and it stays and works. Nothing at home builds itself, and no buddy ever works again: they nap on the job site.
3. Something falls out of the sky, CLANK, and it is Bottie, and he has nothing better to do.
4. Someone in town has a "!" over their head and a filthy favour to ask. When it is done, the valley looks a little worse for ever.
5. In a fight the faces of your other two buddies sit by your thumb. Tap one and it lands on the foe's head.

---

# B1. BIG ONES

**Rules.** One alive at most. Never called alpha or Guardian: the name over its head is its own (FERNHOWL, Lv 14) with no other sign. Not in `WILDS` (`ui-notes.js` builds its pages from that). Not the starters' grown forms.
Size: `scale = 3.4 / h`, so every one stands 3.4 m, twice Will. Lit, it shrinks to its ordinary size as it joins.

| sp | land, level | place (first choice, second) | out | what it does while it does not know you | seen from afar | when it wakes |
|---|---|---|---|---|---|---|
| FERNHOWL | Meadow 14 | (-38,104)*, 18 m from the road to town; (-64,48)*, 42 m | always | 6 to 20 asleep on its side, breathing; 20 to 6 stands and walks within 15 m; howls once at 20:00 | the hill that breathes; grass flattens round it; the howl carries 120 m | opens ONE eye. Then stands. Then roars. Then comes |
| CLOVERKING | Squire 13 | (-14,272)* | 8 to 18 | struts, digs, throws petals over itself | petals over the bushes | does not fight at first: runs 25 m and poses. Three times. Then it fights |
| BEACONWISP | Squire 13 | walks (-14,270)* (-20,284)* (-36,262)* (-13,248)* | 20 to 5 | walks the loop, lamp high | the only light in the woods (one `sky.addGlow`) | curious: comes over if you sneak; angry only if hit |
| MELONARCH | Hollow 14 | (167,93)*, (257,183)* | 7 to 19 | is a melon. A melon the size of a van | a melon the size of a van | shuts (light slides off). Stand still 4 s and it looks out |
| LILYTIDE | Shore 16 | shallows (-425,-30), .6 m deep* | 6 to 11 | a closed bud; opens 3 s in every 9 | pink on grey water, mist | shuts, then a wave ring |
| TIDESTAG | Shore 16 | sand spit (-400,-26)* | 17 to 21 | drinks, looks out to sea; two DRIZZLETs stand behind it | antlers against the low sun | stamps: a wave ring, then fights |
| MOSSCANO | Wastes 17 | (395,-64)* | 9 to 17 | sits and steams; every 40 s it erupts (2 s warning, 7 m ring) and is deaf for 6 s after | smoke column over the ridge | erupts on the spot |
| EMBERCAP | Wastes 17 | (286,-105)* | 18 to 24 | spins its cap, sparks | a red glow on the west hill | the plain brawler: roars at 14 m and charges |
| STORMHARE | Gloom 19 | laps between (175,-354)*, (257,-269)*, (166,-243)* | always | runs, then rests 5 s at each point | a yellow streak and late thunder | runs one more lap, then fights |
| STATICSTAG | Peak 22 | the crest (-43,-310)* over the post | 12 to 20 | stands still; every 5 s a small bolt lands in a warned circle within 12 m | against the sky, with sparks | fierce at once |

**Who is out today.** `W.big.pick(land)`: the kinds of that land not lit yet and inside their hours; if two, by day number. Drawn when you are within 150 m, put away beyond 190 m (its light and health are kept until morning).
None while: a Guardian event runs, `G.guardians.today` belongs to that land, a gathering is within 45 m, or the land is behind the shut dome. The Meadow's appears once quest `meadow` is done, and never within 45 m of the first lesson's spot (`lessonSpot()`): test both places.
Lit: that kind is gone from the wild. When a land has none left, the whole valley gets ONE a day, land by day number, so there is always something. Beaten to nothing: another turns up after 3 days. It costs nothing else.

**Catching it.** `w.needK=1.8`: level 14 needs 33 points of light instead of 19 (calc: 6 good throws of its own kind from behind while it sleeps; with other kinds four quiet hits get about half way, then it is up and must be softened in a fight). Without this one LEAF bag at minute ten would do it.
Health x2, `w.firm=1.6` (balance goes down more slowly). Food works. BOND as its small kind works: it takes you for one of the family and walks behind you. That is allowed, and funny.
**It never ambushes.** Awareness .4: one eye or a turned head, 2 s. Awareness 1: roar, a 3 s warning. It gives up beyond 30 m of you, or 45 m of its place, walks back and lies down. A faint costs what it always costs: nothing.
**It joins** at `min(its level, max(GROW_AT, best buddy + 3))`. So the Peak's 22 does not hand a level 14 team the ending. The first meeting card plays as for any new kind.

**Growing from level 12.** `GROW_AT=12` in `species-grown.js`; the glow signs become 10, 11, 12. Used in `party.js xp`, `ui.js U.ready`, `ui-menu.js detail` and `family`, `battle-buddy-signs.js growing`.
Old saves: buddies of 12 to 15 are simply ready; nothing pops up on load (`canGrow` is only sent when one gains a level).

**Code.** NEW `play/wild-big.js`: `createBig(G,K)` with the same helpers `createQuirks` gets, table `BIGS`, moods as small functions like `H` in `wild-quirks.js`. Uses `spawn(sp,lv,x,z,{dark:1})`; `body()` must pass `scale` to `G.creatures.make`.
Exceptions to add in `wild.js`: the "too far, remove" line in `update`, `trySpawn` (counts, 16 m rule), `strays`, `room()` in `finds-gather.js` (never send it home), `note` (write under `family(sp)`), `calm()` (level and size), `SWIMMERS` + LILYTIDE.
`sprouts-join.js`: read `w.height` 3.4 for the light column and shrink to ordinary size before it runs to you. A `G.wild.quiet` zone of 40 m round it. First built and always kept: FERNHOWL, BEACONWISP, MOSSCANO, STATICSTAG. The rest may start with plain `asleep` or `strolls` and get their own mood later.
**Map.** Once you have been within 60 m with it in view: `G.finds.marks` gets `{kind:'big',sp,x,z,color}`. Not before.

---

# B2. SPROUTS RUN SUNKEEP

**One truth:** the sprouts of a building are saved on the building: `b.team=[[kind,stage],...]`, at most 3. (Not `crew`: `G.home.crew` is the buddies who live there.) They are not in the squad, not in the cap, not in the counter.

## The numbers
`rate = BASE_RATE[k] * f * (1+.45*(lv-1))`, with f:

| today | f | now | f |
|---|---|---|---|
| nobody | .22 | nobody | .22 (kept, so nothing can ever stand still) |
| a buddy with skill 1, 2, 3 | 1.05, 1.4, 1.75 | each sprout of the right kind | .6 |
| a buddy without the skill, put there by hand | .7 | ZIP, anywhere | .65 |
| | | LUCKY, anywhere | .55, and one extra each time you collect (once, however many) |
| | | any other kind | .4 |

Right kinds (`own` in `BUILDS`): plot LEAF, DEW · quarry PEB · kiln EMBER · sawmill LEAF. So three right ones make 1.8, a little more than the best buddy ever did.

## Throwing, staying, calling back
- **Throw at a building with a free place:** it lands, leaves the squad with its own body (`S.leave(s)`), trots to its place, starts swinging. A small "2 of 3" floats up. No message.
- **Two always stay with you** (`KEEP`, as for expeditions). If you have only two, it works for 20 s and comes back.
- **Full (3):** it bounces off, cheers, comes back. Aim does not pick a full building.
- **CALL takes them back, but not by accident:** the first CALL is for your squad. Only if everybody is already beside you, and you stand within 6 m of a building, does CALL bring its team back, as many as the squad has room for. The building's own USE list also has "Call them back".
- **From the menu:** the work board can send one and call them back, only at Sunkeep (pad, keys, and anyone who cannot aim).
- **Expeditions** are as they were: from the squad, never from a team.

## What they look like
`sprouts-work.js` draws at most 12 bodies when the camera is within 92 m, nearest buildings first, one per building before a second. The others only count. Jobs in turn: swing at `G.home.workSpot(i,k)`; now and then one carries a piece to the pile, a pair carries a crate and drops it; 12 to 13.4 and 20.2 to 6 they nap (six in the hay cart at (-15,-16.4), the rest against their building). Work goes on while they nap, as today.
`sprouts-home.js` [RE-READ] had three or six that "nobody counts". They stay only as stand-ins: `max(0, (barn 6, cottage 3) - real workers)`. Its walks (`water`, `carry`, `bed`, `WAY`, `CART`) are reused.
At level 4 the crates at (6.1,-44.9) become THE PILE: one USE there takes everything from every building.

## Scaffolds: no hands, no building
- Speed by hands: 0: nothing. 1: .8, 2: 1.2, 3 or more: 1.6. A cottage (10 s) takes 12 s with one, 6 s with three. One throw brings two more from the squad by itself, exactly as with a tree (`helpers`).
- These are your squad, on loan (`state 'work'`, target = the site). When it stands they cheer and come back. Nobody stays without being thrown.
- An upgrade is done by the building's own team. No team: it needs a throw.
- **It cannot stall.** (1) `story.js` does not wait for a finished cottage: `home` ends when it is placed. (2) While a site has no hands and Will is within 70 m, the goal line reads "Throw a sprout at the COTTAGE", with the mark on it. (3) 20 s without a throw and Will within 25 m: one of the squad walks over by itself. (4) Nobody near for 60 s: a stand-in or a worker from another building does it, slowly. (5) An old save with a half-built site gets hands on load. (6) Will bonded, no sprout in the squad, all sprouts dazed, the throw blocked by a wall: covered by 3 and 4.
  Test all six ways, plus two sites at once and a save in the middle.

## Every place where a buddy works today, and what happens to it

| where | today | becomes |
|---|---|---|
| `core/data.js` `BUILDS` | `skill:[...]`, "A planter or waterer makes it quicker.", "A stone worker digs stone over time." | `own:[4,2]` etc.; "LEAF and DEW sprouts are quickest.", "EMBER ... quickest.", "PEB ...", "LEAF ...". `skill` is removed at the very end |
| `core/species.js`, `species-grown.js` `work:{}` | read by home and menus | **stays in the data, read by nobody, shown nowhere.** No line of species data changes |
| `home.js` `skillOf`, `who`, `autoJobs`, `pick`, `H.assign` | choose and place buddies | deleted. `H.join(i,kind,stage)`, `H.leave(i)` instead |
| `home.js` `rate`, `produce`, `H.collect`, `jobs`, `workFx`, `use`, `label`, `H.confirm` (`worker:null`) | read `b.worker` | read `b.team`. LUCKY gives the +1 that FORTUNE gave. USE text: "2 LEAF and a ZIP work here." or "Nobody works here yet. Throw a sprout at it." |
| `home.js` `raise().tick` | builds by itself; three pretend sprouts run round it; `crew` buddies speed it up | hands only. The pretend sprouts go |
| `home.js` on `loaded` | `autoJobs()` then production for up to 6 real hours | `convert()` first, then production |
| `home-crew.js` `jobOf`, `think`, `drive`, `sync` | states `work` and `help`; workers come first in the picture | both states gone; see "buddies at home" |
| `home-friends.js` `teach` | a worker learns at 1, others at a third | everyone who lives there learns at 1, still up to two levels below your best, still double with a barn. Nobody learns more slowly than before |
| `home/life.js` `site()` | Marcus watches a building site or a worker | `b.team&&b.team.length` instead of `b.worker` |
| `ui-menu.js` `work`, `choose`, the "Good at" line, the tile "Give your buddies jobs" | | board of sprouts; line removed; "Who works where" |
| `ui-talk.js` growing page "AT WORK" | shows skills going up | row removed |
| `ui.js` `WORK` | names of skills | removed |
| `story.js` step `home` | ERIN "Give your buddies a roof and they will get to work at home." | "Give your buddies a roof. They will not lift a finger, but they need one. The sprouts do the work." (ours, for Will) |
| `town-talk.js` ERIN "If a buddy is good at a job, it will find that job." | Will's own 2D line, now untrue | out of the rotation, not rewritten. Tell him |
| gifts GREEN HANDS, WARM LIGHT, BIG HEART, the rings, hearts, bench recipes, upgrade costs, guide notes | none of them reads work skills (checked) | unchanged |
| tests `next-friends.mjs` (worker learning, `G.home.assign`), `next-squad.mjs` (three or six live here), `story.mjs` (waits for a cottage) | | rewritten by their job |

## Old saves lose nothing
`convert()` runs once on load (`save.d.work={v:1}`), before anything is produced:
1. For each producing building work out today's f: its `worker`, or, if none and `hand!==2`, the buddy `autoJobs` would have sent this second (copy that loop in).
2. Give it a team that makes at least that: f up to 1.05: two of the right kind; above: three; a FORTUNE buddy: the last one is a LUCKY (.6+.6+.55 = 1.75, exactly the old best). For beds LEAF and DEW in turn. They are new sprouts, a gift. Nothing is taken from the squad or the soil.
3. Delete `worker` and `hand`. The buddies were never anywhere else: they are in `box` with every level, heart and move. No message; Marcus does not mention it.
Going back to the old build: it ignores `team`, puts buddies to work again, and nothing breaks.

## What buddies do at home instead
States in `home-crew.js`: wander, `fire`, `bed`, `ring` as today; new `watch` (sits 3 m from a busy building or a site and watches the sprouts; sometimes falls asleep doing it), `play` (two chase each other round the well or the hay cart), `sun` (noon to four, on its back by the hay). Ready-to-grow ones still come first. Greeting, petting, hearts: untouched.

## Levels 4, 5, 6
| to level | needs (all things you did) | gives | home looks different |
|---|---|---|---|
| 4 | 2 Sigils · sprouts at work in 3 buildings · 2 expeditions home | THE PILE | a striped roof and a rack over the pile |
| 5 | 3 Sigils · a big one lit · 5 expeditions home | a third party may be out | little sprout huts with round doors along the top of the wall |
| 6 | 4 Sigils · 2 big ones lit · 2 neighbours helped (or as many as exist; line gone if there are no asks) | everything at home a quarter quicker | the whole wall in flower, four big flags in the Sigils' colours |
Everything new stands on the wall, the gates or ground that was never free to build on, so no old building is in the way. No lanterns added. `squadBonus` stops at level 3's +4 (else 34 sprouts could follow you). `maxOf('plot')` stays 6. New counter `home.trips`, from 0 for old saves.
**Petal shelf at Pip's** (looks only, once each): flowers along the inner wall 60 · hats for everybody at work 40 · a bench by the well 50 · a flag with Louie on it 90. Drop first.

---

# B3. BOTTIE DROPS IN

**When.** From the end of the scene in quest `sigils` on; also after the ending, for ever. A morning draws a visit if the last was 2 days ago (half the time) or 3 (always). He comes the first time that day that ALL of this holds: 8 to 20 h, `G.life.calm()>=8`, Will on foot, within 30 m of a road or 55 m of a lit post.
**Never:** inside Sunkeep (62 m), Lantern Town (58 m), an arena + 14 m, 160 m of his tower, under the standing dome; within 60 m of a big one, 50 m of a gathering, 40 m of the goal mark; on a day out of a Guardian while it runs; in a scene, join, meeting, talk or fight; while an ask has you busy; in quest `bottie` or `end`; twice in a day.
Order: the insult first, then drones, then glitch, then any but the last one.

**Landing, always (3 s):** a falling whistle and a round shadow growing on free ground 13 to 17 m ahead and off the road · CLANK, dust, a small shake (respects the setting) · he sits up, pulls a leg out of the ground, dusts himself. You keep all controls. He is one body (`G.chars.make('BOTTIE')`).
He is in `G.wild.list` the way his drones are in the tower fight (`guardian:true, minion:true, onShine, onHit`), so throwing at him already works everywhere.

1. **THE INSULT** (25 s). Walks to 5 m, says ONE line over his head (`G.voice.over`), films himself, poses. Three sprouts to the face: each hangs on for a second and he has a line; after the third, or the time, he takes off. Pays nothing.
2. **DRONES AT THE POST** (60 s at most). He snaps his fingers, two drones (three from the third Sigil) fly to a lit post, thin beams, its lamp fades over 10 s. They do nothing to you until you hit one. Then each answers with one warned beam every 5 s, damage .4 of the tower's. Three sprout hits or two buddy moves each. Last one down: the light jumps back, the post rings, he says "Those were rented." (ours) and goes. Pays 10 petals and 1 ore.
   Not done: the post stays dark until next dawn or until you press USE on it. **It still rests, saves and travels.** `save.d.visits.dark`.
3. **GLITCHED** (45 s at most). He throws a small thing at a bush and one ordinary buddy of the land stumbles out, twitching, purple. It fights (level of the land's middle). Light or blows wake it, nobody can be lost. Awake, it looks at you, looks at him, and headbutts him over the horizon. Pays 2 hearts. Not done: it wears off by itself and is a normal wild buddy.

**Ignoring him works.** After the landing there is no sound louder than a voice, no mark, no goal, no bar, no music. Drones and the glitched one only join a fight when you hit them or come within 8 m. Walk 45 m away, or do nothing, and he shouts once and leaves. Nothing is lost.
A fight, talk, bond, travel, sleep, faint or load in the middle: he is gone in half a second, cleanly.
**Lines:** `home/bottie-lines.js`, `[{id:'B1',when:'any',t:'...'}]` from `asks.md` part 2, minus what Will strikes. `when` is a small word (any, leave, faint, rain, bond, louie, sigil, hats, ignored1..3, hit1, hit2, peb, miss, after). An empty group: he only clanks. A bag, no repeat until all were said (`visits.said`). B4 reads the real clock.
**The tower fight must not change.** `battle-drones.js` takes `drone`, `minion`, `beamMesh` out of `createBottie` as `createDrones(G,C,host)`. Same numbers, same order. Before and after: `bosses.mjs 4 4 FAIR`.

---

# B4. THE VALLEY ASKS

**Will is reading `asks.md` now. Everything below works with 12, 5 or 1 of them.** One ask = one file `home/ask-<id>.js`; the list is `home/asks-list.js`. Striking one = deleting one line there. A new one = one file.

```
export default {id:'kiss', who:'KISS', name:'The kiss',
  when:c=>true,                          // c: {q quest number, n Sigils, ended, day, h, met(id), did(askId), exp}
  open:[...], yes:true,                  // what is said; yes:false = no question, no words (Corbin)
  todo:'Corbin is waiting',              // one line in the pause menu
  steps:[{do:'hit',at:K=>K.head('KISS'),kinds:[0,1,2,3,4,5],each:(K,kind)=>{...}}],
  end:[['KISS','...Can I get a kiss?']],
  keep:(K,on)=>{...}}                    // what stays, on load and when done
```
Steps the engine knows (each about 10 lines): `go{at,r}` · `hour{from,to}` · `calm{sp,where}` · `be{at,r,form,t}` (bonded, stand or dig there) · `hit{at,n,kinds,each}` (throw marks) · `carry{hold,to}` (hands full) · `trip{kind,t}` (an expedition by hand) · `back` (to who asked) · `play(async K)` for the one bit that is special.
`K` gives them: `npc head send bring claim release over say prop place mark spawn until wait fx snd day cam`, all given back whatever way it ends (the pattern of `start/tidy/stop` in `life-tales.js`).

**State** `save.d.asks={v:1,on:id|null,s:{id:step},done:{id:day}}`. One ask runs at a time; taking another keeps your step. Stop, sleep, faint, load: back to the start of the step, never further. Nothing expires, nothing repeats, nothing pays.
**Offering:** at most two people have a "!" at once, in the order of the list. It is one glowing mesh, seen within 40 m. No sound, no message. `T.talk` asks story first, then `G.asks.talk(id)`, then the usual lines. The running ask is one line in the pause menu and one dot on the map; `G.story.objective()` is untouched.
Corbin only ever asks for a kiss. King Bibi is a parody of himself and gets new lines (LORE.md). Scout, the Ranger and the Elder: jokes, no story.

| # | ask | built from | new thing needed | size | if struck |
|---|---|---|---|---|---|
| 5 | The kiss | `hit` | six reactions; the scratches | S | |
| 6 | The teeth | `hour calm back` | the teeth (one mesh, two owners), a clacking sound | S | |
| 9 | The date | `hour hit`x8 | marks on `G.things.lamps`; one candle | S | |
| 11 | A full house | `hour hit`x3 `play` | seated sprouts; 30 chairs in one draw | M | |
| 1 | The PEBBLITs | `calm be play` | a rock with drawings | M | |
| 10 | The cold tub | `calm be play` | the tub | M | |
| 2 | The parsley | `be play` | camera under the leaves; three signs | M | no `cam` needed anywhere else |
| 3 | One of the pies | `hit`x3 with a pie | throwing a thing that is no sprout (`S.item`) | M | `S.item` falls away |
| 7 | Three minutes | `hit trip back` | Ruby carried; the pen | M | `trip` falls away |
| 8 | PYTHORN's woolly | `hit play` | a tube on his body, one hook in `guardian-kit.js` | L | the hook falls away |
| 12 | SOLD | `carry play` | sign on the back, his balcony, the auction | L | `carry` falls away |
| 4 | The bird | `play` | Pip on your back; throwing while gliding (`player-aim.js` forbids it) | L | that change falls away |

Open with Will: number 8 at all; number 5 with a sprout or with BOULDERHOUND (`kisser` is one word in the file).

---

# B5. TAG IN

**Faces.** The two party members who do not lead: round photos (`U.photos.pic`), 48 px to look at, 56 to touch, a ring that fills while they rest, grey at 0 health. None with one buddy, none while bonded.

| screen | where (R, B = the safe edges `layout()` already uses) |
|---|---|
| upright, moves in a column (320 to 430 wide, 520 or more high) | right R+98, bottoms B+124 and B+182: beside the moves, over the sprout counter |
| upright, short (moves 2 by 2) | right R and R+56, bottom B+207: over the moves |
| sideways, 340 or more high (moves in a column) | right R+120, bottoms B+118 and B+174 |
| sideways, under 340 high (2 by 2) | right R+187, bottoms B+118 and B+174 |
On 320 the left face begins at x 158 (calc). The stick's own half ends at 160: test exactly there. They join `rects`, so goal marks and tags step aside.

**In a fight:** tap. The lead goes back as light, the other lands 1.2 m from the foe within .35 s (safe for .6 s) and strikes with its best blow for this foe (power x kind, from its four moves; QUICK strength). On an OPEN foe with the right kind: x1.5 and .6 s more OPEN. Then it is the lead, with its own moves.
Rests: 12 s for the face that left, 2.5 s between any two tags. If the lead has gone down, a tap is free at once; without one, the next steps out after 2 s as today. While a Guardian's dark shield is up it still comes in, without the blow.
**Out of a fight:** a tap on your buddy's face at the top left makes the next one walk with you (no rest, no blow). Hold it .4 s for the BUDDIES page. A small swap mark on the face says so. No new button outside fights.
**Keys and pad:** Q and RB as today, now "the next one who is rested". The HUD shows the key on that face.
**Code.** NEW `play/battle-tag.js`: `createTag(G,C,B)`. The old `swap()` in `battle.js` goes. The entrance is a task with an owner, so a cut fight cleans it. `hurtFoe` and `openUp` as they are; `worth` divides by `w.firm||1`.
**Balance.** Expect +15 to 25 percent damage (calc). One tuning pass at the end, tag and big ones together, at the levels a goal-following player really has (someone is measuring now: `scratchpad/lvl`; until then 7, 10, 12, 14, 16). Aim: FAIR wins 60 to 85 percent of first tries. Dials: `BT.hp` up to +25 percent, then `BT.dmg`. Nothing else.

---

# C. Ten small fixes

| # | fix | who |
|---|---|---|
| 1 | Saving fails: one message, once ("Your phone will not let me save."). COPY MY SAVE and PASTE A SAVE in Settings; a paste is checked before it replaces anything | coordinator `save.js` (`ok`, `text()`, `paste(t)`), 9 the page |
| 2 | CONTINUE says what waits: "Day 4. Three ZIP are back. Next: PYTHORN." from `save.d.goal` and `save.d.exp` | coordinator writes, 9 shows |
| 3 | "While you were out: 8 berries, 3 wood." One line on load, only if something was made | 4 |
| 4 | First fight, once: "Tap a move. Hold it for a big hit." With a second buddy, once: "Tap a face to swap." | 9 (`tipT`, which is silent in fights today) |
| 5 | "The King wants 20 calmed: 7 so far" in the pause menu from the first Sigil | 9 |
| 6 | After the ending the goal is: today's Guardian, else today's big one, else the page nearest done | coordinator `story.js` |
| 7 | LANTERNWISP from 17:30 (`isOut`); its page says "Out from dusk to dawn." | 1, 9 |
| 8 | Choose the kind of SPROUT SEED, of the kinds you have had | 7 (`buy`), 3 (`S.known()`) |
| 9 | Erin walks up for her lines in `first` and `bond`; after 4 s she says them anyway | coordinator, with `G.life.bring` |
| 10 | README: which boss levels were tested, and the heaviest views | coordinator, numbers from 10 |

---

# D. Limits

- **Frame:** 350k triangles, 180 calls, phone settings, sideways, on a frame that redraws shadows. No view may end heavier than it was at the start of this round, except where the table allows it.

| | triangles | calls |
|---|---|---|
| a big one, with ink and shadow | 10k | 3 |
| workers at home (12 instead of 6) | +4k | +1 (things in hand) |
| home levels 4 to 6 together | +6k | 0 (in `keepBag`) |
| buddies at home | no more than today | 0 |
| a visit: Bottie, 3 drones | 13k | 9 |
| all kept things of the asks in one view | 3k | 2 |
| "!" and two faces | 200 | 1 |
- Sunkeep is the fullest picture. Job 4 measures it first and may not end above that number; workers are cut from 12 to 9 before anything else.
- **Time:** all new code together under 1 ms a frame on the test machine, .2 ms for anything that is only waiting. Nothing allocated per frame. Bodies sculpted ahead (`G.creatures.warm`, `mayMake`), never two in a frame.
- **Saves:** only new optional keys: `builds[].team`, `work`, `big`, `visits`, `asks`, `goal`, `home.trips`, `home.deco`. Missing = fresh. Every old save loads with nothing lost, nothing popping up, production at least as fast.
- **No pop-ups.** No new cards, no banners. New words appear only over a head, in a list the player opened, in the goal line, or as the one line in C3. Tips: two, once each.
- **Controls:** everything by touch, pad and keys through what exists. One new touch target (the faces). Never two buttons at once.
- **Promise stones:** untouched. No job reads, moves, counts or mentions them, in the game or to Will.
- Not now: new lands, new people, streaks, daily rewards, raids on Sunkeep, playable Erin or Marcus, the other two starters, anything about who called the three.

---

# E. The jobs

## E0. Groundwork (coordinator, before anybody)
1. Merge the living valley and the Guardian tree, build, run all tests. One person plays 20 minutes on a real phone. Copy the numbers of 10 fixed views into the scratchpad.
2. `data.js`: `own` beside `skill`, the four new texts. `species-grown.js`: `GROW_AT=12` and its five uses. `save.js`: C1. `party.js`: nothing else.
3. Stubs with the exact exports below, hooks in `main.js`: `asks` and `visits` made after `town`, updated after `town`. `sprouts.js` makes `work`; `battle.js` makes `tag`; `wild.js` makes `big`.
4. A folder of five old saves as text: new game, first hour with 2 buildings, middle with 6 buddies at work, one half-built, after the ending. Everybody tests with them.

## E1. Shared names, exact
```
core        GROW_AT                                BUILDS[].own [kinds]
G.save      ok (last write worked)  text()  paste(t) -> '' or why not
G.sprouts   mark({pos,r,h,when,pri,hit(s)}) -> remove    anything that can be thrown at. hit answers 'stay' (taken: S.leave was called), 'stick' (hangs on 1 s), 'work' (a site), 'back'
            marks (list)   leave(s) -> its model, out of the squad   known() -> [6 x 0|1]   item(name|null) (pies)
            work.team(i)  work.call(i) -> how many came  work.send(i,kind) -> '' or why not  work.bodies (tests)
G.home      join(i,kind,stage) -> bool   leave(i,n) -> [[kind,stage]]   needHands -> {i,n,pos}|null   workSpot(i,k) -> [x,z]
            takeAll() -> {k:n}   deco(k,on)   jobs [{i,k,n,lv,own,team,store,cap,rate,yields,upgrade,building}]
G.wild.big  now -> w|null   today -> {sp,x,z,land}|null   lit(sp)   force(sp,{at}) (tests)     w.big 1, w.needK, w.firm
G.battle    tag(i) -> bool   tagRest(i) 0..1 (1 = just left)   tagNext() -> i|-1
G.visits    now -> 'insult'|'drones'|'glitch'|null   force(kind,{x,z})   stop(why)   w.visit 1 on his body
G.asks      now -> {id,text,pos,who}|null   wants(id) -> bool   talk(id) -> bool   n, helped   force(id,step)
G.town      dim(postId,k 0..1)
save        builds[].team  work{v}  big{lit{sp:day},lost{sp:day},seen{sp:1},day}  visits{n,last,kind,said[],dark}  asks{v,on,s,done}  goal  home.trips  home.deco{k:1}
events      team{i,n}  hands{i}  big{on,sp}  visit{on,kind}  ask{id,step,done}  tag{buddy,blow}
```

## E2. Small changes to files nobody owns (coordinator, on request, one line each)
| file | exactly what |
|---|---|
| `story.js` | the scaffold goal line and mark from `G.home.needHands`; ERIN's line in `home`; `wild.nearest` filters in `first` and `plot` skip `w.big`; C2, C6, C9 |
| `main.js` | the two systems |
| `guardian-kit.js` | `K.body.wear(mesh)`, only if ask 8 lives |
| every other file no job owns (`player*.js` except aim, `input*.js`, `guardian*.js`, `chars*.js`, `creatures*.js`, `terrain*.js`, `fx*.js`, `finds-crag.js`, `height.js`) | expected: nothing. Need something? Ask, do not edit |

## E3. Ten jobs. No file is in two of them
Everybody: read LORE.md, this page, your part of CONTRACT.md. Pictures at 390x844 and 844x390, plus 320x568 and 640x360 for anything on screen. Say what you did not test.

**1. `wild`.** `wild.js`, `wild-sense.js`, `wild-quirks.js`, `wild-bait.js`, NEW `wild-big.js`, `finds.js`, `finds-gather.js`, `finds-trails.js`. (The parts of `finds.js` about promise stones stay exactly as they are.)
Builds B1, C7. Test `r5-big.mjs`: each kind at its place at its hours and not outside; never two; never in the lesson zone, a Guardian's day, a shut dome; sleeps, wakes, gives up, goes back; light needed with own kind and others; joins at the right level and size from party full and not full; lost and back after 3 days; a week of days gives the right order; 6 minutes in the Meadow at level 5 walking past never starts a fight. Existing `next-wild`, `next-finds`, `next-land`.
Pictures: each from the road and from 8 m, day or night as it lives; FERNHOWL from the Meadow post.

**2. `tag`.** `battle.js`, `battle-buddy.js`, `battle-buddy-signs.js`, `battle-buddy-stroke.js`, `battle-moves.js`, `battle-tele.js`, `battle-boss.js`, NEW `battle-tag.js`, `tests/bosses.mjs`, `tests/bot.js`.
Builds B5, `firm`, XP x2 for a big one, the tuning pass. Test `r5-tag.mjs`: every pair; dead lead; tag during a move, a queue, OPEN, a boss's warning, bond, faint, end of fight; 300 random tags leave no body, task or shape behind; Q, RB and tap the same. `bosses.mjs` learns to take levels and to tag; table before and after. Existing `next-fight`, `next-bond`, `next-guardian`.
Pictures: the entrance in three frames, against a wild one and a Guardian.

**3. `sprouts`.** `sprouts.js`, `sprouts-garden.js`, `sprouts-join.js`, `sprouts-home.js`, `sprouts-out.js`, `sprouts-play.js`, `sprouts-walk.js`, NEW `sprouts-work.js`, `player-aim.js`.
Builds marks first (everybody needs them), then teams, naps, piles, CALL, the third party, `home.trips`. Test `r5-work.mjs`: no sprout lost or doubled in 300 random throws, calls, trips, saves, loads and full squads (squad + teams + soil + trips always add up); CALL never empties a building by accident; the aim still prefers a wild buddy; dots tell the truth on a building. Existing `next-throw`, `next-squad`.
Pictures: a throw at the quarry in four frames, three at work, the nap, a crate dropped.

**4. `home`.** `home.js`, `home-crew.js`, `home-crew-far.js`, `home-crew-ring.js`, `home-friends.js`, `home-lantern.js`.
FIRST measure Sunkeep. Builds the rest of B2 except looks: teams, `convert`, scaffolds, levels, takeAll, buddies at home, C3. Test `r5-home.mjs`: the five old saves (every buddy still there, free, rate of every building at least what it was); the six ways a scaffold must not stall; levels 3 to 6 by deeds; six hours away; `next-friends` rewritten.
Pictures: old save before and after; a scaffold with none, one and three; buddies watching sprouts.

**5. `things`.** `home-models.js`, `home-kit.js`, `town-models.js`, `life-things.js`, `life-things-models.js`, NEW `asks-props.js`.
Builds levels 4 to 6 in `keepBag`, the petal shelf's things, and a prop per ask that survives: `prop(name) -> Mesh`, `stay(name,on)`. Starts with the props of the asks in job 7. Test `r5-things.mjs`: triangles per level and per prop; new solids off every road, spot and old building; an old save with a full Sunkeep has no overlap.
Pictures: home at 3, 4, 5, 6 from the south gate and by night; a sheet of all props.

**6. `bottie`.** `battle-bottie.js`, NEW `battle-drones.js`, NEW `home/bottie-visits.js`, NEW `home/bottie-lines.js`, all `world/audio*.js`.
FIRST the split, with the tower fight proved the same. Builds B3 and any new sound others ask for (clacking teeth, applause). Test `r5-visits.mjs`: 40 days walking the roads: how often, where, never where forbidden; each visit done, half done and ignored; cut by fight, talk, bond, travel, sleep, faint, load; a dark post still travels; ignoring: no HUD change, no music; every line under 90 letters, no repeat.
Pictures: landing in four frames; each visit; upright, that he is not hidden by thumbs.

**7. `asks`.** NEW `home/asks.js`, NEW `home/asks-list.js`, NEW `ask-kiss.js`, `ask-teeth.js`, `ask-date.js`, `ask-crowd.js`, `ask-tub.js`, `ask-pebblits.js`; `town.js`, `town-louie.js`, `life.js`, `life-days.js`, `life-habits.js`, `life-paths.js`, `life-moments.js`, `life-tales.js`, `life-tales-beam.js`, `life-pack.js`.
Builds the engine with the kiss first, then the others in the order of the table; `dim`, the seed's kind, the shelf at Pip's, `site()`. Test `r5-asks.mjs`: with the list empty, one, all; each ask by hand and by `force`; stopped at every step by fight, sleep, load, travel; taken, left, taken again; the thing that stays is there after a load; story talk always comes first. Existing `next-days`, `next-tales`.
Pictures: the "!" at 5 and 30 m; every ask's best moment and what stays.

**8. `words`.** `ask-parsley.js`, `ask-pies.js`, `ask-ruby.js`, `ask-woolly.js`, `ask-sold.js`, `ask-bird.js` (only those Will keeps, in that order), `town-talk.js`, `life-lines.js`, `life-voice.js`, `docs/JOKES.md`, `tools/jokes.mjs`.
Also hunts every line in the game that still says buddies work, and lists each with its source for Will. His own 2D lines are never rewritten. Test: each ask as in job 7; `next-words`.
Pictures: as job 7.

**9. `screen`.** Every `ui*.js` file.
Faces in fights and the tap at the top left; the work board; big ones and the running ask on the map; "HIS FACE" in the aim for `w.visit`; C1, 2, 4, 5, 7. Test `r5-screen.mjs`: faces never meet stick, moves, counter, DODGE, prompt, safe area at 320x568, 360x640, 390x844, 430x932, 568x320, 640x360, 844x390, 932x430; two thumbs at once; a paste of rubbish changes nothing. Existing `next-screen`, `next-book`.
Pictures: a fight with faces at all eight sizes.

**10. `checks`.** All other tests, plus NEW `r5-day.mjs`; owns `flora*.js`, `small*.js`, `sky*.js` only to win triangles back if a view goes over.
Plays each piece as it lands, both ways up, and answers one question in writing: is this fun? Runs the five old saves on every merge. Walks a full game day in every land with everything on, watching for two events at once. The ten fixed views after every merge.

## E4. Landing order
1. E0. 2. Marks (3), the button half of tag (2), the split (6), measurements (4). 3. **3 and 4 together, never apart:** one without the other leaves home with no workers. 4. `wild` with FERNHOWL only, then the others. 5. `things` levels, `screen`. 6. `bottie`: insult, drones, glitch. 7. `asks` engine with the kiss, then one ask at a time. 8. The blow of tag, then ONE tuning pass with 1 and 2 both in. 9. `skill` removed from `BUILDS`, JOKES, README, CONTRACT.

**Drop first, in this order:** the petal shelf · asks 4, 12, 8 · the special moods of the six lesser big ones (they sleep or stroll) · the look of level 6 · the glitch visit · the third expedition party · the remaining asks from the bottom of the table · the blow (keep the button).
**Never drop:** old saves, sprouts-only work, scaffolds that cannot stall, FERNHOWL, the tag button, the insult.

## E5. Read again after the living valley lands
`sprouts.js` `S.pull`, `landed`, `helpers`, `whistle` · `sprouts-home.js` all · `home.js` `use`, `raise`, the `loaded` handler · `home-crew.js` `think`, `sync` · `home-models.js` `keepBag` · `town.js` `T.talk`, `use`, `drawPosts` · `life.js` `calm`, `site`, `bring` · `ui-menu.js` `work`, `detail`, `pause`.
In `/home/user/Game-fix` these are being changed again at this moment: `wild.js`, `battle-boss.js`, `battle-buddy.js`, `player-aim.js`, `story.js`, `town.js`, `ui-hud.js`, `ui-map.js`, `finds*.js`, `sprouts.js`. Start from the merged tree only.

---

# F. Risks, and how each is caught early

| risk | caught by |
|---|---|
| The first scaffold stalls and the tutorial dies | six named ways in `r5-home`, on day one of job 4; `story.mjs early` with a bot that never throws at home |
| An old save loses a buddy or runs slower | the five saves, counted before and after on every merge |
| A sprout is lost or doubled between squad, team, soil and trip | the sum test in `r5-work`, 300 random steps |
| CALL empties the quarry by accident | tested by calling 200 times while walking round home |
| A level 5 player gets a level 14 giant at minute ten | `needK`; the test throws a perfect bag of eight, two of them LEAF, at it and must fail; joining level is capped |
| A big one frightens a beginner off the road | the walk-past test; asleep it hears about 8 m and the road is 16 |
| Bosses become too easy (tag, growing at 12, big ones) | the table at real levels after each of the three; one tuning pass, not three |
| Bottie annoys | the ignoring test; job 10 plays 20 minutes with him and counts. Dial: days between visits |
| Three things happen at once | a Guardian first, then a running ask, then a visit; `r5-day` lists every overlap |
| The tower fight changes by the split | the same runs before and after, first task of job 6 |
| Sunkeep gets too heavy | measured first; workers 12 to 9; job 10 may cut grass |
| A thumb on 320 hits the stick instead of a face | `r5-screen` at 320 with two fingers |
| Will strikes half the asks after building began | one file each; only the kiss is built before he answers |
| Nobody has played this game by hand | E0 step 1 is a gate, not a wish |

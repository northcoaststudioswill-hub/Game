> NEWER, and it wins (Will, Dec 31, 20:20): do not spend work on OLD SAVES. They must not crash, nothing more. Skip every old-save test below.

# SUNKEEP: six jobs in one tree

Read first: LORE.md, CONTRACT.md, BUDDYWORK.md, decor.md. This page only says who does what, where, and with which numbers. If it disagrees with
LORE.md, LORE.md is right. **(m)** = measured by the lead on Dec 31 in this tree, **(calc)** = a sum on paper, **(ours)** = a new line the owner may kill.

| | phase | job | in one line |
|---|---|---|---|
| 1 | GROUND | **WORK** | sprouts carry, buddies make, all 56 kinds have a use |
| 2 | GROUND | **SITES** | place first, the crew fetches it and puts it up while you watch |
| 3 | GROUND | **THINGS** | forty decorations, placing them, the limit, the order for the phone. And the DIET (part 1) |
| 4 | THEN | **PIPES** | pump, one pipe between two things, Flow Pros on a job |
| 5 | THEN | **GARDEN** | Erin leads the growers, planting, greenhouse, her file, HR |
| 6 | THEN | **LEARN** | the build list starts short; celebratory dabs |

THEN starts when the three GROUND tests pass. Sunkeep has four things to know: making, carrying, growing, water. A fifth is cut.

---

# 0. DECIDED, so that nobody has to guess

1. **Sums are the truth, bodies are the picture.** Everything made, carried, fetched, built and grown is a sum in `tick(sec)`. What you see follows the sum. The
   same `pass(sec)` runs for sleep, for time away and for what is behind you. No number may ever depend on whether a body is drawn or got stuck.
2. **Paying.** Enough with you when you place it: paid at once, as today. Not enough: NOTHING is taken, the site stands there and the crew gets it. USE on the site gives
   what you carry. Only the very first cottage still wants its 8 wood before you can place it (the story teaches gathering).
3. **THE PILE is a count of its own** (`home.pile`), there from the start beside the Lantern (6.1,-44.9). Will's pocket stays `res`. USE on the pile moves it all to the pocket.
4. **The nine buildings stay as they are in `save.d.builds`.** Everything new (pump, greenhouse, outhouse, tub, beds, couch) is a YARD THING in `save.d.yard`: the released
   game throws buildings it does not know out of `builds`, but leaves `yard` alone.
5. **Numbers in decor.md part 1.4 are the kind numbers for ever** (`n`). 57 is the stone sprout. Never renumber, never reuse.
6. **Refs** name a thing for everybody: `b<id>` building, `y<id>` yard thing, `p<id>` pipe, and the fixed `stand` (Erin's farm stand). SITES gives each building `b.id` on load.
7. **Water from building level 2** (decor.md says 3; too late to be seen by most). Level 3 is not locked behind anything: old saves have it.
8. **No jar at Pip's, no buttons** (decor.md 1.2): selling stays as it is. What slows it down is the room in the pile.
9. **Not built here:** ground painted with a thumb, groups by loop, signs with free text, sets, visitors, sesh spot games, snow machine, coaster, slide, second insides, patch notes, phone, van.
10. The four things of Pip's petal shelf (flowers, hats, bench, flag) stay untouched where they are. No moving over.

---

# 1. THE PICTURE BUDGET. The first problem

**Measured (m)**, save `after` of `tests/r5-saves.mjs` with home level 6, ten buddies, all teams, phone, quality medium, 11:00, shadows included:

| view | 844x390 | 390x844 |
|---|---|---|
| south gate over the wall | **359k to 362k / 157 calls** | 268k / 136 |
| from above (0,31,2) looking at the middle | 319k / 148 | |
| avenue | 307k / 151 | 258k / 132 |
| east | 309k / 152 | 235k / 129 |

**Held sideways it is over 350k before anything new.** (`r5-things` says 296k: it has no teams and no buddies in its home.) In the gate view: flora 52k, land 51k, grass 26k,
sprouts 20k + 6k shadow, crops and goods 18k, Lantern and walls 42k, buildings 20k, river rocks **12k**, Bottie's tower **10k**, dogs 5k.

**THE DIET, before the first bush:**

| what | who | file | saves about |
|---|---|---|---|
| the river's rocks: a plain far shape beyond 70 m | THINGS | `world/terrain-rocky.js` | 11k |
| Bottie's tower: a far shape beyond 200 m (it is 340 m away) | THINGS | `world/terrain-marks.js` (`tower` only) | 8k |
| grass on a phone: density .4 inside the wall, none under buildings and yard things | THINGS | `world/flora-grass.js` | 9k |
| crops and berries: a third, very plain shape beyond 26 m | WORK | `home/home.js` `drawStock` | 6k |
| sprouts beyond 24 m: a light body. At most 14 walk at home on a phone | WORK | `actors/creatures-sprout.js` | 9k |
| **sum** | | | **43k: 362k becomes 319k** |

Look at each saving from the place where you would notice it. If one looks poor, leave it out and say so. **What each job may then add in the gate view:** WORK 3k / 1 call, SITES 3k / 2,
THINGS 12k / 5, PIPES 4k / 2, GARDEN 6k / 1, LEARN 1k / 1. Together 348k / 169. Whoever is over makes it plainer; nobody borrows from another.
THINGS turns `/tmp/claude-0/s/931446763364/scratchpad/home/lead/base3.mjs` into **`tests/r7-full.mjs`** (views above, both ways up, with and without a full yard) as its first act; everybody runs it before reporting.

---

# 2. WHO OWNS WHAT

**Rule:** a file has one owner per phase. A shared file is split by FUNCTION, below. Read again right before you edit, change only the string you own, never reformat a line.

| job | own files (* = new) |
|---|---|
| WORK | *`core/species-work.js` *`home/home-jobs.js` *`home/home-pile.js` `home/home-team.js` `home/home-crew.js` `home/home-loafing.js` `home/home-odd.js` `play/sprouts-work.js` `play/sprouts-home.js` *`play/sprouts-carry.js` `actors/creatures-sprout.js` · tests *`r7-work` `r5-work` `r5-home` (parts `saves`, `rest`) |
| SITES | `home/home.js` (all that is not in the table below) *`home/works.js` *`home/works-look.js` `home/home-models.js` (`scaffold` only) `world/flora.js` · tests *`r7-sites` `r5-home` (part `site`) `story` |
| THINGS | *`home/yard.js` *`yard-map.js` *`yard-draw.js` *`yard-list.js` *`yard-models-a.js` *`yard-models-b.js` *`yard-use.js` *`yard-hands.js` *`yard-post.js` *`ui/ui-yard.js` `home/town.js` (`stall` only) and the three diet files · tests *`r7-things` *`r7-full` `r5-things` |
| PIPES | *`home/water.js` *`water-look.js` *`water-things.js` *`flow-pros.js` *`ask-drain.js` *`ask-teapot.js` `asks-list.js` `town-talk.js` and `life-lines.js` (rows MARCUS, DEREK) · tests *`r7-pipes` `r5-asks` |
| GARDEN | *`home/garden.js` *`garden-look.js` *`garden-things.js` *`staff.js` *`staff-lines.js` *`ui/ui-staff.js` `life-days.js` (row ERIN, new PLACES) `town-talk.js` and `life-lines.js` (row ERIN) `world/flora.js` (now its own) · tests *`r7-garden` `next-days` |
| LEARN | *`home/learn.js` *`learn-list.js` *`learn-look.js` *`home/cheers.js` *`dab-kit.js` *`sesh-things.js` · tests *`r7-learn` |

`home/home-models-grand.js`, `home-friends.js`, `home-lantern.js`, `life.js` (but see SITES 3), `main.js`, `core/data.js` (but see below), `core/save.js`, species files: nobody, except the exact lines named here.

## 2.1 `home/home.js`, by function
SITES makes this first, in its first ten minutes, and says so in its report: three comment lines per job, `/* JOB WORK */ ... /* JOB LEARN */`, once under the imports, once after `H.crew=crew`, and
`H.more=[]` with `for(const m of H.more)m.update(dt)` as the last thing of `H.update`. **Each job then writes its own import and its own create line under its own comment and nowhere else.**
A member of `H.more` is `{key,update(dt),pass(sec)?}`.

| function | owner |
|---|---|
| `BASE_RATE` `rate` `news` `join` `leave` `workSpot` `DESK` `rehouse` `callBack` `produce` `collect` `takeAll` `drawStock` `whoWorks`, the last three lines of `use` (a producer), THE PILE's `I.add`, `sleep`, the `loaded` handler, `jobs` | WORK |
| `load` `add` `label` `raise` `fetch` `standIn` `helps` `goHome` `ringSpot` `finish` `upgrade*` `takeDown` `remove` `maxOf` `why` `canBuild` `bad` and everything of placing, `needHands`, `levelUp` `GIVES` `GOAL`, the rest | SITES |

**Hooks put there in GROUND for the later jobs** (called only if the thing exists, so nobody has to edit them again):
- WORK in `rate`: `*(G.water?G.water.gain(b):1)*(G.garden?G.garden.gain(b):1)`. In `sleep` and `loaded`: one function `pass(sec)`: `produce`, then `H.more` in order.
- SITES in `bad`: `if(G.yard&&G.yard.blocks(x,z,a*2,b*2))return'Something is already here'`. In `use` before the choice of any building: `const more=G.water?G.water.offer(ref):null` adds "Call Flow Pros".
- WORK in `home-crew.js` `think`: `if(G.yard&&G.yard.use&&G.yard.use.offer(a))return;` state `yard`, lived by `G.yard.use.live(a,dt,pd)`.

## 2.2 Other shared files
| file | line or function | who |
|---|---|---|
| `ui/ui-menu.js` | `build()` | SITES. Puts in: filter `G.learn?G.learn.knows(k):true`, one silhouette tile if `G.learn.next`, a tile THE YARD if `G.yard` |
| | `work()` `choose()` `kindsFor()` | WORK. Later one line at the top of `work()`: `if(G.staff)return G.staff.page(U,{frame,tile,ask,choose})` : WORK writes it now |
| | `detail()`, `gdet()`: one line `At home: ...` from `G.home.what(sp)` | WORK |
| `core/data.js` | only the `d:` strings of plot, kiln, quarry, sawmill ("sprouts are quickest" becomes "buddies are best at it") | WORK |
| `core/story.js` | step `home`, `enter`: first line back to the owner's "Give your buddies a roof and they will get to work at home." | WORK |
| | step `plot`: `text`, `pos` (no gathering first), and the `hands` goal | SITES |
| `home/town-talk.js` | ERIN: "If a buddy is good at a job, it will find that job." goes back in, "The sprouts do all the work..." comes out (it is ours and no longer true); the comment at the top | WORK, in GROUND |
| `play/sprouts-out.js` | `AWAY` and the find: `*(G.home.dash?G.home.dash():1)` | WORK |
| `play/sprouts-garden.js` | in `update`, speed of the soil: `*(G.home.glow?G.home.glow():1)*(G.water?G.water.soil():1)` | WORK |
| `home/home-friends.js` | in `teach`: `*(G.water?G.water.teach():1)` | WORK |
| `home/life.js` | `site()`: also `G.works.sites` that are no building; `b.team` or `b.worker` | SITES |
| `world/audio-sfx.js` | one line of your own at the end of the table | whoever needs a sound |
| `home/life-tales.js` | nothing. `createSmoke`, `createClock`, `CUT` are exported already | |

---

# 3. SHARED NAMES

```
G.home   place(i,uid|null,hand) placeOf(uid)->i|-1 best(i)->uid  skill(sp)->{KINDLING:1..}  talent(sp)->'DIG'  what(sp)->'Digs up ore. Good at the kiln.'
         talents()->{SMASH:n..}  growers()->{dew,leaf}  carriers()->n  dash() glow()  fed(uid)
         pile {n(k) room(k) add(k,n)->taken take(k,n)->got all()->{k:n} spot}      tasks.add({key,x,z,r,fit:['SMASH'],max,act})->{who:[uid],off()}
G.sprouts.carry({k,from:[x,z],to:[x,z],w,n,over,done})->{off()}   the ONE way to see something carried. k: berry wood stone ingot fiber ore petal parcel pipe can seed
G.works  sites[] add(o)->ref  of(ref) first(ref) give(ref) back(ref) today()->[{ref,name,left,need,stage}]
G.yard   kinds list def(n) add(def) put(n,x,z,yaw,c)->id move take why at(id) near(x,z,r) blocks(x,z,w,d) open({n}) weight max shed  shop() order(list) due
G.water  has(ref) can(ref) gain(b) soil() teach() meal() offer(ref) call(ref) link(a,b) job leak list
G.garden gain(b) list add(id) reach(x,z)      G.staff page rows line(uid) greet(uid)
G.learn  knows(key) see(key,by) give(key,by) next   keys: 'kiln', 'y57', 'pipe'       G.cheers go(kind,at) last day
```
**Events:** `team{i,n}` `built{k,lv,up,i}` stay as they are · `place{i,uid}` · `meal{h,n}` · `pile{k,n}` · `site{ref}` `siteDone{ref,k}` · `yard{id,n,on:'put'|'move'|'take'}` · `parcel{list}` · `water{ref}` `leak{ref,on}`
· `grew{id,k,n}` · `filed{uid}` · `known{key,by}` (`learned` is taken by moves) · `cheer{kind,at}`.

**Saved** (all optional, a save without them works; kilobytes at most):

| key | what | job |
|---|---|---|
| `work` | `{v:2}` | WORK |
| `builds[]` | `id` · `worker` uid or null, `hand` 0 by itself 1 you chose 2 you emptied it (**the released game's own names and meaning**, so a save may go back and forth) · `was` uid called away · `fl` floor of an old save | SITES `id`, WORK the rest |
| | `con` seconds of work left (as today, .01 or more while it goes up) · `up` · `T` all of it · `need{k:n}` still missing · `got{k:n}` | SITES |
| `home.pile` `home.meal{day,h,n}` `home.tal{day,done}` | | WORK |
| `home.queue` `[ref..]` `home.nid` | order of sites, next id | SITES |
| `yard` | `{v:1,nid,t:[[id,n,x*100,z*100,yaw in degrees,c,site?]],shed:{n:count},due:[[n,c,t]],got}` | THINGS |
| `water` | `{v:1,pipes:[[id,a,b]],job,leak:{day,ref},n}` | PIPES |
| `garden` | `{v:1,g:{id:seconds},tree:{id:0..3}}` · `home.file{uid:line}` | GARDEN |
| `know` | `{v:1,k:{key:day},due:[key]}` · `cheer{day,kind,owe}` | LEARN |

A kind, ref or uid that is not known is kept in the save and not drawn. `save.d.work.v` is raised only after everything else of a save was read.

---

# 4. NUMBERS, all in one place

A game day is **840 s** (14 min): 570 s of day, 270 s of night.

**Making.** `rate = BASE_RATE × max(fl, f) × (1+.45(lv-1)) × fed × water × growers × (1.25 at home level 6)`

| f | | |
|---|---|---|
| nobody .22 | sprouts only: .2 each (three .6) | a buddy: .7 without the skill, 1.3 · 1.8 · 2.4 with skill 1 · 2 · 3, times **1.2** with at least one sprout |

fed 1.25 (1.35 with a tap at Erin's stand) · water 1.25 · growers, plots only: `1 + .04·dew + .04·leaf`, each the sum of skills at home (best three full, rest a third, 8 at most), and ×1.1 where Erin worked today.
**`fl`, so that no old save gets less:** at the change from `work.v` below 2 every building keeps the larger of what its team made (`effort`) and what its buddy made (.7+.35·skill). For ever, for that building.

| made in a day at f = 1, level 1 (calc) | berries 32 | wood 28 | stone 28 | ingots 35, but one ore each |
|---|---|---|---|---|

**Carrying.** A building's own sprouts take its goods to the pile: `.08 a second` each, PEB counts 2, ZIP 1.5, DEW 1 also through water, LUCKY brings one more in ten. FORTUNE buddy: 1, 2, 3 more in ten. GREEN HANDS: one more in ten.
Without sprouts it lies beside the building, up to `4+4·lv`, and you collect by hand as before. **Room in the pile: 40 + 20 × home level of each kind.** Full: the building fills, then rests. That is the brake.
What you SEE by weight: berry 1 sprout, log 2, ingot 2, rock 3, pipe 3, something big 5. One body with a log stands for two wood; do not make the sum wait for it.
**Meals** 12:00 and 18:00: one berry a buddy at home, from the pile only, workers first. Lasts till the next meal. No berries: nothing happens.
**Talents,** once a game day, everyone at home who holds no place: best three of an ability fully, the rest a third.

| SMASH 9:00 | DIG 10:00 | CLIMB 15:00 | GLIDE 16:00 | SWIM 8:00 | DASH | GLOW 20:00 |
|---|---|---|---|---|---|---|
| 3 wood, next day 3 stone | 2 ore, every third day 2 petals as well | 4 berries | 3 fiber | all that is planted 5 % quicker, every fourth day 2 petals | parties home 10 % sooner and 1 find more | sprouts in the soil 10 % quicker; one building near it ×1.25 from 20 to 6 |

**Building.** Seconds with one buddy and three sprouts: cottage 60 · plot 25 · kiln, sawmill, quarry 90 · bench 30 · barn, pen 120 · statue 60 · upgrade half · small things 1 to 2 · big things 20 to 60 · greenhouse 180 · one pipe 40.
Hands `H` = each sprout there 1 (8 at most) + each buddy 3, a fitting one 4 (3 buddies at most; the one walking with you counts within 14 m). `speed = clamp((H/6)^.585, .4, 2.5)` (calc: twice the hands, two thirds of the time).
The very first cottage never takes more than 60 s. **Fetching:** a carrier brings .3 a second from the pile, .06 from trees, rocks and bushes within 60 m; without SMASH or QUARRY wood and stone come at half (it was a third: the first crop plot of a new home took four minutes and more). A site that waits for what nobody can fetch (ingots, petals) keeps its pegs but not its place among the six.
Near home grow 130 trees, 45 bushes, 16 reeds, **6 rocks, no ore** (m), back after 90 s. A carrier: every sprout of a team, and the 3 (cottage) or 6 (barn) of the hay cart; 12 at most.

**A normal day (calc, `eco.mjs` of the lead):**

| | made and carried | meals | talents | what it pays for |
|---|---|---|---|---|
| **first evening:** cottage, plot, kiln, 2 buddies, 1 sprout each | 66 berries, ingots as many as you have ore | 4 | 3 wood | the next building, three benches |
| **middle:** level 3, nine buddies, plots 2 2 1, kiln 2, quarry 2, sawmill 1 | 218 berries, 55 wood, 79 stone, ingots by ore | 18 | 3 wood, 3 stone, 2 ore, 4 berries, 3 fiber | a barn (14) AND a level up (15 to 25) AND ten things |
| **late:** level 6, all of it, water | 1,210 berries, 336 wood, 270 stone; the pile holds 160 of each | 60 | 9 wood, 9 stone, 7 ore, 13 berries, 10 fiber | anything. By now it is about how it looks |

One of each of the forty things: **459 petals, 116 wood, 42 stone, 49 fiber, 4 ingots** (added up from decor.md): two to three middle days beside everything else. Fiber and ore are the scarce ones, and they come from GLIDE, DIG, parties and walking. Good.

---

# 5. THE JOBS

## 1 WORK
**You see:** a stone one stamps the rock, a fire one breathes into the kiln, a water one sprays the beds. Bits fall. Sprouts wait until it looks away, run in, grab one, and stagger to the pile in a line.
1. **`species-work.js`**: `workOf(sp)` = the species' own `work`, and for the 24 whose `work` is empty this table, so that no species file is touched. By type EMBER kindling, PEB quarry, DEW watering, ZIP charge, LEAF planting, LUCKY fortune; two types, two skills.
   Skill 1: LUCKNUT CODPIECE TOADHOLE PECKLET DANGIT NICKELKID BLIMPLE RETCHLING. Skill 2: their grown forms NUTSACKER DUNKLUMP ABYSMAL PECKERHEAD DAMNIT HICCENTAUR ZEPPELOAF RETCHARD, and RIVETROUT FLAMINGONE HAGWASH SOURPUFF OHFER OOMPAPAW. Skill 3: HONKOLITH NEIGHSAYER.
   KINDLING kiln · PLANTING, WATERING plot · QUARRY quarry · PLANTING sawmill · CHARGE anywhere. `what(sp)`: one short line for the buddy page and the guide.
2. **Places.** One buddy at each producer. Every 2 s the best free one (skill, then level) takes an empty place; `hand` 1 stays, 2 stays empty. Called into the party: the place shows empty and is kept for it one game day (`was`); sent home it goes straight back. The building's USE and the work board get "Choose a buddy" (four best first, then all).
3. **Tasks.** SITES, GARDEN and PIPES ask for hands with `tasks.add`; free ones first, then those without much to do. Nobody else ever moves a crew body. Order of who is DRAWN (8 on a phone): new friends, those at tasks and places near the camera, the rest.
4. **`sprouts-carry.js`**: errands, at most 14 walking bodies at home on a phone, things on heads instanced in one draw. Too few hands: they strain, wobble, a small number stands over it, a friend comes. Two with a log each pull a different way. LUCKY arrives with one more than it left with. They step round Will, gates, doors.
   The old crate from the stand stays; `sprouts-home.js` keeps nap, hay cart and beds.
5. **Meals:** a line from the pile, one berry held up high to each buddy in the picture. **Talents:** seen once if you are there (`home-crew.js`): logs fly, a hole with a proud face in it, falls out of a tree, comes back with its arms full. No message.
6. **Life stays** (BUDDYWORK 3): work in the morning and late afternoon, noon and evening off, play, sun, ring, falling asleep while watching. The sum goes on; only the picture rests.
7. `convert`: a released save keeps `worker`, `hand` and gets the sprout gift as now; `fl` as in part 4; an empty place fills itself. `d.work.v` 1 (never released) gets `fl` from its team.

**Hands over:** all of `G.home` in part 3, `carry`, `tasks`. **Test `r7-work`:** the five old saves (same place, every buddy there, each rate ≥ `RATES` and ≥ `effort`) · all 56 kinds have a skill or a talent and a line · 300 s watched = 300 s in one `pass` within 3 % · pile never above its room, nothing lost · party in and out keeps the place · 14 bodies · save, load, released-game fields intact · `r5-work`, `r5-home saves rest`.
**Drop first:** straining and pulling two ways · the seen talents of SWIM and GLOW · the light far sprout only if another saving replaces it.

## 2 SITES
**You see:** pegs, string, a pallet. "3 of 8" beside a small log. A line of sprouts with wood. Then a round clock with 1:10 in it that runs quicker when more hands come. It grows. A cheer, dust, somebody leans on it and a bit falls off.
1. **`works.js`** is the only thing that builds: buildings, upgrades, big things, pipes. `add({ref,name,x,z,yaw,f:[w,d],h,need,sec,fit,max,crew:'home'|'flow',look(stage,k),done()})`. At most six at once; a seventh waits as chalk. Material goes to the first site that needs that kind; hands to the first that has something to build with.
2. **Sources in this order:** the pile · grown trees and ripe things at home (`G.garden`) · nature within 60 m, never the last third of a kind, never within 8 m of Will · then it waits with a sprout asleep on the pegs, and USE says what and from where: "Ore. There is none near here. Dig for it, or send EMBER." (ours) Pocket only by USE: "Give 5 logs".
   `flora.hitNode(node,dmg,{crew:1})` answers what fell and gives nothing to Will: one line in `flora.js`. A site that wants an ingot while no kiln stands says so.
3. **Five stages** by material and time: footings to .2, frame .4, walls .7, roof .95, finished. With 40 % of the material the first two stand and wait. Built from the pieces of `building(k,lv)` sorted by height, as `raise` does now. Look at all nine buildings at all five stages, small, in one sheet.
4. **Clock and small pictures:** one instanced quad mesh with one drawn atlas (digits, six icons), one draw call for all sites, over the site within 40 m, never behind the wall of another. No DOM, no box, no skip button. Seconds shown = left / speed.
5. **USE on a site:** "Give 5 logs" · "This one first" · "Take it back" (everything goes to the pile). On a building as today, plus what `G.water.offer` hands in.
6. **It never stalls:** the six ways of ROUND5 B2, and: no buddy, no SMASH: sprouts alone · everybody out: the one in the hay cart fells a small tree with his head · source blocked by a wall: the sum goes on. Throwing sprouts at a site still helps. The goal line "Throw a sprout at the COTTAGE" stays for the first cottage only.
7. **Time goes on** while you are away and after a load (`pass`): building at full time, fetching at the .3 that producing has today. An old half-built site (`con` and no `T`) counts as paid: it goes on with what it had left.
8. `takeDown` gives half back into the pile (rest into the pocket if it is full). A new level needs no change; `GIVES[4]` now says that the pile gets a roof and one USE there also empties every building.

**Hands over:** `G.works`, refs, `H.more`, the anchors. **Test `r7-sites`:** 200 random starts (0 to 30 buddies, 0 to 20 sprouts, 1 to 6 sites, reorder, save and load in the middle, an hour away): nothing with a source stalls; taken = built in + given back · the times of part 4 within 15 % · nothing paid twice, nothing free · first cottage ≤ 60 s in a new game with nobody helping · walled in on all sides · strips of pictures at both sizes · `r5-home site` rewritten to these times, `story` all three parts.
**Drop first:** the leaning gag · chalk for the seventh · "This one first". **Not to drop:** place first, the clock, the stages.
**Only if all is done and good:** moving a finished building (same rules as placing, keeps level, team, water). Otherwise say it is open.

## 3 THINGS
**You see:** your own yard from above, a goose in a raincoat hanging under your thumb. Down. Louie comes and pisses on it. A buddy sits on the seesaw and a sprout leaves the picture.
0. The DIET and `r7-full.mjs` (part 1). Then prove the drawing: 150 mixed things merged per 9 m cell with `Bag`/`Place` bands. **What it costs to put one down on this machine must be under 8 ms:** what you touch is loose (12 at most), cells are merged again when you press DONE.
1. **The forty** (`n` from decor.md; size, cost, triangles and joke are there too):
   ground 1 3 4 5 7 (single flat pieces 2 x 1 m, any angle, may overlap) · bushes 22 23 24 25 26 · seats 39 40 41 42 43 44 45 · signs 47 48 52 (48: ten ready words to choose from) · cloth 53 55 · statues 57 58 59 60 · light 64 66 67 69 · play 70 71 72 73 74 75 76 79 80 · 101.
   A def: `{n,k,name,fam,w,d,h,cost,tint,solid,sec,by,say,make(bag,lod,c),use:[{who,at,yaw,do,sec}]}`. `by` is for LEARN (part 5.6). PIPES, GARDEN and LEARN bring theirs with `G.yard.add(def)`.
2. **Placing (`yard-hands.js`, `ui-yard.js`): no new mode.** `G.mode` stays `build`, `player.frozen=true`, the camera by `player.shot({...,t:0})` each frame. The lead tried it: Will stands still, all others go on living, the camera obeys (m). `ghost` of the buildings is not running then.
   Keys, pad and touch as in decor.md 2.1 without groups and text: drag floats 56 px above the thumb, turn in 15° steps, colour, copy, put away, undo 20, done. Everything reachable with one thumb at 390x844 and 844x390, buttons 48 px or more. HUD buttons and goal hidden meanwhile.
3. **Rules (`yard-map.js`):** decor.md 2.2: cells of .5 m, never on a gate, door, USE spot, `PLACES`, avenue, soil, fire; solid things keep every one of those reachable for a body .9 m wide (flood fill when the ghost changes cell). Hedges never closer than 1.2 m to each other: no walls. A no is red and one short line, never a box.
4. **The limit:** weight = near triangles / 200, at least 1; **120 for the yard**, 40 in any circle of 10 m, the same on every machine. No number: Erin's wheelbarrow fills in the corner. Full: "Put something back first. The wheel's off." (ours) Beds, pipes and water things count too.
5. **After DONE:** small things are carried in as parcels, 1 to 2 s each, 25 s for a whole evening; over 50 petals it becomes a site. Not looked at: simply there. Moving, turning, colours, putting away: free, for ever.
6. **Used (`yard-use.js`):** `offer(a)` for crew bodies in their free hours, Louie once per thing (`G.town.louie.go`), one sprout first who falls off it, Will by USE (sit, bounce, kick, hit). Six uses at once on a phone. Moving parts instanced, two calls for all. Out of sight nothing runs. People say one thing about a new one, once, over the head.
7. **For the phone (`yard-post.js`):** `shop()` -> `[{n,name,say,cost,size,pic(size),known,have}]` · `order([{n,c,count}],{by})` -> `{ok,why,eta}`: petals at once, material from pocket then pile, if it is short nothing is taken and `why` says what · it comes after 60 to 120 s of play (saved in `due`), also after a load. With `G.van&&G.van.deliver` that brings it, else three sprouts through the south gate. Parcels lie there, USE "Open it" puts you above the yard with it in hand. Not opened: in the shed next morning.
   Until the phone has a signal Pip's `stall()` sells six small ones: 58 59 67 69 75 25, one a day on the counter.

**Hands over:** `G.yard`, `add(def)`. **Test `r7-things`:** 1,000 random placings, then all gates, doors, USE spots, `PLACES` reached · put, move, away, undo 20, save, load: the same yard · old saves: every building valid and unmoved, a building can be placed over soft things only · order: paid once, arrives once, also with a load in between · finger script at both sizes: open, eight things, copy 3, undo 5, away 2, done, under 60 s · full yard in `r7-full` · a picture of every thing in use.
**Drop first:** 44 55 69 75 60 · colours beyond four · copy. **Not to drop:** free placing, Louie, somebody using each thing.

## 4 PIPES
**You see:** Marcus and Derek come in at the east gate, pipe on the shoulder (or with the van, if `G.van` says it is a good day). A buddy opens the trench in four seconds. Two legs in orange stick out of the ground. A lump runs down the pipe past everybody's feet. It arrives. Something was put on backwards.
1. **THE PUMP** (yard thing 27: 10 wood, 4 stone, 2 ingots, 60 s) by the well, or by any water of your own; free ground beside the well at (-12.4,-25.8) (m); keep off (-13.3,-29.2), a DUNKLUMP sleeps there (`home-odd.js`). Marcus shows it when the cottage stands and both are met. One pump. All water starts there.
2. **ONE PIPE between two things you pick.** `offer(ref)`: "Call Flow Pros" on a building without water; else on the pump "Lay a pipe", then tap the other end (list on a pad). It starts at the nearest thing that has water. 1 ingot for each 8 m, 40 m at most. Way found by a grid round what is solid, under paths. A site in the queue with `crew:'flow'`.
   Take the middle one away and the one behind hangs itself on to the one before, free. Nothing with water ever loses it except by your own hand.
3. **Calling.** Talk to Marcus ("I've got a job."), USE the building, later `G.water.call(ref)` from the phone. He answers as FLOW PROS, asks what it is, quotes far too much, takes the ingots. 8:00 to 17:00 they are there within a minute, else 9:30 next morning. Borrow both with `G.life.claim(id,'pipes')`; if a tale, a favor or a fight has them, wait; after one game day the sum finishes it and you find a wrench. Nobody there to see it: it is simply done, 40 s.
4. **Always goes wrong first, costs nothing.** Eight ways, never the same twice running: backwards · Marcus's sock in it · it comes up in his chair · a sprout is in the pipe · it was the hot one · Derek's hat arrives first · Louie found the joint · it works and nobody knows why. Then `G.cheers.go('pipe')` if LEARN is there.
5. **Where, what you see, and the plain gain:**

| | from | you see | gain |
|---|---|---|---|
| plots | level 2 | an arm goes round; DEW sprouts have the day off and stand in it | ×1.25 |
| greenhouse | always | mist on the glass | ×1.25, and it grows at night |
| Erin's stand and kitchen | always | a tap that squeaks | meals count 1.35 instead of 1.25 |
| cottage | always | steam, and the flush is heard in the whole yard | one heart after the first sleep of a day. `has('b..')` tells the inside |
| barn | always | a trough, all in a row, one drinks and the row leaves | buddies at home learn a quarter quicker |
| sprout pen | always | a puddle, eleven sprouts in it | sprouts in the soil a quarter quicker |
| kiln | level 2 | a barrel: ingots go in with a scream | ×1.25 |
| sawmill | level 2 | the wheel really turns | ×1.25 |
| quarry | level 2 | the stone gets washed | ×1.25, and one ore in twelve stones: the only ore at home |
| hot tub 34 | an EMBER kind sits in it | steam, four heads | sit in it: everybody healed, as at the fire |
| shower 33 | | the gym goer at 9:00, towel, very loud | stamina and health full |
| sprinkler 28 | | every dog, Marcus in his socks | plants within 5 m grow a tenth quicker |
| fountain 32 | | a stone sprout pissing in a bowl | 2 petals in it each morning. Nobody asks |
| outhouse (new `n` 115, 6 wood 2 stone) | | OCCUPIED. The Ranger comes out, touches his hat | a queue of one, daily, and one petal left on the seat |

   Without water all of them stand and work as before, drier and a bit sad. PIPES builds the models 27 28 32 33 34 115 (`water-things.js`).
6. **The leak:** every third to fifth morning, one, at a joint nobody walks over: spray, puddle, ducks. Takes nothing. Gone by evening, or kick it: it stops, gurgles, and comes out beside Marcus. "Who did this plumbing? A J did this plumbing." and "...It's been running since Tuesday." exist; "THAT IS NOT UP TO CODE. NONE OF THIS IS." is Derek's.
7. **Two jobs at somebody's house,** as favors with the kit of `asks.js`: `ask-drain` (the baker's sink: what is in the pipe is a pie) and `ask-teapot` (the lamplighter's bath runs into the street and up a lamp post). You hold the thing, throw a DEW, Derek says one word. No new names, nothing to win.

**No** nets, pressure, electricity, breakdowns, and **no lazy river**: that favor exists already (`ask-lazy.js`), leave it alone. **Test `r7-pipes`:** 300 random links and removals: water only goes by your hand · every building without water makes what it made · called at each hour, during a tale, a favor, a fight, asleep, away · never two leaks, never a message · a full job watched, strips at both sizes · `r5-asks`.
**Drop first:** `ask-teapot` · fountain · half of the eight ways. **Not to drop:** calling them, the legs, the lump of water, plots, cottage and outhouse.

## 5 GARDEN
**You see:** 8:00, six sprouts in a row, Erin shows it once. One raises its hand. It wanted to show her the hand. By noon there is a line of baskets.
1. **Things that grow** (`garden-things.js`, `G.yard.add`): 9 shade tree, 10 fruit tree, 11 blossom tree, 13 berry bush, 14 reeds, 15 petal bed, 16 long bed, 18 sunflowers, 19 parsley pot, 21 greenhouse (180 s, a site). Costs in decor.md.

| | first | again | gives (into the pile) | at most |
|---|---|---|---|---|
| shade tree · fruit tree | 10 min | 7 min | 3 wood · 2 wood, or left alone 4 berries a day | 24 trees |
| bush · reeds | 3 min | 4 · 5 min | 3 berries · 2 fiber | 30 |
| petal beds · blossom tree | 1 day | each dawn | 2 or 4 · 2 petals | 40 petals a day |
| greenhouse | when it stands | | 40 berries and 3 petals a day, half of it at night with water | 1 |

   All of it × growers (part 4). A tree is felled only when a site wants wood or the pile has room for it. Home trees are `flora` nodes (`F.addNode`, `F.takeNode`): felled, a stump, a sprout puts a seed in, sits on it, waits, looks. It never dies, dries out or complains.
2. **DEW and LEAF grow, with or without her.** DEW buddies walk the beds and spray, LEAF plant and pick, both on one bed is the best and looks it. ERIN decides which bed is next: her two blocks (7.5 to 11.5, 14 to 17) go to the six newest beds and plots, she points, praises, wipes her forehead; three sprouts behind her copy everything. They have no foreheads. Where she was: ×1.1 until tomorrow.
3. **HER FILE** (`staff.js`, `ui-staff.js`) takes the place of the work board page, nothing new to open. On top who works where (tap: choose a buddy, send sprouts, collect, upgrade: `choose()` of the old page), below everybody else with the one line `G.home.what` and her remark, sorted by what they do. A thick tab MARCUS. Nothing to manage.
4. **"HR is me."** (hers) A new buddy that comes home (`joined{to:'box'}`, at the next `arriving`): after it has met Will she walks up, looks it up and down, writes, one line over her head: "It is in the file." (hers) or one of ours, by type and by body, at least 30, three samples: "Species: rock. References: a rock. Hired." · "Do you bite? ...Is that a no or a demonstration?" · "Dental is a carrot." One a day; five at once are filed as one stack. Away at supper or asleep: next morning.
   Complaints: now and then somebody stands at her stand with one (a buddy, a sprout, Derek; never a child), she writes it into Marcus's folder. It does not close any more.
5. She never calls anybody but Will babe, honey, love. Marcus is Marcus. She fires nobody. All new lines in `staff-lines.js`, marked ours, crude and short.

**Hands over:** `G.garden.gain`, ripe things for SITES, `G.staff.rows()` for the phone. **Test `r7-garden`:** a day watched = a day in `pass` within 5 % · with 0, 1, 5 growers and with Erin asleep it still grows · 24 trees: way free, none on a path, `flora` calls unchanged · every one of the 56 kinds gets a line and its place in the file · greeting never in a fight, tale, favor, scene · `next-days`.
**Drop first:** 18 19 11 · the complaints queue. **Not to drop:** trees and reeds (fiber!), the file, the greeting.

## 6 LEARN
**You see:** Marcus lights a pile of stones. It works. He is more surprised than you. A pencil scratches, a small drawing flies into the BUILD button. **SEE ONE.** You put it down, he stands beside it: **SEND ONE.**
1. **`G.learn`:** a key is known or it is not in the list. No question marks, no "12 of 40". At most one shadow: what somebody near you could teach today. Two a day by people. Never missable: each has a deed AND a later fallback that is simply true.

| | learned from | or at the latest |
|---|---|---|
| COTTAGE | Erin, story step `home` | |
| CROP PLOT, KILN | step `plot`; Marcus's line there is the lesson | |
| QUARRY | a PEBBLIT lit: it digs a hole in the yard and is proud | first Sigil |
| SAWMILL | FERNFANG lit, or anybody with SMASH: bites a log in two | home level 2 |
| BARN | four buddies: they lie stacked on your doorstep | home level 2 |
| BENCH | the first ingot | home level 2 |
| PEN | the sprout lover counts them, runs out of fingers | home level 3 or first Sigil |
| STATUE | the Elder | home level 3 |
| pump, pipe | Marcus and Derek, both met, cottage up | the first plot of level 2 |
| tub · shower · fountain · outhouse | Marcus's cold tub favor · the gym goer · first Sigil · the Ranger, once you have knocked | five pipes laid |
| greenhouse | Erin, second Sigil, or `give('y21','patch')` from the computer | third Sigil |
| trees, long bed · bush, petal bed · reeds | Erin after the first crop · known · a GLIDE kind lit | home level 2 |
| the forty | `by` in `yard-list.js`, from the column "learned from" in decor.md. Known: 1 5 22 39 48 57 73. Pip's: what lies on his counter that day | 55: PYTHORN lit · 70: day 2 with sprouts · 79: Bottie's second visit |

   Nothing the story or a home level asks for may be unknown when it is asked. The computer calls `give(key,'patch')`; patch notes themselves are built elsewhere.
2. **Old saves:** no `know` and (a building stands or the story is past `plot`): all nine, everything they own, the known ones, and every key whose deed or fallback is already true, silently, in one go. A deed is read from the save, never from "did you watch it".
3. **Lessons:** 3 to 6 s in the world, no scene, no camera, you may walk off and it counts. One row per lesson in `learn-list.js`: who, where, pose, thing, one line. People by `claim`, buddies by `tasks`. A drawing for each: from the model itself, drawn in pencil lines, one canvas.
4. **CELEBRATORY DABS (`cheers.js`, `dab-kit.js`):** after big moments the grown-ups who are there gather within 8 m of you for 6 to 9 s. You keep the stick. USE once and Will takes his turn. No reward, no counter. Marcus "SEE ONE!", the next one "SEND ONE!" Poses `dab torch cough laugh` exist, smoke is `createSmoke` of `life-tales.js`.

| moment | where | who | what is different | cloud |
|---|---|---|---|---|
| first cottage | | the party that exists | not touched | |
| barn, greenhouse, a level 3, a pipe job | at its corner | whoever built it | Marcus leans on it, a bit falls off, he dabs harder | 1 |
| home level | the Lantern's steps | Erin, Marcus, one more | Erin: not one cough. Everybody looks. "What." (ours) | 2 |
| STONESQUIRE · PYTHORN · BLOOMBOAR · AURICORN | at the next homecoming, south gate | Marcus and Will, Derek, Erin, all | square · nine metres long · flowers fall out, Erin sneezes · gold, and the Elder: "One. ...One MORE." (ours) | 2 2 3 3 |
| a big one lit (`calmed{wild}` with `wild.big`) | there, in the field | Marcus steps out from behind a tree | the big one breathes in the rest and has to sit down | 2 |
| the dome down | where it stood | Marcus, Derek, Erin, the lamplighter | nobody speaks. The cloud has its shape for a moment. "...Bigger than the dome, bro." (ours) | 5 |

   **One a game day at most.** Owed ones are kept (`cheer.owe`), the biggest wins, the rest is let go. Never in a fight, tale, favor, scene, meeting, Guardian's event, never the morning of a patch (ask `G.patches&&G.patches.day`).
   **NEVER with children there:** PIP, RUBY, SCOUT, or MAMA with Ruby, within 40 m: high fives, and looks over the shoulder. King Bibi and Bottie never. Sav holds up water: "Hydrate." Sprouts, buddies, dogs get none, ever.
5. **Marcus's living room, outdoors:** couch 82, rig 83, rug 84 (`sesh-things.js`), learned after the cottage party. Couch and rig within 5 m: on odd evenings Marcus and Derek sit there, clouds, giggling a bit too long, Louie judges. If a child comes in, a tea towel goes over the rig. Will may sit (USE), get up at any time.

**Test `r7-learn`:** from a new game and the five old saves every key can be reached · the story played through never asks for something unknown (`story`) · a list check that no cheer has a child within 40 m, 60 random days · Will can walk in every frame of a cheer · never two a day.
**Drop first:** 5 · the pencil drawing (use the photo) · AURICORN's extra. **Not to drop:** the short list, old saves know what they built, no children.

---

# 6. FOR THE OTHERS, outside this tree
| who | may call | gets |
|---|---|---|
| the phone, LANTERN BAY | `G.yard.shop()`, `order()`, event `parcel` | listings, delivery |
| the phone, TODAY · PEOPLE | `G.works.today()` · `G.staff.rows()`, `G.water.job` | what goes up, who does what |
| the phone, calls and transfer | `G.water.call(ref)` · `G.party.swap` as it is; the place at home is kept and taken again by itself | |
| the computer | `G.learn.give(key,'patch')`, `G.learn.knows` · wants from it: `G.patches.day` | |
| the inside of cottage and barn | `G.water.has(ref)`, `G.home.placeOf(uid)`, `G.works.add` for things that take time | |
| the van | we ask `G.van&&G.van.good`, `G.van.deliver(list)->Promise`, `G.van.bring(['MARCUS','DEREK'],x,z)->Promise`; without it they walk | |

Files that other trees very likely touch as well, so merge them by hand: `core/story.js`, `ui/ui-menu.js` (`build`, `work`), `home/town.js` (`stall`), `home/life-days.js`, `home/town-talk.js`, `home/life-lines.js`, `home/asks-list.js`.

# 7. EVERYBODY
- Lab name = your job. `L.step(n)` is n/30 s. Commands under a minute. Scratch in `/tmp/claude-0/s/931446763364/scratchpad/home/<job>/`. The machine was at load 22 today: one browser, close it.
- **Look** at strips (six frames of one action) at 390x844 and 844x390 and do it again if it is dull. The test for this whole page: stand still for a minute at 10:00 and at 16:00. Is it fun to watch?
- Never block Will, a gate, a door. Nothing decays, nobody is hungry, no "come back", no streak, no list that grows by itself.
- Owner's lines word for word; new ones `/* ours */`. No known game's names, looks or music. No promise stones, no soul lamp, no lantern shapes for decoration.
- Report: what you ran, what you only looked at, what you did not check, numbers of `r7-full` before and after, hooks you still need by file and line.

# 8. OPEN, for the coordinator or the owner
1. The full home is over 350k sideways today (part 1). If the diet does not reach 325k, THINGS starts with weight 80, not 120.
2. Petals become easy in the middle game: 218 berries a day sell for about 290. Fine for decorating; if the phone's shop wants dear things, price them in fiber, ore and ingots.
3. Outhouse is `n` 115 because decor.md has no number for it. Numbers 116 and up are free.
4. SCOUT is treated as a child until the owner says otherwise.
5. Two plumbing favors in town are ours; the baker and the lamplighter only do what they are known for.
6. Not measured: any of this on a real phone.

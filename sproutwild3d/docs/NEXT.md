# Next level: the plan for round two

Sproutwild 3D already has the hard parts: an honest throw, four tempers, fair fights, BOND, a home and a readable valley. What it lacks is payoff. Things happen and nobody is told, rewards lead nowhere, and the best moments last one frame. This round has six visible leaps and makes the parts feed each other.

THE LEAPS
1. The last sprout: one held breath, then a burst seen across the meadow.
2. BOND is a transformation, and a grown buddy bonds better than a small one.
3. Getting behind a buddy matters, and every kind is caught out in its own way.
4. Light a Guardian and its whole land answers, for good.
5. Something to look for over the next hill: light trails only the right buddy can follow, stones that point, and sometimes a gathering.
6. Everyone has a voice and a face, and friends meet you at the gate.

THE LOOP
Watch a buddy, learn its note, choose the approach, light it, bring it home, grow close, bond, reach new ground, watch something new. Nothing expires. No quota is above 3, except the eight-buddy gathering, which is optional.

HOW TEN AGENTS SHARE ONE TREE
- Every file has one owner. src/core, src/main.js, the existing tests and all docs stay with the coordinator, whose jobs are in the depends fields, marked COORDINATOR.
- Every call into another package is guarded and falls back to today's behaviour, so any package can land first or last.
- A new file is imported only by a file of the same package, so no build waits on anybody.
- Each package adds its own test, tests/next-<name>.mjs. When all have landed, the coordinator runs story (early, mid, late), bosses and extras.

NEW SHARED EVENTS
- note {sp,k,n}, noteDone {sp,key,text,star,left}, pageDone {sp}
- shone {wild,pts,state,behind,left}
- learned {buddy,move,out,quiet}, closer {buddy,step}, ringGift {n,name,text}
- trail {id,bond}, stone {id}, gathering {on,sp,x,z}
- calmed also carries pos and yaw. levelup also carries from and quiet.

MERGE CHECKS
- battle-boss.js had uncommitted edits when this was planned. Settle those before the fight agent starts.
- Order if time runs short: 1, 2, 7 and 6 first, then 3, 9 and 10, then 5, 8 and 4.
- Only a person can judge frame rate and heat, how it sounds, and touch ticks. Will has to try those on his iPhone.

QUESTIONS FOR WILL (nothing here is changed until he answers)
- BLOOMBOAR and AURICORN are Guardians, but they also roam wild in the Gloom and on the Peak. Does "one of a kind" mean they should stop roaming?
- Should the two starters you did not pick come back one day?
- Is it all right that his opening lines are split up and played later? No words change.

## 1. Wild: the approach

**Files (nobody else edits these):** `src/play/wild.js`, `src/play/wild-sense.js`, `src/play/wild-quirks.js (new)`, `src/play/wild-bait.js (new)`, `tests/next-wild.mjs (new)`

**New for the player:** Getting behind a buddy lights it faster. You can throw a berry to lure one. Each kind has its own funny way of being caught out. Bond with a buddy and its own kind trusts you. Buddies in a lit Guardian's land are gentler.

Make sneaking a game with a second skill, and make 12 species feel like 12. Read docs/CONTRACT.md first. Guard every call into other systems.

1. LIGHT THAT REWARDS THE APPROACH. Today unseen is a flat x2.5. New rule: STATE, highest one only, never stacked: unaware 2.5, asleep 3, eating 3. Times ANGLE 1.4 when o.from (where the throw started) is more than SIDE (1.9 rad) off its nose. Without o.from there is no angle bonus. A quiet hit from behind adds .2 awareness, any other quiet hit .36, a hit while eating .24 with no .95 ceiling. Show one fx.number word per hit (ASLEEP, EATING, BEHIND), a second gold ring for BEHIND, sound 'behind'. Emit 'shone'. Expose lightFor and throwsLeft, built on the same code as the hit. throwsLeft walks the hits one by one, because awareness climbs.

2. THROWN BERRY. placeBait(pos,{one:true}) calls only the nearest unaware buddy within 14 m. It stands between you and the food with its back to where the berry came from, and eats for 7 s. placeBait() with no arguments keeps working as now.

3. QUIRKS. Each ordinary species gets one habit while unaware and one reaction when it spots you, about 1 to 2 s, readable at 20 m, then its normal temper. PEBBLIT digs; curls up like a rock 2 s, then bolts. VOLTHARE thumps; hares within 10 m bolt too. MELONKIN ducks and plays melon; stand still 3 s and it peeks. DRIZZLET hop-spins; bounces over to look. CINDERCAP puffs; sneezes sparks. FERNFANG sniffs; a growl brings one other. MAGMOSS naps; turns its back on you. LANTERNWISP raises its lamp and drifts after a sneaker. CLOVERIMP drops 1 or 2 petals and flees. ZIPWIG buzzes one circle round you, then warns. TIDEBUD closes and takes no light for 2 s, clearly shut. BOULDERHOUND lies like a boulder until 6 m. Use clips that exist (dig, thump, duck, hopspin, puff, sniff, dim, raise, buzz); try 'curl' and 'peek' and fall back if play returns 0. BLOOMBOAR and AURICORN get no quirks. Watching a habit unseen for 3 s counts note 'quirk'.

4. KIN. While you are bonded, wild ones of the same family (through EVO) never flee, warn or fight; the nearest trots after you at 3 m. Step out within 6 m and it stays unaware 2.5 s, once per buddy.

5. LIT LAND. Where the region's Sigil is won, wild buddies spawn with .35 light (.2 in the Gloom) and never fall below it, timid ones run half as far, and fierce ones warn 2.4 s.

6. FIRST BUDDY. On 'quest' {id:'first'} stage one level 1 CINDERCAP by the tall grass nearest the Meadow post, back to the road. Nothing else spawns within 35 m until it is calmed. Spooked, it settles 15 m away; it is never lost.

7. Far buddies animate at least 12 times a second whatever the frame rate. A fierce warning uses the species voice, not the Guardian roar.

Move bait code to wild-bait.js and quirks to wild-quirks.js.

**Done when**

- Script: light gained equals lightFor for front, side and behind in each of roam, asleep and eating, with a scratch copy of the numbers in the test.
- throwsLeft equals the real number of stage 0 sprouts needed, unaware, open and angry.
- Three unseen level-one sprouts always finish the staged CINDERCAP; its quiet zone stays empty until then; it survives a load during the step.
- A berry thrown between two buddies brings only the nearer one, which ends within 40 degrees of facing away from Will.
- For all 12 species: force unaware, then spotted. The habit and reaction play, the state still ends in its normal temper, and two screenshots are saved per species.
- Bonded as PEBBLIT, a wild PEBBLIT does not flee for 10 s; a FERNFANG still warns.
- A level 2 to 5 Meadow buddy needs 5 plain sprouts or fewer from the front.
- tests/extras.mjs still passes, including the pack of three and the bait check.

**Shared parts**

PROVIDES
- G.wild.lightFor(w,{type,stage=0,from=G.player.pos}) -> points
- G.wild.throwsLeft(w,{type,stage=0}) -> whole number, or Infinity when light slides off (factor .25 or less)
- G.wild.placeBait(pos,{one:true})
- G.wild.first -> the staged buddy or null
- G.wild.quiet -> array of {x,z,r}; no ordinary spawn inside any of them, others may push and remove entries
- G.wild.spawn(...,{gather:{x,z,r}}) -> when idle the buddy trots round that ring and hops in step with the others
- G.wild.note(sp,k,n) also emits 'note' {sp,k,n}. Keys: seen calmed unseen behind asleep fed watched quirk kin night open perfect
- event 'shone' {wild,pts,state:'unseen'|'asleep'|'eating'|'plain'|'shrug',behind,left}
- 'calmed' gains pos (cloned) and yaw

NEEDS (all guarded)
- G.joins.start(w,{unseen,first}) and G.joins.step(w,dt)->true when done, from package 2. calm() and calmStep() call them when present; join(w) stays here. On the finishing hit leave the model at its previous darkness, because package 2 drives setDark from there. join() no longer calls G.ui.reveal: the queue in ui.js already does that after 'joined'.
- shine is passed o.from by package 2.
- G.battle.lightFactor(w) from package 6 (1 if missing). battle.js wraps G.wild.shine, so do not apply the factor twice.
- G.notes.knows(sp) from package 8: true means it notices you at x.67, and one time in three it waves instead of fleeing.
- G.audio.voice(sp,mood,{pos}) from package 9, else today's sounds.
- Clips 'curl' and 'peek' from package 3.

COORDINATOR, src/core/story.js, step 'first': pos uses G.wild.first when set, else nearest as now.

## 2. The throw and the last sprout

**Files (nobody else edits these):** `src/play/sprouts.js`, `src/play/player-aim.js`, `src/play/sprouts-join.js (new)`, `src/actors/chars.js`, `src/actors/chars-rig.js`, `src/actors/chars-geo.js`, `src/actors/chars-people.js`, `src/actors/chars-dog.js`, `src/actors/creatures-sprout.js`, `src/world/fx.js`, `src/world/fx-parts.js`, `src/world/fx-ground.js`, `tests/next-throw.mjs (new)`

**New for the player:** Will holds the sprout back and really throws it. The last sprout makes the world hold its breath, then a tall burst of light. You can throw berries. Your sprouts walk beside you where you can see them.

These are the two gestures the player makes hundreds of times. Make both land. Read docs/CONTRACT.md first.

1. WILL REALLY THROWS. Today the sprout leaves 0.2 to 0.3 s before his arm swings, and while aiming he stands with idle arms. Add model.setAim(k,yaw,pitch) to the human rig: sprout held back over the shoulder in his real hand, free arm pointing along the arc, chest turned, feet planted or shuffling. It layers over idle, walk and sneak. Release whips the arm from that pose. A quick tap starts the clip at the top of the swing. The sprout must leave within about 60 ms, on the swing. The held sprout wriggles in his hand and tucks into a ball on release. A.origin feeds both the preview and the throw, so both must read the same value.

2. BLOCKED ARC. If a hill, wall or solid prop cuts the arc, the dots end there and turn dull red before release. Test down off a ledge, under 2 m, and past a trunk.

3. THE LAST SPROUT (sprouts-join.js, G.joins). The world does not stop: the player walks, aims and throws throughout.
- 0 to .4 s: the buddy freezes mid-pose, wide-eyed; the sprout hugs it low and glows gold; sound 'breath'.
- .4 s: sound 'burst', a white-gold flash at the buddy, G.fx.column about 12 m high, visible from 60 m. The colour sweeps from fully dark to clear in about .6 s.
- .9 s: its own voice, the happy hop, one small hop toward Will.
- Then it turns to light and streams to wherever Will is now.
Repeats finish by 1.7 s, first of a kind by 3 s. If Will has run off, it still pays out. Three joins at once must not flood the screen: share the flash, cap particles.

4. SPROUTS SHOW PROGRESS. Under 40% light a sprout is bounced off high with a dark puff when an angry foe shrugs light off. Past 75% it clings low, half a second longer, and pulses gold. Never a percentage.

5. BERRY ON THE WHEEL. After the first buddy is calmed, cycling past the last sprout kind reaches a berry while you carry one. Keep type as 0 to 5 and use a separate flag, because many files index TYPES by it. THROW then costs 1 berry, flies the same arc, and calls G.wild.placeBait(landing,{one:true}). Never pick it for the player when sprouts run out.

6. FRIENDS IN THE PICTURE. Followers now trail behind Will, under the bottom edge. Fan them out to both sides, 1 to 2.2 m out and at most .6 m behind, folding into file on bridges and narrow ground.

7. Small jobs for others: G.fx.column and G.fx.swirl, and a short 'nod' for people.

**Done when**

- For 20 throws at mixed range and height, predicted and real landing differ by less than .3 m.
- The sprout leaves within 3 frames at 30 steps a second of a tap, while the arm is swinging forward.
- Shots of the aiming stance from the side and behind, standing, walking and sneaking.
- Measured from last hit to 'calmed': repeats 1.7 s or less, first of a kind 3 s or less. G.playing stays true and Will moves the whole time.
- Shots at 0.2, 0.5, 1.0 and 1.6 s, and the column seen from 60 m.
- In 8 walking directions at 844x390 and 390x844, at least 80% of followers are inside the picture and clear of the bottom 6%.
- Cycling with 0 berries skips the berry. G.sprouts.type is never outside 0 to 5.
- No sprout is ever lost: count before and after 200 random throws.
- tests/story.mjs early and tests/extras.mjs still pass.

**Shared parts**

PROVIDES
- G.joins = {start(w,{unseen,first}), step(w,dt)->bool}. Create it in createSprouts. step returns true once, when the buddy has streamed away; package 1 then calls its own join(w).
- shine called as G.wild.shine(w,amount,{unseen,type,sprout,from:s.from})
- G.sprouts.berry (bool). Event 'sproutType' becomes {type,berry}.
- G.fx.column(pos,{color,h=12,t=.7}); G.fx.swirl(obj3d,{color,r,h,t}) -> {stop}, a ribbon that spirals up round something
- G.player.model.setAim(k,yaw,pitch); model.play('nod')

NEEDS (all guarded)
- Package 1 calling G.joins from calm(). Until it does, test by calling G.joins.start and step yourself on a spawned buddy.
- G.battle.lightFactor(w), package 6.
- G.player.nudge(k), package 3: a tiny forward camera kick on release.
- Clip 'hush', package 3. Without it, freeze by passing the model a near-zero dt.
- G.audio.voice(sp,'join',{pos}) and sounds 'breath', 'burst', 'bounce', package 9. Play them by name; unknown names are harmless.
- The berry pip on the sprout button is drawn by package 7.
- Do not edit wild.js, sprouts-garden.js or player.js. In sprouts.js keep the garden calls as they are; package 6 owns sprouts-garden.js.

## 3. BOND: become it, and grow into it

**Files (nobody else edits these):** `src/play/player-bond.js`, `src/play/player-bond-grown.js (new)`, `src/play/player.js`, `src/play/player-camera.js`, `src/actors/creatures.js`, `src/actors/creatures-anim.js`, `src/actors/creatures-build.js`, `src/actors/creatures-geo.js`, `src/actors/creatures-mat.js`, `src/actors/creatures-species.js`, `src/actors/creatures-grown.js`, `tests/next-bond.mjs (new)`

**New for the player:** BOND is now a real change: light leaps into Will and the buddy steps out of it. A grown buddy can do more when you bond with it. A very close buddy will jump in to save you once per rest.

Becoming the buddy is the idea reviewers of the reference game praise most, and ours happens in one frame: Will is deleted and a full-size buddy appears. Read docs/CONTRACT.md first.

1. TRANSFORMATION, within .45 s. The walking buddy becomes a streak of its own light that leaps into Will (G.fx.beam from the actor's position). Both glow, one ribbon spirals up (G.fx.swirl), Will shrinks into the light and the buddy grows out of it (0.2, 1.12, 1.0) and lands on its happy hop. The camera eases to the new body with no cut. The stick, moves and dodge work from the first frame, so you can bond at a full run. P.bonded, the 'bond' event and P.bondModel are set on that first frame, because battle, HUD and story read them. Stepping out reverses it in .3 s: the light splits and Will lands in a short skid. In the last 5 s of the bond the buddy's light flickers.
Script the hard cases: in the air, in water, while being hit, at a cliff, bond pressed twice. Warm the lead's shaders so the first BOND does not hitch.

2. ONE POSE PER ABILITY. Seven short start clips named b_dash (low crouch), b_smash (rear up), b_dig (plunge), b_swim (dive tuck), b_glide (wings out), b_climb (grab), b_glow (swell). Also add for others: curl (hold), peek, hush (hold, wide eyes), lean (hold, leaning into a hand). No species changes its looks. Volthare and the four Guardian species stay exactly as they are.

3. GROWN BUDDIES BOND BETTER. Today 13 of 14 grown forms bond the same as the small one. Grown means the id is a value in EVO; the four Guardian species never count.
- DASH: the charge also bursts thorns and brambles and turns twice as sharply.
- SMASH: ends in a ring that breaks everything breakable within 5 m.
- GLIDE: seven flaps instead of four.
- SWIM: a leap out of the water, about 6 m up.
- DIG: underground, a pulse grows stronger near buried or hidden things within 20 m.
- GLOW: SHINE also lays a little light on wild buddies within 12 m, never enough to finish one.
- CLIMB: two leaps, and it can rest on a cliff.
Put the table and code in player-bond-grown.js. Prove nobody can get into the Gloom or Bottie's arena early.

4. CLOSENESS. Read buddy.close (0 to 3, saved on the buddy by package 5). Step 1: bond lasts 60 s, not 45. Step 2: refills in 25 s, not 40. Step 3, STANDS BY YOU: once per rest, outside Guardian and Bottie fights, a blow that would drop Will bonds you instead.

5. CAMERA HELPERS. nudge, a clear-view finder, and walking framing low enough that Will's feet and his followers stay in the picture, upright and sideways.

**Done when**

- Stick input moves the body on the first frame of BOND. P.bonded, P.bondModel and the 'bond' event are set in the same frame.
- Shots at 0, .1, .2, .3 and .45 s in and out, standing and at a full run.
- No error and no lost body in 40 random bond and unbond calls in air, water, fights and at the bond's end.
- Each ability as small and grown form: distance, height, flaps or things broken compared in a table; every grown one is measurably better.
- From 24 tries round the dome and round Bottie's arena, no GLIDE, SWIM or CLIMB form gets in early.
- STANDS BY YOU fires once per rest and never while G.battle.guardian is set.
- P.view returns a spot with no trunk, wall or hill between it and the target in 20 places, or null.
- Draw calls during the change rise by no more than 6. tests/bosses.mjs and tests/extras.mjs still pass.

**Shared parts**

PROVIDES
- P.bondModel, set on the first frame. battle.js reads it, else it uses the last model made.
- G.player.nudge(k=1): about 1.5 degrees of view, back in .2 s
- G.player.view(target,{d,up}) -> {pos,look} or null: tries 8 angles against ground, trunks and boxes, ready for P.shot
- G.player.bondStep(sp) -> {n,d} for a grown form, else null: a short name and one plain line
- creature clips curl, peek, hush, lean, b_*

NEEDS (all guarded)
- G.fx.swirl, package 2. Fallback G.fx.ring.
- b.close, package 5. Missing means 0.
- G.finds.marks, package 4, for the DIG pulse, plus G.world.secrets as now.
- G.sprouts.hitGate(gate,{type,stage}) and gateNear(pos,r) keep their present form (package 6 owns sprouts-garden.js).
- battle-buddy.js already hides the walking buddy while bonded and battle.js places it on 'unbond'. Do not change either.

## 4. Over the next hill

**Files (nobody else edits these):** `src/world/terrain.js`, `src/world/finds.js (new)`, `src/world/finds-trails.js (new)`, `src/world/finds-gather.js (new)`, `src/home/town-louie.js`, `tests/next-finds.mjs (new)`

**New for the player:** Trails of light that only the right buddy can follow. The old stone rings now show you what is hidden nearby (you never asked for those rings, so say so if you want them gone). Some mornings one kind of buddy gathers in one place.

Give the open valley reasons to look up and go. Three things, all found by eye first and marked only afterwards. Read docs/CONTRACT.md first. terrain.js creates G.finds and calls its update from G.world.update.

1. LIGHT TRAILS, the main job. Seven to nine lines of eight floating lights, each made for one bond ability. Anyone can see them, pale, with the ability's sign turning at the start. Bonded with a buddy that has it, the trail wakes. Touch the lights in order, 10 to 18 s in all. Each rings the next note of a rising scale; the last one bursts. Reward, once: a flower-stage sprout of that buddy's kind (into the soil at home if the squad is full) and 15 petals. No clock on screen; stop for 6 s and the lights drift back to the start.
- DASH: across the Meadow over two banks. SWIM: along and under the pond. CLIMB: up a rock face to a view. These three must be near the Meadow, one for each starter.
- GLIDE: off a ledge on Zephyr Peak. SMASH: through a row of rocks. DIG: lights that bob under the soil. GLOW: lights only a glowing buddy can see, in the Gloom.
Snap to real ground by script. Prove every light is reachable by a small form, not only a grown one, and never inside anything solid. One instanced mesh for all lights.

2. PROMISE STONES THAT POINT. The hidden stone rings already pay 10 petals and then do nothing. Now, when you step on one, up to three thin beams rise from things you have not found within about 170 m: gold for one of Louie's caches, the sprout kind's colour for a patch (dimmer if covered), white for the next stone. The camera turns to look for up to 3 s; moving skips it. Beams last until you reach them or sleep. At night an unfound stone glows enough to be seen from about 120 m. Beams must read through the Hollow's and the Gloom's haze and stay thinner than the story marker.

3. A GATHERING. On about one in-game morning in two, and always the first morning after the first Guardian, one ordinary kind meets at an open spot in a region you have visited. A slow wheel of petals turns 15 m up in its colour. Four at a time, eight in all, circling together; as one is calmed another walks in from the edge. One is two levels higher. When the eighth is calmed the petals fall and the last ones hop. It stays until you sleep or two in-game days pass. Missing it costs nothing. Never BLOOMBOAR, AURICORN, STONESQUIRE or PYTHORN, never near roads, homes or arenas, and never past 16 wild buddies in all.

Save under G.save.d.finds. New games start clean; old saves load.

**Done when**

- A scripted runner in the small form finishes every trail inside one 45 s bond. Every light is at least .5 m clear of solids and matched to its ability.
- A reward pays once, also after save and load.
- At each stone: 1 to 3 beams while anything is left, none pointing at something already found.
- Totals per region equal what is really placed.
- A gathering forced in each region has at most 4 alive and 8 in all, on open ground, and survives save and load. The wild list never passes 16.
- Night shots of an unfound stone at 40, 80 and 120 m. Day shots of a gathering at 200, 80 and 15 m. One shot of each trail's start.
- At most 5 extra draw calls and 6k triangles at the worst spot.
- Existing promise stones, Louie's caches and GLOW's reveal still work.

**Shared parts**

PROVIDES, on G.finds
- marks -> array of {x,y,z,kind:'cache'|'patch'|'stone'|'trail'|'gather',color,sp?}: only what the player has been shown
- tally(regionId) -> {stones:[got,all],caches:[got,all],patches:[got,all],trails:[got,all]}
- near(pos,r) -> nearest unfound thing {x,y,z,kind} or null (for the buddy that notices, package 5)
- firstTrail() -> {pos,bond} of the unfinished trail for the lead's ability nearest the Meadow, or null
- gathering -> {sp,x,z,left} or null
- events 'trail' {id,bond}, 'stone' {id}, 'gathering' {on,sp,x,z}. Finishing a trail sets G.save.d.flags.trail=1.

NEEDS (all guarded)
- G.town.louie.caches, now yours. G.sprouts.gates lists every patch with pos, type, n, taken, region and gate; it is read only.
- G.wild.quiet and the spawn option gather, package 1. Without them, spawn normally in a ring.
- G.sprouts.add(type,pos,2), or G.sprouts.garden.plant(type,280) when full.
- G.fx.column (package 2), else a mesh of your own.
- Sounds 'trail' (with o.rate for the note), 'trail_end', 'stone', 'gather', package 9.
- Compass ticks are drawn by package 7, map dots and tallies by package 8.

COORDINATOR, src/core/story.js, step 'bond': pos returns G.finds.firstTrail().pos when there is one. The text is 'BOND and follow the light' until you are bonded, then as now. done() is also true when flags.trail is set, and the 14 s wait becomes 40 s while a first trail exists.

## 5. Friends, near and at home

**Files (nobody else edits these):** `src/play/battle-buddy.js`, `src/play/battle-buddy-stroke.js (new)`, `src/home/home.js`, `src/home/home-crew.js`, `src/home/home-lantern.js`, `src/home/home-kit.js`, `src/home/home-models.js`, `tests/next-friends.mjs (new)`

**New for the player:** You can stroke your buddy and find its favourite spot. Hearts now make a buddy closer to you. New friends run out to the gate to meet you. The Lantern's rings give the three gifts from your 2D game. Buddies at home slowly learn. (In 2D, hearts bought building plans; here they do this instead.)

From the fourth friend on, most of the collection vanishes into a box, and gratitude hearts come from eight places and buy nothing. Make buddies feel close, in the field and at home. Read docs/CONTRACT.md first.

1. STROKE. Stand still beside your lead for 1 s with nothing else to use, and USE says 'Stroke NAME'. It must lose to every other prompt and never appear in a fight. The camera eases in low. Dragging (G.input.look) moves a small round hand mark over the buddy; four zones: head, chin, back, tail. One is that species' favourite. A rising 'purr' means warmer, a lower one means not there. Find it and it does its happy spin; remember it in save.d.fav[sp]=zone. Pushing the stick leaves at once. No meter, no daily reward.

2. HEARTS BECOME CLOSENESS. While stroking, or petting at home, USE gives hearts if you have enough: steps cost 2, 5 and 9. Hearts fly from Will to the buddy. Save buddy.close 0 to 3 and emit 'closer'. Package 3 gives the steps their effect.

3. IT NOTICES FIRST. While you walk, the lead stops half a second, ears up, and looks at the nearest thing you have not found (G.finds.near within 45 m) or a wild buddy past 20 m. At most every 25 s, never in a fight. BOND, moves and whistle act on the same frame.

4. IN THE PICTURE. The lead walks level with Will on his left, not behind him under the screen edge.

5. SOMETHING IS CHANGING. A buddy that can grow shows it: level 14, a few motes in its colour at night; level 15, a soft glow and looking at its own feet. Never a Guardian species; they never grow.

6. HOME TO MEET YOU. Remember friends sent home while you explore. Next time Will comes through the south gate or travels home, up to five run to meet him, each with its own hop, and the first gives a heart. One slip: 'New at home: PEBBLIT, DRIZZLET and 2 more.' Use the same crew actors, moved to the gate, never extra models. Never during a story scene, never blocking the gate.

7. THE LANTERN'S RINGS GIVE WILL'S GIFTS from the 2D game: 10 calmed GREEN HANDS (+1 from every building's collect, today berries only), 20 WARM LIGHT (party heals a little after each win), 30 BIG HEART (12% harder). Each ring: 3 hearts, banner THE LANTERN GROWS A RING with the gift. Pay once, also for old saves already past a ring.

8. HOME TEACHES. While you play, a working buddy gains about 60 xp per in-game day, a resting one a third, up to two levels below your strongest walker. The Buddy Barn doubles it. Nothing while the game is closed. When you come home, those who learned hop once in one wave, with one slip.

9. FORTUNE finally has a use: a worker with that skill adds +1 per collect. A home buddy ready to grow glows; using it offers GROW there.

**Done when**

- The stroke prompt never shows while any other interact is in range or a fight is on. One shot per body plan, upright and sideways.
- 16 hearts raise one buddy through exactly three steps, saved and loaded. The stroke works with 0 hearts.
- A cache 30 m to the side turns the lead's head within 20 degrees of it. BOND pressed during a notice works that frame.
- Add four to the box while away, then teleport to the gate: they come within 6 m inside 5 s, the slip shows once, and not again on re-entry.
- Set shown to 9, 19 and 29 and calm one each: one banner, one gift, 3 hearts, and nothing twice after loading.
- A level 5 worker gains about a level in a day, stops at two below the best walker, doubles with a barn, and fires no level-up toast.
- Sunkeep fully built has no more triangles than today.
- STONESQUIRE, PYTHORN, BLOOMBOAR and AURICORN never show the growing signs.
- tests/story.mjs mid still passes.

**Shared parts**

PROVIDES
- buddy.close (0 to 3) and save.d.fav[sp]
- event 'closer' {buddy,step}; event 'ringGift' {n,name,text}
- G.home.gifts -> {green,warm,big} booleans. Package 6 reads big.
- G.home.giveHearts(buddy)->bool, for the BUDDIES page (package 8). G.home.heartCost(buddy)->2|5|9|0.

NEEDS (all guarded)
- G.player.view and P.shot for the stroke camera. Freeze Will with P.frozen and always free him, also on hurt, mode change or load.
- Clip 'lean', package 3. Fallback 'cuddle' or 'happy'.
- G.finds.near(pos,r), package 4.
- G.ui.slip({title,text,sp}), package 7, else G.ui.toast.
- G.audio.voice and sound 'purr' with o.rate, package 9.
- battle.js calls buddyFight, step, place, come, away, downed, whole and reset on your actor. Keep all of them.

COORDINATOR
- src/core/party.js: xp(b,n,{quiet=false}={}). 'levelup' carries {buddy,lv,from,quiet}. A quiet gain never emits 'canGrow'. The fields close and mv on a buddy are kept by swap and grow.
- src/core/data.js: barn text 'Buddies who live at home learn twice as fast.' Today it promises room that is never checked.

## 6. Fights you win on purpose

**Files (nobody else edits these):** `src/play/battle.js`, `src/play/battle-moves.js`, `src/play/battle-tele.js`, `src/play/battle-boss.js`, `src/play/battle-bottie.js`, `src/play/sprouts-garden.js`, `tests/next-fight.mjs (new)`

**New for the player:** Good moves, strong moves and perfect dodges now knock a foe OPEN, so you make the opening yourself. Sneak attacks surprise. Your buddy can burn brambles, clear thorns, break rocks and put out fires. After you light a Guardian you look out over its land.

A common foe goes OPEN on a timer, whatever you do, so types, STRONG moves and dodging lead nowhere but damage. Let the player earn the opening, and make the types matter outside fights too. Read docs/CONTRACT.md first. battle-boss.js may hold fresh edits: read it before you change it.

1. EARN THE OPENING. Each common foe has w.poise from 1 to 0. A plain hit takes .10, a GOOD one .20, a STRONG hold .30, a PERFECT dodge .40, an ATTACK DOWN cloud drains slowly. POOR hits take nothing. It refills slowly after 3 s untouched. At 0 it goes OPEN for 3 s, at any health, so a clever player can light a foe that is barely hurt; then poise is full again. Keep the old timer only as a slow fallback, about 12 s under half health, so a weak team is never stuck. Nearly beaten foes still sit down as now. Guardians and Bottie keep their own phases. Tune so a level-matched fight reaches its first opening in 8 to 15 s and ends inside a minute.

2. SURPRISE. If the first blow (a move or a bond charge) lands on a buddy that had not noticed you, it stumbles, starts at a third of its poise and cannot attack for 2 s. Show SURPRISE! once.

3. TELL THE TRUTH. Expose the light factor your shine wrapper uses, pack share included, so the aiming counter and the sprouts can show it. Count notes 'perfect' (against w.sp) and 'open' (light given while OPEN).

4. YOUR BUDDY'S KIND OPENS THE LAND. Thorns, brambles, cracked rock and wild fire answer to buddy moves as well as sprouts: EMBER burns brambles, DEW puts out fire, LEAF parts thorns, PEB breaks rock. With no foe near, a move picks a gate within 7 m ahead first, then trees and rocks. The wrong kind gives the hint once, now naming both: 'Old dry brambles. An EMBER sprout or buddy could burn these.' A bonded buddy's moves do the same. Do not move entries in PATCH: saved ids depend on their order. Leave the castle gate alone.

5. GUARDIANS. Their hints are eight words or fewer and shown in one place; today the toast covers the bar, so set the text on w.hint and drop the toast. When one is lit, after its own moment the camera rises and turns for about 3 s to look out over its land, so the player sees the wave of light run. Any button skips it. The four Guardians stay one of a kind, and nothing about their look or rules changes.

6. BIG HEART. When G.home.gifts.big is true, buddies hit 12% harder. Re-run the bosses.

7. Buddies step out of danger a little more often (evade .4 to .5), so fighting as Will is a fair choice.

**Done when**

- Bot fights over 20 seeds with GOOD, plain, POOR, and perfect dodges: a table of time to first OPEN. GOOD and dodging are clearly faster; POOR falls back to the timer.
- A level-matched fight ends inside 60 s in at least 18 of 20.
- A surprised foe does not attack for 2 s. The same move on an aware foe gives no surprise.
- lightFactor(w)*lightFor-style points equals the light really gained in angry, soft, open and down, alone and in a pack of three.
- For each of the four gates and each move type: opens, or hints once. No cooldown is lost to a gate behind the player.
- Opened gates stay open after save and load; old saves load the same patches.
- No Guardian hint is over eight words, and only one text shows at a time.
- The look over the land gives control back in every case, including a skip on the first frame.
- tests/bosses.mjs 0 to 4 FAIR wins at today's rate, with and without BIG HEART. tests/extras.mjs passes.

**Shared parts**

PROVIDES
- G.battle.lightFactor(w) -> the number the shine wrapper multiplies by (1 if not in a fight)
- w.poise 0..1, w.stagger (seconds left open), w.staggerMax, for the bar in package 7
- G.battle.threats entries keep x, z, side, by and t, for the edge arrow in package 7
- G.battle.guardian.hint -> short text
- event 'surprise' {wild}. 'perfect' now carries {wild}.
- 'guardianLit' {g,sp,sigil} is unchanged and fires as the light bursts. Package 10 starts its 5 s wave on it, so begin the rising shot within .5 s of it.
- hitGate(g,{type,stage}) and gateNear(pos,r) keep their form; sprouts.js and player-bond.js call them.

NEEDS (all guarded)
- G.wild.note(sp,k), exists today.
- G.home.gifts, package 5.
- P.bondModel from the first frame of 'bond', package 3. Keep the lastMade fallback.
- battle-buddy.js belongs to package 5. Do not edit it.

## 7. One thing at a time on screen

**Files (nobody else edits these):** `src/ui/ui-hud.js`, `src/ui/ui-hud-slips.js (new)`, `src/ui/ui-css.js`, `src/play/input.js`, `src/play/input-tick.js (new)`, `tests/next-screen.mjs (new)`

**New for the player:** One clear goal marker. Small cards when you finish a note or a buddy learns a move. PERFECT! finally shows. A red arrow warns of attacks from behind. The sprout counter is right even in a fight.

The screen says the same thing twice and stays silent about the things that matter. Quiet the first, celebrate the second. Phone first: 844x390 and 390x844. Read docs/CONTRACT.md first and look at docs/look.png.

QUIET
1. The goal is marked once: the diamond when its place is in view, the edge arrow when not. The distance pill shows for 4 s when the goal changes, when the compass is tapped, or after 15 s of walking away. The compass keeps its small tick.
2. In a fight only fight messages show. Pickups, notes, levels and place names wait, then come one by one: at most three waiting, pickups merged.
3. Guardian hint: G.battle.guardian.hint in one place, with THROW pulsing. No toast over the bar.
4. The four move buttons must not cover the ground round the player in a Guardian fight on touch.

LOUD
5. SLIPS: one small paper card at the screen edge, 2 to 3 s, one at a time, 6 s apart, never in a fight. Kinds: a finished note (buddy's face, words, a green stamp with a thump, gold for the starred one), a new move, news from home.
6. LEVEL UP in the world: a ring in its colour and LEVEL 7 over the buddy that walks with you; one shared slip for the others. Nothing when quiet.
7. NEW MOVE: name, kind, one line, what it replaces; that button shines until first used.
8. PERFECT! shows big for under a second; the animation exists and is not connected. SURPRISE! likewise.
9. The foe's tag gets one thin bar for w.poise; when OPEN it turns gold and counts down, THROW pulses, and the words are THROW NOW.
10. The aiming counter uses G.wild.throwsLeft, so it is true in fights. Infinity shows a small dark shield instead of a number.
11. An attack starting outside the picture shows a red arrow at that edge, within 15 degrees.
12. The sprout button gets a berry pip when G.sprouts.berry can be chosen. The compass shows G.finds.marks as small ticks and a gathering as that buddy's face within 250 m.
13. A hit flashes the edge it came from; a join gives a warm bloom.
14. If the player has not thrown or sneaked 10 s after a goal needs it, pulse that button. Never a text box.

TOUCH
15. TICKS: iPhone Safari has no vibration call. A real tap on a label tied to a hidden switch gives one light tick. Try it on THROW, DODGE, BOND and the moves, with set.ticks (default on). It must fail silently and must not break 'hold THROW and slide to aim'; if it steals pointer capture there, leave THROW out. Buttons squash on touch-down and spring back.
16. Lifting and re-touching mid-aim, or holding the stick through BOND, a scene or a throw, must keep the stick alive.

You own ui-css.js alone. Other packages style their own elements.

**Done when**

- At any moment at most one goal marker plus the compass tick shows, tested at 16 headings.
- During a scripted fight with pickups, a level and a region change, no non-fight message appears. Afterwards they come one at a time, 6 s apart for slips.
- For open, soft, angry and unaware targets the counter equals the sprouts really needed.
- The red arrow points within 15 degrees of the attacker in 8 directions, sideways and upright.
- In both phone sizes no two controls overlap in walk, fight, bonded, aiming, build and Guardian states. Shots of each.
- Every button still presses, holds, drags and releases as before, checked with synthetic touch events, ticks on and off.
- The stick keeps moving Will through BOND, a throw and a re-touch.
- DOM writes per idle frame do not rise. No page errors with every other package's API missing.
- The report says plainly that ticks are untested until Will tries them.

**Shared parts**

PROVIDES
- G.ui.slip({kind:'note'|'move'|'news',title,text,sp,gold,t}). The HUD sets it on G.ui itself, because G.ui exists before createHud runs.
- G.ui.pulse(action,seconds) for a thumb button
- reads settings set.ticks and set.cards (cards off means no note slips); package 8 draws the switches

NEEDS (all guarded)
- 'noteDone' {sp,key,text,star,left} and 'pageDone' {sp}, package 8
- G.wild.throwsLeft and G.wild.first, package 1. Fallback is today's count.
- w.poise, w.stagger, w.staggerMax, G.battle.guardian.hint, 'surprise', G.battle.threats, package 6
- G.sprouts.berry, package 2
- G.finds.marks and G.finds.gathering, package 4
- 'closer' and 'ringGift', package 5. The banner for a ring comes from package 5; do not repeat it.
- Sounds 'stamp' and 'slip', package 9
- ui-art.js and its icon() belong to package 8: use icons that exist, or draw a small inline svg here.

COORDINATOR, src/core/party.js: emit 'learned' {buddy,move,out,quiet} for every move between from+1 and lv, where out is the move it pushes out, or null. If this has not landed, work it out here from 'levelup' and the species' learn list.

## 8. The keeper's book

**Files (nobody else edits these):** `src/ui/ui-notes.js (new)`, `src/ui/ui-menu.js`, `src/ui/ui-map.js`, `src/ui/ui-art.js`, `tests/next-book.mjs (new)`

**New for the player:** Every buddy's page has its own six notes with small rewards, and a finished page means that kind knows you. The guide can now be finished. You choose which four moves a buddy keeps. There is a cool, battery-friendly picture setting. Please read the note wording: it should sound like you.

The field guide has the same six lines for almost every buddy, pays nothing, and can never be finished. Turn it into the thing that makes you look at a buddy twice. Read docs/CONTRACT.md first.

1. NOTES THAT DIFFER (ui-notes.js, exposed as G.notes). Each wild species has six notes with different verbs. First always 'See one'. Then five that suit it, chosen from what the game counts: calm one, calm one that never saw you, light it from behind, light one asleep, feed one, watch one sleep, watch its habit, walk among them as one of their kind, PERFECT dodge one, light one while it is OPEN, find one at night. One is starred: that kind's own habit, such as 'Watched a MELONKIN play melon'. Nothing needs more than 3 of anything. Things done before you read the page count. Every note must be finishable by wandering, and by the species it is given to: a timid buddy never fights, so do not ask for a dodge from it. Short plain words, for a child to read aloud.

2. PAY. 4 petals a note, 10 for the starred one. Finish all six and the page turns gold: that kind KNOWS YOU, and wild ones notice you more slowly and sometimes wave. Say so on the page in one line. Notes belong to the family, so growing a buddy loses nothing. Pay once, also after loading. Old saves: seen, calmed, unseen, fed and watched carry over and pay out quietly, in one sum.

3. A GUIDE YOU CAN FINISH. Six of the 32 pages have no way in today. Lighting a Guardian fills its page: picture, line, Sigil stamp, and notes from its own fight. The two starters you did not choose, and what they grow into, are shown but not counted in the total. The total is worked out from what can really be met, never typed in.

4. The guide opens on the page closest to finished. On each page, where and when it lives fills in once you have seen it.

5. BUDDIES PAGE. Three small hearts for closeness, with GIVE HEARTS when it can be done; its favourite spot once found; the grown form's bond step; at level 13 to 15 'Something is changing. Level 16.' Tap a move to choose which four it keeps.

6. MAP. Dots for what the stones have shown. One quiet line per visited region: stones 1 of 2, caches 2 of 4, patches 3 of 5, trails 0 of 1, and a small sprout mark when all are done. A region whose Guardian is lit is tinted in its Sigil's colour. GOALS shows 'next ring in 2' beside the calmed count.

7. SETTINGS. SMOOTH 60 or COOL 30; TOUCH TICKS; NOTE CARDS; PLAY IN SILENT MODE, off by default and shown only where the phone supports it. On the title, after the first tap on an iPhone, one small line once: 'No sound? Turn on PLAY IN SILENT MODE', with the switch beside it.

Everything must work by thumb, keys and pad, upright and sideways. Style your own new elements inline; ui-css.js belongs to package 7.

**Done when**

- Fire every verb once by script for every wild species: exactly one 'noteDone' each, petals paid once, nothing again after save and load.
- For every species, each of its six notes has a way to happen, checked against its temper, regions and hours.
- An old-format save loads, keeps its counts and pays once.
- The guide total equals the number of ids with a real way in, worked out in the test from WILDS, EVO, GUARDIANS and the chosen starter.
- The four chosen moves are saved, used in a fight, and survive growing. A buddy with no choice keeps today's last four.
- Region tallies match G.finds.tally. With G.finds missing the map looks as it does today.
- COOL 30 sets G.q.fps to 30 and is remembered. The silent switch does not show, and nothing errors, where the browser lacks it.
- Shots of the guide, a page half done and gold, BUDDIES, map and settings at 844x390 and 390x844.

**Shared parts**

PROVIDES
- G.notes = {list(sp)->[{key,text,n,need,star,done}], knows(sp)->bool, next(sp)->text|null, left(sp)}
- events 'noteDone' {sp,key,text,star,left} and 'pageDone' {sp}
- settings on G.save.d.set: fps, ticks, cards, silent. Sets G.q.fps (60 or 30) at start and on change.
- an icon for a berry pip and one for each trail kind, in ui-art.js

NEEDS (all guarded)
- event 'note' {sp,k,n} and save.d.notes[sp][k], package 1. Keys: seen calmed unseen behind asleep fed watched quirk kin night open perfect.
- G.finds.marks and tally(region), package 4
- buddy.close, save.d.fav, G.home.giveHearts, G.home.heartCost, package 5
- G.player.bondStep(sp), package 3
- G.audio.canSilent and G.audio.setSilent(bool), package 9
- 'guardianLit' for the Guardian pages. Keep the lit state in the book's own data; do not write save.d.caught, because the reveal queue reads it.

COORDINATOR
- src/core/party.js: moves(b) uses b.mv when it is set, dropping ids the buddy does not know and filling up from the last four; known(b) lists every move learned so far; setMoves(b,ids).
- src/main.js: in frame(), if G.q.fps is 30 and less than 28 ms have passed since the last drawn frame, ask for the next frame and return before dt is measured.

## 9. Voices, faces and first meetings

**Files (nobody else edits these):** `src/world/audio.js`, `src/world/audio-sfx.js`, `src/world/audio-dsp.js`, `src/world/audio-band.js`, `src/world/audio-tunes.js`, `src/world/audio-voices.js (new)`, `src/ui/ui.js`, `src/ui/ui-talk.js`, `src/ui/ui-grow.js`, `src/home/town.js`, `src/home/town-talk.js`, `src/home/town-models.js`, `tests/next-voices.mjs (new)`

**New for the player:** Every buddy has its own call, so you can hear who is near. People move, look at you and show how they feel when they talk. New friends are met where they stand in the valley. You can wait at a post for dusk or night. The game can play sound with the iPhone's ring switch off, if you choose. Your opening lines are the same, but spread out so you play sooner.

No buddy has a voice, a small Fernfang warns you with a Guardian's roar, and whoever is speaking in a story scene stands still, although every person already has eight expressions nobody uses. Read docs/CONTRACT.md first. Do not add or change a single story line.

1. VOICES (audio-voices.js). A small table gives each species its own two or three note call: base pitch, rhythm, texture. Big ones low and slow, sprites quick and high, LANTERNWISP airy, BOULDERHOUND gravelly, PYTHORN a hiss with a hum. Grown forms keep the tune, deeper. Moods: idle, ask ('hm?' when it notices), angry, join (the bright full version), happy, sleep. Dark buddies sound muffled and a third lower, so the join is the first time you hear them clear.
Audio itself schedules the quiet idle calls: each wild buddy within 30 m every 8 to 20 s, placed in the world, at most two at once, none in talk or fights. You should hear what is behind the hill. The Guardian roar belongs to Guardians and Bottie only. Build one sound a frame, as the warm-up does now, so loading is no slower.

2. NAMED SOUNDS for other packages, short and in one family: breath (a held rising note), burst, bounce, behind (two notes), purr, trail (one soft bell, pitch by o.rate), trail_end, stone, gather, stamp, slip. Music and beds dip for .4 s under breath.

3. PLAYING ON A SILENCED IPHONE. If navigator.audioSession exists, setSilent(true) sets its type to 'playback' inside a tap; false puts it back. Off by default, because it may stop the player's own music. Never an error where it is missing.

4. PEOPLE ACT WHEN THEY SPEAK. While a line types, the speaker turns to Will, plays talk, and stops when the line ends. Face from a small default: a question looks surprised or thoughtful, an exclamation bright, Bottie cross; allow an optional face tag. Will looks at the speaker and nods at the end. The camera frames both from the side with faces above the text box, upright and sideways. Portraits follow the same face, cached.

5. MET IN THE VALLEY. The first time a species joins, no more flat picture on stripes: the camera glides low to the place where it stood, the real valley dimmed behind it, the live buddy does its happy move and its own habit and looks up at Will. Name, level, kind and its BOND line sit low on the screen. Tap to go on after half a second; no cut. It waits for a quiet moment, as the queue in ui.js already does. If no clear view exists, use today's card. Starters keep their own path. The striped rays stay for GROW.

6. WAIT FOR THE HOUR. At a Lantern post add a choice: wait until morning, dusk or night. Free. Some buddies only come out at dusk or night, and today you must sit it out.

7. WHAT GREW lists the grown form's new bond step, tagged NEW.

**Done when**

- Every species has every mood. Rendered offline, all peak under 1, none is over 1.2 s, and no two species share pitch, rhythm and texture. Save the files so a person can listen.
- Counted over 5 scripted minutes with 16 buddies: never more than two idle calls at once, none during talk.
- A wild FERNFANG's warning never plays guardian_roar; Guardians and Bottie still do.
- Load time to G.ready does not rise by more than 5%.
- With G.ui.auto off, for every story step the speaker's clip is talk while typing and not after. One shot of each speaker, upright and sideways, face visible.
- First meetings in all nine regions: a clear shot or the old card, never inside a tree. Control returns to where Will stood.
- A calm in a pack of three shows no meeting until the fight is over; two first meetings in a row both show once.
- Waiting for an hour sets it, moves the day on properly, and gives no extra daily heart.
- No audioSession, no error. tests/story.mjs early, mid and late pass.

**Shared parts**

PROVIDES
- G.audio.voice(sp,mood,{pos,vol,dark}); mood idle|ask|angry|join|happy|sleep
- G.audio.canSilent (bool), G.audio.setSilent(bool). At start, apply G.save.d.set.silent on the first tap.
- the named sounds above through G.audio.play(name,{pos,vol,rate})
- G.ui.say(who,lines,{face}) with the third argument optional

NEEDS (all guarded)
- 'calmed' {wild,buddy,first,pos,yaw}, package 1. Until pos and yaw arrive, use wild.pos and wild.yaw. The wild model is already gone by then, so make your own at that spot and dispose of it after.
- G.player.view(target,{d,up}), package 3, else try a few angles yourself and use P.shot.
- G.player.bondStep(sp), package 3.
- model.play('nod'), package 2.
- 'levelup' may carry quiet:true: play no tune then.
- Keep Object.assign(ui,{...}) in ui.js from overwriting G.ui.slip and G.ui.pulse, which package 7 sets on G.ui.

COORDINATOR, src/core/story.js, THE FIRST FIVE MINUTES. Will's words stay the same; only when they play changes. Today 15 boxes come before the first sneak; aim for 8 or fewer.
- wake: the wide shot with only 'Three thousand years ago...', then Erin's "You're up!" line, then control.
- The other narration boxes ('Buddies did the heavy work...', Bottie, King Bibi, 'the light fell as seeds') play when the Great Lantern wakes, at the start of step starter.
- meadow: two of Erin's lines at the gate. 'Stay low in the tall grass...' plays when G.wild.first is within 25 m, the last one after it joins. Never during a fight.
- Skip-intro and loading must still work.

## 10. The land answers, and runs smoothly

**Files (nobody else edits these):** `src/world/sky.js`, `src/world/sky-look.js`, `src/world/sky-fog.js`, `src/world/sky-post.js`, `src/world/sky-dome.js`, `src/world/sky-glow.js`, `src/world/flora.js`, `src/world/flora-grass.js`, `src/world/flora-geo.js`, `src/world/flora-plan.js`, `src/world/terrain-ground.js`, `src/world/terrain-marks.js`, `src/world/terrain-paint.js`, `src/world/terrain-parts.js`, `src/world/terrain-water.js`, `src/world/terrain-space.js`, `src/world/terrain-dome.js`, `src/world/terrain-bridges.js`, `tests/next-land.mjs (new)`

**New for the player:** When you light a Guardian, a wave of colour runs over its whole land, and a tall light stays on its landmark so you can count your progress from home. Far hills look like layers of paper. The picture should stay steadier on your phone.

Four jobs that change how the whole game looks and runs. Read docs/CONTRACT.md first and look at docs/look.png. Take a contact sheet of nine regions at dawn, noon, dusk and night before you start.

1. A STEADY PICTURE, first. On phones main.js asks for shadows every other frame and sky.js switches that back off, so they redraw every frame. sky.js should own it. Replace the quality drop, which only acts above a 44 ms average and never recovers, with a small governor:
- Every 2 s count missed frames against the target (G.q.fps, 60 or 30). A flat, steady 33 ms means the phone's own Low Power Mode: do not lower anything for it.
- One step at a time: pixel scale (G.q.auto 1, .9, .8, .67), then grass reach, then shadow rate, then post effects.
- Climb back one step after 20 good seconds; never more than one change up a minute. Resize only on a calm frame, never in a fight or scene.
- Set resolveDepthBuffer to false on the main target; nobody reads that depth. Leave canvas antialiasing alone: the slow-phone path needs it.

2. THREE-COLOUR HAZE. Today everything fades to one fog colour, so the Wastes are one orange and the Gloom one violet. Give each region and hour a near, middle and far stop in the shared fog text. Wastes: rust, rose, pale gold. Gloom: deep violet, blue-grey, lilac. Shore: warm sand, sea green, white. Dusk and dawn warm the middle. One or two extra mixes a pixel, no more. Every material shares this text: check water, lava, brick, grass, sprouts, particles and the landmarks' own haze. Red danger shapes and dark buddies must keep their contrast.

3. LIGHT A GUARDIAN AND ITS LAND ANSWERS. On 'guardianLit' (not Bottie) a ring of the Sigil's colour runs out over the ground from the arena to the region's edge in about 5 s. Do it once in the shared fog text: centre, radius, strength. As it passes, grass tips flash and flowers puff petals. After that, for good and after loading: haze a little clearer and warmer in that region, small lights over tall grass at night, and one tall soft column of light in the Sigil's colour on that region's landmark: castle, crooked tree, mesa, Gloom ring. From the hill above Sunkeep you can count your progress on the skyline, day and night. A plain column of light, not a lantern. At most four draw calls. Meadow, Town, Shore, Peak and Sunkeep have no Guardian: leave them.

4. GRASS THAT LOOKS BRUSHED. Each tuft now faces a random way. Let clumps 1 to 2 m wide share facing, lean and a slight hue. Decide it when a tile is built: no more tufts, no slower tiles. Tint the feet of trees, rocks and bushes a little toward the ground colour so they look planted.

**Done when**

- Fed frame times of 16, 25, flat 33, noisy 38, 50, then good again: a log shows the right steps down, the right climb, and no change for flat 33.
- Shadow passes on phone settings are half the frames drawn.
- Contact sheets before and after, nine regions by four hours, at 480x300.
- Brightness difference between Will and the ground behind him is no lower than before in any region.
- Danger rings and dark buddies are as readable in the Wastes and the Gloom as before, side by side.
- Same camera above Sunkeep with 0, 2 and 4 Sigils, noon and night. The right lights are there after loading an old save.
- The wave crosses each of the four regions in 4 to 6 s with no error and no hitch over one frame.
- Triangles and draw calls at five fixed spots are within 2% of before, apart from the columns. Tile build time is no more than 5% slower.
- The report says frame rate and heat are unproven until Will plays ten minutes on his phone.

**Shared parts**

PROVIDES
- G.q.auto (pixel multiplier), G.sky.step (governor step, for a debug line)
- G.sky.litK(regionId) -> 0..1, how lit that land looks now

NEEDS (all guarded)
- 'guardianLit' {g:{x,z,region,c}} fires as the light bursts, as today. Package 6 lifts the camera to look out over the land at the same moment.
- Lit lands on load: G.DATA.GUARDIANS filtered by G.save.d.sigils.includes(g.sigil). The Gloom also has its own after-dome look, GLOOM2: add to it, do not replace it.
- G.fx.burst('petal') for flowers.
- G.q.fps from package 8. Missing means 60.
- Package 4 owns terrain.js. createMarks, createGround, createWater, createSpace and createDome keep their present signatures, including places and bridges.
- LAMP in terrain-paint.js cuts through haze; use it for the columns.

COORDINATOR, src/main.js
- G.draw: remove the two shadowMap lines for phones; sky.js owns the shadow rate.
- size(): setPixelRatio(dev?1:Math.min(devicePixelRatio,G.q.pixel*(G.q.auto||1))).
- The 30 frames a second skip described in package 8.

## Not doing

- **One huge dark buddy per region that shrinks as you light it**: The shrinking is a lovely idea. But a fixed, oversized, red-eyed version of a normal creature is the reference game's own signature, and it would make the four Guardians feel less special when Will asked to keep them one of a kind. Offer it to him later, not now.
- **The two starters you did not pick come back**: It is a story choice, so it is Will's. The guide's total simply stops counting them until he decides.
- **Grown forms leading wild groups**: It spoils the surprise of growing your own and changes where species live. That is Will's call.
- **Removing BLOOMBOAR and AURICORN from the wild lists**: 'One of a kind' may mean this, or may only mean they never grow. Ask him before changing who lives where.
- **Spending hearts to raise a buddy's level**: Closeness is a better use of hearts: it is about one buddy, it does not turn affection into a level shop, and home learning already lets friends catch up without grinding.
- **Guide pages that let a family grow at level 14**: It ties growing up to a checklist. Growing stays at level 16 for everybody.
- **Butterflies, moths and small birds that scatter**: Pretty and cheap, but Will did not ask for animals that are not buddies, and the look package is already full. Suggest it next round.
- **Weather that changes how buddies sense you, and snow tracks**: Hard to notice in play, and it touches the same senses as four bigger changes. Waiting for the hour at a post solves the real problem, which is meeting dusk and night buddies.
- **Your lead's temper gives a hidden bonus**: Four quiet numbers most players would never see. The buddy that notices things first is the visible version.
- **Full pack behaviour for every temper**: Volthare's thump and Fernfang's growl already show it where it can be read. The limit of two fighters stays.
- **Every fade to black becomes a glow**: Good polish, lowest impact of the plans, and it touches travel, fainting, sleep and washing ashore at once. Next round.
- **Fire that spreads between brambles**: Fun, but a new system with new ways to go wrong. Buddy moves opening gates gives most of the pleasure.
- **A last-chance throw after a buddy is beaten**: The game already does this better: a beaten buddy sits down and waits for light, and your own buddy holds back.
- **An iPhone rumble when you are hit or a buddy joins**: Not possible in Safari. Only the player's own tap can tick, so those moments get picture and sound.
- **Turning off the canvas antialiasing to save power**: The fact check found it would take the smoothing away from slow phones, which draw straight to it.

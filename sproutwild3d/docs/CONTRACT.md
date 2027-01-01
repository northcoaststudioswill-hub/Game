# Sproutwild 3D: design and contract

Will's 2D Sproutwild (`original-2d/`, reference only, do not edit) remade as a standalone 3D third-person open-world creature game.
Read `docs/RESEARCH.md` for why. Play loop: explore the valley -> sneak up or fight in real time -> throw SPROUTS to show wild buddies the
light -> they join -> BOND with one to travel or fight as it -> build Sunkeep -> light four GUARDIANS, King Bibi drops the dome, beat Bottie.

**Canon.** The valley was promised to sprouts and buddies 3000 years ago. BOTTIE (robot; "bzzt. CLANK.") nuked the Data Center, the Great
Lantern cracked, KING BIBI raised the IRON DOME over the Gloom, the buddies went dark and wild. Sprouts carry the light. You are WILL, the keeper.
ERIN warm guide, MARCUS "bro, I supervise" (Flow Pros), LOUIE the shiba ("Woof."), the ELDER, PIP, RANGER, KISS ("One question"), DEREK, MAMA.
Do not invent new named characters, species or story. Do not use anything from Pokemon or Aniimo. No other studio games' lore.

**Look.** Original, bright, storybook cel-shaded low poly: big soft shapes, saturated colour, warm light, painterly vertex colours, no image
files, no downloads. It must look *good*: silhouettes first, then colour, then detail. Screenshots are the test.

**Phone first.** Will plays on an iPhone, upright or sideways, by thumb. Budget for the whole frame on a phone: about 180 draw calls and 350k
triangles. Instance or merge everything repeated. Reuse vectors in update(); allocate nothing per frame. Never need two buttons at once.

## Files: edit ONLY the ones you own
One shared tree, ten agents at once. Never edit another's file, `src/main.js`, `src/core/*` or this one (message in your report if you need a
change). You may add files beside yours with your file's name as prefix. Do not run git. Test copies go through `tools/lab.mjs`
(read its header) with your own name; scripts and screenshots go in the scratchpad folder you are given. The machine has 4 cores for everybody: one browser
at a time, close it always, keep the window small (480x300 or 390x700), step the sim with `L.step` rather than waiting. Other systems may
be stubs or half done while you work: guard calls to them, and test yours alone by faking what you need.

## Units and frames
Metres, seconds, radians. +x east, +z south, y up. `yaw=0` faces +z; forward = (sin yaw, 0, cos yaw). Models face +z, feet at y=0.
Each file exports `createX(G)` returning the system; `update(dt)` runs every frame in every mode (return early if `!G.playing` when that is right).
`src/core/kit.js` has the drawing helpers (part, merge, mesh, MAT, GLOWMAT, rng, damp...). `src/core/data.js` has all data. `src/core/height.js` the land.

## G
`G.mode`: title | play | menu | talk | scene | build. `G.setMode`. `G.on/emit`. `G.save.d` (see save.js), `G.save.give/can/pay`. `G.party` (party.js),
`G.interact.add` (interact.js). `G.q` quality, `G.phone`. `G.HEIGHT`, `G.DATA`.

**Events**: newgame, loaded, saving(d), mode{from,to}, gain{k,n}, spend, joined{buddy,to}, lead(buddy), levelup{buddy,lv}, canGrow{buddy,to}, grown, healed,
hurt{n}, faint, interact, spotted{wild}, calmed{wild,unseen}, lostBuddy{wild} (a wild buddy was beaten to 0 hp and is gone), battleStart{foe}, battleEnd{won}, guardianStart{g},
guardianPhase{g,phase}, guardianLit{g}, bond{buddy}, unbond, region{id,first}, post{id}, built{k}, crafted{k}, slept, day, night, throw{type}, pluck{type}, harvest{k,n}, domeDown.

## Systems
- `G.world` heightAt(x,z), waterAt(x,z)->level|null, regionAt(x,z), normalAt, addCollider({x,z,r,top?})->remove, addBox({x,z,w,d,yaw,y0,y1})->remove, collide(pos,rad), groundAt(x,z,y) (terrain or a walkable top such as a bridge or stair), rayGround(origin,dir,max)->Vector3|null, climbable(x,z).
- `G.flora` nodes[{kind:'tree'|'rock'|'bush'|'reed'|'ore', pos, hp, alive}], hitNode(node,dmg,who), nearestNode(pos,kinds,r), inTallGrass(x,z), clearArea(x,z,r) (hide plants for a building), bend(pos,r) (grass parts around walkers).
- `G.sky` hour, day, isNight, setHour(h), sun, weather, setWeather, domeDown(), render() (post), mood(id|null).
- `G.fx` burst(kind,pos,{color,n,size}), ring(pos,{color,r,t}), beam(a,b,{color,t}), trail(obj3d,{color})->{stop}, telegraph({kind:'circle'|'cone'|'line',pos,yaw,r,w,t,color})->{cancel}, projectile({from,to|target,speed,color,kind,onHit}), number(pos,text,color), shake(k), flash(color,t), hitstop(t). Burst kinds: light, dark, dust, leaf, spark, water, fire, rock, heart, petal, puff, star.
- `G.audio` play(name,{pos,vol}), music(name|null), unlock(). All synthesised with WebAudio.
- `G.chars.make(id)` -> {root, height, hand, play(name)->seconds, setMove(speed,{sneak,swim,air}), lookAt(v|null), update(dt), dispose}. ids WILL ERIN MARCUS ELDER PIP RANGER KISS DEREK MAMA BIBI GUARD GVIR BOTTIE LOUIE. play: throw, wave, talk, cheer, hurt, dodge, pluck, build, sit, point, faint.
- `G.creatures.make(species,{dark:0..1,scale})` -> {root, height, radius, setMove(speed,{air,swim}), play(name)->seconds, setDark(k), flash(color), lookAt, update(dt), dispose}. play: attack, strong, hurt, notice, eat, sleep, happy, faint, roar, windup. `makeSprout(type)` -> {root,type,setMove,play(throw|cheer|carry|pluck),setStage(0..2),update,dispose}.
- `G.input` move{x,y} (-1..1), look{x,y} (radians this frame), held(k), pressed(k), released(k), eat(k), set(k,down) (for on-screen buttons), sim (tests set {x,y}), device keys|touch|pad. Actions: act throw(hold to aim) jump(also glide/swim up) run sneak dodge bond m1 m2 m3 m4 swap whistle lock type(next sprout kind) menu map.
- `G.player` pos, vel, yaw, camYaw, camPitch, hp, maxHp, stamina, sneaking, hidden (in tall grass and sneaking), noise 0..1, grounded, swimming, gliding, bonded (buddy|null), aim{active,origin,dir,target,point}, locked (wild|null), model, frozen, invuln, teleport, hurt(n,fromPos), heal, bond(), unbond(), shot({pos,look,t}) (camera for scenes; shot(null) gives it back).
- `G.sprouts` list, type, setType, cap(), counts(), add(type,pos), throwAt(point|wild|node), whistle(), garden soil plucking, items carried home.
- `G.wild` list of {id, sp, lv, pos, yaw, hp, maxHp, light 0..1, state: roam|eat|sleep|alert|flee|fight|calm, model, guardian:bool, awareness 0..1, stats}, spawn(sp,lv,x,z), nearest(pos,r,filter), hit(w,{dmg,from,type,by}), shine(w,amount,{unseen}) (adds light; at 1 it is calmed and joins), remove(w).
- `G.battle` active, foes, buddy (the 3D actor of your lead walking with you: {data, pos, yaw, model, hp}), useMove(slot,strong), cooldown(slot) 0..1, startGuardian(i), guardian, attack(attacker,move,target,strong), recall().
- `G.home` buildings, canBuild(k), startPlacing(k), craft(k), jobs, assign(uid,buildingIndex), sleep(), plots. `G.town` npcs{ID:{model,pos}}, lightPost(id), travel(id).
- `G.ui` toast(text,{icon}), say(who,[lines])->Promise, choice(question,[options])->Promise<index>, open(menu), close(), fade(to 0|1,seconds)->Promise, card({title,sub,art})->Promise, banner(title,sub), reveal(buddy)->Promise. `G.story` objective()->{text,pos}|null.

## Numbers everyone shares
Player: walk 3.4, run 6.6, sneak 1.8 m/s; 100 hp. A wild has `light` and `hp`. Light needed for level L: `6+L*0.9` points; a hit sprout gives 1 (its own kind of buddy: 2; unseen ×2.5; foe below half hp ×1.6).
Drop hp to 0 and the wild buddy is lost for good (emit lostBuddy; `save.d.lost++`), so soften, do not finish. Calmed: `save.d.shown++`, joins the party or box.
Damage: `((2*lv/5+2)*power*atk/def)/22+2`, times type effect, times .92..1.08; STRONG ×1.45 power and ×2 wind-up and cooldown. QUICK ×.8.
Guardian: shield 100 (only light breaks it), then hp to a third, then it kneels and light fills it. Losing puts you back at the last Lantern post with everything you had.

## Round two (see NEXT.md for the ten jobs and every shared name)

Done by the coordinator already: `G.party.known(b)`, `G.party.setMoves(b,ids)`, `moves(b)` honours `b.mv`; `G.party.xp(b,n,{quiet})`; events `levelup{buddy,lv,from,quiet}`
and `learned{buddy,move,out,quiet}`; `region{id,first}` really fires; the story's 'first' step follows `G.wild.first`, its 'bond' step (since the computer round) waits for `G.bond.over`: the taste, or nothing for a while; it no longer reads
`flags.trail`; `G.q.auto` and `G.q.fps` are read in main.js; shadows on phones belong to sky.js. Also new since round one: `G.interact.add({pri})`, `G.sprouts.bush`,
`G.sprouts.gateNear/hitGate`, `G.home.spotFor(k)`, `G.battle.shielded(w)`, `G.warm`. Waiting for Will, so do not touch: his opening lines, the starters that were not picked,
BLOOMBOAR and AURICORN in the wild lists.

Added while finishing round two:
- `G.ui.meeting`: true from a first join until its meeting has closed. The story and the notes wait for it. `src/ui/ui-tap.js` makes every button and talk box answer a second finger.
- `G.player.sight`: where a posed camera is looking, or null; `G.player.picture` `{pos,look,fov}` while `shot` has the camera. flora.js clears leaves, trunks and flowers for it.
- `hurt{n,from?:{x,z}}`. `G.finds.next`: the next trail light, or null. `G.home.welcoming`: friends are running to meet you.
- `waited{to,hour,day}`: waiting at a post changes the hour and nothing else.
- Saved keys: `save.d.joining` (buddies won whose light scene is not over), `save.d.owe` `{lv}` (XP still owed from a Guardian whose scene was cut off).
- `G.story.objective()` is null between two goals, during a join and during a first meeting.
- battle.js tasks: a `yield t` always waits its full time, so a blow never lands before its warning ends.


## Guardian events and the Iron Dome (design: GUARDIANS.md)

- `G.guardians` (guardian.js, updated after battle; a second call in one frame does nothing). `list` of 4 `{i,sp,g,lit,away,out,home,spot,mod,K}`, `get(sp)`,
  `today`: the sp with a day out still open, or null, `event`: `{sp,kind:'sign'|'arrive'|'day',t,score,max,hint,say,sayT,moves,c}` or null, `after`: the last word when an event is over
  `{text,t,c}` or null, `spot()`: where today's one is `{x,z,sp,c}` or null, `greet(sp)`, `startDay(sp)`, `stop(why)`, `force(sp,'sign'|'arrive'|'day'|'greet',{go})` for tests.
  Each Guardian is one module, `guardian-<name>.js`; what it may use is written at the top of guardian-kit.js.
- Saved in `save.d.guard`: `signs{sp:day}`, `today{sp,day,told,done,paid}` or null, `won{sp:n}`, `greeted{sp:day}`, `arrived{sp:1, or 0 if cut before two seconds: it comes again}`, and `day`, `last`, `miss`, `gifts{day,n}`.
  A save without it works. A day here turns at half past five in the morning.
- Events: `guardianDay{sp}` (a day out has been drawn), `guardianEvent{sp,kind,on,score,max,won}`, kind sign, arrive, day or greet (a greeting is sent once, with on true). There is no `guardianSign`.
  From the fights: `guardianLight{g}` (the last light), `guardianEnd{g,won}` (a fight cut off).
- `G.world.dome` (terrain-dome.js, all of it listed there). `standing`: it is up. `closed`: up with both gates shut. `gatesOpen`: up, and three Sigils or an older save open the gates.
  `inside(x,z)` ground under it, `inner(pos)` a body in it, `bars(x,z)`: under the shut dome while the player is not, so send nobody there, `gate(pos)` the nearest gate `{x,y,z,nx,nz}`,
  `way(pos,to)`: that gate if the wall is between them, else null, `keepOut(pos,vel,r,was)` pushes a body back to its own side (the player's, if `was` is left out),
  `cuts(x,y,z)`: this point of a flight is in the wall. Whatever moves by itself calls `keepOut` (or `hold`) after `collide`, which knows nothing of the dome.
  Event `gates{near}`. Saved in `save.d.world`: `dome`, `gates`, `told`, `gs`, `iron`.
- `G.ui.bannerOn`: a big name is up or still fading. The goal and the names of places wait while a sign runs; everything about the goal also waits during a day out.
- `G.ui.choice(question,options,{row})`: row puts the answers side by side when held sideways. An arrival ends with any new tap, key or pad button after its first 1.2 s, but never with THROW (battle-boss.js).

## The living valley (design: LIVING.md, ROUND5.md; the owner's rulings: LORE.md)

- `src/home/life.js` `G.life`: who is where and why. `seat(key)` who sits there, `send(id,path,o)`, `act(id,name)`, `claim/release(id,by)`. Days are tables in `life-days.js`, places in `life-paths.js`, words in `life-lines.js`.
- `src/home/life-voice.js` `G.voice`: words over heads. Never during a fight, a scene, a talk or a Guardian's event.
- `src/home/life-tales.js` `G.tales`: Will's five scenes from the 2D game, one at a time. `now` is the one running; everything else waits for it.
- `src/home/life-moments.js` `G.moments`: things that happen whether you look or not. `beam()` is Sav's. `sitFire(angle,x,z)` puts Will on a log, `stand()` gets him up, `seated`.
- `src/home/life-habits.js` one habit per person; `life-things.js` `G.things` what they use (the table, tools, food); `life-pack.js` `G.pack` Marcus's six dogs; `G.small` birds, frogs and squirrels.
- `src/home/life-ending.js`: the group photo. It seats whoever you have met, in three rows, big buddies behind and small ones in front. It replaced the wide arc of eight in LIVING.md B5.
- `src/home/bottie-visits.js` `G.visits`: Bottie dropping in. Never within 30 m of Corbin.
- Until the first light and during the BOND lesson, fierce wild buddies only growl. The two that bring the glitched BOND are marked `w.gang` (bond.js): they run after you and do attack, but not past Sunkeep's wall. The story waits for an ordinary fight to end before it talks.
- `src/core/species-grown.js` `GROW_AT` (12) is the level at which a buddy may grow. `src/core/save.js`: `text()` and `paste(t)` are the save as text.

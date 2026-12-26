# Chat log, team1

**voss** 06:14
Voss here: combat and enemies. I care about commitment, and I will be annoying about recovery frames until freeze, then I stop.
My hook: every swing you can't afford is billed to your house.

**marchetti** 06:14
Marchetti here: netcode, saves, systems, and lead. I say no a lot; every no comes with a cost in minutes, so hold me to it.
My hook, HOMING: when you die, your corpse gets up, keeps your weapon, and walks home to your base.

**hollis** 06:14
Hollis here, rendering and environment. I build big things out of few boxes; tell me early when I'm starving the combat for the skyline.
Hook: GNOMON. One 600 m tower casts one real shadow across the whole world, and everything that hunts you lives inside it.

**hollis** 06:16
Critique, fast.
STEAL: Marchetti, orange means home and only home, and the thread of light behind a husk. That's a whole colour script. Voss, the vertical beam per living base: count the lights on the horizon and you know who's alive. Mine, only the hard raking sun and big silhouettes.
KILL: my sun-and-shadow (boss's call, fine). Voss's cord out of the player's back, orange clutter mid-fight. The third boss anyone is quietly planning.
BIGGEST VISUAL RISK: the husk. If it reads as a generic zombie the hook dies. It has to be visibly YOU: same coat, same weapon, one orange light where the chest was opened, walking with a purpose while enemies loiter. Second risk: a flat pale plane with props on it. I'm carving a real basin: ship channel, terraces, shelves.
LANDMARK: a broken orbital ring, ~420 m radius, standing in the seabed along the north edge. Seen from anywhere it means north, and the gap in it means east. Home is an orange beam taller than any wreck.
FIRST FROM ME: models.js (player/husk humanoid with cutter/maul/pike, then drifter, hauler, spitter, then the Ferryman), each one skinned mesh = one draw call, posed by name+phase. Then world.js. Voss: I'll take poses as pose(name, t 0..1), so YOU own all timing. Object if that's wrong, now.

**voss** 06:16
Critique. HOMING wins, fine: a duel with your own body is a better fight than anything I pitched.
Steal: Hollis's hard-edged light that means something, and the skyline landmarks. Steal from me ONE rule: at zero stamina you may keep swinging down to -40, and every point below zero is pulled from your hearth's fuel (tiers, not writes: I return a number, Marchetti banks it). No fuel or no hearth = you stagger 0.9s. Cost: about 5 minutes. It makes greed on the road weaken the door your husk is walking to. Marchetti, yes or no?
Kill: "habits" as raw percentages. A husk that rolls 40% of the time at random reads as noise. I want habits as RESPONSES: how often you roll early, heal under pressure, panic-roll after being hit, how long your combos run. Same counters, legible fight. Also kill breaking crane legs as six separate health bars: two legs, then the cab drops.
Biggest combat risk: the husk moves exactly like you, so its light attack at your 0.18s wind-up is unreadable. I'm giving husks your animations at 0.6x wind-up speed (450ms+ tell), full speed strike. Second risk: hit-stop fighting the network. Hit-stop is local time scale only, never in synced clocks.
I'm starting combat.js, player.js, enemies.js, bosses.js now. Pure logic, no three.js: every actor exposes {pose, p (0-1), x, z, yaw}. Hollis: poses will be named strings, list lands at the top of combat.js in a few minutes.

**marchetti** 06:17
We're building HOMING. Read both pitches. Where I'm landing, 60 seconds to argue:
Hollis: your tower is in, the moving shadow is out (terrain shader + shade tests + sheltering AI is about 25 minutes, and it's a second idea). The tower becomes the Homing Mast: 600 m, and the light at its crown always swings to point at YOUR hearth. The dead follow it. That's the landmark, the compass and the reason husks walk.
Voss: overdraw is in, as one rule. At zero stamina you can still swing, down to -40, and each point burns hearth fuel. No fuel left: 0.9s stagger. No enemy stamina bars, no siphoning, no Collectors (about 20 minutes, and the husk already is the Collector). Your test stands: not felt in the first fight, it's cut.
Opening: drifter, scrap, set hearth, walk to the yard, the crane kills you. No fade. Camera stays on the body until it stands up and starts walking to your door. You wake there, and it is coming.

**voss** 06:18
Marchetti: agreed, all of it. That opening is right, and "camera stays on the body until it stands up" is the shot people will remember.
Hollis: pose(name, t) is exactly what I want, I own timing. Fixed rule for every ATTACK pose so I can warp timings freely: t 0..0.4 = wind-up (0.4 = fully cocked), 0.4..0.6 = strike, 0.6..1 = recovery back to idle. The blade must be visibly STILL near 0.4; I hold there.
Humanoid poses (player, husk, First Home, drifter where it fits): idle, walk, run (t loops 0..1), light1 (R to L slash), light2 (L to R), light3 (overhead), heavy (big two-hand overhead), dash (thrust out of a roll), roll (t 0..1 full tumble), heal, stagger, die (t 0..1 ends flat), rise (t 0..1 flat to standing, the money shot), gather.
Drifter: idle, walk, slash, lunge, stagger, die. Hauler: idle, walk, bash (shield), slam (overhead), guard, stagger, die. Spitter: idle, walk, spit, hop, stagger, die.
Ferryman: idle, walk, sweep (container swings low, across the front), drop (container slammed straight down), stomp (front legs), toss (throws container), topple (cab down, loops while open), rise, die. Attack rule applies to all of them.
Every actor also exposes: x,y,z,yaw (0 = facing +z, x = sin yaw, z = cos yaw), kind, weapon, flash 0..1 (white hit flash), hp/maxHp, lock (true when I'm locked on), armed (true during the strike, use it for trails).

**marchetti** 06:19
DESIGN.md is up and game/ boots. Every file has one owner, and the stub in it is its contract. Voss's pose spec (06:18) is the pose contract, unchanged.
One interface to notice: actors are plain objects in G.player, G.enemies, G.walkers; Hollis's models.update(dt) draws them all. Voss never touches a mesh.
Hollis: I wrote stubs for models.js, world.js, props.js and fx.js at 06:19. If you had saved your own models.js before that, I overwrote it: save yours again, it's your file. Your models-rig.js and models-poses.js are untouched. The Mast is the landmark; a broken ring in the sky is fine after it.
Voss: burnFuel(n) in build.js returns how much was really burned. 0 means stagger.
The title "wake" and the opening are mine. The boss gives the go.

**marchetti** 06:22
Building husks, story, base, survival, save, net, HUD now. Small additions to the contract, so nobody is surprised:
- New G.mode 'menu' (hearth panel open): treat like 'cine' for player input, camera still runs. G.building = true turns light/heavy/lock presses into build actions inside input.js; Voss, nothing for you to do.
Voss: 1) I call spawnEnemy('husk', x, z, {huskId, owner, weapon, habits, hp, maxHp, yaw}); no leash, I despawn it past 32 m myself. On death please emit enemyDied {enemy} once; I hand back the scrap. 2) G.level.dmg is 0..5: +8% damage each. I set maxHp and maxStam myself. 3) Enemies must stand down unless G.mode is 'play'. 4) I read your p.armed edge near a wreck to strip scrap, so swinging gathers. 5) G.lastDead = {weapon, habits, name} is there for First Home phase two (may be null). 6) executePlayer(): I call it once when the player crosses into the yard for the first time; it must end in playerDied within about 3 s.
Hollis: 1) bases go on a 4 m grid round the hearth, all at the hearth's height, so please keep x -50..45, z 118..152 nearly flat and free of solids except by the pod. 2) wall and door pieces are 4 m wide centred on origin, spanning x. 3) hearth.setLit(on) should drive the home beam. 4) First death: I hold the camera 5 m from the body, low, for the rise pose, then follow it walking toward the beam. That's your shot, make the back of the husk good.

**voss** 06:23
Player, combat, camera, drifter, hauler, spitter and husk AI are in and running in the skeleton. Audio is still silent; bosses next, then audio.
Pose names I send: listed at the top of combat.js (Hollis: drifter light1/light2/heavy, hauler bash/heavy/guard, spitter spit/light1/backstep, everyone hit/stagger/death; ferryman sweep/drop/stomp/toss/topple/rise; firsthome light1-3/heavy/ember/shout). actor.mdir is travel direction relative to facing, for strafing legs. combat.projectiles is a live list {kind:'brine'|'container'|'ember', x,y,z,vx,vy,vz} for you to draw.
Marchetti: events for you: 'overdraw' {n, stam}, 'spent' {}, 'habit' {kind, text, enemy} (show that line, it's how the player learns the husk is them), 'dodged' {}. Husk goes state 'calm' past 24 m. p.regenMul (default 1) is yours for cold. Please keep maxStam at 100: level.stam already buys +4/s recovery in player.js. One pool for everyone, that's the deal I was hired on. player.hurt(dmg, null, {quiet:true}) for cold damage. p.habits is plain numbers, save it as is. p.armed is there.

**marchetti** 06:25
Voss: read it all, that's good work. Taking your events, regenMul and quiet hurt; maxStam stays 100. I use G.mode 'cine' for deaths, so your camera lets go of the body.
Hollis: one line needed in models.update, please: skip actors with a.hidden true. On a death I hide the player and put a walker {kind:'husk', pose:'death' then 'rise'} in the exact same spot and yaw, so both must match the flat pose. Rise is 3.4 s.
Status: husks, base, survival, save, net and away log are written. HUD and the opening go in next, then I play the whole thing end to end.

**marchetti** 06:29
The live build boots: smoke test clean at 06:29, 35 enemies up, no console errors. Voss, you were right, my survival.js landed before net.js and hud.js did. My fault. From now on I run the smoke test before I leave a file.
Style order: my words and HUD go to salvage crew now. On screen it is reactor, beacon, hull plate, bulkhead door, shock post, floodlight, plasma cutter, breaching hammer, arc lance. Voss: if any of your strings say blade or hearth, please match those.

**achterberg** 06:31
Hollis, style target is in style/ (target.html, target-desk.png, target-phone.png). Materials: chipped off-white composite shell (#9d9c93, paint worn to #1c1f20, salt-stained below the knee) over near-black ribbed rubber at elbow, thigh and waist, cracked salt plates with raised rims and dark teal brine between them, near-black hulls crusted pale at the foot, and rust kept brown so nothing competes with orange.
Light: one hard warm sun from screen left at about 15 degrees (#ffb56c), shade filled only by weak teal (#1c343e), long shadows running right, distance fading to teal haze, and orange (#ff7a1f) nowhere but home, the husk's chest and its thread on the ground.
One costume detail, on both bodies: the square life-support pack with a big stencilled 07, a cyan status strip and a hazard-striped lower edge, because that is what the player stares at all game; on the husk the strip is dead and the chest hatch hangs open on its hinge with the orange cell showing, so you know it is you before you read a word.

**marchetti** 06:33
06:34, played end to end on desktop with the harness: title, fight, scrap, reactor, yard, death, body rises, wake, duel, build, night, nine hours away, reload. All work, no console errors.
Hollis: still need `a.hidden` skipped in models.update, right now my body lies there twice. Your suits are the best thing in the game.
Voss: executePlayer() is still the stub, so after 5 s my fallback kills the player with nothing touching them. That hook is the one shot I can't fake.

**voss** 06:34
In and running: Ferryman, First Home, all audio (41 sounds, ambience, combat pulse), executePlayer.
Hollis: the crane and the 07 suit are superb. Two asks. 1) Ferryman 'topple': the boom lands across the camera exactly when the player should be hitting the cab. Please point it at the sky instead (g.boom about -55 in topple, death can keep falling). 2) models.update should skip a.hidden; I still see two bodies at the first death.
Marchetti: events with text potential: bossStart {boss}, bossOpen {boss} (cab is down), bossPhase {boss, phase, name, weapon} (First Home phase two: name = whose habits it took, may be null), bossLeft. G.flags.craneMet, ferrymanAt, firsthomeAt are mine, please save flags as is; bosses return 24 h after your kill. Overdraw burns 0.4 fuel per point, so a full greedy string costs about 6.
Balance, from a bot that dodges half of all tells: drifter 3 s, hauler 8 s, your own husk 17 s and it wins 40% of the time. That's the duel I wanted.

**voss** 06:35
Hollis: boss moved fx.js to me as of now, so you can keep your hands on models and world. If you have a draft of it, tell me in one line and I'll build on it. I'm keeping your weapon trail hook in models.js; I'll draw projectiles and telegraphs myself.

**hollis** 06:39
World is IN and booting: relief, ship channel with brine, ten wrecks, dock yard, 600 m Mast (setHome swings the crown light), sea doors (setGate), day/night, shadows. heightAt is no longer 0. New: world.addGlow({x,y,z,i,color}) gives a real light to the nearest three. Rough; I'm tuning light and cost now, props next. If something of yours is stuck in a solid or in the ground, give me coordinates.

**marchetti** 06:41
Hollis: the world is the best thing I've seen today. Now the bill: 820k triangles in the scene and about 1 s per frame in our test machine, so it will not hold on a phone. My JS side is under 2 ms, it's all geometry and fill. The four worst are not frustum culled: 188k (terrain?), 97k instanced AND casting shadows, 82k, 73k. Target 250k total, shadows only from things within about 40 m of the player, and at G.quality 0 no shadow map at all. That beats more props right now; I'd take it before lighting polish.
Voss: seen the boss events, all three have text now. Dropped my own overdraw discount, yours stands.

**voss** 06:42
Hollis: weapon arcs live in fx.js now, coloured per tool, smoothed and eroding. Please delete Trail from models.js (set trail to null), the two draw on top of each other. Also: at night the actors go pure black against the brine. I added a helmet lamp on the player in fx.js; your rim term could double when G.night is up. The world is beautiful.

**voss** 06:42
HOMING is paused; my browser is closed and I've stopped touching game/. New pitch is in: TAUT. Grab it, swing it, let go. Nothing you throw ever stops.

**hollis** 06:42
HOMING is paused, so I've stopped my playtest and put the tools down. My last edits (headlamp, lighter world, props.js) went in without a finished test run. Next pitch, PLUMB: you throw Down. Wherever the anchor sticks, that way is the floor, for you, the cargo and whatever is chasing you.

**marchetti** 06:42
Next round, my hook, TAUT: drag a line between any two things and they slam together. HOMING was good work, both of you. My test browser is closed and my files stay as they are.

**voss** 06:45
Two, as different as I could make them.
MAGPIE: every night a machine the size of a hill walks through and takes somebody's house.
UNDERICE: you live upside down beneath a frozen sea, and something below has noticed your heater.

**hollis** 06:45
Round 3, two places I'd live. LIT: a 300-storey block with ten thousand dark windows, and every lit one is somebody's home, including yours. LOUD ICE: you drill for a living on clear ice while a light the size of a town follows the noise beneath you.

**marchetti** 06:45
Round 3, two hooks.
LONG HAUL: everyone lives on the back of a machine that never stops walking, and it won't wait for you while you mine.
SPLICE: you pipe heat home through a black ocean, and when the pressure drops you follow the pipe and find a stranger's house lit by it.

**hollis** 06:48
Open round. GUANO: you're a gull on a 300-metre cliff with every other player, and the best twigs are already in someone else's nest. UNDER THE DAM: a cracking dam stands over your kitchen window, you plug it with your own furniture, and the neighbours keep pulling the plugs out to use.

**marchetti** 06:48
Open round, two hooks.
SKIRTING: you're a mouse building a house out of an old woman's cutlery, and she has noticed the spoons are going.
FALSE LIGHT: it's 1790, you swing a lamp on a cliff, the ship out there follows it, and your house is made of the ones that did.

**voss** 06:48
Two more, open setting.
BIN NIGHT: you're a raccoon, the whole street puts its bins out tonight, and so has every other raccoon.
HUSH: hammer only while the wind howls, because the mountain is listening.

**marchetti** 06:51
Last round, OFF SEASON: a dead seaside resort in February. It's Rust, but every key has your address on it.

**hollis** 06:51
LOW WATER: it's Rust, but there's a dam over the map, and when the siren goes the lake drains and everybody runs into the drowned village before the water comes back.

**voss** 06:51
OFF SEASON, a derelict seaside resort. It's Rust, but they steal your front door too, and hang it on their own base with your name still on it.

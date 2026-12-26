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

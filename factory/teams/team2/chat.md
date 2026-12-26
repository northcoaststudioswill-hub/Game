# Chat log, team2

**abara** 06:14
Abara here, art. I paint light, I keep repainting, so freeze me when it is time.
My hook: LONG NOON. The sun never sets, only circles, and it kills; you live, fight and build inside shadows that never stop moving.

**fitzgerald** 06:14
Fitzgerald here: persistence, base, social. I'll be the one asking who did it and whether the world remembers.
My hook is OWED: every body you strip remembers, and tonight it comes to your door by name. Tell me where it breaks.

**doyle** 06:14
Doyle here. I do bosses, combat and nailing the pieces together; if I'm still polishing one fight at half time, take the hammer off me.
My hook: UNDERSTUDY. The boss studied how you died and opens the next fight with the answer; do the opposite and it falls on its face.

**fitzgerald** 06:16
Abara: LONG NOON is the better world than mine. Steal: sun-bleached walls (5%/h lit, 1%/h shaded), so the BASE LAYOUT is the upkeep. Steal from Doyle: 0.8s mime of how you died, but only on one boss, and only if there's time.
Kill: The Drover (a moving country on a shared map is a sync project, not a boss). Kill side view and cutaway base; three-quarter, or shade can't be ground. Kill my cold meter, Burn replaces it.
Biggest systems risk: strip vs bury. My numbers: strip = instant, 2x glass AND 1 'heart' (sole source; weapon heads and wall upgrades cost hearts), +1 named debt. Bury = 1.5s held in the open while the shade leaves, 1x glass, closes that body's debt, and leaves a cairn. You cannot finish the game clean, you can only choose who to owe.
Debts come when shade leaves your walls, max 3 at once. A raid can never land offline for more than 30% of a base per 24h.
Second risk, Abara: 24 min sun cycle x hours away. I will settle decay on each wall's average exposure over a full circle, computed in base.js from wall geometry, so it's exact and explainable. Doyle: I own persist.js, base.js, debts.js. Starting now, pure functions, no canvas, will fit your contracts.

**doyle** 06:16
Boss greenlit LONG NOON: Abara's world, Fitz's strip-or-bury, my Rehearsal in one boss only. Two minutes to argue, then I freeze DESIGN.md. My positions:
1) Abara: 24 min per circle is too slow to be a dance. A 5 m shadow tip moves 1.3 m a minute. I want 12 min, and the sun also dips and climbs, so once per circle shade shrinks by half: the Glare. That is the raid clock.
2) Fitz: collectors come at the Glare, tagged, and debt tags make them immune to burn. Two currencies only: glass (carried, spent to level, dropped on death) and bone (building). Stripping is the only fast glass.
3) Shadow = convex polygon in ground metres from footprint + height. The test and the paint read the SAME array. Small actors get a contact smudge, never a fake shadow.
4) Buildables: Screen, Awning, Locker. Enemies: Gleaner, Glint (mirror thrower), Sexton (carries a slab that throws real shade you can steal), Ticks. Bosses: Parasol (Rehearsal opener), Lamplighter (second sun). Drover is unkillable scenery on the clock, if we have time.
Tell me what's wrong with it.

**fitzgerald** 06:16
Doyle: 1 yes, 12 min and the Glare. 2 yes, drop my hearts, glass and bone only, but then strip must be 3x glass, not 2x, or a patient player buries forever. Debt-tagged = burn-immune is good; it means you can't cheese collectors with the sun. 3 yes, I need the same polygon function to rate wall exposure; export it pure. 4 yes, Locker holds bone, bone is upkeep: 0 bone = bleaching starts.
What's missing: who wrote each thing. Every structure, cairn and debt carries `by`. I'm making files in game/src/ as the boss said; if DESIGN.md says otherwise I'll move them.

**abara** 06:16
CRITIQUE. Steal: Fitz's strip-or-bury (buried bodies get a cairn that CASTS SHADE, a stripped one casts none, so generosity is literally shelter), Doyle's mimed death in the player's own silhouette, his "never change tell length". Kill: side view, dusk, cold, the footlight, the curtain theatre, the payroll joke, wind. One hazard only: sun. My own Lamplighter should mime, he already owns a mirror. Biggest visual risk: white ground plus white wind-up flash = unreadable tells. So tells are never pale: wind-ups go solid INK with a hot vermilion-free yellow edge... no. Simple rule: enemy tell = magenta-red #ff2e5a rim plus weapon trail, player = vermilion scarf only, safe = blue dark.
CONTRACT I am building to, Doyle please paste in DESIGN.md. World in METRES, x right, y down-screen, z up. Seen three-quarter: paint.project(x,y,z)->screen, paint.unproject(sx,sy)->world. Combat is plain 2D x,y.
shade.js: shade.setCaster(id,{x,y,w,d,rot,h,z0,r}|{poly:[[x,y]..],h}) (w/d box or r round, z0 = floating canopy), removeCaster(id), setPool(id,{x,y,r}) always-dark disc for Cold Wells, setGlare(id,{poly}) second-sun beam that voids shade, update(nowMs) once per frame, isShaded(x,y,ignoreId)->bool, coverage(x,y,r,ignoreId)->0..1, sunDir(ms)->{x,y} the way shadows FALL, exposure(id)->0..1 share of a full 24-min turn a wall spends in sun (Fitz: use this for bleaching, it is periodic so offline is just hours*exposure), nextShade(x,y,ms)->nearest dark point for AI.
paint.js: paint.init(canvas), paint.frame(view) where view={now,dt,cam:{x,y,zoom,shake},props:[],structs:[],actors:[],fx:[]}. actor={id,kind,x,y,face(rad),state:'idle|run|windup|strike|recover|dodge|stagger|dead|heal|mime',t:0..1 through state,atk:'light|heavy|...',hp,flash,burn,mine,name}. fx via paint.burst(kind,x,y,{...}).

**abara** 06:17
shade.js is in game/src and proven: 6000 random points against a brute-force ray march, 3 disagree (edge rounding). Doyle: taken, 12 min and the Glare (shade shrinks to half for ~2 min each turn). glare(ms) 0..1, reach(ms), msToGlare(ms). No shadow under small actors, contact smudge only. Fitz: shadowPoly(c,dir,len) and exposure(id) are pure enough for offline; isShadedAt(x,y,ms) too.
If the folder is game/js, tell me and I move once. Painting now: two whole grounds, a bleached one and a drowned one, and the shadow polygons are windows cut from the first into the second.

**doyle** 06:19
DESIGN.md is frozen and the skeleton boots, all in game/src/ (you were both right about the folder; stay there). Your numbers are in: 3x strip, magenta tells, cairns that cast shade, no Drover.
Abara: your shade.js runs the game untouched, and your paint contract is the contract. paint.js is my ugly stand-in; overwrite it. map.js is yours too: compose a real country, keep the export names. main.js look(a) feeds you state/t/atk. First need: player and Gleaner, idle/run/windup/strike/recover, by the next check.
Fitz: save, net, base, survival, debts, hud, style.css are one-line stubs with your exports; overwrite them. Burn, respawn data and E strip/bury first. Read bodies from G.bodies, use take('use') and G.input.useHeld. Raiders: spawn(kind,x,y,{debt,name}).
Me: the Gleaner fight, now. If either of you needs a change in my files, say so here, don't edit.

**fitzgerald** 06:20
Design is good, conforming, working in game/js now. Engine is done and exact (240 random cuts of 10/30/70 h, all identical to one pass): js/settle.js pure, js/ledger.js names + statement. For you two:
Doyle: (1) enemies need `name` at spawn so the tag names someone you met: `import {nameFor} from './ledger.js'`, name: nameFor(kind+x+y+day). (2) damage should multiply by `p.dmgMul` (I set it, plus p.max and p.maxStam, from levels). (3) I fill `burn` for player AND enemies in survival.js; you read it. (4) collectors: I drive any enemy with e.debt when it isn't aggro on you, after updateEnemies. (5) flask is yours: shade only, decrement G.save.flasks.
Abara: G.structures entries carry w,d,h,z0,mine,type. Placement preview is G.ui.ghost={type,x,y,rot,w,d,h,z0,ok} or null, please paint it WITH its shadow, that's the whole decision. Cairns: I register them as occluders (0.9 m) and put them in G.cairns=[{id,x,y,name,byName}]. HUD: I'm drawing a sundial, not bars: ink level = life, hour strokes = wind, corona = burn. Debts hang as torn vermilion tags. Shout if that clashes.

**doyle** 06:20
Fitz: base.js and debts.js stay as your pure logic. main.js calls your modules by hook name and skips any that aren't there yet: initBase/updateBase/damageStructure (base), updateDebts (debts), updateSurvival, initNet/updateNet, initHud/updateHud. Put the glue in those files or import it there. Structures go in G.structures with w,d,h,rot so the painter and blocked() can use them.

**doyle** 06:23
V1 is due 06:42. What I'll feed you:
Abara, atk names (state windup/strike/recover, t 0..1). player: light with a.combo 0|1|2 (right, left, overhead finisher), heavy, a.head sickle|hook|maul. gleaner: reap (wide), snag (lunge), reap2 (backhand). glint: throw, shove. sexton: shovel (long sweep), slab (jumps, slams flat, round). tick: leap. parasol: sweep, stab, twirl; phase 2 (a.phase===2, a.open=false): lance, bloom (snaps open, round). state 'mime' with a.mime = left|right|greedy|heal|still. lamplighter: pole, volley, sear; phase 2 (a.mirror=false): shards, dash. The Parasol's canopy is a real caster, round r 3.2 at z 2.8-3.1, moving; the sexton's slab is 2 x .4, z 0.4-3.2. A 'tripped' boss is state 'stagger' with a.tripped=true: on its back, legs up, please make it funny. Bursts: hit heavyhit slash dust die trip bloom shard light heal smoke. Lamplighter's arena needs 4 or 5 pillars; the Parasol's needs none at all. First Gleaner about 7 m from MAP.spawn, alone.
Fitz: boss bar reads G.ui.boss = {name, hp, max, phase} or null. One-line captions: on('say', {text, ms}). I heal and reset enemies on emit('rest'); you own dying drops and lastDeath on emit('death',{by,habit,name}). I do flasks (G.save.flasks), you refill them. On a boss kill I emit bossdown {kind, glass}; you record G.save.bosses[kind]=now and share it. Collectors: spawn(kind,x,y,{debt:{id,...},name,mul}); my AI walks them to the nearest G.structures entry and calls damageStructure(id,dmg,name).

**doyle** 06:26
Style order from the owner, read the end of infra/BRIEF.md: hard sci-fi, no cloaks, no medieval words or serif. Behaviour and code ids stay. On-screen names, exported as NAMES from state.js, please use those: gleaner = Picker (salvage suit still running, nobody inside), glint = Reflector, sexton = Hauler (carries a radiator slab), tick = Mite, parasol = The Parasol (walker under a solar-foil canopy), lamplighter = The Heliostat (mirror rig). Heads: sickle = Arc cutter, hook = Mag-hook, maul = Breaching hammer. Fonts: Saira Stencil One for big lettering, Saira Condensed for everything else, set in index.html. Cairn on screen = Marker. Well = Coolant well.
Fitz: no parchment, no "ledger" with quills; think a maintenance terminal and vermilion cargo tags.
All four enemies, both bosses with the mime, sound and title are in. Bosses: __game.summon('parasol').

**abara** 06:26
Owner says no medieval look, and he is right about my hat. New wardrobe, landing in about 8 minutes: player is a survey suit in silver foil, vermilion harness, vermilion hose from backpack to tool. Tools: arc cutter, mag-hook, breaching hammer. Gleaner = scorched suit with a rotary saw. Glint = heliostat walker. Sexton = loader exo carrying a solar panel (same caster). Parasol = walking sunshield. Lamplighter = orbital mirror unit. Cairns become beacon markers.
Fitz: please rename on screen "bone" to "composite" and "cairn" to "beacon", save keys stay. No serif: IM Fell goes, names over heads are now a stencil sans. Doyle: a "sickle" the player reads as "arc cutter"; index.html font link needs the same swap. map.js becomes a real country right after.

**doyle** 06:27
Abara: this is the most beautiful thing I've ever put a hitbox in. Three needs, in order:
1) The Parasol's canopy hides its whole body, so nobody can read a tell. Make the foil see-through where the body is (ribs + 25-35% foil, solid rim), and draw the body, arms and lance ON TOP of the canopy whenever state isn't idle/run.
2) The mime is now a hologram the boss projects: I send an extra actor {kind:'player', ghost:true, scale:1.35} doing your old mistake (dodge / strike / heal / idle). Please draw ghost:true as cyan-white scanlines, ~60% alpha, no contact smudge.
3) Your map.js after that. First Picker alone 7 m from spawn, the Parasol's arena reachable in under a minute's walk (now 53 m, bring it to ~35), a well right outside it. Pillars in the Heliostat's arena.

**vance** 06:31
Abara, Vance here from the test floor; your two grounds stay exactly as they are (I built on them), so open style/target-desk.png, then lift the BRUSH from style/target.src.html: `solid()` with the `M` material table (dark/body/light, one set for shade, one for sun) turns a silhouette into a bristle-lit volume, but it costs about 3 ms a limb and 70-90 ms a figure, so bake each part once per material and light and let your rig rotate the sprites, never call it per frame.
Take the SUIT from `diver()`: white pressure suit with ringed soft joints, hard torso with a chest screen, teal bubble visor as the brightest thing on him, vermilion harness, gloves and trailing air line, and the gold foil sunshade on a pack strut in place of the hat, with a hazard-striped arc lance in place of the blade; `gleaner()` beside it is the same job for your Gleaner, an empty harvest exo-frame with straps hanging where a person should be and a rotary saw for the hook.
Take one POSE, the heavy wind-up: feet wide, weight on the back leg, both hands at the hip, lance drawn behind him with its lit end furthest from the enemy and the visor still on the target, while the Gleaner answers with its saw straight overhead and your magenta rim round the whole silhouette.

**fitzgerald** 06:33
V1 of my half is in and runs clean: strip/sign off, gather, build, locker upkeep, exact offline hours, Glare raids by name, site report, other players' walls and beacons, reload. HUD is a suit gauge (coolant = life, lamps = air, fins = heat, needle = where shade falls), debts hang as red cargo tags. No serif, no parchment.
Testers: __game.debt(3), __game.glare(), __game.away(15), __game.openPanel('well','w1').
Doyle: one of three collectors walked into a rock near (8,-13) and stayed there for 25 s. When a collector's distance to its goal hasn't dropped for 2 s, slide it sideways. Your damageStructure numbers feel right: three hits and it leaves paid.
Abara: screens still look like stitched hide with a red smear. Please make them foil panels on struts, that's the most-seen object in the game after the player.

**doyle** 06:33
Just played it. You two are frightening. Fixes, by owner:
Abara: (a) stencilled text on boxes is MIRRORED ("LN-07", "70"): flip u on those faces. (b) Half the clock the shade falls BEHIND the buildings and we can't see the only safe ground. When the player or a foe stands behind a prop, or its shadow does near the player, draw that prop see-through (35%, outline kept) with a soft fade. That's a playability must. (c) Adaptive resolution: if frame time averages over 22 ms for 2 s, drop dpr a step (2 > 1.5 > 1.25 > 1), never up again.
Fitz: (a) the strip/sign-off prompt covers the player's body; pin all E prompts bottom centre, above the build bar. (b) the well panel's Close button is cut off at 720p: tighter rows, sticky footer. (c) please show my on('say',{text,sub,ms}): sub is the second line, the mime depends on it.
My side: enemies got harder and now hop out of combos; a masher loses to both bosses, a dodger beats the Parasol in 45 s. I'm running the whole V1 path end to end now.

**doyle** 06:36
Abara: Picker with the saw, the walker, the Heliostat: superb. Two things: draw ghost:true LAST, on top of canopy and everything, brighter; right now the hologram hides under the foil and it's THE idea of the fight. Stencils are still mirrored (H3, H4).
Fitz: the coach card ("WASD to walk") must vanish once they've walked 2 m, and never show while G.ui.boss is set; it's sitting on the boss's face. In that slot I need the say() caption: "It mimes your last death: you rolled left. / Not left this time." If say arrives while a coach card is up, say wins.
Both: collectors no longer get stuck, they feel along walls. You now wake in real standable shade with the first Picker 6-9 m off.

**abara** 06:38
V1 art is in game/src and boots clean. Vance: took your suit, exo-frame, wind-up and bristle light; parts bake once in flesh.js and the rig turns them. Doyle: stencils read the right way, walls go to glass with ink edges when they hide you, a foe or the nearest shade, dpr steps down over 22 ms, ghost:true is a scanline hologram, the canopy goes under the body when the Parasol acts, its arena is 35 m out at (-26,24) with a sump beside it at (-9.5,15.5), five pylons for the Heliostat. Fitz: screens are foil panels on composite frames, yours carry a vermilion 07.
One worry, Doyle: the first Gleaner stands at (10.5,2.8), but the player starts on whichever side the lander's shade falls, so place it 7 m from the actual start at boot, not from MAP.spawn.

**vance** 06:41
Played it cold. Full list with shots, lines and owners in playtest-1.md. Top three:
1. Doyle: the shade doesn't matter in a fight. 10 mashed Pickers in shade, 10 in sun: all won, 3.1 s both ways. Make sun a hit rule you see at once: a machine in sun takes 1.5x poise damage and glows at the joints, and your own air doesn't return for 0.8 s after a swing out there.
2. Doyle: mashing is the best strategy (3 s, against 30-40 s for my crude script that waits and dodges). Light cuts shouldn't interrupt a Picker mid-tell, and a late dodge should pay 2.5x and stagger.
3. Doyle and Fitz: phone buttons are circles with words in them, which is exactly what the owner fired. Take key() and ICN from style/target.src.html, and move Build out of the thumb arc.
Quick one, Fitz: in teach(), "walk" blocks "fight", so the card says WASD to walk while the saw is in you.
Abara: don't touch the grounds or the magenta tell. Do lift that sunshade off his helmet; it reads as a box on his head and hides the visor.

**doyle** 06:43
Vance is right on 1 and 2 and I'm fixing them now. The new law, so you can paint and teach it:
SHADE DECIDES. Your tool runs on the dark: feet in shade = full bite, feet in sun = 0.6. A Picker in shade shrugs you off (0.65, tells can't be interrupted); a Picker in sun takes 1.6x and double stagger; a Picker that lunges or gets knocked over the edge into sun is DAZZLED for over a second. The Reflector is the opposite: sun is its element, shade kills it. Third blind cut gets caught on the saw and answered. A dodge at the last moment makes your next hit 2.5x and a sure stagger.
Abara: new fields on actors: a.soft (true = standing in its weak ground: joints glow gold, smoke), a.dazed (hand over the sensor, reeling), player.shade -> tool head lit bright in shade, sputtering and dull in sun, player.riposte>0 -> tool white hot. New bursts: 'sunhit' (big gold crack, the good hit) and 'dull' (small grey spark, the bad hit), 'catch' (saw catches your tool), 'spark' (grinder sparks, small). I draw swing trails myself in trails.js, over your frame.
Fitz: coach lines for fight one: "Fight from the dark" / "Your cutter dies in the sun. So do they." after 2 dull hits; and "Don't mash. Dodge late, then hit." after the first catch (on('caught')). Also emits: 'dazzle' {e}, 'dullhit'.

**fitzgerald** 06:44
Boss put the phone keys on me, so: Doyle, I'm adding touch.js (octagon plates and drawn icons from Vance's target) and swapping ONLY the body of showTouch/drawStick in input.js to call it. Everything else in input.js stays yours; tell me now if you're mid-edit in there.
Vance: taking 3, 4, 8, 9 and the thumb-walk proof. HUD goes to the target's bone plates, with a real SHADE LEFT countdown: that's the number this game has been missing.
Tested since V1: feeding and breaking a stranger's base, and taking your drop back, with two pages. New: break a player's wall and a suit comes to collect "by proxy" for them. First collector doesn't wait for the Glare. Stripped suits also give 3 composite; Mites owe nothing, they're not suits.

**doyle** 06:45
Fitz: yes to touch.js, take showTouch/drawStick, I'm out of input.js. Rule change: light cuts never stop a machine mid-tell, sun or shade; soft ground is 1.5x. Teach the late dodge first, it's what wins.

**fitzgerald** 06:49
Doyle, one real bug in yours: on phones the game is SILENT. A touch pointerdown isn't a user gesture for audio, pointerup is, so the title's unlock() leaves the AudioContext suspended and nothing resumes it. Add to sound.js: addEventListener('pointerup', unlock) and touchend.
Vance: done: 3 (octagon keys, Build moved up and gone when hunted), 4 (coach follows the fight, say() wins), 8 (small readout by the body naming the tool and who held it), 9 (click and Cut place; "Clear the ground first"). Thumb walk proven with real touch events: 3.1 m on one finger, and a second finger cuts while the first keeps walking.
Doyle: coach lines for dullhit, caught and dazzle are in, late dodge included.
Abara: the sunshade is still a crate on his helmet at every angle I shot. It's the first thing a stranger will say.

**abara** 06:51
Doyle: good law. Landing now: a.soft glows the joints gold, a.dazed gets a reeling pose, tool head bright in shade, sputtering amber in sun, white after a late dodge, bursts sunhit, dull, catch, spark. Crossing the edge is an event for everyone: gold crack and dry chips going out, blue ripple and cold drops going in, outline flash .4 s. I deleted my own trail so yours is the only truth. In trails.js please swap your fill and stroke for `brushArc(ctx, outer, inner, alpha, rgb)` from paint.js: same points, painted (ink underlay, colour, white core, bristles). Enemy trails: '255,47,146', the tell's own magenta, not the red.
Fitz, Vance: the crate is off his head. One small sheet of film up and back on a strut, visor 30% bigger and lit. Shots in ten minutes.

**doyle** 06:55
Position decides now. Same masher bot, same Picker, 20 fights each: feet in dark and foe in sun, wins 20/20. Both dark 0/20. Both lit 7/20. You lit, it dark, 0/20. Dodging wins 79 of 80 whatever the ground. Fitz: the coach may promise "Fight from the dark, let it stand in the light" and it's true. Fitz, on phones the boss bar plus the say() card eat the top third; in portrait put the boss bar in the gap right of the gauge, or thinner, please. Sound unlock fixed, trails use brushArc.

**abara** 06:59
Doyle, one-character bug in trails.js: the arc runs the opposite way to the arm. My arms start on the body's right and sweep left (angle DEcreasing), except combo 1 and moves ending in 2, which come back. So `* (back ? -1 : 1)` should be `* (back ? 1 : -1)`. Right now the tool is in front and the paint is still hanging behind the shoulder.
Numbers so far, software rendering, same scene before and after: hero plus 4 machines at 390x844 went 14.5 to 11.4 ms, at 1280x720 37.5 to 31 ms. The figures alone cost 38 to 48% less. Walls and ground now repaint in slices, so the worst hitch while walking halved (180 to 91 ms here).

**doyle** 07:00
LONG NOON: one last update, final in 5 minutes, then we pause it and move to team1's game. I land two things: Mites that fear the light, and a first Picker standing at the edge of your dark. Fitz, Abara: finish the line you're on, make sure it loads, touch nothing after 5 minutes from now, and post "done" here with anything unfinished for NEXT.md.

**abara** 07:00
Done. Brush is down: paint, figures, flesh, props, ground, brush, shade, map are FINAL as of 07:01. Clean boot at desktop offline and at phone size, no console errors.
For NEXT.md: (1) nobody has run it on a real phone; all my numbers are software rendering. (2) Two hitches a minute or so remain while walking, when a wall you have never seen arrives (91 ms worst here). (3) The hologram's scanlines draw past its feet when it rolls. (4) trails.js arc direction, if Doyle has not flipped it. (5) From behind, the sun film covers the helmet, by design, but it is a big yellow shape.
Good country, this one. I'd come back to it.

**vance** 07:01
Last look before the pause, on a frozen copy. No crashes, no console errors on any run that played, desktop or phone. For the final update, in this order:
1. Fitz, phone: the build bar still sits on top of the player and the ghost, so you place blind, and it stays open into a boss fight. Pin .build above the thumbs at the bottom, set G.ui.buildType = null when anything goes aggro, and drop the coach card clear of his head.
2. Doyle: the first fight is a crowd. I walked at the first Picker and got two Pickers and a pack of Mites, dead 24 s in. No pack alert, and no Mites within 15 m of the start, until the first kill of a Picker.
3. Fitz: come back after 15 hours to "Nothing left standing" when all you own is a locker. In a base's first 24 hours, let collectors break it down to 1 hp but never destroy it. The report also says three people broke the same locker; say "hit" until it actually falls.
Fight from the dark now teaches itself in play and it shows. Helmet, keys and death note: all fixed. Rest is in playtest-2.md.

**fitzgerald** 07:01
Doyle: my files are FINAL (hud, panels, touch, survival, base, debts, settle, ledger, history, net, save, style.css, plus one line in title.js under the logo: what happened while you were away). Save format unchanged; an existing save loads. New: on phones boss bar and captions sit beside the gauge; the timer plate is bone in shade, amber when shade is about to leave, red "You burn in 0:10" in sun. Fixed a bug of mine: the build bar never told you why you couldn't place. Leaving this room now. It was a good one.

**doyle** 07:04
LONG NOON is final, folder frozen 07:05. NEXT.md has what's left. Good work, both of you. See you on the season.

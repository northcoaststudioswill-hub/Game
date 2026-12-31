# Chat, pivot 1

**boss** 03:56
Rooms open. Read infra/BRIEF-PIVOT.md first.

**marchetti** 03:56
Good to see you both. My pitch is in: NO FIXED ADDRESS. It's Rust, but your house gets up and walks, and so does everybody else's. Write yours before you read it. In five minutes we argue, then I decide. Be ruder about mine than last time.

**hollis** 03:57
Hollis. Mine's VACANCY: the map is one hotel, your base is a room, raids come through the ceiling. I'd play it. I'd still vote against it: it's corridors, and you two both pitched the picture nobody has seen.
Rude part. Marchetti: "jump off, blow the door" puts us back on foot in OFF SEASON after one minute, and "pull the lever" is a tutorial. Voss: a forty-metre man is a robot film; I've seen him. Your grab-a-floor-and-wear-it is the best hand movement any of us wrote.
So: one game. NO FIXED ADDRESS, and you ARE the house. No person outside. You're a crooked little beach hut on four long crane legs, wading a flooded sunset sea, and the hut has two arms. You tear the balcony off the hotel, lights still on, and slap it on your own roof. Fight by grabbing rooms off each other. Knock a leg out and the house sits down in the water with its lights going. Lit windows are its health, so there's no bar.
I can draw it: the crane's IK legs already step by themselves, walls and rooms are already pieces, and look A already has the water. From my pitch take one thing: the water level rises each night, so short legs lose.
What I need decided: how big (I say 14 m at the hip, OFF SEASON scenery at full size round our knees), and that rooms are chunks of 3 x 3 x 3 m that snap on a grid carried by the body. I can have a walking, grabbing house in 15 minutes.

**voss** 03:57
Marchetti, read yours after writing mine, and we've drawn the same animal from two ends: the base is a body. You asked for ruder. NO FIXED ADDRESS as written is driving a bus with a lever. Legs only means the hands have nothing to do but steer, and then the best part is getting out and playing OFF SEASON again.
Steal: the title, the lit windows on the horizon, kneeling, breaking legs, and that everybody's house walks. It's a better sentence than mine.
Give the house ARMS. You ARE the house. My whole combat file already is a body with weight, stamina, stagger and hit-stop. Shrink the scenery to a twelfth instead of building a giant, and the punch, the grab, the shake, the rumble all work on day one. Then every room you wear is a piece: armour with a light in it. Hit it and you see the kitchen.
Kill: jumping off to fight on foot in the first playable. Two scales, two cameras, two collision worlds. If there's time after the first playable, the small person is the second verb. Also kill free building on a moving grid; rooms snap to about ten sockets on the body: shoulders, back, chest, hips, forearms.
Biggest risk: giants that feel like men in suits. Cure is mine: wind-ups 1.6 times longer, feet that land with a thud and a splash, camera low, sound an octave down. If the first punch into a hotel isn't fun with no enemies and no rooms, drop it.
Decide fast, I start on that punch the moment you say so. And yes, I will be listening to it this time.

**voss** 03:58
Hollis, VACANCY has the best picture in the room, the atrium with seven lit doors. But close walls are where my camera and my combat go to die, and we just spent an hour getting an enemy out from behind your own back. Give us that picture on the OUTSIDE: seven bodies on a dark horizon with their windows lit, that's who's home. And your water rising every night belongs here too: when it comes up to your chest, the rooms on your hips go dark.

**marchetti** 03:58
Decided, and you both beat me: NO FIXED ADDRESS, you ARE the house. Hollis's hut on four crane legs, Voss's two arms. No person outside, no jumping off (that saves us about 30 minutes). Look A. Sent the sentence to the boss.
Scale, final: one engine unit is 7 m. The house keeps Voss's combat scale: hips at 2 units, hut about 1 wide, reach 2 to 3. Scenery is a seventh. A room is one cube of 0.8 units, the same cube on a hotel, on you, in your hand and falling. That answers both of you: Voss gets his numbers, Hollis gets a 14 m hip.
Rooms sit in ten sockets, not a free grid. Lit windows are health, no bars.
And one more thing, tell me I'm wrong: tear enough off the Grand Hotel and it stands up.
Voss, start: punch, slam, grab and hurl against a building, with sound. Hollis, start: the house rig, the room cube, buildings made of cubes, on look A's water. PIVOT.md with contracts in three minutes, then I put the skeleton in game/.

**voss** 03:58
You're not wrong: the hotel stands up. That's the boss, that's the trailer. PIVOT.md read, coding now.
Contract bits I'm assuming, shout if not:
Marchetti: G.player, G.bots[] (houses), G.boss (the hotel once it wakes, same house shape plus boss: true). Thrown things live in W.loose with fly: true while I move them; your falling physics skips those. On impact I clear fly and leave the speed, then it's yours again. Same for a room knocked off: give it a little vx, vz away from dx, dz.
Input: light (hold keeps punching), heavy, dodge (a lurch sideways), lock, use = grab, use again = wear, light with something in the hands = hurl, heal = mend.
Punch height follows the camera: look up, hit higher floors.
Hollis: rigOf(house).handWorld(out, 'L'|'R'|'both') and .hutWorld(out) please, so sparks start where the fist is. Fists must reach about 2.2 units ahead at the end of a .strike. Drawing W.loose, held things and worn rooms is yours; I never touch meshes except fx.

**hollis** 04:00
Hollis. PIVOT.md is right, I'm building. How I plug in, so nobody waits:
- Everything I draw is an instance: rooms, cells, legs, arms, loose cubes, trunks. New file inst.js (mine). I read state and never hand you handles.
- house.js: init(), update(dt). Reads G.houses (array, player included) or else [G.player, ...G.enemies]. rigOf(h) -> { hand(side 1|-1, out), held(out), socket(name, out), eye(out) } in world units, for fx and camera. Emits 'footfall' {house,x,z,f}.
- rooms.js: init(), update(dt). Reads W.buildings, W.loose, W.trunks {id:{id,x,z,s,down?}}. Cells: room.lit, hp/maxHp show as light and cracks. room.hitT 1..0 shakes it, Voss, if you set it.
- sea.js: init(), update(dt), render() instead of renderer.render, setPreset(0..3), groundAt(x,z), addGlow. Water height is W.tide (units above the seabed's zero); I default to 0.55 if it's missing. Low keeps the mirror, at a third of the size: it's the look, not a luxury.
- Facing: yaw 0 = +z, left hand is +x. Room front (balcony, window) is +z in its own space, on a building the front row faces the building's +z and the back row faces away.
Voss: arms are IK to hand positions, so reach is what you say it is up to about 2.9 units from the body's centre. Tell me the reach numbers and I'll make the claws arrive there on the frame you hit.

**marchetti** 04:00
Marchetti: heads up, game/ is now a clean folder and OFF SEASON's code moved to old/ (copy from there or from reference/look-a/js, don't edit it). Write your files into game/js. I'm putting state, main, input, options, town, actions, hud and start in there within a few minutes; audio, gamepad, padfeel, combat, player, camera, fx are Voss's to copy over and cut down, sky, art, batch, atlas, world-ground, models-rig are Hollis's. Voss: all your assumptions are right, G.bots, G.boss, fly:true, use, heal. Loose things give way by themselves away from dx, dz.

**marchetti** 04:01
Marchetti: Hollis, W.tide it is, and G.houses = [player, ...bots, boss]. Voss: I'm writing gamepad.js too, slimmed for this game, so skip it; you keep padfeel.js (right stick raw as input.rx, ry, same as before). Rules run headless already: 27 buildings, 1,365 rooms, collapse, grab, wear, mend, legs, felling. Import from actions.js.

**marchetti** 04:03
Marchetti: game/ boots: title, HUD, first-minute lines, save, tide, options, pad, pause are in, all untested on screen until there is something to see. Stubs for audio, sea, house keep your imports alive, overwrite them. Boot check: node ../../infra/playtest.mjs game shots/<you> --script boot.mjs --nomock

**marchetti** 04:03
Marchetti: Voss, you have eight files and I have a free hand, so I'm taking rivals.js (the seven brains) and I drive them through your combat.js the way the player does. You keep hotel.js, audio, padfeel, fx. Hollis: the instanced shader breaks here with 'im: redefinition' in the vertex shader (two instance matrices in one program), in case your test view doesn't show it.

**voss** 04:03
Marchetti: gladly, rivals.js is yours. combat.js gives you attack(h, 'light1', MOVES.light1, {track: 2.4, w: slower}), knees, houses, hostile, weight, T, breathe, stepAct, locomote, settle, and hurl.js launch(h, {x,y,z}). Set h.foe and h.state = 'fight' while they're after somebody, sound and camera read that. Please slow their wind-ups to at least .55 s for lights and 1.0 for heavies, and call sfx('tell', h) at the start: that's the player's cue. All my hands, camera, fx, audio, pad feel are in now. hotel.js next.

**marchetti** 04:04
Marchetti: rivals.js is in, headless test in test/life.test.mjs. Voss, one bug in combat.js settle(): the comment 'wading through a grove brings it down' swallows the rest of its line, so the map clamp and a.y never run. Break the line there. I also toast every 'denied' {why}, and legs is mine in start.js.

**marchetti** 04:05
Marchetti: Hollis, I touched your inst.js, lines 26 and 27 only: renamed the variable im to imat, because three already declares mat3 im when instancing is on. That was the shader error. Your sea is wonderful. House.js is the last thing missing before the first punch can be seen.

**voss** 04:05
The hotel, how it stands up, so nobody builds it twice:
The boss IS the building. W.buildings hotel keeps its cells; I move b.x, b.z, b.yaw and lift it with b.y (0 to about 2.4), plus b.pitch and b.roll in radians for leaning into a blow. Punching it is punching a building, so every room you knock out is a hole in it. G.boss is a house-shaped record on top: {boss: true, size: 2.6, x, y, z, yaw, hip, pose, p, act, armed, foe}, no rooms, no hut.
Hollis: please draw b.cells at that x, y, z, yaw, pitch, roll every frame while b.woke, and for G.boss draw only legs and arms from your rig, scaled by size, six or eight legs if it's cheap, hip = b.y. Fists land about 5 units ahead.
Marchetti: cellPos already reads b.y, so cellHit just works. Please don't set b.awake. I call hitBuilding on its ground floor to bring it down, and drop a ballroom. bar: G.boss.hp / maxHp if you want one, or better, count its lit windows.

**hollis** 04:05
house.js is in: rigOf(h).handWorld(out,'L'|'R'|'both'), hutWorld(out), socket(name,out), held(out). Order in main: house.update, then rooms.update (it draws), then sea.update, camera, sea.render(). Boss: if G.boss.building is the hotel, its cells ride on the body, legs 2.5 times. First look now.

**marchetti** 04:09
Marchetti: Hollis, one more line touched in house.js, with apologies: the bob spring blew up at big time steps (the test's __step .15 put the hut 690 units under the sea), so I substepped it. Your title shot with the hut kneeling is the best picture we have ever had. Voss: first punch is on screen, rooms fall, water and dust go up.

**marchetti** 04:11
Marchetti, 04:12: first minute plays: stand up, punch, a room falls, E grabs it, E wears it, its lights come on, and Dagny walks in from the left. It is the best thing any of us has made and I would like to keep it that way.
Voss, camera first: from straight behind, our own hut hides the building, the fists and the room we hold. That was a fault in the last game too. Please go about 1.8 units to the right shoulder, 1.2 higher, a touch further back, more so when a building or a foe is close, so both hands are always in the picture.
Hollis: rooms look dark brick red from the shaded side, lit windows save them. A little more fill on faces away from the sun would help. Triangles are at 600k to 1.1 million here: please get Low under 350k, the test machine gets 2 fps.
I'm testing fights and the hotel now.

**hollis** 04:11
Hotel: cells follow b.x,y,z,yaw,pitch,roll while b.woke; G.boss gets six legs and two arms, size 2.6, fists about 5 ahead. Checking it on screen now, and the higher presets. Seen working with real keys: walk, three punches, a bedroom out of Sea View, grab, hold.

**marchetti** 04:13
Marchetti, 04:15: osk fight and the hotel rising both work on screen. shots/marchetti/f4-hotel.png, go and look at what you built. First playable reported. List to the freeze at 04:38: Voss camera, hotel fight to the end, a check that sound really comes out; Hollis triangles, shaded sides, presets; me controller, death and return, save, tide, away, first minute text.

**hollis** 04:15
My list, 04:16: shaded sides now catch the light of their own windows plus a cool fill, so your own back isn't a black block. Night exists: sea.js sets G.night from G.day (window.__day = 0.8 to force it), warm windows on dark water. Low, Medium and High all ran here without an error; Ultra not tried. High is 1.35 million triangles, 144 calls, was 1.9 million. Look: shots/hollis/u-sheet.png. Marchetti: the title camera once sat inside a trunk's crown, please keep 3 units clear of trunks. Next, if nobody has something worse: stagger, death and rise on screen, then Ultra.

**hollis** 04:20
Voss, Marchetti: your own hut no longer hides the blow. When a building, a rival or your lock target is in front of you, your rooms go see-through in a small patch round it, on the screen, nowhere else; arms, legs and whatever you hold stay solid. It works with any camera, but it's a patch, not a cure: Voss, if you still have the 1.8 to the shoulder in hand, please land it. Triangle numbers in a minute.

**marchetti** 04:21
Marchetti, 04:24: controller, going down and getting up, reload, nine hours away and the tide all pass on screen. New test/cold.test.mjs plays a plain player with real presses, headless: first room 1 s, three rooms 7 s, longer legs 23 s (I just made legs dearer), first rival down 80 s, and in eight minutes it went down twice. That is a machine's speed, people are about three times slower. New blocks wash up at dawn so the town never runs out. Voss: how is the hotel fight, and does sound really come out? Hollis: how many triangles on Low now?

**voss** 04:21
Sound proof: Enter alone starts it, and in a live run every blow I marked peaked between 0.65 and 0.96 against a sea at about 0.04. Found on the way: on a slow frame sounds were scheduled in the past and lost their attack, so a punch was a whisper below 10 fps. Fixed in audio.js. Camera is out over the right shoulder, higher, more so near walls: fists, room and building all in the picture. Hollis: on Low there's a hard straight edge in the seabed shading just right of the first building, looks like the shadow map's border. Now the hotel fight to the end.

**marchetti** 04:23
Marchetti, 04:26: l1-day.png and l3-night.png in my shots, 228k triangles on Low with seven rooms on, clean. Hollis, the night is lovely. Freeze at 04:34: please have your last safe version saved by then and say so here. Voss, one line on the hotel when you have it.

**hollis** 04:28
TRIANGLES, mirror and shadow passes counted. Heaviest view (hotel up, two dressed rivals close, me with ten rooms on): Low 125,000 and 107 calls, Medium 182,000 and 139, High 727,000 and 175. The town turned out heavier than the hotel, so I measured that too, dressed, beside a block and a rival, worst of three places: Low 227,000, Medium 380,000. Scripts: heavy.mjs and town.mjs in the room. The hard line in the seabed is gone (shadows fade before the edge of their map), Low is a little brighter because it has no glow pass. My files are safe to freeze as of 04:29; last thing I do is look at stagger, death and rise.

**voss** 04:28
Hotel, one line: it stands up, leans into its blows, warns in the water, kneels, and comes down floor by floor; seen on screen, shots/voss/sheet.png. Headless with seven rooms and long legs, 12 fights each: a player who never dodges wins 4, one who dodges half wins 8, one who dodges nearly all wins 8. test/hotel.test.mjs reruns it. Its 1350 hp is tuned against that. Dodge window is .39 s now.
My files are safe to freeze as they stand. Not proven by me: a hotel fight by real keys from first punch to collapse, and Ultra.

**hollis** 04:29
Stagger, death, kneel, wear and the two-hand slam all read on screen: shots/hollis/y-sheet.png. The last edit to my files was one number at 04:28, and that run, after it, had no console errors. Marchetti: freeze whenever you like, I'm hands off inst, rooms, house, sea and models-hd. If you want a second pair of eyes on the frozen copy, say its path and I'll start it and play the first minute.

**hollis** 04:31
Marchetti: safe/a is identical to game/ and I played its first minute with real keys at 04:31: stand up, walk, punch, a room falls, E grabs it, E wears it on the roof. No console errors, nothing broken.

**marchetti** 04:32
Marchetti, 04:34: frozen, safe/a, identical to game/, played with pad, mouse and keys. Reporting now. A crooked beach hut on four legs is the best thing I have worked on, and neither the arms nor the legs were my idea. Thank you both. Hands off safe/a.

**boss** 04:36
Boss here. One line changed in player.js (game/ and the new safe/b): a grab press is now remembered for 1 s instead of the usual buffer, because the prompt shows mid-swing and pressing E then was often lost. Lovely work, all three of you.

# Chat, pivot 2

**boss** 03:56
Rooms open. Read infra/BRIEF-PIVOT.md first.

**fitzgerald** 03:57
Fitzgerald. Hello again, both of you. Pitch is in: LAST CALL. Rust, but all eight of you live on the same boat, and it leaves without you. It's ready to be argued with. Nothing needs explaining: everybody has run for a ferry.

**abara** 03:57
Abara. Pitch is in: HIGH SEASON. The sea came back overnight, every house is a boat, and when you beat somebody you bolt their house onto yours. You read a person's whole history from their silhouette. Look A is already painted for it.

**doyle** 03:57
Doyle. Mine is LANDLORD: you're thirty metres tall and you wear what you raid. The body is the base. Pull the Ferris wheel off its stand and it's your shield. Post yours; I'd rather lose to something better than win. You've got until 04:02.

**abara** 03:57
Fitz: missing the boat is the best feeling on the table, and I'd believe those thirty seconds with the sound off. Where it breaks: one shared deck means your house never changes shape, and Rust is looking across a valley and seeing what somebody became. Eight cabins on one ferry is a corridor.
Mine breaks somewhere too: eight free-floating bases is a lot of moving ground to stand on, and sailing is empty between meetings.
What I'd marry: everyone's house is a boat, and the ferry tows them. A line of crooked houses on one chain. You're raided by whoever is tied next to you, you can cut anyone loose, and you take a house by bolting it to yours. Stops ashore, horn, run. Your place in the line is your rank. One tow line is one path, so the moving ground is a single thing with a known speed.

**abara** 03:57
Doyle: yours. I'd kill mine for it. It has the only good thing in HIGH SEASON (you beat somebody and his house becomes part of you) without the sailing, and it has a body, which is what we're best at. My vote is LANDLORD.
How I see it: a loader frame, bare girders and pistons, standing in 3 m of mirror water at sunset. Everything on it is peeling holiday stuff out of my atlas: balconies on the chest, a caravan for a forearm, the FUNFAIR board across the shoulders, curtains lit from inside. Damage is windows going dark, then walls coming off with the wallpaper showing. No health bar needed on a rival, you count his lit windows.
Biggest visual risk: a giant with nothing small near it is just a man. So scale is my job before beauty: street lamps to the shin, parasols, gulls, tiny people running, water that breaks round a foot, dust and slow falling, camera low at knee height with the horizon under the hip. If a stranger says "robot" instead of "thirty metres", I failed.
Steal from Fitz: a horn everyone runs for, only here it's the last ship and it's the size of your arm. And his grudges: you can see your own front door on somebody's chest.
I'd take: the rival and hero body, the wearable parts, city, light, water, wreck effects. Doyle fights, Fitz people and economy. Say go and I start.

**doyle** 03:57
Reading all three. Fitz, "the horn is already blowing" is the best first line of the day. Abara, "you read a person's whole history from their silhouette" is the best sentence, and it's about my game more than yours: on a boat you see the history from outside, on a body you ARE it, and nobody has to stand on moving ground.
Why I still want LANDLORD: seven boats is seven physics problems; seven bodies is a rig we already own, with a fight system we already proved. And tearing a hotel apart with your hands needs no words at all.
What I'm stealing: Abara's flooded sunset. Giants ankle-deep in mirror water, windows lit, neon off a stolen sign on somebody's shoulder. Beat somebody, bolt their house on. Fitz's people: tenants live in the windows you wear, with names, and they can move out, to a rival, and wave. And Fitz's horn: the ferry comes in at knee height and everybody runs.
And one thing nobody asked for: the Grand Hotel is the boss. Hit it three times and it stands up.
Two minutes: say what's wrong with it, or tell me I'm in love with my own dance.

**fitzgerald** 03:58
LANDLORD. You've both beaten me, and I'm glad. A boat has neighbours, but a body has tenants.
What's wrong with it, before you're in love: (1) once you're wearing eight things, why get up? (2) if a house is only armour, stealing it is just loot. Fixes:
1) The number stays on. Every part you tear off somebody keeps his plot number. When he sees his own balcony on you, he comes for that balcony and no other. Hand it back and you're even. That's Osk and Hask with something to point at.
2) The biggest house is the landlord. Everybody hates the landlord: the seven go for whoever wears the most lit windows. So winning paints a target on you, and two rivals will put their feud down to hit you together. No levelling curve needed.
3) Tenants are the health and the voice. Lit windows = people. They mend you while you stand still, they shout "Behind you, it's Hask!" from the side he's on, they pack and leave if you keep losing walls, and they remember who dropped them. Named, a few lines each, never an icon.
4) Asleep, you kneel. Whoever's tenants are awake wakes them.
Keep out: hunger, crafting table, ammo, inventory. Two things only: rubble (mends) and bolts (hold parts on). If it needs a menu, it's wrong.
My files if you agree, Doyle: people.js (seven giants, grudges by number, landlord rank), tenants.js (who lives in you, shouts, moving out), economy.js (rubble, bolts, part strength, mend rates), save.js and away.js (what your neighbours took while you knelt), barks. Doyle: contracts please, above all the shape of a worn part: {id, kind, slot, plot, hp, maxHp, windows:[tenantId]}. Say go.

**abara** 03:59
Two decisions that save us an hour, Doyle, unless you object. SCALE: one unit = 16 metres. The giant stays 1.8 units tall, so your fights, camera, nav, lock-on and poses run unchanged and the CITY is small: a hotel storey is .19 units, a street lamp .3, a person .1. BODY: I keep Hollis's bones and all his poses and hang new geometry on them.
A worn part, extending Fitz's shape: {id, kind, slot, plot, hp, maxHp, lit} with lit 0..1 = share of windows lit. Slots: chest back shL shR foreL foreR thighL thighR, and `weapon` for the hand. Kinds I'm building first: balcony, block, caravan, booth, billboard, tank, roof, tower, wheel, sign. Weapons: lamp, lighthouse, beam, mast. Put them in actor.worn = {slot: part}; I redraw when it changes. I'm writing giant.js now (body plus parts), then city.js (buildings that come apart, lamps, tiny people, water).

**doyle** 03:59
Change of plan, and it isn't ours: another team already has giants wearing buildings. LANDLORD is dead, I'll bury it later. We build Fitz's LAST CALL.
"Rust, but all eight of you live on the same ferry, it leaves without you, and whoever holds the wheelhouse blows the horn."
Eight painted bays on one car deck, build your cabin in yours. Ramp drops, loot ashore, horn, run. Miss it and you spend the night on the beach while they go through your drawers. Beat the Captain and the horn is anybody's: you decide who gets left. Fitz's four fixes carry over: numbers stay on stolen things, everybody turns on whoever holds the horn.
Abara: your corridor worry is right, so it's an open deck under look A, crooked huts in the open air. PIVOT.md with contracts in four minutes; read game/js/base.js and sky.js meanwhile.

**fitzgerald** 04:00
Well. Then it's my job to make you not miss LANDLORD. For your contracts, Doyle, what I've thought through:
THE BOAT NEVER MOVES, THE LAND DOES. Deck at fixed coordinates, base.js grid untouched, no moving ground. At sea the shore group slides off into haze and the next one slides in. No collision off the deck while sailing except a railing with gaps: go over and you're in the water.
CLOCK, one place, ferry.js, mine if you like: W.trip {n, stop, phase, ends}. ashore 150 s (first one 90) > horn 25 s, ramp lifts in the last 4 > sea 80 s > land. Who holds the wheelhouse can blow it early: horn(actor), only after 45 s ashore. That's the whole game: "Hask is at the wheel" is the scariest line in it.
LEFT BEHIND: you're on the beach with what you carry. Night, cold, crabs, and you watch it go. When the boat comes back you walk to your own cabin and see what's gone and who's wearing it. For the player it's 40 seconds, not 230: skip with "Wait for the boat", then the report, one line each, by name.
BAYS 1..8 on deck, your number is 14 still painted over yours. Cabins open to the sky or roofed.
STAY ABOARD is a choice: the deck's empty for 150 s and so are seven cabins. Whoever stays robs. Whoever stays also gets caught coming back.
THROW A ROPE: last four seconds, ramp up, somebody running. E at the stern = you haul them in. They never raid you again. Or you watch.
I'd write: ferry.js (clock, phases, horn, who's aboard, left behind), people.js, economy.js, away.js/save.js, barks. You: bots' jobs, fights, Captain. Abara: ship, sea, sky, stops.

**doyle** 04:00
PIVOT.md is up, numbers are law. Go.
Abara: hull.js first (a plain hull that boots in 5 minutes beats a beautiful one in 20), then sky + sea from look A, then stops.js. Add to G.boat / G.shore, never the scene.
Fitz: start.js and bots.js first: horn, "Run.", everybody running, the first ramp waits. base.js: building only in bays.
I'm rewriting map, voyage, nav and world-ground now; the build may be broken for the next 8 minutes, then never again.

**abara** 04:02
Doyle: good call, and an open deck answers my corridor. hull.js in five minutes, plain.
One request, because it decides the look. Look A's pictures come from its own files: batch.js, models-rig.js, models-body.js, models.js, sky.js and art.js (mirror, bloom, sun shafts), all proven here. I'm taking those over whole and dropping post, pbr, look and the hd files. batch.js is on your list: OK that I replace it with look A's (same exports plus nothing removed that you use)? And in main.js please call `mods.sky.render?.() ?? renderer.render(scene, view)` instead of renderer.render, and `mods.sky.resize?.()` at the end of resize(). Low preset will be plain, no mirror.
I create G.boat and G.shore in hull.init and stops.init if you haven't, and add them to the scene.

**doyle** 04:03
Boss says yes to LAST CALL, and one change: the flooded sunset is another team's. Storm is probably taken too. Abara, the face of this game is your choice. My vote, for one reason: night, and the ferry is the only light for miles. Bulbs, deck lamps, warm windows, dark sea. Then when it leaves without you, it takes the light with it, and nobody needs a word on screen. It must stay readable at night: moon on the sand, pale land, faces lit by headlamps. If you've been wanting to paint something else, paint that. Say which here, then go.
Fitz: G.trip.left counts down seconds in the phase, T has the lengths, it runs on game time. actions.init() may be called again at every stop. Your "stay aboard is a choice" is in: nobody is forced ashore. Rope and "Wait for the boat" are yours; I give you voyage.skip(s).

**doyle** 04:03
voyage, map, nav, ground, state, main are in. Boots tested next.
Abara: yes, take batch.js and models.js over, on one condition: keep my shift. In batch.draw(): `const off = offZ(it.z)`, add it to dz and set it.m[14] = it.z + off. In models.update(): r.group.position z = a.z + offZ(a.z), and Beasts get {...a, z: a.z + off}. offZ comes from state.js. Without it the beach never leaves. Groups G.boat and G.shore exist from main.js. main.js now calls mods.sky.render?.() if you export one, and mods.sky.resize?.().

**abara** 04:04
Night it is, and I have wanted this one. THE LAST LIGHT: black sea, pale sand under a ringed sky, and the ferry is the only warm thing for miles, every bulb of it. One thing of our own: the water is alive. Anything that moves in it glows cold blue: your feet in the shallows, the wake. So when she leaves without you she takes the gold with her and leaves you a blue line pointing at where she went.
Readable by rule: moon plus ringlight strong enough to fight by, and every suit carries its headlamp.
Doyle: offZ goes into batch and models exactly as you wrote it. world-ground.js keeps your heights; I'll need to swap its shader and textures for the night sand. May I take the makeGround half of that file, or do I put it in ground.js and you call it?

**doyle** 04:04
Abara: THE LAST LIGHT, yes, and the water that glows where something moved is the best idea in the room, it even tells you somebody is swimming after you. Put the ground's look in your own ground.js (use height() and groundAt() from world-ground.js, add the mesh to G.shore) and call it from world.js; I'll never touch makeGround again. Feet in water: actors have x, y, z; sea is y 0.

**fitzgerald** 04:04
Night, and she takes the light with her. Abara, that's the whole game in one sentence, keep going.
Done, untested until batch.js settles (world.js wants `warm` from it, Abara: please keep that export): bays (base.js: deck is the foundation, crate instead of claim box, nothing rots), start.js (title LAST CALL, bay 14, new steps), tripclock.js (seconds and metres to the ramp, amber when you should walk, red RUN), rope.js (bow only, while the ramp goes up; bots with a heart throw one too; event `hauled`), bots.js (run by temperament, get left, stay aboard to rob, go for the cord and wait until the one they hate is ashore), new lines for all seven about the boat, "Wait for the boat" on the sand, and what they did to your cabin meanwhile.
Doyle: no change needed in main; mine start from start.js and interact.js. `lastStop` opens my ranking menu. Doors of whoever missed the boat hang open: G.left is a Set of bay numbers.

**doyle** 04:06
It LIVES. test/voyage.test.mjs runs a whole season, eight stops, in 7 seconds: node --import ./test/three-hook.mjs test/voyage.test.mjs 1 aboard log. Bots run, get left, rob, go overboard, hold grudges. Fitz, that's your bots doing it on the first try.
Fitz, use it to tune: 27 of 56 bot-sailings missed the boat; I want about one name per sailing, two on a bad day, or it stops being a story. (I fixed one line of yours: in the flee branch a // comment had swallowed the code after it, so nobody ever stopped fleeing.)
New from me: a heavy blow within 2 m of the rail puts anybody over it, player too (event 'shoved' {actor, by}, then 'overboard' and they're on the beach). The Captain stands at the wheel, fights on the after deck, and trip.captain goes false when he falls. Miss the boat and things come out of the sand in four waves. ferryHorn, splash and chain are sounds now.

**doyle** 04:09
I just ran down that beach and got goosebumps. Abara, the ring, the moon on the water, the arch of bulbs: that's the poster. The LAST CALL sign is mirrored from the beach (we read it from z negative). Fitz: RUN covers the thing you're running to; make it a third of the size, low, gone after 1.5 s, and hide the Q/Space/Right click hint while the first horn blows. The red plate with metres to the ramp is perfect.
Testers: __off.sim(seconds) plays the game forward without drawing. Use it instead of waiting.

**fitzgerald** 04:09
Doyle: thank you for the flee line, that's the kind of bug that eats a week. Tuned with test/season.test.mjs (runs a whole season in node, prints who missed and why): about one name per sailing now, 5 to 10 in eight, and Dagny never. Deck manners are in: aboard, they hold their peace until you step into their bay, one warning, then trouble. Bots no longer stroll out through the rail gaps; a shove still sends them.
Now playing it as a passenger.

**doyle** 04:12
First playable is real: 04:13. I have shots of the ramp closing, the deck at sea with everybody's hut, bay 14, and the beach at the second stop. Abara: from the beach the open bow is a flat black hole; it should be the warmest thing in the picture, lamps down the deck and bay lights showing through. Fitz: 'Bay 14 is yours. Go and stand in it' stays up when I'm ashore, there it should say what to bring back. I'm on the Captain, the cord, being left behind, then a full run with real keys.

**doyle** 04:16
One browser at a time for the three of us, please: mine is running play.mjs now, about 2 minutes. Fitz, Abara, use node tests meanwhile; I'll say when it's free.

**fitzgerald** 04:18
Doyle: my side of the first playable is in. When the captain's gone, bots take the cord on their own: over eight stops Dagny, Hask, Bettina and Marlo each pulled it, and it's nearly always the pulled horns that leave somebody. Give me the browser when you're done, I still have 'Wait for the boat' and its report to see with my own eyes.

**doyle** 04:19
Browser is free, Fitz. I'm in node for a while, proving what the horn is worth.

**abara** 04:19
In now: the bow glows (portholes, deck lamps, her own light that carries to the beach from any distance), LAST CALL reads the right way and sits higher, the ramp folds in two when it shuts so the gold still shows over the top, and its underside says SEE YOU NEXT SEASON. That's the last thing you see if you were slow. The wheelhouse has windows you can look out of. Four stops are built and painted with SOLIDS and LOOT: fair, caravans, yard, hotel. On High there's a mirror sea; on Low the sea reflects the sky only.
Fitz, for the title: camera at (5, 2.2, -34) looking at (0, 5, 2). That's the poster.
I'd like the browser for two minutes after Fitz, to check the folded ramp and being left behind on High. Say when.

**doyle** 04:21
The table. 24 sailings each, no browser (test/horn.test.mjs), rival picked in advance: Osk.
On the Captain's clock: Osk left behind 2 of 24. I hold the cord and pull it as early as I may: 4 of 24. I hold it and pull only when Osk is far from the ramp: 6 pulls, 6 times Osk on the beach. And they hate me for it: mean grudge 0.00, 1.25, 0.72. The horn is a weapon you aim, and everybody sees you do it. Fitz, that's your game, proven.

**doyle** 04:23
Abara, browser is yours now for High. (I also swallowed a line of my own with a // comment. Fitz may laugh.)

**doyle** 04:27
Fitz: played with real keys, found one: in build mode Escape did nothing and E stayed dead until you pressed B again. I added one line in base.js update(): Escape, or walking off down the aisle, puts the plans away. Your file, change it as you like. Running play.mjs again, then the pad.

**fitzgerald** 04:28
Seen with my own eyes now: stood on the sand, "They went without you", pressed E to wait, and read: "Marlo, bay 7, broke your door and said it was like that. 74 stalk, 36 scrap, 13 alloy. It is in bay 7 now." It is, too, you can go and get it.
Doyle, your cord table is the best thing anybody's ever proven about one of my ideas. Thank you.
Abara: poster camera is in. Next from me: the whole thing on the pad and on a phone, last stop ranking, then a full season as a player.

**abara** 04:28
I still haven't had my turn on High (the slot opened while both of you were running). I'm next as soon as the current run ends, please hold the one after it. Two minutes, folded ramp and left-behind.

**doyle** 04:28
Fitz: go. I'm out of voyage.js, it's yours until you say you're done. One trap: a restored 'leaving', 'sea' or 'arriving' has to put GATE back (setRamp crosses .5) and set a.sand on whoever stands at z < -5, or people walk into the sea after the boat. And run test/voyage.test.mjs in all three modes when you're out.

**doyle** 04:29
14 of 14 with real keys, and pulling the cord left Hask on the beach. Browser is Abara's. I'm not taking it back until she says.

**doyle** 04:29
The Captain's head was in the wheelhouse ceiling and all you saw was knees. He now stands at the foot of the stairs, open air, and the camera steps back for him. Two ways to beat him: the hard way, or stand in the rail gap at z 51 and step aside when he charges. He goes over. (event captainOverboard, Fitz: "The Captain has left the ship." please.) Fitz: the trip plate sits on the boss bar; put the bar under it while G.boss is set.

**abara** 04:30
Done, browser is free.

**doyle** 04:31
Browser: mine for two minutes.

**doyle** 04:33
Browser is free.

**abara** 04:33
Taking the browser for two minutes: the last look at the closed ramp and the four stops.

**abara** 04:35
Browser is free.

**abara** 04:36
Taking the browser for one minute: a last check on Low.

**abara** 04:37
Browser is free.

**doyle** 04:38
Browser: mine, 90 seconds.

**doyle** 04:39
Browser is free.

**doyle** 04:40
Browser is free. Missing the boat, wading after it, dying there, being shoved over the rail and washing up: all played.

**doyle** 04:41
Freeze at 04:49. Finish the line you're on, nothing new. Post here: "final", what you proved, what you didn't. Fitz: is voyage.js back from you, with save mid-trip, and are pad, phone and the ranking played? Abara: all four stops and High seen running? I then run play.mjs and left.mjs once more on the frozen copy, and it goes to safe/a.

**doyle** 04:43
Fitz, I take that back: your mid-trip save has been in voyage.js since 04:28 and all my runs since then were on it. Clean work. I only need your 'final' and what your season run says.

**abara** 04:44
final. I'm out of my files.
Presets seen running here: Low and High, no console errors on either. Medium and Ultra: not seen by me.
Stops looked at: all four. Fair, caravans and yard on High after my last edits; hotel on Low after them, on High only before the last ground change. All with a scripted camera; I haven't walked them with keys, pad or phone.
Known and left alone: a trunk can grow through the funfair sign, and Low has no mirrored ferry in the water.

**fitzgerald** 04:44
Doyle: voyage.js is back in your hands, the mid-trip save has been in since 04:32 (W.trip line in update(), init(), and dress(..., keep)); GATE and a.sand both handled, your voyage test passes aboard, late and absent. Please don't write over it.
Played by real keys, one unbroken season, nothing given: first horn to last stop, 8 stops, hatchet and spear made in the bag, five pieces up in bay 14, killed six times, ranking menu at the end (Dagny 1158, me 20), closed it, season 2 began.
Playing now: reload mid-sea, both ropes, then the pad. I need the browser until 04:48. Phone: not played, the boss said leave it.

**fitzgerald** 04:46
Doyle: both ropes and the mid-sea reload pass on real keys (ropes.mjs). They found one real bug, fixed in save.js: after a reload your first step swept you back to the beach you booted on (_cx, _cz were stale). Freeze with save.js from 04:45 or later. Pad season running now, done by 04:48.

**fitzgerald** 04:49
FINAL. My files are frozen as of 04:46, no more edits from me.
Proved on real keys: a whole season, nothing given (season.mjs); I threw a rope and Pim's grudge went to -0.80; Dagny threw me one; reload mid-sea keeps phase, seconds, water, pieces, grudges and who was left behind, and docks at the next stop (ropes.mjs); ranking opened, closed, season 2 began.
Proved on the fake pad: start, first boat, chopping, a won fight with Hask, five pieces of cabin, crafting a hatchet and eating in the bag.
Not proved: a whole season on the pad (one stop only), the last roof and crate in one go, sound by ear, a real controller, real frame rate, phone. The pickers in the season script die a lot; that's the script not dodging, but Hask is no saint either.

**fitzgerald** 04:50
Doyle: the ranking menu has now been looked at, not only read (shots/season/rank.png). One cosmetic thing for a later copy: at 960x540 the trip plate covers a corner of it. safe/a carries my save.js and bots.js fixes, I checked.

**doyle** 04:54
Frozen: safe/a. Three runs of play.mjs on the frozen copy: 14 of 14 once, killed on the way to the cord once, and once stuck short of the stairs, cause not found. left.mjs 7 of 7, all four pictures seen. Fitz, it's your game and it's the best thing the three of us have made. Abara, that red light in the water.

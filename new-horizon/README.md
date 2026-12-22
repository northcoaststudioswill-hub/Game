# New Horizon

A third-person survival game. Ezra, his wife Noor and their daughter Ila are crossing to Lumen on the colonial ship New Horizon when something glowing passes under the bow and the hull splits. The ship takes 8 minutes to sink. Afterwards, whoever survived washes up on an island to wait for rescue. Who is on that beach depends on who you saved.

This folder holds the first playable slice and the design data behind it.

## Pages

| File | What it is |
| --- | --- |
| `deck-plans.html` | Deck-by-deck ship layout, flood timeline, lifeboats, start and family spots |
| `manifest.html` | All 60 people aboard: story, secret, why they were chosen, island role, ties |
| `gallery.html` | All 63 characters in 3D on a turntable: expressions, actions, lineups, looks and stories |
| `opening.html` | The opening: a date in the Crystal Ballroom, then the blast below decks (5 to 8 minutes) |
| `flood-test.html` | Playable slice: all five decks, E (engines) to A (boat deck), flooding in third person, with lifeboats |

Each page is self-contained. Open it in a browser (it needs internet for fonts and three.js).

## Editing

- People live in `data/roster.js`. Edit there, then rebuild.
- Page sources are in `src/*.src.html`. Images are in `src/assets/`.
- Characters are built by `src/people.js` (shared by the opening and the flood test). Looks come from each person's `look` in the roster.
- Build: `python3 build.py`. This inlines the roster and images into the pages.

## Design decisions so far

- Web 3D (three.js), third person, stylized look from the reference art: deco gold, steel, sunset.
- Earth-like world, never named. The Ithari are reluctant hosts. The sinking is linked to them.
- Everyone aboard is a civilian. The divide is money, skills and papers.
- 60 people: 8 sponsors, 14 settlers, 18 skilled workers, 10 refugees, 10 crew. Refugees were not prioritized.
- Sinking: 8 minutes, fixed beats plus random events. Brutal difficulty.
- Rescue: lead up to 3 plus family, point people the way, calm the panicking, push through crowds (remembered later).
- Noor's behavior varies by run: waits, flees, or goes looking for Ezra.
- The sinking is an Ithari extremist bombing. Everyone aboard knows it. Rafael the cook is Ithari, aboard on forged credentials; found out later.
- In this slice Ezra can die, and how the night ends depends on where he is: sealed in below he drowns; near a breach, an air gap, a stair or the open deck he may get out. The wider game still needs him to reach the island.

### Set pieces and failure (latest round)
- **Capsized ballroom** (nights when she rolls): late in the sinking she goes over with you on the boat deck. You come to on the ballroom ceiling. The dome is a hole under your feet with the sea coming up through it, the tables hang overhead, and the doors are 4.6 m up the forward wall. Under the doors, hold E: you boost Noor (or any adult with you), the others are lifted up to her, then she pulls you up. Alone, you tread water until it lifts you to the sill, and treading costs breath. A table tears loose overhead on the way. Test hook: `__api.capsize()`.
- **Co-op with Noor**: she boosts and pulls in the ballroom, forces jammed doors with you at full strength, and hauls you back over the rail when you're hanging off the steep boat deck (hold E).
- **No checkpoints on a real night**: if the water takes you, the next attempt is a new night. It has a different sinking mode from the last one and a different starting place, and it's just as hard. The drill still respawns. Nights are counted in `nh.nights`; the last night is kept in `nh.lastNight` so it isn't repeated. The flooded-stairwell swim can now kill you.
- **Slow-motion near misses**: a beat of slowed time, muffled sound, desaturation and a vignette when the collapse is right behind you, the door slams, the chandelier misses you, the dome comes down on you, or a ballroom table drops beside you. Cooldown 7 s.

### Character decisions
- Deaths are quiet: you only know about the ones you saw. Everyone else goes into "You don't know" on the end screen.
- How Ezra treated people (shoved, calmed, led out, pointed the way, lost track of) is saved for the island, and counts double for Amos.
- Rafael is never caught during the sinking. When the island finds out is left open, since focus stays pre-island for now.
- Ila wanders if you let go of her (Q) or get separated from her.
- Ezra (Will) talks a lot: a stream of short, wry thoughts.
- Amos (Marcus) is Ezra's one old friend aboard. Ila has no friend aboard.
- Noor is a partner who suggests routes, argues, and comforts Ila. (The user said "Idk", so this is the default.)
- Most people moving to Lumen do not feel well about the Ithari, and say so; "Basin people" and "Ithari" are used interchangeably. Ezra does not either, but from experience and things that happened, not blind hatred. He may carry some hatred; it is complicated, and his thoughts should show that rather than easy guilt or easy blame.
- Openly Ithari or mixed aboard (placeholder, Will to confirm): Samir (Ithari), Marisol and Ines (mixed). Talia is secretly mixed. Zuri and Bao are wrongly suspected.
- Ithari: mixed and human. The extremists are few; the hosts are reluctant, some kind, some cold. Rafael is torn.
- Beach leadership goes to whoever survived: Merriam, Renaud or Amos. With Amos alive, Ezra is his right hand.
- Open: whether Amos's signed-off welds ever come out.

### Graphics and movement decisions
- Art direction is painted realism: real proportions and faces, with soft, painterly light and color like the reference photos. Photoreal is not the goal.
- Camera: close over-the-shoulder with handheld sway that grows when moving, out of breath or lurching. It pulls in tight underwater.
- Movement: panicked people run in a stumbling sprint and glance back. Injured and elderly people limp, and helpers put an arm around them. People wading lift their knees and hold their arms out of the water.
- Aftermath: people come up soaked and shivering, and cough after nearly drowning.

### Character models
- **Proportion style:** `NH_PEOPLE.setStyle('painted' | 'heroic' | 'storybook' | 'current')`. Will picked **painted realism** from the style sheet: slightly smaller heads, longer necks, broader shoulders, slimmer limbs. It is the default.
- **Builds:** slim, average, broad, heavy and elderly. Each sets its own chest, waist, hips, shoulders and limb thickness, and the elderly stoop. The build comes from `look.build`, age or traits (`strong` gives broad), or is seeded from the person's id. Ezra is average and Noor slim.
- **Faces:** every person has twelve sliders (nose length, width and bridge, jaw, chin, brow, eye size, tilt and spacing, lips, mouth width, cheekbones), sculpted into their own head. Ezra, Noor and Ila are set by hand. Everyone else is seeded from their id, or set with `look.face`.
- **Painted skin:** the face only gets blush on the cheeks, warmth at the nose and ears, and shadow under the eyes, with freckles on some people and age spots on the elderly.
- **Expressions:** grief, anger and love join calm, worried, fear, relief, smile and laugh. Brows pinch, cheeks and lower lids lift in a smile, the chin trembles in fear and grief, and the lips press thin in anger.
- **Costume:** gentlemen in evening dress wear tails, an ivory waistcoat and a white bow tie (or their own tie). Ladies in gowns wear opera gloves, and their skirts have a train. Crew wear double-breasted jackets with brass buttons and a standing collar.

### The ship, rebuilt in place (same deck plans)
- **Ballroom (opening):**
  - fluted cream columns with gilded bases and capitals
  - a gilded arch over every window bay, with coloured glass fans
  - a coffered soffit carrying a balcony, with turned balusters and guests looking down
  - a stained-glass dome
  - a lacquered grand piano with its lid propped open
  - a proscenium with pilasters, a gilded crest and red velvet curtains
- **Cabins and corridors:** damask wallpaper on the atrium deck, sage-striped paper on the cabin deck, brass handrails beside every cabin door, lamplight spilling out of open doors (it goes out with the power), a porthole in every cabin, and pictures that hang on pivots.
- **Steerage:** riveted, painted steel walls, two-tier steel bunks in the bunk halls and crew quarters, long tables in the ration hall with tin plates and mugs, and washing strung between the bunks.
- **Outside:** a shaped hull with a pointed bow and rounded stern, plate seams, antifouling red below a white boot-top line, and the gold sheer stripe. The funnels are round and banded in navy, gold and black. A foam wake fades as she loses way.
- **Progressive wreckage:** as she lists, loose things slide to starboard (faster in a lurch). Ceiling panels sag on their hinges, then drop with a creak. Every window and glass wall crazes. Corridor pictures swing off true.

### The look (`src/post.js`)
The browser version is pushed toward a Belle Époque painted look. `NH_POST.render` replaces `renderer.render` on the opening, sinking and gallery pages:
- **Light and shadow:** ambient occlusion computed from depth, bloom with a faint anamorphic streak, light shafts from the chandelier, porthole or nearest lamp, and film grain with a vignette.
- **Oil paint:** a Kuwahara filter flattens surfaces into strokes while keeping edges sharp.
- **Colour grade:** lift/gamma/gain with split toning. `NH_POST.look('gold' | 'sink' | 'storm')` sets it: warm gold in the ballroom, colder and darker below decks, storm grey on the boat deck. Cold and breathlessness drain the saturation.
- **Reflections:** `NH_POST.envMap` bakes a lit room so brass and glass reflect something. `NH_POST.Mirror` gives the ballroom dance floor and the flood water planar reflections.
- **Camera:** depth of field focuses on Ezra and tightens during conversations, close moments and cutscenes. A letterbox slides in for conversations and cutscenes.
- **Performance:** if the frame rate drops, effects switch off in this order: oil paint, water mirror, depth of field, light shafts, occlusion, then the whole stack. Add `#hq` to a page's URL to keep everything on, for screenshots.
- **Faces and clothes:** heads are sculpted at three times the old resolution, with a nose, nostril wings, lips, a philtrum, smile lines, temples and a squarer jaw on men. Skin has a fine pore texture. Wool has a twill weave, drape, stitched side seams and creases at the joints. Gowns have pleats and a lace hem.

### Animation layers (`src/anim.js`)
Greybox stays the movement base. `NH_ANIM` adds on top of the pose `bend()` produces, so updating Greybox never breaks it:
- **Locomotion:** leaning into turns, leaning with speed changes, a settling step when stopping short. Coats and hair flick with the motion. On a listing deck everyone stays upright and widens their stance. Swimmers keep their heads up and tread water when still.
- **Body states:** crouch (**Z**), crawling under fallen beams, sidestepping through the gap left by toppled lockers, a planted foot on every stair tread with a hand on the rail, and carrying weight.
- **Interaction:** hand-holding that goes taut as you drift apart, hand over hand on a watertight wheel, a shoulder into a jammed door, squatting to lift a beam, leaning back to pull someone out of the water, bending to pick things up, and the flashlight held out in the left hand.
- **Crowd:** four kinds of panic. When the ship lurches or the hull breaks, people cover their heads, duck, grab the rail, point and shout, or flinch, each one differently.
- **Faces:** mouths move in syllables with pauses while someone talks (any `say()` speaker), with nods and brow lifts. Eyes dart, and listeners in the opening watch whoever is speaking.
- **Opening:** guests sip and laugh, two waiters weave between the tables with trays, the pianist's hands move along the keys, and the violinist bows.

### Skeleton (from Greybox)
`src/rig.js` ports Will's Greybox joint rig (Game repo, `greybox/`, branch `claude/character-skeleton-joints-wxvufu`). It uses the same joint names and hierarchy and the same conventions:
- **Joints:** pelvis, spine1 to spine4, neck and head. Each side has a collar bone, shoulder blade, shoulder, elbow, forearm twist, wrist, hand and three joints per finger, plus pelvis side, hip, knee, ankle, ball of the foot and heel.
- **Shoulder rhythm:** the shoulder blade and collar bone share each arm lift.
- **Finger curl:** relaxed while walking, fists when running or panicking.
- **Foot roll:** the ball of the foot bends as the heel lifts.
- **Ragdoll:** 20 point masses held at bone length and braced across the chest and hips, then every bone aimed at its particle. It's used for crowd knockdowns, shoves, the hull-break lurch, drowned bodies and the opening blast.

Every character is still built by `people.js` and then rebuilt onto this chain with no mesh moving, so all existing poses keep working. The family (and the single gallery view) get real jointed fingers. The crowd keeps a simple hand to save draw calls. The city, shapeshifting, powers, mount and tail stay in Greybox.

### Greybox is the movement system
To bring in changes from Greybox, run `git fetch origin claude/character-skeleton-joints-wxvufu`, then `python3 tools/sync_greybox.py`, then `python3 build.py`. The sync script copies the listed Greybox functions unchanged into `src/greybox-moves.js`: `pose()` (the gait), `airLegs` and `airArm`, `curlFingers`, `shoulderRhythm`, the knockdown and get-ups, the stagger, the dazed pose and the stumble. `src/rig.js` binds them to each figure. To use more of Greybox, add the function names to `FUNCS` in the script.

### Water and world
- **Ocean:** storm waves with foam on the crests around the hull.
- **Splashes:** from footsteps, fast wading, bodies falling and doors bursting.
- **Underwater:** caustics on the flooded floors, plus light shafts and floating particles when your head is under.
- **Slosh:** a wave runs along the water on each lurch.
- **Debris:** you push it aside as you wade.
- **Materials:** brass shines, and damp tide marks climb the walls and stay.
- **Camera:** soft focus on close moments, a slow lens breathing, and blur on lurches.
- **Clutter:** spilled drinks, toys, coats, hats, books, shoes, umbrellas and papers left everywhere, with cabin doors left swung open.

### Menus, drill and options
- **`menu.html`** is the title screen and the hosted link's main page:
  - **Begin the evening** starts the opening.
  - **Practice drill** runs the tutorial.
  - **Chapters:** Drill, The Date, The Sinking.
  - **Journal & people:** clues found, who remembers you from your last run, plus the manifest and the gallery.
  - **Options:** Less motion, Easier mode, mouse look speed. They're saved in the browser (`nh.opts`, `nh.sens`).
- **Practice drill** (`flood-test.html#tutorial`): a 12-step morning lifeboat drill on Deck D, with Otto running it. The steps cover walking, leading, sending people ahead, calming, lifting a beam, vaulting, carrying, the axe, the flashlight, diving and the hatch ladder. Each step completes only when you do the move, and the drill then leads into the evening.
- **One continuous game:** the opening's end card counts down into `flood-test.html#from-opening`.
- **Less motion** turns off camera shake, sway, handheld drift, lurch blur, lens breathing and soft focus. **Easier mode** gives longer breath, slower drowning and wading, half the cold, about 1.6 times longer for calls for help, and a slower sinking.
- The pause menu (Esc or P) has the same two options, plus New run and Main menu.

### Automated playtest
`python3 build.py && node tests/playtest.js` plays every page, menu and mechanic headlessly and prints PASS or FAIL for each check, exiting with code 1 on any failure. `node tests/playtest.js drill carry` runs only the checks whose names contain those words. three.js loads from `tests/vendor/` (r149, MIT), so the playtest runs offline.

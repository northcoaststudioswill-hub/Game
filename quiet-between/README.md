# The Quiet Between

Third-person action RPG. Story canon: [`LORE-BIBLE.md`](LORE-BIBLE.md) (v2.1, copied from Will's claude.ai doc; the doc is the master).

## Prototype

`prototype/` is a playable browser slice (Three.js). The source is `prototype/src/` (engine, systems, levels) plus the lifted levels and systems in `game/levels/` and `game/systems/`. `node prototype/build.js` stitches them into `prototype/game.js` and `prototype/play-single-file.html`; then serve `prototype/` with any static server (e.g. `python3 -m http.server`). `cd web && npm run build` makes the Vite build in `web/dist`, which is what the published artifact is made from. Edit `src/` and `game/`, never `game.js`.

Ten places, picked on the title screen (or by link: `#ox`, `#berth`, `#midwatch`, `#struck`, `#tug`, `#harbor`, `#terra`, `#landing`, `#run`, `#daily`).

### Chapter One, "A Loud Knock" (`#ox`)
- Tender, a Cordon Commander in a boarding suit, helmet on, with Sergeant Ledger and Trooper Quill.
- Ore hold one: first fight; crates are loose mass you can kick into people.
- The manual pressure door: slam it on a hijacker.
- Ore hold two: Quill dies. Gunners telegraph a red line; dodge through it.
- Engine hall: the engine trick. Cut the burn (zero g, they float, her mag boots hold), then light it (3 g, they slam down). It spends the Patient Ox's stopping fuel.
- The bridge: Derya Karaca, the flyby past Meridian, a Listening dish destroyed, "what's happening under Lowmarket?", and the hook.
- After every fight she checks her line the way her father taught her: hands, clip, breath. The corner shows how many are DOWN.

### Chapter Two, "The Roll" (`#berth`)
- Day 1. Quill is read onto the Roll (narration), then the reception in the Berth Hall: the old bridge of the Patience, Harbor held still in the great round window.
- A dialogue level. Choices (tap a button, or press 1-3): Marguerite's statement for the newsfeeds (gracious, clever, or silent); Tobias proposes her for Steward; she asks him about Lowmarket and either lets it go or presses him (he handles her either way, and she lets it go).
- Optional talks: Speaker Gauge, Idris (Sami is writing a joke for Midwatch). Derya's sentence on the newsfeed. Forty days of medals. The Midwatch assignment.

### Interlude, "Medals" (`#medals`)
- Day 19, twenty-two days to Midwatch, on the Floor of Meridian (the same promenade as `#meridian`, in a new state: no trams, the Council has her afternoon). Idris walks with her and fights beside her.
- The Council's photograph at her statue in the Floor Gardens. Marguerite Lindqvist wants a line for the feeds: print the names of the two hundred who held the bearing, tell them the chin is wrong, or smile and say nothing.
- Then a Structure courier is robbed on the promenade by Number Six reservoir. A League crew, down Spoke Seven on real dock passes, holding a sealed Section Eight survey. Fight one on the promenade (shove them over the rail: a body in the reservoir is out of the fight), fight two at Spoke Seven's foot against the League bosun, who charges down a red lane and says what he wants: the case read out on every feed, for Derya.
- The choice: hand the case back to Structure sealed, give it to Speaker Gauge's clerk for the Assembly (it comes back stamped routine), or break the seal and read it, and not understand it (fatigue, underlined twice). Every way, she never learns what it means before Midwatch. Saved on this device (`medals`, `medalsLine`).

### Chapter Three, "Midwatch" (`#midwatch`)
- Lowmarket on the Floor of Meridian, Day 41: the drum overhead lit by lanterns, the lightline dark.
- Sami Coldwright's joke on the hour; Tender lights the first lantern; the bell; the silent hour.
- The Section Eight keel fails: the yard floor tears open to space (water shielding, then stars). Decompression pulls everything toward the tear; falling beams are marked by red rings.
- Rescue: USE on a person and they hold on (three at a time); SHOVE the crate off the one who's pinned. BROUGHT OUT is the people brought through Bulkhead Eight; she says each one's name as they cross. The LOWMARKET AIR bar runs down.
- The seal: hold USE at the panel. Sami is on the far side. Idris is on the channel.
- The hook: the plates are bent outward. It wasn't hit. It broke.

### Chapter Four, "Struck" (`#struck`)
- The Vaults under the forward cap: empty pods in rows, the Roll on every wall. The inquiry is told in narration (Okafor's dish fragment, Idris's testimony, Derya's refusal, Gauge, Tobias's silence).
- Ruth Tender reads her daughter off the Roll; her line goes dark. In the cell, Ruth gives her the father's harness bell (it stays on her belt).
- The spoke lift car: four minutes from the Floor to the Spine, in chains (slower), against Ruslan Ferrier and two convicts. Gravity falls from 0.9 g to near zero as the car climbs, so hits late in the ride send people flying. The shaft slides past the port.
- Ends on the descent to Harbor and Miriam's line.

### The Drop, first salvage (`#harbor`)
- Harbor at 1.1 g (slower, heavier), yellow-grey sky, a storm wall on the sea, acid rain, lightning, Meridian a moving point of light.
- Convict suit (rank stripped). Crew on the radio: Sealer, Noor, Miriam.
- Salvage worth hours (alloy plates, cable, an empty preservation chamber, the lander's data core). SUIT FILTER drains; yellow canisters refill it; the lander's inside is sheltered.
- Taking the core brings the Gannet's lander down: a rival convict crew and their boss, Fletcher (placeholder name). Derya Karaca is their pilot.
- Fletcher charges down a lane that lights up red first (dodge out of it; if he misses he hits the wreck and staggers). At half health he calls two more crew off the lander and speeds up.
- Back to the pad to lift: the payout splits the hours between the tug, the Lindqvist concession and Tender.

### The Second Opinion (`#tug`), the hub
- The convict tug in orbit, Harbor below the windows. Crew to talk to: Sealer, Noor, Miriam, Ruslan (each has a few lines that rotate).
- Gear bench, paid in your hours: better filters (+40% life), plated suit (25% less damage on Harbor), a spare filter at the pad on every drop.
- Drop board: the coast lander or Terraforming Station Six. The Landing is on the board, marked FORBIDDEN.
- Hours and gear are saved on the device (browser storage). Each drop pays Tender's share into it.

### Crew loyalty and Anand's crate (on the tug)
- Talk to a crew member twice and they ask one question, once. The answer is saved and moves their trust:
  - Sealer: look the other way on the manifests (the tug's cut drops from 30% to 25%) or refuse (he sells the Landing drop to the wardens: extra wardens).
  - Noor: why Tender learns the names of the dead. Ask her cousin's name (Hala) and she leaves a spare filter at the pad on every drop.
  - Ruslan: why she didn't finish him in the lift. The kind answer and he comes down to the Landing with her and fights.
  - Miriam: read the pages or sell them. Read them and she shows a hatch at the Landing (one fewer warden in the forecourt).
  - Derya (on Station Six, if you beat her to the core): give her the condenser coil and she flies a decoy at the Landing (one fewer warden on the causeway).
- After the first drop a supply crate is in the bay: Anand Rao's never-filed Section Eight survey, and the WY 291 page where Rigger Tender declined to sign. Reading it puts the Landing on the drop board.

### Terraforming Station Six (`#terra`)
- Inland Harbor: processor towers into the cloud, a machine yard, a dead relay. Restore it and the processor hall opens, and its old automation wakes: loaders (heavy) and sentries (ranged).
- The station logs end with a Berth Council vote to cease operation; Miriam: it didn't fail, somebody turned it off.
- Derya's crew is racing you to the processor core on a timer; if she gets there first, she takes it.

### The Landing (`#landing`)
- The drowned first colony: glass domes half under a sterile sea, a rusting port crane, the causeway, the forecourt, the Record Hall.
- Miriam comes down (she doesn't fight; keep her close). Lindqvist wardens hold the causeway; the colony's old security machines wake in the forecourt.
- In the archive, the founding Charter and its fourth article: the descendants of those who kept the watch hold an equal share in the founding. And the truth of the Drowning: the leadership sealed the upper domes with the Tender work crews below.
- The Warden-Captain storms in; Miriam is shot and dies. Get the Charter out to the skiff through the storm.

### Meridian · Lowmarket by day (`#lowmarket`)
- **The district:** the market by the Number Four air plant, forty days before Midwatch, under the drum's daylight. It's reached by its own tram from the promenade.
- **The streets:** stalls with goods on their counters, busy crowds, and Bulkhead Eight standing open. Number Four's three fans turn behind their grilles.
- **The yard floor over Section Eight:** hairline cracks, and Structure's survey crew painting red rings round them ("rings are what you draw when you've decided to watch instead of fix").
- **Sami:** at the tea stall between shifts, with a terrible joke and a better one saved for Midwatch.
- **Idris:** on the bulkhead, wondering whether Sami did the spin joke.

### The Drop · The Outworks (`#outworks`)
- **The camp:** an Outwork League salvage camp on a dead shore, run as a fixed contract, with the same skiff drop, filter, haul, salvage, bunker core and extraction as other contracts.
- **The place:** patched canvas tents, hab domes, a salvage rig with its crane arm and lamp, League ships grounded on their skids, and the League's mark (a ring, quartered) on banners.
- **The people:** an Outworker crew in rigger suits, and their foreman as the boss, who charges.

### Meridian · The Spine (`#spine`)
Rebuilt 23 Dec: she flies like a ship, and the level runs the length of Meridian and out of the far end.
- **The route:** the lift car, the hub window, the Cordon docks (Cutter Twelve is cut loose), Foundry 2, the open truss with the Floor turning all the way round her, the line car (fifteen kilometres down the lightline), the aft cap lock, the end of the boom. She flies Twelve home.
- **Flight** (`engine/37c-zero-g-flight.js`, knobs in `ZGT`): full six-way attitude and momentum. She banks, loops, rolls, drifts when left alone, lands on any surface and kicks off it. About 25 blended poses; limbs trail her turns.
- **Controls:** stick or WASD fly, drag or right stick turns her. Up and down: look and fly, or R / V. Roll: hold DODGE and slide sideways, Z / C, d-pad left and right. SPRINT boosts; hold DODGE brakes; tap DODGE tumbles, or kicks off a wall. SHOVE held grabs and throws. Boosting into someone is a flying kick.
- **The thieves** (`levels/45c-spine-crew.js`): kicker, gunner, line-thrower, heavy, and Marit Drogue in the tow frame. Each attack has its own warning. Heavy frames are plated in front.
- **Finds:** a tin in the truss (+12 h), a mail bag outside (+18 h), the hoops. Bringing Twelve home the first time pays +30 h.
- **For scripts:** `QB_AFT.at('yard' | 'ride', metres | 'lock' | 'out')` jumps to a place (the talk reads `leg`, `pump`, `pumping`, `won` from it). `ZG.solid`, `float`, `gate`, `open`, `mind`, `hooks`. Checkpoints there may carry a `y`.
- **Not done:** no save part way; trusses and cables aren't solid; heaviest frames are the docks (over the phone target).

### Meridian · The Port Gallery (`#hull`)
- **Ports in the floor:** a public gallery in the hull, with round ports in the floor that you can stand on.
- **The view outside turns:** everything that doesn't turn with Meridian (stars, the sun, Harbor) wheels past under your feet once every 116 seconds. When the sun comes round, each port throws a shaft and a patch of light up onto the ceiling.
- **The Litter:** the drum's own debris trails it, falling behind very slowly. The dish the Ox clipped is somewhere among it.
- **The Listening:** the aft window looks down the hull's outer skin to the Listening's booms past the cap. Forty dishes, thirty-nine.
- **People:** they sit by the ports looking down.
- **Three things to see:** Harbor passing under a port, the Litter and the Listening.

### Meridian · Structure and the Vaults (`#vaults`)
- **Structure:** the old Constancy section's drawing offices. There are drafting tables under green lamps and survey sheets of Section Eight's keel frames (someone has been drawing circles on them). There are also plan chests, staff bent over their work, and Lindqvist's glass office.
- **Records:** tall cabinets, every drawer labelled with a section of the drum.
- **The Vaults:**
  - Rows of empty preservation pods with frost breathing off their lids.
  - The Roll cut into every wall, with Quill's name the newest and still bright.
  - The Keeper's lectern, a lamp left on.
- **Three places to find:** Structure, Records and the Vaults.

### Meridian · The Floor (`#meridian`)
A walkable prototype of the drum, built to the bible: 20 km long and 6 km across, 600,000 people, a turn every 116 seconds, 0.9 g on the Floor.
- **The street runs along the drum's length,** so it stays flat while the Floor rises on both sides and closes overhead six kilometres up. Drag down to look up at it.
- **The whole drum is drawn:** towns, reservoirs, parks, fields, air plants and roads painted round the inside, and lit windows at night. Near the street there's a finer patch where buildings and trees stand on the curve.
- **The axis:** the Spine as an open truss with the lightline glowing down its middle.
  - A day runs four minutes: full white light, amber at evening ("six hundred thousand people decide at once it's time to stop"), dim at night, then morning.
  - Street lamps come on, the Floor's windows light up, and the haze turns amber.
- **Spokes and caps:**
  - Twelve spokes in three rings, each with lift cars riding the four-minute trip.
  - Spoke Seven rises at the end of the street from its lift-station foot.
  - The forward cap stands behind the start, terraced, with the Berth Hall lit at its axis. The aft cap is lost in the haze 16 km away.
- **The Floor Gardens:** Tender in bronze, arm raised, chin too high ("the chin is wrong; everyone tells me like I did it").
- **Thrown balls curve:** two kids throw a ball straight up and it comes down a few metres spinward. The Coriolis force is computed from the real spin, and a trail shows the curve.
- **The street itself:** laundry strung across, kites riding the spin wind, people walking the promenade who watch her pass, lamp posts, and planters with trees.
- **Three places to find:** the Gardens, the kids with the ball and Spoke Seven. After that, the Floor is free to walk.
- **Scale:**
  - Number Six reservoir opens off the promenade, its water lying on the curve as the Floor climbs away beyond it.
  - Clouds form in the drum's air a kilometre up, between you and the far side.
  - Evening sweeps down the drum: the lightline turns amber from the forward cap to the aft, 20 km away, and the Floor's colour follows it.
- **Night:**
  - Districts light up block by block across the curve, so the far Floor overhead becomes a sky of lit windows.
  - Paper lanterns come on along the street's bunting, along with the lamps and the facade windows.
  - The Spine's work lights show as a line down the axis.
  - Hold T to run the day fast.
- **The forward cap, grand:**
  - Seven terraces step down the cap wall like an amphitheatre, with gardens on the shelves and windows in the risers.
  - The old Patience's bridge is set into the cap above the axis, its window band the Berth Hall's.
  - A grand stair climbs the cap from the Floor, lamps on both sides. At night the terraces and the stair light up.
- **The Floor up close:**
  - Buildings on the curve are laid out on a street grid, so streets climb away from you.
  - Rooftops carry water tanks and roof gardens.
  - A grid of street lamps comes on at night.
  - An elevated tram line runs on pylons beside the promenade above the rooftops, with trams on it, and more trams run the drum's length on the curve.
  - A footbridge arches over Number Six reservoir, following the curve, with lamps along it.
- **Connected:** Spoke Seven's foot, the hull stair off the promenade and the forward-cap tram take you to the Spine, the Port Gallery and Structure and the Vaults, and back. Each trip fades to black and you arrive at the matching spot.

### Contracts (`#run`): the repeatable core loop
- On the tug, the contract terminal (bay, next to the drop board) shows the next contract. Each is generated from its number: site type (wreck field, condenser yard, survey outpost), opposition (rival crew, old machines, Outworks poachers), weather (clear, acid rain, storm front: filters drain faster), cover, acid pools, salvage, and a site boss.
- Shape of a contract: clear the site, take the data core from the bunker at the back, then a boss and adds spawn between you and the pad. Get back to the pad to lift.
- Tier rises every two contracts closed (to 5): more enemies, more health and damage, and better pay.
- Bosses (crew boss, poacher chief, colony machine) charge down a red lane; a miss into cover staggers them.

### The drop loop: skiff, gear, daily contract
- Every Harbor drop opens with the skiff coming down out of the cloud with Tender aboard; she steps off when it lands. Extraction: she boards and it lifts.
- Second gear bench on the tug (right side of the mess): plasma cutter (opens sealed voyage lockers on contract sites), grapple line (SHOVE at an enemy 2-7 m away pulls them to you, through acid if you aim it), site scanner (light beams over salvage and lockers, longer warning before charges), mag-grip boots (longer dodge on Harbor, charges can't knock you down).
- Daily contract (`#daily`, and a terminal in the bay): one fixed grade-3 contract per calendar day. Best time and best haul for the day are saved on the device. A board in the bay lists the last eight contracts closed.

### Events, crew and tug refits
- Every contract rolls one event that fires partway through: a storm wall (40 s of blackout and fast filter burn unless you shelter in the bunker), a rival skiff landing its crew, a Lindqvist warden patrol, or a buried colony machine climbing out of the ground.
- Before a contract or the daily, pick who comes down: Noor (marks salvage, swaps your filter once), Ruslan (fights), Miriam (+20% salvage; gone after the Landing), or alone. Every second drop together raises that crew member's trust.
- Sealer's ledger (mess, by the table) refits the tug: long-range array (unlocks colony-ruin sites: old machines, 30% better pay), bigger skiff (second pickup ring by the bunker), med bay (faster healing on drops and one revive per drop), workshop (salvage worth 15% more).

### Haul and carry weight
- Salvage has weight: plate 30 kg, cable 40, data core 15, an empty preservation chamber 90, a locker's contents 25. Tender carries 120 kg (180 with the hauling frame from Sealer's ledger).
- Load slows her (up to 40% at the limit) and burns filters faster (up to 50%). Over the limit she can't pick anything else up.
- USE with nothing in reach opens a drop menu; dropped salvage stays where she puts it.
- Walking onto the skiff's pad (or the bunker pickup with the bigger skiff) banks what she's carrying, so a big site becomes trips. The HAUL bar shows the load.

### Movement and ragdolls (ported from Greybox)
From Will's Greybox movement engine (`Game` branch `claude/character-skeleton-joints-wxvufu`, `greybox/`), the parts that fit a close-quarters fighter on a heavy planet:
- Gaits: jog by default; SPRINT (Shift, or the SPRINT toggle on phones) builds speed over two seconds and leans her in. Reverse at a sprint and she skids. Stop after a long sprint and she catches her breath, hands on knees (sooner on Harbor).
- Vaulting: run at low, thin cover (0.35-1.35 m tall, up to 1.6 m deep) and she vaults it, hand on top, legs to the side: pods in the Vaults, market stalls, tables, low crates and contract cover.
- Wall bonks: sprint into a wall and she staggers; at a full sprint she's knocked flat.
- Ragdolls: Greybox's point-mass ragdoll (Verlet at 1/120 s, bone and brace constraints, floor friction). Every knockout is a tumbling body; bodies float in the engine trick's zero g and drift as the spoke lift climbs. Knocked flat by a charge or a wall, Tender goes limp, then gets up the way she landed.
- Dodging while moving is a forward roll. Her head turns toward the nearest threat; she leans into turns.
- Left out: shapeshifting, creatures, the dog and ocelot, ziplines, emotes, jumping and climbing (no vertical levels here yet).

### UI and UX
- Pause: Esc, P, or the II button (also pauses when the tab is hidden). Resume, restart from checkpoint, chapter list, a move list, and settings saved on the device: volume, music, camera speed, caption size, left-handed controls, vibrate on hits. Reset saved progress asks twice.
- Phones: the stick appears wherever the left thumb lands; icon buttons; STRIKE fills a ring while charging a heavy blow; USE names what it will do (TALK, TAKE, OPEN, CUT, BUY, DROP, READ...); vibration on hits where the phone allows it (not iPhone); left-handed layout mirrors stick and buttons.
- Tug panels: the gear bench, Sealer's ledger and the contract terminals open card panels with costs, what's fitted, a contract preview (site, opposition, weather, grade, pay, today's best) and the crew pick with trust dots.
- First time on the tug: a checklist (move, sprint, strike, shove, dodge, use).
- Readability: a bobbing marker over the next goal with an arrow at the screen edge when it's off-screen, a red bloom on the side a hit came from, a pulsing vignette at low health, and the filter bar blinks and beeps when it's low.

### Suits and materials
- Every suit is built from shared canvas maps for its kind: albedo detail, a roughness map and a bump map. Seams sink in, worn edges catch the light, and scuffs break up flat colour.
  - **Cordon** (Tender before the fall): clean plate, service piping and a ring badge.
  - **Convict** (Tender after Struck, the tug crew, the convict enemies): patched grey issue with a stencilled C-number instead of a name.
  - **Work** (hijackers, rivals, poachers): scuffed, patched and greasy at the knees.
  - **Civ** (Lowmarket): woven cloth with a hem.
- Hard plate has fasteners along its seams. Every suit has a collar ring, a brow over the visor, knee plates and wrist cuffs.
- Visors are mirrors with a light behind them. A small cube of the room around Tender's head is redrawn one face every couple of frames and shared by every visor and plate, so visors show the strip lights, the hazard paint and the Harbor horizon. You can turn this off with **Visor reflections** in the pause menu.
- On Harbor, rain soaks the suits: cloth darkens and plate turns glossy, more so in a storm, and they dry out under a roof. Grime builds up on Tender over a drop, and wading through acid leaves a yellow stain.

### Lighting, atmosphere and effects
- **Graphics setting** in the pause menu:
  - **High** (desktop default): HDR post chain with MSAA and two bloom passes, key-light shadows, and two live fixture lights.
  - **Medium** (phone default): post chain with one bloom pass, no shadows, and one fixture light.
  - **Low**: renders straight to the screen, as before.
  - `?gfx=low|med|high` in the URL overrides the setting.
- **Post-processing:**
  - Bloom on strip lights, visors, sparks and muzzle flashes, plus light film grain and a vignette.
  - A colour grade for each place: the Ox's sodium and rust, Meridian steel, Lowmarket warmth, the tug's tired light and Harbor's sick yellow.
  - When Tender is hit, the view warps, the colours fringe and the edges flush red. Acid tints the edges yellow-green, and low health drains the colour.
- **Lighting and shadows:**
  - The key light follows Tender, and characters, crates and props cast real shadows.
  - Every room has ceiling fixtures with a soft cone of light under them. Some are broken and stutter (most of them in the engine hall, the bunker and the lander).
  - A small pool of real point lights hops between the fixtures nearest Tender, so a flicker actually lights the room.
  - The ambient light takes on each room's colour: amber holds are warm, cold rooms are blue, red rooms run hot.
- **Harbor:**
  - The sky is blue and white as the skiff drops, and curdles to yellow as it comes down through the haze. It turns back on the lift.
  - A hazed sun, three layers of ground mist that drift on the wind, and grit and acid motes in the air.
  - On the horizon are the wrecks of the landing: broken colony-ship spines with ribs standing out of the grit, toppled towers, a fallen dish and fields of hull plate. They are layered lighter with distance.
- **Impacts:**
  - Streak sparks, and a flash on whoever takes the hit.
  - Dust when bodies, crates and Tender hit the ground.
  - Debris that bounces when someone is slammed into a wall or Fletcher's charge hits one.
  - Muzzle flashes, and bolts that spark where they land.
  - Acid splashes, a dust trail on skids, and footprints in Harbor's grit that the rain fills in.

### The world, lived in
- **Crowds:** people walk routes and pause at stalls. They turn their heads to watch Tender, flinch when she sprints past and step aside for her.
- **Lowmarket:** they carry lanterns through the square, and when the air goes they run for the bulkhead's far side.
  - Blocks of flats rise behind the shopfronts, with framed windows, sills, curtains, balconies and parapets. A few windows are lit.
  - Bunting with paper lanterns crosses the square and the lane.
  - Stalls have lit signs (noodles, filters, tea, lanterns, keelwork, cloth), and the food stalls steam.
  - On the drum overhead, the far districts show as soft clusters of lantern light.
- **The Berth Hall:** chandeliers down the hall, and waiters in white carrying trays. Guests and the tug crew turn to look at Tender as she passes.
- **Ship interiors:**
  - Every room has a path worn down its middle, chipped stencils (HOLD 1, BURN ZONE · CLEAR, WASH YOUR CUP…) and cable runs sagging between the ribs (cables, not pipework).
  - Consoles have live screens showing telemetry, scope traces and status boards.
  - Wall vents breathe out a little dust.
  - Holds and bays have netted cargo and spilt ore, and dust hangs in the air.
- **Harbor's ground:**
  - Real terrain: dunes and rises beyond the work site, weathered rock outcrops, salt crust near the shore and wet hollows.
  - Puddles reflect the sky and ring in the rain.
  - The sea moves with summed waves, and foam works at the rime line.
  - Grit blows low across the ground in gusts.
- **Space:**
  - Three layers of real stars, a sun that blooms and flares when you can see it through glass, and dust streaming past outside so you can feel the Ox moving.
  - Harbor has a lit day side, a night side, banded weather and a bright limb.
  - Meridian has lit bands, running lights and beacons on the Listening, and it's visible from the tug.
  - Haulers, cutters and tugs cross the view now and then.
- **Nothing reads as blocks:**
  - Every box has bevelled edges, characters have rounder parts, floors are deck plate instead of a grid, crates are ribbed, and the Harbor wrecks are riveted, rust-streaked hull plate.
  - Rocks and ore are smooth weathered lumps.
  - The bloom pass discards invalid pixels, so a single bad one can't spread into black blocks.

### Look polish for the playtest
- **Characters:**
  - Gloved hands, soft elbows and knees, and smoother limbs.
  - Each faction has its own visor: the Cordon's wide plate, the convict issue's slit, a work rig's squared port and a civilian's small round faceplate.
  - Each faction has its own silhouette: a crossed chest harness on convicts, a heavy shoulder and belt pouches on work rigs, and coats with no pack on civilians.
  - The idle pose breathes and slowly shifts its weight.
- **Animation:**
  - The walk cycle advances by distance covered at the stride the legs actually make, so feet stop sliding.
  - Every blow has a small wind-back, a fast snap to contact, a beat held there, then an unhurried recovery, with the body dipping into it.
  - Being hit snaps the head and torso back.
- **Materials:**
  - Bulkheads are 4 m panels with bevelled edges, a rail with an old safety stripe and drip stains.
  - Ceilings are ribbed with a grating run. Lowmarket's paving is rounded setts in mortar, and the shopfronts have rolled shutters, painted fascias and old bills pasted up.
  - Floors and ceilings get soft contact shading where they meet the walls.
  - The skiff, the wrecks and contract cover are riveted hull plate.
- **Camera:**
  - Tender sits just left of centre, over her shoulder. The camera sits further out in the open and closer in a hold or corridor.
  - It pulls in fast when a wall gets in the way and eases back out slowly.
  - In story moments it comes round to a low three-quarter angle on her, then settles back behind.
  - Depth of field softens the far background, more so in story moments. Stars through the glass stay sharp.
- **Effects:**
  - Rain streaks fade along their length, splash where they land, and gather and run on the visor in the rain.
  - Flames flicker with a hot root and engine glow.
  - Harbor's wreckage still burns in places, with smoke drifting downwind.
  - The Ox's engine hall and Station Six's processor hall breathe smoke.
  - Sparks leave an afterglow and cool as they fall.
  - Smoke lingers after wall slams, Fletcher's charge and gunfire.
- **HUD and menus:**
  - Worn-instrument panels with a lit top edge and amber corner brackets.
  - Ticked gauges with icons for health, the suit filter and haul, and monospaced readouts.
  - The title is set in serif capitals with a ruled kicker.
  - Overlays fade up through scanlines and grain, and buttons glow when hovered.

### Menus, onboarding and the UI suite
- **Settings from the title screen**, the same sheet as the pause menu. The pause menu shows which chapter you're in and your current objective. It also has **Restore default settings**, **Replay tips** and **Reset saved progress** (which needs a second tap).
- **The pause freezes the game clock**, so timers and story beats wait for you.
- **First-time tips** appear once each, when they become useful, and the save remembers them. They cover:
  - pausing
  - counters (a red ring)
  - takedowns
  - heavy blows
  - throws
  - vaulting
  - getting winded
  - acid
  - carry weight
  - the carry limit
  - the suit filter

  You can turn them off with **Show tips**.
- **The move list** is grouped into Fighting, Moving, On Harbor and Menus. The control hints on the title screen mention vaulting, rolling and pausing.
- **The end screen has a Next button:** the next chapter after a story chapter, or back to the tug after a drop.
- **Phones:** on short landscape screens the health, filter and haul panel goes compact, and the tug checklist narrows to stay clear of the buttons.
- **`tests/ui-suite.js`** runs 130 checks with Playwright: the title, every setting (applied and persisted across a reload), pausing, tips, tug panels, choices, death and retry, the end screen, and layout checks for HUD overlaps on iPhone portrait and landscape and on Pixel.

### Faces, streets and fight feel
- Faces and helmets: a face behind every visor (the glass is half-clear and still reflects the room), skin tones across the cast, helmet seams, and a stencil on the side by who issued the helmet (Cordon chevron, work-rig hazard stripes, convict number). Civilians on the Floor go bareheaded, with hair (short, long, a bun, cropped) in a range of colours. Ragdolls keep the same head.
- Meridian street level: shopfronts with shutters, painted boards (TEA · NOODLES, COLDWATER BATHS, BARBER and the rest, lit at night), awnings with valances, doorways with steps, benches, kiosks, cracked and patched paving, puddles that hold the drum overhead, and laundry strung across between the blocks. Merged by material, so a handful of draws.
- Fight visuals: an arc on every swing (bigger and orange on a heavy), a flash where a blow lands, the floor answering when somebody hits it (stone dust and grit on Meridian, sparks on deck plate, grit on Harbor), heavier ragdolls with a thud, and the last blow of a fight slowed so you see it land.

### The Record and the world's voices
- The Record: a codex of 35 entries in Tender's voice (places, history, power, culture, the Drop), all from the Lore Bible. Each place teaches what she'd already know there; Landing logs and things you look at teach the rest. Read it from the pause menu or the terminal in the tug's quarters.
- Things to look at: a Long Stoppage plaque, her own recruiting poster, a Silence shrine with forty paper dishes (one torn), a tram map on Meridian; a price board in hours and Structure's survey paint in Lowmarket; Sealer's licence, Noor's Midwatch poster, the view and the crate stencils on the tug; the League mark and a notice board at the depot.
- Voices: Floor notices on Meridian's public address, other convict tugs on the Harbor band, Meridian news on the tug between drops.

### Combat
- STRIKE throws strings of four, never the same string twice running: jab, cross, hook, body hook, elbow, low kick, headbutt, and a knee, push kick or roundhouse that puts him on his back. Hold STRIKE to charge a heavy blow, release to swing it.
- SHOVE grabs and throws anyone who isn't heavy (heavies once they're staggered and hurt). Thrown bodies bowl others over and slam walls.
- DODGE late in a windup (red ring) to counter. STRIKE a staggered, nearly beaten enemy to finish it (four finishes).
- Heavies and bosses have a balance bar under their health. Every blow fills it; full, they're open to a finish.
- Two close in at a time; the rest stand off and circle.
- Acid pools on Harbor burn anyone in them: knock enemies in, stay out yourself.
- Enemies spread out to flank; gunners move to cover; crews call it out.

Controls: phone has a left stick and STRIKE / SHOVE / DODGE / USE; drag the right side to look. Keyboard: WASD, Shift sprint, drag mouse to look, J strike (tap again to chain), K shove, Space dodge, E use.

Debug: `?auto` skips the title. `window.QB` exposes state for scripted playtests.

Moves: STRIKE chains strings of four. SHOVE a staggered enemy to throw them; DODGE late in an enemy's windup (red ring) to counter; STRIKE a staggered, nearly beaten enemy for a takedown.

Sound and music are synthesized in the browser (no audio files). SOUND button or M toggles it.

`play-single-file.html` is the same game in one file that opens without a server.

Draft dialogue is in `game.js` (search `say(`); every line is a placeholder for Will to rewrite. Invented names to check: Fletcher and the tug Gannet (checked against the Sootborn branch: no clash).

### Title screen, safe mode and the Meridian skin (30 Nov)
- The title shows Meridian from space: the six joined hulls turning once every 116 seconds, the Berth Hall's round window lit in the forward cap, the Listening's dishes past the aft cap (one missing), the Litter trailing, Harbor below. `game/systems/title-view.js`.
- Menus and HUD in the Meridian old-voyage style: riveted enamel plates, lantern amber, tram-destination objective sign. The chapter select is a tram map with three lines: The Hero, The Floor, The Drop.
- Every device loads the anime model. On phones its textures are shrunk to 512 px as it loads so it fits in an iPhone's graphics memory. Safe mode (after a crash, or `?safe`) falls back to the procedural anime Tender; `?novrm` forces that anywhere.
- Safe mode: if a page dies within 20 s of starting (a phone out of graphics memory), the next load comes up at low graphics with no anime model. `?safe` forces it. Script errors show on screen with a "Reload in safe mode" button.

### The spin, felt; Survey Station Fourteen; iPhone pass (30 Nov)
- **The spin.** On the Floor, Lowmarket, Medals and Midwatch, thrown fighters and ragdolls feel the drum turning (Coriolis, three times real strength so you can feel it): throw someone spinward and they come down hard and short; antispinward and they float and carry. Tender says so the first time. A SPINWARD plate under the health bar points down the spin.
- **Survey Station Fourteen (`#outpost`).** A Structure survey outpost on Harbor's coast shelf that is on no chart (Lore Bible: "survey outposts, some officially never built"). Three half-buried modules: bunks (a mug with tea dried in it), survey (logs: sea-wall footings measured, last entry two years old), core (a fresh Structure lock). Taking the core lights a beacon that calls the concession wardens; then Warden-Sergeant Ashcombe, who charges down a red lane and calls two more off the skiff at half strength. On the tug's drop board as "C · Station 14 · not charted". Council standing −1.
- **iPhone pass.** Phones redraw every canvas texture at 512 px or less before it reaches the GPU (`game/systems/phone-budget.js`): Meridian's textures go from 95 MB to 46 MB, Midwatch's from 78 to 38. `?fulltex` keeps full size.

### The Exile: story first, contracts as side work (30 Nov)
Following the Lore Bible's Act Two (Ch. 5-13): the drop loop is the Exile's texture, not its plot. `prototype/src/systems/02c-the-exile.js` holds the story drops in the Bible's order:
1. **First Salvage** (`#harbor`): the crashed lander, Derya flying the rival lander.
2. **Station Six** (`#terra`): Derya's race, Miriam's history lesson in the logs.
3. **Not on the Chart** (`#outpost`): Survey Station Fourteen (every site contested).
4. **Anand's Crate** (on the tug): arrives with the supply run after Fourteen; why her father died.
5. **The Landing** (`#landing`): Miriam dies; the Charter.
6. **Reported Killed**: the fortune, the tug, Yusuf's ships, a storm. Not built yet.

- The tug's drop board shows each story site as WORKED / NEXT / NO CLEARANCE; a story drop opens when the one before it is done. Sealer turns you away from the rest.
- Contracts, the daily and the Outworks stay open the whole time: hours, gear, crew trust. Nothing in the story needs a grind.
- After each story drop the crew have a beat on the tug (Noor's anger, Miriam's question, Sealer and the crate): the Bible's "story beats between drops".
- The title map has an Exile line (done stops filled, the next one lit, the unbuilt one dashed) and a Side work line.
- Working titles only: the Bible doesn't number or name the Exile's chapters.
- Safe mode now only follows a real crash: leaving a page on purpose (a chapter pick, travel) clears the flag.

### Deeper: First Salvage, the tug's window, hit feel, Midwatch (30 Nov)
- **First Salvage.** The Bible's "working stiff, bad at it": her first plate folds the wrong way and goes back in the grit (Noor: grab it by the seam); she reads her filter like a Cordon fuel gauge and Noor corrects her. Derya circles the site once before setting the Gannet down, and lifts it out after the fight. Fletcher has a third stage: at a quarter he rips a strut off the lander (longer reach) and charges twice in a row.
- **The window on Harbor.** In the cockpit (right seat): Harbor turning in the glass, storm walls, Meridian a moving point of light. Tender's thoughts follow the Exile: what's next on the board, the crate she's putting off, the Landing under the coast.
- **Hit feel.** Every blow has a weight (jab, cross, knee, heavy, takedown): the hit pause, a camera punch along the blow, a zoom on heavies and a low thud scale with it. Bodies answer where they're hit: jabs snap the head, knees fold the middle, heavies turn the chest.
- **Midwatch.** The ten people in the lane have names and one line each; she says each name as they cross ("Joss. You're through."), and the end names everyone on this side before the sixty-one. In the silent hour only she notices the lanterns drifting toward the yard, then a groan under the street; nobody breaks the hour. At the seal the camera comes round to her face while her hand is on it; let go and Idris says "Tender. The air."; Sami says Hala (Noor's cousin) is with him.

### Deeper: the Landing, Miriam's lessons, Tender's moves, the crew's faces (30 Nov)
- **The Landing.** The tide is over the low middle of the causeway: wading slows her, deeper as it rises, and it rises four times faster once the storm and the Charter are out (a "high tide" clock on the objective). The Record Hall has the sea-wall shift roster for the year of the Drowning (eight of seventeen crews are Tenders) and a child's drawing ("The wall. My dad bilt it."). Miriam stops at the door with her hand on it, and talks about her old desk inside. After, Tender can keep Miriam's archivist badge (on the end card).
- **Miriam's lessons.** On the tug, one lesson each time you come back from a drop, until the Landing: the voyage, the Waking (there were two signings), the Deferral, the stations, the Long Stoppage. Each opens a page of the Record; every second one raises her trust.
- **Tender's moves** (same buttons, picked by context): wall slam (shove someone with a wall or crate behind them), disarm (counter an armed swing; she keeps the bar for a while and hits harder), reversal (dodge into a charge and he goes on, faster, into whatever's there). In the pause menu's move list.
- **The crew's faces.** Aboard the tug the helmets come off: Sealer (short, receding, greying, stubble), Noor (a long braid), Miriam (grey, pinned up), Ruslan (a buzz cut, stubble), in the same anime style as Tender, each with their own skin, eyes and brows, and age lines where they've earned them. On drops the helmets stay on.

### Deeper: The Roll, Derya, relics, sound (30 Nov)
- **The Roll (Chapter Two).** It opens at the Roll in the Vaults: steel plates of names floor to ceiling, Quill's mother and father, Ledger, and Ruth Tender, the Keeper, reading Quill onto it. Hands on the warm steel; Ruth: "You knew his name before they read it, Commander?" and "Your father knew every rigger on his shift by name." Then the fade to the reception, where the Berthed talk about her as she passes ("shorter than the statue") and the two Shift servers don't.
- **Derya, rival to ally.** At Station Fourteen she hears the beacon too and lands with the wardens ("They shoot convicts. Both kinds.") and fights beside Tender. After Ashcombe: split the core with her (−120 h, her trust +1) or keep it.
- **Relics.** Salvage that isn't for sale: a chamber name tag (First Salvage), a Tender row plate (Station Six), Lindqvist's flask (Station Fourteen), and on contracts sometimes a watch lamp, a Ferrier's crimp, voyage dice, a page of the first Midwatch's log. They go on a shelf in the tug's quarters; give the lamp to Noor Lampkeeper, the crimp to Ruslan Ferrier, the flask to Sealer, the tag and the page to Miriam (trust +1 each).
- **Sound.** A title theme (a slow line in D minor, bells answering) that starts with the first touch on the title. A real great bell for Midwatch and the Roll (hum, prime, tierce, quint, nominal, a long beating decay). Harbor's wind gusts and howls, louder in a storm, muffled indoors. A hiss bed under anyone on the radio, and a squelch when they let go. The spoke lift's hum climbs with the car.

### Controllers (30 Nov)
Any standard-mapped gamepad (Xbox, PlayStation, Switch Pro through the browser's standard layout) plays the whole game and drives every menu, so a controller-only player never needs the mouse or keyboard. `prototype/src/systems/61-controller.js`.
- **Detection:** a notice when one connects (browsers report a controller after its first button press); button names in hints and the move list switch to the pad's (X strike, Y shove, B dodge, A use); the touch buttons hide. Unplugging mid-game pauses and switches the names back.
- **Play:** left stick move · right stick camera · X strike (hold for heavy) · Y shove · B dodge · A use (hold, e.g. the Midwatch seal) · LB or L3 sprint · RB skip a caption · LT brake (orbit, EVA) · Start pause · View the Record. Rumble on hits (with "Vibrate on hits" on).
- **Menus:** d-pad or left stick moves a lantern focus ring between items by where they are on screen; A selects; B goes back (closes a panel, resumes from pause, leaves Settings to the title); left/right changes a slider or an option; the right stick scrolls long menus.
- **Verified** with a scripted pad (no mouse or keyboard): every item reachable by d-pad in the title and chapter map (22), Settings (35), pause (36), the gear bench (8), Sealer's books (8), the contract board (3), a three-way choice, the death screen and the end screen (6); plus detection, starting, moving, the camera, strike, shove, dodge, sprint, use, pause, sliders, options, checkboxes, the move list, the Record, panels, choices, death and retry, and disconnecting.

### Act Two closes; reading; enemy families; her bunk (30 Nov)
- **Reported Killed (`#escape`)**, the end of the Exile (Lore Bible: a salvage fortune, she takes the tug, Yusuf's ships, reported killed in a storm). After the Landing, Derya brings Yusuf's offer and Sealer hands Tender the tug ("mutinied against. Gently."). On the coast under a storm wall: clamp the Second Opinion's transponder to a wreck, carry out the undeclared Landing cache, hold off the concession's inspectors, and run for the skiff before the wall closes (a two-minute clock, then lightning and no visibility). Above the cloud, four League ships; on Meridian, the newsfeed. End of Act Two.
- **Reading options** in Settings: caption speed (slow, normal, fast), a box behind captions, a colour for each speaker (the same speaker, the same colour, all game), and an easy-read font (Atkinson Hyperlegible) for captions, menus and hints. All reachable by controller.
- **Enemy families:** wardens carry shields (a jab barely gets through; a shove, heavy, throw or wall knocks the shield away) and come on as a slow line. Rival convicts on a drop snatch the most valuable thing she's carrying and run for the edge; hit him and he drops it; let him go and it's gone. Colony machines (loaders, sentries, the buried machines, the Landing's security) don't flinch at jabs and crosses; only heavy blows, throws and walls stagger them.
- **Her bunk:** the lower bunk by the Record terminal: her father's harness bell (ring it), the notice that struck her from the Roll (what she thinks of it changes after Anand's survey and after the Landing), Miriam's badge if she kept it, and lying down to rest (full health).

### A Loud Knock, music by place, set dressing; a caption fix (30 Nov)
- **A Loud Knock.** Quill is a person before he's shot: he asks for advice on his first boarding ("Check your line. Then check it again."), and before hold two tells her his mother's family are on the Roll and she'll want to know he did it properly. After, his notebook is on him (FIRST BOARDING. CHECK YOUR LINE. / DOOR = WEAPON (the Commander). / a blank third page). Carry it to the Roll in Chapter Two and Tender gives it to his mother.
- **Music by place.** Meridian: bells, warm and unhurried (F and D). Harbor: a drone on D and A, a third that won't settle, a whistle in the wind, no bells. The tug: a plucked tune in G mixolydian. The Ox, orbit and the depot keep the original theme. Fights build: an ostinato after twelve seconds, an octave over it after thirty.
- **Set dressing** (three generations of repairs): the tug's mess (patch plates and rivets, cable runs, bags on hooks, a notice board with the filter rota and Sealer's "NO SINGING", a lamp over the table, tins and a dice cup); Lowmarket (awnings, goods, cloth bolts, lantern strings across the lane); Harbor sites (half-buried tanks, hull ribs, acid-stained panels, cable coils).
- **Fix:** long scenes were silently dropping their later lines (the caption queue discarded anything older than nine seconds, and a long scene queues all its lines at once). Lines from one scene now keep their place until the line before them has shown.

### The cold open and flash-forwards: teaching the Drop before it opens (30 Nov)
Drops are the main activity of the game once they open (after Struck), with the story as the reason. Act One stays story-first, so it teaches them through flash-forwards: short drops set in Tender's future, each teaching one thing, inside a story moment, with no tutorial screens (Noor and Sealer say it on the band). `prototype/src/levels/22b-flash-forwards.js`.
- **Cold open: Harbor, fifty days from now** (`#coldopen`). A new player's first screen. Rebuilt on 22 Dec as "The Wall" (see the end of this file).
- **Day 63** (`#ff2`), between The Roll and Medals. Thirteen days into the Drop. Teaches spare filters, acid pools, the carry limit (the plates and the chamber won't both fit: make trips), thieves who drop what they took when hit. Then "Back to before".
- Flash-forwards are cooler and washed out, darker at the edges, with a card saying when we are; diamonds on the chapter map. Chapter order: cold open, A Loud Knock, The Roll, Day 63, Medals, Midwatch, Struck.
- To add one: a MISSIONS entry, the FF flag, a FLASH entry, a link in the NEXT chain.

### Rival crews (30 Nov)
Three convict tugs work this coast and remember you (`prototype/src/systems/32b-rival-crews.js`): the **Gannet** (Captain Fletcher), the **Fair Weather** (Captain Wainwright) and the **Kind Regards** (Captain Tolliver, who robs people politely). On a rival-crew contract one of them is on the site:
- They hail you on the band by your history: first meeting, a grudge, or a truce.
- Their banked salvage sits by their skiff: take it and the grudge goes up by two.
- When their captain is down on one knee: let them limp home (grudge down; you'll hear about it) or finish it (grudge up).
- A grudge brings one or two more of them and worse manners; a truce (grudge below zero) means two fewer, a split site, and a warning about wardens.
- Between drops, the tug band carries news of whoever you last met.
Names checked against the Sootborn branch.

### Tender's skills (30 Nov)
Learned from the story, never ground out (`prototype/src/systems/39b-skills.js`). Each unlocks when its part of the story is done, with a card and a line from her, and is listed under "What Tender has learned" in the pause menu's move list.
| Skill | From | Does |
|---|---|---|
| Check the line | Midwatch | After a fight her father's check (hands, clip, breath) steadies her: a little health back for each one she put down |
| Rigger's back | First Salvage | Carries 20 kg more |
| Reading the air | Station Six | Filters last 15% longer; a spare fills a third further |
| Shield-breaker | Station Fourteen | Blows into a warden's shield still land at half strength |
| An archivist's eye | Miriam's third lesson | Relics and data cores glint from across a site |
| Nothing left to lose | The Landing | Below 30% health she hits a quarter harder |
| A dead woman's luck | Reported Killed | Her dodge leaves her untouchable for longer |

### Controller polish and a new player's first minute (30 Nov)
- **Xbox controller, tightened.** Controllers that the browser reports without the standard layout (an Xbox 360 pad on Firefox or Linux, for example) are remapped: triggers that rest at -1 no longer read as held, the right stick comes from the right axes, and a d-pad reported as an axis pair works as a d-pad. The press that wakes the controller up is not treated as an action, so it can't start the game or pick a menu item by accident. Invert Y is in Settings, for the right stick and the mouse. Every on-screen hint, the move list and the pause tips name the controller's buttons when one is in use. The title says "Using a controller? Press any button on it." until one is detected.
- **First-run controls card, First Steps checklist.** Gone since 22 Dec: the cold open asks for each control once, at the second it is needed.
- **Fix:** on sites with the standard landing pad (the flash-forwards, Station Six, Station 14, the storm), Tender stepped off the skiff just outside the walkable area and could only move by heading right. She now steps onto the pad.

### Noor gets a full model (30 Nov)
- `game/systems/vrm.js` now puts a VRM model on any anime humanoid: `wear(h, file, look)` tints it, hides parts that aren't the character's, fits it to the body's height (measured from the model's hips, so any model works), and drives it from the body's joints and face every frame.
- **Noor**, aboard the Second Opinion, wears pixiv's VRoid sample girl (VRM Public License 1.0, from the VRM Consortium samples), recoloured: black hair, darker skin, a teal tug shirt. Its 2048 px body textures and thumbnail were shrunk in the file (10.8 MB → 6.7 MB); phones shrink it further to 512 px on load, as with Tender.
- Hair no longer collides with the arms on models that have arm colliders (they assume arms held out; ours hang down).
- Miriam, Sealer and Ruslan keep their built-in anime figures: no model with a usable licence fits a 74-year-old archivist or the men yet.

### The opening: a flight over Meridian, and a clean first run (30 Nov)
- **Opening cinematic** (`game/systems/title-view.js`): once a session, before the title, a 17-second flight round Meridian in the title's own space scene. Three shots: along the turning hull; round to the forward cap and the Berth Hall's window; back and up until Harbor fills the frame, ending exactly where the title's slow drift begins. Letterbox bars and three lines of narration from the Lore Bible (six voyage ships; 20 km, once every two minutes, 600,000 people; Harbor, settled and given up on). Any button, key, click or tap skips it, and that press is spent: it never also presses the title. A controller connecting skips it too. `?nocine` turns it off. The title is hidden from the first paint so it doesn't flash first, with a 6-second failsafe.
- The Berth Hall's window is now warm glass in a ring of mullions, with a few people at it, instead of a flat glowing disc. Harbor throws a soft blue light up onto Meridian's underside, and the cap plates read in shadow.
- **Fix: black figures on Harbor.** The reflection capture (a half-float cube map) could pick up an invalid value from the scene, and every suit, visor and puddle that reflects it rendered solid black: Tender looked like a silhouette and puddles like holes. The capture is now 8-bit, which can't store one (and is lighter on phones).

### Stand-in models removed (1 Dec)
- The borrowed VRM stand-ins (Seed-san as Tender, pixiv's sample as Noor) and their loader (`game/systems/vrm.js`) are gone. Everyone uses the game's built-in figures until Tender's own model arrives; the spec for it is in the "Tender Character Model Handoff" doc (VRM 1.0 or .glb, humanoid bones, four face expressions, three outfits). The VRM loader is in git history (commit b5b28b4e) to bring back when her file lands.

## Atmosphere, idles and lore objects (3 Dec)

- **The look** (`systems/12c-atmosphere.js`, post shader `tone`): cool shadows and warm lights in every frame; a place card the first time Tender enters a named room; a letterbox during story moments; and "the quiet": stand still out of a fight and the HUD fades until there is only her and the room.
- **Idles** (`engine/37b-tender-manner.js`): four more fidgets — hands on hips, the filter gauge on her wrist (more often on the surface), a hand to her neck, weight onto the other leg. Long waits bring out the tired ones.
- **Lore objects** (`LORE_PROPS` in `systems/57`): every lore point on the Ox is now a built thing — the shift board with owed and paid hours, the ore tally plate, NO VOTE scratched over tally marks, a rigger's bedroll with a child's drawing, the galley table set for five, the cook's log, the governor housing, the note by the bridge door, and PATIENT OX painted over an older name on the hull.

## Tender's head, built to her reference sheets (3 Dec)

`engine/09c-tender-head.js` replaces the shared anime head for Tender only. Everything is measured off `docs/reference/tender` (Front, Side, Back):

- **Skull:** lofted from three curves read off the sheets row by row (half width from the front view, the profile and the back of the head from the side view). Tapered jaw, blunt chin, small sharp nose. Its normals lean toward a plain egg so light crosses her face in one clean edge.
- **Face:** painted in the sheet's own pixel coordinates and projected from the front, so the front view lines up with the drawing: narrow eyes under low straight brows, brown irises half under the lid, a wing at the outer corner, nostril marks, a short flat mouth, freckles. Eight frames (open, two glances, blink, two talking, wince) in the same atlas layout the face animation already uses. 512 px a frame, 256 on phones.
- **Hair:** dark brown, one mesh. A sculpted cap whose ridges run from the hairline back to the tie; ribbons along curves for the fringe (parted on her left, swept to her right), the long strands in front of both ears, the loose knot high on the back of her head and its stray ends; an undercut nape that carries down the back of her neck.
- **Neck:** bare, with the jaw's shadow across it. Her head sits higher over the suit collar than the old one did.
- Behind the visor she now keeps her own skin tone (it was random per load).

`docs/reference/tender/In-game-head-compare.png` is the sheets above the game, same three views. The crew still use the older shared head. Known gaps: the hair is tighter and less full than the drawing, and the game's lamps wash her skin paler than the sheet.

## Tender's figure, built to her reference sheets (3 Dec)

Her whole body is now built from the turnarounds in `docs/reference/tender`, the same way her head was. `engine/09d-figure.js` is the geometry (it needs only Three, so it can be viewed outside the game) and `engine/09e-figure-rig.js` hangs it on the skeleton the animation already drives.

- **Proportions:** measured off the sheets: she is eight and a half heads tall, with the hip, knee, belt, chest and shoulder heights read from the front view. Her head is scaled to match.
- **Salvage suit:** lofted cloth with gathers at the elbows, knees and ankles; a belt with keepers; boxed chest pockets and cargo pockets wrapped round the thigh; a harness with padded straps and the grey filter pack; split knee pads with rivets; laced boots; the doubled orange bands on arms and shins; a tall collar.
- **Cordon uniform:** fitted navy tunic with a flared skirt, gold piping down the front, along the seams and round the cuffs, a stand collar with a gold edge.
- **Helmets:** the convict helmet from the `Helmet` sheet (orange band, bolted brow plate, narrow visor slit, grilled muzzle, slatted ear units, ribbed neck seal). The Cordon helmet has no sheet yet, so it is a matching design: wide gold plate, raked brow, piped crest.
- **Hair:** the knot on the back of her head is rolled curls now rather than spikes, since the back of her head is what the camera sees most.
- **Who wears it:** Tender everywhere, the crew aboard the tug, and whoever comes down with her on a drop (same suit in their own colours, helmets sealed). In Struck she wears the grey issue without the pack. Everyone else still uses the older plated figure.
- The rim light skips hard edges on the figure, so pockets and buckles don't pick up white hairlines.

`docs/reference/tender/In-game-figure-compare.jpg` puts each sheet above the game's version of it.

Known gaps: the old figures (enemies, Cordon troopers, crowds) are bulkier than she is and are next in line; hands are still the jointed block hands; the Cordon helmet wants its own sheet.

## Desktop interface size (3 Dec)

The HUD, captions and menus were drawn in fixed pixels for a window about 800 px tall, so on a 1080p or 1440p monitor they sat small in the corners. With a mouse, the interface now scales with the window (about 1.35x at 1080p, 1.8x at 1440p, capped at 3x); phones and tablets are unchanged. `--vw` and `--vh` stand in for viewport units in the stylesheet so they stay true under the zoom. Checked at 1280x720, 1366x768, 1600x900, 1920x1080 and 2560x1440: title, chapter select, settings, HUD, pause and the Record all stay on screen.

## Playtest pass (3 Dec)

- All 23 missions and areas load and reach play with no script errors (checked at 1366x768 and 1600x900), and the combat checks pass (lunge, target choice, input buffer, running knee, counter bonus).
- **Fix: boxed in by crates.** Two kicked crates could come to rest in an L against the hold wall and pen her in on the way to the galley. A crate she leans on for half a second now gets shouldered aside.
- **Fix: the death screen** always showed a line about losing count. It now rotates four lines in her own voice, her father's first (hands, clip, breath).
- Panels on the tug (gear bench, Sealer's books, galley, the tug's look, logs, the Record), choices, the death and end screens all stay on screen at 1366x768 and 1920x1080.
- Phone layout is unchanged by the desktop scaling (checked in both orientations).

## One cast, one figure (3 Dec)

Everyone now stands on the figure Tender was built on. The old rounded body is no longer used by anyone in the game. The bronze on the Floor is now her own figure and head, cast in one metal.

- **Enemies and work crews** wear the salvage issue in their own colours, cut for a heavier frame (`FIG_BUILD` in `09e-figure-rig.js`: slim, mid, broad, heavy; bosses and foremen are heavy). Work crews get their own helmet, the rigger's lid (`figHelmet('work')`): a wide window, a hard brow with a lamp, filter cans on the jaw. Convict crews keep the slit helmet from the sheet.
- **Cordon troopers** (Ledger, Quill, Idris) wear the Cordon uniform and helmet with pale piping. Gold stays the Commander's.
- **Civilians and crowds** wear plain cuts of the same pattern, mixed through a crowd: a jacket with a placket, belt and pocket flaps over trousers in the second colour (`figCordon('j')`), or shirt-sleeves rolled to the elbow under a waistcoat (`figCordon('v')`). They have real heads with a skin tone, hair and a face (`civLook`); a named person's face is drawn from their name, so it is the same every time. Children get a larger head for their size.
- **The Berth Hall** is dressed for the Hall, not for vacuum: the Berthed in long coats with gold at the hem and collar, the Rowed with silver on a neat jacket (`figCoat`), servers in white jackets, all bare-headed. Ledger and Idris attend in uniform.
- **Weapons** are rebuilt in hand (pry bar, bolt thrower, maul) in a lighter steel with a dark grip and a band of the wearer's tape. The wind-up glow still lights the whole weapon.
- **Hands** are shaped (`figHands`): a palm that tapers to the wrist, four fingers of their own lengths with rounded tips, a knuckle guard on gloves, and thumbs on the body's side of the hand (they were on the wrong side before).
- **Knocked down, a body is still the same person.** The ragdoll used to swap the figure for capsules and a ball. It now hangs the figure's own suit, helmet, pack and weapon on the ragdoll's points (`figRd`).
- **Cost.** Unnamed figures use a lighter cut of the geometry (`figGeo('salvage~')`, about 60% of the facets). Measured in the software renderer, 14 enemies on screen went from about 3,700 draw calls to 1,900. Crowd scenes hold the same draw calls with about a quarter fewer triangles (Lowmarket 1.15M to 0.85M, Medals 1.45M to 1.09M).

**After that pass (4 Dec):**

- **Camera in tight corners.** When the follow camera is pushed up against someone (Ledger and Quill in the Ox's first hold), that
  figure's body is not drawn while the camera is within about 0.9 m of it; the ring at their feet stays. Tender's swing arc fades out
  when the camera is closer than 1.5 m, so it no longer whites the frame out.
- **Tender's hair.** Rounder crown (a ridge at the very top is gone), the heavy lock on her right stops at the jaw, one thin strand
  each side runs long, and the knot sits lower with loose ends spraying out of it. `docs/reference/tender/In-game-head-compare.png`
  is the current head beside the sheet.
- **Civilians wear things.** About half now have one of: a scarf, a work apron, a satchel on a strap, a knit cap (short hair
  only), in one of eight muted colours. Hall coats take a scarf or nothing. A named person always gets the same one. Pass `kit: ''`
  to leave someone plain, or `kit: 'apron'` and `kitCol` to choose.
- **Tender fights like she's trained.** In a fight she stands bladed (left side forward, hips turned), knees soft, fists at the jaw,
  chin down, with a small bounce; walking in a fight keeps the guard but squares the hips up. Every strike starts at the hips and
  comes back to that stance: the jab steps in on the lead hand, the cross turns the hips over and brings the lead fist home, the knee
  pulls the head down onto it, the heavy loads back over the rear leg and comes over the top, the takedown drops her level and
  reaches for the legs, the counter slips and parries with the lead forearm and fires the rear hand straight, the shove is two
  hands off a step, and the throw turns the hips through. The layer is `FSTANCE`, `FMOVES` and `tenderFight` in
  `engine/08-characters.js`, and it runs only for her. When each strike lands is unchanged.

## Patch pass (11 Dec)

- **The last of the counting.** Tender stopped counting on 3 Dec (her motif is her father's line: hands, clip, breath, and the dead get names, never tallies), but a few lines were missed. At Midwatch she numbered people as they crossed ("Three. Joss."); now she says their name ("Joss. You're through."). Her line at the seal ("I'm very good at arithmetic...") is now "I know some of their names." Ruslan's "You counted them out loud again" is "You checked your line after. Every time." The Struck end card reads "Down in the lift". This README had the old counting text in six places; it now matches the game.
- **README intro** describes the real build (`prototype/build.js`, then the Vite build in `web/`).
- **Phone camera in a close fight.** On a touch screen, in the open, when someone is within 3.5 m the camera eases in from 4.4 m to about 3.85 m (hold distance), so a fistfight isn't tiny on a phone; it eases back out when the fight spreads. Desktop and indoor framing are unchanged.
- **Throw re-checked** on the current build: reach, haul, hip turn, back to guard; the grey shape in the old strip is gone.
- **Fight checks in `tests/`** (serve `prototype/` on 8765, run from there): `fight-feel.cjs` (six PASS/FAIL checks on how strikes land), `fight-strips.cjs` (a studio strip per move, stance to stance), `fight-shots.cjs` (the autopilot in a real fight through the game camera; add `phone` for an iPhone in landscape). `tests/bot.js` is the autopilot they share.

- **Regression after the patches (11 Dec).** UI suite 130/130 (four checks were out of date, not the game: the title now comes up after the opening flight, there are 23 chapters, and a finished tug checklist swaps in the first-week list). Chapter One played by the autopilot from the airlock to the end card: 24 down, no deaths, no errors.
- **Chapter One's end card times on the game clock (14 Dec).** "Time aboard" used the wall clock, so the pause menu or a locked phone counted. It now uses game time from when you press Start, which stops while paused (the daily contract already timed runs this way).
- **Chapter sweep (17 Dec).** `tests/chapter-sweep.cjs` plays every chapter with the autopilot for ~25 s and reports errors, "undefined"/"NaN" on screen and bad positions. All 23 came back clean, and the single-file build plays from disk too. At Midwatch her line as each person crosses now varies ("Joss. You're through." / "I've got you, Laila." / "Nadia. Keep walking. Don't look back." / "That's Piet. Go.") instead of repeating one.

## Tender's movement and strikes, three passes (18 Dec)

Three passes on Tender alone: how she moves, how her strikes look, and how they feel in the hand. Other figures are unchanged.

- **Movement** (`engine/08b-tender-move.js`, `tenderMove`, knobs in `TMOVE`, also on `window.TMOVE`). Each foot follows a path over the deck, planted then swung through, and a two-bone solve gives hip, knee and ankle, so knees bend the right way and feet no longer skate (slide on a planted foot went from 1.3–1.8× her speed to about 0.1×). Her stride rate comes from her own short, quick step. The pelvis turns and drops with the swinging leg, shoulders counter, arms swing, head stays level; the sprint leans in and pumps. In a fight she steps and drags in her stance below running pace, lead foot first, and runs with her guard up above it; her top speed in a fight is 0.8 of normal unless she sprints (`TMOVE.guardPace`). She sinks into her knees on a stop and leans into turns. New: a braced skid, hands on her thighs to catch her breath, a dive-and-tuck shoulder roll that keeps the deck under her, a short hop back when dodging with no stick, and a speed vault.
- **Strikes** (`engine/08-characters.js`). Feet stay planted while the hips drive, and punches travel the centre line to about 0.6 m. The counter is its own move: slip, then uppercut. She has her own hit reaction and get-up, plus a wall slam, a reversal and a disarm that catches high and hauls down to her hip.
- **Feel** (`engine/16-player-actions.js`, `37-update-player.js`, `40-camera.js`). The lunge now stops at striking distance whatever the frame rate, so jab, cross and knee all land when you mash (the knee always missed before). The ring and the strike pick the same target. A dodge or heavy pressed a little early is buffered (0.3 s). A miss makes a sound. A jab that lands is followed sooner than one that misses. Heavy: hold 0.3 s; let go early and she throws a cross. The heavy blow lands at 0.23 s, so the overhand shows. The camera keeps a windup behind her in view. Touch buttons keep hold if your thumb drifts, and phone rumble scales with the blow (iPhone Safari has no vibration).
- **Checks:** `tests/fight-feel.cjs` now runs 13 checks, all pass. Phone fight shots on Harbor, the UI suite (130/130) and the 23-chapter sweep are all clean, with no errors.
- **Still to see on a real phone or in real fights:** the jab–cross rhythm, the tap-or-hold threshold for the heavy, the camera turning to a windup; the get-up, wall slam, reversal and disarm in a real fight; the vault on real cover. She always faces where she moves, so she can't yet strafe while facing someone. That's the next big step for footwork.

## Five passes on the whole game (21-22 Dec)

Five agents worked side by side, then everything was merged and tested together.

- **Footwork** (`engine/08b`, `37`; knobs in `TMOVE.face`, `TMOVE.vault`, `TMOVE.roll`). In a fight, below a sprint, she keeps her body toward one opponent (taken up at 4.5 m, let go at 6 m) and steps any way round him, each foot planted. Pushing the stick at someone else still strikes them. A dodge goes where the stick points: forward or sideways is a roll, away from him is a leap back with her guard up. The roll goes shoulder, back, hip, feet. The vault puts a hand on the cover and swings both legs over. Sideways is 6% slower and backwards 12%.
- **Her context moves** (`engine/16b-holds.js`, knobs in `REV`). Throw, counter, disarm, takedown, wall slam, reversal and get-up all fire from normal inputs, with her hands on him and him reacting the right way. Reversing a charge has about twice the window it had (0.3 s) and leaves him off balance for 0.55 s.
- **Everyone else** (`engine/08d-cast-move.js`; crowd knobs in `CROWD`, `engine/38`). Planted feet for every enemy, crew member and civilian (slide went from 0.65-1.95 of walking speed to 0.01-0.13). Each family has its own stand, walk, windup and recovery. Groups give each other room and stop shivering at the edge of reach. Attack timing, damage and the two-at-once limit are unchanged.
- **Phone.** On phones, still scenery and each person's body parts are drawn together (`game/systems/draw-batch.js`; draw calls fell 55-73% in the five heaviest chapters; `?nobatch` turns it off), the texture budget now really frees memory, fight shaders are built before the fight (`shader-warm.js`), and the picture drops resolution when frames run slow and climbs back (`steady-frames.js`; `?pr=1.6` locks it). Locking the phone, switching apps or rotating pauses. Each button belongs to the finger that pressed it. STRIKE shows its charge as a ring that turns white when it is ready.
- **Chapters.** `tests/chapter-finish.cjs` plays every chapter to its end through normal inputs. It found, and this pass fixed: Medals and Meridian could not be finished (an invisible wall at the Floor Gardens); no end card if she went down while the skiff lifted; getting up inside scenery after losing at the Outworks camp; the Landing's terminal missing until the tug reloaded; the daily contract's terminal under another one; Sealer's desk in the bay doorway; Spine fighters that never moved (`ZG_DRIFT`). Continue now goes to the next chapter after a finished one. Missing the storm lift-off costs the salvage not yet banked, as the line always said.
- **Found while merging.** On phones the dodge roll could throw her metres into the air: the roll measures her body parts, and merged drawing no longer kept their positions up to date. Fixed; `phone-suite` now checks it. Any code that reads a body mesh's `matrixWorld` must call `updateWorldMatrix(false, false)` on it first. After a strike thrown on the move she could glide without stepping; and when the game moved her in one frame her legs reached back to where she had been. Both fixed. A comment in the middle of a line had switched off the code after it in three places (`09c`, `09d`, `09e`); it runs again.
- **Checks on the merged build.** All 23 chapters played to the end with no errors (`chapter-finish`), UI suite 130/130, `phone-suite` 29/29 on ox and harbor (on the web build), `fight-feel` 17/17, `moves-live` 10/10, `cast-move` 5/5.
- **Not done.** A reload in the middle of a chapter still restarts that chapter. Nothing here has been played on a real iPhone.

### The opening, rebuilt: The Wall (22 Dec)
The old cold open began with a controls card and a walk to a box, with the first enemy about a minute in. The new one (`src/levels/22c-cold-open.js`) starts with a bar already swinging at her head and is built on one idea, the wind off a storm wall:
- **First second.** Time stops with a Gannet man mid-swing until the player presses DODGE; she takes the bar off him. No card, no landing, no menu. Each control is asked for once, large, with its button lit, when it is needed: DODGE, STRIKE, SHOVE, HOLD STRIKE, USE, SPRINT.
- **The chase.** Captain Fletcher of the Gannet has her data core on his back and walks away with it: through a lander's hull, across a yard with two acid pools, under old ribs, out to the edge where the storm is coming in.
- **The wind.** A gust is announced by a howl, then blows for two seconds. Anyone off their feet is thrown, crates slide, loose plate comes down a marked lane, and cover shelters. A shove during a gust is a weapon.
- **Fletcher.** Too heavy to throw. He plants himself in a gust, which is the time to land a heavy; staggered, the wind takes him. Lightning marks a ring on the ground first, and he can be left standing in it. He charges like the other captains.
- **The run.** She takes the core, the wall comes over the edge, and it's a sprint back to the skiff with wreckage falling ahead. Too slow and it hurts; going down starts the run again, not the fight.
- **The hand.** Noor reaches out, stops short, then takes her wrist. Cut to fifty days earlier.
- Tuning: `COW` in the console (`COW.push = 4`, `COW.runV`, `COW.every`, ...). State: `COS`.
- **A Loud Knock opens faster.** The inner hatch opens after about six seconds, not 25 to 45, and there's a man behind it. Quill's "Check your line" talk moved to his last conversation before hold two.
- **The DOWN counter is gone.** It had shown 0 everywhere since the tally was dropped; the panel now shows a number only in Midwatch (brought out) and on the tug (hours).

### The opening, second pass (22 Dec)
Measured with a new autopilot mode that plays like a first-timer (`NOVICE=1 node ../tests/chapter-finish.cjs 8765 coldopen`): the first version was over in two minutes, the fight that teaches the wind lasted seven seconds, and nobody was ever in danger.
- **First boot.** The flight over Meridian is under 12 seconds (was 17) and says "Tap to skip" on a phone. A brand-new player's menu has no title or blurb: Play dives from orbit through the cloud into the frozen swing. The name of the game appears once, as the skiff breaks out of the storm at the end.
- **The wreck** has a second wave, led by a man behind a hull plate. The plate is a sail.
- **The yard:** partway through, lightning drops the beacon mast across the fight. It flattens whoever is under it and stays as something to vault.
- **The span** is new: a bridge of rock over a drop, with a gunman on the far side and gusts too strong to stand in. Cross from plate to plate between them. A shove near the side sends a man over (he's clipped on).
- **Fletcher** lasts about twice as long. At half he recognises her and calls two of his crew; a gust that takes him, and the last blow, land in slow motion. Each time she goes down he comes back with less health and softer hits. His crew get him off the edge, and the Gannet is seen leaving during the run.
- **The run:** the wreck's hull tears away around her. Ambient radio and sky chatter are off for the whole mission.
- Tuning: `COW.spanPush`, `COW.spanEvery`.

### The Wall, the look (22 Dec)
- **The art kit** (`src/levels/22c-cold-open-kit.js`): torn hull panels, engine nacelles, trusses, tarped sleds, finned blocks and glass-veined rock, each built to fill a blocker's exact space, so how it plays is unchanged. `K.prop(kind, w, h, d, x, z, yaw)`, then `K.flush()` bakes everything since the last flush into one mesh per material.
- **The light:** a low sun behind her on the way out (`KEY_OFF`), so the foreground is lit against a black storm, and in her eyes on the run home. It goes from gold to ember as the wall closes (`COS.dark`).
- **The ground** is painted once on a canvas and laid over the sand at 2 x multiply: contact shadow, sled and boot tracks, salt, ripples, rust, lightning scars. Phones draw no real shadows, so the sun's are painted in too, and people get one instanced cast shadow (`K.shades`). It's cut into tiles because a phone keeps no texture wider than 512.
- **The wind shows:** cloth on everything (`K.flag`), sand streaming along the floor (`K.snakes`), a spinning cup on the far mast, all driven by the same number that throws people.
- **The storm:** cloud painted from a height map, sunlit while it's far off, with lightning that stays inside it.
- Also: the lander has frames, stringers and torn lining; a camp, surveyors' cairns and tripods, a clip-on line along the span, standing stones and fused glass at the edge; the acid has a crust and bubbles.

### The Wall: people, sound, the skiff (22 Dec)
- **The Gannet's crew** (`src/engine/15b-gannet-crew.js`): slate suits, a piece of hull for a shoulder, the tug's painted bird on their backs, no two alike. Captain Fletcher wears oxblood, a crest and a storm coat. `GANNET.dress(enemy)`; First Salvage uses it too, so he's the same man both times. Everything hangs on the figure's own joints, so it goes down with them.
- **Loose cloth:** scarves and the coat are part of the level's one cloth mesh (`K.looseFlags`), moved by the wind and by how fast the wearer is going.
- **The storm's sound** (`src/levels/22c-cold-open-sound.js`): roar, howl, flutter and the wreck's groans, shaped by the wind. The howl climbs as a gust gathers; behind cover it's muffled. Fights play at 104 beats a minute here and the run at 138 (Harbor's own pace is 60).
- **The camera** eases round when whoever she's fighting is hidden behind her.
- **The skiff** is rebuilt for every drop: a proper hull, engine pods, a loaded roof, its name on the side, and a lit cabin with a door that lets down.
- **The hand:** Noor goes down on one knee in the doorway, and the two hands really do stop a hand's width apart.

### Recorded audio (22 Dec, plumbing only)
The game can play recorded lines and sounds over its synthesized ones (`src/engine/04b-recorded-audio.js`, `assets/audio/index.json`, `tools/audio/`). Nothing has been recorded yet: see `HANDOFF-AUDIO.md`.

### Chapter One, brought up to the cold open (22 Dec)
How the Patient Ox plays is unchanged: same rooms, blockers, doors and fights. What's new is what you see and hear.
- **The look kit** (`src/levels/06b-the-ox-look.js`, `OXK`): pressed panels, frames, hoppers, rails, chains, painted signs. Light is worked out once and painted into the corners of every piece, so lamps, the sun through hold one's window and the core's heat cost a phone nothing. `AMB`, `LAMPS` and `SUN` are where to change it.
- **Room by room** (`06c-the-ox-rooms.js`): the lock's suit rack; padded corridors; hold one's hoppers, gallery, ore bucket and window light; the galley's shelves and menu; hold two's stopped belt and the fan that lights the spot where Quill stands; ribs and cells round the core; instruments and an empty hook marked KETTLE on the bridge; the ore pods, tower and engine bells outside. No blockers: anything on the floor hugs a wall. The words painted on the walls are placeholders, like the dialogue.
- `OXK.sight()` draws only the rooms near the camera, and her back only from outside. A mesh with `userData.own` is left alone by `draw-batch.js`.
- **Sound** (`06d-the-ox-sound.js`): 15 new recorded sounds (names start `ox-`). Outside there is only her breath, a fan, and what comes through her boots.
- **Tender's voice**: every line of hers in the chapter (groups `ox`, `quill`, `engine`, `oxquiet` in `tools/audio/lines.cjs`). The bridge scene and the engine trick now wait for her lines instead of a fixed clock.
- **Fixed for every chapter**: the first frame could run the clock backwards, which threw the camera out into empty space for a few seconds at the start; and the control hint no longer sits on top of a two-line objective.
- **The bridge scene can be seen.** Its camera stood inside a wall, so Meridian and the dish played out behind black. It now looks through the doorway. Weightlessness in the engine trick lasts about eight seconds (was four), until she says "And now we light it".
- **Long lines no longer eat the next one.** A caption over nine seconds made the line after it count as stale and vanish (`updateCaptions`).
- **Chapters run straight on**: a name on black while the next one loads, then play. `tests/handover.cjs`.

### Chapter Two, brought up to the same level (22 Dec)
Nobody moved: same people, conversations, choices and tables. Six blockers are new or restated in `rooms()`: the tables and sideboards where they were, and the pods by the Vaults' door.
- **The kit is now for any indoor level.** `makeLook({ amb, lamps, sunAt, sunc, mats })` in `06b-the-ox-look.js`; the Ox calls it for `OXK`, and a lifted level gets it through `ctx`. `K.shine()` adds the glowing parts.
- **The Vaults**: walls of engraved steel plates under small lamps, a nearly bare one for this year with Quill's new plate on it (it brightens when he's read), lanterns and small things left along the foot, a ribbed vault, empty pods by the door. The names repeat from one texture and are the lore's families.
- **The Berth Hall**: a round window with Harbor in it and its light down the carpet, the ninety seats in a gallery round three sides, the old bridge consoles as sideboards, clothed tables where ore crates stood, a gilded ceiling of stars. The banner marks, the map ("TEN LIGHT-YEARS") and the sign over the Vaults' door are placeholders.
- **Sound** (`sound()` in `game/levels/berth.js`): 11 recorded sounds, names start `bh-`. Stone or carpet underfoot; the room goes quiet when Tobias speaks. `REC.loop(name, volume, rate)` is now shared by every level.
- **Tender's voice**: groups `roll` and `hall`.
- **The forty days could vanish.** If he'd been pressed about Lowmarket, the closing lines waited too long and were dropped. They now wait for the conversation to finish.
- Whoever's caption is up is the one who moves as if talking.

### Harbor · Day Sixty-Three, brought up to the same level (22 Dec)
Same salvage, crew, pools and story, where they were. Six pieces of cover are new.
- **The place**: a sleeper ship's hold, broken open: three tiers of empty preservation chambers under a torn hull, one still blinking. Rain, wet painted ground with a trail to follow, a cord on posts, and the storm wall far off, going somewhere else. In `22e-day-sixty-three.js`. The painted "SLEEPERS 1201 – 1278" is a placeholder.
- **The cold open's kit is now for any Harbor site**: `makeHarborKit()` in `22c-cold-open-kit.js`. `ground(..., { X0, Z0, W, D, pad, rust })` for another site's size, `pools()` for acid, `front()` for the storm wall as cloud.
- **Salvage looks like what it's called on every site** (`salvageLook` in `20-the-drop`): chamber, plate, cable reel, core, filter. Only the live parts glow. The skiff throws up dust as it lands and lifts.
- **Sound for any site**: `harborSound({ rain, wind, wreck, metal })` in `22d-harbor-sound.js`. Seven new sounds, names start `hb-`. She breathes louder as the filter empties.
- **Tender's voice**: groups `f63` and `harbor` (lines any drop can use).

### Medals and the Floor of Meridian, brought up to the same level (22 Dec)
Same people, route, fights, choices and story. The chapter "Meridian" walks the same street, so it has all of this too, at every hour of its day.
- **A street kit**, `makeStreet()` in `42c-the-street-kit.js`: carved house fronts (plaster, or a slab of somebody's old hull), shutters, balconies, flower pots, eight kinds of shop window, awnings, ivy, trees, lamps, benches, paving. Colour and corner shadows are painted into the pieces and merged by stretch of street.
- **The Floor** (`43`): the drum overhead is a patchwork you can read, towns, parks, fields and water; houses on the curve have plaster and tiled roofs; Number Six has a stone rail, steps and boats; the Gardens have lawns, beds, hedges and the Council's chairs; Spoke Seven has a station.
- **Fewer draws than before on a phone** (typically 476 against 516), more triangles (about 620k against 420k).
- **Words over daylight**: `body.bright` puts a dark band behind captions and darkens the touch buttons. Any bright place can use it.
- **Sound** (`51b-the-floor-sound.js`): ten sounds, names start `fl-`. No birds: Meridian didn't bring any. The street hushes when there's a fight in it.
- **Tender's voice**: group `medals`, 31 lines. The rest of "Meridian" is still unvoiced.

### Midwatch and Lowmarket, brought up to the same level (22 Dec)
Same people, route, choices and story; the chapter still runs about two minutes on a straight line.
- **One Lowmarket for both chapters** (`43b-lowmarket-streets.js`): carved shops round the square, the lane and the yard, six stalls with their own goods, setts, washing, lanterns and pennants on lines that lean when the air goes. `LMK` holds what moves.
- **Bulkhead Eight** is a frame of the old Constancy with a gatehouse for the door to hang in. The door has a real port you can see through once it's down.
- **Air Plant Number Four**: three carved fans in lit tunnels, grilles, and the door Sami goes in by.
- **The hour**: the windows go down, lanterns rise, and then the far side of the drum lights up from overhead outward (`MER.U.wave`). The drum is the Floor's own now, held at midnight, with the lightline out.
- **The breach**: setts, plate, shield water and keel torn in layers, every edge bent down and out. The stars go by underneath because the drum turns. Paper and pennants stream toward it.
- **Sound** (`43c-lowmarket-sound.js`): 14 sounds, names start `mw-`.
- **Tender's voice**: groups `midwatch` (60) and `lowmarket` (7). She says every name. "On this side: ..." is put together from single recordings (`REC.chain`), so it's right for whoever you saved.
- **Phone**: typically 342 draws and 324k triangles in Midwatch.

### Struck, brought up to the same level (22 Dec)
Same scenes, lines, fight and ending. What changed on screen is where they happen.
- **The Vaults are one room for two chapters** (`06e-city-rooms.js`: `cityMats`, `cityFloor`, `rollRoom`). Tender is struck from the Roll in the room where Quill was read onto it. Rows of opened chambers down both sides, Quill's plate, a plate of the Midwatch names cut small, and Tender's own line, which gets a score cut through it.
- **The cell** is a real place now: bunk, basin, a port the size of a plate, days scratched in the wall, light through the door hatch. The bell scene used to play in the Vaults with a line saying it was her cell.
- **The lift car**: a brass-framed window on the Floor itself (`43`'s drum, lowered as the car climbs), a dial over the doors that reads gravity, straps that hang and then drift, and small things that come off the deck near the top.
- **The lander**: the last lines play in the same hold with cloud going up past the glass and the others aboard.
- **Sound**: nine sounds, names start `st-`. Her chains sound on every step; once she has the harness bell, so does that.
- **Tender's voice**: group `struck`, 17 lines.
- **Phone**: typically 134 draws and 162k triangles in the lift fight.

### The Coast Lander, brought up to the same level (22 Dec)
Same haul, same lines, same fight with Fletcher. The wreck was a black cylinder with the Ox's ore hold inside it.
- **Every Harbor site can be set up in one call** (`22f-harbor-site.js`, `harborSite({ light, sky, front, tint })`): light, sky, storm wall, pad, cord on posts, cloth that moves in the wind, rain on the ground, painted ground, sound. Day Sixty-Three's look came first and still does its own.
- **The lander** (`22g-the-coast-lander.js`): one painted hull with holes rusted through it over real frames, its nose thirty metres off, an upper deck open to the weather, and three parachutes. One lies over her back, one is in the sea, one still fills when the wind gets up.
- **Inside**: couches for forty, lockers, masks on their lines, a hole in the roof with day and rain coming through, and somebody's work lamps strung to the data core.
- **The shore**: broken salt crust, salt chimneys, another lander's frames out in the water.
- **The Gannet's lander** is white with a yellow head and black tips.
- **Sound**: `hb-surf`, `hb-canopy`, `hb-roof`. **Voice**: group `coast`, 16 lines. The payout line has numbers in it, so it stays a caption.
- **Phone**: typically 137 draws and 264k triangles.

### Terraforming Station Six, brought up to the same level (22 Dec)
Same haul, same race with Derya, same machines to fight. The station was black boxes under plain cylinders.
- **The towers** go up into cloud: ribbed, buttressed, joined by galleries. The hall is the foot of the first one, with a 6 on it a pilot could read.
- **The yard**: five condensers with radiator leaves and stopped fans, the relay on a lattice mast with its lines to the roof, a line of rail.
- **The hall**: four processors stacked with trays, a floor fan under a grating, a shut iris over the core, the keeper's desk, a parked crane, day through high windows.
- **It wakes up.** When the relay takes: relay, hall lights, floor fan, processors, yard fans winding up, then the lamps on the towers one after another.
- **Machines are machines** (`15c-machines.js`, `MACH.dress(e)`): loaders, sentries and colony automation were people in yellow suits. Now they're frames and plates on the same joints, in every chapter that has them. How they fight hasn't changed.
- `OWNROOMS` in `02` lists the chapters that build their own rooms, so the old general dressing stays out of them. Add a chapter there when it gets its own.
- **Sound**: `hb-hall`, `hb-fans`, `hb-power`, `hb-bigdoor`. **Voice**: group `terra`, 17 lines, two of them the glimpse of Meridian that any Harbor drop can show.
- **Phone**: typically 154 draws and 242k triangles, 210 and 408k at worst.

### Survey Station Fourteen, brought up to the same level (22 Dec)
Same haul, same wardens, same Ashcombe. The modules were black boxes and the wardens were people in dark suits.
- **The site**: late sun, violet shade. Three pressed-steel modules with sand up their backs, a guyed mast and dish, a drill rig, crates of core samples, survey pegs with yellow tape. Behind it in the haze, the first of the sea-wall footings the logs are about.
- **Inside**: 14-A has made beds, one empty coat hook and a mug with a ring in it. 14-B has racks of cores and a table with the coast drawn on it. 14-C is running, and always was.
- **The lock** is the only clean thing there. The hatch now slides along a rail outside.
- **The beacon** sweeps blue over the yard once the core is out.
- **Wardens** (`22h-wardens.js`): `WARDENS.dress(e)` gives every warden in the game issued plate, a number and a shield with a slit; officers have gold and half a coat. `WARDENS.ship(group)` is what they come down in.
- **Sound**: `hb-module`, `hb-slide`, `hb-mast`. **Voice**: group `outpost`, 23 lines.
- **Phone**: typically 152 draws and 248k triangles, 206 and 363k at worst.

### The Landing, brought up to the same level (22 Dec)
Same causeway, same fights, same scene at the Charter. It was wire domes over a flat plane.
- **The sea is clear, and the city's under it**: streets, roofs, the piers of the causeway. Far off, the sea wall with the hole in it.
- **The line**: everything that was under in the Drowning is stained below two and a half metres, with a rim of salt.
- **The domes** are steel triangles gone green, most of the glass gone. The Record Hall stands in the broken front of the biggest.
- **The forecourt**: luggage where people put it down, a founder off their plinth, and the round door to the upper domes, shut.
- **The Hall**: drawers to the ceiling, swollen shut below the line; the roster under its lamp; four cases; a desk like Miriam's; a window of the wall and the sun. Nothing in the place is gold until the Charter's lit.
- **The tide** is a swell of water over the low middle of the causeway. After the Charter the sky, sea and Hall go dark together, with lightning through the roof.
- **Sound**: `hb-dome`, `hb-archive`, `hb-wade`, `hb-surge`. **Voice**: group `landing`, 25 lines, the closing line in all three versions.
- **Phone**: typically 193 draws and 332k triangles, 244 and 482k at worst: the heaviest drop, so the first to try on a real phone.

### Reported Killed, brought up to the same level (22 Dec)
Same plan, same clock, same fight. The end of Act Two used to be captions over a skiff going up.
- **The beach**: the sky's an old bruise with one yellow gap low on the right, and all the light comes through that. The sea stands up along the horizon and keeps getting taller.
- **The storm wall** comes in over the wreck on the two-minute clock, so she works facing it and leaves with it behind her. When it lands, the light goes.
- **The wreck**: an old lander on her side with her back broken, sixty winters of sand in her, and the mast. The transponder is a real box with a green light that blinks once she's clamped it on.
- **The ending is shown now**: up through the inside of the storm; out above the cloud with four League ships sitting dark and the Second Opinion on the tow lines; then one last look at the mast, the water coming up, and the green light stopping.
- **Sound**: `hb-clamp`, `hb-wallhit`, `hb-above`. **Voice**: group `escape`, 11 lines.
- **Phone**: typically 102 draws and 147k triangles, 148 and 270k at worst.

### The tug, brought up to the same level (22 Dec)
Same rooms, same terminals, same crew. It was dark boxes and flat green panels.
- **Warm where they live, cold where they work.** Mess, quarters and hold under yellow lamps; the drop bay blue-white; the cockpit lit by Harbor. No two plates match, and the odd ones carry the year they went in. The hull paint picked at the locker is the band round every room.
- **The mess**: a steel table on trestles with whatever setting is chosen on it, four lockers with names, a cushioned seat under the window. The seven things on the gear benches are real things now, each with a card: a price, or HERS.
- **The bay** has the skiff she really flies, on its cradle with the ramp down. Each site has its own screen: next, worked, open, or no clearance. The Landing's stays dark until Anand's crate is read.
- **The hold**: a rack of salvage, one piece on the stack for every drop flown (up to eighteen), and a shadow board where owned gear hangs in its own outline.
- **Quarters**: a galley with a kettle that steams, six bunks and what each of them keeps by theirs, her bell and notice, the relic shelf. **Cockpit**: two seats, live screens, and a Harbor that no longer burns out white.
- **Sound**: `tg-hum`, `tg-mess`, `tg-kettle`, `tg-cockpit`, `tg-bay`, `tg-clink`, `tg-fit`. **Voice**: group `tug`, 72 lines (the crate, the lessons, her bunk, relics, the galley, letters home, skills).
- **Fixed on the way**: a side room's wall could run on through the room next door (`holesOf` in 06b).
- **Phone**: typically 87 draws and 174k triangles, 180 and 355k at worst.

### The Spine, brought up to the same level (22 Dec)
Same rooms, same float, same fight. It was black walls with a white bar for a window.
- **One light, from the side.** The lightline runs past the windows and everything on this side of the glass is lit by it. Behind it the Floor wraps all the way round: fields over her head, reservoirs under her feet.
- **The car**: half a tram, half a lift. Red seats with belts, girders going past, a dial over the door from FLOOR to AXIS. The hand-straps hang when she gets on, and by the top they don't know which way to.
- **The hub** is padded on all six sides, with rails wherever a hand might want one, the post in nets, a departures board, and a tea bar bolted to the wall.
- **The docks**: four real cutters on arms, with rings round their middles. She can fly round one now, not through it. Racks of helmets, netted stores, loose cargo.
- **The foundry**: three wound rings holding the melt, and a die in the end wall with a beam coming out of it, white at the wall and dull red by the far end.
- **Sound**: `sp-lift`, `sp-arrive`, `sp-hub`, `sp-docks`, `sp-foundry`, `sp-jet`, `sp-push`. **Voice**: group `spine`, 20 lines.
- **Phone**: typically 238 draws and 331k triangles, 310 and 518k at worst: as heavy as the Landing. The Floor's street trees and houses are no longer drawn from up here (176k triangles nobody could see).

### Meridian between missions (22 Dec)
The street was already done for Medals. Voice only: group `city`, and group `looks` for the things she stops to look at in every chapter, the Ox included.

### The port gallery, brought up to the same level (22 Dec)
It was a black room with holes in it. Now it's a promenade in the belly of the drum, tiled like a station.
- **The ports are whole.** The old deck tiles didn't line up with them, so plate covered part of every window. Twelve brass-rimmed ports now, with half a metre of hull to look down through.
- **A painted sky** on the ceiling, which the sun lights through the floor every two minutes. Two dials say what's under you now; one turn of the needle is one turn of the drum, so they're right.
- **The aft window** looks along the underside of the hull to the Listening: thirty-nine dishes and a gap.
- A tea hatch, brass telescopes, a case of what the Litter's given back, a mural by the Section 6 school, a real stair up to the Floor.
- **Sound**: `hg-room`, `hg-tick` (the hull warming when the sun comes round), `hg-groan`, `hg-glass`, `hg-bell`.
- **Phone**: typically 181 draws and 253k triangles, 203 and 429k at worst.

### Structure, Records and the Vaults, brought up to the same level (22 Dec)
- **Structure**: walnut, green lamps, six working tables, the drum itself hung from the ceiling with a red thread round its eighth ring, and Section Eight drawn four metres wide with somebody's circles on. Lindqvist's glass office.
- **Records**: four stacks of drawers with readable cards. Section Eight's sticks out.
- **The Vaults**: a slit of cold daylight along the crown, eighty beds, most of them open, the Roll in gold down both walls, and Quill's plate alone on the newest one.
- **Sound**: `va-office`, `va-hall`, `va-paper`, `va-frost`, `va-step`.
- **Phone**: typically 67 draws and 208k triangles, 152 and 415k at worst.
- `face()` (panels on any side of a room), `plankTex` and `glazeTex` moved into the shared kit, `levels/06b`.

### Orbit, brought up to the same level (22 Dec)

- **Harbor** (`src/levels/07b-harbor-from-orbit.js`): sterile seas, bare land, storms with eyes, a sunset line and a blue edge of air. The weather is drawn once on the graphics card, so it costs one ball to show. The port gallery and every other level that shows the planet use it too, and the sun is a sun now.
- **The Second Opinion** as a real ship: patched eight-sided hull in the colour you chose, lit wheelhouse, rubber bow, two engine bells, the skiff on her back.
- **Meridian** as six old ships welded into a drum, with lit windows, turning, and thirty-nine dishes. **The Litter** is seven kinds of wreckage plus a river of it; the pieces you can hit are where they were.
- Markers are rings of buoys, the satellite is torn gold foil, the League's rock has its sheds and crane. You now start facing the markers.
- **Sound:** 8 (`or-`), all through the hull. Nothing outside makes any.
- **Checked:** the window job and the salvage job flown through to the end; all four jobs load and fly by touch; about 110 draws and 440 thousand triangles a frame. The dock and depot jobs weren't flown to their end. `phone-suite.cjs` can't run here (it waits for walking controls), so orbit was checked with `chapter-finish.cjs` and a touch script instead.

### The League depot, brought up to the same level (22 Dec)

- Bare rock on the left and overhead, held up with steel sets, bolts and net; the other two walls are hull plate off dead ships. An ore road with a full tub, the League stores under a striped canopy with scales and four shelves of stock, hot plates with the soup on, a port with Harbor in it.
- The two things the Record points at are there to see: the hand-painted League mark, and the notice board with the rota, the long list and the rock soup.
- **New, and worth your eye:** a wall of helmet lamps marked "WY 309 · THEY HELD THE LINE", for the League's side of the blockade the dockhand talks about. The board's wording and the sign over the dock ("TRADE. THEN LEAVE.", Karaca's own words) are placeholders too.
- People walk round the counter now. They used to walk through it.
- **Sound:** 6 (`dp-`). **Voice:** 54 lines (group `drops`) that had been missed: the depot's opening, what she says on contracts, the tug's window, and the four lines when she goes down, which now play. Lines with a number in them ("The pod's mine. 40 hours...") stay as text.
- **Checked:** phone suite 29/29, played to its end, about 101 draws and 278 thousand triangles a frame (worst 167 and 481).

### Contracts, the daily and the Outworks: the look and sound (22 Dec)
- **Where:** `prototype/src/levels/22i-the-contract-sites.js`. The generator (systems/34) still decides the layout, in the same random order, so existing saves and daily contracts get the sites they always got; it now records where things ended up in `RNS.look`, and 22i dresses them.
- **Nine places, each with one landmark you can name it by:** a broken voyage hull, condenser towers, a survey mast and its huts, a colony ruin under a broken dome, drowned glass domes, a seabed rig, a graveyard of landers, a fallen Listening dish, Karaca's camp. Each has its own air, ground colour, and cover made of things from that place.
- **Weather and night:** clear, rain and storm each change the sky, the light, the distance you can see and the sound. Night drops have a real night sky, lamps on the way in, and the lamp she carries.
- **Things you use:** the trench and its walkway, the tower and the line, the crane, the hull plate, the welded yard and the sealed lockers.
- **The bunker, inside:** a watch desk, a map of the site you're standing on (drawn from the layout, acid in red), the breaker, a cage lift, and the lower level: racks of the site's memory and the core's cradle.
- **Sound:** 11 (`ct-`): lift, breaker, grapple, line, crane, walkway (and its fall), hatch, pod, and the air in both rooms. **Voice:** nothing new needed; the contract lines came with the depot. Lines with a number in them stay text.

### Combat, the camera, talk and zero g (23 Dec)
- **Blows:** poses in `engine/08e-more-strikes.js`; strings, finishes, balance, knockdowns and turn-taking in `16d-the-exchange.js` (`STRINGS`, `BAL`, `TURN` on the console); trails and contact flashes in `15d-blows-you-can-see.js`. Trails follow the real fist, boot or bar.
- **Camera:** `engine/40b-camera-room.js`, knobs in `CAMR`. In a fight it comes round to the side so both of them can be seen, keeps a windup in view and steps round anyone in the way. In a tight place it looks for a better angle before it comes in, and can't pass through a wall. Known weak spot: her back flat to a wall right after a fast turn of the view.
- **Talk:** `systems/17b` (`talk(id)`, `talkSet`, `sayLight`, the Spine's lines), `17c` (what enemies shout), `28c` (21 mess scenes, more from each of the crew), `57b` (the Floor, Lowmarket, Medals, the depot, the air). `window.QB_TALK` for tests. About 640 new lines, placeholders for the owner to rewrite. Miriam no longer stands on the tug after the Landing.
- **Checks:** `fight-feel.cjs PORT 1-8` runs part of the list, so it can be split. New: all six strings land all four blows.
- **The cast** (`engine/09f` to `09k`): heads and painted faces, hair, clothes, the `PEOPLE` table, manner, sealed suits. To add a person: a row in `PEOPLE`, and one in `CM_ROW` if they move their own way; a level then needs only `name` (or `cast` if the shown name differs). A line can carry a `mood`. Other `humanoid()` options: `crowd: n`, `wear: n`, `vary: true`. On the console: `castShow(h, 'stand' | 'fold' | 'fid:cuffs' | 'say:grand')`, `castSay('NOOR', '...')`. `CREW_LOOKS` is gone.

## Things to do that aren't the job (23 Dec)

A pass on the five thinnest places in the game. Each was a room with things to look at; each now has something to do, somebody to do it with, and something a later chapter remembers. All of it is optional.

- **How they work:** `prototype/src/systems/40c-pastimes.js` (`SIDE`). While one is running it has the stick, the buttons (renamed on a phone, hidden if unused), the camera and her pose, then hands them all back. `SIDE.frame()` holds a conversation shot. `inAGame()` keeps tips, idle lines and overheard talk quiet meanwhile.
- **The Port Gallery** (`#hull`): brass telescopes on a turning ship. A child has five things on a list and is banned from the big glass; find them for her. The notebook has a name on the cover. `SAVE.tilda`, `SAVE.log`.
- **Lowmarket** (`#lowmarket`): Sami, three baskets and a floor that spins, so a straight throw leans. Win and choose what goes on Midwatch's first lantern (`SAVE.lantern`), which is there on the night.
- **Structure and Records** (`#vaults`): four surveys of Section Eight, slid over each other until the lines meet, and Anand in person (`SAVE.anand`, remembered in his crate).
- **The Vaults** (`#vaults`): stand a row of beds with Ruth, working on the breath, and then listening (`SAVE.row`, remembered in Struck).
- **The League depot** (`#depot`): three rounds in a chalk ring against Pim, Oda and Cem. They cover up after a few straight hits and answer with a punch that has to be dodged; a heavy or a shove opens them (`COVER` in `engine/16d`; `boxer: n` on an enemy type). Losing costs nothing. At the end, a lamp nobody would light (`SAVE.lamp309`, Outworks standing +1).
- **Orbit** (`#orbit`, from the tug's helm once Derya is speaking to you): fifteen gates against the Gannet: the Litter, a dead hauler's ribs, the front of Meridian, and home through the hole in dish twenty-four. The middle of a gate and the Gannet's wake refill the boost. She gets quicker each time you win (`SAVE.raceBest`, `SAVE.raceWins`).
- **Audio:** 121 more Tender lines (groups `ports`, `socks`, `records`, `chalk`, `race`; 905 in all) and 16 more sounds (193 in all).
- **Test:** `tests/pastimes.cjs` plays them all from start to finish on a fast clock (`PHONE=1` for a phone).

### The thinnest drops, built up (23 Dec)
- **The inquiry** (`#struck`): four days in the Assembly chamber, played instead of told. Speakers, a fragment to put back together, the names of the dead, and what she says for herself.
- **Reported Killed** (`#escape`): something of everybody's set down on the wet sand between waves, and one thing of her own or nothing (`SAVE.left`: `clip`, `number`, `nothing`). After the wardens, she flies the skiff up through the storm wall: pale cloud lifts, lightning warns first, and the crates on the net can go (`SAVE.crates`, 0 to 4, 60 h each). The crew hold their own wake in the mess afterwards, and Noor replaces the clip.
- **Station Six** (`#terra`): with the machines down and the core gone, four levers by the big fan. Bring three processors into step with Number One: the hums wobble slower as they get close, and the striped wheels stand still. Four minutes of air, and what she does with it (`SAVE.air`: `breath`, `jar`, `sound`). The jar sits on a shelf by her bunk with Miriam's label on it, and there's more to it after the Landing.
- **Station Fourteen** (`#outpost`): climb the mast. Tap on the breath for the next rung, hold to clip in when the wind comes; unclipped, the line catches her where she last clipped. From the top you can see the old sea wall. Put the beacon out, leave it lit or take the lamp (`SAVE.mast`: `dark`, `lit`, `lamp`). The lamp hangs over the mess table; a light left on gets talked about on the band.
- None of them is compulsory at the two stations: the pad is open as soon as it used to be.
- **Fixed:** Meridian's glimpse no longer talks over a game; tips are a readable width on a tall phone; a room's title no longer prints over a choice; the marker ring under her feet is hidden in scenes.
- **Test:** `tests/pastimes.cjs 8765 inquiry drowned air mast`.

### Three more thin ones, and one night in WY 31 (23 Dec)
- **Day Sixty-Three** (`#ff2`): the chamber is too heavy to lift, so it goes on the end of her line and she drags it (`TOW` in `levels/22b`). It keeps going when she stops and swings wide when she runs round it; anybody in its way goes down. Left alone with it, the other crew cut the line. At the pad the lid comes up, and there's something painted on the inside (`SAVE.morning`: `noor`, `lid`, `left`).
- **The Coast Lander** (`#harbor`): the data core still thinks it's flying. Before it comes out, she flies the last log of Lander Nine on the old screen (`levels/22j-the-last-flight.js`): hold to burn, lean, stay out of the sea. However well it's flown it comes down eleven kilometres short, because that's what happened. She decides who gets the log (`SAVE.nine`: `band`, `miriam`, `mine`). No filter is used while she's at it.
- **The Landing** (`#landing`): once she has the Charter, the storm takes the skiff off the shelf and Noor can't see the ground. Eleven hand lamps stand in front of the shut round door, and a flying helmet with a nine on it. She swings one like a swing, pushing the way it's already going; held wide, it brings the skiff in (`lamps()` in `game/levels/landing.js`). Then what becomes of the lamp (`SAVE.lamp11`: `wall`, `noor`, `row`). The tide waits while there's no skiff to run to.
- All three are remembered on the tug: chalk over a door, a panel over her pillow, a lamp in the mess window, three new conversations and two lines on the band.
- **Checked against the bible, and put right:** the stations have been dead about a hundred years, not two hundred (terraforming ended in WY 220); the Listening has listened for a hundred and seventeen years; Gauge's Lowmarket figures at the inquiry; the poacher's "before your concession"; Miriam's thirty years with the levers; and two "great-grandmothers" who would have had to be alive three centuries ago.
- **Test:** `tests/pastimes.cjs 8765 tow nine lamp`.

### Three quiet scenes that come back later (23 Dec)
- **The Roll** (`#berth`): the Keeper leaves the last letter of Quill's name for whoever stood nearest him, so she cuts it (`cut()` in `game/levels/berth.js`). Tap the hammer, lean the graver, keep to the chalk. The plate keeps the exact line she cut (`SAVE.cutP`) and shows it in every later scene in the Vaults. Then leave it, have it put right, or hand the hammer to his mother (`SAVE.cut`: `mine`, `straight`, `mother`).
- **Lowmarket by day** (`#lowmarket`): seven cups of tea on the yard floor. Slide each one to where a passing hauler shakes it most, and they come out in a dead straight line (`cups()` in `game/levels/lowmarket.js`). She decides who to tell (`SAVE.cups`: `structure`, `tobias`, `log`). Nothing comes of it, whoever she picks, and that turns up at Midwatch, at the inquiry (she does raise it: the form can't be found, the office says it'll look, or the log is read out and laughed at) and in Anand's crate.
- The oil seller with the cups is Noor's cousin Hala, in Noor's good shoes. Tender doesn't ask her name, so the caption doesn't give it. The shoes are what Sami's message from behind the Eight is about; he only says "the oil seller", so Noor is the first to tell Tender the name (`SAVE.hala`).
- **Midwatch** (`#midwatch`): the first lantern is lit by hand, from a taper, in a draught (`flame()` in `game/levels/midwatch.js`). Keep her hand on the side the wind comes from. Then Kasimir, Dima and Nadia bring theirs to be lit; they're three of the ten she goes back for a minute later. The wind nearly always blows toward the yard. The last of the flame goes to somebody (`SAVE.light`: `sami`, `nadia`, `dad`) and is seen again at the sealing.
- `handTo(h, P, side, [x, y, z])` in `systems/40c` puts anybody's hand on a point in the world. Passers-by now keep out of the way of a scene's camera (`inShot` in `systems/42`).
- **Fixed:** with two men in front of her, pushing the stick at one could still hit the other. The fight camera turns to keep both in view, so the stick is rarely dead on, and the nearer man won. Now direction counts for more than distance (`strikeTarget` in `engine/16`).
- **Test:** `tests/pastimes.cjs 8765 cut cups flame`. New: `tests/names.cjs` checks every file in `game/` asks for everything it uses (a missing name only showed up when that level loaded).

### Nothing walks through anything (23 Dec)
Every level gone over for things that pass through each other. Before: about 700 patches of floor where Tender could stand inside a wall, a bench or a tree. What's left is ankle to knee high (rubble, lamps, flower beds).
- **Solid ground** (`engine/05b-solid-ground.js`): a 10 cm map of what's solid, drawn from the scenery you can see. It has three layers: what stops a body, what stops a shot and the camera, and what hangs overhead (2.1 to 3.5 m), which stops the camera alone. A place the scenery would cut off is joined up again. Chapters read a finished map (`05c-solid-maps.js`, written by a tool); contracts draw their own as they start. `userData.soft = true` on a mesh keeps it out; `?nosolid` in the address turns it all off.
- **After moving scenery:** `node ../tools/solid-map.cjs 8765 [chapter]`, then build. A new chapter's name goes in the list at the top of that tool.
- **People:** passers-by keep an arm's length from each other and go round stalls and hedges (`walkerWay` in `systems/42`). Anybody who can't get somewhere heads for the next place.
- **The Spine:** ribs, engine pods, cradle arms, nets, racks, roof beams, the booth, the foundry's struts and its swinging mast can all be bumped into and kicked off (`hard`, `hardRun`, `hardFrame` in `game/levels/spine.js`). The loose cargo was meant to be solid and wasn't: it is now, and it drifts off when she knocks it.
- **Camera:** no longer ends up inside shelf tops, banners or awnings.
- **Harbor's guide cords** hang slack between their posts, so she steps over them.
- **Test:** `tests/clip-scan.cjs 8765 [chapters]` lists what's left. It covers everything on foot except the opening and the short jobs; the Spine has to be flown.

### Her weight goes on the way up (23 Dec)
The lift ride up Spoke Seven starts at the Floor's nine tenths of a g and ends at nothing. Now her body shows it.
- **Light gravity** (`engine/37d-light-gravity.js`): a level turns it on with `G.lite = true` and moves `G.gravity`; only the Spoke Seven ride does. Standing, her heels come up, then she's on her toes, then a breath lifts her. Walking turns into bounds she can't steer in the air. A blow that lands pushes her back; one that misses carries her round. The same goes for whoever she's fighting.
- **Two who didn't clip on:** two Outworkers ride up with her. She fights the first at about half weight. The second says he's never met him, waits for the weight to go, and then lets go of his strap. The car holds short of the top until he's down.
- **The car:** a joint in the rail every few seconds, loose things that bounce higher each time and then stop coming down, and a weight readout by the door.
- **The aft Spine is solid:** the ribs, the freight lift's cage and car, the hoops, the signs, the foundry's end, every frame in the line car and the lock, the suits on their rack, the crane arms and the cutter's engines. Thin ropes and guy wires still aren't. About 33,000 places she could fly through a surface, now about 1,600.
- **The line car's windscreen** has two leaves in the middle that run back when it clamps to the cap. She used to leave through the glass.
- **Lane two:** the lost sandwich Spine Control keeps mentioning turns up.
- **Tests:** `tests/spine-scan.cjs 8765 [fore yard ride lock out]` lists what's drawn but not solid. The autopilot no longer waits for ever just short of the foundry door.

### Rough spots, gone over (23 Dec)
- **Getting off Harbor:** the skiff used to leave into blank sky. Now it goes up through the cloud and comes out above it, with the Second Opinion waiting (`22k-the-way-up.js`, shared by every drop but the opening and the storm).
- **Midwatch, the people she leads out:** they walk where she walked. They used to make straight for her back, and a stall in the way held them until the air ran out. Test: `tests/follow.cjs 8765`.
- **Invisible posts:** `tools/solid-map.cjs` didn't notice things that move inside an `InstancedMesh`, so Midwatch's drifting lanterns were frozen into the ground map wherever they'd got to. It does now, and every chapter's map was drawn again.
- **Random drops:** the step in `05b` that joins up ground the scenery cuts off never ran (it had ended up behind a `//`). Test: `tests/reach.cjs 8765 [first] [how many]` opens a run of contracts and lists what she can't get to.
- **The camera** checks it can see her, not only that its arm is clear, and on a random drop it knows the height of a sloping side. Test: `tests/cam-watch.cjs 8765 [chapters]` (`CHECK=1` hangs a plate in front of the lens, to prove it's looking).
- **The rival skiff** picks a clear patch, flies in, and lets its crew out down the ramp. It's solid, and so are the engines on ours.
- **The cargo net** is a net. It's lobbed at where she is; from more than five metres it used to go over her head.
- **Scenes given a camera:** Tobias at the round window (`bhShot`), and the Charter, up to Miriam (`ldShot`). A shot held with `SIDE.frame` now leans in slowly (`{ still: true }` stops it).
- **Rebuilt:** the public in the inquiry's gallery, the suits on their hooks (`suit` in `06b`), the piers in the storm, the sleeper's bed inside the chamber, the big rock in the Litter.
- **On screen:** nothing from the drop shows behind the end card or half under the film bars. In a narrow window the objective keeps clear of the panels.

### Their side of it, and the street (24 Dec)
- **Enemies have more than a swing** (`16e-their-side.js`): a front kick, a leg sweep, a shield bash, a leap, a grab and a feint, by who they are (`FOE_MOVES`). Each has its own windup, reach and poses (`CPOSE` rows ending A, B, H, F; legs in `kickLeg`). All of them can be rolled away from or countered. The Ox only adds the kick, and the prologue none.
- **Held:** a grab needs a second man standing. Every press loosens it, four and she's out with an elbow. Do nothing for 2.4 s and she's thrown.
- **They see it coming:** now and then the first blow finds nobody there. Never twice within seven seconds, never on the Ox.
- **Nerves:** friends flinch when somebody goes down, and one in three gets angry. Badly hurt, they limp and hold their ribs. The last one of three or more may give up: hands up, then over to whoever's nearest on the floor. It counts as beaten and the fight ends.
- **Before the fight** they're bent over something or looking the other way, and somebody hears her (`wakeTick`).
- **Waiting their turn** they beckon, slap the bar into a palm or knock on the shield (`GST` has every gesture: `gest(h, 'nod')`).
- **Allies** step in to him, keep an arm's length, and don't throw the same blow each time.
- **The street** (`42d-street-life.js`): people nod to her, stop to talk in twos (09j's talking and listening, through `h.chat`), stroll together, carry crates and sacks, and children play tag. It has its own dice, so no level's dressing moved.
- **Test:** `tests/their-side.cjs 8765`.

### Who they are, people at work, and Harbor without her (24 Dec)
- **Gunners have habits** (`16f-who-they-are.js`): they reload, jam, change places, back off when she's close and use the butt. A heavy blow can knock the gun away, and he'll go after it. Tuning: `GUNS`.
- **Captains have a move of their own** (`BOSS_MOVES`): a ground slam, a boot of grit, the haft, Ruslan's forehead. After a slam the maul is stuck: that's the opening. None of these on the Ox or in the prologue. How often: `FOES.boss`.
- **Half beaten, it shows:** captains limp, spark and lean on the maul. The bosun takes his helmet off. When a captain falls, his people are easier to talk out of it. Ruslan ends on one knee.
- **Machines** lose plates, vent after three blows (hit them then) and run down before they fall.
- **On the Spine** the last of them may let go of his bar and drift off. Hurt flyers' jets cough, and a hurt cargo frame's lamps blink out. The rivet gunners reload and jam like the ones on the floor, and point the gun where they're looking.
- **The crew** pull people off her, stagger when they're hit, and sit with whoever was knocked down.
- **People at work** (`42e-at-work.js`): sweepers, sellers, a window-washer, a painter on a ladder, clerks, readers, a band by the reservoir. `person(o, x, z, yaw, job)` puts somebody anywhere; the jobs are in `JOBS`, and `handTo` keeps their hands on what they're holding. A few say something once if she stops beside them (`says`).
- **Number Six reservoir** comes up to its steps. Paving used to lie over the near edge, with boats parked on it.
- **The Berth Hall and Medals:** the seats overhead and the Council's chairs aren't empty any more. People near a fight get their heads down.
- **Lowmarket's yard:** the school painted one blank wall and everybody else pasted bills on the other. Both are there at Midwatch.
- **Harbor goes on without her** (`22l-still-going.js`, `harborLife`): loose sheets bang in the gusts, lamps fail and spark, old machines still try to turn, another crew is at work on most sites (cutting plate, swinging crates off a hoist, or sorting what they've got by a drum fire), and people have left boards, cairns and burnt ground. Other people's skiffs have their own names and paint.
- **Orbit** has traffic: tugs hauling wreckage, ferries at Meridian's cap, storms on the night side, debris burning up.
- **The chart in the mess** (`25c-the-chart-on-the-wall.js`) is drawn from the save: where she's been, what she's been paid for, who's cross with her.

### The signal laser, and what everybody up there knows (24 Dec)
The rule: no guns inside a pressurised hull; where they do make sense, something futuristic that belongs in this world.

- **What it is** (`engine/16g-the-lamp.js`): the voyage ships' signal laser with the limiter out, on her left forearm. The code and the saves still call it the lamp (`LAMP`, `SAVE.lamp`); everything the player reads says laser. Heat instead of ammunition: about five quick ones and it shuts down till it's cold. It weakens past eight metres and reaches 22 (40% more with the lens, a third less in a storm).
- **Where**: Harbor only, and never in the prologue. R or the right mouse button, RT, or the LASER button on a phone, which only appears when she has it.
- **Aiming**: tap for a pulse from the hip. Hold, and the barrel runs out past her fist and the camera comes in over her left shoulder (the arm it's on) with a sight (`#sight`: four ticks that close as it draws, a ring for the heat, and the name of what it's on). It starts on whoever she's nearest pointing at; looking moves it, and it settles when she stops looking (`lampSight`). Let go for a full shot. STRIKE or the left button is a trigger while it's up, and held down keeps the beam lit; on a phone, just keep holding LASER. On a pad, LT aims and RT fires.
- **Where it lands** (`LZONE`, `laserHit` in `engine/16h-what-it-burns.js`): a head shot does half as much again and blinds him for a bit, the hand makes him drop what he's holding, the legs put him on the ground. A full shot goes through him into the one behind. A lit beam sets his suit smoking and he stops to pat it out. A warden's shield throws it back at an angle, and it can hit somebody else. Machines vent.
- **What else it burns**: black lines with glowing edges on walls and ground (`scorch`), and pairs of cutting-gas bottles on contract sites and drops, though not at the Landing (`gasLay`, placed from the site's name, never within reach of the pad or anything she uses). They go up on a full shot, or whistle for .75 s first if they're only nicked, and hurt anybody within four metres, her included. `LAMP.marks` holds everything that isn't a person.
- **Five tins on a plank** by the pad on contracts, till she's done it. Noor asks to see. All five pays ten hours, once (`SAVE.tins`).
- **The wardens have them** (`laserFoe`): outdoors, warden guns and sentries fire a red beam instead of a bolt. The line follows her, stops and goes white a quarter of a second before it fires, and it fires where it stopped. Salvage crews keep their rivet guns.
- **At Noor's bench**: the lens and the heat sink, and now a second coil (the lit beam burns hotter) and a splitter (a full shot jumps to a second man).
- **Sound**: the weapon loads its own recordings wherever she might have it (`lampTick`). Before this, Harbor never loaded them and they were all synthesized.
- **Why**: Quill asks on the Ox why the Cordon doesn't carry (17). Day Sixty-Three has it already. Noor straps it on her aboard after the first drop (28), or leaves it in the skiff if she doesn't stop to talk. Two upgrades on the bench, the voyage lens and the heat sink.
- **The mess** (`systems/28d-what-everybody-knows.js`): six scenes on the Silence, the Asking, the Long Stoppage, Halima Castellanos and the certificate. After a drop there's one scene about the drop and, if she stays, one of these. The certificate one doesn't wait.
- **The certificate**: Ruth nearly tells her in the cell (21); the crate makes her notice she's never seen it (28); Ruslan says the rest. What it was traded for is for the Return.
- **Voice**: Tender's lines and all of the laser's sounds are recorded (`lines.cjs` groups `lamp` and `lore`; sounds `lp-*`).
- **Tests**: `tests/lamp.cjs` (26), `tests/mess-lore.cjs` (3).

### The Return begins: Good Paper (24 Dec)
Act Three's first chapter (`game/levels/paper.js`, `#paper`), in the Berth Hall, ninety days after she's read out dead.

- **Getting there**: Yusuf's boat, on the tug by the drop bay, once `SAVE.reportedKilled` is set. It's the next marker after *Reported Killed*.
- **The rooms** are the ones `berth.js` builds. `QB_ROOMS` in `tools/stitch.cjs` says which level is built first; `berth.js` leaves out its own people and story when the mission is `paper`.
- **Being known**: Idris and Speaker Gauge look round as they talk, and what they can see is a patch of light on the floor. Stay out of it, or keep somebody between. Running makes it quicker. If one of them places her, she walks back to the doors and starts across again; nothing she's bought is lost.
- **Haggling**: three notes, sixty thousand hours. Three of the guests say something worth knowing, and each gives a cheaper way to buy. Pay full price for everything and Derya puts her own share in.
- **What it's for**: Okafor's note is dated Day 43, two days after Lowmarket and before the trial. Ruth tells her what the certificate bought. `SAVE.paper` keeps what was spent, what she asked her mother, and whether Derya paid.
- **Made up for this**: Ilse Varga (the Bible had "name TBD"), Berth Adeyemi, the relief being paid for in borrowed hours.
- **Voice**: none of Tender's lines here are recorded yet (no credits).
- **Tests**: `tests/paper.cjs` (16); the bot plays it in `chapter-finish.cjs`.

### His Own Files (24 Dec)
The Return's second chapter (`game/levels/files.js`, `#files`): Structure and Records after hours, in the rooms `vaults.js` builds.

- **Why she can walk in**: whoever holds a third of a concession's debt may inspect its books. The clerk has had the form ready for thirty-one years.
- **The hunt**: seven drawers, three that matter. It pays off the inquiry, where the fragment had one straight edge and the corner of a yellow tag. The tag says it came in on Day 2; the slip says Okafor signed it out on Day 43 and back in on Day 50, with thanks. The marker only appears if she's been stuck for more than a minute.
- **Why he did it**: the Bible says he was protecting his father. His father passed Section Eight in WY 311 with no survey made, and Tobias kept the paper.
- **The dark**: red drawers ring. Three wardens, and the pool of light in front of each is what they can see (`clear()` checks the stacks and the walls). A good look turns that warden into an ordinary fight. Being put down puts everybody back on their rounds.
- **The choice**: whether the father's file goes in the envelope. `SAVE.files = { dad, fought }`.
- **Made up for this**: Chidi Okafor's first name and job, the right of inspection, the coloured tags.
- **Tests**: `tests/files.cjs` (16); the bot plays it in `chapter-finish.cjs`.

### On the Hour (24 Dec)
The Return's third chapter (`game/levels/hour.js`, `#hour`): Lowmarket at five to midnight, ninety-nine days on, on the streets `midwatch.js` builds, with Bulkhead Eight down.

- **Before he comes**: the tea stall, the names painted on the door, the panel she used. Each has a reason to be there and one of them gives her something for him: Sami's joke book, kept back from the inquiry.
- **How she proves it's her**: the reservoir joke, which only the two of them heard. He's glad for about a minute. Then he hits her.
- **The fight**: hands only, inside a hull. `ENEMY_TYPES.idris` has a `brain`, which the combat code asks before it does anything (`take`, `pick`, `land`, `tick`). Whatever last worked on him he's ready for, for six seconds; the plate under his name says what. A counter always works. At two thirds he uses his line; for the last third he's stopped watching. Each part lasts at least eight and a half seconds, so what he's got to say in it gets said. The bell ends it, not a knock-out.
- **Losing** isn't dying: `G.bout = { lost }` is called instead, he waits, and she gets up.
- **Afterwards**: the last joke in the book, what he left out of his testimony, two choices. `SAVE.hour = { said, asked, falls }`. He says to ask him if she ever needs a door opened, which is what the Spine chapter leans on.
- **Coats**: long coats have an inside now (`fLining`), and the hanging fronts don't catch the rim light, so a stride no longer shows a bright edge with nothing behind it.
- **Made up for this**: Hala's shoes on the door, the joke book's number (406), the hour bell going on being kept in Lowmarket.
- **Tests**: `tests/hour.cjs` (19); the bot plays it in `chapter-finish.cjs`.

### Six Lamps (24 Dec)
The Return's fourth chapter (`game/levels/assembly.js`, `#assembly`): the Assembly chamber again, a hundred and four days after she died, in the room `struck.js` builds.

- **What it's for**: Speaker Gauge was sent the slips from *His Own Files*. Six lamps open an inquiry again. She has one, and wants the other five asked out loud.
- **Who's come**: a dish rigger, the Records clerk, Anand between two wardens, the tea seller, Idris. Each knows one thing: the tag, the signature, that the hull tore outward, the saucers, and what he said on the radio.
- **The hearing**: a Speaker asks, and there's about half a minute to get to the one person who can answer. The wrong person costs six seconds. If nobody answers, the chair comes back to it and the marker shows who. It can't be failed.
- **Tobias** has the room cleared because the floor might not be safe. He's right about the floor. The Assembly's own rule is that nobody's put out once the first lamp's lit, so she and Idris hold the wardens off: three, then four while he's on the stand. Going down isn't dying (`G.bout`): the front bench picks her up.
- **Gauge** knows her by how she holds the rail. What she wrote on day one of the inquiry depends on what the player did with the fragment (`SAVE.frag`).
- **What it leaves for Act Four**: every survey of the keel in nine days, Tobias looking frightened, and whether Lowmarket was cleared that night or left until there's paper. `SAVE.assembly = { said, eight: 'now' | 'wait', lapsed, falls }`.
- **Shared with `struck.js`**: `AS` (in `ST`) leaves out the Vaults, the cell and the lift; `STS.inq` lends its cast, seats and shots. A cast member can have a `pose` of their own now.
- **Made up for this**: the other five Speakers' names, the rule about an open vote, the rigger, the saucers.
- **Tests**: `tests/assembly.cjs` (21); the bot plays it in `chapter-finish.cjs`.

### Karaca's Price (24 Dec)
The Return's fifth chapter (`game/levels/price.js`, `#price`): outside, in zero-G, at the end of a Listening boom, two nights after *Six Lamps*. It uses the last leg of the room `spine.js` builds (`A.K` lends its builders).

- **What it's for**: Yusuf Karaca says what getting her off Harbor costs. The Cordon's book has him down for forty ships. He says good evening and 212 sets of lights come on. He wants the back door open the night the Charter's read, and his people in the room.
- **The arms**: Meridian's four longboats, eighty places each, were chained up on the night of the lamps, over Tobias's name. She cuts eight locks. Wardens come after the first boat and the third; Cutter Twelve comes after the fourth, and stops when both her engines are out.
- **The laser with no floor** (`lampZero` in `16g-the-lamp.js`): it points where she looks, up and down included, reaches 46 m, and puts a ring of light on whatever it would hit. `LAMP.marks` are things to burn that aren't people. L or the right mouse button (R is up when there's no floor), RT on a pad, LASER on a phone. Holding STRIKE keeps it lit here too.
- **Two answers**: how his people come in, and whether she tells him what she thinks is wrong with the keel. `SAVE.price = { terms: 'clean' | 'open', told: 1 | 0 }`. The ships are the only way off Meridian for more than 320 people, which is what Act Four needs them for.
- **Wardens in vacuum**: `wdRush`, `wdGun`, `wdHeavy` (`45c-spine-crew.js`), with things of their own to shout.
- **Put down in a fight**: the fight starts again; boats already cut loose and engines already out stay that way.
- **Made up for this**: the longboats and their names, the number 212, his boat *Second Helping*.
- **Tests**: `tests/price.cjs` (15); the bot plays it in `chapter-finish.cjs`.

### Bulkhead Eight (24 Dec)

Act Four, last chapter, and the end of the story (`eight`, `game/levels/eight.js`, in the streets `midwatch.js` builds). `node tests/eight.cjs <port> [lane 1|2|3|4]`.

- **The door** winds from both ends at once: STRIKE each time Idris pulls. Early does nothing. The three hundred and forty names are on the front of it, and go up with it.
- **Bulkhead Nine** (`LMK.nine` in `43b-lowmarket-streets.js`, only built for this chapter). Its keeper is Orla Winder. Two of her hands at a time go for the wheel (`e.errand`), and every hand on it brings it down quicker. It never shuts: the people under it won't let it. All three answers to her lead to the same telephone.
- **The hold**: keep STRIKE held, wind it back when it slips. People stop and talk; the clock (`S.h`) mostly runs while nobody's talking. It can't be failed, only let slide. It doesn't end until the street's empty.
- **The bell**: back in for Gauge in the dark, and home against the gale. Falling over costs nothing but time (`G.bout`): Gauge gets you up.
- **Two mornings**, one for each way the sitting went (`SAVE.reckoning.way`), then the window. Neither one is called right, and nothing counts the people out.
- The crowd is one set of instanced walkers on one path (84, or 40 on a phone). They wait at whichever door is too low, step round anybody in the way, and aren't drawn between the camera and whoever's talking (`S.near`).
- The lamps going out: `lights(k)` finds everything lit in the square the first time it's needed and turns it down together.
- `SAVE.eight = { way, nine: 'same' | 'look' | 'air', last: 'sat' | 'orla' | 'left' | 'yes' | 'quick' | 'tobias', tries }`.
- `MER.at` pins the time of day on the Midwatch set (the morning). `MER.off` stops the Floor altogether (the window).

### The Reckoning (24 Dec)

Act Four, third chapter (`reckoning`, `game/levels/reckoning.js`, in the hall `berth.js` builds). The choice the game's been walking to. `node tests/reckoning.cjs <port> [lane 1|2|3]`.

- **Half a step behind.** Ruth walks to the window and Tender follows with the book. Get in front and she stops and waits.
- What Tobias does before the reading comes from *The Rigger's Walk*, who's still in Lowmarket from *Six Lamps*, how the boats behave from *Karaca's Price*, and how the question's put from *The Keeper*.
- **Read it:** seven wardens, and nobody in the hall is allowed to speak (`G.hush` turns off fight talk). Half of them are after the book and not her (`e.errand = { x, z, sp }`, in `engine/38`: an enemy sent somewhere; hit him and he forgets it). A hand on the page and Ruth stops, looks at it, and starts the line again. Losing starts the fight over from the same line. After the last line whoever's still standing just stops.
- **Don't:** forty-six hands. There are eleven. Marguerite, Berth Adeyemi and Tobias can each move a side of the gallery, and it takes all three. Then she signs for it.
- The ninety: whoever `systems/42e-at-work.js` seats at the front (job `vote`), and forty-five more behind them, instanced, each with an arm.
- `SAVE.reckoning = { way: 'read' | 'spare', hands }`.

### The Keeper (24 Dec)

Act Four, second chapter (`keeper`, `game/levels/keeper.js`, in the rooms `vaults.js` builds). `node tests/keeper.cjs <port> [lane 1|2|3]`.

- **Two to a plate.** Ruth has the other end. The stick is your end of it, up and down; the bubble in the level on top says how it's going. Level walks quickly, crooked walks slowly, very crooked gets put down and picked up. After two of those Ruth takes most of the weight and doesn't mention it.
- The hull knocks during the second one: the lamps go, and every plate left on the wall answers.
- The third plate is turned over on the pew. Two choices follow: where her father's certificate goes, and how the Charter's going to be read. Both are kept in `SAVE.keeper` for the sitting.
- **Hats.** The wardens take their helmets off, because it's the Vaults. Hands only: the laser's no good where there's air to lose. Ruth hits the first one to come within reach of her, with the mallet, through the shield. Afterwards they're put to bed in the pods.
- The test bot used to walk her straight at the next stop on *The Rigger's Walk* and not at the gap in front of it. It follows the marker now. It also found a real one: the stretches of that walk met edge to edge, and a person walking (not placed by a test) couldn't get from one to the next. They overlap now.

### The Rigger's Walk (24 Dec)
The Reckoning's first chapter (`game/levels/keel.js`, `#keel`): outside, on foot, under the drum. It uses the sky and the hull that `hull.js` builds for the port gallery, whose lit windows are behind her when she starts.

- **The walk**: 170 m of grating hung under the keel. `KWALK` (`06-level-the-patient-ox.js`) is where there's something to stand on; the rails work themselves out from it. There are two places where the plank's gone and she swings over on her line.
- **The bell**: her father's harness bell rings about four seconds before the hull knocks. Be by a post, or hold USE. Otherwise she goes over the rail and the line fetches her back. That costs a bit of health and isn't dying.
- **The paint**: four things to look up at. Section Eight ends at frame 58 and the yellow rings go on.
- **Two fights** with Structure's wardens. The laser's allowed: it's only hull and stars.
- **Tobias**, on a bench at the end of it with a flask he can't open. What he knows, for how long, what Harbor's for, and her father. Harbor comes round while he's saying it. Then a frame goes, and he isn't clipped on.
- **What it leaves**: `SAVE.keel = { said: 'read' | 'come' | 'ask', falls }`, the certificate, and Lowmarket's lights going out.
- **A glass helmet**: `h.setBowl()` (`09e-figure-rig.js`), so there are faces in it. For anybody with a face of their own.
- **Tests**: `tests/keel.cjs`; the bot plays it in `chapter-finish.cjs`.

### Reading speed (24 Dec)
Captions used to hurry whenever anything was queued behind them, including the rest of the same conversation: in a long scene everybody without a recorded voice went by in half a second. They only hurry now for a backlog of separate chatter. In a scene, Enter or a tap on the line goes to the next one, and an end card waits for the last thing anybody says.

### The ugly places (25 Dec)
A pass over every chapter with one question: does this look wrong?

- **Bulkhead Eight's street was missing.** Its paving, walls and ivy had been hung on the next door along, which moves. It played through perfectly, so no test noticed. `node tests/whole.cjs <port> [chapter ...]` now looks straight down from everywhere she can stand and checks something is drawn. The crowd carries its quilts and lanterns.
- **One Meridian.** `systems/42g-meridian-outside.js` is the ship from outside: six hulls end to end, turning. The Patient Ox, the tug, the orbit jobs and the Spine all use it. Two of them used to show the hulls side by side.
- **The Rigger's Walk** is painted, rusted and lit by work floods, with plates bolted over the painted cracks and three that have gone right through. It was black because `mergeGeos` threw vertex colours away. It keeps them now if every piece has them.
- **Harbor landings and take-offs** are filmed from the seaward side, facing the place she's come to. The skiff comes in over the site. No boulders land where the camera stands (`padClear` in `engine/40-camera.js` looks first), and the sky from orbit no longer bleaches a storm site.
- **Chapter One:** the fly-past keeps pace with the talk, and the engine core is a column of plasma in its rings.
- **Smaller:** the drowning beacon in the Exile's last shot goes down under water you can see into; the pale patches on the climb are cloud; the Council's ninety get a look along their galleries; the Assembly has real drapes; the Price's chain links touch; no rail through His Own Files; the pew no longer hides Ruth.

### More of her (25 Dec)
What she can do, what she does when nothing's happening, and how quickly she answers.

- **Moves from where she already is** (`engine/16i-more-of-her.js`). No new buttons:
  - STRIKE out of a roll, or up off the floor: **the rise**, an uppercut that comes up with her.
  - STRIKE after a leap back: **the spring**, straight in again, from as far as the leap took her.
  - SHOVE from a sprint: **the slide**, down on one hip and through his ankles. STRIKE straight off a vault: boots first.
  - STRIKE at somebody behind her: **an elbow** if he's close, **a heel** if he isn't. She keeps her back to him until it has landed.
  - STRIKE again after a heavy: **the back fist**, all the way round, at everybody within reach.
  - With a taken bar she uses the bar: across, back, and over the top.
  - The stick steers a string: pushed in, close work; pulled away, boots; across, hooks and the long kick.
  - `KIN` says what each new blow counts as (an elbow, a heavy), so guards, balance, drops and the rival who reads her all understand it without knowing its name.
- **Idles that are hers** (`engine/37b-tender-manner.js`). Hands are placed with the cast's arm solve, feet with her own. Her father's check is all three parts now (and there's no clip to find once she's left it in a lander). She ties her hair back, works an orbit out on her fist, puts a palm to the deck and listens, wipes the laser's glass, leans on a wall if a real one is behind her (never on the Roll), stands the Cordon's way while she's in the uniform, and does the chin at her statue. Which one depends on where she is, what she's wearing and what just happened; she goes through them before one repeats. Badly hurt after a fight, she doesn't check her line.
- **She stands on one leg more than the other** and changes over, instead of standing like a post. Her hands have eight things to say when she talks.
- **Quicker to answer.** A strike pressed anywhere in a roll is kept for the end of it. She comes out of a roll already running. Once a blow has landed, the stick takes her out of it. The first step of a sprint is as quick as any other. Turning to somebody new is eased over a few frames, not snapped.
- **Checks:** `node tests/more-moves.cjs <port> [moves|idles]`, 16 of them.

### More ugly places, and holes in the walls (25 Dec)
Every chapter filmed again at new moments. Two of these were faults, not looks.

- **She could get through walls.** A room that links to the next has its floor run on a metre under the end wall, so the two meet in the doorway. Along the rest of that wall it was still floor. In the Spoke Seven lift a scuffle in a front corner went straight out through the side and left her in empty space; in Station Six, the outpost, the Landing's archive, the coast lander and the contract bunkers she could back into the wall and the camera went out through it. The walls are walls now (`levels/06`, under `blockers`). `node tests/walls.cjs <port> [chapter ...]` looks for it.
- **Tender was missing from her own talk with Karaca.** Anything used in zero g that moved her was undone at the end of the same step, so the close-ups were of an empty shed (`engine/37c`).
- **Repairs on the walls** were blank rectangles hung in front of them. They're cut plate now, with a weld bead, rivets, rust and somebody's date, laid on the wall that's really there. Stencils find a clear stretch of wall too (`bareWall`, `systems/42`): HOLD 1 isn't half behind the galley door any more.
- **Harbor's far wrecks** go dark against a storm front. They were lit by a horizon that had gone, and glowed.
- **Smaller:** the taper stays in her hand for all three lanterns; the tea seller holds the joke book out in both hands; the Archive's lamp doesn't burn her helmet white; she doesn't point out Meridian through a break in the cloud from inside a bunker, or say "from down here" on the way up.

### How she holds the laser (25 Dec)
It had one pose. Now where she is and what she's just done decide it (`engine/16j-how-she-holds-it.js`, weights in `LH`, numbers in `LHOLD`).

- **Quick**: from the hip, one hand. Straight after another: across her body, elbow high, the way she would swing a bar back.
- **Aiming**: up along the line, her other hand under the wrist. She sinks as it draws and rocks when it goes, and tips the barrel up after a full shot. With the beam lit she goes low and wide and leans on it.
- **Within reach of him**: his collar in one hand and the barrel in his ribs.
- **Behind her**: fired past her own hip without turning round, and no wait for the turn any more; then she comes round.
- **After a roll**: down on one knee. **After a leap back**: leaning away from it. **Behind low cover**: up over the top. **Zero g**: the same arms, and her body hangs from them.
- **Too hot**: she holds it away from herself and shakes it. If there's nobody there, she fans it as well.
- **Done**: barrel shut against her palm, sleeve down.
- **Her feet** never moved while she aimed: she slid about in a standing pose. She walks under it now, on the fight's own footwork (`tmStepTick`).
- **The camera** aims over her left shoulder, since that's the arm it's on. From the right all you saw of the weapon was a beam coming out of her helmet.
- **Checks:** `node tests/lamp.cjs <port>`: the hold, her feet, the shot behind her, and that the barrel is clear of her helmet on screen.

### How they hold theirs, and more weak spots (25 Dec)
- **Guns in shoulders** (`engine/16k-how-they-hold-theirs.js`, `RIFLE`): anybody with a gun used to stick both arms out and go flat peach from end to end. Now the butt's in his shoulder, the other hand's under the barrel, and the shot kicks. A warden's coils go dull, red, then white for the last quarter second. The aiming line and the beam start at the end of the barrel.
- **The warning glow** (`foeGlow`) is red and stays red, on visors and on bars and mauls. It used to burn out to cream.
- **The Charter can be read** (`charterTex`, `levels/29`). It was rows of dashes in its own close-up. The words are the ones read out in The Reckoning (`CL` there): change them in both places. The names have run, because it was signed in the rain.
- **Karaca's talk**: over her shoulder, with Harbor behind him, and lit while there's a camera on them.
- **The ends of houses** (`ends`, `levels/42c`): where there's a lane, a wall gets a plinth, a course, corners, sills and shutters, and either a painting or a back door. The paintings are the six hulls, "Look up. Wave back.", a goal under "No ball games", and the allotments. Walls nobody can see get nothing.
- **Marguerite and Tobias** have faces in the Berth Hall. Their skin and hair were so near white that any light burned them out.
- **The sleeper's pillow** on day sixty-three was a slab. It's a pillow.

### Who they are, the rest of them (26 Dec)
- **Everybody who speaks has a row** (`engine/09l-more-people.js`, `MORE_PEOPLE`, merged into `PEOPLE`): Wim, Goran's widow, Lys and Bram, the old man, the server and his mum, the little girl, the tea seller, the Records clerk, the dish rigger, five Speakers and Berth Adeyemi. They were street people with somebody's name on. Most of Eight's are dressed for having been knocked up at ten at night: pyjamas under a coat, a key on a string.
- **What the other side wear** (`engine/15e-who-sent-them.js`, `LOT.dress(e)`): the Ox, the Outworks, the League, poachers and rival convicts were one suit in different colours. Each kind now has the kit for its job, two or three ways, picked by the order they arrive. One fused, vertex-coloured mesh to a joint and shared between everybody, so six of them in front of her is about 7% more draw calls on a phone (the heavies are the worst, at 18%). Machines are still `MACH`, wardens `WARDENS`, the Gannet `GANNET`.
- **Two tugs you'd know anywhere** (`CREW`): the *Fair Weather* in yellow oilskins with a sun on them, the *Kind Regards* in collars and bow ties. The captain has more on than the crew.
- **Capes and ponchos hang.** The top is fixed to the shoulders; the bottom is `h.coatLow`, so the coat code in `16f` swings it.
- **Nine's hands** come out bareheaded, in what they were wearing. They aren't soldiers and it's odd to hit them, which is the point.
- **Wardens who only stand in a room** use `WARDENS.stand(h)`: the plate, and none of the fight.
- **Bulkhead Eight, from her side** (`CAMS[2]`, `V3`): people stopped to tell her their names and you only ever saw the backs of their heads. Now it goes round to their faces, and the street keeps out of the way.
- **The Speakers are lit**: the hall's lamp (`STS.lamp`) comes round to whoever's asking, and goes back.
- **Aprons** come apart straight where the legs start, instead of in teeth.
- **Test:** `tests/who.cjs [kinds crews named nine]`.

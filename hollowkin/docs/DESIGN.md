# HOLLOWKIN: design and technical notes

This document covers the vertical slice: what exists, how it works, and where it falls short.
Everything listed under "Implemented" runs in the real game. Nothing in it is a mock-up.

## 1. World

Players wake in **The Wakening Hollow**, a warm basin of sediment and basalt around the
**Heartmound**, the organ that kept six dormant kin alive. A **Seep** of mineral fluid lies on the
hollow floor, and lantern mat (luminous fungus) grows along its banks. Beyond the walls are three
regions the kin cannot reach until they dig:

| Region | Character | Gives |
|---|---|---|
| The Wakening Hollow (biome 0) | amber light, sediment, lantern mat | grit, fungus, water |
| The Glasswood (biome 1) | a cavern of conductive lumen-crystal pillars, cold blue light, a second seep | lumen |
| The Marrow Vaults (biome 2) | the fossil ribs of something huge, bone-coloured marrow | marrow (digestible) |
| Deep rock | basalt, memory-crystal veins near the Signal | memory crystal |

**The Signal** is a nine-beat pulse that every kin feels. Its source is **the Sleeper**, a living
body buried in the rock. The Sleeper is made of a material the kin cannot dig (hardness 99). Once
the colony reaches it, kin can stand in front of it and listen. Each round of listening raises
colony insight and unlocks the next step of the mystery (`Sim.onInsight`).

**The ending arc** (`src/sim/ending.js`). Once insight reaches step 4 ("the Sleeper is listening"),
the simulation decides how the story closes. Nothing is picked from a menu:

- **The Answer.** Grow a mature Neural Spire within 12 m of the Sleeper's standing ground. Kin who
  know of the Sleeper then gain an *answer the Sleeper* job, a vigil beside it. When enough
  un-severed kin stand within 8 m together for 15 s (4 kin, or 2 in a tiny colony), the Sleeper
  answers. It gives the colony a sleeperborn child, and from then on it acts as a chorus hub
  (16 m range) through the deep rock.
- **The Silence.** If the colony has reached the Sleeper and then seals its way to it shut (more
  than 40 voxels filled since the arc began, and the nav graph keeps the Sleeper's ground cut off
  from the Heartmound for 45 s), the Signal stops for good. Beliefs swing toward warning and kin
  drift toward individuality.

Either ending opens a modal with an epilogue and the colony's stats. Play then continues. The
Sleeper's standing ground (`Sim.findSignalStand`) is a walkable nav node 4.5–10 m from the Signal,
chosen to be in the largest connected component, so kin can actually walk there.

## 2. Species

The Hollowkin are hexapod lithovores: plated, cool-blooded, and slow to tire.

- **Anatomy.** A segmented thorax with overlapping dorsal plates that breathe. Six legs, each
  with a coxa, femur and tibia. The front pair double as rasps for excavation. A translucent
  **lumen-sac** on the back carries goods and glows with charge. Sensory stalks taste the air, and
  a membrane **veil** flares when they communicate. There is no face in the mammalian sense:
  sensory pits glow where eyes would be.
- **Lineages** (`MORPHS`, `src/sim/genome.js`). **Delvers** are heavy, carry rasps and are good
  diggers. **Bearers** are long-legged, with a large sac, and are good haulers. **Weavers** are
  slender secretors and sensors, good at growing, tending and interpreting. Each lineage has an
  affinity for each skill.
- **Genome.** Each kin has a genome of size, leg length, sac size, crown, plate count, rasp,
  girth, two hues, pattern, glow hue, voice frequency, gait timing, nervousness, and adaptation to
  lumen and to the Signal. These genes drive both the procedurally generated body and its behaviour.
- **Temperaments** (`TRAITS`): deep-listener, restless, steadfast, voracious, thin-shelled,
  resonant, hoarder, tunnel-born, skittish, echo-born.
- **Needs** (`NEEDS`). *Charge* is metabolic energy, from nectar, lantern mat or marrow.
  *Saturation* is membrane fluid, from seeps. *Coherence* is connection to the chorus.
  *Integrity* is regenerative stability, restored by rest and by cocoons. A kin dies when charge,
  saturation or integrity runs out.
- **Reproduction** (Brood Membrane). Two kin exchange genetic material into a seeded brood. Once
  the brood is fed nectar, it gestates for about 80 s and a child is born. The child's genome
  blends both parents with Gaussian drift and possible mutations (extra plates, pale shell, long
  crown, double sac). It also adapts to the environment: children born near lumen inherit
  lumen-adaptation. Children are tethered to both parents through relationships.

## 3. Collective consciousness

The chorus is not a perfect hive mind (`src/sim/collective.js`).

- Every slow update, kin within 7.5 units link to each other, and to Heartmounds and Neural Spires
  (whose range is 11–17 units). Rock between two kin weakens a link. The chorus is the linked
  component that contains the Heartmound.
- **Inside the chorus:** coherence rises, and what one kin learns (`learn()`) spreads to everyone
  linked. Beliefs converge and skills slowly rub off on others.
- **Outside the chorus:** coherence decays (slowly for the steadfast) and *individuation* (`drift`)
  grows. Isolated kin keep their own knowledge and form beliefs of their own about the Signal and
  about themselves (`beliefOf`).
- **Sync** (0–1) is the share of the colony that is linked. High sync spreads knowledge fast but
  makes the colony fragile: a Signal Surge shocks every linked mind at once, and its strength
  scales with sync. Isolated kin escape the shock, and may receive a warning that the others miss.
  *Severance* events can cut a kin loose for a while.

## 4. Simulation architecture

- **Separation of concerns.** `src/sim/` knows nothing about rendering or input. Views subscribe
  to `sim.events` and read state. The headless tests (`npm test`) run the whole simulation in Node.
- **Fixed step.** `Sim.update(realDt)` accumulates time and steps at 1/30 s, up to 12 steps per
  frame. Speed can be ×1, ×2 or ×4, or paused. Every 30 steps a slow update runs the chorus,
  storyteller, flora regrowth, designation refresh and discovery checks.
- **Utility AI** (`src/sim/ai.js`). Every 1.5–2.7 s each kin scores all its options:
  threat (fight or flee), each need, commune or rejoin, dig, seal, haul, supply sites, cultivate,
  tend, fuel the maw, feed or seed the brood, harvest, interpret, explore, idle. Scores weigh needs,
  skills and lineage affinity, traits, the colony's priorities, distance, crowding, relationships
  and chorus membership. A hysteresis of 0.28 stops a kin from dithering between options. The top
  four options are kept in `c.decision` and shown in the inspector.
- **Tasks are generators.** Each task physically walks, digs, carries and grows, one frame at a
  time. Reservations (item, work point, site) are released in `finally`, so interruptions and
  emergency reassignments (a threat, a starving kin, possession) are always clean.
- **Failure recovery.** Unreachable targets fail fast: the nav grid rejects searches between
  disconnected regions, and a failed task key is blacklisted for 10–15 s. A kin standing off the
  walk graph scrambles to the nearest footing. A kin cut off from the Heartmound (by a tremor, by
  sealing, by someone else's digging, or by falling into a pit) first looks for footing within
  12 m that does lead home and **scales the rock** to it, cutting through what is in the way. If
  there is none, it **digs its way** toward the nearest such footing. Walk-graph edges are
  symmetric (a kin never steps down a ledge it could not climb back up), so the graph itself has
  no one-way traps. Long paths have a time budget, and ledges the graph allows but the body
  physics refuse are climbed in a scramble mode.
- **Colony initiative** (`src/sim/initiative.js`). When nobody leads, the chorus pushes the story
  on by itself, one initiative at a time, through ordinary designations and structure sites that
  the player sees in the colony view and can cancel:
  - before the Sleeper's ground is reachable: the kin most drawn to the Signal urges a tunnel
    toward it (curiosity wins unless the chorus is clearly afraid of the Signal), or, where two
    walkable areas are within 6 m, a climbable ramp between them. A failed ramp is followed by a
    tunnel. A tunnel line that is nearly all open air crosses a drop, so the colony tries up to four
    other footings and remembers the ledges that led nowhere. Right above or below the Signal, it
    bores straight at it;
  - once the Sleeper is listening, the chorus's average belief decides: mostly *a call* → seed a
    Neural Spire beside the Sleeper; mostly *a warning* → seal the way to it; split → wait. Once
    committed, it changes course only on a clear reversal;
  - short of a material for a site it started, it digs for it: a quarry beside the Heartmound for
    grit, or the nearest reachable vein (by walking distance) for lumen, marrow or lantern mat;
  - with fewer than six kin and no brood, it grows a Brood Membrane beside the Heartmound first;
    after twenty minutes it also grows one when the colony has food to spare (two per kin);
  - at its population cap, with 30 lumen in store, it feeds the lumen to the Heartmound, which
    swells and holds two more kin (up to 16);
  - every 15 s, whatever else it is doing: if no seep can be walked to from the Heartmound, it marks
    a passage to the nearest one;
  - with 25 grit in store and food to spare, it grows a Resin Buttress under the newest excavation that no buttress
    covers yet (at most eight);
  - after ten minutes, once every Maw is grown, it adds another whenever there are more than four
    kin per Maw and the stores hold less than two food per kin. This one is allowed even while
    the colony is hungry, because that is when it matters;
  - after an ending, it keeps only these upkeep initiatives.

  A site that has gone nowhere for ten minutes stays for the kin to finish but no longer blocks
  other initiatives.

  It waits while the colony is hungry or under attack. An initiative that makes no progress for
  90 s is dropped and re-planned from wherever the colony can now reach (one with only a few
  out-of-reach scraps left counts as done); after three dead ends in a row the chorus rests for ten
  minutes. Cancelling one makes it hold back for ten minutes.
- **Possession** (`src/player/controller.js`). The controlled kin's AI is replaced by
  `controlFn`. Its body, needs, memories and relationships stay as they are. On release its task is
  cleared and it re-plans immediately. When the inhabited kin dies, the player moves to the nearest
  living kin. Death is permanent.
- **Memory and relationships.** Each kin keeps a bounded list of memories with salience: waking,
  births, deaths of friends, discoveries, hardship, being inhabited. Relationships carry
  *resonance* (−1…1, nudged by communing in proportion to the pair's genetic voice compatibility)
  and *tether* (parent and child). The dead leave **echoes**: a Dead Echo event can pass a dead
  kin's memories and part of its skill to a living one, and a ghost shimmer marks the spot.

## 5. Terrain

- **Density field** (`src/terrain/field.js`). The world is 96×40×64 units at a 0.5-unit voxel
  size, so 193×81×129 samples. It holds a clamped signed distance (positive is rock) and a material
  id per sample. Carving and depositing use smooth sphere operators that respect hardness: the
  Sleeper cannot be dug. Each change reports which materials were removed, and that spoil becomes
  real items (grit, lumen, marrow, fungus, memory). Each change also marks chunks dirty and
  notifies listeners with the world-space bounding box that changed.
- **Generation** (`worldgen.js`). Signed distance fields for the caverns (ellipsoids, capsules,
  smooth-min), fbm noise near fissures, and solids for pillars and ribs. Materials are laid out in
  strata. Generation takes about 1.1 s on desktop.
- **Meshing** (`mesher.js`). Surface Nets per 16³ chunk, with gradient normals, baked ambient
  occlusion from the signed distance, and per-vertex material colour, glow and roughness. The
  whole world meshes in about 140 ms. At runtime, only dirty chunks are rebuilt, nearest to the
  player first, inside a 5–8 ms frame budget.
- **Navigation** (`src/nav/navgrid.js`). A 1-unit column grid of floor heights with geometric
  clearance checks, 8-way moves, steps up to 1.15 units (1.35 diagonally) and drops down to 1.7.
  It is updated incrementally inside the changed bounding box. Pathing uses A*, and work spots are
  found with a Dijkstra flood. Connected components (union-find) are relabelled lazily, at most
  every 150 ms while terrain is changing, and let impossible searches fail with no expansions.
- **Persistence.** Saves keep only the samples that differ from the generated world, as quantized,
  run-length-encoded base64. A save is about 220–270 KB, including all kin, memories, structures,
  designations, the chronicle and the storyteller state.

## 6. Anatomy and animation

`src/render/creatureView.js` and `creatureGeom.js` build every kin procedurally from its genome:
lathe-like shell segments, plates, a head with pits, stalks, veil, rasps and sac.

- **Locomotion.** Each leg uses two-bone IK onto the real terrain. Feet are planted by raycasts,
  and a leg steps when its foot drifts too far from its rest position. Legs move in alternating
  tripod gait groups, with per-leg timing jitter and a rule that a leg never swings while its
  neighbour is swinging. The body height, pitch and roll are fitted to the planted feet. The body
  leans into acceleration and banks into turns, and the stride lengthens with speed.
- **Secondary motion.** Breathing plates, a spring-swayed sac, independent sensory stalks that
  turn toward the Signal on each pulse, and a veil that flares when the kin speaks.
- **Activity layers**, blended by weight: walk/run, dig (rasp strikes with impact particles),
  build/knead, gather, feed, drink, regenerate (crouched, plates closed), commune (veil flare and
  facing), interpret (rearing toward the Signal), fight, climb, hurt flinch, and death (a slow
  curl). Missing a leg changes the gait.
- **LOD.** Beyond `ikRange` the legs skip full foot planting, and beyond `viewDist` the kin is
  hidden. Both distances are set per graphics preset.

## 7. Jobs, designations and structures

- **Designations** are spheres or capsules (dig, seal). Work points are sampled inside the shape
  and rechecked against the density field, so progress is always the real terrain state. Kin
  reserve points so they don't crowd each other. In third person, F marks rock and Shift+F marks a
  passage. The colony view adds tools for excavating, tunnelling and sealing, with size and
  priority controls.
- **Living structures** (`src/sim/structures.js`) are grown, not built. A site is seeded, haulers
  bring materials, and weavers cultivate it through visible growth stages until it matures. Mature
  structures have *vitality*, which decays and must be tended.

| Structure | Cost | Function |
|---|---|---|
| Heartmound | built in | stores goods, feeds, anchors the chorus |
| Digesting Maw | 6 grit, 2 marrow | digests marrow → 2 nectar, fungus → 1 |
| Mending Cocoon | 5 grit, 3 lantern mat | rapid integrity regeneration for one occupant |
| Neural Spire | 5 grit, 4 lumen | extends the chorus (range 17) |
| Brood Membrane | 6 grit, 2 lumen, 3 marrow | reproduction (see §2) |
| Resin Buttress | 8 grit | a resin pillar from floor to roof; tremors cannot strike within 6 m of it. Inert: it needs no tending |

Structures can mutate. A Maw that is well fed for long enough may start *weeping lumen*, a spire
may run *fevered*, and a buttress may *root* itself into the rock (its reach grows by 70%).

## 8. Storyteller

Five personalities (`STORYTELLERS`) change the pacing and how events are weighted across five
categories: mystery, hardship, signal, social and growth. Tension rises with hardship and falls
over time. Event eligibility and weight come from the simulation state. A **tremor** collapses the
newest wide excavation, depositing real rubble, injuring kin, and automatically marking the rubble
for clearing. Other events: **seep bloom** (new flora), **gnawers** (burrowing worms that carve
through rock and steal stores; fed rather than fought, they turn docile; their bores slump shut a
few seconds after they pass, unless a kin is in them, so raids don't leave permanent tunnel
networks under the colony), **signal surge**,
**severance**, **dead echo**, **mutation**, **the Sleeper stirs** (memory crystal grows; the next
birth carries an echo), and **breakthrough**. The first event comes at about 3.5 minutes.
Everything is written to the persistent **chronicle**, which includes deaths with an epitaph of
what each kin did.

## 9. Presentation

- **Rendering.** Custom terrain shader with procedural bump, wet streaks, glowing veins, x-ray and
  depth-slice uniforms. ACES tone mapping, Unreal bloom, and biome-tinted exponential fog. A pool of
  12 point lights is reassigned each frame to the nearest light anchors (structures, flora, crystals,
  the Sleeper), plus a key light carried by the inhabited kin. That kin's light casts soft shadows
  on the high preset only.
- **Colony view.** A rotatable cross-section camera, a depth cut (clipping by world height),
  transparent rock, chorus links, a deposit highlight, need bars, labels, selection, an inspector
  showing what each kin is weighing, kin list, chronicle (click an entry to fly to it), colony
  priorities, insight, and time controls.
- **HUD.** Four need pods, identity and current activity, chorus status, the current objective,
  carried goods, the Signal's bearing (a violet mark that brightens with proximity and flashes on
  each pulse), contextual prompts, toasts, and one-time tutorial tips. Key names follow whichever
  device was used last; phones start in touch mode, so the first tips name the touch controls.
  The kin's name and current activity use the brand's engraved serif.
- **Camera.** Third-person with a shoulder offset, terrain collision and tunnel awareness (it
  pulls in and widens a little in tight spaces). Field of view is set as the horizontal angle on a
  16:9 screen (Hor+, default 100°, 60–140° in Settings) and converted to the vertical angle Three.js
  uses, so landscape screens share one vertical view and wider ones see more to the sides. Hor+
  alone would leave an upright phone with a sliver of a view, so the horizontal angle never drops
  below two thirds of the setting; the vertical angle grows instead (capped at 125°) and the camera
  sits 15% further back. The kin sits in the lower third with the way ahead filling the frame.
  Distance is adjustable (default 6.2 m, 2.4–12 m; the wheel or pinch zooms within 1.6–12 m).
  Older saved settings are moved back to the new default distance once.
- **HUD** (v0.8). Built from a few consistent pieces: an identity plate (name, an activity pill
  coloured by what the kin is doing, lineage and calling, and a chorus sync bar), the current goal
  under the Signal arc (labelled with the Signal's state: very close, the Sleeper, silent), four
  need pods (ring = level, glyph = which need, pulsing red when low), and icon buttons for the
  colony view, chronicle and menu with their keys shown on desktop. Touch buttons carry an icon and
  a label; the small ones drop the label on short screens.
- **Portrait layout.** On an upright phone the touch controls own the bottom right, so the goal
  and the need pods (glyphs only) stack under the identity plate, the Signal arc moves to the top
  right, tips sit under the pods, the action prompt sits below the reticle, messages sit bottom
  left, and settings stack one per row. The title screen rests the logo and menu on a dark ground
  at the bottom, and its backdrop camera aims low so the colony shows in the top half.
- **Colony view** (v0.8). A top bar with the emblem and colony name, awake time, kin and chorus
  sync, resources as coloured chips (dimmed at zero), and an icon speed control. Tools carry icons,
  and structures show their cost as coloured pips. The info panel (Inspect, Kin, Chronicle,
  Colony) folds away to its tabs; picking a kin or structure on the map opens it. Overlays are pill
  toggles. On an upright phone the panel drops down from the top bar and starts folded, the tools
  become a scrolling strip above the overlay bar, and map labels stay beneath the panels.
- **Identity** (`src/ui/brand.js`). Drawn in code, with no image or font downloads. The emblem is
  the Hollow: an arched chamber mouth on a floor line, with a six-legged kin (seen from above)
  inside, nine beads riding the arch that light in turn (the Signal's nine-beat pulse), and the
  violet Signal point above the keystone. The wordmark is an engraved serif in bone and ember over
  the pulse rule: nine beads on a hairline, the first violet, lighting in the same rhythm. One icon
  family (24-unit grid, one stroke weight) covers the needs, touch actions, HUD buttons and menus.
  The emblem is also the favicon and Home Screen icon. The loading screen rotates short lines of lore.
- **Audio.** Procedural Web Audio with no samples: a biome-tinted drone, drips and geological
  groans through a feedback-delay "cavern", material-specific dig sounds, footsteps, chirps keyed to
  each kin's voice gene, the nine-beat Signal, and sparse generative modal music.
- **Menus.** Title screen over a live world (the latest save, or a fixed seed), with a Continue
  card naming the latest colony and how long ago it was saved, and a menu list with one-line
  descriptions. New civilization: name, seed (with reroll), graphics, and storyteller cards
  (keyboard-selectable). Saved choruses: four slots (autosave every 3 min, plus slots 1–3) showing
  each colony's name, with export and import as a file or pasted text. Inside the Claude artifact
  viewer, which blocks ordinary downloads, export goes through the viewer's file-save capability
  (it asks the player to confirm); elsewhere it is a plain browser download. Settings in tabs: display,
  camera (field of view, distance), audio, controls, keys. A field guide in tabs: kin, lineages,
  needs, growing, materials, temper. The pause menu shows the colony's status.

## 10. Performance

| Preset | Pixel ratio | Bloom | Shadows | Lights | Spores | IK range | View dist |
|---|---|---|---|---|---|---|---|
| low (phones, default on touch devices) | 0.7 | off | off | 4 | 250 | 18 | 38 |
| medium | 1.0 | on | off | 8 | 700 | 30 | 55 |
| high | 1.5 (+MSAA) | on | soft | 12 | 1400 | 45 | 70 |

Measured headless (Node, desktop CPU): 600 s of simulation for six kin takes 1.0–1.5 s of CPU, so
logic costs about 0.05–0.08 ms per frame. Terrain: about 77k triangles, around 107 chunks, and a chunk
rebuild takes about 1–2 ms. In a software-rendered (SwiftShader) browser, logic plus views cost
about 1–3 ms per frame. Frame rate in that environment says nothing about real GPUs.
**Not yet measured on a real phone.** The overlay (F3, or Settings) shows FPS, logic, view and
render time, draw calls, triangles, lights, heap, terrain and nav statistics.

## 11. Verification

`npm test` asserts, with no browser involved: a passage dug by hand becomes pathable; a designated
chamber is really excavated by the colony and the spoil is turned into items and hauled; a Maw is
supplied, grown and produces nectar; a starving kin chooses to feed and recovers; a released kin
resumes autonomy; storyteller events change the terrain and population; a save/load round trip
restores the terrain exactly (zero mismatched samples), plus population, construction and
chronicle; 10 minutes of stability; both Sleeper endings; and that a colony left alone, with one
Maw, finds the Sleeper by its own initiative and that no gnawer sinks under the world.

**Story pacing without a player** (headless, one Maw placed at the start, nothing else). Finding
the Sleeper, over 20 AI random streams on world 1234: 19 of 20 found it, 16 within 15 minutes and
the rest at 19–21 minutes. In the 20th, gnawer raids from minute 14 wiped out the colony first.
Inside the test suite (whose random stream differs) about one colony in eight misses 30 minutes:
some go hungry for ten minutes on a single Maw, some keep hitting dead ends. The test therefore gives
a second fresh colony a chance. Runs aren't exactly reproducible even with a fixed random seed,
because nav relabelling is throttled by wall-clock time. Earlier six-run sample over two worlds: Insight step 4 came at 19–29 minutes. The chorus answered the Sleeper at 24–41 minutes in four
of the six. In the other two, gnawer raids thinned the colony first. Unattended colonies decline
over the second hour (raids, a single Maw), which is where a player is expected to step in.

**Raid pacing** (eight unattended 60-minute runs, one Maw). Raids now leave a breather of at least
six minutes (scaled by the storyteller's pace) and are sized to the colony: one gnawer against
three kin or fewer. Their likelihood scales with how well the colony could weather one (numbers,
wounds and hunger). Before: 3.9 of 6 kin alive at 60 minutes on average, one colony wiped out,
16 of 26 deaths by gnawer. After: 5.25 alive, none wiped out, 10 of 14 deaths by gnawer, still
about three raids an hour. The Answer was reached in six of eight runs both times.

**The second hour** (eight unattended 120-minute runs). Before the colony could breed or feed itself
unaided, it averaged 1.75 kin alive at two hours, with almost no births. With the brood and Maw
initiatives: 3.25 on average (0, 0, 1, 2, 2, 4, 8, 9), with up to 16 births in a run. Colonies that
got a brood early thrived; the rest still dwindled, mostly to raids (bigger colonies draw bigger
raids). Unattended long play is still not balanced; this is where a player steps in.

Tracing the deaths found the colony mostly dying of traps, not of raids:
- **Labels vs pathfinder.** The component labels treat every walk edge as two-way, but a few
  (diagonals past a corner) only work one way. Kin in such a spot were "connected" by the labels
  but had no path home, so they were never treated as trapped; they sat resting at zero food and
  water beside full stores. A kin that keeps failing now asks the pathfinder itself, and escapes.
- **Rescue ramps.** A kin that scales out of such a hollow secretes a resin ramp behind it (filling
  only below the walking surface, at a climbable slope), so the hollow stops trapping others.
- **Reachable food and water.** Kin pick the nearest food and seep they can actually walk to (falling
  back to the nearest at all, so a failed trip still triggers stuck handling) and remember a seep
  they failed to reach.
- **Fights.** A kin below 30% integrity breaks off a fight, a bitten kin re-decides at once, and a
  gnawer lets a kin go after five bites and goes back to the stores it came for.
- **Food-gated breeding.** A brood only conceives while the stores hold 1.5 food per kin; when food
  runs short with Maws to fill, the colony cuts marrow.

Eight two-hour runs after these: 3.6–4.0 kin alive on average at two hours across two batches
(from 1.75), hunger and thirst deaths down from about 20 to about 8 per batch. The spread is still
wide (one to nine), and a starving colony can still be finished off by a single raid.

Two more fixes followed, measured the same way (eight two-hour runs):
- **Digs at floor level.** Every dig the colony chose itself (quarries, marrow mines, tunnels,
  bridges) was a sphere centred too low, cutting 0.6–1.1 m below the floor the kin stood on. Each
  left a pit, and the next started from the bottom of the last. They now cut beside and above the
  floor, and marrow mining waits 90 s between digs (one run had dug the same vein ~20 times in
  20 minutes). On its own this gave 3.25 alive at two hours, inside the noise of the earlier
  batches, with fewer dig-free escapes in most runs (median ~75, from 100–500).
- **Raids maim, they don't massacre.** That batch died mostly to raids: 21 of 27 deaths, often five
  kin in one minute. Tracing them showed the victims were already worn down, mostly by hunger, so
  three or four bites finished them. A gnawer now passes over a kin below 35% integrity unless it
  is fighting back. Gnawers raid for the stores, and the colony still loses stores and takes injuries.
  Result: **5.1 alive at two hours** (2–7; 6, 2, 5, 3, 7, 7, 4, 7), 1 gnawer death in the batch.
  The deaths that remain are hunger and thirst (13), late in the second hour.

Two more, measured the same way:
- **Cultivation and spreading flora.** When the stores run below three food per kin, a kin carries
  one lumen from the Heartmound to a grazed patch and feeds it: +3 food, then the patch regrows
  every 30 s instead of 70 s for eight minutes. A full patch sometimes seeds a small new one
  2–5 m away on similar ground (more often while fed, capped at 28 patches). On its own this gave
  5.0 alive, and traces showed the stores no longer ran dry. The kin that still died had been
  trapped, not starved.
- **Escape that checks the way out.** The trapped kin sat in hollows whose only exit was a one-way
  edge. The component labels called the hollow connected, so the escape climbed to the "nearest
  connected footing", which was the spot it was already standing on. Every seep had failed it, so it
  stopped walking, the stuck counter stopped rising, and it rested until it died. Now a kin that
  needs water and has given up on every seep forces the walled-in check. The escape footing is
  confirmed with the pathfinder (not the labels), and dig-escape stops when a real path home
  exists. If it isn't walled in, it walks home and tries the seeps again from there.
  Result: **6.75 alive at two hours** (7, 7, 6, 7, 7, 7, 7, 6), 1 death in the batch (a fall),
  none from hunger or thirst.

Then the colony had to grow, not just hold on (it averaged one birth in two hours):
- **A thriving colony builds a brood.** The chorus only started a Brood Membrane when a colony had
  shrunk below six, and every colony starts with six. Now, after twenty minutes, it starts one when
  there is food to spare (two per kin). The brood takes nectar only up to its six, and nothing else
  (it had been swallowing whatever a kin carried).
- **Births follow food production, not the stockpile.** With growth unlocked, one world went from 6
  to 11 kin in twenty minutes and starved twenty minutes later. A brood now conceives only with
  2.5 food per kin in store, a mature Maw per five kin, and six minutes since the last birth.
- **Tremors heap rubble, they don't wall passages.** One colony died to a single tremor at 94
  minutes: the collapse stacked stone 1.7 m high across the only passage between the Sleeper and
  home, and carved "the fallen ceiling" through a thin roof into the floor above, so kin fell
  through. The heap is now about a metre (climbable or quick to rasp through), and the ceiling is
  only hollowed where the rock above is thick.
- **The Sleeper is a long walk.** After the ending, kin kept walking 35 m to interpret the Sleeper
  while their hunger ran down. Interpreting now fades as a kin's hunger or thirst passes half, and
  is half as attractive once the story is told.
  Result: **10.0 alive at two hours** (11, 10, 10, 10, 10, 10, 9, 10), about five births per
  run, 4 deaths in the batch (1 gnawer, 1 fall, 2 starvation). The population cap is ten (the
  Sleeper's own gift can make eleven).

Then the cap itself, and what a bigger colony needs:
- **The Heartmound swells.** A colony at its cap with 30 lumen in store (and two food per kin) feeds
  the lumen to the Heartmound, which swells (12% bigger each time, eased in) and holds two more
  kin: 10, 12, 14, 16. It gives the lumen surplus a use, and the colony view shows it as
  *Kin 6/10*.
- **Work that scales with the colony.** Harvesting began only when the stores held fewer than 8
  food. That was a fixed number, so for eleven kin it meant famine. One colony starved with 55 food
  standing in its flora patches while nine of eleven kin hauled grit. Harvest now starts below
  1.5 food per kin (urgent below 0.5), and hauling stone counts for less than half while the stores
  are that empty.
  Result over eight **150-minute** runs: 7–14 kin at 140 minutes (10.1 on average), six of eight
  colonies swelled at least once, **1 death in the batch**.
- **Resin Buttress** (a grit sink tied to geology). Tremors strike the newest wide excavation; a
  buttress shores everything within 6 m, so tremors pass it by. The chorus grows one under the
  newest unpropped excavation once the stores hold 25 grit and food to spare. Gating it on that
  surplus mattered: at 20 grit and no food check, colonies spent their grit to zero and deaths in
  a batch rose from 1 to 8. With the gate, over eight 150-minute runs, colonies grew zero to five
  buttresses and ended at 4–14 kin (9.5 on average). The deaths (8) fell in two worlds that built
  no buttress at all: world 3 went hungry after 100 minutes with its three Maws unfed and about 50
  food standing in its flora, and two of its weakened kin then died in a tremor. Batch-to-batch
  spread is wide: the same code has given 1 death and 8.

Then the late-game die-offs: colonies of 10–16 that lost several kin, or all of them, in minutes:
- **Hauling that leads nowhere.** World 3 had about 85 grit lying beyond a drop with no walk home,
  and fifty more in the stores. Kin tried those items one after another (each failure blacklisted
  only that item, for that kin), and hauling outscored eating for a kin at a quarter charge. Now:
  an item a kin fails to reach is left alone by the whole colony for four minutes; before setting
  out, a hauler checks there is a walk from the item back to the Heartmound; grit is only fetched
  while the stores hold under 30 or a site needs it; and hunger outranks work from 38% charge.
- **Thirst from one collapse.** A colony whose only reachable seep sat beyond one passage lost all
  ten kin to thirst within five minutes. Tremors strike the newest digs, and kin dig most around
  their seep and Heartmound. Tremors now leave the rock within 8 m of a seep and 7 m of the
  Heartmound alone. And every 15 s the chorus checks that some seep can still be walked to from
  the Heartmound. If none can, it marks a passage from the nearest home footing to the nearest
  seep at once, alongside whatever else it is doing. With both seeps in a test world walled in,
  the passage was marked within seconds and open within two minutes; saturation never fell.
  Result over eight 150-minute runs: **no colony collapsed** (at most two deaths in any one), 9
  deaths in all (from 21 in the batch before), 8–16 kin at 140 minutes (10.5 on average).
- **Famine beside a pile of lumen** (2026-12-14). Rerun on the same code, that batch was not as
  steady as it looked: in each fresh batch one colony starved late (world 2: nine kin to two
  between 122 and 126 minutes; world 3 in another batch: ten to five). The logs showed the cause.
  The colony could walk to only one to three of its 28 lantern-mat patches, all grazed bare, while
  25 ripe ones stood behind rock and the stores held over 100 lumen. Cultivation, which turns lumen
  into food, never ran: it only took patches missing 2.5 bites, and spread patches hold two. Now
  any patch missing a bite can be fed. Harvest and cultivation skip patches the nav labels show
  are walled off. A colony at its cap stops cultivating once it holds 2.5 meals per kin, so lumen
  still builds up for swelling the Heartmound. Test 12 covers both.
  Result over two batches of eight 150-minute runs (AI seeds 7 and 11): **no colony collapsed**,
  3 and 0 deaths, 11.3 and 11.4 kin on average at 140 minutes (10–14), nine of sixteen colonies
  swelled. The unpatched code, in the same week: one collapse per batch, 8 and 12 deaths.
- **Walls that shoved kin off ledges.** A probe walked a test body along every nav edge that climbs
  or drops half a metre or more within 40 m of the Heartmound (world 1234): 263 of 1,596 failed.
  The body's wall push-out treated a steep ramp beside or ahead of the path as a wall. Each frame
  it nudged the body a few centimetres downhill, or back by exactly its stride. Now the push scales
  with how upright the surface is (none from ground with an upward normal of 0.6 or more), and a
  push may never carry a body onto lower ground. Failures: 263 → 25. On a sample of every edge in
  two worlds: 36 → 5 and 24 → 3.

The browser build was driven with Playwright, emulating desktop and iPhone 13 in landscape: menu,
new game, walking, digging, swapping, the colony view (excavate tool, x-ray, inspector) and touch
controls, with no page errors. **No human has played it yet.**

## 12. Known issues and limitations

- In-progress tasks are not saved. After loading, each kin re-plans within a couple of seconds.
- Kin walk on floors only. There is no wall or ceiling traversal: the nav grid is a 1-unit
  floor-column grid, and steep shafts need ramps.
- The world has a fixed size (96×40×64). There is no streaming.
- Shadows exist only on the high preset, and only from the inhabited kin's light.
- In the colony view on touch screens: one finger rotates or taps; two fingers pinch to zoom and
  drag to pan.
- Gamepad support uses the standard mapping. It is tested end to end with an emulated Xbox pad in
  Chromium (menus, settings tabs, the colony view, inhabiting), not yet on real hardware.
  Controls cannot be rebound in the UI.
- Pointer lock can't be used on iOS, where the touch scheme applies instead.
- The Sleeper arc has two endings and then continues as an open sandbox. There is no second act yet.
- A colony nobody tends grows in the headless runs to 10–14 kin by 140 minutes. Since the famine
  fix (§11) no colony in sixteen 150-minute runs has collapsed; a run still loses a kin to hunger
  or thirst now and then. Kin still need to dig themselves free dozens to a few hundred times in a two-hour run. In the headless runs the chorus always leaned toward *a call*, so the Silence has
  only been reached through the player's sealing (and the test), not by the colony's own choice.
- Escaping kin scale rock directly (a short climb animation through the air, cutting rock where
  the line runs into it). It's a recovery move, not general wall-climbing.
- The population starts capped at 10 and grows to at most 16 as the Heartmound swells. The cap
  keeps per-frame animation cost bounded; no phone has been measured at 16 kin.
- Kin do not age past adulthood (a newborn matures over about 2.5 minutes). There is no old age
  or natural death yet.
- About 1.6% of steep nav edges (25 of 1,596 near the Heartmound on world 1234) are still not
  walkable by the body physics, mostly steps up of 0.9–1.15 m. Kin pacing on the spot scramble to
  the next waypoint after 3 s without progress. The probe that measures this is described in §11 (`tools/rig/edgeprobe.mjs`).

## 13. Roadmap

1. Play-test on iPhone and tune the low preset, touch layout and difficulty from real feedback.
2. Wall and ceiling climbing: a surface-normal nav layer over the existing floor grid.
3. More structures (lumen lantern, storage bladder, membrane door) and a seal/door network.
4. Serialize task intent so kin resume their exact job after loading.
5. After the ending: longer consequences of the Answer and the Silence, and a second Signal.
6. Generational play over longer sessions: aging, inherited callings, cultural drift between
   isolated groups.
7. Larger worlds via chunk streaming, with nav and simulation level of detail for distant kin.

## 14. Status against the original brief

**Vertical slice (brief §22).** Every listed item exists in the running game: one species, six
starting kin, three lineages, articulated procedural bodies, third-person control, inhabiting any
kin, deformable smooth terrain with collision and navigation that follow every change, three
biomes plus deep rock, digging, gathering, hauling and growing, six living structures (four built
by the colony and the Heartmound, plus the Buttress), four needs, the chorus, a colony view, five
storytellers, chronicle and memories, save and load, and keyboard, touch and controller input.

**Acceptance criteria (brief §24).**

| # | Criterion | State |
|---|---|---|
| 1–9 | dig and walk a new passage; kin path through it; designated chamber dug by kin; hauling through tunnels; structures grow and function; switching keeps autonomy; needs drive behaviour; an event changes the sim; save/load keeps terrain, kin and construction | asserted by `npm test`, headless |
| 10 | organic, grounded movement | IK gait, weight shift and activity layers are built; needs a human eye |
| 11 | playable mainly in third person | yes; the colony view is optional |
| 12 | cohesive visual identity | yes (amber/violet biolume, engraved serif, one icon family) |
| 13 | acceptable on intended hardware, incl. reduced mobile | **not measured**: SwiftShader and emulated devices only |

**Beyond the slice: partly there.** Collective consciousness (links, beliefs, severance, surges),
alien relationships (resonance, tether, echoes of the dead), inheritance with mutation and
environmental adaptation, structure mutation, geological events (tremors, buttresses), an ending
arc, colony initiative and growth past the starting cap.

**Not yet built.** Wall and ceiling traversal; old age; distinct castes or competing evolutionary
branches; the other three needs the brief suggests (sensory resonance, genetic integrity,
cognitive differentiation; individuation partly covers the last); flooding, pressure and
ventilation; structure disease; web workers; world streaming; more biomes (the brief lists ten
kinds, there are three plus deep rock).

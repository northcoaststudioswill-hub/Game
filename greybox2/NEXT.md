# Where development paused (30 November 2026)

Read CLAUDE.md first (the engine map), then this. Everything below is pushed on the branch
`claude/character-skeleton-joints-wxvufu`.

## The round in progress: "tools for making a game with Claude"

The owner picked 13 additions from choice cards. Done and pushed, each with tests:

- Engine map: CLAUDE.md, and KITS.md, which build.py rewrites. Both are copied into new games.
- Game checker: `kits/checker.js` (Menu > Check game, F10) and `tests/check_game.js`.
- Goal-playing bot: `tests/play_game.js`. Example game: `examples/pest-patrol.greybox.js`.
- Photo booth: `tests/photo_booth.js`.
- Report a problem: `kits/reporter.js` and `tools/open_report.py`.
- Heatmaps and economy balance: `kits/playdata.js`.
- Dialogue and talkers: `kits/dialogue.js`, with a phone editor.
- Music and ambience: `kits/music.js`, ported from the North Coast Kit's music.js.
- Tutorial and tips: `kits/tutorial.js`.
- Weather and day/night: `kits/weather.js`. Shops have `hours`; enemies have `time: "night"`.
- Accessibility: `kits/access.js`. It added engine hooks:
  - `input`: rebind, tapToHold, captureNext, bindings
  - `sound`: emits `sound`
  - `health`: `MOD.taken`

The last full suite run was 229 passed, 0 failed, before access and perf. The access spec (55) passes on its own.

### Unfinished: the phone performance check (`kits/perf.js`, `tests/perf_check.js`)

- Written and building, but **no spec yet** and not in the README.
- `boot.js` gained per-phase timing (`gb.time.prof`), which perf.js uses.
- I had just changed the estimate's shadow cost: it is now based on draw calls and picture quality, not on the count
  of meshes that cast shadows. The next step was to run
  `node tests/perf_check.js examples/pest-patrol.greybox.js` and
  `node tests/perf_check.js examples/v22-world.greybox.js --fix` to see whether the numbers are sensible. A rough
  target is about 45 to 60 fps for v22-world on a phone.
- Then:
  1. Write `tests/specs/56-perf.js`. It should cover: the check returns an estimate and findings; lights over 4 offer
     "Only the 4 nearest lights glow"; the fix turns far lights off; the "outlines near" fix hides far outlines.
  2. Add a README row.
  3. Run the full suite and commit.

### Not started: pitch to playable (the last of the 13)

A one-paragraph pitch becomes a first playable game file built from the kits: level (levelgen), hero and cast
(looks via the brief reader), enemies, quests, shop, dialogue, music, weather, menus, tutorial and side panel.

The plan:
- A rules-based version that runs on the device.
- A Claude-written version in a page like the Character Maker (the `sample` capability, with the token estimate
  first).
- Its output checked with the checker and the goal bot before it is handed over.

### Known rough edges

- The perf estimate is a model, not a measurement on a phone. Calibrate it on the owner's iPhone if possible.
- The sidepanel quest card and the objective arrow: the arrow now keeps clear of the panel.
- Looks: shirt edges and hairlines are slightly jagged, and short hair is rough.
- The Character Maker artifact (claude.ai/artifact/SrP1bquJ9bC4tFWhVaDpYX) has not had its real Claude call or file
  save tried yet.
- In the test runner, CSS `zoom` shows no effect (it works in a normal browser), so spec 55 checks the style rule
  instead.

## How the owner works

- iPhone first.
- Choice cards for decisions.
- Short, plain replies.
- GitHub only: no artifacts unless asked.
- Commit and push after each feature.
- Never touch `../muse/`.

## Added at the end of the day: Rootdeep 64 graphics, and the advisor's roadmap (talked through, nothing built)

**Rootdeep 64** is a full 3D remake of Rootdeep with its own tiny renderer. It is on the Game repo's branch
`origin/claude/rootdeep-n64-remake-3pel06`, in `rootdeep64/` (engine.js 14 KB, models.js 54 KB, anim.js, fx.js). It is
not in the North Coast Kit archive, which only has the older 2D Rootdeep. The discovery audit should scan every
branch of every repo, not just main and the archive.

The look is a pipeline plus art direction:
- Draws at 240 lines and stretches soft.
- Per-vertex (Gouraud) lighting from one sun plus ambient.
- Vertex-colour gradients on boxes, cylinders and spheres.
- Mip-mapped bilinear textures, linear fog, blob shadows, additive glows and ribbon trails.
- A crisp 2D HUD layered on top.
- Colours, tiles and torches per biome. That part is content, not code.

Three ways to use it, smallest first. The owner has not chosen yet; my recommendation is 1, then use it to test 3:
1. A standalone module for any game. engine.js is already dependency-free. Wrap it in an `init(canvas)` call, add the
   mesh builder and a demo. About one session. It keeps the real implementation exactly as written.
2. A "64 look" inside Greybox's three.js pipeline: a 240-line target, a copy of the vertex shader, fog and blob
   shadows. It is the same method, not a filter. Risks: the batcher and the skinned bodies from looks.js. It might also be
   faster on phones, but that has not been measured.
3. A swappable renderer: an adapter walks the three.js scene and draws each piece through Rootdeep's engine. Parts-based
   characters work; skinned bodies need extra work. This is a real architecture change. Do it only if several
   graphics styles need the seam. Rootdeep is the easiest pilot because it is WebGL and can share a canvas.

Smaller things to take from it:
- `anim.js`: joints chase a pose on under-damped springs. A small "springy" kit for Greybox skeletons (the North Coast
  Kit has spring.js).
- `fx.js`: hit-stop (freeze a few frames on contact), slow motion on the last kill, and a camera punch. Greybox has none of these.

**The advisor's "Next Evolution" prompt** (registry, per-module export, discovery audit, graphics preservation, Labs,
Workshop, version preservation) was discussed, and my suggested order is:
1. Finish the performance check (see above), then pitch to playable, as the reality check that the kits make games.
2. A machine-readable registry, with "verified" written from test results.
3. Single-module export, following the existing `needs` chains.
4. The discovery audit, starting from the North Coast Kit catalog and including branches, with cards to choose from.
5. One graphics pilot (the Rootdeep 64 engine or the Sprouts renderer) to learn the renderer seam.
6. Labs, as a folder rule plus promoting an experiment into a module.
7. The Workshop, once there are enough modules and recipes to choose between.

I have not located "Outdoor Cat" or "Game Boy Sprouts". Ask the owner where they live.

## Characters: what the owner said about the bodies, and the next steps (end of day)

The owner's verdict on the smooth bodies from `kits/looks.js`: good, not great. The shoulders and proportions came out badly.

**Why.** The shoulder is three separate tubes (torso, collar area, upper arm) blended by hand-tuned numbers, so the join
lumps or pinches. The proportions only scale the head, with a small nudge to the legs and spine, so "7.5 heads, shoulders 3
head-widths" does not reliably produce that. I judged small screenshots by eye and never measured against a reference.

**The idea we settled on: body molds.** A few base bodies, each built once and checked against a reference. Sliders
blend between them. Clothes and hair fit the mold. The same skeleton sits underneath, so every move still works.
Stored as data: a mold, plus sliders, plus clothes. Claude would pick a mold and set sliders in ranges, which should make
its answers more consistent. Start with two molds, a man and a woman. Add more only when those look great.

Two ways to make the molds:
1. In code: blend capsules into one smooth surface (Tender's `sdf_body.py` smooth-min anatomy; KIRA's lofted rings) and
   check against references.
2. Sculpted outside and imported, with sliders added. It can look better, but it needs the source models.

Other pieces:
- Let the skeleton's segment lengths and widths follow landmarks (chin, chest, waist, crotch), not just the head size.
- A reference loop: the owner gives a picture, we render ours beside it, and I measure shoulder width, leg length and
  head size.
- A measured test chart: a turntable of test bodies with ruler lines, run automatically.
- **Ask the owner for:** one body they think looks great, and one that shows the style they want.

**First step: a chunky character style** (from Rootdeep 64). It sits beside the smooth style and does not replace it.
- Each part is a box, sphere or cylinder with a vertex-colour gradient, attached to a joint as a rigid part. No skinning,
  so it is easier than the smooth skin. Moves, emotes and ragdolls keep working.
- A parametric builder like Rootdeep's `human({ top, pant, head: fn })`. The brief reader fills the same recipe.
- A springy pose layer (joints chase a pose on under-damped springs) as a small kit.
- Later: the 64 look (low-res, per-corner lighting, fog, blob shadows).
- **Test:** recreate Will, Erin and Marcus as Greybox chunky characters and compare them side by side with Rootdeep
  64's `models.js` originals. This also serves as the reference test for the body molds.
- Caveat: I only read the code and saw two small screenshots. I have not seen the Rootdeep characters up close.

## Order when we pick up
1. Finish the phone performance check (spec 56, README row, full suite, commit).
2. Chunky character style, checked against the Rootdeep cast. In parallel, get the owner's body references.
3. Body molds (man and woman first), with the reference loop.
4. Pitch to playable.
5. The advisor roadmap: registry, module export, discovery audit (include branches), graphics pilot, Labs, Workshop.

## The advisor's reply (agreed with the revised order; guidance to follow)

- Keep the existing architecture. No large rewrite. Go step by step: test and commit each addition.
- **Discovery is a continuous practice**, not a one-time audit. Every game we build is a chance to find something worth
  keeping.
- **Classify every technology** as one of: *native Greybox module*, *adapted module*, or *independent technology*. Do not
  force a valuable implementation into Greybox's runtime if that would hurt its quality or independence. Independent
  ones keep their own file and get an adapter.
- **Graphics pilot (Rootdeep 64):** keep the original renderer as it is. Before adapting it, capture **visual
  reference scenes** from the original: fixed camera, fixed seed, saved pictures. After adapting, compare against
  them, so we keep what made it look good. (The photo booth in `tests/photo_booth.js` is the starting point.)
- **Verified compatibility must come from real tests.** Keep a *separate* category for creative opportunities and
  experimental combinations: modules that don't work together yet but could inspire a new mechanic.
- **Labs** starts as a folder, a documentation standard and an experimental workflow. It is not an app.
- **Pitch to playable:** the first version is the benchmark. Later versions draw on the growing technology library.
- **Encourage invention, not just reuse.** Make it easy to try unconventional algorithms, mechanics, rendering
  techniques and combinations. Preserve successful discoveries, **document failures**, and protect stable
  implementations. Never overwrite a working version.

What this means for the registry (to design when we get there): each entry has a `kind` (native, adapted, independent),
a `status` (verified, experimental, opportunity, known-conflict, failed), a source with its version, and links to the
test that proves "verified". A failed experiment keeps its entry and a short note on why.

Suggested Labs layout: `labs/<experiment>/` holding `README.md` (the idea, what was tried, what happened), the code, and a
`status` line. Promote a successful one to `src/kits/` or `src/content/` only when it has tests. Never edit
a stable module from inside Labs.

## In progress: the prompter (`kits/pitch.js`) and the Greybox main page

The owner asked for a Greybox main page: a prompter that builds a game with the tools, every tool reachable from the
page, and the freedom to add anything by hand.

**Pitch to playable v1 (`src/kits/pitch.js`)** is built and committed but has no spec yet. It reads a pitch with
keywords, on the device and with no AI, into a plan. It then builds the plan with the kits:
- the level generator (one or two areas), enemies of the right kinds, a shop and money
- quests fitted to the genre, talkers with dialogue, the hero's look from the words
- music, ambience, weather and the hour, and menus, the side panel and tips

The same pitch gives the same game. Calls: `kit.pitchPlan(text)`, `kit.pitchBuild(plan, seed)`, `kit.pitchToGame(text, seed)`.

Five test pitches (goblin dungeon, cozy village, climb, arena, town plus dungeon) all passed the checker with 0
problems. What the goal bot found:
- Coins and herbs landed inside buildings in towns. **Fixed** (`spotNear` places pickups on open ground). The re-run
  was interrupted, so it has **not been verified**.
- The merchant's herb quest starts from dialogue, and the bot cannot talk yet. Teach `play_game.js` to talk to talkers.
- The climbing course: the bot cannot plan jumps, so whether a person can finish it is **unverified**.
- The dungeon and the arena were finished by the bot.
- Fixed: words about the hero (an old knight, a grey beard) were read as an enemy, a talker and the weather. The arena
  words no longer include "fight". Titles stop at "where", "who" and so on.

Next:
1. Re-run the five pitches through `check_game.js` and `play_game.js`.
2. Write a spec.
3. Build the main page: `kits/studio.js` and `studio.html`.
   - The hub over the game: the prompter (on the device, or Claude writing the plan, with the cost estimate first).
   - The build log and the checker result.
   - Tool cards that open each sheet: editor, generate, story, dialogue, scenes, character, check game, play data,
     performance, accessibility, panel style, journal.
   - Kits to switch on (saved, then a reload). My games: save, open, download, copy.
   - The current game kept in localStorage `greybox2-studio-current`; the page's inline config loads it.
   - Ask the owner before publishing it as an artifact.

## Studio v1 shipped (2026-11-30)
studio.html (tools/make_studio.py, kits/studio.js, spec 57): describe a game, Build (kits/pitch), Preview reloads into
the game, Get the HTML saves one self-contained file (checked: opens from file:// with no errors). The town coin fix
works (bot finishes "Settling in"); the herb quest still needs the bot to talk to NPCs. Next: tool cards, kit
toggles and My games on the studio page.

## Catalogue (2026-12-01)
kits/catalogue.js + CATALOG.md (node tools/catalogue.js) + spec 58: 154 pieces in 20 groups, each with a plain label,
tags, ground size, needed kits, and spec(x, z). The city's 15 set pieces and 12 building types are placeable now
(tools/city_pieces.js -> kits/setpieces.js). The prompter dresses towns, arenas and open areas with kit.catalogueDress.
Repo scan results are in catalogue/*.jsonl (Pocket Lantern 2D games, greybox v22; greybox-classic adds nothing;
muse not opened). Best next imports: the fighter pose library and frame-data moves (knockout.js), the Sprouts tile
overworld as a map, the critter table, the two chiptune songs, the hydrant and road paint.
Found while testing, from levelgen itself (not the catalogue), both FIXED 2026-12-10 (spec 44): an arena grunt could start inside cover, and on an explore
map a gem could sit under the trader's stall (the stall is placed after the gems).

## Whole-repo scan (2026-12-01)
Six scans across every repo and branch (Game's 39 branches, itsforfun, oz, renderit, kira, and the North Coast Kit
master library, which archives everything up to 26 Nov). muse was not opened. 913 things Greybox does not have yet,
in catalogue/from-*.jsonl and CATALOG.md "To bring in", each marked ready / adapt / reference with where it lives.
Rights flags: the realistic photo-likeness character, the parody racers and pilots, the parody fighter (and his
cameos), the map traced from a real neighbourhood and the voxel house of a real home: reference only.
Best next steps for the generator, from the scans:
1. New map kinds: course from a move list (45 ready courses), island (seeded floating island), maze, track loop,
   rooftops, tower climb, coast/region (needs a terrain heightfield collider in core/level first).
2. Dungeon upgrade: lock-and-key generator with a solver, 18 ready ASCII rooms, run structure by depth and room type.
3. Characters: the 3D witch .glb (11 clips), the 3D rogue and fairy rigs with poses, the brawler skeleton's body
   variants, the shiba pose table onto our shiba, and new creatures (wolf, bear, bat, stag, serpent, bugs, drones).
4. Props: the ~120-prop registry from the detective game, ~80 home furniture pieces with footprints, ~30 decor items.
5. Rules: attack tokens (enemies take turns), wave tables, shrinking ring, crumbling arena.

## Brought in (2026-12-01, second round)
- Map kinds (kits/mapkinds.js, spec 59): maze, island, tower, skycourse, rooftops, obstacle (45 courses from the
  course kit, catalogue/data/courses.json), keep (lock-and-key dungeon from 18 room templates with a solver,
  catalogue/data/dungeons.json). The prompter picks them from words (maze, castle/keys/boss, island, tower, rooftops,
  sky, obstacle/race). Bot results: obstacle course finished; maze got stuck on enemies. FIXED 2026-12-10: the bot now plans
  platform hops (Dijkstra over block tops, run-ups, trampolines) and fetches keys or pulls switches for locked doors.
  Tower, sky course and keep (3 keys, 14 foes) all finished. Debug with BOTDBG=1 or BOTTRACE=1 (falls[].trace).
- Props (kits/pieces.js, spec 60): 212 box-built props and 20 sets as 'piece' and 'pieceset' things, in the catalogue.
- Characters: 34 body presets, 22 creature stand-ins on our six species (with enemy versions), 86 people poses and 12
  dog poses (kit.strikePose). Not yet: the witch .glb model with 11 clips, real new creature rigs (wolf, bear, bat ...),
  dungeon runs by depth, the room 'barrier' toggle, sealed fight rooms.

## Materials and changes (2026-12-01)
- core/materials.js (spec 61): 19 code-drawn 16 px tiles at 1 m (Sprouts grass/dirt/soil/water/wood, plus stone,
  cobble, brick, planks, tiles, carpet, asphalt, concrete, sand, snow, ice, metal, hedge, lava). "material" on any
  box or ramp, { type: 'floor', area, material } patches, "floor": "grass" for the whole room; footstep sounds follow.
  levelgen dresses each kind (STYLE in levelgen.js). Later: whole-level looks (halftone ink, N64 dither), ice/conveyor
  behaviour, materials in the editor's palette.
- kits/changes.js (spec 57): "if this then that" rules for changing a made game in plain words; Studio "Change it"
  builds a new version from the same seed and says what changed and what it did not understand.
- tools/ship.py: one-file artifact pages for any game, with a check of the game's code; gb.ui.saveFile everywhere.

## Characters (2026-12-01)
429 characters from the library by look (catalogue/data/cast.json; 290 people as briefs, 139 creatures as stand-ins),
no names or details, nothing Flow Pros/Zaclon/brands. kits/extras.js: wings, tail, ears, hair, cape, horns, antennae.
Not yet: fully custom skeletons (creatures that move their own way), hats/helmets/glasses/masks (the brief reader
ignores gear), two-tone hair, beard colour, robot and non-human bodies beyond skin colour, the witch .glb clips.

## Skills: moves for any body (2026-12-01)

`kits/skills.js`: `"skills": [...]` on any design (person, dog, spider, any creature). swing (a line to the nearest
wall or roof edge up and ahead, pendulum, stick pumps, hold jump to climb the line, press again to let go with the
speed), wallcrawl (creatures climb anything, people get grip), glide (hold jump while falling), doublejump,
superjump, dash. Button "Swing" (; key, a new touch slot above jump) shows only when the played character has it.
Spec 64. The dog swinging on a building was the owner's example, not a thing to build. Not checked on a real phone.
Ideas next: brains that swing (an enemy that swings at you), a skills picker in the Character Maker, a swing pose
for creatures (legs tucked), the line sticking to moving things.

## To do: trees, rocks, buildings from the owner's games (talked through 2026-12-01, not started)

- Trees and rocks: Rootdeep 64 valley, Sprouts valley props, godmode island scatter, Starhaven winter wood and snow
  village, guttercrown cave garden.
- Buildings: night-shift facade composer, outdoorcat suburban houses and shops, guttercrown market plaza, kira
  rooftops and skyline.
- Bigger pieces: quiet-between rooms, second-chance warehouse and canal, sootborn sky-dock and stair-tower.
- Needed for it: new piece shapes (cone, sphere, lumpy rock), seeded variants so no two trees match, picking the best
  by looking at pictures, biome sets for the generator (forest, beach, snow, desert, city street), and .glb models
  through the assets kit.

## To do: a prompt makes a full game, characters and all (brainstorm 2026-12-01, not started)

Owner picked all of these:
1. Any hero from words: "play as a dog / spider / bird" picks the creature body; "swings like spider man",
   "glides", "climbs walls" add skills.
2. Enemies that look like the words (zombies, robots, goblins, monsters) instead of four grey kinds.
3. Cast from the library: townsfolk, shopkeepers, boss picked from the 429 characters by place and mood.
4. A boss when the prompt says boss: own look, bigger, final quest.
5. Auto-check: after building, the bot plays it and broken quests get fixed.
6. Story in one line: "a dog looking for its owner" -> start scene, a clue, an ending (scenes kit).
7. Game types with their own rules: race, stealth, tower defence, collect-them-all.
8. Multi-level games: "three levels" -> areas that get harder, doors between.
9. Remix ("like my last one but snowy") and look bundles ("spooky", "cute", "retro" set colour, music, light).

Decisions: a vague prompt ("a fun game") -> surprise: random genre, hero and look, build right away.
Characters are skinned by default (smooth bodies, clothes, hair), not bones. Game size comes from the words
("quick", "short", "big", "epic").

More decisions (same day):
- Build order starts with: skinned characters by default.
- Before playing: a cast card (hero, foes, boss, the place) with a Play button.
- The Studio box should also understand: abilities ("can fly", "shoots fire", "turns invisible"), friends ("with a
  sidekick", "a dog that follows you"), goals ("save the princess", "escape the city", "win the race") and mixed places
  ("a snowy city", "a desert dungeon", "a jungle temple").
- Trees, rocks and buildings from the owner's games dress every generated map once they're in (biome sets, always).
- After finishing a generated game: you can keep building it (add to it, extend it), not a fixed ending.
- Every generated game has a play mode and a dev mode (dev: the editor, change-it box, tools; play: just the game).
- Difficulty comes from the words ("easy", "hard", "for kids").
- Extras (collectibles, achievements, sidekick, photo mode) only when the prompt asks for them.
- Play/dev switch is a pause-menu option. Dev mode has: the change-it box, placing pieces (props, trees, buildings,
  characters), test tools (bot playtest, game check, photo booth), and tap-a-character to edit looks and skills.
- Shared games open in play mode only; dev mode is hidden for others.
- Keep building = type what's next and it attaches a new area to the map.
- Games live on a "Your games" shelf in the Studio: a grid of covers, tap to play or dev.
- Covers: pick from 3-4 automatic shots taken when the game is built.
- Music comes from the words (as now).
- On iPhone, only the buttons for moves the game uses are shown.
- Talking: dialogue with reply choices that change what happens.
- Enemy behaviour from the words ("sneaky", "dumb", "swarming").
- "two players" makes couch co-op (player 2 on a controller).
- Camera by game type (dungeons top-down, races behind, and so on).

## FIRST: area generator with sliders, then terrain (agreed 2026-12-02, before slice 1 below)

Part A: area generator (flat ground, built on levelgen) -- BUILT 2026-12-02: kits/areagen.js, spec 65. Seen at
800x450 and iPhone portrait and landscape sizes in the test browser; not on a real phone yet (slider dragging by touch
is the thing to check). Next for it: snap the start to a free spot, paths that join (loops), road-side props.
The Studio uses it (2026-12-02): town and explore prompts build with the area generator; words set the sliders
(city, suburb, village, forest, beach, dense, sparse, winding, grid, many/one road, wide/narrow, skyscrapers, parks,
'cobble streets'); Change it nudges them (more/fewer buildings, trees, roads; wider/narrower; winding/straight;
taller/lower; more parks). Studio has no sliders on its page yet: they live in the game's Area sheet.
- A dev-mode sheet with sliders: seed (+ dice), map size, path count, path width, path wiggle, building density,
  plot size, tree/prop density, open areas (plazas, parks).
- Paths join the start to the areas; buildings fill plots beside the paths (city building types, set pieces,
  catalogue dressing); trees and props by density.
- Live: the grey box rebuilds as a slider moves (debounced), top-down or 3D view.
- Keep: writes the result into the game file as ordinary pieces, editable by hand. Same seed + sliders = same level.
- The prompt can set the same sliders from words later ("dense city", "few winding roads").
- Spec + phone check (sliders must work by touch).

Part B: terrain (bigger: an engine change)
- Height ground: hill height, roughness, water level, flat spots for towns, cliffs.
- Paths follow the land, buildings only on flat ground.
- Needs: groundAt on slopes, feet, creatures, path-finding, bots, materials on slopes.
- Slots in under Part A's sliders without changing them.

## THE PLAN: prompt to full game (agreed 2026-12-01, build in this order, phone check after each slice)

Slice 1: Characters (visible first)
- Skinned characters by default for every generated person.
- Hero from words: "a dog / spider / bird" picks the body; "swings", "glides", "climbs walls", "can fly" add skills.
- Enemies look like the words (zombies, robots, goblins...), a boss when the prompt says boss.
- Townsfolk and shopkeepers picked from the library by place and mood. Friends/sidekick when asked.
- Enemy behaviour from the words (start with three: sneaky, dumb, swarming).

Slice 2: Front door and modes
- Cast card after building: hero, foes, boss, place, then Play.
- Play mode and dev mode, switched from the pause menu. Dev: change-it box, place pieces, test tools, tap a character to edit.
- Shared games open in play mode only.
- Keep building: type what's next, a new area attaches to the map.
- "Your games" shelf with covers (pick from 3-4 auto shots). Touch buttons only for moves the game uses.
- Vague prompt ("a fun game") = surprise: random genre, hero, look, build now.
- Auto-check: the bot plays it after building and fixes broken quests.

Slice 3: The world (waits on the asset work)
- Trees, rocks, buildings from the owner's games, biome sets (forest, beach, snow, desert, city street) dress every map.
- Needs: new piece shapes (cone, sphere, lumpy rock), seeded variants, best-of by pictures, .glb through the assets kit.
- Mixed places ("a snowy city", "a desert dungeon").

Slice 4: Rules and story
- Game types: race, stealth, tower defence, collect-them-all.
- Multi-level ("three levels"), harder each, doors between.
- Story in one line, goals ("save the princess", "escape the city").
- Remix ("like my last one but snowy") and look bundles ("spooky", "cute", "retro").
- Camera by game type, "two players" = couch co-op, dialogue with reply choices (last, heaviest).

Rules for all slices: extras only when asked, difficulty and size from the words, music from the words, no names or
details from the owner's characters, nothing Flow Pros/Zaclon/brands.

## Hand edits survive Change it (2026-12-02, in progress)
kits/studio.js: built things get a key (sid); while a Studio game is played, editor changes are diffed against the
build and kept with the game as { removed, changed, added, hero }; Change it rebuilds and puts them back, counting edits
whose piece no longer exists. Spec 66. Not yet checked: a real reload of studio.html (play, edit, back to the Studio)
to be sure starting a game does not count edits nobody made; the full suite after this change.

## Online with room codes (2026-12-03)
- `net/ncnet.js` (window.NCNet): engine-free, built into greybox.js after the prelude. Transports: artifact room
  (presence only, so Viewers can play), PeerJS (vendor/peerjs.min.js, loaded when needed, host relays), local tabs.
- `kits/online.js` (`"modules": {"online": true}`): Online sheet with Host / code / Join; friends as named characters
  (puppets that walk to where they are); host-run enemies and game-file pickups; hits and hurts go through the host.
  enemies.js targets include `c.netPlayer`. tests/run.js has `t.twin()` (a second tab in the same browser).
- NETPLAY.md is the drop-in guide for other chats, Greybox or not. Spec 67 (4 tests) passes.
- NOT verified: the real artifact room and the PeerJS broker (both blocked from the sandbox; a local PeerJS server
  run was not allowed). Needs one real try with a friend: publish a game with `"room": {}` and invite them.
- Next ideas: an "Online" button on the title screen; a party-game template (lobby, rounds, votes, roles) on top
  of the net object; top picks from the games audit for ports: drawer, lantern-league, overdrive, sitcom,
  outdoorcat, rootdeep64, Patch & Plate, new-horizon.
- Kits on top (2026-12-03): net/ncnet-kits.js with clock, shared, judge, smooth, then ball (sports), party, race, coop.
  Spec 68 (5 tests, 2-3 tabs) passes. Same caveat: real room/PeerJS not tried yet.

## Terrain, Part B (2026-12-10)
- `kits/terrain.js` + a height map in `core/level.js` (heightAt, gradAt, base, setTerrain). Walking, feet, creatures,
  walkers, props, items, the camera (it comes in front of hills) and swimming in lakes all follow it. Steep ground is a
  wall. Floor areas drape over the land, tinted sandy by the water and rocky where steep.
- Area sheet: Hills, Water, Cliffs sliders. Plots, open areas and the start are levelled; paths follow the land and stay
  out of the water; trees and lamps stay dry and off steep ground.
- Prompter: nature words set the land; explore prompts get gentle hills and a lake. "pet", "companion", "my dog",
  "loyal wolf" add a following creature (content/dog, switched on). Change it: hillier, flat, a lake, no water, cliffs.
- `gb.placeHooks` (boot): pre/post hooks around building a thing; terrain lifts ground-level things onto the land.
- Spec 69 (6 tests). Pictures of the creature-companion nature prompt checked in the photo booth.
- Not done: climbing cliffs, rivers as their own shape, path-finding that avoids cliffs, the editor's cursor on hills
  (it may place at the hill's height already via groundAt; not checked), a real phone check of the bigger floor mesh.

## AI and movement, round 1 (2026-12-10)
- `kits/nav.js`: walk grid (0.5 m; 1 m for rooms over 200 x 200), A* with straightened paths, `gb.nav.steer` (direct
  when the line is open, re-plans as the goal moves, at most 4 plans a frame, steps apart from others). Enemies (chase,
  search, patrol, wander), cast brains and the dog use it. Rebuilds on 'placed', 'terrain' and a once-a-second check.
- Enemies: noticing meter (bar over the head), mode 'suspect', `notice` per kind, event 'enemySuspect'.
- Dog: help mode (bites foes after its owner), growl warning at unaware foes, stay / come (menu button, kit.dogCommand).
- Movement: hillsides over `slipSlope` slip her down; hill sledding (a slide lasts while the downhill does, lean to steer).
- Spec 70-ai-nav (7 tests).
- Not done / not checked: a slip or sled pose of its own (uses the slide pose / normal walk), nav on rooftops and
  platforms (the grid is ground level only), crew guards (kits/crew) still use their own chase, real-phone cost of the
  grid build on big terrain (about 10-30 ms once per change on desktop).

## AI and movement, round 2 (2026-12-10)
- `kits/hiding.js`: tall grass (instanced blades that sway and part round people), `hidden(c)`; weather adds night/fog/storm.
  Enemies and guards see less of hidden players and notice them more slowly. "Hidden" eye on screen.
- Enemies waiting their turn take spread-out places round the target. Guards (crew) use nav when the line is blocked.
- Sled pose (sat back, arms out, leaning into turns) and a slip pose (arms wheeling).
- Prompter: sneaking words add tall grass between start and foes; explore prompts add a few patches.
- Spec 71-hiding (6 tests).
- Not checked: grass cost on a phone (up to 4000 blades per patch), the sled pose looked only roughly right in one picture.

## Cliff climbing (2026-12-10)
- Terrain cliffs are climbable (motion/10-move: tryCliff, updateCliff; P.climb.terrain). Uses the climb pose.
- Fixed: the cliff wall push let her inch up steep faces; slipping kept its speed along z forever; slipping was
  skipped on very steep ground. Spec 72-cliffs (3 tests); spec 69's wall test now uses a body that cannot climb.
- Not done: rock colour on steep faces of the plain room floor (only floor patches are tinted), enemies climbing,
  a stamina limit for long climbs.

## Tools to make better games (2026-12-10)

- Pacing director (`kits/director.js`, opt-in, spec 73): quiet spells bring a small group from out of sight that
  searches for her, a hard stretch brings a rest (and a heart when she is low), rewards turn up ahead while she
  explores. The prompter turns it on for explore, town and dungeon games with foes (not peaceful ones).
- Game critic (`tools/critique.js`): plays the game with tests/play_game.js and writes CRITIQUE.md beside it, notes
  sorted Fix first / Worth doing / Ideas, each with the game-file lines to add. play_game now records the raw play
  (`R.session`) and what the level is made of (`R.facts`), and wanders to unvisited places when it has no goals.
- Play data records picked, alert and wave events; `kit.playNow()`.
- Steep land above the water is bare rock (a new `rock` material, core/materials), checked in a picture.
- Not checked: the director on a real phone; whether the critic's thresholds (45 s quiet, 3 deaths, 15% visited)
  match how the owner feels a game plays. The bot only kicks and never dodges, so its deaths overstate difficulty.
- Ideas next: a Studio button "Critique" that runs the same notes in the page (needs a page-side bot); the critic
  applying its own fixes through kits/changes ("Fix these").

## Trees, rocks, buildings (2026-12-10)

- kits/nature.js: 22 plant kinds built from seeded low-poly shapes (lumps pushed by smooth waves, tiered cones,
  bent palms), four shapes per kind, drawn as instanced batches. Solid trunks and rocks. Biome scatter (forest, pine,
  snow, beach, desert, meadow, swamp, cave, park, rocky) with spacing, slope rules and keep-outs; works on terrain
  and on block-built ground (the island). Rock outcrops on steep hills. Plants in the camera's way shrink away. Spec 74.
- kits/houses.js: cottage, house, shop, cabin, barn, townhouse, tower, hut; seeded colours; walkable gable roofs
  (two ramps); doors, windows, shutters, flower boxes, awnings, porches, chimneys; stone footing on hills. Spec 75.
- New materials: plaster, shingles, logs (tinted per house). Area generator: Biome and Buildings rows; prompter picks
  biome and village style from words; islands get palms.
- Not checked: frame rate on a real phone with a big forest (instanced, so it should be fine); the techniques follow
  the other games' notes (lumpy rocks, tiered snowy pines, outcrops on slopes, scatter with keep-outs), written fresh.
- Next ideas: the city's own buildings mixed in, fences and walls, bridges over rivers, interiors you can walk into.

## Connective tissue (2026-12-10)

The owner asked for tools that join a game together. Three kits:
- kits/flow.js (opt-in, `"modules": { "flow": true }`): win and lose cards (Next / Keep exploring / Play again;
  Try again / Start over), lives, a timer or "survive" clock, portals (`{ type: 'portal', to: [x,y,z] | 'levelId' |
  'next' | 'world' | 'end' }`) and levels (`"levels": [{ id, things }]`), the level saved with the game. Spec 76.
- kits/travel.js: signposts (`{ type: 'signpost', at, name }`) found by walking up, with arms pointing at the two
  nearest places; Menu > Travel fast-travels to found places; a compass bar with N/E/S/W, found places, portals and
  the current goal. Spec 77.
- kits/links.js: roads (`{ type: 'road', from, to }` finds its way with nav; `pts` for a set line), a plank bridge
  wherever a road crosses water (or `{ type: 'bridge', from, to }`), fences (wood, picket, stone, hedge) round an area
  or along a line with a gate that swings open. Trees keep off roads. The area generator fences some village
  gardens. She can vault a low fence; walkers path through the gate. Spec 78.
- Not checked: all three on a real phone. Not yet in the prompter: flow for games with a clear goal, signposts at
  the places, roads between villages.

## More connective tissue (2026-12-10)

- kits/worldmap.js: Menu > Map (comma key), the level from above (floors, hills shaded, water, roads, bridges, houses,
  trees, fences, found places, portals, the goal, her arrow); tap a found place to travel. `"map": { "explore": true }`
  keeps unvisited parts in fog (saved). The photo booth writes booth_map.png.
- kits/links.js: launch pads (an exact arc to `to`, event 'launched').
- kits/houses.js: `"inside": true` houses (open door, hollow walls, floor, bed, shelf, table, inside windows; roof,
  ceiling and the walls in the camera's way hide while she is inside). Village plots get one about a third of the time.
- Check game: places that matter that cannot be walked to from the start (nav; launch pads count; places up high are tips).
- Prompter: flow on for games with quests or a clock (lives, timers, survive), win on the last quest of the main line;
  a road and signposts between two areas; signposts round explore games.
- The compass bar sits under the top buttons on phones (it overlapped Menu before).
- Spec 79. Not checked: a real phone; how dark house insides look at night; launch pads for enemies (players only).

## Building the world and the prompt engine (2026-12-10)

- kits/dressing.js: 27 decor props (one small mesh each, solid when they stand up), gardens (flowers, vegetables,
  orchard, herbs; a path, beds, a scarecrow or birdbath, an optional fence), village squares (paving, a fountain,
  well or statue, stalls, benches, lamps, clutter), house yards by style. Spec 80.
- Area generator: in villages, plazas become market squares and parks often become gardens; every house has a yard.
- Catalogue: +66 entries (decor, gardens, the square, house styles, the walk-in house, plants, fences, launch pad,
  signpost, portal, footbridge), all tagged, so `catalogueDress` and search find them (985 pieces).
- Prompter: reads gardens, farm, market, camp, fences, houses you can enter, signposts, launch pads, portals and
  fog of war; places them at free spots (or just outside the place when it is full) and widens the room to fit.
  Trees keep out of gardens, squares, houses and fences in the game file even when those come after the forest.
- Change it: add/remove each of those; Studio suggests them after the enemies step.
- The map draws gardens (soil) and squares (paving).
- Not checked: a real phone with a big village (decor is one mesh each, about 100 draw calls in a busy village).

## Props that do things, and villagers (2026-12-10)

- Decor you can use (kits/dressing): rest by the campfire (heals, sets the respawn), sleep in a tent (till morning,
  saves), drink at a well or fountain, harvest a vegetable patch (grows back; `"dressing": { "growSpeed" }`), honey
  from a beehive, apples from orchard trees, coins once from a mailbox; a stall is a shop and an anvil a workbench
  (`use: false` on a decor spec turns it off; `shop: false` keeps a stall plain). Shops take `bare: true` (no booth).
- Villagers: village areas put walkers on the two longest paths. Area option `people` 0..1 (0 = empty); prompt words
  bustling/busy/lively/townsfolk give more, abandoned/deserted/quiet give none.
- Spec 80. Not checked: a real phone with walkers and decor together (draw calls); villagers use the city's simple
  walker figures, not full characters.
- Talking villagers (kits/villagers): walkers with `opts.talk` get a trade, stop and face her when she is close, chat,
  tell her what is nearby (stalls, well, campfire, vegetable patch, orchard, signposts, which way the goal lies) and
  give one errand each: bring goods that grow nearby or carry a letter to another villager (a journal quest that pays).
  Village areas make their walkers talk. Spec 81. Not checked: a real phone.
- Errands are kept in the save (SAVE.data.villagers, by villager order) and come back on load with their journal
  quest. New event 'saving' fires before a save is written; the map's fog of war now uses it (it was written one
  save late before).
- Evenings (kits/evenings): from 19:30 some house windows light (one extra mesh per house, shown only at night),
  street lamps get glowing bulbs (one instanced mesh), and 3 real lights move to the lamps and fires nearest her
  (made only when the game's clock can reach night). From 20:24 villagers walk to the nearest house door and go in
  (walkers' new 'goto' state and `p.away`); the lamplighter stays out; they come back out from 6:18. Market stalls
  keep hours 7-21. `kit.houseLights(on)`, `kit.houseDoors()`, `kit.evening()`. Spec 82. Not checked: a real phone at
  night (three moving lights cost the same everywhere; the shaders compile once at load).
- Cooking (kits/dressing): a campfire gets a Cook action that makes the best food she has the makings of (apple pie
  2 apples + honey; stew 2 vegetables + herb; soup 2 vegetables; jam 3 apples), as economy recipes with
  `"at": "fire"` (the workbench list leaves those out). Herb gardens give herbs. Villagers ask for cooked food when
  there is a fire and the makings; a stall can be a food stall. Spec 83.
- Prompter: cook/meals/recipes (a cooking fire, a vegetable and a herb garden), herbs/herbalist (herb garden),
  errands/favours/help the villagers (more talkers; talking walkers by the start when the place has none). Village
  games now get a running day and night clock unless "always day". Change it: add cooking, a herb garden, errands,
  always day. Studio suggests "where you cook and run errands" and "with a herb garden".

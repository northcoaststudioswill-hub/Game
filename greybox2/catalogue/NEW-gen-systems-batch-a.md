# Game systems batch A: skate, colony sim, economy, schedules, saves, fighters (list only, nothing imported)
Scan read file names and function headers only. Content-heavy files (lore, stories, cast) are reference only. Not scanned: tracks.js (8 MB), knockout.js, sprouts.js.

## Skate / movement score (rebound, js/)
- Trick, grind, combo scoring with rail balance, manual, rotation state, combo fail. player.js 56k. Adapt.
- Named-gap bonuses via zone predicates (box, any, either). gaps.js 105 lines. Ready.
- Missions class 176 lines (adapt); goals/checklist 78 lines (ready); tutorial "school" 84 lines (adapt).
- Replay recorder/playback. replay.js 217 lines. Ready.
- Pad layouts, radial stick, UI nav. input.js 264, uinav.js 122. Ready.
- In-world level builder (box, ramp, merge, bake). builder.js 218. Ready.
- NPC challenge sessions (strip NPC lines, keep structure). sessions.js 280. Adapt.

## Colony sim and creatures (hollowkin, src/)
- Generator-based creature task AI (goTo, act, eat, drink, mend, commune). sim/ai.js 864 lines. Adapt.
- Needs meters with efficiency penalties. sim/creature.js. Ready.
- Storyteller event director: presets, mutations, scales events by strength. sim/storyteller.js 279. Ready.
- Initiative planner (auto-designates mining/supply/placement). sim/initiative.js 437. Adapt.
- Genome, traits, breeding. sim/genome.js 87. Ready.
- Shared knowledge and belief. sim/collective.js 112. Ready.
- Threats 143 (adapt). A* navgrid with heap, nav/navgrid.js 246 (ready).
- Cave SDF worldgen with biomes. terrain/worldgen.js 211 + field.js + mesher.js. Adapt.

## Economy, contracts, ecology, crafting (wildborough, src/)
- Dynamic economy: demand, margin, reputation multipliers. sim/economy.js 280. Ready.
- Contracts / mission generator. sim/contracts.js 179. Ready. Quests 147 (adapt).
- Wildlife with time-of-day schedules. sim/wildlife.js 259. Ready.
- Weather + rain. sim/weather.js, render/rain.js. Ready.
- Garden growth, kitchen, recipes. sim/garden.js, kitchen.js, data/recipes.js. Ready/adapt.
- Dialogue UI with navigate() menu. ui/dialogue.js 208. Adapt.
- Treasure and dungeon generator. sim/treasure.js 154, world/dungeon.js 302. Adapt.
- Vehicles 164; photo, almanac, emotes, wardrobe, progression. Adapt.
- Render quality tiers. render/quality.js 36. Ready.
- Input glyphs and device prompts. ui/glyphs.js, input/input.js, ui/device.js. Ready/adapt.
- Procedural generators (character, creature, building, nature, props), documented docs/GENERATORS.md. Adapt.

## Time, errands, events (hundred-days, src/game/)
- NPC daily schedule engine activityAt + greeting/topic lines. schedule.js 182. Ready.
- Errands 411 (adapt, mission generator); projects 156; courier delivery 180; random events 151. Adapt.
- Weather 6.7k. Ready.
- Character DNA/body/face/clothing; clips/animator/secondary motion/pushout. Adapt.

## Saves, reactions, encounters, world strata (unwritten, src/)
- Save slots. core/saves.js 6.3k. Ready.
- NPC bark/reaction system with priorities (strip text). hollowfolk/reactions.js 331. Ready.
- Encounter scripting DSL with wait/until/ask steps (strip content). hollowfolk/encounter.js 767. Ready.
- Village NPC activity + memory. village.js 800. Adapt.
- Daily-seeded story variants (dayRand). stories.js 250. Adapt.
- Journey objective tracker 195; journal UI 308; fauna 279. Adapt.
- Strata/palette columns for layered world detail. world/strata.js 334. Adapt.

## Fighters (assay, lanternbay)
- Fighter AI 11k, fighter 23k, combat, run structure 19k (assay/gar/src/game/). Adapt.
- Fight engine with moves, supers, specials, finishers, cage mode, modes. lanternbay/src fight.js 42k etc. Adapt.
- Key remapping with tests. lanternbay keys.js 7k. Ready.
- Save/profile with tests. profile.js 9k. Ready.
- Party mode 13k, game-controller 17k. Adapt.
- Stage/cast data, rig 65k, faces: mostly content, strip.

Flags: no explicit colour-blind or perf-overlay module found in these (grep too loose). Reference only for lore/story files (lanternbay lore, hollowfolk lore.js and stories.js, assay recall.js, hundred-days stories.js).

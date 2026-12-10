# Scan brief (for a helper scanning one project)

Fill in the blanks from a job in `catalogue/RESCAN.md` (REPO, BRANCH, FOLDER, WHAT, FILES, OUTPUT) and send the whole
brief. It is read-only on every repository; the only file written is OUTPUT.

---

Read-only scan; the only file you may write is OUTPUT (in /home/user/Game/greybox2/). Never open anything under a
`muse` folder. Do not check out branches: read with `git -C <REPO> show <BRANCH>:<path>` and `git ls-tree`, or extract
into your own new folder under the scratchpad with `git -C <REPO> archive <BRANCH> <FOLDER> | tar -x -C <that folder>`.

Job: REPO, BRANCH, FOLDER, WHAT, FILES (from RESCAN.md).

Context: /home/user/Game/greybox2 is a 3D game engine (three.js) whose level generator places catalogued pieces.
Read `greybox2/CATALOG.md` first (what is already there and already listed under "To bring in") so you do not repeat
it, and `greybox2/KITS.md` for what the engine can do.

Find everything in the job that could plug into Greybox:
- characters: shape, proportions, rig, joints, poses, models
- creatures and enemy behaviours
- levels and maps: layouts, room templates, level data, courses, tracks, arenas
- map tech: terrain, generation, tiles, voxels, collision, rendering styles, cameras
- props and set dressing, items, hazards, puzzles, systems, sound, UI

Rules:
- Describe everything generically. No character names, no story or lore, no real people. Say "a stocky street
  brawler", not a name.
- If something is a likeness of a real person, a parody of one, a real place traced from a map or photo, or a real
  home, mark it fit "reference" and say "rights: check" in fitWhy.
- One line per piece. Big rosters get one line, with the members described in `what`.
- `source` is `<repo>@<branch>:<path>:<lines or function names>` so it can be found again (the rescan uses it to
  spot changes).

Output: JSON lines only (one object per line, nothing else) to OUTPUT:

    {"id":"<project-short>-<kebab>","category":"character|creature|pose-library|maps|level|map-tech|rendering|camera|prop|enemy|item|hazard|puzzle|system|sound|ui","label":"plain generic name","what":"one or two sentences","source":"<repo>@<branch>:<path>:<lines or functions>","fit":"ready|adapt|reference","fitWhy":"how it would plug into the Greybox generator or catalogue","tags":["..."]}

fit: ready = data that converts almost directly (layouts, tables, coordinates, palettes, 3D rigs and poses, models);
adapt = a system worth rebuilding in 3D; reference = ideas or looks only. Ids must be new (not already in
greybox2/catalogue/*.jsonl). Then reply with a short summary and the 5 best for the generator.

## Bringing something in (after the scan)

A line in the catalogue is a note. To make a piece placeable:
- data (props, courses, rooms, bodies, poses, creatures): add it to `catalogue/data/<kind>.json` in the same shape
  as what is there, then `tools/update_catalogue.sh`
- a new kind of level: a function in `src/kits/mapkinds.js` registered with `LG.addKind`
- a new system: its own kit module (see CLAUDE.md)

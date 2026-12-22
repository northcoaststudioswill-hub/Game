# Builder brief: one basement level each

S = /tmp/claude-0/s/082809106407/scratchpad. Read these in this order:
1. `S/blv/BRIEF.md`: Will's words and every rule. All of them bind you. Will has since ruled that the money in levels is "sheckels" and that Brick's "See it and send it!" is canon.
2. `S/blv/engine/API.md`: the framework you build on. Use only its calls.
3. Your level's section of `S/blv/design/LEVELS.md`, and section 0 (the shared rules). Also `S/blv/design/canon-index.md` for the sources of each line.
4. `S/blv/engine/REPORT.md` and its shots, to see what the proving ground looks like now.

## Base and output
- **Base:** `S/blv/base.html` (that is, work29 plus the engine). Never edit it. Six builders work at the same time, one per level.
- **Your patch:** `patch.py in.html out.html`. It inserts your `BLV.def('<key>',function(L){...})` block just **before** the line `/* ---------- BLV levels end ---------- */`. Assert that the marker occurs once, and insert only.
  - The gas builder also deletes the proving-ground block, from `/* ---------- BLV proving ground` to `/* ---------- proving ground end ---------- */`.
  - Your patch must apply on top of the others in any order, so touch nothing else.
- **If the engine lacks something you need:** first try to do it inside your own block with your own helpers (level-local code is fine). If you truly must change engine code, put each change in its own separate, clearly labelled replacement in patch.py and list it under "ENGINE CHANGES" in REPORT.md. The merger reconciles those changes, so keep them few and small.
- **Your folder:** `S/blv/<key>/`. Copy `S/mkgame.py` there and change its paths so it writes your own test page and module-check file. Never write into `S/bots/` or `S/mod_check.mjs`. Use an unused workNN of your own, for example `S/work5x.html`: hall 51, mort 52, gas 53, spin 54, lanes 55, dome 56.

## Must-haves
- The design's signature mechanic, areas, secret, enemies, boss or mini-boss, sludge use, sheckel trails, J tokens and five specials. Cut in the design's stated cut order if time runs short, and say what you cut.
- Theme the look so the level reads as its place at a glance: colours, props, signage from canon. It must look nothing like the grey proving ground.
- Pass the design's pay to `L.end({pay})`.
- Lines: canon wherever canon has one. Every new line or invented thing is flagged **mine** in REPORT.md.
- **Budgets:**
  - At most about 250 draw calls in any view.
  - At most about 600 colliders, because they stay loaded.
  - Level build under about 150 ms.
  - LITE preset works.
- Hydro jet gates never block the main route; the jet may not be shipped yet.

## Test (every browser run under `flock S/bots/browser.lock`; the machine is slow, so use `__fast` for walking, never for checking jumps)
- `node --check` passes, and the page loads with no errors.
- A **real playthrough** of your level from the cellar door to the end of the celebration. Use real inputs where you can; use the warp hook for long stretches and say where you did.
  - Prove that every area is reachable and every collectible can be got (a script check is fine for collectibles).
  - Prove that the boss can be beaten and the job is saved done.
- Reload mid-level: Brick should be back outside the cellar.
- Draw calls and collider counts.
- Regression: copy `S/runreg31.sh`, point it at your page, and compare to `S/reg31.log`. If the full suite is too slow with everyone queued for the browser, at least run errp, audit, reach and drive.

## Deliver in S/blv/<key>/
- `patch.py`
- `REPORT.md`, with:
  - what was built, and what was cut
  - the **mine** list
  - ENGINE CHANGES, if any
  - checks with their numbers
- `shots/`: 8–12 JPEGs at deviceScaleFactor 1, 1280x720. Show each area, the mechanic, an enemy, the boss and the payday. Look at each one before keeping it.

## Reply
In under 250 words:
- what you built and what you cut
- your checks and their numbers
- any ENGINE CHANGES
- the best 3 shots

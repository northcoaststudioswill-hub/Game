# HOLLOWKIN: notes for agents

Read `docs/HANDOFF.md` first. The original brief is `docs/BRIEF.md` (verbatim); every later
instruction from the project owner is in `docs/PROMPTS.md`, with what each led to.

- `npm test` must pass and `npm run build` must be rerun after any change under `src/`
  (`index.html` is generated; never edit it by hand).
- Measure balance changes with `tools/rig/batch.sh 150` (eight worlds), never a single run.
- `src/sim/` must stay free of rendering and input.
- Keep `docs/DESIGN.md` (results, known issues) and `docs/PLAYTEST.md` current.
- Report outcomes as "rig-verified, awaiting your verdict": say what was measured and what still
  needs a human.
- Do not touch `muse/` at the repository root.

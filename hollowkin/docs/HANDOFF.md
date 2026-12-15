# HOLLOWKIN handoff

For the next developer or agent. Read this, then [`BRIEF.md`](BRIEF.md) (the original brief,
verbatim), [`PROMPTS.md`](PROMPTS.md) (every later instruction, in order, with what each led to),
and [`DESIGN.md`](DESIGN.md) (how everything works, measured results, known issues, roadmap, and
§14: status against the brief).

State at handoff (2026-12-04): the vertical slice the brief asks for is built and passes its
headless acceptance tests. **No human has played it yet**, and it has not run on a real phone or a
real Xbox pad. Everything below that says "verified" means headless simulation or an emulated
browser, never hardware.

## Where things are

| Path | What |
|---|---|
| `index.html` | the game: one self-contained file built from `src/` (never edit by hand) |
| `src/sim/` | the simulation, with no rendering or input; runs in Node |
| `src/sim/sim.js` | `Sim`: world state, fixed 1/30 s step, slow update, needs, digging, items, structures, save/load (`serialize`/`init(…, save)`) |
| `src/sim/ai.js` | utility AI: `gatherOptions` scores every option; tasks are generators (`goTo`, `digTask`, `haulTask`, `escapeTask`, …) |
| `src/sim/initiative.js` | the chorus acting on its own: tunnels toward the Signal, broods, Maws, swelling, buttresses, reopening water |
| `src/sim/structures.js` | `STRUCT_DEFS` and per-tick structure function (Maw digestion, brood conception) |
| `src/sim/storyteller.js` | five storytellers, `EVENTS` (tremor, gnawers, surges, …), `MUTATIONS`; `forceEvent(key)` for tests |
| `src/sim/collective.js` | the chorus: links, sync, shared learning, beliefs |
| `src/sim/creature.js`, `genome.js`, `threats.js`, `ending.js`, `jobs.js` | kin bodies and needs, inheritance, gnawers, the Sleeper endings, designations |
| `src/terrain/` | density field (`field.js`), world generation, Surface Nets mesher |
| `src/nav/navgrid.js` | floor-column nav grid, A*, Dijkstra `search`, union-find `connectivity` |
| `src/render/` | Three.js views: terrain, creatures (procedural IK bodies), structures, environment |
| `src/player/` | third-person camera and controller, input (keyboard, mouse, touch, gamepad) |
| `src/ui/` | HUD, menus, colony view (`manage.js`), controller menu navigation (`padnav.js`), brand and icons (`brand.js`), `styles.css` |
| `src/main.js` | the `Game`: wires sim, views, input and UI; `window.game` is exposed for scripted checks |
| `test/sim.test.mjs` | `npm test`: 11 acceptance groups, headless (seconds to a couple of minutes; the unattended-colony group can run long) |
| `tools/build.mjs` | esbuild bundle into `index.html` (`--dev` for an unminified build with readable stack traces) |
| `tools/rig/` | the test rig used throughout development (below) |

## Commands

```
cd hollowkin
npm install
npm test                       # must print "all passed"
npm run build                  # writes index.html
node tools/rig/survive.mjs 120 3          # one unattended colony, world 3, 120 min
tools/rig/batch.sh 150 mytag              # 8 worlds in parallel, one summary line each
WSEED=3 node tools/rig/econ.mjs 140       # economy trace for one world
node tools/rig/edgeprobe.mjs 1234 40      # nav edges near home the body physics cannot walk
node tools/rig/pad.cjs                    # emulated Xbox pad through the built page (Playwright)
TAG=x PHONE=1 PORTRAIT=1 node tools/rig/menus.cjs   # menu screenshots → tools/rig/shots/
TAG=x node tools/rig/manage.cjs           # colony-view screenshots (desktop, phone, portrait)
```

Rebuild `index.html` before any browser check; the Playwright scripts load the built file.

## How the work has been done (and should continue)

1. Pick the most valuable gap (the owner's short prompts, "Keep going", mean *you* choose).
2. Find causes with traces, not guesses: the rig scripts, plus small one-off probes that print
   the state of the kin involved (task, needs, blacklist, `nav.connectivity`, `nav.pathBetween`).
3. Fix, then `npm test`, then a **batch** (`tools/rig/batch.sh 150`). A single run proves
   nothing: the same code has given 1 death and 8 in two batches. Compare batches, not runs.
4. Update `DESIGN.md` (what changed, measured result, known issues) and `PLAYTEST.md` if the
   player would notice.
5. `npm run build`, run `tools/rig/pad.cjs` (no page errors), commit, push, and republish the
   artifact if you have access to it.
6. Report plainly: what changed, the measured numbers, what is still unverified. The owner's
   phrase for this is **"rig-verified, awaiting your verdict"**.

## Lessons that cost time

- **The nav component labels lie while terrain changes.** `connectivity()` returns 0 (cut off),
  1 (not sure, labels stale) or 2 (connected), and a hollow whose only exit is a one-way edge can
  read as connected. Before trusting a route for anything that matters (escape footings, haul
  targets, water), confirm with `nav.pathBetween(a, b, budget)`.
- **A kin that stops walking never looks stuck.** The stuck counter rises only on failed moves.
  Code that gives up on a target (blacklists) must also trigger recovery (see `cutOff` in
  `ai.js` decide, `homeTask`, `escapeTask`).
- **Thresholds must scale with colony size.** Fixed numbers ("harvest below 8 food") broke when
  colonies grew from 6 to 16.
- **Every new structure type touches several tables:** `STRUCT_DEFS`, the mesh in
  `render/entities.js` (`buildStructureMesh`, colour map), `brand.js` icon, `manage.js`
  (`TOOLS`, `TOOL_ICON`, `TOOL_SHORT`), `hud.js` build picker, `main.js` build cycling and
  number keys, and `storyteller.js` `MUTATIONS` (types without an entry never mutate).
- **Runs are not exactly reproducible.** `tools/rig/seedrand.mjs` seeds `Math.random`, but nav
  relabelling is throttled by wall-clock time.
- The world is fixed at 96×40×64 units; the population cap is 10, growing to 16 as the Heartmound
  swells.

## Open work, in the order I would take it

1. **A human playtest** (desktop with an Xbox pad first, then iPhone). `PLAYTEST.md` lists what
   to watch. Tune from what comes back: feel of movement and camera (brief criterion 10) and
   phone frame rate (criterion 13) cannot be judged headless.
2. Late-game losses: a colony still loses one or two kin to hunger or thirst late in its second
   hour now and then.
3. Wall and ceiling traversal (brief §5, "eventually"): a surface-normal nav layer over the floor
   grid. Escaping kin already scale rock as a recovery move.
4. The rest of `DESIGN.md` §13 and §14: old age, castes and diverging lineages, the other needs
   the brief suggests, more biomes, flooding and ventilation, task intent saved across loads.

## Conventions

- Plain, honest docs: say what was measured and how, and what was not.
- Keep the simulation free of rendering and input (`src/sim/` must run in Node).
- No external assets: geometry, icons, audio and fonts are generated in code, so the build stays
  one file.
- Leave `muse/` (at the repository root) alone; it is a separate project. The repository root
  README describes another project on this branch, so don't take it as HOLLOWKIN's.
- Development branch so far: `claude/hollowkin-game-dev-1jxj7d`.

## Sell sheet

A shareable sell sheet lives in `docs/marketing/sell-sheet/` (published as the artifact
https://claude.ai/artifact/PdhPVrZ7NfRPNnFauXVhKu). Its screenshots come from
`tools/rig/sellshots.cjs`. Keep its "Where it stands" section in step with `docs/DESIGN.md` §12–14.

Node checks used in Dec 2026 rounds (run from a folder with three resolvable; reg.mjs maps 'three' to vendor).
- t16.mjs: every menu driven by two simulated Xbox pads.
- t17.mjs: room audit (colliders, floating/sunk pieces, walls, reachability).
- t18.mjs: new room pieces wired to older systems (coupe, window seat, hall bench).
- render.mjs + topng.py: flat-colour software renders of each room from the game camera.
- cost.mjs: triangles, meshes and materials drawn per room.
Paths inside point at /home/claude/game/wildborough/src; change W at the top if the repo lives elsewhere.

## Round 26: two-player playtest

`tools/coop-headless/` boots the real game headless with two virtual controllers. `t26.mjs` (12 checks) and
`t26m.mjs` (3 checks, phone size) cover the fixes the playtests found: the frame clock, sitting down on a bench,
two on one bench, two through one door, players easing apart, steering kept as the views merge, the sapling
prompt, the passenger's note when the driver gets out, and touch controls on a phone with controllers.

## Round 45

- `t17.mjs` audits the 300 pieces now in the 17 rooms: no problems. `oilCans` joins `radio` as a bench-top piece (the
  workbench's back board makes its measured top 2 m).
- `cost.mjs`: rooms went from 34k to 75k triangles to 36k to 83k. The dressing is about 2k a room; the rest is props.
- Run these with `node --import ../coop-headless/reg.mjs <script>`.


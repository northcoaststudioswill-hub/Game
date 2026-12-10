# Character and model assets inventory (list only, nothing imported)
Only 4 distinct .glb files exist across all branches; no .fbx/.gltf. Most useful material is JS/JSON. Names kept generic. R = north-coast-kit- claude/master-library. Do not copy per-character folders (names and lore inside).

## Models
1. Rigged humanoid, 11 clips (idle, walk, run, sneak, cast, float, bow, hurt, victory +2), 38 nodes, 301 KB, script-generated. itsforfun claude/modest-ritchie-1lfesz:character/witch.glb; generator build-witch.mjs, viewer index.html; also R:characters/witch/versions/v1. READY (loader clip/skin test). Original work.
2. High-detail skinned humanoid (85 nodes, 15 meshes, 2 textures, no clips), 10 MB + 2.5 MB skin texture, with SDF head/body scripts. itsforfun claude/nice-hawking-ofk2ob:tender/export/. ADAPT as reference for skin/face texture workflow; too heavy to ship. Likeness flag: if face resembles a real person, reference only.
3. MakeHuman base mesh (1.7 MB), default skeleton + weights, many morph targets; CC0. nice-hawking-ofk2ob:tender/vendor/makehuman/. ADAPT: body/face morph sliders and skin weights.
4. test-person.glb (40 KB) and test-crate.glb (1.6 KB): already in greybox2/examples. READY fixtures.

## Character builder code
5. Full builder pipeline: builder, anatomy, skeleton, defs, expression (9k), face (16k), hair (30k), gear (46k), crowd; animation rig, animator, cloth (11k), moves (57k). Game claude/great-hawking-m9rj46:assay/gar/src/char/ and /anim/. ADAPT. Closest match to a generator (hair, face, expression, cloth, crowd variation).
6. Procedural hair (16k), clip animator (11k), retarget (1.5k, only retarget code found). itsforfun claude/reasonable-doubt-vertical-slice-vnpk5e:night-shift/src/. ADAPT. Check the content is not based on real people.
7. Looks kit 26k + paper-style creature animator 20k. renderit claude/paperform-3d-prototype-mcjf95. ADAPT.
8. Looks + rig for another game, 16k each. itsforfun claude/last-thread-repo-3j1gk4:web/. ADAPT.
9. Face/expression systems (tables small and reusable): Game claude/cool-davinci-c0m3nl starhaven/three/src/faces.js 29k (+ rig 168k, brig 16k); Game claude/last-hundred-days-game-c5xd9b face.js 26k (+ rig, animator 27k); Game claude/clever-newton-q1w6tj faces.js 14k; north-coast-kit- claude/last-broadcast-dev-architecture-9db9yg faces.js 2k. ADAPT all.
10. Rig/pose JSON: R:characters/*/versions/v1/skeleton.json (~70 small joint lists, 1-2k); pose tables knockout-fighter-rig 12.5k, on-two-player-rig 25.6k, second-chance-humanoids 15.7k. ADAPT as seed pose/joint data (small 2D rigs).
11. Creature builders: Game claude/wildborough-game-dev-8d6um0 gen/creature.js 14k, animator 24k; claude/hollowkin-game-dev-1jxj7d creatureView.js 25k. REFERENCE.
12. Cast tables 15-30k (got-next, live-sitcom, sprouts-rpg branches). REFERENCE only (lore and names inside).
13. Clip code: last-broadcast anim/clips.js 25k, animator 28k; atlas packer atlas.js 3k + export-atlases.mjs (only packer found); unwritten pose.js + animator.js. ADAPT/REFERENCE.
14. Viewer UI patterns: R archive/games/renderit viewer.html 15k; greybox2 specs (posemode, looks, creature-moves). REFERENCE.

## Fonts (all .woff2; check each licence before shipping)
- jbmono 40k, archivo 90k (got-next branch gotnext/vendor/).
- Barlow Condensed x3, Fraunces x4, Courier Prime x2, VT323 (last-broadcast branch assets/fonts/).
- Caveat 51k, Special Elite 53k (reasonable-doubt branch; likely clean Google fonts).
- Rajdhani x3 (jolly-dijkstra lg-home/fonts), Open Sans x3 (awesome-newton tilehome/fonts). These two branches are TV home-screen apps only; skip for characters.

## Not found
Sprite atlases (except packer), texture-set folders beyond the 2.5 MB skin, LOD code, anything in kira or oz (those two only checked by branch list).

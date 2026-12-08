# Fractal shaders, kingdom map, voxel house, sailing, play-bot (list only, nothing imported)
Scan read file lists and function headers only; confirm ranges and costs before importing. "frog" = renderit fractal-shader branch. Mechanics only.

## Shaders (frog, src/shaders/scene.frag 48k)
- Kali-set fractal sky: 9-iteration nebula, palette-tinted, per-area override. scene.frag:365-375. Cheap. Ready.
- Fractal grid: 5-octave folded grid/ring pattern, animated. scene.frag:351-363. Ready.
- SDF toolkit (rounded box, capsule, cylinder, cone, hex prism, smin, ellipsoid, material-id union). scene.frag:43-97. Ready.
- Raymarch with per-object bounding-sphere culling, tiered step budgets, march-cost debug view. scene.frag:336-345. Adapt.
- SDF terrain, 8-octave heightfield in shader. scene.frag:65-95. Reference.
- Post chain: bright, blur, comp (bloom), echo; each under 1k. Ready.
- Quality tiers low/medium/high/ultra with dynamic resolution and particle budget. main.js:137-160. Ready.

## World gen, map, modes (frog)
- Seeded scatter and terrain (mulberry32, margins, clusters). world.js:22-65. Ready.
- Per-area builders: castles, camps, home gate, palace, starfield strip, wastes. world.js:65-185. Adapt.
- Prop collision by signed distance (box and cylinder). world.js:185-250. Ready.
- Fog-of-war map reveal, shaded terrain cached once per area. main.js:999-1120. Adapt.
- Gate unlock chain and next-goal hint. main.js:907-919, 1943-1975. Ready.
- Castle capture and boss courtyard clamp. main.js:1903-1980. Adapt.
- 1v1 brawl rounds. main.js:449-500, 1354-1434. Adapt.
- Horde and chase waves, nuke blast. main.js:1323-1540. Adapt.
- Trick and special system: altar shop, homing shots, meter, cooldowns. main.js:760-905, tricks-ui.js. Adapt.
- Coronation ending: fireworks, scripted finisher camera/IK. main.js:217-330, 936-990. Adapt.
- Mode unlock flow (flag reveals a bonus mode button). main.js:993. Ready.
- Versioned save with migrate and fill-defaults. storage.js 2k. Ready.
- Touch stick + orbit + pinch, gamepad rumble, last-device hint switching. main.js:530-665. Ready.
- Loading robustness: fail screen, soft shader compile, context-lost handler. main.js:34-98. Ready.
- Particles 6k and no-asset WebAudio synth 6k. Ready.
- PWA manifest + service worker 1.4k; devcards tool. Reference.

## Voxel house (serene-keller)
- Voxel floor modeller (Python), 5 cm voxels, texture helpers (wood, checker, grid, lattice). tools/build.py 56k. Adapt.
- WebGL2 voxel viewer: layers to 3D grid, lit mesh, walkable/clear/stair-height checks. src/viewer.html:35-165. Adapt.
- Phone controls: left thumb walk, right thumb look. Ready.
- Whole thing one 294k packed file: model for no-asset light load. Reference.

## Sailing and islands (itsforfun quirky-babbage, index.html 1MB)
- Island table (name, centre, radius, theme). :221-246. Ready.
- Per-theme terrain and props (ridge+valley, sand bars+tide pools). ~536-700. Adapt.
- Boat state + wind, dash-ram, tail-wind ribbon. 3570, 885-891. Adapt.
- Docking: dockFor, landSpot (fans out to dry footing), land/launch cutscene. 936-970, 269. Ready.
- Boat/foot mode switch with boat-ok check. ~1681-1694. Adapt.
- Sail skins (cosmetic). 1198-1203. Ready.
- moveRound corner slip, tile collision, unstick. 270-276, 960. Ready.
- Story arrow (guidance to next goal) with spec. 4211-4277. Adapt.
- Quest table (giver, title, kind, done-check). ~1158. Reference.
- Tutor steps: move you to a spot, teach one mechanic. 1085-1098. Adapt.
- Interiors, areas, dungeons renderers. 3686-5057. Reference.
- Save slots. 985, 1266. Adapt.
- Touch joystick, gamepad map, key-hint swap. 1270-1299. Ready.
- Auto render quality, WebAudio sfx table. 150, 164-178. Adapt.

## Play-bot (itsforfun tests/)
- Rule-based playbook: ordered {name, why, when(state), act} rules, rule counter, stuck-rule report. tests/bots/playbook.js 8k. Ready.
- Bot driver with run limit and goal. tests/bots/play.js 13k. Adapt.
- Harness and specs (boat, phone, saves, fuzz, story-end). Reference.
- Asset catalog and character viewers. Reference.

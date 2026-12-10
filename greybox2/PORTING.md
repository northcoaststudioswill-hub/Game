# Porting greybox v22 into greybox 2

Everything from greybox v22 comes across, rebuilt to the layers and walls in ARCHITECTURE.md. The v22 source is in
`../greybox/src/` (and frozen in `../greybox-classic/`). Each row is one old file and where it goes; a file can split.

Status: **done** (ported, with tests) · **next** · **to do**

How a file is ported: its code is carried across nearly line for line, and every place it named another part of the
engine becomes a hook or a `gb.` call, so nothing behaves differently by accident. The build's name checks list
anything that still points at code that is not there yet.

| v22 file | Lines | Goes to | Status |
|---|---|---|---|
| 00-head.js | 16 | runtime/prelude.js (T, $, clamp, lerp, damp, smooth) | done |
| 01-tuning.js | 83 | runtime/boot.js (game file, events) + each module's own `me.settings` | done (settings move with each module) |
| 02-renderer.js | 30 | core/render | done |
| 03-level.js | 272 | core/level (box, ramp, floor, water, pits, movers) + content/yard (the training yard) | done (the yard is a content pack of things: `modules.yard`) |
| 05-level-collision.js | 8 | core/level (topAt, groundAt) | done |
| 07-input.js | 324 | core/input (actions for 4 players) + core/tune (settings panel) | done; each module binds its own keys as it is ported |
| 29-camera.js | 55 | core/camera (focus providers) | done |
| 31-moving-platforms.js | 25 | core/level (mover, shuttle paths in the game file) | done |
| 32-controls-panel.js | 163 | core/input (Controls sheet made from the bindings) | done |
| 34-loop.js | 280 | runtime/boot.js (phases) + each module's own phase code | done (loop); the old per-frame order moves with each module |
| 08-sound.js | 241 | core/sound | done |
| 33-batch.js | 190 | core/batch (instancing, merging, quality); the city drops from 490 draw calls to 143 | done |
| 15-joint-labels.js | 20 | kits/posemode (Joint names, J) | done |
| 06-skeleton.js | 123 | body/rig (any body type, a skeleton per character) | done |
| 09-player.js | 767 | body/character (the character type), body/motion/10-move (movement for every character), body/hero (player one) | done; zips, poles and bars wait for kits/blocks to place them |
| 11-pose.js | 902 | body/motion/20-pose (animation for every character); the rider's pose goes to content/mount | done |
| 10-reactions.js | 201 | body/motion/40-reactions (threats register themselves through a hook) | done |
| 12-ragdoll.js | 177 | body/motion/30-ragdoll (now any character can go limp, player two included) | done |
| 22-weight.js | 147 | kits/physics (bodies bump by weight for every character; seesaw and wrecking ball placeable) | done |
| 24-combat.js | 127 | kits/combat (lock-on, dodge, lunge, breakfall; every player) | done |
| 14-partial-shifts.js | 242 | kits/shifts (cat legs, glide wings, gecko grip, tail; any character) | done |
| 13-motion-trail.js | 70 | kits/trail (whoever player one plays) | done |
| 20-shapeshifting.js, 26-transform.js | 309 | kits/forms (into any species and back, with the morph; items wait in a pile) | done |
| 21-shiba-tail.js | 419 | kits/tail (any Shiba player, in form or by design) | done |
| 24-powers.js | 493 | kits/powers (snare, launch, root wall, vine, and each form's command; content can be snared) | done |
| 24-stretch.js | 377 | kits/stretch (for designs with stretchy limbs: `moves.stretch`) | done |
| 27-pose-mode.js | 127 | kits/posemode (poses saved into the game file) | done |
| 30-play-as.js | 23 | kits/playas (any character, through the character type) | done |
| 33-two-player.js | 109 | kits/players (up to 4, each a character from the cast; join with Menu) | done |
| 33-items.js | 961 | kits/items (every character carries its own; hit targets are a hook) | done |
| 33-interiors.js | 259 | kits/interiors (ported by tools/port_interiors.py; `interior` things and presets) | done |
| 33-kit-blocks.js | 92 | kits/blocks (poles, bars, ladders, ziplines, trampolines); kits/streets (building, fire escape, car, tree, lamp: things and kit calls); kits/walkers (people on any level); kit.spawnCritter, kit.securityTech, area triggers with code | done |
| 33-level-kit.js | 198 | kits/levelkit (doors, keys, switches, lifts, breakables, rivers, boats) | done |
| 33-save-missions.js | 237 | kits/missions (save slots, checkpoints, missions, dialogue and triggers from the game file) | done |
| 28-goals.js | 143 | kits/goals (`ring` and `flag` things; the yard has v22's set) | done |
| 25-crew.js | 215 | kits/crew (crew are full characters with scout and tech brains) | done |
| 33-import.js | 196 | kits/importer (a `world` thing in the game file; booting imports as their own game) | done |
| 33-assets.js | 209 | kits/assets (models over any character, one per form; swapPiece; View) | done |
| 18-props.js | 301 | kits/props (crates, balls, pins and dominoes; any character carries, throws, kicks; trampolines went to kits/blocks) | done |
| 04-city.js | 320 | content/city/10-build (ported by tools/port_city.py) | done |
| 23-city-life.js | 378 | content/city/20-life (lights, traffic, pedestrians; anyone can be hit or knock people over) | done |
| 25-security.js | 245 | kits/crew (drones, nets, the jammer and the taser) | done |
| 16-mount.js | 488 | content/mount (any creature can be ridden, by any player; `mount` things) | done |
| 17-dog.js | 464 | content/dog (a companion on any species: follows, fetches, tricks, petting; `dog` things) | done |
| 19-creatures.js, creatures.js | 938 | body/creatures (the six species as characters; their AI as cast brains) | done |
| tests (95) | | tests/specs, rewritten against the new kit as each part lands; v22's parkour, climbing and swimming tests run unchanged | 108, + build checks |
| new_game.py, import_game.js, templates | | the same tools, writing game files | done (import_game.js tested on v22's two test games) |
| tests/bot.js | 141 | tests/bot.js (plays v22's world on a virtual controller, with greybox 2's scenes added) | done |
| sheet.html, sheet.js | 306 | sheet.html (rig sheets from the engine itself, now with the human) | done |
| examples/*.glb, tests/fixtures | | examples/test-person.glb, test-crate.glb; tests/fixtures (the importer's test games) | done |

## New in greybox 2 (not in v22)

- **The character builder** (Character button, or B): shape the hero or a cast design live (body preset, height,
  build, shoulders, hips, head, arms, spine, posture, joints, colours, how it moves) and save it into the game file.
- **The cast**: character designs in the game file, placed as things with a brain (idle, wander, patrol, follow, or
  your own with kit.brain).
- **Any number of characters** with the hero's full movement and animation, each with its own body.
- **Interacting** (kits/interact): anything offers an action to whoever is near ("E  Sit on the bench"); every
  character can use it, players and brains alike.
- **Ropes** (kits/ropes): verlet ropes that sway and settle; catch one with a jump, pump the swing, climb, slide,
  let go and fly. The rope below her hands trails free.
- **Sitting** (kits/seats): benches, chairs and stools, and the edge of any drop (legs over the side, swinging).
- **Gripping big crates** to push and pull them with both hands (kits/props).
- **Every character** can carry, throw, kick, be bumped, flung by the seesaw and hit by the wrecking ball.
- **Moves per design**: speed, jump, climbing, strength and which moves a design has, set in the builder.
- **Feet on the ground** (foot IK on steps and ledges), **look and reach**, **hands-first landings**, rolling
  out of drops by steering, ragdoll arms that catch the fall.
- **Climbing everywhere**: rough walls, climb-any-wall designs, round corners, up and over thin walls.
- **Creatures in the builder**: any design can be a Shiba, rat, ocelot, spider, eagle or snake, at any size.
- **Imports are game file things**: an imported world is a `world` thing, so it saves, loads and edits like the rest
  of the level, and `import_game.js` writes it straight into the new game's file.
- **Content packs as data**: the training yard is a list of ordinary things, so an app can copy it into a game file
  and edit it piece by piece (`kit.yardThings()`).
- **Any creature can be ridden or be a companion**, by any player: a `mount` or `dog` thing names its species (a
  Shiba at size 4 is a pony; a rat can follow you round). Cars hit anyone, and anyone at a sprint knocks people over.
- **Tools to build with, in the game** (made for a phone first):
  - **Edit** (F2): pick things by tapping, move them in grid steps on the stick, raise, turn, size, change their kind,
    copy, delete, undo; add any thing type at the cursor. Save file, Copy, or Keep on device (`?boot=draft` opens it).
  - **Brains** (in Edit): a picked character's brain, patrol route and wander area, drawn on the ground.
  - **Story** (F3): missions, steps, goals, dialogue and triggers from menus.
  - **Scenes** (F4): cutscenes from camera shots, lines and character moves; triggers start them.
  - **Replay**: record a run (F6), race its ghost (F7), watch it back with the world held (F8).
  - **share_to_arcade.py**: a game packaged the way the North Coast Arcade keeps games, with a cover and its entry.

## The last gaps (closed)

A check of every kit call v22 gave games, and of behaviour that had come across thinner, found these; all are done:
models over skeletons; city pieces and walkers on any level; kit.unlock / kit.lock / kit.abilities and kit.onUpdate;
the ocelot's call, emotes, dash and the dog riding along; the dog's eight tricks, lying down, play bow and shaking
off; every four-legged creature's v22 poses; the crew opening doors, pulling levers, disarming and dropping what they
hold; the eagle carrying people. Renamed, not missing: interior presets (kit.interiorPreset), two players (the players
kit), the crew list (kit.crewMembers), water (the pool thing), Tune values (kit.settings), clearing an import (remove
its world thing).

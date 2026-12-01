# Starhaven 3D: polish list

Gathered from play notes (December 2026). In order: what bothers most first.

## 0. Run-breakers (in progress)
- Play the whole game start to finish in one run, through every real hand-off (tests/fullgame.js), and fix what breaks.
- Done, waiting on that run: hand-offs kept in the save (no more being sent back), a watchdog for stuck scenes,
  recovery when the phone drops the picture, no music flood after a pause, the Stair's walks can't hang.

## 1. Wren's movement
- **No drunken sway.** Hips and shoulders rock too much at a walk and run; calm the side-to-side and the lean.
- **Starting and stopping.** First steps and stops look awkward (overshoot, stumble); make them clean.

## 2. Wren's hair
- It catches on everything: running and turning, with the bow, in fights and rolls, even standing and talking.
- The cause is the anti-clipping: the braid is pushed by her shoulders, collar, coat and back, and those pushes fight.
- **Compromise:** fewer, softer collisions (one smooth body shape instead of many), a stiffer braid that keeps to a
  cone behind her head and swings within it, and a little clipping allowed where it can't be seen, rather than hair
  that snags and spins.

## 3. The bow
- All of it looks bad: the draw, holding the aim, the release, walking while aiming.
- **Reference photos would help** (archers at full draw from behind and the side; a game whose bow you like).

## 4. Hits that land
- Hit-pause and camera shake on impact (bigger on finishers and full-draw arrows).
- Impact effects: slash trails, sparks, dust where blows land.
- Combo flow: cuts chain smoothly with a strong last hit; cancelling into a roll feels good.

## 5. Camera
- Exploring: distance, height and drift while walking about.
- Tight spaces: indoors, rooftops, the wall.

## 6. Enemies ("we need to make them better")
- Look and variety: wolves, ash creatures, glasslings, the Hound, each distinct and good to look at.
- Smarter behaviour: circling, taking turns, flanking, instead of standing or rushing.

## 7. Combat animations
- Dagger cuts: the wind-up, the slash, the follow-through.
- Rolls and dodges: the roll, cartwheel and aerial, and coming out of them.
- Getting hit: flinches, knockdowns, getting back up.

## 8. Exploring
- Invisible walls: fewer places that block her for no visible reason; edges that look like edges.
- Climbing and jumping: ledges, stairs and gaps that feel good to cross.
- Interactions: talking, picking up, doors and painting, smooth and obvious.

## 9. Story scenes
- More cinematic, less text: show more and say less, with better shots and framing in story moments.

## 10. Between parts
- Chapter cards: proper chapter and part title cards with art, not plain text pages.
- Loading feedback: show progress while a place builds, so it never looks frozen.

## Not now
- Sound effects (not a priority).
- Phone and controller layout, performance, settings (fine for now).
- The other characters' bodies (quick fixes only).

# Skytide

A 3D action platformer for the browser. The ocean fell upward and now hangs overhead as the sky. You are Tolly, a small kid under a brass bell far too big for them. Throw your clapper, fly to it, ring, and ring the sea back down.

Everything you see is modelled, shaded and animated in code (Three.js). No engine and no build step for development.

## Play

```
node tools/serve.mjs        # http://localhost:8080
```

or open `skytide.html`, the whole game in one offline file.

| | Keyboard and mouse | Gamepad | Touch |
|---|---|---|---|
| Run | WASD or arrows | Left stick | Left thumb |
| Jump, again in the air | Space | A | Up arrow |
| Throw your clapper | J or left mouse | X, RB or RT | Clapper button |
| Drop bell-first, slide on the ground | K, right mouse or Shift | B, Y, LB or LT | Down arrow |
| Look | Mouse, or Q and E | Right stick | Right thumb |

## Places

Coral Mesas, Wreck Graveyard, Lantern Deep, Kelp Cathedral, The Grand Hermit, and The Peal, an endless climb that opens after the credits.

**High Tide**, a second half: four of the five places once more with the sea in them. Every bell you ring lifts the sea; when you stop, it falls. You sail in your bell, throw and fly from it, old ships rise, and at the top the two seas meet. It opens from the main menu, from the card after a ride home, and straight after the credits.

## The test version

`skytide-test.html` is the same game with a list of 62 points to start from (View on an Xbox pad, Tab, or the Jump button). Build it with `node tools/build-single.mjs --jump`. It keeps a save of its own.

## Not tested

No person, no real Xbox pad, no real phone and no graphics card has played this version yet, and nobody has listened to it; everything was checked with programs, simulated hands and pictures. Known and open: the Cathedral on foot is still hard for a beginner, the camera can whirl when Tolly stands close to the Hermit in the fight, and it can hop for a single picture when he runs past a thin post. The list for a next round is `team/LATER.md`. The complete check is `node tools/gate.mjs`.

## Folders

- `game/` the game. `game/src/main.js` boots it; `ARCHITECTURE.md` explains the parts.
- `diary/index.html` the build diary, generated from `team/log.jsonl`, the team's real messages.
- `team/` charter, message bus, sprint sheets and the diary generator.
- `tools/` the development server, test bots and release scripts. The bots need Playwright, the release scripts need esbuild.

Sound effects and the Coral Mesas track were made with ElevenLabs; everything else is composed in code. See `game/assets/audio/CREDITS.md`.

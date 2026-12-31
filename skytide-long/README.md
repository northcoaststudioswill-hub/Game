# Skytide

A 3D action platformer for the browser. The ocean fell upward and now hangs overhead as the sky. You are Tolly, a small kid under a brass bell far too big for them. Throw your clapper, fly to it, ring, and ring the sea back down.

Everything you see is modelled, shaded and animated in code (Three.js). There is no engine, and developing needs no build step.

## Play

`skytide.html` is the whole game in one offline file: open it in a browser. Or run the source:

```
node tools/serve.mjs        # http://localhost:8080
```

| | Xbox pad | Keyboard and mouse | Touch |
|---|---|---|---|
| Run | Left stick | WASD or arrows | Left thumb |
| Jump, again in the air | A | Space | Jump button |
| Throw your clapper | X, RB or RT | J, F, Enter or left click | Throw button |
| Drop bell-first, slide on the ground | B, Y, LB or LT | K, C, Shift or right click | Drop button |
| Look | Right stick | Mouse, or Q and E | Drag on the right side |
| Pause | Menu | Esc or P | Pause button |

## What is in it

Coral Mesas, Wreck Graveyard, Lantern Deep, Kelp Cathedral and the Grand Hermit. After every great bell, a ride home on the falling sea. After the credits The Peal, an endless climb.

**High Tide:** four of the places once more, with the sea in them. Every ring lifts the sea; when you stop, it falls. A place opens for it as soon as its great bell has rung.

Three saves on one machine, five assists, keys and buttons you can change.

## The parcel

`node tools/release.mjs <folder with game/ and tools/>` packs `release/skytide-1.0.zip`: the game, readable pages about it (how to play, what is in it, what was tested and what was not, changelog, credits and licences), texts and pictures for a store page, the test version, the music and the source. The words for it lie in `release-parts/`.

## The test version

`skytide-test.html` is the same game with a list of points to start from (View on an Xbox pad, Tab, or the button at the top right). `node tools/build-single.mjs --jump` builds it. It keeps a save of its own.

## Folders

- `game/` the game. `game/src/main.js` starts it, and `ARCHITECTURE.md` explains the parts.
- `tools/` the development server, the programs that play and check the game, the scripts that build it. `node tools/gate.mjs` is the full check. It needs Node 22.15 or newer, Playwright for the half that runs in a browser, and esbuild for building.
- `release-parts/` texts, pictures and music for the parcel.
- `team/` how it was made: the message board, the plans, the lists.
- `diary/index.html` the build diary, made from the board's real messages.

## What nobody has tested

Version 1.0 was checked by programs that press the buttons, by counting and by looking at pictures. When it was packed, no person had played it, no real pad, phone or graphics card had run it, and nobody had listened to it. What was checked, and what is known and left as it is, stands in `release-parts/docs/TESTED-AND-NOT-TESTED.md`.

## Not ours

Three.js and three-mesh-bvh (MIT), the letters Bagel Fat One and Gabarito (SIL Open Font License), and 26 sound effects and the music of the Coral Mesas, made with ElevenLabs. Everything else is composed and drawn in code. See `game/assets/audio/CREDITS.md` and `release-parts/docs/CREDITS-AND-LICENCES.md`.

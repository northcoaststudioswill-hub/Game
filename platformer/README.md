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
| Throw your clapper | J or left mouse | see Settings, Controls | Clapper button |
| Drop bell-first, slide on the ground | K, right mouse or Shift | see Settings, Controls | Down arrow |
| Look | Mouse, or Q and E | Right stick | Right thumb |

## Places

Coral Mesas, Wreck Graveyard, Lantern Deep, Kelp Cathedral, The Grand Hermit, and The Peal, an endless climb that opens after the credits.

## Folders

- `game/` the game. `game/src/main.js` boots it; `ARCHITECTURE.md` explains the parts.
- `diary/index.html` the build diary, generated from `team/log.jsonl`, the team's real messages.
- `team/` charter, message bus, sprint sheets and the diary generator.
- `tools/` the development server, test bots and release scripts. The bots need Playwright, the release scripts need esbuild.

Sound effects and the Coral Mesas track were made with ElevenLabs; everything else is composed in code. See `game/assets/audio/CREDITS.md`.

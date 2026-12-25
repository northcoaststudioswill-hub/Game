# China Shop

A 3D action platformer for the browser. You are a bull. An old woman shares her tea with you every morning from one chipped cup, until the bailiffs take it and it ends up on the top floor of the grandest department store in the city. Charge up through five floors and smash everything. Then carry the cup back out through the ruin you made, without breaking it.

Everything you see and hear is made in code (Three.js, computed sound). No engine and no build step for development.

## Play

Open `china-shop.html`, the whole game in one offline file, or run it from source:

```
node tools/serve.mjs        # http://localhost:8080
```

| | Keyboard and mouse | Gamepad | Touch |
|---|---|---|---|
| Walk | WASD or arrows | Left stick | Left thumb |
| Charge | Hold J, Shift or left mouse | X, RB or RT | Push the stick past its rim |
| Butt, or kick back with the cup | Tap the charge button | Tap X | See Settings, Controls |
| Leap | Space | A | Leap button |
| Plant and drift, stomp in the air | K or right mouse | B, Y, LB or LT | Plant button |

A shutter opens when the floor's centrepiece is broken and its bill has been paid in breakages. After the ending, the Closing Down Sale opens: three minutes, one floor, everything must go.

## Folders

- `game/` the game. `game/src/main.js` boots it; `ARCHITECTURE.md` explains the parts.
- `diary/index.html` the build diary, generated from `team/log.jsonl`, the team's real messages.
- `team/` charter, briefs, message bus and the diary generator.
- `tools/` development server, test bots and release scripts. The bots need Playwright, the release scripts need esbuild.

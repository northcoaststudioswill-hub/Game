# The Hill

A 3D game for the browser. You are a hill that runs under the ground of an empty, dry country. Whatever stands on you, rides. Whoever rides long enough, stays. And where you lie down for the night, you stay too, as real land.

You begin as a bump under one sleeping cow. By evening there are cows, carts and families on your back. Then you choose a place and lie down: the night passes in seconds, the snow melts, a flood comes down the old dry beds, meets you, and by morning there is a lake, green ground, and houses on the hill that you were. You wake beside it as the next small bump.

Everything you see and hear is made in code (Three.js, computed sound). No engine and no build step for development.

## Play

Build the whole game into one offline file, or run it from source:

```
node tools/build-single.mjs              # the-hill.html, one file, opens from the disk (needs esbuild)
node tools/serve.mjs                      # http://localhost:8080
```

| | Keyboard | Xbox controller | Touch |
|---|---|---|---|
| Run: the stick says where the load goes | WASD or arrows | Left stick or D-pad | Left thumb |
| Rise: steep and fast, everything flies apart | Space or J | A, RB or RT | Rise button |
| Sink: a hollow, everything rolls together, people climb on | E, K or left Shift | B, X, LB or LT | Sink button |
| Lie down for the night | Hold rise and sink, below 15 km/h | Hold A and B | Hold both buttons |
| Wake an old hill of yours | The same, standing on its middle | The same | The same |
| Turn the view | Z and X | Right stick | |
| Pause, new country | Esc or P, then hold R | Menu, then hold Y | Round button |

How you lie down decides what you become. Still: a hill. With the stick pushed: a long ridge across the valley, which holds the largest lake. Late in the evening with sink alone: a hollow, a pond. Lie in an old dry bed, that is where the water comes.

The game saves every morning, in the browser.

## The rules of the country

- **Land.** One height field of 7 km, snow in the north, sea in the south. Your nights are written into it.
- **Water.** Knows only downhill. Every night it runs to the sea and is lost, because nobody ever held it.
- **Green.** Spreads from cell to cell where the ground is damp, and dies slowly where it is dry.
- **People.** Walk to where water and gentle ground are, build, wear roads, sow wheat, and want things: to the water, to the market, to a wedding, away from a flood. They wave. The flag in the colour of their bubble shows where they want to go.

Nobody places a lake, a road or a village by hand. The far goal, which the game does not tell you in words: one river that reaches the sea by day.

## Folders

- `game/` the game. `game/src/main.js` boots it: `hill/` the rolling, `world/` land, water, nights, green and people, `eye/` ground, light and camera, `hands/` input, `sound/`, `ui/`.
- `team/` the brief, the plan (`WORLD.md`), the message bus and the diary generator.
- `diary/index.html` the build diary, generated from `team/log.jsonl`, the team's real messages.
- `tools/` server, film and test scripts. The scripts that open the game need Playwright, the single file needs esbuild.

The simulations in `hill/sim.js`, `world/land.js`, `world/water.js`, `world/green-sim.js` and `world/folk-sim.js` do not need Three.js and run in Node.

## Not tested, and not proven

- **No person has played it yet.** Every hand was a script, sometimes a clumsy one on purpose. That it is fun for an hour is a hope.
- **No real phone, no real controller, no real graphics card.** Touch was tested with simulated fingers in both orientations, the controller with a simulated Xbox pad, the picture in software rendering. The game lowers its resolution when frames get long; that has never met a slow device.
- **Nobody has heard the sound.** It was measured, it does not clip, and that is all we know.
- Twelve nights in a row ran without an error. After that nobody has looked.
- Sixty to ninety families are the most the country holds, depending on the quality setting. Later nights bring larger houses, not more of them.
- **Known fault:** a house on the hill you became is only certain after the first night. In a simulation of twelve nights it was there after 7 of 24; people build in the older villages instead. A repair is written and not in this version.
- After closing and opening the page, a lake may stand a few centimetres higher or lower than before. Roads are not saved, they are worn again between the same towns.

# Salt

A 3D action platformer for the browser. A white salt plain under a low red sun. You skate out to look for your sister, and the blade on your heel cuts a red line wherever you go. Cross your own line and the ground inside it comes loose: with you on it, it rises; without you, it drops, and takes what stands there with it. Something follows your line.

Everything you see and hear is made in code (Three.js, computed sound). No engine and no build step for development.

## Play

Open `salt.html`, the whole game in one offline file, or run it from source:

```
node tools/serve.mjs        # http://localhost:8080
```

| | Keyboard and mouse | Xbox controller | Touch |
|---|---|---|---|
| Skate | WASD or arrows | Left stick | Left thumb |
| Jump | Space | A | Jump button |
| Lift the blade, no cut | Shift, J, K or a mouse button | B, X, Y or a shoulder button | Lift button |
| Look | Mouse, or Q and E | Right stick | Right thumb |

By day the line cuts, by night it leads: who gets to the end finds out what that means. Lift the blade there, with somebody at your hand.

There is no attack button. The curve you skate is the attack, and the jump. An Xbox controller works everywhere, menus included, and it shakes; a phone works held either way, and has its own sound for a small speaker.

Listen to your line: it climbs as you turn, and it wants to be closed.

## Folders

- `game/` the game. `game/src/main.js` boots it; `ARCHITECTURE.md` explains the parts (and gives away the ending).
- `diary/index.html` the build diary, generated from `team/log.jsonl`, the team's real messages.
- `team/` charter, brief, message bus, diary generator, and `PARKED-hold-my-hand.md`, the runner-up concept.
- `tools/` development server, test bots and release scripts. The bots need Playwright, the release scripts need esbuild.

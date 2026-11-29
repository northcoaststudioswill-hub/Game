# The Quiet Between

Third-person action RPG. Story canon: [`LORE-BIBLE.md`](LORE-BIBLE.md) (v2.1, copied from Will's claude.ai doc; the doc is the master).

## Prototype: Chapter One, "A Loud Knock"

`prototype/` is a playable browser slice (Three.js, no build step). Open `prototype/index.html` through any static server, e.g. `python3 -m http.server` inside `prototype/`.

What it covers, all from Chapter 1 of the bible:
- Tender, a Cordon Commander in a boarding suit, helmet on, with Sergeant Ledger and Trooper Quill.
- Ore hold one: first fight; crates are loose mass you can kick into people.
- The manual pressure door: slam it on a hijacker.
- Ore hold two: Quill dies. Gunners telegraph a red line; dodge through it.
- Engine hall: the engine trick. Cut the burn (zero g, they float, her mag boots hold), then light it (3 g, they slam down). It spends the Patient Ox's stopping fuel.
- The bridge: Derya Karaca, the flyby past Meridian, a Listening dish destroyed, "what's happening under Lowmarket?", and the hook.
- She counts after every fight (the COUNT in the corner).

Controls: phone has a left stick and STRIKE / SHOVE / DODGE / USE; drag the right side to look. Keyboard: WASD, drag mouse to look, J strike (tap again to chain jab, cross, knee), K shove, Space dodge, E use.

Debug: `?auto` skips the title. `window.QB` exposes state for scripted playtests.

Draft dialogue is in `game.js` (search `say(`); every line is a placeholder for Will to rewrite.

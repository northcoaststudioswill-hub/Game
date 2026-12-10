# New game (built on the greybox kit)

Made with `python3 new_game.py <name>` from the greybox kit. Open `index.html` in a browser to play.

- `greybox.config.js` – which kit modules this game uses (all off to start), its title, and starting tuning.
- `game.js` – this game's own level pieces and logic, using `window.greybox.kit` (the list is at the top of the file).
- `greybox.js`, `creatures.js`, `vendor/` – a copy of the kit at the version this game was made from. To pick up a
  newer kit, copy those files again from the kit folder (or run `new_game.py` into a fresh folder and move
  `game.js` and `greybox.config.js` across).
- `models/` – put your `.glb` art here and list it under `assets` in `greybox.config.js` (characters ride the skeletons
  by bone names; props, furniture and buildings swap in place). Models only load when the folder is served:
  `python3 -m http.server` here, then open http://localhost:8000. `examples/` has a test character and a crate.
  Press 0 to flip between model, skeleton and both.
- `sounds/` – your own audio files; list them under `sounds` in `greybox.config.js` by sound name (e.g. `'step:grass'`).
  Anything not listed uses the kit's built-in synthesised sound.

Controls are the kit's: WASD / left stick / left thumb to move, Space / A / JUMP, Shift / RT / SPRINT, C / B / CROUCH,
H or View for the full list. Switching a module on in the config brings its controls and buttons back.

# New game (built on the greybox kit)

Made with `python3 new_game.py <name>` from the greybox kit. Open `index.html` in a browser to play.

- `greybox.config.js` – which kit modules this game uses (all off to start), its title, and starting tuning.
- `game.js` – this game's own level pieces and logic, using `window.greybox.kit` (the list is at the top of the file).
- `greybox.js`, `creatures.js`, `vendor/` – a copy of the kit at the version this game was made from. To pick up a
  newer kit, copy those files again from the kit folder (or run `new_game.py` into a fresh folder and move
  `game.js` and `greybox.config.js` across).

Controls are the kit's: WASD / left stick / left thumb to move, Space / A / JUMP, Shift / RT / SPRINT, C / B / CROUCH,
H or View for the full list. Switching a module on in the config brings its controls and buttons back.

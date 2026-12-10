# New game (built on greybox 2)

Made with `python3 new_game.py <name>` from greybox 2. Open `index.html` in a browser to play.

- `game.greybox.js` – the game file: title, hero, cast (character designs), level pieces, settings. Plain data. The
  character builder (Character button, or B) shapes the hero and the cast and saves into it; "Game file" in the
  builder shows the whole file to paste back here.
- `game.js` – this game's own code, run after the game file is built (the kit's calls are listed at its top).
- `greybox.js`, `vendor/` – a copy of the engine at the version this game was made from. The game file records its
  format, so copying a newer `greybox.js` in later upgrades the game instead of breaking it.
- `models/`, `sounds/` – your own art and audio, for when those kits are ported.

Controls: WASD / left stick / left thumb to move, Space / A / JUMP, Shift / RT / SPRINT, C / B / CROUCH, Q / RB / ROLL,
H or View for the full list.

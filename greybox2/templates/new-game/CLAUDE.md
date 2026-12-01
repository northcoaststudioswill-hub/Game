# A Greybox 2 game: map for Claude

This folder is one game built on Greybox 2, with its own copy of the engine (`greybox.js`, `vendor/`). The engine's
source, tests and tools live in the Greybox 2 folder (`Game/greybox2/` in the owner's repo). Its CLAUDE.md explains
how the engine is built.

- **KITS.md** lists every engine module: what it does, what it reads from the game file, the things it adds, and
  its `greybox.kit` calls. Read it instead of `greybox.js`.
- **game.greybox.js** is the game: title, hero, cast, modules, settings, things, missions, triggers, quests,
  economy, menus, side panel and looks. Change this first.
- **game.js** is code for what data can't say. It runs after the game file is built, with `window.greybox.kit`.
- Open `index.html` to play. To check it, load it in Playwright, step it with `greybox.test.step(n)`, and take
  screenshots, at iPhone size too.
- Engine changes belong in Greybox 2, so every game gets them. Copy a newer `greybox.js` in to upgrade this game.

## Publishing as a Claude artifact

Do not hand-edit the page for an artifact. Run `python3 ship.py .` in the game folder: it writes `artifact.html`, one
file with the engine, three.js, the game file, game.js and small sound/model files all inline, in the shape an
artifact publishes as it is. It also checks game.js and the game file for what an artifact does not allow (alert,
confirm, prompt, window.open, download links, scripts or files from other sites, unguarded localStorage ...) and says
what to write instead; fix those in game.js, not in the artifact. Then publish `artifact.html` with the Artifact tool
and `capabilities: {"downloads": true}` (Save file, Report a problem and Get the HTML use it). Saving files in game
code: `greybox.kit` games call `greybox.gb.ui.saveFile(name, text, type)`, which works in an artifact and outside one.

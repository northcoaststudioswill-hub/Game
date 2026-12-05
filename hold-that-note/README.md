# Hold That Note!

A single-file Three.js game show set in the Pocket Lantern / Mistake Bay world. Play solo, or two players in split screen as Will and Zeke. It works with keyboard and mouse, an Xbox pad or touch.

- `index.html`: the whole game, build 12.08. Open it in a browser.
- `STORY.md` and `LINES.md`: the story bible, and every line in the game tagged canon or written for this game.
- `HANDOFF.md`: how the game is built, the rules for working on it, a code map, what changed in each build, and known issues.
- `ROADMAP.md` and `PLAYTEST.md`: what's planned next, and what to watch for in playtests.
- `tests/`: headless Playwright checks. `bash tests/run-all.sh` runs the suite of 23, and the `*look.js` files are lookbook screenshot tools. The scripts expect the game at `/home/user/pipehollow/`, so change that path to run them from here.

This folder is a copy of the build that is live as the public artifact (version 1796412409-5c6d). The lore elsewhere in this repo is the source the game draws from.

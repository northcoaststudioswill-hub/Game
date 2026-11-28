# Notes for Claude sessions in this repository

## Second Chance (`second-chance/`)

- Second Chance is its own game. Its source is `second-chance/src/`; `second-chance/index.html` is built by
  `python3 second-chance/build.py` and is committed.
- **Every pushed version is also published.** A new version goes to this branch, to the game's own Claude link,
  and to the North Coast Arcade, in the same piece of work, without being asked again. The steps are in
  `second-chance/RELEASE.md`; `second-chance/tools/arcade.py` stages the arcade update.
- Do not write artifact links into this repository: it is public, and the links are shared by link.

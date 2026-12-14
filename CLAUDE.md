# Notes for Claude sessions in this repository

## Second Chance (`second-chance/`)

- Second Chance is its own game. Its source is `second-chance/src/`; `second-chance/index.html` is built by
  `python3 second-chance/build.py` and is committed.
- **Build and push; publish only when asked.** The owner's working mode is decision cards (AskUserQuestion), then
  build, test, document, commit and push to this branch. Publishing to Claude links (the game's own link, the trailer,
  and pages like the atlas) waits until the owner says to make it an artifact: until then the build stays local (the
  branch, and files in the session's scratchpad sent to the owner to look at). This keeps the daily publish limit for
  the times it is wanted. When the owner asks, follow `second-chance/RELEASE.md`.
- **The North Coast Arcade is no longer used** (the owner's decision, Dec 2026). Do not publish to it or stage
  updates for it.
- Do not write artifact links into this repository: it is public, and the links are shared by link.

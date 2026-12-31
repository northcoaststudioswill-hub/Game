# Instructions for AI agents working in this repo

This is the North Coast Studios games repo. Start with [`README.md`](README.md): it lists every game, which
branch it lives on and which folder holds it. Then read the README inside the game you are working on.

## Ask first. Stay in scope.

**Do what was asked, in the game that was named. If you are about to do something that was not asked, stop and ask
the owner what they want first.** In particular:

- **Do not make connections that were not asked for.** Do not link one game to another, add one game's characters,
  places, items or lore to a different game, or "tie in" a theme across the studio's universe. This has gone wrong
  before: lanterns started turning up in everything. If a theme, motif or character belongs to another game, leave it
  out unless the owner asks for it.
- **Do not add features, systems, story, art direction or renames that were not requested.** A good idea you had is
  something to suggest in a sentence, not something to build.
- **Do not change a different game, or the shared engines** (Greybox, the Sprouts TV renderer, the character
  library), unless the task is about them. If a fix seems to need that, ask.
- **If the request is ambiguous, ask one short question** instead of guessing, especially about names, tone,
  genre, rankings and what counts as "finished".
- **Do not rewrite or delete existing work to make something fit.** Older folders are kept on purpose.

When in doubt about whether something is relevant: it is probably not. Ask.

## How this repo is organised

- `main` is the old Pocket Lantern console and the Sprouts TV releases. Newer games each live on **their own
  branch**; the README has the branch and folder for each one.
- Work on the branch you were given. Do not push to `main` or to another game's branch without permission.
- Each game builds to a single HTML file where it can. If the game has a `build.py`, run it after editing `src/` and
  commit the built file next to the source.
- Write a short, plain commit message saying what changed. These messages become the "What's new" notes that
  friends see in Lighthouse, so write them for a player, not just for the code.
- Keep the game's own `README.md` up to date (what it is, controls, status).

## Keep it honest

- Say what you tested and what you did not. Do not claim something works if it was not run.
- Known bugs go in the game's README or `OPEN-ITEMS.md`; do not hide them.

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

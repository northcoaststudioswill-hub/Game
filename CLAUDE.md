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

## Second Chance Next (`second-chance-next/`, branch `claude/second-chance-next`)

- The next-generation version of Second Chance, begun as a copy. Work here only; never change the finished game in
  `second-chance/` on its own branch, and never change another game.
- The owner has not seen the end of the story. Commits, notes, pictures and design pages must not give it away.
- Same cast, city and mystery; everything else may change. Computer and controller first, phones still playable.
- Original work only: no copied characters, levels, art, music or names from other games. Assets are made here or are
  clearly free to use, with the source written down.
- Do not write artifact links into this repository: it is public, and the links are shared by link.
- The tone the owner cares most about is that of Harlan Coben's Myron Bolitar novels: wisecracks with heart, family and
  loyal friends, a dangerous friend whose help costs something, old secrets, page-turning ends to every chapter, a last
  twist that is personal. Take the spirit and the craft, never those books' characters, names, plots or lines. Beyond
  that, the owner wants the studio to be creative.
- The owner does not want choices run past them here ("I want to see what you guys do. I trust you."). On this game,
  decide, build, test, write it down and show the result, instead of the decision cards used on the finished game.
  That trust covers this folder and branch only: still no changes to the finished game, other games or `main`.
- The writing already carries that inspiration. Build on the voice that is there; do not flatten it.
- Story secrets and the studio's full notes are packed in `second-chance-next/design/sealed.txt` (its second line says
  how to open it). DIRECTION.md inside it is the decision everything is built to. Do not unpack it into the repository.

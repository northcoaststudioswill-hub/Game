# Backup: Mistake Bay before the gameplay systems expansion

Taken 2026-11-28, at commit `4135dfbed6ea5f9452e95a37b000344a243d3e7b` on branch `claude/live-sitcom-game-a4qpkn`.

- `index.html` here is the built, playable game exactly as it was.
- `src/` is the source it was built from.

## To roll back

Either check out the old tree:

    git checkout 4135dfbed6ea5f9452e95a37b000344a243d3e7b -- sitcom/src sitcom/build.py sitcom/test && cd sitcom && python3 build.py

or copy this folder back:

    cp -r backup/2026-11-28-pre-gameplay/src/. src/ && python3 build.py

Saved seasons are compatible both ways: the new systems only add fields to the save.

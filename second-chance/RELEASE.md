# Releasing Second Chance

Every new version is built, tested, committed and pushed to this branch (step 1). The rest of this file, putting it
on the game's own Claude link, is done only when the owner says to make it an artifact. Until then the build stays
local. This is a standing rule from the owner, so the daily artifact publish limit is spent only when a publish is
wanted.

**The North Coast Arcade is no longer used** (the owner's decision, Dec 2026, from v1.0.1 on). The game is not put
there any more, and the trailer no longer links to it.

Links to the artifacts are left out of this file on purpose: this repository is public and they are shared by link.
Find them with the Artifact tool's `list` action (scope `mine`): **Second Chance**.

## 1. Build, test, commit, push

1. Raise `V` in `src/core.js`, add the version to `CHANGELOG.md`, and bring `README.md` up to date.
2. `python3 second-chance/build.py` and run the tests in `tests/` (the README lists them). Do not rebuild while a
   test batch is still running: the tests read `index.html`.
3. Commit as `Second Chance vX.Y: what changed, in plain words` and push to the development branch.
   Write the subject for a reader: it is the game's history.

## 2. The game's own link

    python3 second-chance/build.py --fragment <scratch>/second-chance.html

Publish that file to the existing **Second Chance** artifact (the same URL, never a new one).

## Recorded voices

When `voices/` holds recordings (see voices/README.md), they go up beside the game page on the game's link, as files
`voices/manifest.json` and `voices/<file>` (publish with `root` the second-chance folder and those paths in
`files`).
With no recordings there is nothing to publish: `manifest.json` with an empty list is the same as no file.

## The trailer page

The game also has a trailer page: the story in a few lines, three stills from each night, and a play button. Its
source is `trailer/page.html`, with `{{PLAY_URL}}` in place of the game's link, because this
repository is public. When the nights or their stills change, rebuild and republish it to its own link:

    python3 second-chance/trailer/build.py --play <game link> --out <scratch>/trailer

then publish `<scratch>/trailer/second-chance-trailer.html` with `root: <scratch>/trailer` and every
`shots/*.jpg` in `files`. The stills are read from `playtest/`; change the list in `page.html`.

## 3. Say what happened

Tell the owner the version, the build's hash (`sha256sum second-chance/index.html`), and anything that did not go
through.

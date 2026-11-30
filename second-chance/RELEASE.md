# Releasing Second Chance

Every new version is built, tested, committed and pushed to this branch (step 1). The rest of this file, putting it
on the game's own Claude link and in the North Coast Arcade, is done only when the owner says to make it an
artifact. Until then the build stays local. This is a standing rule from the owner, so the daily artifact publish
limit is spent only when a publish is wanted. When they do ask, do steps 2 to 4 together, so both places hold the
same build.

Links to the artifacts are left out of this file on purpose: this repository is public and both are shared by link.
Find them with the Artifact tool's `list` action (scope `mine`): **Second Chance** and **North Coast Arcade**.

## 1. Build, test, commit, push

1. Raise `V` in `src/core.js`, add the version to `CHANGELOG.md`, and bring `README.md` up to date.
2. `python3 second-chance/build.py` and run the tests in `tests/` (the README lists them). Do not rebuild while a
   test batch is still running: the tests read `index.html`.
3. Commit as `Second Chance vX.Y: what changed, in plain words` and push to the development branch.
   The arcade shows the last nine of these commit subjects as the game's history, so write them for a reader.

## 2. The game's own link

    python3 second-chance/build.py --fragment <scratch>/second-chance.html

Publish that file to the existing **Second Chance** artifact (the same URL, never a new one).

## 3. The arcade

The arcade holds every game as plain files, with two records of what it holds. Only three of its files change:
the game, `hub/built.js` and `hub/published.json`. Everything else stays byte for byte as the arcade has it, so
work from the arcade's own copies and never from a checkout of the arcade's repository, which can be older than
the link.

1. Read the **North Coast Arcade** artifact (Artifact `read`, its URL, no `path`). A publish is refused without it.
2. Read its page and records into a scratch folder:
   `paths: ["index.html", "hub/built.js", "hub/published.json"]`, `out_dir: <scratch>/arcade-live`.
3. Stage the update:

       python3 second-chance/tools/arcade.py --live <scratch>/arcade-live --out <scratch>/arcade-out

   It stops if the game is not built from the committed source, if the arcade's records are in a shape it does
   not know, or if the arcade already holds this build. It prints the two publish calls and the hashes to check.
4. Publish to the arcade's URL twice, in order, both with `file_path: <scratch>/arcade-out/page.html` and
   `root: <scratch>/arcade-out`, and without `icon`, `description` or `capabilities` so the arcade keeps its own:
   1. `files: {"games/second-chance/index.html": "games/second-chance/index.html"}`
   2. `files: {"hub/built.js": "hub/built.js", "hub/published.json": "hub/published.json"}`

   The records go last, so a half-finished update still leaves a playable game.
5. Check it. Read back `games/second-chance/index.html` and `index.html` and list the arcade's files: the game's
   hash must be the one the script printed, the page's hash must be unchanged, and the file count must be the same
   as before.

If the arcade was republished by someone else between steps 1 and 4, the publish is refused: start again from
step 1 with the newer copies. If a step fails, stop and say which one; the arcade keeps the build it had.

There is a second arcade link on another account. It cannot be published from a session on this account. Its own
**update games** button pulls Second Chance from this branch, so pushing here is what makes the new version
available to it.

## Recorded voices

When `voices/` holds recordings (see voices/README.md), they go up beside the game page in both places: on the game's
link as files `voices/manifest.json` and `voices/<file>` (publish with `root` the second-chance folder and those paths
in `files`), and in the arcade as `games/second-chance/voices/manifest.json` and `games/second-chance/voices/<file>`.
With no recordings there is nothing to publish: `manifest.json` with an empty list is the same as no file.

## The trailer page

The game also has a trailer page: the story in a few lines, three stills from each night, and a play button. Its
source is `trailer/page.html`, with `{{PLAY_URL}}` and `{{ARCADE_URL}}` in place of the links, because this
repository is public. When the nights or their stills change, rebuild and republish it to its own link:

    python3 second-chance/trailer/build.py --play <game link> --arcade <arcade link> --out <scratch>/trailer

then publish `<scratch>/trailer/second-chance-trailer.html` with `root: <scratch>/trailer` and every
`shots/*.jpg` in `files`. The stills are read from `playtest/`; change the list in `page.html`.

## 4. Say what happened

Tell the owner the version, that the three places hold the same build (the script prints its hash), and anything
that did not go through.

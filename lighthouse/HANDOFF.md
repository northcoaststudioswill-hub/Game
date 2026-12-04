# Lighthouse handoff (2026-12-04, version 64)

Lighthouse is North Coast Studios' game console for friends. It is one multi-file claude.ai artifact that hosts the newest build of every game.

- **Live:** https://claude.ai/artifact/TDniSnTZTTbjNQRCDrCFYX (version 64, "anyone with the link").
- **Source of truth is the live artifact.** Build your working copy with the Artifact tool: `list` with scope `files` (about 350 files), then `read` the paths you need.
- **Games** come from the newest branch of each game in six repos under northcoaststudioswill-hub: Game, itsforfun, kira, north-coast-kit-, oz, renderit. Where each one lives: `BIBLE.md`, Roster.
- **Read `BIBLE.md` before changing anything.** Its rules are the owner's.
- **Work on Lighthouse only.** Don't update a game's own separate artifact unless the owner asks.

## State
- Library: 27 ranked games and 16 prototypes, plus guides, links and the Collections.
- v62 added FIVE HOLE (#3), Hold That Note! (#10, 33%) and 7 prototypes: HOLLOWKIN, The Last Hundred Days, Wildborough, REBOUND, The Last Broadcast, Paperform 3D and The Unwritten.
- v63 updated Erin and the Hidden Kingdom. v64 added Dec 4 patch notes for 20 games.
- Every branch with commits on 2026-12-04 was checked. All games match their branch heads.

## Update a game
1. Fetch its branch and find the built file (`BIBLE.md`, Roster).
2. If the game has a build step, rebuild from source and `cmp` the result against the committed build. Use the committed build if they match, or if your rebuild is missing pieces.
3. Smoke-test in headless Chromium with swiftshader (`tools/smoke.js`). Look for page errors and 404s.
4. Publish only the changed paths to the Lighthouse URL. Leave `capabilities` out so they carry forward.
5. Regenerate `updates.js` (`tools/updates.py`) and add a plain-words patch note to `notes.js`.

## Add a game
Add it to:
- `friends.js`: the `games` map and `coverData`
- `content.js`: the write-up
- `shots.js`: screenshots
- `lineup.js`
- the db doc `config/lineup`: `rank`, `on` and `pct`

For a prototype, set `prototype: true` and put it at the end of the rank.

## Open
- The % done for FIVE HOLE and the 7 new prototypes are guesses. The owner can change them in Lineup.
- Ratings and play counts save only for the owner and for editors invited by email. Public-link visitors' ratings stay in their browser.
- Share links (`#g-<id>`) are untested inside claude.ai.
- The Last Broadcast is missing one optional texture set upstream (`ts-mascot-clover-v1`). It falls back to painted colours.
- A few older games (Oz, Kira, Lantern League and others) have never had a patch note.

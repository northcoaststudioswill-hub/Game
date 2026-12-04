# GOT NEXT · handoff (v0.63)

For the next agent (or person) picking this up. Read this first, then `docs/BUGS.md` (the changelog, newest first),
`docs/PLAYTEST.md` (what the owner is testing) and `docs/DESIGN.md` / `docs/STATUS.md` (older, broader background).

## Working agreement with the owner

- **Branch:** `claude/got-next-online-multiplayer-56ic7v` in `northcoaststudioswill-hub/Game`, folder `gotnext/`.
- **Commit locally; push only when the owner says so** ("local saves only push when we're ready"). If a stop hook
  asks you to push, decline and cite this rule.
- **Ask decisions as multiple-choice cards** (the AskUserQuestion tool), with a recommended option first.
- **Standalone artifact:** https://claude.ai/artifact/H8vdgvqM2cZtZ3LXhFQ4a6. Update it after a push when the owner
  agrees. Steps:
  1. Run `python3 build.py --public`.
  2. Take `site/index.html` and strip the doctype, `<html>` and `<head>` tags.
  3. Replace `<body…>` with `<script>document.body.dataset.state = "title";</script>`.
  4. Publish it to that URL.

  A "downloads capability" warning always shows when publishing. It is old and known.
- **Do NOT republish the arcade artifact** (XDSKCj4ppXmMLvVL4RVzys). The owner asked to stop.
- Each version: bump `VERSION` in `src/data.js`, add a section to the top of `docs/BUGS.md`, write a
  `tests/<name><ver>.mjs`, build, run the regressions, and commit.

## Build and run

- `python3 build.py` inlines `src/*.js` into `src/shell.html` via `/*@include x.js*/` and writes `index.html` (the
  full build, with the Dev Room) and `lab.html`.
- `python3 build.py --public` writes `site/index.html` (the hosted build).
- **Include order matters** (one global scope, no modules). It is listed in `src/shell.html`.
  - New files go in by hand.
  - Files read each other's globals, so guard any cross-file call with `typeof fn === 'function'`. The code does this everywhere.
- Open `index.html` in a browser to play.

## Tests

- Playwright with headless Chromium. Run one with `node tests/<name>.mjs`; it reads `../index.html` by default.
- How the harness works:
  - It stubs `requestAnimationFrame`, so `window.__tick(n)` advances n frames and `window.__step(dt)` steps the sim.
  - `window.__pit` exposes internals. Use `__pit.ev('expr')` for anything not on it, e.g. `__pit.ev('uiPhone')('kicks')`.
  - Copy a new test's header from lines 1–10 of `tests/ave.mjs` (drop line 2). Add an `eq(label, a, b)` helper, because `ok()` takes (label, cond, shown).
- Gotchas:
  - Sponsor offers pop up on the Block and cover screenshots. Mark them seen with `S.sponSeen[id] = 1` for every
    `SPONSORS` entry, or click NOT NOW.
  - CSS animations need `p.waitForTimeout(...)` before you measure positions.
  - The full suite (151 files) is very slow in this container. Don't run it all at once; run the relevant
    regressions instead.
- Core regressions: `smoke`, `ave`, `home`, `room`, `defense`, `finish46`, `phone53`, `kicks56`, `world57`, `home58`, `vip60`, `rep61`, `street62`, `opp63`.
- Known flaky or old failures (not regressions): `cast`, `packs`, `padhome`, `pers`, `accept`, and the "next pay" check.

## Map of the code (the parts touched most recently)

| File | What it is |
|---|---|
| `data.js` | VERSION, attributes, moves (`MOVE`), chat lines (`CHAT`), ranks, tiers |
| `core.js` | the save `S` (`save()`), defaults |
| `ball.js` | the match: `startMatch`, the shot (`releaseShot`), finishes, moves (`startMove`, ankle check), passing (`doPass`), AI (`aiThink`), off-ball and on-ball defense positioning, `gamePoint`, `endMatch` |
| `defense.js` | `defStance` (press / sag / contain / dead) and `defApply` |
| `footwork.js` | pivots, pump fakes (`fakeResolve`), the AI's fakes (`footAI`) |
| `vip.js` | Sharpie's book: per-shot data in `S.vip` (`g` = games, `p` = back lot), the shot chart, `uiVip` |
| `vip2.js` | 0.60 and 0.63: extra book data (`S.vip.x`), labels (`vipArch`), the **scouting report** the AI plays off (`vipScoutFor` / `vipScout`, effects `vipStance`, `vipContest`, `vipMoveRead`, `vipOffGap`, `vipFakeMul`, `vipGamePoint`), export (`vipExport`), the read on opponents and the regulars record (`oppRead`, `S.vip.opp`) |
| `book.js` | `bookSide()`: defenders sit on your drive hand |
| `hub.js` | the Block (the hub world), `worldStep` |
| `world.js` | 0.57+: the Block reacting (drop line, event nights, your tag, squad, poster, street talk, kick talk, room sky by clock) |
| `home.js`, `home2.js` | the crib (yard) and your room: items via `hitem(...)`, build mode, `homeUse` (E on an item) |
| `kicks.js` | sneaker collecting: drops, raffles, resale, wear |
| `phone.js`, `squad.js`, `events.js` | phone, squad, weekly Block events |
| `ui.js` | `openPanel`, `Btn`, `uiDialog`, `toast` |
| `main.js` | `launchGame` / `finishGame`, `window.__pit` |

## Where things stand

- 0.60 made the AI read your book.
- 0.61–0.62 put your rep into the world.
- 0.63 lets you scout opponents back.
- The owner is playtesting v0.62/0.63 now. They will paste their exported book (Sharpie's book → SCOUTED → COPY IT); it is one JSON line.

## Good next steps

1. **Tune off the owner's book.** The scouting thresholds are at the top of `vipScoutFor()` (`vip2.js`): 25 threes at
   38% / 28%, 10 step-backs at 40%, a 45% go-to move, a 10-point catch-and-shoot gap, 40% fake bites, 8 clutch shots at
   50%. Effect sizes:
   - +0.08 contest on a scouted step-back
   - −0.06 ankle chance on the go-to move
   - an off-ball gap cap of 1.1 for spot-up shooters
   - fakes ×1.8 against a jumper
   - the best perimeter defender switches onto a closer at game point
2. **Act on playtest feedback.** Fix bugs first, and log each one in `docs/BUGS.md`.
3. **Ideas the owner liked:**
   - more Block and crib detail: weather on the Block, squad visits to the crib, more home pieces
   - a gameplay-feel pass on shooting, dribbling and defense
4. Opponent tags (`oppTag`) use fixed rating cut-offs, so low courts often read "no clear weapon". A relative version
   (each man's best rating against his team) would make the read useful earlier.

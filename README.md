# North Coast Studios: games

Browser games, mostly 3D, mostly one file each, built one session at a time. This repo started as **Pocket Lantern**
(a pocket console with seven cartridges). It is now the main home for most of the studio's games, plus the engines
and tools they share.

*Working in this repo with an AI agent? Read [`CLAUDE.md`](CLAUDE.md) first.*

*Last updated: 3 Dec 2026. Progress numbers are the studio's own "how finished" scores, the same ones shown in Lighthouse.*

---

## 1. Where to play

| What | Link |
|---|---|
| **Lighthouse**, the friends' game console. Every green-lit game, ranked, with pages, screenshots and dev logs. Phone, keyboard or controller. | https://claude.ai/artifact/TDniSnTZTTbjNQRCDrCFYX |
| **The Quiet Between** (opens on its own page because of its size) | https://claude.ai/artifact/FBwwwwgeEREdkAHg75Q6Yr |
| The studio's original arcade (dev tools included, not for friends) | https://claude.ai/artifact/XDSKCj4ppXmMLvVL4RVzys |

Lighthouse is a published page, not part of this repo. It is rebuilt from the newest branch of each game below.

**Running any game from the repo:** open the game's built `index.html` (or the file named in its folder's README) in a
browser. Almost every game is a single self-contained HTML file with nothing to install. Where a game has a `build.py`,
run `python3 build.py` after editing `src/` to rebuild the HTML.

---

## 2. How the work is split

There are **six repos**. Each game is built on **its own branch**, so branches are the real "folders" of the studio.
Branch names are auto-generated (`claude/some-words`), so use the tables below to find a game.

| Repo | What lives there |
|---|---|
| **Game** (this repo) | Pocket Lantern and the Sprouts world on `main`; most 3D games and the Greybox engine, each on its own branch |
| **itsforfun** | Front Office on `main`; strategy, sports and mystery games and KUDOS, each on its own branch |
| **renderit** | Foger Walk (branch) and an older rendering experiment |
| **oz** | Oz (branch) |
| **kira** | KIRA: Ghost Frequency (branch) |
| **north-coast-kit-** | The character library: 70 characters with profiles, skeletons and poses (branch `claude/master-library`) |

**Rules of thumb**
- `main` on **Game** = the Pocket Lantern console and the Sprouts TV releases. Everything newer is on a game branch.
- A game's **newest branch** is its current version. Older folders are frozen versions kept on purpose.
- Each game folder has its own `README.md`; start there. Known bugs and open questions are in `OPEN-ITEMS.md`,
  `KNOWN-ISSUES.md` and `LATEST.md` on `main`.

---

## 3. The games

Ranked as in Lighthouse (the studio's "play this first" order). Branch = the branch to check out; Folder = where the game is on it.

### Repo: Game

| # | Game | % | Genre | Branch | Folder |
|---|---|---|---|---|---|
| 1 | **GOT NEXT** | 30 | Basketball, online multiplayer, hub | `claude/got-next-online-multiplayer-56ic7v` | `gotnext/` |
| 3 | **Guttercrown** | 80 | Action and fighting, hub world | `claude/wonderful-euler-4hchee` | `syndicate/` |
| 5 | **Second Chance** | 86 | Noir mystery | `claude/beautiful-heisenberg-98swtn` | `second-chance/` |
| 6 | **Starhaven 3D** | 64 | Story adventure | `claude/cool-davinci-c0m3nl` | `starhaven/three/` |
| 7 | **Grok Fable Astra** | 67 | Action-adventure platformer with a story | `claude/sweet-bohr-htcdk5` | `grok-fable-astra/` |
| 8 | **Outdoor Cat** | 65 | Extraction / level-up (Sprouts universe) | `claude/extraction-shooter-pve-game-pxyjj8` | `outdoorcat/` |
| 10 | **See One, Send One** (formerly Hearthside) | 30 | Cozy couch co-op, 2-player split screen | `claude/eager-carson-qio0kk` | `hearthside/` |
| 12 | **Drawerbound** | 75 | 3D party board game, 1 to 4 players | `claude/magical-clarke-nulh3l` | `drawer/` (also a how-to-play guide) |
| 13 | **Sprouts TV 2** | 100 | Sprouts, finished (v1.0) | `claude/gifted-pascal-7d963q` | `sprouts-tv2/` |
| 15 | **Rootdeep 64** | 85 | Roguelite (Sprouts universe) | `claude/rootdeep-n64-remake-3pel06` | `rootdeep64/` |
| 16 | **Sootborn** | 50 | Story game | `sootborn` | `sootborn/` |
| 17 | **GODMODE.EXE** | 80 | Strategy / sim | `claude/gallant-mccarthy-trwcbc` (+ `claude/godmode-exe-handoff-syoiau`) | `godmode/` |
| 18 | **Mistake Bay** | 95 | Live sitcom party game | `claude/live-sitcom-game-a4qpkn` | `sitcom/` |
| 19 | **New Horizon** | 9 | Story, a sinking ship | `claude/hopeful-ritchie-nnk6b4` | `new-horizon/` |
| 20 | **The Quiet Between** | 13 | Story, hub (own page) | `claude/bold-shannon-wjw7h3` | `quiet-between/` (`prototype/` is the playable build) |
| 27 | **DREAMSTATE** | 10 | Dream simulator (walking) | `claude/dreamstate-dream-simulator-8s09c4` | `games/dreamstate/` |
| 28 | **DREAMLOOP** | 10 | Dream simulator (pure WebGL) | same branch | `games/dreamloop/` |
| 31 | **Pocket Lantern** | 75 | The original seven-cartridge console | `main` | `alt/` |

### Repo: itsforfun

| # | Game | % | Genre | Branch | Folder |
|---|---|---|---|---|---|
| 2 | **ON TWO** | 33 | Football, hub | `claude/quirky-lamport-64ydka` | `index.html` + `src/` (`python3 build.py`) |
| 4 | **Lantern League** | 79 | Party and racing | `claude/new-session-2knnjo` | `index.html` |
| 9 | **Erin and the Hidden Kingdom** | 40 | Action RPG / adventure | `claude/quirky-babbage-yfr1j5` | `index.html`, `asset/` |
| 11 | **KUDOS** (formerly Last Thread) | 39 | Greek-myth arena action, couch co-op | `claude/last-thread-repo-3j1gk4` | `web/lastwick/` |
| 14 | **Blind Spot** | 70 | City-building political sandbox | `claude/dreamy-hypatia-jtk5fa` | `index.html` + `src/` |
| 21 | **House Rules** | 35 | Couch co-op survival horror | `claude/saw-survival-horror-game-9t7eb2` | `house-rules/` |
| 22 | **North Coast Overdrive** | 35 | Kart racing | `claude/relaxed-clarke-xanvq0` | `overdrive/` |
| 23 | **Front Office** | 50 | NFL franchise sim | `main` (and `claude/amazing-johnson-y3y0qx`) | `web/`, `data/` (`npm start`) |
| 24 | **Teleoplex** | 95 | World / civilization sim | `claude/autonomous-civilization-game-v6yfy2` | `teleoplex/` |
| 29, 30 | **Night Shift** and **Reasonable Doubt** | 10, 5 | Two versions of one mystery game | `claude/reasonable-doubt-vertical-slice-vnpk5e` | `night-shift/`, `reasonable-doubt/` |

### Other repos

| # | Game | % | Repo | Branch |
|---|---|---|---|---|
| 25 | **Oz** | 80 | `oz` | `claude/stoic-keller-m667px` |
| 26 | **Foger Walk** | 30 | `renderit` | `claude/frog-vape-fractal-shaders-wsozcm` |
| concept | **KIRA: Ghost Frequency** | 15 | `kira` | `ghost-signal-v0.1` |

### Concepts, prototypes and inspo (in Lighthouse's Library, not on Home)
KIRA, Clankin in the Cloud (branch `claude/modest-ride-rgjg4r`), Witch (itsforfun `claude/modest-ritchie-1lfesz`),
Lil Bottie (Game `claude/sweet-bohr-htcdk5`, `lil-bottie/`), the original 2D Starhaven (inspo), and two small Louie mini-games.

---

## 4. Engines and shared pieces

| Piece | Where | What it is |
|---|---|---|
| **Greybox 2** | Game, branch `claude/character-skeleton-joints-wxvufu`, `greybox2/` | The skeleton-first 3D engine and character builder, up to 4 players per screen. Greybox v22 (`greybox/`) and `greybox-classic/` sit beside it. The DREAMSTATE game is built on it. |
| **Sprouts TV engine** | Game, `sprouts-tv2/src/sprouts3d.js` | The low-poly real-time 3D, fog and dithering renderer. See One, Send One reuses it. |
| **Character library** | `north-coast-kit-`, branch `claude/master-library` | 70 characters with profiles, skeletons and poses. |
| **three.js** | vendored per game | Most games carry their own copy so they open straight from disk. |

---

## 5. What's in progress

- **Newest and fastest-moving:** See One, Send One, KUDOS, Starhaven 3D, Drawerbound, Quiet Between, New Horizon, House Rules and Foger Walk are being updated daily.
- **Closest to done:** Sprouts TV 2 (complete), Mistake Bay, Teleoplex, Second Chance, Rootdeep 64.
- **Brand new and early:** House Rules, DREAMSTATE, DREAMLOOP and Foger Walk are first playable builds.
- **Known problems:** KUDOS can hitch and freeze; Starhaven 3D can lock up in a close-up cutscene after the first mission, and its hair and outfits need work; New Horizon can freeze. All are listed in Lighthouse on each game's page.
- **Frozen:** Pocket Lantern (the console) and the older Sprouts and Knockout versions. They are kept for history.

---

## 6. How a game gets to friends

1. Work happens on the game's own branch, one folder per game.
2. Each game builds to a single `index.html` (or a few files). Where a `build.py` exists, run it, then commit the built file next to the source.
3. Lighthouse is republished from each game's newest branch: it compares the live copy with the branch tip and only pushes games that changed.
4. Heavy games (GOT NEXT at 91 MB, Pocket Lantern at 15 MB) open in their own browser tab instead of inside Lighthouse.

**Tip for new games:** end each session with the built HTML committed, a short `README.md` (what it is, controls, status), and one line per change in the commit message. Lighthouse's "What's new" is generated from those commit messages.

---

## 7. Finding things quickly

- **A game's current code:** its branch, in the tables above.
- **Everything known to be broken or untested:** `OPEN-ITEMS.md` and `KNOWN-ISSUES.md` on `main` (Game).
- **What changed lately:** each game's commit log, or the "What's new" tab in Lighthouse.
- **The old Pocket Lantern README** (the seven-cartridge console): [`README-pocket-lantern.md`](README-pocket-lantern.md). Older still: `README-old-pre-v0.2.md`, `alt/README.md`, `LATEST.md`.

---

## 8. Keeping this page current

This README is updated by hand every so often. When a game is added, renamed, moves branch or changes a lot, update its row in section 3.

# Every prompt from the project owner, in order

Verbatim, with UTC timestamps, from the development session (2026-12-04). The first is the full
brief, kept in `BRIEF.md`. The session's context was compacted several times; these were
recovered from its full transcript. What each led to is noted in *italics* (from the commit
history and `DESIGN.md`), so a new agent can see how the owner steers.

| # | Time (UTC) | Prompt | What it led to |
|---|---|---|---|
| 1 | 2026-12-04 05:23 | *(the full brief: see `BRIEF.md`)* | *The vertical slice: terrain, kin, AI, structures, chorus, storyteller, colony view, save/load, input.* |
| 2 | 2026-12-04 05:23 | [Request interrupted by user] | *The owner interrupted the first run and re-sent the brief (next line).* |
| 3 | 2026-12-04 05:23 | *(the full brief: see `BRIEF.md`)* | *The vertical slice: terrain, kin, AI, structures, chorus, storyteller, colony view, save/load, input.* |
| 4 | 2026-12-04 06:17 | Artifact? | *Published the single-file build as a claude.ai artifact; republished after each update since.* |
| 5 | 2026-12-04 06:19 | Keep developing the game | *Sleeper arc endings (Answer / Silence) and two-finger pan in colony view.* |
| 6 | 2026-12-04 06:30 | Keep going | *colony initiative drives the Sleeper story; fixes for traps, gnawers and pacing.* |
| 7 | 2026-12-04 07:04 | Okay the cam FOV must be wider the menus and branding need a over haul and keep developing | *Wider camera, new brand and menus, sturdier colony initiative.* |
| 8 | 2026-12-04 07:27 | Keep developing and. Back up the camera more and make sure vertical works ona phone good too maybe it gets a even larger FOV slider | *Camera further back, upright-phone support, wider FOV range.* |
| 9 | 2026-12-04 07:52 | Keep going | *Save export in the artifact viewer, raid pacing, HUD type.* |
| 10 | 2026-12-04 07:56 | Keep going | *Colony grows its own brood and Maws, digs veins for materials.* |
| 11 | 2026-12-04 08:03 | Keep going | *Fix kin trapped beside full stores; rescue ramps; fairer fights.* |
| 12 | 2026-12-04 08:17 | Keep going. | *Keep the colony's own digs at floor level; pace marrow mining.* |
| 13 | 2026-12-04 08:22 | Keep going | *Gnawers spare badly hurt kin; document the new survival numbers.* |
| 14 | 2026-12-04 08:25 | Keep developing the game. UI and branding needs overhaul | *v0.8 interface and identity overhaul.* |
| 15 | 2026-12-04 08:35 | Keep going | *Colony view overhaul to match v0.8.* |
| 16 | 2026-12-04 08:40 | One more update to prep for playtest. Make sure Xbox controls and desktop experience is prioritized for playtest. | *Playtest prep: full controller support for menus and the colony view.* |
| 17 | 2026-12-04 09:36 | Keep building | *Colony view: declutter map labels; Kin cultivate grazed flora; flora spreads; trapped kin find a verified way home.* |
| 18 | 2026-12-04 14:11 | Keep going | *Colonies grow: thriving colonies build a brood, births paced by food; softer tremors.* |
| 19 | 2026-12-04 14:22 | Keep developing | *Heartmound swells on surplus lumen; harvest and hauling scale with colony size.* |
| 20 | 2026-12-04 14:31 | Keep going and update me on where we are vs scope of the prompt | *Status against the brief (now `DESIGN.md` §14); Resin Buttress: a grit sink that shores passages against tremors.* |
| 21 | 2026-12-04 14:56 | Keep developing the game | *Fix late-game die-offs: no hauling into dead ends, tremors spare lifelines, chorus reopens water.* |
| 22 | 2026-12-04 15:09 | Okay after this one more update with a handoff of another agent works on it make sure the original prompts are accessible | *Persistence tests for the late systems, rig scripts moved into the repo, this file, BRIEF.md, HANDOFF.md.* |
| 23 | 2026-12-04 | Can you make a sell play sheet for what this game is, in its current build vs what its scope and what it plans on becoming so I can share it with someone who k think wil like the idea and make it an artifact I can share | *Started a sell sheet; interrupted by the next prompt.* |
| 24 | 2026-12-04 | Search my whole repo for other sell sheets and play sheets | *Found the owner's earlier sell and play sheets across the repos and artifacts.* |
| 25 | 2026-12-04 | Yes use them as inspiration | *The HOLLOWKIN sell sheet (`docs/marketing/sell-sheet/`), published as its own artifact.* |
| 26 | 2026-12-08 | Explain what this game is what's playable what's next how it works and what you can do and where you want to improve. | *A plain-language overview in chat; no code change.* |
| 27 | 2026-12-14 | Patch the game and push artifact | *Famine fix (cultivation never ran on two-bite patches; walled-off flora skipped), wall push-out no longer shoves kin off ledges; test 12; republished.* |

## Standing preferences, as shown across these prompts and the session

- The owner plays on an **iPhone** and wants a **single-file HTML** build (`index.html`) they can open anywhere.
- For the playtest, **Xbox controller and desktop** come first; phone (portrait and landscape) must still work.
- Wide camera field of view, camera set well back; portrait phone play must feel good.
- Short prompts ("Keep going", "Keep developing") mean: pick the most valuable next step yourself, ship it, and report.
- Report results honestly as **rig-verified, awaiting your verdict**: say what was measured (headless or emulated) and what still needs a human.
- Republish the artifact after each update, so the owner can play the latest build.
- Do not touch `muse/` at the repository root (a separate project).

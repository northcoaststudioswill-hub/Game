# Working on THE SEEP (seep/)

New here? Read `seep/HANDOFF.md` first: build, every check, how the newer systems work, and what is open.

## Standing rule: two players get everything one player gets

Will's rule: any update to the game for one player must also be made for two players (and up to four). Nothing ships
that only player one can see, reach, use or hear. When adding or changing a feature, check it with a second player:

- **Seeing it.** HUD pieces must draw per view in split screen (`viewChrome`/`exploreHUDView(sv)` in 50_screens.js, `coopHUD` in 31_coop.js), not once at fixed screen positions. Screens drawn full-screen must also fit a half-width view (personal menus, 76_panes.js).
- **Reaching it.** Never read only `PA[LEAD]`, `NEAR` or `seatIn(0)` for something a player walks up to or presses. Loop over `seatBody(s)` for `s < coopN()`, use `NEARS[s]`, and `IN[SEATS[s].dev]`. Things, NPCs, doors and triggers already work for every player through `coopTake(s)`.
- **Pressing it.** Prompts any player could answer (skip, continue, result screens) accept any seat: `SEATS.some(q=>IN[q.dev].ap)`.
- **Showing the right buttons.** Anything drawn for one player (their menu, their talk, their fight turn, their half's hints) shows that player's own button glyphs: set `LASTDEV=SEATS[s].dev` while drawing and restore it after.
- **Owning it.** In fights, members belong to `seatFor(slot)`; in menus, each player's own controller drives their own menu.
- **Apart is allowed.** A player can be off on their own (`SOLO[s]`, 80_solo.js): their own talk, area or exploring beside a fight. Loops over seats skip `SOLO[s]`; anything that draws or steps a solo player runs inside `__solo.within(s,fn)`.
- **Test it.** `cd seep && python3 build.py && node tests/coop_parity.js` must print `ALL CO-OP CHECKS PASS`. Add a check there for each new feature that a player walks up to, opens or presses.

## Before shipping any change

- `cd seep && python3 build.py && node tests/integrity.js` must print `ALL INTEGRITY CHECKS PASS`.
- For anything that touches fights, `node tests/balance_sim.js will 4` shows win rate, rounds and per-hero numbers from auto-play.

## Other standing rules

- Develop on branch `claude/sprouts-rpg-game-dlopz7`; no pull request unless asked.
- Canon: Erin is Erin (dictation writes "Aaron"); David (the Oracle) deals in hours and clocks and calls people "meat"; the home base is never "camp" in-game; the original Rootdeep is closed; canon move names are never renamed. New lore goes in PLAYTEST.md under "Yours to keep or strike".
- Play it before claiming it; report results as rig-verified and awaiting Will's verdict.

# The Pocket Lantern universe: lore bible

Everything written about the Pocket Lantern universe so far, gathered in one place for continuity: who everyone is, what they say, where they live, what is canon and what was made up along the way.

Compiled 2026-12-06 from the Game repo (`northcoaststudioswill-hub/Game`).

## What's in here

| File | What it holds |
|---|---|
| `00-READ-FIRST.md` | This page: how the universe fits together, and the rules for adding to it. |
| `01-UNIVERSE-AND-TIMELINE.md` | The world, the cartridges in order, and when each one was built. |
| `02-ROSTER-BIBLE.md` | All 42 fighters and the bosses: tag, opposite, weapon, home, specials, super, look, every line they say, their ending. |
| `03-STAGE-ATLAS.md` | All 32 arenas, what they are, who lives there, and the notes from the stage code about where each detail comes from. |
| `04-MOVES.md` | Weapons, weapon classes and the shared move list. |
| `05-ENDINGS.md` | The 43 Arcade endings. |
| `06-SIDE-CAST-AND-TEXT-TABLES.md` | Brick's J lines, the heckles, HASBARA talking points, Marc the bookie, every Screwdriver Podcast episode, Gilded Kael's narration, finisher lines, crowd, party games, trials, hazards, and every fighter's 20 move names. |
| `07-CANON-LEDGER.md` | What is canon and what is ours, line by line. **Read this before changing anything.** |
| `08-KNOCKOUT-ROSTER.md` | North Coast Knockout's roster as shipped: specials, supers, finishers, win lines. |
| `09-DEV-LOG.md` | Every commit on the repo, oldest first, with its full message. |

Files 02 to 06 and 08 are generated straight from the game's data, so they match the game exactly. To rebuild them after a change, run `node lanternbay/lore/mklore.js <folder>`.

The full zip also has `sources/`: the original files these were taken from (the game code, Knockout and Sprouts, the v0.1 handoff, and the Muse side's design docs, timelines and command log).

## What is NOT in here

- **Rootdeep's own docs.** Will closed Rootdeep; its folder (`muse/rootdeep/`) was left out on purpose. Rootdeep still turns up where other games mention it (HYDRO JET, the Hearth, the Sproutwild timeline).
- **The Mistake Bay show bible** (`sitcom/docs/BIBLE.md`), **Guttercrown**, **Sootborn** and **Grok Fable Astra.** Those projects were never in this repo. What's here is only what the fighter and the other games quote from them. If the real files exist, they win over anything in this pack.
- **Pictures, music and the playable HTML files.** Only text is included. The games themselves are `lanternbay/index.html` (the fighter) and the HTML files in `muse/games/` and `v0.1/`.

## The rules for adding to the universe

These come from Will, the Muse handoff note and the README. They have been broken before, and he noticed every time.

1. **Canon names come from Will.** Knockout's move names (SELFIE FLASH, MAZEL TOV LASER, HASBARA, TOWEL WHIP, HYDRO JET and the rest) are never renamed. Ask him for a move list before inventing one.
2. **The fighting game came first.** Its characters and moves feed the other games. Things can feed back into it later.
3. **The Mistake Bay lines are the show's, word for word,** including the dirty ones. Nothing is sanitized: King Bibi, Ben Gvir, HASBARA and the IDF HASBARA DESK stay as written.
4. **Ben Gvir says only his two lines from Knockout's WAR CRIMINAL scene.** His moves are named only from words in those lines.
5. **"Aaron" is Erin.** Will's dictation writes "Aaron" when he says Erin. There is no Aaron.
6. **Marcus is a smart-ass hater of all.** "J-lighting" is his word. Erin and Marcus wear their original Sprouts models.
7. **Sprouts are not buddies** (Sproutwild). Sprouts work, haul and plant. Buddies fight.
8. **Earn it, never give it.** Unlocks come from deeds, not free grants.
9. **Mark what's new.** Anything not canon is written down as ours, so it can be struck. That's what `07-CANON-LEDGER.md` is for.
10. **Write it down for the next one.** Handoffs, timelines and changelogs, every version.

# Mistake Bay: Research Doc & Character Database

Snapshot of the [live doc](https://claude.ai/artifact/QeEuu5JEfAX3LBojsoJvsa), Dec 5, 2026. Edit the live doc, then refresh this file.

## Search log

Mistake Bay lives on unmerged branches, not on main: 535 mentions across 12 branches in three repos. The show itself is the Game repo branch `claude/live-sitcom-game-a4qpkn` (folder `sitcom/`, last commit Nov 29, 2026), with its own cast bible, systems doc and theme song.

| Repo | Branch | Folder | Mentions |
| --- | --- | --- | --- |
| Game | claude/live-sitcom-game-a4qpkn | sitcom/ (the show) | 311 |
| Game | claude/clever-newton-q1w6tj | lanternbay/ | 98 |
| Game | claude/sprouts-rpg-game-dlopz7 | seep/ | 48 |
| Game | claude/clever-cannon-txl7q3 | fivehole/ | 40 |
| Game | claude/vigilant-lovelace-ekqez0 | hold-that-note/ | 23 |
| north-coast-kit- | claude/beautiful-heisenberg-5c5l2k | gore/ (catalog) | 4 |
| Game | claude/clever-babbage-zm22ry | lighthouse/BIBLE.md | 2 |
| Game | claude/rootdeep64-hades-controls | rootdeep64/ | 2 |
| Game | main, exciting-rubin, gifted-pascal | README.md | 2 each |
| itsforfun | claude/saw-survival-horror-game-9t7eb2 | house-rules/ROADMAP.md | 1 |

The first two searches missed it because each clone held only two branches; GitHub has 54 in Game, 19 in itsforfun and 6 in north-coast-kit-. All 87 branches across the six repos were fetched and searched.

Main sources: `sitcom/README.md`, `sitcom/docs/BIBLE.md`, `sitcom/docs/SYSTEMS.md`, `sitcom/docs/DIRECTIVE.md`, `sitcom/docs/THEME_SONG.md`, `sitcom/arcade/README.md`, `sitcom/src/cast.js`.

## Show overview

Mistake Bay is a couch party game that generates a sitcom live. Nothing is pre-written: each episode is assembled from the cast's line pools, plot shapes with holes in them, the town's memory of earlier episodes and what the couch chooses. The model is South Park: a fixed ensemble dropped into endlessly different situations, returning to normal between episodes.

- **Premise.** When the Lantern cracked, every world fell into one zip code. Mistake Bay is the town they landed in: a lake, a Dome the Mayor raised "temporarily", a Data Center under the hill with a big red button, and a farm stand that feeds everyone.
- **Episode shape.** Cold open, title, act one, a choice, the fallout, a sideline interview, "meanwhile" (cut to a guest star), act two, a second choice, a network note (a twist), act three with the guest crashing in, a tag, credits with ratings.
- **The couch.** Players pick choices (25 seconds each), laugh or boo, and fire mid-scene actions: start a fight, somebody confesses, go dark, lose your shit, FaceTime somebody, Mort vs the Mayor, throw to the booth. In-world, the couch is The Watcher from GODMODE.EXE.
- **The live engine.** About 40,000 generated line forms and 1.6 million plot skeletons. Every line is one of twelve improv moves (accuse, deny, scheme, veto and so on) on one of 55 town topics. Accusations become rumors that stick for the season. An endless channel runs forever with no plot or credits.
- **Memory.** Seasons save in the browser: relationships, town flags, rumors, "previously on", and an archive of the last 40 episodes.
- **Optional layers.** Passive viewing, couch intervention, fictional-currency prediction markets, and network management (ratings, orders, cancellations). The show must run fully with every layer off.
- **Presentation.** Paper cut-out sets, a narrator reading stage directions, synthesized character voices, a Channel Six news card, TV-MA or bleeped TV-14, and a rap and dance-pop theme song (`docs/THEME_SONG.md`).
- **Where it plays.** Added by hand to the North Coast Arcade on Nov 28, 2026, tagline "A sitcom nobody wrote. The couch steers it." The arcade's source on itsforfun doesn't include it yet.

## Character database

Mistake Bay has twelve regulars, a ring of recurring characters, a three-person booth and 33 guest stars. Every one was renamed and redrawn from another North Coast game, keeping the voice and jokes but not the name or look. The "Came from" column is for reference only: Mistake Bay-only games use the show names, never the source characters.

### Regulars

| Character | Tagline (cast.js) | Who they are | Signature lines and bits | Came from |
| --- | --- | --- | --- | --- |
| Zeke | "The app guy. Ships it broken." | Developer written into his own show; engaged to June; always patching his game; runs the Mayor's campaign; defends Glenn, Mort and Brick | "Shipped it." "Works on my machine." PATCH NOTES; Department of Explaining; loves Beef and loses the thread | Will |
| June | "Grows it. Cooks it. Ends it." | Runs the farm stand; warm and dry; the town's unhired H.R.; chairs town meetings | "A slow day is still a good day." "Go water yourself." "Per my last email." JUNE HAS HAD ENOUGH crash-outs | Erin |
| Brick | "Drain Daddies. All gas, bro." | Plumber and bookie; hater of all; Zeke's best friend whatever they call each other; never-seen wife | "Bro" on every line. "I supervise." "See one, send one." Calls Zeke, Mort and Glenn "a J"; WHO'S THAT J? game show; business ventures; Brick's Lines | Marcus |
| Gary | "Drives the van. That is his whole part." | Brick's employee; does all the actual work; almost never speaks | GARY SAYS SOMETHING: one sentence a night ("I know what the J stands for.") | Derek |
| Beef | "Bulldog. Good boy. Bad news." | Zeke's bulldog | Short barks with the meaning in brackets; pate; BEEF'S DAY with subtitles | Louie |
| Lil Cache | "Robot. Rapper. Numba one clanka." | Robot rapper obsessed with the feed, data centers and the big red button; makes spawns | "Bzzt." "Oops in advance." "Please rate this response." "It is not stealing. It is training." SPAWN REPORT | Lil Bottie |
| Mayor Glenn | "Mayor. Again. And again." | Made-up small-town mayor who can never leave office; raised the Dome | "Temporarily." "Next question." "I always come back." Press conferences, THE TRIBUNAL hearing, weekly elections, feud with Mort | King Bibi |
| Trish | "Up since four. Fear her." | Zeke's mom; carries baby Saphhy; drives a white Yukon; at war with her unseen roommate Diane | "Don't make me turn this around." THE YUKON road rage; TRISH VERSUS DIANE | Mama |
| Vern | "Gas-N-Go. Unimpressed since forever." | Gas station clerk | "Two stars." "Would not recommend." "Air is free." VERN'S NIGHT SHIFT receipt reviews | Gas Guy |
| Volt | "Content. Wraps. Hoodies." | Streamer; never walks anywhere; four hundred unread | GOING LIVE: peaks at eleven viewers and gets banned | NEXX |
| Mort the Oracle | "Oracle of Time. Never once late." | Crass, gleeful seer of all time; calls people "meat"; sells soul contracts in the Cellar of Gold; grows time in his garden | "Still alive. How tedious." MORT'S WHEEL OF FORTUNE; THE OTHER TIMELINES; MORT TELLS IT; Haters' Hour with Brick | David, the Oracle of Time |
| Kael Brennick | (added in a later pass) | Town clerk living under the bought name "Edric Sorrel"; counts the Mayor's votes; narrates and counts everything | "I'm early. You're high." "Somebody has to fix the valves." THE CLERK'S OFFICE | Kael Brennick (Sootborn), same name |

Cut from the regulars: **Desmond** ("You gonna finish that?", from Corbin) and **Linda** the lake monster ("Divorced. Thriving.", from Bessie). Both still have entries in `cast.js`.

### Recurring and unseen

| Character | Who they are |
| --- | --- |
| Saphhy | Baby on Trish's hip, Zeke's niece; two moods, adorable or RAGE MODE |
| Sav | Real estate agent who makes music; the only normal person. A warm light comes down when someone is alone; he plays the next track of his seven-track tape. From Grok Fable Astra, name kept |
| Triston | Sniffs ("allergies"), holds a bag "for a friend", "937 quintillion aura"; sold Brick THE PILL course |
| Diane | Trish's roommate, never seen |
| Brick's wife | Never seen; every time Brick mouths off at her it lands on him |
| Saphhy's parents, Zeke's sister | Always at work, never seen |

### The booth and the feed

| Character | Role | Came from |
| --- | --- | --- |
| Hal, Nigel, Tess | Commentary booth; reads live numbers (bro count, swear jar, ratings) | Byron, Bobby, Pippa (Front Office) |
| Kyron Strains | *Stale & Unfit* podcast; questions every number anyone says | Byron Pains (Grok Fable Astra) |
| Bobby Ratchet | *The Ratchet Report*; audits a regular's bank statement on air | Bobby Screwdriver (Grok Fable Astra) |
| Big Keith | *K9K9 Podcast*; always live, always apologizing, gets cancelled | Big Eth (Grok Fable Astra) |
| Scapula | Looksmaxxing streamer who rates the town's faces | The Slop Center |

### Guest stars

Each guest has their own scene and crashes act three.

| Guest | Came from | Source game |
| --- | --- | --- |
| Hank / Piper / Big Merv | Ranger / Scout / Old Thornback | Sprouts |
| King Soggy | The Drowned King | Rootdeep |
| Officer Todd / Pappy | Dome Guard / The Elder | Sproutwild |
| Rhett / Madame Sum | Kael Brennick / High Auditor Celestine Aurel | Sootborn |
| Sir Reginald III / The Champ | Sir Dedrick III / Vexa, the Pale Queen | Guttercrown |
| Guy, Grunk, Page, Sparkl, The Feed, Tinfoil Ted, Jan, Chuck Chyron, Baron Hustle, Jawson, Future Snake | NPC, Grok, Fable, Astra, The Algorithm, Conspiracy Carl, Deb, Brad Headline, Lord Grindset, Chadwick Mog, Roko's Basilisk | Grok Fable Astra |
| The General | The General | Clankin' in the Cloud |
| Coach Lightning | Coach Dale Thunder | ON TWO |
| Old Timer / Tofu Tony / The Liberty Goose | Old Head / Soy Dog Sal / The Freedom Eagle | GOT NEXT, ON TWO |
| Cal | Dez Calloway | Second Chance |
| Aunt Hex / Digger Dan / The Countess | Sister Hespa / Old Crake / Countess Vespera | Mournhollow |
| Lord Brooding | Lord Caelum | Starhaven |
| Nova | Kira | KIRA: Ghost Signal |

## Appearances and crossovers

Mistake Bay characters appear in five games besides the show, and every one of them is a Pocket Lantern crossover. The sitcom is the only Mistake Bay-only project so far. The root README rates it 95% done and "closest to done".

| Game | Branch / folder | Genre and status | How Mistake Bay appears | Mistake Bay cast used |
| --- | --- | --- | --- | --- |
| Pocket Lantern vs Mistake Bay | clever-newton-q1w6tj / lanternbay | 3D weapon fighter, 42 fighters, 32 stages; first playable | One of two sides: 21 rival pairs, 10 Mistake Bay stages, lines copied from the show | All 12 regulars except Kael (as Edric Sorrel), plus Desmond, Hank, Big Merv, Officer Todd, Pappy, Saphhy, Bobby Ratchet, Kyron Strains, The Feed |
| The Seep | sprouts-rpg-game-dlopz7 / seep | Pocket Lantern party RPG; rig-verified | Story chapter: "the seep has leaked a television show" onto the beach; tier-5 fight, then playable | Zeke, June, Beef, Brick (enemies, then party members); Hal and Nigel; Mort mentioned |
| FIVE HOLE | clever-cannon-txl7q3 / fivehole | 3-on-3 arcade hockey, v0.32.0 | "Pocket Lantern vs Mistake Bay, on ice"; Mistake Bay is the orange side | Same roster as the fighter; Gas-N-Go Lot and The Dome rinks; town jobs for every regular |
| Hold That Note! | vigilant-lovelace-ekqez0 / hold-that-note | First-person wave shooter staged as a game show, build 12.08 | Two-player mode is Will vs Zeke; townsfolk split into Pocket Lantern, Mistake Bay and Astra teams | June, Zeke, Brick, Gary, Beef, Lil Cache, Glenn, Trish, Vern, Desmond, Volt, Kael, Mort; The Feed hosts |
| Rootdeep 64: The Oracle's Hours | rootdeep64-hades-controls / rootdeep64 | Roguelite; Mistake Bay in a bonus run | David the Oracle "borrowed some idiots from another show": cameo enemies with entry and exit lines | Zeke, June, Brick, Gary, Vern, Desmond, Volt, Hank, Officer Todd, Glenn, Trish, Pappy, Edric Sorrel, Mort |

It is also listed, with no characters, in the Lighthouse launcher bible, the GORE QA catalog (which flags about 47 ms of game code per frame as its top problem) and the House Rules roadmap, which uses it as the reference for "watch and nudge" play.

### Contradictions between games

- **Kael vs Edric Sorrel.** The fighter, FIVE HOLE and Rootdeep put Kael on the Pocket Lantern side and Edric Sorrel on Mistake Bay's. Hold That Note! puts "Kael" on Mistake Bay as the clerk, with Edric's lines.
- **Who raised the Dome.** Everywhere it is Mayor Glenn's, except Hold That Note!, which also gives "raised the Dome, temporarily" to King Bibi.
- **How the worlds meet.** The show says every world fell into one zip code when the Lantern cracked. The Seep has the seep leak the show in. Hold That Note! has Will and Zeke push updates at the same moment. The fighter and FIVE HOLE make it a feud between two sides.
- **Doubles or opposites.** The Seep calls the regulars Will, Erin, Louie and Marcus with new names; the fighter and FIVE HOLE treat them as separate rivals.
- **Trish's car and Saphhy.** The fighter's lines give Trish a Suburban, while the show says Yukon. Saphhy is a girl in the show but one Trish line says "I'm wearing him".
- **Small slips.** Brick's "you're such a Z" sits beside his J lines; Vern shares a greeting with Bobby Ratchet; Glenn's weapon is ribbon scissors in the fighter and a fork in Rootdeep.

## Exclusive game rules

These rules keep every new game inside Mistake Bay, with no Pocket Lantern crossover.

1. **Show names and looks only.** The cast is Zeke, June, Brick, Gary, Beef, Lil Cache, Mayor Glenn, Trish, Vern, Volt, Mort and Kael, plus the recurring characters, the booth and the feed. Never Will, Erin, Marcus, Derek, Louie, Lil Bottie, King Bibi, Mama or Gas Guy.
2. **Town places, not valley places.** Use the Dome, the Data Center and its big red button, June's farm stand, the lake, the Gas-N-Go, the Drain Daddies van, The Gutter, Mort's Cellar of Gold and garden, the Mayor's office, the H.O.A. tribunal and Channel Six. No Sunkeep, Great Lantern, sprouts or buddies.
3. **No Pocket Lantern guest stars.** Hank, Piper, Big Merv, King Soggy, Officer Todd and Pappy come from Sprouts, Rootdeep and Sproutwild, so they stay out.
4. **The show's own content rules carry over.** No real-person parodies, none of the Oracle's gold or homeland material, and nothing built on a slur or an ethnic or religious stereotype (BIBLE.md).
5. **Build on the show's bits.** Each game should come out of something the show already does: the J, Brick's ventures and book, the Dome, the Mayor's elections, Mort's contracts and wheel, the Yukon, Zeke's patches, the couch.

## Open questions

- [ ] The premise starts with the Lantern cracking. Keep that origin line in Mistake Bay-only games, or cut it?
- [ ] The clerk: "Edric Sorrel" (the fighter, FIVE HOLE, Rootdeep 64) or "Kael" (the show, Hold That Note!)? Using Edric Sorrel keeps the Sootborn name out.
- [ ] Do guest stars from non-Pocket Lantern games (Grok Fable Astra, Sootborn, Guttercrown, Mournhollow, GOT NEXT, ON TWO) count as crossovers too?
- [ ] Are Desmond and Linda retired? Desmond is cut from the show but still fights in the crossover games.
- [ ] Hank, Big Merv, Officer Todd and Pappy are Mistake Bay's versions of Pocket Lantern characters. Keep them as town residents, or leave them out?
- [ ] Trish's car: Yukon (the show) or Suburban (the fighter's lines)?
- [ ] Should the live-sitcom branch be merged, and its arcade entry made permanent (sitcom/arcade/README.md)?

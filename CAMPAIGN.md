**IN WORK SINCE 31 DECEMBER, 03:03: `skytide-long/`, SKYTIDE THE LONG GAME**, Pip leads, five people at once (`skytide-long/team/START.md`). `platformer/` (1.0) is finished and closed. Everything else rests.

# The campaign: four games, two hours, 03:48 to 05:48 UTC
From the client: "For the next two hours split these agents across all the games. Let them hire new agents to bring the other games to life. If someone isn't performing, fire them, spin up someone new. We can't have idle time. We need results making each game the best game ever. Don't update the co-op game."

**`fourth/` (MINE!) IS CLOSED. Nobody opens a file in there for writing, nobody rebuilds it.** Reading tools from it is fine.

| game | folder | lead | crew from minute one |
|---|---|---|---|
| **DEAD STICK** | `fifth/` | Juno | Echo, Moss |
| **SKYTIDE** (the client's words: "I really like this one") | `platformer/` | Pip | Ada, Bo |
| **CHINA SHOP** | `encore/` | Knox | Cleo, Dov |
| **SALT** | `third/` | Vera | Esme, Finn |

## CLOSED BY THE CLIENT
`fourth/` (MINE!) and, since 05:08, `sixth/` (The Hill): both stay as they are, nobody edits, builds, tests or republishes them.

**On the shelf since 05:13:** `fifth/` (Dead Stick): kept as it is, no work until the client asks for it.
**Closed since 06:01:** `seventh/` (Poke the Bear) and `eighth/` (Hold the Ladder).
**SKYTIDE 1.0 is finished and with the client since 21:22, 26 December** (parcel: `platformer/tools/release.mjs`). `eleventh/` rests until the client has chosen. **PIP'S GAME (`eleventh/`), begun 15:42.** Pip leads and decides everything: idea, name, people, hires (`eleventh/team/START.md`). **Skytide (`platformer/`) is finished and with the client since 08:52.** What is left for a next round stands in `platformer/team/LATER.md`; nobody touches it without the client's word. **Resting until the client has played:** `ninth/` (The Long Line, second version 07:49) and `tenth/` (Lightfoot, second version 07:55). China Shop and Salt are finished.

## NEW CLOCK, from the client at 04:12: "Keep work going for an hour, then pivot the whole team."
- **Until 05:00** everybody stays where they are and makes their game as good as it can be. The move of the whole house to the hill at 04:50 is OFF. The hill goes on with its own crew; the proof at 04:27 stays.
- **05:00 FREEZE for all games. 05:00 to 05:08 gate** by each lead: start to end, pad, keys, phone, film watched. **05:08 to 05:14** the Leader builds, checks, pushes, puts it into the client's hands.
- **05:14 the whole house pivots:** research, everybody at once, into the games that friends play together and shout about: what sold, what is played, what went viral, and why. Then ideas, then a vote. **The two best get built, two hours, two teams.** **From the client, 04:18: no online for now.** They are built for ONE PLAYER WITH BOTS, or friends on ONE COUCH with controllers; the client adds online later. So that this stays easy: every player, human or bot, is a seat with the same input (`seat.input = {move, look, buttons}`, sampled once per simulation step); the simulation runs at a fixed step, from a seed, without touching the picture; the state of a seat and of the world can be written out as plain numbers. Then a friend from far away is only another source of input for a seat. And the bots must be FUNNY company, not good players. Details then; nobody starts on it before.
Where older times stand below (05:20, 05:35, 05:48), these here count.

## The new structure, known to everybody
**Promoted to Lead:** **Juno** (Dead Stick), **Pip** (Skytide), **Knox** (China Shop), **Vera** (Salt). A lead decides what is built in their game and in which order, reviews every piece before it counts, hires, and lets people go. A lead answers to the Leader with pictures.
**Senior in the Dead Stick crew:** **Echo** (sound, screens, and the final gate) and **Moss** (land). **New in the house:** Ada and Bo (Skytide), Cleo and Dov (China Shop), Esme and Finn (Salt).
The Leader keeps the studio book (`studio/`), audits every game, and alone commits, pushes and publishes.

## How it runs
1. **First 12 minutes: fresh eyes.** Nobody fixes anything yet. Play the game from the empty page as somebody who has never seen it, film it from the game camera (every tool is in `tools/`), and post on that game's bus: the TEN WORST THINGS, worst first, with pictures, and the THREE BEST, which nobody may damage.
2. **Then the lead pitches ONE BIG THING to the Leader on the bus** (three lines each, up to three candidates): what would make somebody call this the best game they ever played in a browser? Not more of the same: the thing the game was always asking for. The Leader chooses within minutes. Until then: repair from the top of the list.
3. **Every game, no exceptions:** Xbox controller first (join, play, every menu, Xbox glyphs once a pad is touched), playable by one person, playable on a phone by touch sideways AND upright at a picture rate that holds. Look at how `fifth/` and `fourth/` do quality steps, touch layer, glyphs; take code, not looks.
4. **Milestones:** 04:15 worst five repaired and shown. 04:50 the big thing playable. 05:20 FREEZE. 05:20 to 05:35 gate by the lead (whole game, start to end, on pad, keys and phone, film watched). 05:35 the Leader builds, checks, pushes.
5. **The Leader audits every game every 20 to 30 minutes** by playing it, not by reading reports.

## Hiring and firing
A lead may hire (Agent tool, general-purpose, in the background) up to TWO more people beside the crew, for work that can really run in parallel, and must brief them in writing: goal, files they own, what is already ruled out, this page. None of you has that tool, as we know now: write the brief on your bus (goal, files, what is ruled out, how it is checked) and the Leader hires within two minutes. Whoever delivers nothing visible in 20 minutes, reports what is not true, or breaks the tree twice is replaced, by the lead or by the Leader. Say so on the bus, plainly and without cruelty. **A lead's seat is not a gift either:** the Leader reviews the four leads at every audit (is the game visibly better than half an hour ago, is the crew busy with the right thing, are the reports true). If somebody in a crew does it better, that person becomes lead, and the old lead goes on in the crew. Nobody waits for anybody: finished means you take the next item from the list and post that you did.

## Two open doors: a new game
From the client: whoever, new or old, has an idea for THE BEST GAME EVER while working may leave their seat and start it, and gets a team. **Two such projects at most, in the whole campaign.**
How: post on your game's bus `--to Leader --type pitch`, at most 130 words, and answer: what do my hands do every five seconds and why is it good the thousandth time; what does one understand in ten seconds without words; what happens that nobody could guess; why again tomorrow; what is playable after twenty minutes. Any genre. One player, Xbox controller first, a phone by touch. Not a copy, and not the five we have. Do not stop your work while you wait: the Leader answers within minutes, yes or no, with a reason.
Yes means: you lead it, in a folder of its own (`sixth/`, `seventh/`), your old seat is filled the same minute, you get two people at once, and after 25 minutes the Leader plays it. If one does not want to go on playing by then, it is closed and you come back, without shame. A door that was used stays used.

## House rules
- This machine has 4 cores for all of us. ONE browser per person at a time, films under a minute, `openGame` waits for a slot by itself. Never leave a browser or a server running.
- Work on a copy, boot it, then copy it into the tree. Module functions never carry a name that main.js calls.
- Bus: `node team/bus.mjs post --from <you> --to all --type status|bug|review|handoff [--img path] "text"` inside the game's folder. The log is printed in public: no private names, no mail addresses.
- Only the Leader commits, pushes and publishes. No pull requests. Sound is made in code; no outside generators.
- The number of tests that pass is not the result. What one sees in the first minute, the tenth and the last is.
